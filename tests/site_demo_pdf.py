import pymupdf as fitz
import json, pathlib, hashlib, re
root=pathlib.Path(__file__).resolve().parents[1]/'public/site/demo'
m=json.loads((root/'manifest.json').read_text()); source=json.loads((root/'source-tasks.json').read_text())
items=source['tasks'][0]['items']
for item in items:
    for floor in item['floors']: assert floor['left']+floor['right']==item['roof']
texts={}
for e in m['exports']:
    pdf=root/e['pdf']; assert hashlib.sha256(pdf.read_bytes()).hexdigest()==e['sha256']
    d=fitz.open(pdf); assert len(d)==1,(e['id'],len(d)); p=d[0]; text=p.get_text(); texts[e['id']]=text
    (root/(e['id']+'.txt')).write_text(text,encoding='utf8')
    nums=[int(t) for t in re.findall(r'(?m)^\d+$',text)]
    expected=[]
    for item in items:
        expected.append(item['roof'])
        for f in item['floors']:
            expected.extend([f['left'],f['right']] if e['view']=='solution' else [f['left'] if f['missing']=='right' else f['right']])
    assert nums==expected,(e['id'],nums,expected)
    p.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(root/e['preview'])
    e.update(pageCount=len(d),pageSizePt=[p.rect.width,p.rect.height],previewMethod='Unedited first PDF page; PyMuPDF 108 dpi',previewSha256=hashlib.sha256((root/e['preview']).read_bytes()).hexdigest())
    print(e['id'],len(d),'page; arithmetic and PDF number sequence verified')
for view in ['student','solution']: assert texts['compact-'+view]==texts['spacious-'+view]
assert len({e['taskSignature'] for e in m['exports']})==1
(root/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf8')
print(f"PASS {len(m['exports'])} PDFs: identical tasks across layouts, {sum(len(i['floors']) for i in items)} floor sums, matching student/solution numbers")
