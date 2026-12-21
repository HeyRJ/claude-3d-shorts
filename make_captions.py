# Maps the script's own words (script.json) onto the recogniser's word times (words.json) -> captions.json
# Run again after a new voice take: python3 make_captions.py
import json,re,difflib,sys
W=json.load(open('words.json')); W=W if isinstance(W,list) else W.get('words')
S=' '.join(json.load(open('script.json'))).split()
num={'1':'one','4':'four','5':'five','10':'ten','43':'fortythree','79':'seventynine','3d':'3d'}
def norm(t):
    t=re.sub(r"[^a-z0-9']","",t.lower()); return num.get(t,t)
# merge recogniser number pieces like "293" + ",000"
R=[]
for w in W:
    if R and re.fullmatch(r",?\d{3}[.,]?",w['w'].strip()) and re.search(r"\d$",R[-1]['w'].strip()):
        R[-1]={'w':R[-1]['w'].strip()+w['w'].strip(),'s':R[-1]['s'],'e':w['e']}
    else: R.append({'w':w['w'].strip(),'s':w['s'],'e':w['e']})
a=[norm(x) for x in S]; b=[norm(x['w']) for x in R]
sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
out=[None]*len(S)
for tag,i1,i2,j1,j2 in sm.get_opcodes():
    if tag=='equal':
        for k in range(i2-i1): out[i1+k]=(R[j1+k]['s'],R[j1+k]['e'])
    elif tag=='replace' and (i2-i1)==(j2-j1):
        for k in range(i2-i1): out[i1+k]=(R[j1+k]['s'],R[j1+k]['e'])
    elif tag in('replace','delete') and j2>j1:
        s,e=R[j1]['s'],R[j2-1]['e']; n=i2-i1
        for k in range(n): out[i1+k]=(s+(e-s)*k/n,s+(e-s)*(k+1)/n)
miss=[S[i] for i,o in enumerate(out) if o is None]
if miss: print('UNTIMED WORDS:',miss); sys.exit(1)
extra=[R[j]['w'] for tag,i1,i2,j1,j2 in sm.get_opcodes() if tag=='insert' for j in range(j1,j2)]
caps=[{'t':S[i],'s':round(out[i][0],2),'e':round(out[i][1],2)} for i in range(len(S))]
json.dump(caps,open('captions.json','w'))
print(len(caps),'script words timed; recogniser words not in script (dropped):',extra)
