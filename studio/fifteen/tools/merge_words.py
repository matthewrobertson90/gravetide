"""After a merge with conflicts: git config merge.conflictStyle diff3, then python3 studio/fifteen/tools/merge_words.py in the repository. Merges the conflicts of every file word by word and prints what both sides wrote at the same spot (it keeps both, first ours): read those. Skips tests/ and .md."""
import re,subprocess,tempfile,os
def tm(o,a,b):
    T=lambda s:[t for t in re.split(r'(\W)',s) if t]
    esc=lambda t:t.replace('\\','\\\\').replace('\n','\\n')
    fs=[]
    for s in(a,o,b):
        f=tempfile.NamedTemporaryFile('w',delete=False); f.write(''.join(esc(t)+'\n' for t in T(s))); f.close(); fs.append(f.name)
    r=subprocess.run(['git','merge-file','-p','--diff3',*fs],capture_output=True,text=True).stdout
    # report conflicts, union them
    L=r.split('\n'); un=lambda t:re.sub(r'\\(.)',lambda m:'\n' if m[1]=='n' else m[1],t)
    out=[];side=None;A=[];B=[];O=[]
    for l in L[:-1]:
        if l.startswith('<<<<<<< '): side='a';A=[];B=[];O=[]
        elif l.startswith('||||||| ') and side: side='o'
        elif l=='=======' and side: side='b'
        elif l.startswith('>>>>>>> ') and side:
            j=lambda x:''.join(map(un,x)); print('   TOKEN CONFLICT base',repr(j(O))[:300],'\n      A',repr(j(A))[:700],'\n      B',repr(j(B))[:700])
            out+= A+(B if B!=A else []); side=None
        elif side: {'a':A,'o':O,'b':B}[side].append(l)
        else: out.append(l)
    return ''.join(map(un,out))
for p in subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split():
    if p.startswith('tests') or p.endswith('.md'): print('SKIP',p); continue
    subprocess.run(['git','checkout','--conflict=diff3',p],capture_output=True)
    s=open(p).read(); n=[0]
    def r(m):
        n[0]+=1; print(f'### {p} #{n[0]}'); return tm(m[2],m[1],m[3])
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S); open(p,'w').write(s)
