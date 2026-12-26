"""Two things that fail without a word. 1: a name that two scripts of the page both declare at the top (all of them share one scope: this once shut the Skills page). 2: class names used unscoped in harbour.css and in ui.css as well. python3 studio/ui/clash.py   ends with 1 if a script name is declared twice"""
import re,os,subprocess,sys
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'; W=G+'studio/ui/work/'
# a name is declared at the top of a file exactly if the file no longer compiles with `let name` added to it
JS=r"""const fs=require('fs'),vm=require('vm'),G=process.argv[1],h=fs.readFileSync(G+'index.html','utf8'),F=[...h.matchAll(/<script src="([\w\/]+\.js)/g)].map(m=>m[1]),T=Object.fromEntries(F.map(f=>[f,fs.readFileSync(G+f,'utf8')])),C={};
for(const f of F){const S=new Set();for(const m of T[f].matchAll(/\b(?:const|let|var|class|function\*?)\s+([\w$]+)|[,{]\s*([\w$]+)\s*(?==[^=>])/g))S.add(m[1]||m[2]);for(const k of S)(C[k]??=[]).push(f)}
const top=(f,k)=>{try{new vm.Script(T[f]+'\n;let '+k+';');return false}catch(e){return /already been declared/.test(e.message)}};let n=0,bad=0;
for(const k in C){if(C[k].length<2||/^\d/.test(k))continue;n++;const L=C[k].filter(f=>top(f,k));if(L.length>1){bad++;console.log('DECLARED TWICE',k,L.join(' '))}}
console.log(F.length+' scripts, '+n+' names looked at, '+bad+' declared twice');process.exit(bad?1:0)"""
r=subprocess.run(['node','-e',JS,G]).returncode
c=lambda f:set(re.findall(r'\.([a-zA-Z][\w-]*)',re.sub(r'url\([^)]*\)|/\*.*?\*/','',open(f).read(),flags=re.S)))
a=c(W+'ui.css')|c(W+'kit.css'); b=c(G+'harbour.css'); print('in ui.css and harbour.css:',*sorted(a&b))
h=re.sub(r'/\*.*?\*/','',open(G+'harbour.css').read(),flags=re.S); print('of these, unscoped:',*sorted({m for m in re.findall(r'(?:^|[},]\s*)\.([a-zA-Z][\w-]*)',h) if m in a}))
sys.exit(r)
