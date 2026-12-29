"""Generate the searchable compound guide and its vector structures with RDKit."""
from pathlib import Path
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--reuse-structures',action='store_true',help='For text or layout changes only. Reuse the checked-in SVGs.')
reuse=parser.parse_args().reuse_structures
if not reuse:
 from rdkit import Chem
 from rdkit.Chem import rdMolDescriptors
 from rdkit.Chem.Draw import rdMolDraw2D as draw
import subprocess
import json, re, unicodedata
from html import escape as esc
root=Path(__file__).resolve().parent
dest=root.parent/'dist/organic/symbols'
links={
 'allylic':('アリル位の臭素化','pathways/?reaction=nbs'),
 'mtbe':('MTBE の合成','ether/synthesis/?reaction=alkene-addition'),
 'ethanol':('エタノールと HBr','alcohol/halogenation/?reaction=hbr-ethanol'),
 'mpv':('MPV 還元','carbonyl/addition/?group=reduction&reaction=mpv'),
 'grignard':('グリニャール試薬','grignard/'),
 'thf':('THF の生成','alcohol/dehydration/?reaction=intramolecular&substrate=thf'),
 'thp':('THP の生成','alcohol/dehydration/?reaction=intramolecular&substrate=thp'),
 'solvent':('溶媒と反応性','reaction-guide/#solvent'),
 'silyl':('Et₃N と Me₃SiCl','carbonyl/addition/?group=aldol&reaction=directed&substrate=ring-et3n'),
 'moffatt':('モファット酸化','alcohol/oxidation/?reaction=pfitzner-moffatt'),
 'oxidation':('比較：Jones 酸化','alcohol/oxidation/?reaction=ethanol&substrate=water'),
 'epoxy':('過酸によるエポキシ化','ether/epoxide/?mode=formation&reaction=peracid&substrate=z'),
 'baeyer':('バイヤー・ビリガー酸化','carbonyl/addition/?group=shift&reaction=baeyer'),
 'lah':('エステルの還元','alcohol/reduction/?reaction=lialh4&substrate=ester'),
 'compareLAH':('比較：LAH による還元','alcohol/reduction/?reaction=lialh4&substrate=ester'),
 'lda':('LDA とエノラート','carbonyl/addition/?group=aldol&reaction=directed&substrate=ring-lda'),
 'e2':('SN2 と E2 の競争','reaction-guide/#secondary'),
 'base':('求核剤と塩基','reaction-guide/#nucleophile'),
 'boron':('ヒドロホウ素化・酸化','addition/?reaction=ene-boron'),
 'benzyl':('関連：ベンジル位の臭素化','carbonyl/addition/?group=synthesis&reaction=aryl&substrate=bromo'),
 'tmscl':('TMSCl の構造','#tmscl'),'dcc':('DCC の構造','#dcc')
}
data=[]
for line in (root/'compounds.txt').read_text().splitlines():
 if line.startswith('# '): category=line[2:];continue
 if line.startswith('## '): group=line[3:];continue
 ab,ja,en,smiles,formula,use,keys,terms=line.split('|')
 slug=unicodedata.normalize('NFKC',ab).lower()
 if reuse:
  assert (dest/'structures'/(slug+'.svg')).is_file(),slug
 else:
  m=Chem.MolFromSmiles(smiles)
  assert m and Chem.GetFormalCharge(m)==0
  print(slug,rdMolDescriptors.CalcMolFormula(m))
  drawer=draw.MolDraw2DSVG(420,220)
  opts=drawer.drawOptions()
  opts.padding=0.085
  opts.clearBackground=False
  opts.fixedBondLength=68
  opts.maxFontSize=38
  opts.bondLineWidth=3.6
  opts.setAtomPalette({-1:(.58,.25,.10),6:(.13,.36,.31),7:(.13,.34,.56),8:(.65,.25,.1),1:(.13,.36,.31)})
  drawer.DrawMolecule(m)
  drawer.FinishDrawing()
  (dest/'structures'/(slug+'.svg')).write_text('\n'.join(line.rstrip() for line in drawer.GetDrawingText().splitlines())+'\n')
 related=[]
 for key in keys.split():
  label,path=links[key]
  url=path if path.startswith('#') else '/organic/'+path
  related.append(f'<a href="{esc(url)}">{label}</a>')
 data.append(dict(id=slug,ab=ab,ja=ja,en=en,formula=formula,category=category,group=group,use=use,terms=terms,related=related))
assert len({r['id'] for r in data})==28
rows=[]
index=[]
for r in data:
 if not rows or last!=r['category']:
  if rows: rows.append('</div></section></section>')
  rows.append(f'<section class="category"><h3>{r["category"]}</h3>')
 elif previous!=r['group']:rows.append('</div></section>')
 if not index or previous!=r['group']:
  rows.append(f'<section class="family"><h4>{r["group"]}</h4><div class="pairs">')
 last=r['category'];previous=r['group']
 nav='<nav class="jump">'+''.join(r['related'])+'</nav>' if r['related'] else ''
 rows.append('''<article id="{id}">
<h5>{ab}</h5><div class="names"><b>{ja}</b><span lang="en">{en}</span></div>
<figure><img loading="lazy" src="structures/{id}.svg" alt="{ja}の構造式" width="420" height="220"><figcaption>{formula}</figcaption></figure>
<p>{use}</p>{nav}</article>'''.format(**r,nav=nav))
 index.append(dict(formula=r['formula'],english=r['en'],title=r['ab']+'｜'+r['ja'],group=previous,href='/organic/symbols/#'+r['id'],terms=' '.join(r[k] for k in ['en','formula','category','use','terms']),textOnly=True,resultType='構造式'))
rows.append('</div></section></section>')
# Derive the directory's exact matches from the same rows as the reference page.
template=(root/'symbols-template.html').read_text()
groups=[]
def group_row(match):
 ab,formula,ja,en=match.groups()
 slug='group-'+ab.split(',')[0].lower()
 formula,_,note=formula.partition(' <small>')
 entry=dict(title=ab+'｜'+ja,english=en,formula=formula,href='/organic/symbols/#'+slug,textOnly=True)
 if note: entry['note']=note.removesuffix('</small>')
 groups.append(entry)
 return match[0].replace('<tr>',f'<tr id="{slug}">')
row=r'<tr><th scope="row">([^<]+)</th><td>(.*?)</td><td>([^<]+) <small lang="en">([^<]+)</small></td></tr>'
template=re.sub(row,group_row,template)
assert len(groups)==len({g['href'] for g in groups})==20
catalog='// Generated by scripts/build-symbols.py\n'
for name,items in [('compoundIndex',index),('substituentIndex',groups)]:
 catalog+='const '+name+' = '+json.dumps(items,ensure_ascii=False,indent=1)+';\n'
(dest/'catalog.js').write_text(catalog)
html=template.replace('<!-- compounds -->','\n'.join(rows))
page=subprocess.run(['node',str(root/'assets.cjs'),'--render','organic/symbols/index.html'],
                    input=html,encoding='utf-8',capture_output=True,check=True)
(dest/'index.html').write_text(page.stdout)
