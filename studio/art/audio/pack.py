"""out/*.wav -> /tmp/ui/assets/snd/*.mp3 and the table in audio.js between the SND-TABLE marks. A sync tick opens every file, so no decoder's lead-in can shift a sound."""
from lib import *
import fx,amb,subprocess,hashlib,re,sys,tempfile
O='/tmp/ui/assets/snd/'; X=fx.X
G=dict(ui='ui tab open close deny draw card play shuffle equip craft got dot_say',brand='title tide_up tide_down unlock',hit='hit hit_phys hit_fire hit_cold hit_light hit_void dot crit cull boom die die_big miss ouch block dodge shot mom chain spawn step minion',
 cast='cast_fire cast_cold cast_light cast_void cast_phys cast_rite summon freeze chill burn shock poison bleed hex mend ward flask tonic',loot='drop0 drop1 dropc dropg a_creak a_bell a_drip a_chain a_cry a_whale a_chime a_thunder a_whisper a_pop',
 big='turn wave enter slam stagger ouch_big charge cascade drop2',rare='drop3 level rift vault rival shrine boon portal boss bossdie')
G={k:v.split() for k,v in G.items()}
for n in X:
    if n.startswith('boss_'): G[n]=[n]
assert sorted(sum(G.values(),[]))==sorted(X),set(X)^set(sum(G.values(),[]))
def tick(ch): t=np.arange(n_(.0012))/SR; y=(.6*np.sin(2*np.pi*4000*t)*np.hanning(len(t))).astype('f4'); return y if ch==1 else np.stack([y,y],1)
def enc(x,name,args):
    p=tempfile.mktemp('.wav'); sf.write(p,x,SR,subtype='FLOAT'); f=O+name+'.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-map_metadata','-1','-c:a','libmp3lame',*args,f],check=True); os.remove(p); h=hashlib.md5(open(f,'rb').read()).hexdigest()[:6]; return h,os.path.getsize(f)
T={'files':{},'snd':{},'amb':{}}; tot=0
for g,names in G.items():
    ch=X[names[0]]['ch']; z=lambda s: np.zeros((n_(s),) if ch==1 else (n_(s),2),'f4'); P=[z(.05),tick(ch),z(.15)]; t=sum(map(len,P))
    for n in names:
        assert X[n]['ch']==ch,n; L=[]
        for i in range(X[n]['n']): y,_=sf.read(f'out/{n}_{i}.wav',dtype='float32'); L.append([round(t/SR-.05,4),round(len(y)/SR,3)]); P+=[y,z(.07)]; t+=len(y)+n_(.07)
        T['snd'][n]=[g,L]
    x=np.concatenate(P); h,s=enc(x,g,['-q:a','6.5' if g in('loot','rare') or g[:5]=='boss_' else '6.1','-ac',str(ch)]); T['files'][g]=h; tot+=s; print(g,f'{len(x)/SR:.0f}s {s/1e3:.0f}KB {s*8/len(x)*SR/1000:.0f}k')
print('EFFECTS',tot/1e6,'MB'); ta=0
for k,(L,_) in amb.A.items():
    x,_=sf.read(f'out/amb_{k}.wav',dtype='float32'); P=np.concatenate([np.zeros((n_(.05),2),'f4'),tick(2),np.zeros((n_(.15),2),'f4'),fade(x,.01,.01)]); h,s=enc(P,'amb_'+k,['-ar','32000','-b:a','72k','-cutoff','12500']); T['files']['amb_'+k]=h; T['amb'][k]=[round((n_(.2)+len(tick(1)))/SR-.05+1,4),L]; ta+=s
print('AMBIENCE',ta/1e6,'MB'); js=json.dumps(T,separators=(',',':')); json.dump(T,open('/tmp/snd/table.json','w'))
p='/tmp/ui/audio.js'; a=open(p).read()
if '/*SND-TABLE*/' in a: a=re.sub(r'/\*SND-TABLE\*/.*?/\*END\*/',lambda m:'/*SND-TABLE*/'+js+'/*END*/',a,flags=re.S); open(p,'w').write(a); print('table written',len(js))
