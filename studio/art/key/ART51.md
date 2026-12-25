# Art in 5.1
Every picture is being rendered again from its old sculpture with `studio/aaa.py` (switched on in `studio/kit.py`): camera-fixed studio light, fine grain, uneven gloss, quieter colour. `AAA_SMP=18 AAA_PX=1040` are the settings used. Creatures use `aaa.CREA`.

## Art still to render
One line a job, in order; run from the repository after `studio/setup.sh`.
```
export AAA_KW='{"fill":28,"exp":0.52,"sat":1.18,"rim":130}'; cd /home/claude/studio/roster1 && python3 eels.py i final; python3 eels.py a final
export AAA_KW='{"fill":28,"exp":0.52,"sat":1.18,"rim":130}'; cd /home/claude/studio/creB && python3 crab.py i final; python3 crab.py a final; python3 post.py crab final
cd /home/claude/studio/items && python3 go.py f items1,items2,items3,items4 sword,axe,shield,ring,bow,wand,staff,sceptre
cd /home/claude/studio/items && python3 go.py f items2,items3,items4 knife,orb,quiver,idol,helm,hood,crown,plate
cd /home/claude/studio/items && python3 go.py f items3,items4 leather,robe,glove,boot,belt,amulet,gem
cd /home/claude/studio/items && python3 go.py f embers all
cd /home/claude/studio/letters && python3 things.py f cur_tallow,x_glass,x_invite,x_ripkey,x_salt,x_seal0,x_seal1,x_seal2
cd /home/claude/studio/uniqA && python3 go2.py u0,u1,u2,u3,u4,u5,u6,u7
cd /home/claude/studio/uniqA && python3 go2.py u8,u9,u10,u11,u12,u34,u35,u36
cd /home/claude/studio/uniqA && python3 go2.py u37,u38,u39,u40,u41,u42,u43,b32,b33,b34
cd /home/claude/studio/uniqB && python3 go.py f uniq1
cd /home/claude/studio/uniqB && python3 go.py f uniq2
cd /home/claude/studio/uniqB && python3 go.py f uniq3
cd /home/claude/studio/uniqB && python3 go.py f base
cd /home/claude/studio/uniqB && python3 go.py f kept
cd /home/claude/studio/v5 && python3 uniq5.py u56 u58 u59 u60 u61 u62 u63 u64 u65 u66 final
cd /home/claude/studio/v5 && python3 uniq5.py u67 u68 u69 u70 u71 u72 u73 u74 u75 u76 final
cd /home/claude/studio/letters && python3 lures2.py f rip1,rip2,rip3,hold1,hold2,hold3,rival1,rival2,rival3,shrine1,shrine2,shrine3
cd /home/claude/studio/letters && python3 lures2.py f bell1,bell2,bell3,fog1,fog2,fog3,post1,post2,post3,chart1,chart2,chart3
cd /home/claude/studio/letters && python3 lures2.py f chandler1,chandler2,chandler3,magpie1,magpie2,magpie3,crown1,crown2,crown3,gem1,gem2,gem3
cd /home/claude/studio/items && python3 go.py f sups all
cd /home/claude/studio/heroes && python3 p1_knack.py final
cd /home/claude/studio/v5 && python3 knack5.py blind graveside final
cd /home/claude/studio/letters && python3 ctex.py; python3 charts.py f 0,1,2,3,4,5
cd /home/claude/studio/letters && python3 let.py f l0,l1,l2,l3,l4,l5,l6,l7,l8,l9,l10
cd /home/claude/studio/letters && python3 let.py f l11,l12,l13,l14,l15,l16,l17,l18,l19,l20,l21
cd /home/claude/studio/letters && python3 let.py f l22,l23,l24,l25,l26,l27,l28,l29,l30,l31,l32
cd /home/claude/studio/letters && python3 let.py f l33,l34,l35,l36,l37,l38,l39,l40,l41,l42
cd /home/claude/studio/props && for n in 0_rock1 0_rock2 0_rock3 1_rock1 1_rock2 1_rock3 2_rock1 2_rock2 2_rock3; do python3 props.py $n final; done
cd /home/claude/studio/props && for n in 3_rock1 3_rock2 3_rock3 4_rock1 4_rock2 4_rock3 5_rock1 5_rock2 5_rock3; do python3 props.py $n final; done
cd /home/claude/studio/props && for n in chest chest_open keg lantern shrine signal spore vent; do python3 props.py $n final; done
```
