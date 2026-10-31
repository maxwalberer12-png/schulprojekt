"""Restore the three configured MOSS files from Comfy-Org, verifying size/SHA256.

Keeps the existing 3D-project installation untouched. Downloads are resumable.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
import shutil
import time
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '.local-image-service'
DEST.mkdir(exist_ok=True)
os.environ['HF_HOME'] = str(DEST / 'hf-cache')
os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'
os.environ['HF_HUB_DISABLE_PROGRESS_BARS'] = '1'
os.environ['HF_XET_HIGH_PERFORMANCE'] = '1'
HEADERS = {'User-Agent': 'Schulprojekt-MOSS-repair'}

def request(url, headers=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers={**HEADERS, **(headers or {})}), timeout=60)

def get_json(url):
    with request(url) as response:
        return json.load(response)

def checksum(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        while chunk := stream.read(8 * 1024 * 1024):
            digest.update(chunk)
    return digest.hexdigest()

def model_download(item):
    target = DEST / 'models' / item['path']
    target.parent.mkdir(parents=True, exist_ok=True)
    expected = item['lfs']['oid']
    if target.exists() and target.stat().st_size == item['size'] and checksum(target) == expected:
        print(json.dumps({'file': target.name, 'status': 'verified existing'}), flush=True)
        return
    try:
        from huggingface_hub import hf_hub_download
    except ImportError:
        hf_hub_download = None
    if hf_hub_download is not None:
        print(json.dumps({'file': target.name, 'status': 'accelerated download'}), flush=True)
        hf_hub_download(repo_id='Comfy-Org/MOSS-Image', filename=item['path'], local_dir=DEST / 'models', token=False)
        assert target.stat().st_size == item['size'] and checksum(target) == expected, f'Integrity failed: {target.name}'
        print(json.dumps({'file': target.name, 'status': 'verified', 'bytes': item['size']}), flush=True)
        return
    part = target.with_suffix(target.suffix + '.part')
    offset = part.stat().st_size if part.exists() else 0
    if offset == item['size'] and checksum(part) == expected:
        part.replace(target)
        return
    pieces = target.parent / (target.name + '.chunks')
    pieces.mkdir(exist_ok=True)
    chunk_size = 64 * 1024 * 1024

    def download_piece(bounds):
        start, end = bounds
        piece = pieces / f'{start}-{end}'
        if piece.exists() and piece.stat().st_size == end - start + 1:
            return piece
        for attempt in range(4):
            try:
                url = 'https://huggingface.co/Comfy-Org/MOSS-Image/resolve/main/' + item['path']
                with request(url, {'Range': f'bytes={start}-{end}', 'Accept-Encoding': 'identity'}) as response:
                    assert response.status == 206 and response.headers.get('Content-Range', '').startswith(f'bytes {start}-{end}/'), 'Server did not honor requested range'
                    with piece.open('wb') as output:
                        shutil.copyfileobj(response, output, length=1024 * 1024)
                assert piece.stat().st_size == end - start + 1, 'Incomplete range'
                return piece
            except Exception as error:
                print(json.dumps({'file': target.name, 'range': start, 'retry': attempt + 1, 'error': str(error)}), flush=True)
                if attempt == 3:
                    raise
                time.sleep(2)

    ranges = [(start, min(start + chunk_size, item['size']) - 1) for start in range(offset, item['size'], chunk_size)]
    if ranges:
        with ThreadPoolExecutor(max_workers=8) as pool:
            completed = []
            for piece in pool.map(download_piece, ranges):
                completed.append(piece)
                print(json.dumps({'file': target.name, 'completedBytes': offset + sum(p.stat().st_size for p in completed), 'total': item['size']}), flush=True)
        assembled = target.with_suffix(target.suffix + '.assembled')
        with assembled.open('wb') as output:
            if offset:
                with part.open('rb') as prefix:
                    shutil.copyfileobj(prefix, output, length=8 * 1024 * 1024)
            for piece in completed:
                with piece.open('rb') as stream:
                    shutil.copyfileobj(stream, output, length=8 * 1024 * 1024)
        assert assembled.stat().st_size == item['size'] and checksum(assembled) == expected, f'Integrity failed: {target.name}'
        assembled.replace(target)
        print(json.dumps({'file': target.name, 'status': 'verified', 'bytes': item['size']}), flush=True)
        return
    raise RuntimeError(f"Invalid partial file {part.name}; retained for diagnosis")


def main():
    wanted = {'moss_image_sft_int8_convrot.safetensors', 'qwen3.5_9b_int8_convrot.safetensors', 'flux2-vae.safetensors'}
    files = [item for item in get_json('https://huggingface.co/api/models/Comfy-Org/MOSS-Image/tree/main?recursive=true&expand=false') if Path(item['path']).name in wanted]
    assert len(files) == 3, 'Official repository does not contain the expected three files'
    assert shutil.disk_usage(DEST).free > sum(item['size'] for item in files) + 1024**3, 'Insufficient disk space'
    commit = get_json('https://api.github.com/repos/Comfy-Org/ComfyUI/commits/master')['sha']
    manifest = {'source': 'Comfy-Org/ComfyUI', 'commit': commit, 'models': files, 'status': 'downloading'}
    manifest_path = DEST / 'restore-manifest.json'
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    source = DEST / 'ComfyUI'
    if not source.exists():
        archive = DEST / 'comfy-source.zip'
        with request(f'https://codeload.github.com/Comfy-Org/ComfyUI/zip/{commit}') as response, archive.open('wb') as output:
            shutil.copyfileobj(response, output)
        with zipfile.ZipFile(archive) as bundle:
            # Validate every destination before extracting the pinned official archive.
            for entry in bundle.infolist():
                (DEST / entry.filename).resolve().relative_to(DEST.resolve())
            bundle.extractall(DEST)
        (DEST / f'ComfyUI-{commit}').rename(source)
        print(json.dumps({'source': str(source), 'commit': commit}), flush=True)
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(model_download, files))
    manifest['status'] = 'verified'
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print('RESTORE VERIFIED', flush=True)

if __name__ == '__main__':
    main()
