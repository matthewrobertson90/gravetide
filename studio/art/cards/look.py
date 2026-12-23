import sys; from paint import *
n=sys.argv[2:]; o=[]
for a in n:
    if not os.path.exists(HERO+a+".npy"): continue
    c,al=hero(a); g=np.ones((W,W,3),np.float32)*lin('#1c4a50'); s=film(over(g*.5,c,al)); o.append(cv2.resize((s*255).astype(np.uint8)[...,::-1],(384,384),interpolation=cv2.INTER_AREA))
k=min(4,len(o)); 
while len(o)%k: o.append(o[0]*0)
cv2.imwrite('/home/claude/studio/cards/wip/'+sys.argv[1]+'.png',np.vstack([np.hstack(o[i:i+k]) for i in range(0,len(o),k)]))
