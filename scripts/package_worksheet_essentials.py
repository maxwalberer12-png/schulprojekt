"""Package the reviewed 32 additions, retaining real MOSS originals and SVG sources."""
import hashlib
import json
from pathlib import Path
import zipfile
from PIL import Image

root = Path(__file__).resolve().parents[1]
review = root / 'scratch/worksheet-essentials-review'
objects = root / 'scratch/moss-worksheet-essentials'
symbols = root / 'scratch/worksheet-symbols'
config = json.loads((root / 'scripts/moss-worksheet-essentials.json').read_text(encoding='utf-8'))
vector_entries = json.loads((symbols / 'manifest.json').read_text(encoding='utf-8'))
catalogue = json.loads((review / 'new-catalogue-entries.json').read_text(encoding='utf-8'))
assert len(config['subjects']) == len(vector_entries) == 16
assert len(catalogue) == len({entry['id'] for entry in catalogue}) == 32
files = {}
for name, _, _ in config['subjects']:
    for suffix in ['-original.png', '.png', '-thumb.webp']:
        file = objects / (name + suffix)
        files['illustrationen/' + file.name] = file
for entry in vector_entries:
    for suffix in ['.svg', '.png', '-thumb.webp']:
        file = symbols / (entry['id'] + suffix)
        files['vektorsymbole/' + file.name] = file
for key, file in files.items():
    assert file.is_file(), file
    if file.suffix in ['.png', '.webp']:
        with Image.open(file) as image:
            image.verify()
        if not file.name.endswith('-original.png'):
            with Image.open(file) as image:
                assert 'A' in image.getbands(), file
                assert image.getchannel('A').getextrema()[0] == 0, file
files.update({
    'kontaktbogen.png': review / 'contact-sheet.png',
    'moss-manifest.json': objects / 'manifest.json',
    'vektor-manifest.json': symbols / 'manifest.json',
    'bibliothekseintraege.json': review / 'new-catalogue-entries.json',
})
readme = '''# Erweiterung der Arbeitsblatt-Illustrationsbibliothek

32 neue Motive: 16 MOSS-Illustrationen, 10 Pfeile und 6 Markierungssymbole.

Die Illustrationen liegen als 1024px-PNGs mit transparentem Hintergrund vor.
Die PNG-Dateien mit -original enthalten den tatsächlichen weißen Generierungshintergrund;
die Alpha-Transparenz wurde anschließend erzeugt. Die Originale sind keine Vektoren.

Pfeile und Zeichen sind eigenständige, geometrisch konstruierte SVG-Vektorgrafiken.
Zusätzlich liegen transparente 1024px-PNG-Kopien und kleine WebP-Vorschaubilder bei.
SVG-Dateien enthalten keine eingebetteten Rasterbilder oder externen Abhängigkeiten.

Die Motive sind für freie Gestaltung gedacht, nicht automatisch geprüfte Mess- oder
Zählaufgaben. Die Bibliotheksintegration erlaubt Verschieben, Drehen und Skalieren.
Bildplatzierungen werden nicht über das Neuladen eines ungespeicherten Blatts erhalten.

MOSS-Prompts, Seeds und tatsächliche Job-IDs stehen im Manifest. Der Kontaktbogen
zeigt Schachbrett nur zur Darstellung der Transparenz; es gehört nicht zu den Motiven.
'''
(readme_file := review / 'LIESMICH.md').write_text(readme, encoding='utf-8')
files['LIESMICH.md'] = readme_file
hashes = {name: hashlib.sha256(file.read_bytes()).hexdigest() for name, file in files.items()}
(hash_file := review / 'sha256.json').write_text(json.dumps(hashes, indent=2), encoding='utf-8')
files['sha256.json'] = hash_file
archive = review / 'arbeitsblatt-illustrationen-erweiterung.zip'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as output:
    for name, file in files.items():
        output.write(file, name)
with zipfile.ZipFile(archive) as output:
    assert output.testzip() is None
    assert len(output.namelist()) == len(files)
    for name, checksum in hashes.items():
        assert hashlib.sha256(output.read(name)).hexdigest() == checksum
print(json.dumps({'motifs': len(catalogue), 'archive_files': len(files), 'verified': True, 'zip': str(archive), 'bytes': archive.stat().st_size}))
