import cv2,numpy as np
from skimage.measure import label,regionprops
M=cv2.imread('mosaic.png'); I=M.astype(int); hsv=cv2.cvtColor(M,cv2.COLOR_BGR2HSV).astype(int)
yel=((hsv[...,1]>95)&(hsv[...,2]>215)&(hsv[...,0]>=20)&(hsv[...,0]<=33)&(I[...,1]>195)&(I[...,2]>225)).astype(np.uint8)
ora=((hsv[...,1]>130)&(hsv[...,2]>200)&(hsv[...,0]>=8)&(hsv[...,0]<20)).astype(np.uint8)
dark=(I.max(2)<95).astype(np.uint8)
# blanc borde de noir : blanc pur a moins de 5 px d'un lisere sombre des deux cotes
wh=(I.min(2)>=247).astype(np.uint8); wh=cv2.morphologyEx(wh,cv2.MORPH_OPEN,np.ones((3,3)))
D=cv2.distanceTransform(1-dark,cv2.DIST_L2,5); ok=np.zeros_like(wh)
L=label(wh,connectivity=1)
for r in regionprops(L):
    c=r.coords
    if r.area<60: continue
    d=D[c[:,0],c[:,1]]
    if d.max()<7.5 and np.median(d)<4.5: ok[c[:,0],c[:,1]]=1
v=M.copy()//2+110; v[ora>0]=(0,100,255); v[yel>0]=(0,200,230); v[ok>0]=(200,60,200)
np.savez_compressed('rm.npz',yel=yel,ora=ora,wh=ok,dark=dark)
cv2.imwrite('rm.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
g=((I.max(2)-I.min(2)<14)&(I.max(2)>62)&(I.max(2)<118)).astype(np.uint8); g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3)))
n,l,st,ce=cv2.connectedComponentsWithStats(g,connectivity=4); a=st[1:,4]; print('bat',n,(a>14).sum(),np.percentile(a,[10,50,90,99]))
cv2.imwrite('bat.png',g*255)
