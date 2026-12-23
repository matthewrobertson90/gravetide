import json
# every kind of letter reward, handed in with taps
await tap('.flags [data-v=post]',0,900)
kinds={'uniq':'l0','fam':'l3','lures':'l6','cur':'l8','mod':'l10','gem':'l17','cuniq':'l25','key':'l26','kept':'l34'}
for k,id in kinds.items():
    await ev("shut();acts.hbx&&document.querySelector('.hbx')&&acts.hbx()"); await pg.wait_for_timeout(300); b=await ev(f"[h.letters.{id},h.bag.length,JSON.stringify(h.keys)]")
    if not await tap(f'.env[data-v={id}]',0,600): continue
    if not await tap('[data-a=hbhand]',0,200): continue
    for q in range(26):
        if await ev("!!document.querySelector('[data-a=hbtook]')"): break
        if k=='kept' and q>12: await pg.touchscreen.tap(195,200)
        await pg.wait_for_timeout(300)
        if k=='kept' and q>18 and await ev("!document.querySelector('.hbx')&&!document.getElementById('uni')&&!document.querySelector('[id^=kept]')"): break
    await shot('r_'+k); t=await ev("document.querySelector('.prz h1')?.innerText"); 
    if await ev("!!document.querySelector('[data-a=hbtook]')"): await tap('[data-a=hbtook]',0,600)
    print(k,t,b,'->',await ev(f"[h.letters.{id}||0,h.bag.length,JSON.stringify(h.keys),h.bag[h.bag.length-1]?.r]"))
# bench: raise, hold, tincture graft, through the item sheet
await ev("(()=>{const i=h.bag.find(x=>x.r==2)||0;const it=makeItem(40,2,{kind:'ring'});it.mods=it.mods.slice(0,4);h.bag.push(it);window._it=it.id;changed();town('gear');acts.item(it.id)})()"); await pg.wait_for_timeout(900)
if not await ev("!!document.querySelector('.ubench.open')"): await tap('#sheet [data-a=bench]',0,700)
await shot('bench0'); print('lines',await ev("JSON.stringify(findIt(_it).mods)"),await ev("h.dust"))
for a in ('holdp','raise'):
    ok=await ev(f"!document.querySelector('[data-a=bwork][data-v={a}]')?.disabled"); print(a,'enabled',ok); await tap(f'#sheet [data-a=bwork][data-v={a}]',0,700); await shot('bench_'+a)
print('sheet acts',await ev("[...new Set([...document.querySelectorAll('#sheet [data-a]')].map(b=>b.dataset.a))]"))
r=await ev("[...document.querySelectorAll('#sheet [data-a=rline],#sheet [data-a=raise],#sheet [data-a=bline]')].length"); print('raise lines',r)
if r: await tap('#sheet [data-a=rline],#sheet [data-a=raise],#sheet [data-a=bline]',0,700)
print('after raise',await ev("JSON.stringify(findIt(_it).mods)"),await ev("h.dust"))
await tap('#sheet [data-a=cpick][data-v=graft]',0,600); print('tinctures',await ev("[...document.querySelectorAll('#sheet [data-a=tin]')].map(b=>b.innerText)")); await tap('#sheet [data-a=tin]',0,600); await shot('bench_tin'); b=await ev("JSON.stringify(h.tinct)"); await tap('#sheet [data-a=craft]',0,800); print('graft',b,await ev("[JSON.stringify(h.tinct),findIt(_it).mods.length]"))
# key run
await ev("shut();h.keys.rip=1;town('atlas');HB.open('slip')"); await pg.wait_for_timeout(700); await tap('.ktag',0,900); await shot('keys'); await tap('.hkr .on[data-a=hbkey]',0,900); print('cradle',await ev("[HB.S.chO?.cid,HB.S.l]")); await shot('keyset'); await tap('.hd2',0,200); await pg.wait_for_function("C&&!document.getElementById('fight').hidden",timeout=60000); await pg.wait_for_timeout(900); print('rip',await ev("[C.map.id,C.map.n,h.keys.rip,C.snap().clock]")); await shot('rip'); r=await fight(300,fog=1,god=True); await pg.wait_for_timeout(4000); print(r,await ev("[acts._r?.r.won,Object.keys(acts._r?.r.inks||{}),acts._r?.r.haul.total]")); await shot('ripend')
