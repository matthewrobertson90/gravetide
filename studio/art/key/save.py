import cv2
a=cv2.imread('/tmp/key/final.png'); cv2.imwrite('key_master.jpg',a,[1,92])
cv2.imwrite('../../../assets/bio/title.webp',cv2.resize(a,(1600,1400),interpolation=cv2.INTER_AREA),[64,93])
