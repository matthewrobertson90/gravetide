print('hint',await ev("document.querySelector('.hnote')?.innerText")); await shot('h0')
for m in range(6):
    await tap('.hd2',0,200); await pg.wait_for_function("C&&!document.getElementById('fight').hidden",timeout=30000); await pg.wait_for_timeout(700)
    r=await fight(200,fog=1); print('map',m+1,r,await ev("({won:acts._r?.r.won,maps:h.st.maps,lvl:h.lvl,let:h.letters,lure:h.lures})"))
    await pg.wait_for_timeout(1500)
    for k in range(40):   # through the haul: skip reveals, bell, gem, then the primary button
        st=await ev("({bell:!!document.querySelector('.bellp'),ov:!document.getElementById('ov').hidden,gem:document.querySelectorAll('#sheet .pick [data-a=gp]').length,on:0,foot:[...document.querySelectorAll('#sheet .foot button:not(:disabled), #sheet .k-text')].map(b=>b.dataset.a),uni:!!document.getElementById('uni')})")
        if not st['ov'] and not st['bell'] and not st['uni']: break
        if st['uni']: await pg.touchscreen.tap(195,300); await pg.wait_for_timeout(500); continue
        if st['bell']: await tap('[data-a=hbbx]',0,600); continue
        if st['gem']: await tap('#sheet .pick [data-a=gp]',0,500); continue
        if 'done' in st['foot']: await tap('#sheet .foot .go',0,1700); continue
        await pg.touchscreen.tap(195,120); await pg.wait_for_timeout(500)
    print('  hint',await ev("[HB.S.at,document.querySelector('.hnote')?.innerText?.slice(0,60),document.querySelectorAll('.flags .bdg').length]")); await shot(f'h{m+1}')
    h=await ev("HB.S.hint")
    if h=='roll': await tap('.emb[data-v=kindle]',0,1200)
    elif h=='lure': await tap('.cup:not(.lk)',0,500); await tap('.lu',0,400); await tap('.ltray button[data-a=hbclose]')
    elif h in('letter','full'):
        await tap('.flags [data-v=post]',0,900); await tap('.env',0,700); await shot('letter')
        if h=='full': await tap('[data-a=hbhand]',0,3600); await shot('hand'); await tap('[data-a=hbtook]')
        else: await tap('[data-a=hbx]')
        await tap('.flags [data-v=slip]',0,700)
    elif h=='sound': await tap('.flags [data-v=sea]',0,900); await tap('.top2 [data-v=sound]',0,1200); await tap('#sn-h0',0,500); await shot('sound'); await tap('[data-a=hbsgo]',0,900); print('  nodes',await ev("EG.plan(h).nodes")); await tap('.flags [data-v=slip]',0,700)
    elif h: await tap('.hnote [data-a=hbgot]')
    print('  after',h,await ev("[HB.S.hint,!!document.querySelector('.hnote'),JSON.stringify(h.hb.g)]"))
