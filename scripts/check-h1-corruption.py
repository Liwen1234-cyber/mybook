import re,subprocess,sys

def parse(text):
    fence=None
    for i,line in enumerate(text.split('\n'),1):
        if fence:
            m=re.match(r'^ {0,3}(`{3,}|~{3,})\s*$',line)
            if m and m.group(1)[0]==fence[0] and len(m.group(1))>=len(fence):
                fence=None
            yield i,'in',line
            continue
        m=re.match(r'^ {0,3}(`{3,}|~{3,})',line)
        if m:
            fence=m.group(1); yield i,'open',line; continue
        yield i,'out',line

files=[l.strip() for l in sys.stdin if l.strip()]
bad=0
for f in files:
    try:
        head=subprocess.run(['git','show','HEAD:'+f],capture_output=True,text=True,check=True).stdout
    except Exception:
        continue
    cur=open(f,encoding='utf-8').read()
    hmap={i:(st,l) for i,st,l in parse(head)}
    cmap={i:(st,l) for i,st,l in parse(cur)}
    for i,(st,l) in cmap.items():
        if st!='out' and re.match(r'^ {0,3}#{2,6}\s',l):
            old=hmap.get(i)
            if old and re.match(r'^ {0,3}#\s',old[1]):
                print(f'{f}:{i} CODE-CORRUPT old={old[1][:50]!r} new={l[:50]!r}')
                bad+=1
print('corrupted',bad)
