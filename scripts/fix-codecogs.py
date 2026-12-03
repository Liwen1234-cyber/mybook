import glob,re
n=0
for f in glob.glob('docs/**/*.md',recursive=True):
    t=open(f,encoding='utf-8').read(); orig=t
    def repl(m):
        return '$'+m.group(1).strip()+'$'
    t=re.sub(r'!\[\]\(https://latex\.codecogs\.com/gif\.latex\?(.+?)\)', repl, t)
    if t!=orig:
        open(f,'w',encoding='utf-8').write(t); n+=1
print('files',n)
