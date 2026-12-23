import json,os
SC=dict(slipway='Chart tab, launch',locker='Gear tab',cardtable='Skills tab',treefloor='Tree tab',mirror='Hero tab',office='Letters',market='Slack Market',ledger='Ledger',charttable='Chart tab, sea chart')
o=['# Places: where things sit','','All numbers are percentages of the image. `x y` is the centre, `w h` the size, measured from the top left. They come from the scene files themselves, so they are exact, not eyeballed.','Machine-readable copy: `/home/claude/studio/place/layout.json` as `layout[scene].p` (portrait 900x1600) and `.w` (landscape 1600x1000).','','## Rules','- Put the image and its objects in ONE box that keeps the image ratio (9:16 or 16:10), sized to cover the screen and centred. Place objects as percentages of that box, never of the screen.','- Cover cropping cuts the sides of the portrait art: a 390x780 phone shows x 5.6 to 94.4, a 390x844 phone x 8.9 to 91.1. Everything you must touch is inside x 10 to 90.','- Header covers about y 0 to 9 and the tab rail y 90 to 100. Only scenery lives there.','- Light comes from the upper left. Contact shadows fall down and right. Recess floors are about sRGB 20 to 30, so objects need their own shadow plus a little light behind them.','- Every listed plane is square to the camera: a rectangle here is a true rectangle on screen. No CSS skew.','- `recess` sink an object, let the lip overlap it by 1 to 2 px. `hook` hang from this point. `row` stand on its lower edge. `safe` text and lists. `surface` a blank material for wording.','']
J={}
for s,t in SC.items():
    J[s]={}; o.append(f'## {s} ({t})')
    for v,n in (('p',f'{s}.webp, portrait'),('w',f'{s}_w.webp, landscape')):
        f=f'/home/claude/studio/place/out/{s}_{v}.json'
        if not os.path.exists(f): continue
        m=json.load(open(f))['marks']; J[s][v]=m; o+=['',f'**{n}**','','| name | kind | x | y | w | h | note |','|---|---|---|---|---|---|---|']; q=lambda a:'' if a is None else f'{a:g}'
        o+=[f"| {k} | {a['kind']} | {q(a['x'])} | {q(a['y'])} | {q(a['w'])} | {q(a['h'])} | {a['note']} |" for k,a in m.items()]
    o.append('')
open('/home/claude/studio/place/LAYOUT.md','w').write('\n'.join(o)); json.dump(J,open('/home/claude/studio/place/layout.json','w'),indent=0); print({k:list(v) for k,v in J.items()})
