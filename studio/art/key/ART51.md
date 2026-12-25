# Art in 5.1
Every picture is being rendered again from its old sculpture with `studio/aaa.py` (switched on in `studio/kit.py`): camera-fixed studio light, fine grain, uneven gloss, quieter colour. `AAA_SMP=18 AAA_PX=1040` are the settings used. Creatures use `aaa.CREA`.

## Art still to render
One line a job, in order; run from the repository after `studio/setup.sh`.
```
cd /home/claude/studio/roster_b1 && for p in i a; do python3 dredge.py $p final; python3 bands.py b_dredge $p 0 n1 s16; done; python3 post.py b_dredge save bands1
cd /home/claude/studio/rivals && for p in i a post; do python3 b_harbour.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_boy.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_diver.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_ferryman.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_magistrate.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_twins.py $p final; done
cd /home/claude/studio/rivals && for p in i a post; do python3 r_widow.py $p final; done
cd /home/claude/studio/heroes && python3 p2_reaver.py i a post final
cd /home/claude/studio/heroes && python3 p2_stalker.py i a post final
cd /home/claude/studio/heroes && for h in binder pyre storm; do python3 p1_$h.py i final; python3 p1_$h.py a final; python3 p1_post.py h_$h final; done
cd /home/claude/studio/creA && python3 husk.py i final; python3 husk.py a final
cd /home/claude/studio/creA && python3 hound.py i final; python3 hound.py a final
cd /home/claude/studio/creA && python3 skitter.py i final; python3 skitter.py a final
cd /home/claude/studio/creA && python3 bloater.py i final; python3 bloater.py a final
cd /home/claude/studio/creB && python3 archer.py i final; python3 archer.py a final; python3 post.py archer final
cd /home/claude/studio/creB && python3 acolyte.py i final; python3 acolyte.py a final; python3 post.py acolyte final
cd /home/claude/studio/creB && python3 brute.py i final; python3 brute.py a final; python3 post.py brute final
cd /home/claude/studio/creB && python3 wisp.py i final; python3 wisp.py a final; python3 post.py wisp final
cd /home/claude/studio/creB && python3 crab.py i final; python3 crab.py a final; python3 post.py crab final
cd /home/claude/studio/roster1 && python3 eels.py i final; python3 eels.py a final
cd /home/claude/studio/roster1 && python3 lamplighter.py i final; python3 lamplighter.py a final
cd /home/claude/studio/roster1 && python3 potter.py i final; python3 potter.py a final
cd /home/claude/studio/roster1 && python3 stoker.py i final; python3 stoker.py a final
cd /home/claude/studio/roster2 && python3 run.py bearer ia final
cd /home/claude/studio/roster2 && python3 run.py chorister ia final
cd /home/claude/studio/roster2 && python3 run.py leech ia final
cd /home/claude/studio/roster2 && python3 run.py netter ia final
cd /home/claude/studio/roster3 && python3 buoy.py i final; python3 buoy.py a final; python3 post.py buoy final
cd /home/claude/studio/roster3 && python3 cart.py i final; python3 cart.py a final; python3 post.py cart final
cd /home/claude/studio/roster3 && python3 ray.py i final; python3 ray.py a final; python3 post.py ray final
cd /home/claude/studio/roster3 && python3 whaler.py i final; python3 whaler.py a final; python3 post.py whaler final
cd /home/claude/studio/heroes && python3 p1_crew.py deckhand i final; python3 p1_crew.py deckhand a final; python3 p1_post.py c_deckhand final
cd /home/claude/studio/heroes && python3 p1_crew.py bell i final; python3 p1_crew.py bell a final; python3 p1_post.py c_bell final
cd /home/claude/studio/heroes && python3 p1_crew.py lamp i final; python3 p1_crew.py lamp a final; python3 p1_post.py c_lamp final
cd /home/claude/studio/heroes && python3 p1_crew.py net i final; python3 p1_crew.py net a final; python3 p1_post.py c_net final
cd /home/claude/studio/heroes && python3 p1_crew.py captain i final; python3 p1_crew.py captain a final; python3 p1_post.py c_captain final
cd /home/claude/studio/heroes && python3 p2_crew.py gunner i a post final
cd /home/claude/studio/heroes && python3 p2_crew.py diver i a post final
cd /home/claude/studio/heroes && python3 p2_crew.py powder i a post final
cd /home/claude/studio/heroes && python3 p2_crew.py dog i a post final
cd /home/claude/studio/heroes && python3 p2_crew.py echo i a post final
cd /home/claude/studio/v5 && python3 decoy.py decoy i final; python3 decoy.py decoy a final; python3 post5.py fig c_decoy final
cd /home/claude/studio/v5 && python3 rodfig.py i a 2 1 final; python3 post5.py fig c_rod final
cd /home/claude/studio/heroes && python3 p2_choir.py i a post final
cd /home/claude/studio/heroes && for n in hound husk; do python3 p2_$n.py i final; python3 p2_$n.py a final; done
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
```
