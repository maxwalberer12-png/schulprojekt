"""One-time continuation of already started downloads; no scheduled automation."""
from pathlib import Path
import argparse
import json
import os
import shutil
import subprocess
import time
import urllib.request
import psutil

root=Path(__file__).resolve().parents[1]
service=root/'.local-image-service'
status_path=service/'repair-status.json'

def status(stage,message):
    status_path.write_text(json.dumps({'stage':stage,'message':message,'updated':time.time()},indent=2),encoding='utf-8')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--download-pid',type=int,required=True)
    parser.add_argument('--package-pid',type=int,required=True)
    args=parser.parse_args()
    processes=[]
    for pid in [args.download_pid,args.package_pid]:
        try:
            process=psutil.Process(pid)
            command=' '.join(process.cmdline())
            if 'restore_moss_service.py' not in command and 'pip install --target' not in command:
                raise RuntimeError(f'Process {pid} is not owned by this repair')
            processes.append(process)
        except psutil.NoSuchProcess:
            pass
    status('downloading','Warte auf Modellgewichte und isolierte Python-Pakete.')
    _,alive=psutil.wait_procs(processes,timeout=4*60*60)
    if alive:
        raise RuntimeError('Downloads dauern länger als vier Stunden; Teilstände bleiben erhalten.')
    manifest=json.loads((service/'restore-manifest.json').read_text(encoding='utf-8'))
    if manifest.get('status')!='verified':
        raise RuntimeError('Die Modellprüfsummen wurden nicht erfolgreich bestätigt.')
    if not (service/'python-packages/comfy_kitchen/int8_decode.py').is_file():
        raise RuntimeError('Isolierte Python-Pakete fehlen.')
    node=shutil.which('node')
    if not node:
        raise RuntimeError('Node.js fehlt im Startpfad.')
    status('starting','Modellgewichte verifiziert; starte MOSS ComfyUI.')
    subprocess.run([node,str(root/'scripts/start_moss_service.mjs')],cwd=root,check=True)
    for attempt in range(120):
        try:
            with urllib.request.urlopen('http://127.0.0.1:8188/object_info',timeout=2) as response:
                nodes=json.load(response)
            if 'MOSSImageLayoutPrompt' in nodes and 'ModelSamplingAuraFlow' in nodes:
                break
        except Exception:
            pass
        time.sleep(3)
    else:
        raise RuntimeError('Bildserver nicht betriebsbereit; siehe server.stderr.log.')
    status('rendering','Bildserver bereit; prüfe ein echtes MOSS-Bild mit dem App-Workflow.')
    subprocess.run([node,str(root/'scripts/check_moss_render.mjs')],cwd=root,check=True,timeout=1000)
    status('rendered','Echtes MOSS-Testbild erzeugt. Sichtprüfung und angemeldeter App-Test bleiben separat zu bestätigen.')

if __name__=='__main__':
    try:
        main()
    except Exception as error:
        status('failed',str(error))
        raise
