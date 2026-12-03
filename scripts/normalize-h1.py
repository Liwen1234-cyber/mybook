import re,sys

FENCE_OPEN=re.compile(r'^ {0,3}(`{3,}|~{3,})')
def process(f):
    lines=open(f,encoding='utf-8').read().split('\n')
    fence=None; seen_h1=False; shifted=False; out=[]
    for line in lines:
        if fence:
            out.append(line)
            m=re.match(r'^ {0,3}(`{3,}|~{3,})\s*$',line)
            if m and m.group(1)[0]==fence[0] and len(m.group(1))>=len(fence):
                fence=None
            continue
        m=FENCE_OPEN.match(line)
        if m:
            fence=m.group(1); out.append(line); continue
        h=re.match(r'^ {0,3}(#{1,6})(\s+.*)$',line)
        if h:
            lv=len(h.group(1))
            if lv==1 and not seen_h1:
                seen_h1=True; out.append(line); continue
            if lv==1: shifted=True
            if shifted: lv=min(lv+1,6)
            out.append('#'*lv+h.group(2)); continue
        out.append(line)
    new='\n'.join(out)
    if new!=open(f,encoding='utf-8').read():
        open(f,'w',encoding='utf-8').write(new); return True
    return False

changed=0
for f in [l.strip() for l in sys.stdin if l.strip()]:
    if process(f): changed+=1
print('changed',changed)
