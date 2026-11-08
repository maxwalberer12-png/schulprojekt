"""Prove the independent PDF verifier rejects corrupted physical output."""
import json,subprocess,sys
from pathlib import Path
from pypdf import PdfReader,PdfWriter,PageObject
from pypdf.generic import DecodedStreamObject,NameObject
out=Path('scratch/englisch-raetsel-a4');records=json.loads((out/'results.json').read_text(encoding='utf-8'))
case=next(c for c in records if c['name']=='en-3-school-raetsel_suchsel-1-solution')
for corruption in ['mark']:
 target=Path('scratch/language-negative-'+corruption);target.mkdir(parents=True,exist_ok=True)
 (target/'results.json').write_text(json.dumps([case]),encoding='utf-8')
 reader=PdfReader(out/(case['name']+'.pdf'));writer=PdfWriter()
 for i,source in enumerate(reader.pages):
  page=writer.add_page(source)
  if i==0:
   exercise=next(e for e in case['pages'][i]['localEvidence'] if e['type']=='raetsel_suchsel')
   cell=next(c for c in exercise['cells'] if c['marked']);l,t,r,b=cell['box'];height=float(page.mediabox.height)
   rect=(l+3,height-t-3,r-l-6,3)
   stream=DecodedStreamObject();stream.set_data(('q 1 1 1 rg '+' '.join(map(str,rect))+' re f Q').encode())
   overlay=PageObject.create_blank_page(width=float(page.mediabox.width),height=height);overlay[NameObject('/Contents')]=stream;page.merge_page(overlay)
 with (target/(case['name']+'.pdf')).open('wb') as stream:writer.write(stream)
 run=subprocess.run([sys.executable,'scripts/verify_local_language_pdf.py',str(target)],capture_output=True,text=True)
 assert run.returncode==1,(corruption,run.stdout,run.stderr)
 result=json.loads((target/'physical-solution-check.json').read_text(encoding='utf-8'));assert result['errors']
 print('PASS physical PDF corruption rejected:',corruption,result['errors'][0]['error'])
