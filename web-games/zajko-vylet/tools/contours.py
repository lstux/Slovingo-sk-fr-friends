import cv2,numpy as np
M=cv2.imread('mosaic.png'); hsv=cv2.cvtColor(M,cv2.COLOR_BGR2HSV).astype(int)
B,G,R=[M[...,k].astype(int) for k in range(3)]
rg=R-G; f=(rg+128).clip(0,255).astype(np.uint8); med=cv2.medianBlur(f,17).astype(int)
bg=cv2.medianBlur(M,17).astype(int); dk=bg.sum(2)-M.astype(int).sum(2)
brown=((f-med>=7)&(B-G<6)&(dk>4)&(dk<230)).astype(np.uint8)
# exclure routes jaunes/orange, batiments
road=((hsv[...,1]>110)&(hsv[...,2]>200)&(hsv[...,0]>8)&(hsv[...,0]<32)).astype(np.uint8)
road=cv2.dilate(cv2.morphologyEx(road,cv2.MORPH_OPEN,np.ones((4,4))),np.ones((9,9)))
b=brown.copy(); b[road>0]=0
b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((3,3)))
from skimage.morphology import skeletonize,remove_small_objects
from skimage.measure import label,regionprops
L=label(b,connectivity=2); keep=np.zeros_like(b)
for r in regionprops(L):
    if max(r.bbox[2]-r.bbox[0],r.bbox[3]-r.bbox[1])>=14: keep[tuple(r.coords.T)]=1
sk=skeletonize(keep>0); np.save('sk.npy',sk)
v=np.full(M.shape,255,np.uint8); v[M.sum(2)==0]=200; v[cv2.dilate(sk.astype(np.uint8),np.ones((2,2)))>0]=(0,60,160)
for x in range(0,3700,250): cv2.line(v,(x,0),(x,2949),(230,220,200),1); cv2.putText(v,str(x),(x+2,14),0,.5,(200,0,0),1)
for y in range(0,2950,250): cv2.line(v,(0,y),(3699,y),(230,220,200),1); cv2.putText(v,str(y),(2,y+14),0,.5,(200,0,0),1)
cv2.imwrite('sk.png',v); cv2.imwrite('sk_s.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
