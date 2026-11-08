"""Read actual PDF glyph boxes and pixels, not a generated answer-key echo."""
import json,re,sys
from pathlib import Path
import pypdfium2 as pdfium
OUT=Path(sys.argv[1]);records=json.loads((OUT/'results.json').read_text(encoding='utf-8'))
EN={'pencil':'Bleistift','pen':'Kugelschreiber','ruler':'Lineal','rubber':'Radiergummi','book':'Buch','schoolbag':'Schultasche','chair':'Stuhl','table':'Tisch','cat':'Katze','dog':'Hund','horse':'Pferd','bird':'Vogel','fish':'Fisch','duck':'Ente','rabbit':'Kaninchen','mouse':'Maus'}
DE={'Gebäude zum Wohnen':'HAUS','Kleines Nagetier mit langem Schwanz':'MAUS','Pflanze mit Stamm und Krone':'BAUM','Pflanze mit einer Blüte':'BLUME','Tier mit Federn':'VOGEL','Wildtier mit buschigem Schwanz (5 Buchstaben)':'FUCHS','Früchte vom Apfelbaum (Mehrzahl)':'ÄPFEL','Lebensmittel aus Milch':'KÄSE','Flüssiges Fett zum Braten':'ÖL','Mehrzahl von Zug':'ZÜGE','Körperteil am Ende des Beins':'FUSS'}
CLUES={**{v:k.upper() for k,v in EN.items()},**DE}
norm=lambda x:re.sub(r'\s+','',x)
errors=[];totals={'exports':len(records),'grids':0,'glyphCells':0,'markedCells':0,'matchingAnswers':0,'crosswordClues':0}
for record in records:
 doc=pdfium.PdfDocument(str(OUT/(record['name']+'.pdf')))
 for i,p in enumerate(record['pages']):
  page=doc[i];tp=page.get_textpage();height=page.get_height();image=None
  def read_box(box):
   l,t,r,b=box
   return tp.get_text_bounded(l+0.5,height-b+0.5,r-0.5,height-t-0.5)
  try:
   for e in p.get('localEvidence',[]):
    solved=e['view']=='solution'
    if e['type']=='english_matching':
     assert len(e['rows']) in [4,6],'Matching rows missing'
     for row in e['rows']:
      expected=EN[row['word']];index=e['choices'].index(expected);answer=chr(65+index)+':'+expected
      actual=norm(read_box(row['box']))
      assert actual==(norm(answer) if solved else ''),('matching field',row['word'],actual,answer)
      totals['matchingAnswers']+=int(solved)
     continue
    totals['grids']+=1
    assert len(e['cells'])==e['size']**2,'Grid cells missing'
    cells={(c['row'],c['col']):c for c in e['cells']};grid={}
    if image is None:image=page.render(scale=2).to_pil().convert('L')
    for key,c in cells.items():
     actual=''.join(re.findall('[A-ZÄÖÜ]',read_box(c['box'])))
     assert actual==c['letter'],('PDF cell glyph',key,actual,c['letter'],c['box'])
     if c.get('number'):
      assert re.sub('[^0-9]','',read_box(c['box']))==str(c['number']),('Printed start number',key,c['number'])
     assert abs((c['box'][2]-c['box'][0])-(c['box'][3]-c['box'][1]))<.1,'Non-square printed grid cell'
     grid[key]=actual;totals['glyphCells']+=1
    if e['type']=='raetsel_suchsel':
     marked=set()
     for word in e['words']:
      paths=set()
      for r,c in cells:
       for dr,dc in e['directions']:
        path=tuple((r+dr*j,c+dc*j) for j in range(len(word)))
        if ''.join(grid.get(k,'') for k in path)==word:paths.add(tuple(sorted(path)))
      assert len(paths)==1,('PDF word occurrence',word,len(paths))
      marked.update(next(iter(paths)))
     assert {k for k,c in cells.items() if c['marked']}==(marked if solved else set()),'DOM marks do not match independently scanned PDF words'
     if image is None:image=page.render(scale=2).to_pil().convert('L')
     for key,c in cells.items():
      l,t,r,b=c['box'];xs=range(round((l+4)*2),round((r-4)*2));ratio=max(sum(image.getpixel((x,y))<100 for x in xs)/len(xs) for y in range(round((t+.8)*2),round((t+2.5)*2)+1))
      assert ratio>(0.7) if solved and key in marked else ratio<0.25,('physical BW solution ring',key,ratio,solved and key in marked)
     totals['markedCells']+=len(marked) if solved else 0
    else:
     for entry in e['entries']:
      start=[k for k,c in cells.items() if c['number']==entry['number']];assert len(start)==1,'Crossword start number missing/ambiguous'
      r,c=start[0];dr=1 if entry['direction']=='down' else 0;dc=1-dr
      path=[(r+dr*j,c+dc*j) for j in range(entry['length'])]
      assert all(cells.get(k,{}).get('active') for k in path),'Clue points outside writable cells'
      assert len(CLUES[entry['clue']])==entry['length'],'Independent clue length'
      if solved:assert ''.join(grid[k] for k in path)==CLUES[entry['clue']],('Independent printed crossword clue',entry)
      else:assert all(grid[k]=='' for k in path),'Student crossword leaks letters'
      totals['crosswordClues']+=1
      assert norm(entry['clue']) in norm(tp.get_text_range()),'Printed clue missing'
  except Exception as ex:errors.append({'case':record['name'],'page':i+1,'error':str(ex)})
  tp.close();page.close()
 doc.close()
summary={**totals,'errors':errors};(OUT/'physical-solution-check.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(summary,ensure_ascii=True));sys.exit(1 if errors else 0)
