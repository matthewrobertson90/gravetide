import json
# 1. bait with real taps, launch, take the fog prompt, then the bell shop: reroll, hold, buy
print('cradle',await ev("[HB.S.ch,HB.S.l]"))
await tap('.cup:not(.lk)',0,500); await tap('.lu[data-l=bell3]',0,400); await tap('.lu[data-l=fog1]',0,400); await tap('.ltray button[data-a=hbclose]'); print('hung',await ev("HB.S.l")); await shot('set')
async def haul():
    seen=[]
    for k in range(60):
        st=await ev("({bell:!!document.querySelector('.bellp'),ov:!document.getElementById('ov').hidden,gem:document.querySelectorAll('#sheet .pick [data-a=gp]').length,foot:[...document.querySelectorAll('#sheet .foot button:not(:disabled)')].map(b=>b.dataset.a),uni:!!document.getElementById('uni')})")
        if st['bell']:
            await pg.wait_for_timeout(900); await shot('bell0'); print(' tolls',await ev("acts._r?.r.bell.tolls||0"),await ev("acts._r.r.bell.offers.map(o=>o.name+' '+o.price)"))
            await tap('.bellp [data-a=hbbr]',0,700); print(' after reroll',await ev("[acts._r.r.bell.free,acts._r.r.bell.tolls]"))
            i=await ev("acts._r.r.bell.offers.findIndex(o=>!o.sold)"); await tap('.bellp .wr',i,400); await shot('bell1'); b=await ev("acts._r.r.bell.gift"); await tap('.bellp [data-a=hbbt]',0,700); print(' took',await ev("acts._r.r.bell.took"),'gift was',b,'tolls',await ev("acts._r.r.bell.tolls"))
            j=await ev("acts._r.r.bell.offers.findIndex(o=>!o.sold)"); await tap('.bellp .wr',j,400); await tap('.bellp [data-a=hbbh]',0,700); print(' held',await ev("JSON.stringify(h.held)")); await shot('bell2'); await tap('.bellp [data-a=hbbx]',0,900); seen.append('bell'); continue
        if st['uni']: await pg.touchscreen.tap(195,300); await pg.wait_for_timeout(500); continue
        if st['ov'] and st['gem']: await tap('#sheet .pick [data-a=gp]',0,500); continue
        if st['ov'] and st['foot']: return seen,st['foot']
        await pg.touchscreen.tap(195,110); await pg.wait_for_timeout(500)
    return seen,None
async def go_fight(tag):
    await tap('.hd2',0,200); await pg.wait_for_function("C&&!document.getElementById('fight').hidden",timeout=60000); await pg.wait_for_timeout(600); r=await fight(400,fog=1,god=True); print(tag,r)
await go_fight('map 1'); print(await haul()); await shot('haul')
# 2. chart button, save the course, run again
await tap('#sheet .foot [data-a=done]',0,1500); print('back',await ev("[HB.S.at,HB.S.ch,HB.S.l]")); await tap('.side[data-a=hbcourses]',0,600); await tap('[data-a=hbsavec]',0,700); print('courses',await ev("JSON.stringify(h.courses.map(c=>[c.n,c.cid,c.t,c.r,c.lures]))")); await shot('course'); await tap('[data-a=hbrun]',0,1200); print('ran',await ev("[HB.S.ch,HB.S.l,HB.S.crs]"))
await go_fight('map 2'); s=await haul(); print(s,'held came back:',await ev("acts._r.r.bell?.offers.some(o=>o.held)")); print('log',await ev("JSON.stringify([h.log[0].course,EG.courseStats(h,0)])"))
await tap('#sheet .foot [data-a=again]',0,1500); print('again',await ev("[HB.S.at,HB.S.ch,HB.S.l,HB.S.crs]")); await shot('again')
