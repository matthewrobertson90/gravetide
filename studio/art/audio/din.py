"""The Din and the Listener (13.0): what loud play sounds like from below, and what comes of it. All of it stands on D, with A, F and one E flat that leans on the D.
  python3 studio/art/audio/din.py   -> assets/snd/din.mp3 and the table DIN in audio.js; WAVs to /tmp/snd/out
din_up a knock from under the floor (three of them: D, F, A), din_find it has heard you, din_hush everything holds its breath, din_bite it comes, shuts at BITE seconds, and the great bell in its throat goes on sounding under water while the sea closes, tone the low sound that lies under a map and grows with the Din (a loop).
VSCO 2 CE and VCSL (CC0) and the game's own water, chain and whale. SOURCES.md says how to fetch them."""
import sys,os
_d=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,_d); __file__=_d+'/boss.py'
exec(compile(open(__file__).read().split("@vx('brute')")[0],__file__,'exec'),globals())
tick=lambda: (lambda y:np.stack([y,y],1))((.6*np.sin(2*np.pi*4000*np.arange(n_(.0012))/SR)*np.hanning(n_(.0012))).astype('f4'))
BITE=.54; DR=VS.replace('Strings/','Percussion/'); drum=lambda: ld(sorted(p for p in glob.glob(B+'VSCO-2-CE/Percussion/**/*.wav',recursive=True) if 'bdrum' in p.lower() or 'bass' in p.lower())[-1])
gong=lambda: nrm(ld(sorted(glob.glob(B+'VCSL/Idiophones/Struck Idiophones/Gong 1/*.wav'))[0]),-20)
under=lambda x,f=420: lp(lp(x,f,2),f*1.8,1)
def up(k):
    seed(40+k); M=Mix(2.2); d=drum(); n=(D2,F2,A2)[k]; M(under(sp(nrm(d,-18),.497),300)[:n_(1.4)],0,0,0,.2); M(under(cast(n,2.0),700),.012,-7); M(own('a_drip',k),.25+.1*k,-15,(-.4,.3,.1)[k]); return fade(verb(M.x[:n_(1.4)],'hall',-9)[:n_(2.1)],.001,1.1)
def find():
    seed(3); M=Mix(4.4); b=lambda n,d,g: sat(nt(bass(),n,d,g,a=.25,r=.5)*1.5,2.2)*.6
    M(under(sp(gong(),.42),260)[:n_(3.6)],0,-1,0,.4); M(b(D2,1.1,-19),.1,0,-.1,.3); M(b(Eb2,.95,-19),1.05,1,.1,.3); M(b(D2,1.7,-18),1.9,1,0,.3); M(b(A1,1.6,-22),1.95,0,.2,.3); M(under(cast(D2,3.2),900),1.92,-4); M(slide(lp(own('a_whale',0),900),[(0,-9),(2,-11)]),.3,1,.2); M(own('a_chain',1),.2,-9,-.3)
    return fade(verb(M.x[:n_(3.9)],'hall',-6)[:n_(4.6)],.01,1.4)
def hush():
    seed(5); x=rev(under(sp(gong(),.7),1200)[:n_(.62)]); M=Mix(.9); M(env(x,[(0,-30),(.5,-3),(.62,0)]),0,0,0,.4); M(rev(lp(own('tide_up',0),1500))[-n_(.6):],0,-6); return fade(M.x[:n_(.6)],.02,.012)
def bite():
    seed(8); M=Mix(6.4); T=BITE; d=drum(); an=nrm(ld(B+'VCSL/Idiophones/Struck Idiophones/Anvil/Anvil_Hit2_v2_rr1_Mid.wav'),-20)
    # it comes: water shoved aside and one breath of low brass that climbs
    w=own('tide_up',1%len(TAB['snd']['tide_up'][1])); M(env(sp(w,.8)[:n_(T+.1)],[(0,-22),(T-.05,0),(T+.1,-30)]),0,3,0,.3); br=sat(nt(tuba(),D2,1.0,-16,a=.05,r=.1)*2,2.6)*.6; M(env(slide(br,[(0,-12),(T,0)])[:n_(T)],[(0,-16),(T,0)]),0,1,0,.3)
    # it shuts: drum, iron, wood and the drop under them
    for g,r in ((4,.497),(0,.3725)): M(sp(nrm(d,-16),r)[:n_(2.6)],T,g,0,.2)
    M(sp(an,.32)[:n_(2)],T,-3,.1,.4); M(sp(an,.21)[:n_(2.4)],T+.03,-5,-.2,.4); M(sat(sub(95,36.7,1.9,.09)*1.4,1.8),T,-3); M(hp(own('slam',0),110),T,-1); M(hp(sp(own('boom',0),.6),110),T,-3,0,.3)
    # the bell in its throat, close and then under water, and the long low note that is left
    y=cast(D2,5.2); n=len(y); mix_=np.interp(np.arange(n)/SR,[0,.25,.9],[1,.7,0])[:,None].astype('f4'); M(y*mix_+under(y,640)*(1-mix_)*1.5,T+.02,3); M(under(cast(A1,4.6),500),T+.05,-3)
    lo=nt(bass(),D2,4.2,-20,a=.4,r=2.2)+nt(tuba(),D2,4.2,-24,a=.7,r=2.4); M(env(sat(slide(lo,[(0,0),(4.2,-.0)])*1.4,2)*.6,[(0,0),(4.2,-14)]),T+.25,-3,0,.4)
    # the sea closes over it
    M(hp(sp(own('tide_down',0),.8),140),T+.75,2,0,.3); [M(own('a_drip',i),T+1.7+.36*i,-6,(-.5,.4,0)[i%3]) for i in range(4)]
    return fade(verb(M.x[:n_(5.6)],'hall',-8),.004,1.6)
def tone():
    seed(11); L=9.0; X_=1.5; d=L+X_; t=np.arange(n_(d))/SR; M=Mix(d+.2)
    for n,g,p in ((D2,-19,-.15),(D1+12,-19,.2),(A2,-25,.3),(D3,-26,-.3)): M(nt(bass(),n,d,g,a=.02,r=.02,rr=int(p>0)),0,0,p,.3)
    x=bell(under(M.x[:n_(d)],620),300,5,.8); sl=sum(np.sin(2*np.pi*f*t)*(1+.35*np.sin(2*np.pi*k/L*t+q)) for f,k,q in ((73.4162,2,0),(73.4162+1/3,3,1),(110,1,2)))*.05; x=x+sl[:,None].astype('f4')*.6; x*=(1+.22*np.sin(2*np.pi*3/L*t))[:,None].astype('f4'); k=n_(X_); u=np.sin(np.linspace(0,np.pi/2,k))[:,None].astype('f4'); y=x[:n_(L)].copy(); y[:k]=y[:k]*u+x[n_(L):n_(L)+k]*u[::-1]; return y
if __name__=='__main__':
    P=[np.zeros((n_(.05),2),'f4'),tick(),np.zeros((n_(.15),2),'f4')]; at=sum(map(len,P)); S_={}
    for n,L,lv in (('din_up',[lambda k=k: up(k) for k in range(3)],-24),('din_find',[find],-16.5),('din_hush',[hush],-20),('din_bite',[bite],-11.5),('tone',[tone],-23)):
        for f in L:
            y=f(); y=narrow(y); y=done(y,lv,mono=False,mx=len(y)/SR+.01,c=-1.5,D=4.5) if n!='tone' else nrm(y,lv); sf.write(f'{O}{n}_{len(S_.get(n,[]))}.wav',y,SR); print(f'{n:9}{len(y)/SR:5.2f}s L{mlufs(y):6.1f} on a phone{mlufs(hp(y,250,4)):6.1f} peak{tpk(y):5.1f}',flush=True)
            S_.setdefault(n,[]).append([round(at/SR-.05,4),round(len(y)/SR,3)]); P+=[y]; at+=len(y)
            if n=='tone': P+=[y[:n_(.2)]]; at+=n_(.2)
            P+=[np.zeros((n_(.07),2),'f4')]; at+=n_(.07)
    p=O+'din.wav'; sf.write(p,np.concatenate(P),SR,subtype='FLOAT'); fn=ROOT+'assets/snd/din.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-map_metadata','-1','-c:a','libmp3lame','-b:a','80k',fn],check=True); lp_=S_.pop('tone')[0]
    j='/*DIN*/'+json.dumps({'h':hashlib.md5(open(fn,'rb').read()).hexdigest()[:6],'snd':S_,'loop':lp_},separators=(',',':'))+'/*DIN-END*/'; print(os.path.getsize(fn)//1024,'KB',j); s=open(ROOT+'audio.js').read()
    if '/*DIN*/' in s: open(ROOT+'audio.js','w').write(re.sub(r'/\*DIN\*/.*?/\*DIN-END\*/',lambda m:j,s,flags=re.S))
    else: print('no place for the table in audio.js')
