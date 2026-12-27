"""GP=8214 python3 studio/eleven/tools/strip.py [scenes] [every_ms=40] [frames=20]   A blow as a strip of pictures: the clock is stepped by hand, a picture every so many ms of real time at speed 1, all on one sheet.
Scenes are set out by hand on open ground (as in tests/taps.py). Sheets go to /tmp/PORT/strip_SCENE.jpg. The first frame is the moment the card is let go."""
import sys,os,re,time,json,subprocess,threading,http.server,functools,base64,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); PORT=int(os.environ.get('GP',8110)); OUT=f'/tmp/{PORT}'; os.makedirs(OUT,exist_ok=True)
SET=re.search(r'SET="""(.*?)"""',open(G+'/tests/taps.py').read(),re.S)[1]
P="const p=C.S.hand.findIndex(k=>1);const w=(y,c)=>FT.aimAt(C.S,0,C.S.top+y,c)||FT.aims(C.S,0)[0];"
# scene: monsters [kind, row, column, life], hand, what else, what is done, squares shown [row, column] of the middle, size of the cut
END="FIGHT.A.free=0;FIGHT.endTurn()"; CARD=lambda y,c: P+f"FIGHT.playCard(C.S.hand[0].u,w({y},{c}))"
SC={
 'graze':([['brute',3,3],['archer',1,1]],['shoulder'],"",CARD(3,3)),
 'solid':([['husk',3,3,4],['brute',1,5]],['shoulder'],"",CARD(3,3)),
 'side':([['husk',4,4,4],['brute',1,5]],['shoulder'],"",CARD(4,4)),
 'sweep':([['husk',3,2,5],['husk',3,3,5],['skitter',3,4,3],['brute',0,6]],['sweep'],"",CARD(3,3)),
 'rush':([['husk',3,2,3],['husk',3,3,3],['husk',3,4,3],['brute',0,6]],['sweep'],"",CARD(3,3)),
 'shove':([['husk',4,4,40]],['shoulder'],"w.g[S.top+4][6]=1;",CARD(4,4)),
 'theirs':([['husk',3,3],['brute',3,2],['archer',1,3]],[],"",END),
 'guard':([['husk',3,3],['brute',4,4]],[],"S.me.g=999;",END),
 'far':([['husk',1,3,4],['brute',0,6]],['hook'],"",CARD(1,3)),
 'boss':([['b_brute',2,3,3]],['shoulder'],"",CARD(3,3)),
 'bosshit':([['b_brute',2,3,60]],['shoulder'],"const e=S.foes.find(e=>e.boss);if(e){e.max=60;e.hp=40}",CARD(3,3)),
 'bossblow':([['b_brute',2,3]],[],"",END),
}
SHOT="""([ms,x,y,w])=>{F.skip=1;let n=Math.max(1,Math.round(ms/13.4));for(let i=1;i<n;i++)F.step(ms/n/1000);F.skip=0;F.step(ms/n/1000);const c=window.SC_||(window.SC_=document.createElement('canvas'));c.width=c.height=340;const q=c.getContext('2d'),a=F.at(C.S.top+y,x),k=F.cv.width/F.W,k2=F.ov.width/F.W,X=Math.max(0,Math.min(F.W-w,a.x-w/2)),Y=Math.max(0,a.y-w*.62);q.fillStyle='#000';q.fillRect(0,0,340,340);q.drawImage(F.cv,X*k,Y*k,w*k,w*k,0,0,340,340);q.drawImage(F.ov,X*k2,Y*k2,w*k2,w*k2,0,0,340,340);return[c.toDataURL('image/jpeg',.9),FIGHT.A.busy?1:0,F.stopT>0?1:0,F.V.size]}"""
def main():
    names=(sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='all' else ','.join(SC)).split(','); ms=int(sys.argv[2]) if len(sys.argv)>2 else 40; N=int(sys.argv[3]) if len(sys.argv)>3 else 20
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
    class Srv(http.server.ThreadingHTTPServer):
        allow_reuse_address=True; daemon_threads=True
        def handle_error(self,*a): pass
    s=Srv(('127.0.0.1',PORT),functools.partial(Q,directory=G)); threading.Thread(target=s.serve_forever,daemon=True).start()
    H=json.loads(subprocess.run(['node','-e',"const {hero,C}=require('%s/studio/ten/tools/par.js');console.log(JSON.stringify(hero(C.PLANS.%s,6,3)))"%(G,os.environ.get('HERO','yard'))],check=True,capture_output=True,text=True).stdout)
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=b.new_context(viewport={'width':690,'height':735},device_scale_factor=1,has_touch=True).new_page(); g.set_default_timeout(90000); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.goto(f'http://127.0.0.1:{PORT}/studio/ten/tools/field.html'); g.evaluate("()=>{window.FXQ=3}")
        g.evaluate("([h0,M])=>{h=h0;DB.spd=1;fight(M);}",[H,dict(tier=6,bio=int(os.environ.get('BIO',0)),packs=2,boss='b_brute',seed=7,n='The Drowned Mile')]); g.wait_for_function("()=>F&&F.g&&!F.open",timeout=90000)
        for n in names:
            foes,hand,what,do=SC[n]
            g.evaluate("()=>{F.resume()}"); g.evaluate(SET,[foes,hand,what+"FT.awake(S).forEach(e=>{if(e.boss)e.f=[1,0]});"]); g.wait_for_function("()=>[...F.V.values()].every(v=>!F.unseen(v)&&v.in>=1)&&!F.pre.length",timeout=60000); g.wait_for_timeout(400)
            boss=n.startswith('boss'); g.evaluate("()=>{F.stop()}"); view=[3,3 if not boss else 2.6,300 if not boss else 420]; g.evaluate("()=>{"+do+"}"); t0=time.time(); L=[g.evaluate(SHOT,[ms,*view]) for _ in range(N)]; cost=round((time.time()-t0)/N*1000); done=next((i*ms+ms for i,q in enumerate(L) if not q[1]),0)
            c=5; W=340; sh=Image.new('RGB',(c*W,((N+c-1)//c)*W)); d=ImageDraw.Draw(sh)
            for i,q in enumerate(L):
                im=Image.open(io.BytesIO(base64.b64decode(q[0].split(',')[1]))); X,Y=i%c*W,i//c*W; sh.paste(im,(X,Y)); d.text((X+6,Y+4),f"{(i+1)*ms} ms{' STOP' if q[2] else ''}{'' if q[1] else ' free'}",fill=(255,220,120))
            sh.save(f'{OUT}/strip_{n}.jpg',quality=88); print(n,'free after',done or '>',done or N*ms,'ms',f'{OUT}/strip_{n}.jpg',cost,'ms a picture',flush=True)
        b.close()
    s.shutdown()
main()
