# The exact one-line audio calls for battle.js. Usage: python3 hooks.py <game dir>   (edits that folder's copy)
#        python3 hooks.py --md   (writes HOOKS.md)
import sys
HOOKS=[
# file, what, find, replace. Finds are kept as short as possible so they survive edits round them.
('battle.js','Boss entrance voice and boss score',"sfx('boss'); this.wait += 500; }","sfx('boss', { id: BOSSES[this.C.map.boss].art }); music('boss', { bio: this.C.map.bio, boss: this.C.map.boss }); this.wait += 500; }"),
('battle.js','Wet footsteps as the dead rise'," else this.wait += 9; break; }"," else { sfx('spawn', { x: (n.X + .5) / COLS }); this.wait += 9; } break; }"),
('battle.js','Blows by damage type, placed left to right',"sfx(e.crit ? 'crit' : e.ty === 'dot' ? 'dot' : 'hit');","sfx(e.crit ? 'crit' : e.ty === 'dot' ? 'dot' : 'hit', { ty: e.ty, x: this.head(v).x / this.W });"),
('battle.js','Deaths, heavier for rares',"else sfx('die'); }","else sfx('die', { r: e.r, x: this.head(v).x / this.W }); }"),
('battle.js','Evades',"case 'miss': if (v) this.say(","case 'miss': if (v) sfx('miss'); if (v) this.say("),
('battle.js','Executes',"case 'cull': if (v) this.say(","case 'cull': if (v) sfx('cull'); if (v) this.say("),
('battle.js','Every other ailment',"case 'ail': if (v) {","case 'ail': if (v) { if (e.k !== 'freeze') sfx(e.k);"),
('battle.js','Explosions by type',"sfx('boom');","sfx('boom', { ty: e.ty, x: (e.c + .5) / COLS });"),
('battle.js','Heavy hits and ward hits on you',"sfx('ouch');","sfx('ouch', { big: e.big, ward: e.ward > 0 });"),
('battle.js','Dodge and block',"case 'dodge': case 'block': this.","case 'dodge': case 'block': sfx(e.t); this."),
('battle.js','Boss charging up has its own rising warning',"sfx('stagger'); this.wait += 250;","sfx('charge'); this.wait += 250;"),
('battle.js','The tide steps in each turn',"case 'turn': for (","case 'turn': sfx('turn'); for ("),
('battle.js','Cascade build-up',"case 'cascade': if (e.n > 3) {","case 'cascade': if (e.n > 3) { sfx('cascade', { n: e.n });"),
('battle.js','Wave, rift, vault and rival arrivals',"case 'wave': if (e.k !== 'pack')","case 'wave': if (e.k !== 'boss') sfx(e.k === 'pack' ? 'wave' : e.k); if (e.k !== 'pack')"),
('battle.js','Shrine',"sfx('mom'); this.wait += 350;","sfx('shrine'); this.wait += 350;"),
('battle.js','Losing a portal',"sfx('bossdie'); this.wait += 700; break; case 'over'","sfx('portal'); this.wait += 700; break; case 'over'"),
('battle.js','Cast size, and summons',"case 'cast': sfx('cast_' + (e.ty || 'phys'));","case 'cast': sfx('cast_' + (e.ty || 'phys'), { shape: e.shape, big: e.rad > 2 });"),
('battle.js','Embers and gems get their own voices',"sfx('drop' + (e.k === 'gem' ? 2 : r));","sfx(e.k === 'gem' ? 'dropg' : e.k === 'cur' ? 'dropc' : 'drop' + r, { x: p.x / this.W });"),
]
def md():
    o=["# Audio hooks","","audio.js already works without these (it guesses the damage type from the last cast), but the score, ambience, boss entrances and most new effects only play once they are in.","ui.js: the interface job has already placed all of its calls. Only the battle.js lines below are left. `castFlat` in battle.js also calls sfx('cast_...') a second time; the engine drops the repeat, but that call can be deleted.","","`python3 /home/claude/studio/audio/hooks.py /home/claude/gravetide` applies all of them by text match, skips any already in, and names any it cannot find so it can be placed by hand. It is safe to run again.","","API: `sfx(name, opts)` (opts: ty, x 0-1, r, n, big, w delay in seconds), `music(state, { bio, boss })` with states town, map, boss, win, lose, off, `intensity(0-1)`, flags `SND` (effects and ambience) and `MUS` (score).","","After `win` or `lose` a call to `music('town')` waits for the sting to finish. The unique drop strikes 0.2 s after `sfx('drop3')`, so a flash or beam lands best on that beat; the screen freeze can run about 1.2 s.",""]
    for i,(f,w,a,b) in enumerate(HOOKS): o+=[f"## {i+1}. {f}: {w}","Find:","```js",a.strip(),"```","Replace with:","```js",b.strip(),"```",""]
    open('/home/claude/studio/audio/HOOKS.md','w').write('\n'.join(o))
def apply(d):
    miss=0
    for f in ('battle.js',):
        s=open(d+'/'+f).read(); n=0
        for i,(g,w,a,b) in enumerate(HOOKS):
            if g!=f: continue
            if b in s: continue
            if s.count(a)!=1: print(f'NOT PLACED {i+1} {f}: {w} (found {s.count(a)} times)'); miss+=1; continue
            s=s.replace(a,b); n+=1
        open(d+'/'+f,'w').write(s); print(f,'placed',n)
    return miss
if __name__=='__main__': md() if sys.argv[1]=='--md' else sys.exit(1 if apply(sys.argv[1]) else 0)
