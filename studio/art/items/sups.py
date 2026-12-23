from lib import *
import subprocess,json
from PIL import Image,ImageFilter
# id: cut, colour (hi, mid, lo), sigil, sigil scale, sigil dy, author
F=('#ffd2a0','#ff6a24','#6a1206'); C=('#f0fdff','#4ab8f0','#0c3a7a'); Y=('#fffbe0','#f2c21c','#7a4a04'); V=('#f0d8ff','#9a4cf0','#2e0f68'); P=('#ffc8c0','#e02c3c','#560a18'); MI=('#dcfff0','#2cc496','#06483f'); T=('#d4fffb','#1fa8b4','#073c4e'); B=('#fff2d4','#c08a4c','#4c2a12'); G=('#ecffb0','#6cc430','#1c4a10'); LI=('#eae4ff','#8f86e8','#2a2470'); W=('#ffffff','#9fb6c4','#2c4450')
S=dict(forking=('trillion',T,'split-arrows',1.15,-.06,'Delapouite'),multishot=('shield',MI,'arrow-cluster',1.12,.04,'Lorc'),widen=('round',MI,'sonic-boom',1.1,0,'Lorc'),focus=('oval',MI,'eye-target',1.22,0,'Delapouite'),echoing=('cushion',V,'echo-ripples',1.16,0,'Lorc'),kindle=('pear',F,'flame',1.2,-.16,'Carl Olsen'),rimebind=('hex',C,'snowflake-1',1.2,0,'Lorc'),overcharge=('kite',Y,'power-lightning',1.16,.08,'Lorc'),envenom=('lozenge',G,'snake-tongue',1.08,0,'Delapouite'),lacerate=('shield',P,'claw-slashes',1.12,.08,'Lorc'),slowdeath=('emerald',G,'hourglass',1.12,0,'Lorc'),headsman=('kite',P,'battle-axe',1.05,.1,'Lorc'),vampiric=('pear',P,'fangs',1.12,-.2,'Skoll'),keen=('lozenge',W,'crossed-swords',1.05,0,'Lorc'),cruelty=('hex',P,'spiky-explosion',1.18,0,'Lorc'),thrift=('round',Y,'two-coins',1.12,0,'Delapouite'),ascendant=('oval',Y,'polar-star',1.24,0,'Delapouite'),brutality=('cushion',B,'mailed-fist',1.16,0,'Lorc'),multiplicity=('emerald',T,'card-draw',1.12,0,'Faithtoken'),frailty=('shield',V,'broken-skull',1.08,.06,'Lorc'),volatile=('round',F,'unlit-bomb',1.08,0,'Lorc'),frenzy=('trillion',F,'tornado',1.05,-.06,'Lorc'),horde=('cushion',LI,'triple-skulls',1.2,0,'Lorc'),savagery=('hex',LI,'wolf-head',1.18,0,'Lorc'),piercing=('kite',C,'broadhead-arrow',1.05,.1,'Lorc'),arcane=('emerald',C,'wave-crest',1.12,0,'Lorc'))
IC=json.load(open('/home/claude/studio/items/gi/package/icons.json'))['icons']; SG='/home/claude/studio/items/sig'
def tex(n):
    f=f'{SG}/{n}.png'
    if os.path.exists(f): return f
    os.makedirs(SG,exist_ok=True); b=IC[n]['body'].replace('currentColor','#fff'); open(f[:-4]+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-26 -26 564 564"><rect x="-26" y="-26" width="564" height="564" fill="#000"/>{b}</svg>'); subprocess.run(['rsvg-convert',f[:-4]+'.svg','-o',f],check=True); m=Image.open(f).convert('L'); g=m.filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.GaussianBlur(3)); h=m.filter(ImageFilter.GaussianBlur(7)); Image.merge('RGB',(m,g,h)).save(f); return f
def make(cut_,cols,sig,sc,dy):
    start(); hi,mid,lo=cols; m=gemmat(hi,mid,lo,g=1.5,rough=.04,cell=2.4); r=1.0; tb=.80
    o=gemcut(cut_,m,r,.5,tb,{'hex':6,'trillion':9}.get(cut_,8),rand=.6,seed=sum(map(ord,sig)))
    yt=min(v.co.y for v in o.data.vertices); at=o.data.attributes['fv']
    for f in o.data.polygons:
        if f.center.y<yt+1e-3: at.data[f.index].value=.20
    N=m.node_tree.nodes; K=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],sx.inputs[0]); cb=N.new('ShaderNodeCombineXYZ'); k=1/(sc*r*1.1)
    for i,(a,off) in enumerate(((0,0),(2,-dy))): ma=N.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; K.new(sx.outputs[a],ma.inputs[0]); ma.inputs[1].default_value=k; ma.inputs[2].default_value=.5+off*k; K.new(ma.outputs[0],cb.inputs[i])
    im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(tex(sig)); im.image.colorspace_settings.name='Non-Color'; im.extension='CLIP'; K.new(cb.outputs[0],im.inputs[0])
    fr=N.new('ShaderNodeMath'); fr.operation='LESS_THAN'; K.new(sx.outputs[1],fr.inputs[0]); fr.inputs[1].default_value=yt+.01; ch=N.new('ShaderNodeSeparateColor'); K.new(im.outputs[0],ch.inputs[0])
    def ml(a,b):
        q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; K.new(a,q.inputs[0])
        if isinstance(b,(int,float)): q.inputs[1].default_value=b
        else: K.new(b,q.inputs[1])
        return q.outputs[0]
    def mx(f,a,b):
        q=N.new('ShaderNodeMix'); q.data_type='RGBA'; K.new(f,q.inputs[0])
        for i,v in((6,a),(7,b)):
            if isinstance(v,tuple): q.inputs[i].default_value=v
            else: K.new(v,q.inputs[i])
        return q.outputs[2]
    M0=ml(ch.outputs[0],fr.outputs[0]); M1=ml(ch.outputs[1],fr.outputs[0]); base=p.inputs['Base Color'].links[0].from_socket
    dk=tuple(x*.3 for x in rgb(lo)[:3])+(1,); gr=N.new('ShaderNodeMapRange'); K.new(sx.outputs[2],gr.inputs[0]); gr.inputs[1].default_value=-.55; gr.inputs[2].default_value=.45; w1=tuple(.55*x+.45*y for x,y in zip(rgb(hi)[:3],rgb(mid)[:3]))+(1,); br=mx(gr.outputs[0],w1,(1,1,.97,1)); c2=mx(M0,mx(ml(M1,.9),base,dk),br); K.new(c2,p.inputs['Base Color']); K.new(c2,p.inputs['Emission Color']); es=N.new('ShaderNodeMath'); es.operation='MULTIPLY_ADD'; K.new(M0,es.inputs[0]); es.inputs[1].default_value=.75; es.inputs[2].default_value=.29; K.new(es.outputs[0],p.inputs['Emission Strength'])
    bp=N.new('ShaderNodeBump'); bp.invert=True; bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.06; K.new(ml(ch.outputs[2],fr.outputs[0]),bp.inputs['Height']); K.new(bp.outputs[0],p.inputs['Normal'])
    LL_=M('salt2','#f4f6ee','#bcd2d2',0,.35,'#ffffff',.6,cav='#5a7a7c',bump=.3,scale=16,sss=.3,wet=.4); e=min(o.data.vertices,key=lambda v:v.co.x*.7+v.co.z).co; salt((e.x*.96,-.1,e.z*.96),.2,11,LL_,.062,len(sig),(-.4,-1,-.6))
    return (.1,0,.16)
ALL={k:(lambda v=v:make(*v[:5])) for k,v in S.items()}; OPT={k:dict(dir='sup',bloom=.25) for k in S}
