"""class names defined both in harbour.css (unscoped) and in ui.css"""
import re
c=lambda f:set(re.findall(r'\.([a-zA-Z][\w-]*)',re.sub(r'url\([^)]*\)|/\*.*?\*/','',open(f).read(),flags=re.S)))
a=c('work/ui.css')|c('work/kit.css'); b=c('/home/claude/gravetide/harbour.css'); print(sorted(a&b)); 
h=re.sub(r'/\*.*?\*/','',open('/home/claude/gravetide/harbour.css').read(),flags=re.S); 
print('first-class selectors:',sorted({m for m in re.findall(r'(?:^|[},]\s*)\.([a-zA-Z][\w-]*)',h) if m in a}))
