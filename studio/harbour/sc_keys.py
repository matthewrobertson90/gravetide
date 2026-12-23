for cid,sp in (('tide',0),('g1',1),('harbour',0),('abyss',0)):
    await ev("shut();C=null;Object.assign(h.keys,{rip:1,g0:1,g1:1,g2:1,inv:1});town('atlas');HB.open('slip')"); await pg.wait_for_timeout(600); await tap('.side[data-a=hbcase]',0,600); await tap('.kline',0,900)
    i=await ev(f"EG.keyCharts(h).findIndex(c=>c.cid=='{cid}'&&!!c.sp=={'true' if sp else 'false'})"); await tap(f'.hkr [data-a=hbkey][data-v="{i}"]',0,900); await tap('.hd2',0,200); await pg.wait_for_function("C&&!document.getElementById('fight').hidden",timeout=90000); await pg.wait_for_timeout(500); print(cid,sp,await ev("[C.map.id,C.map.n,C.map.tier,JSON.stringify(h.keys),h.lures.crown3]"))
    await ev("C.over='lost';F.q=[];C.ev=[]"); await pg.wait_for_timeout(2500)
