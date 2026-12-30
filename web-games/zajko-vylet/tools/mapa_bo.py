# Bojnice : vues d'OpenStreetMap (Overpass turbo). Batiments a 0,5 m/px, rues a 1 m/px, altitudes Terrarium z13. Origine : 48.779 N 18.577 E
import cv2,numpy as np,math
K=1920/1527; LA,LO=48.779,18.577; M18=156543.034*math.cos(math.radians(LA))/2**18*K; M17,M16=M18*2,M18*4; CX,CY=763.5,415.
B=[(n,x,d*720) for x,q in ((-1680,'hbuxce 507r4w vise3x twc4r2 290pz4 n9uijq'),(0,'hg5byj 46kg62 hsfg9m tst4n4 0u0x76 cf1r49'),(1680,'1hl1ja kajkhr 4152f6 mzdjgx ul9szp ltbqef')) for n,d in zip(q.split(),range(-3,3))]
X0,X1,Z0,Z1=-1040,1040,-720,730
def mosaic(views,mpp,out,M=None):
    W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8) if M is None else M; prev=np.zeros((H,W),bool)
    for f,dx,dy in views:
        i=cv2.imread(f'shots/{f}.jpg'); m=np.ones(i.shape[:2],np.uint8); m[:44]=0; m[:232,:38]=0; m[44:80,1160:]=0; m[742:,1300:]=0; m[768:,:68]=0; m[:,:3]=0; m[:,-2:]=0; m[-2:]=0
        A=np.float32([[mpp/out,0,(dx*mpp/K-CX*mpp-X0)/out],[0,mpp/out,(dy*mpp/K-CY*mpp-Z0)/out]]); w=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); q=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST)>0; o=q&prev
        if o.sum(): print(f,dx,dy,'ecart',round(float(np.abs(w[o].astype(int)-M[o]).mean()),1))
        M[q&~prev]=w[q&~prev]; prev|=q
    print('manque',(~prev).mean()); return M
def dem():
    n=2**13; px=((LO+180)/360*n-4518)*256; py=((1-math.asinh(math.tan(math.radians(LA)))/math.pi)/2*n-2820)*256; m=M18/K*32
    T=np.vstack([np.hstack([cv2.imread(f'shots/{k}.png') for k in q]) for q in (('860spi','7lw5dn'),('s8jbic','pdzbkt'))]).astype(float); T=np.median(T.reshape(512,4,512,4,3).transpose(0,2,1,3,4)[:,:,1:3,1:3].reshape(512,512,4,3),2)
    lo=T[...,1]>228; h=np.where(lo,T[...,1],T[...,1]+256); k=np.ones((3,3),np.uint8); bord=(cv2.dilate(lo.astype(np.uint8),k)>0)&(cv2.dilate((~lo).astype(np.uint8),k)>0)&(np.abs(h-256)>1.5); h[bord]=256   # les pixels melanges a cheval sur 256 m
    return h,px,py,m
def rues(out=1.):   # morceaux agrandis d'une seule vue z16 : (nom, coin x, coin y, largeur) en pixels de page
    W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8); m16=M16/K
    for f,x,y,w in RUES:
        i=cv2.imread(f'shots/{f}'); s=w/i.shape[1]*m16; A=np.float32([[s/out,0,((x-CX*K)*m16-X0)/out],[0,s/out,((y-CY*K)*m16-Z0)/out]]); o=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_AREA if s<.7 else cv2.INTER_LINEAR,borderValue=(1,2,3)); k=(o!=np.array((1,2,3))).any(2); k=cv2.erode(k.astype(np.uint8),np.ones((3,3)))>0; M[k]=o[k]
    return M
RUES=[('qudloz.jpg',290,55,680),('lidmt9.jpg',950,55,680),('ytv95c.jpg',290,515,680),('fhg7a6.jpg',950,515,680),('55t46x.png',900,340,400)]
if __name__=='__main__':
    b=mosaic(B,M18,.5); cv2.imwrite('bat.png',b); r=rues(); cv2.imwrite('ces.png',r)
    a,px,py,m=dem(); np.savez('dem.npz',a=a,px=px,py=py,m=m); X=lambda x,z:round(float(a[int(py+z/m),int(px+x/m)])); print("chateau",[[X(x,z) for x in range(-60,200,30)] for z in range(-220,60,30)]); print("sud",X(-300,300),X(500,0),X(600,600),X(-800,-200))
    v=r.copy(); s=cv2.resize(b,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA); k=s[...,1]<140; v[k]=v[k]*.4+np.array([160,120,140])*.6
    zz,xx=np.mgrid[Z0:Z1,X0:X1].astype(np.float32); h=cv2.remap(cv2.GaussianBlur(a.astype(np.float32),(0,0),1),xx/m+px,zz/m+py,cv2.INTER_CUBIC)
    for l in range(240,470,5):
        cs,_=cv2.findContours((h>l).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(v,cs,-1,(60,60,200) if l%50 else (0,0,0),1)
    for x in range(-1000,1001,200): cv2.putText(v,str(x),(x-X0,12),0,.4,(0,0,0),1)
    for z in range(-600,701,200): cv2.putText(v,str(z),(2,z-Z0),0,.4,(0,0,0),1)
    cv2.imwrite('v.jpg',v); c=b[int((-260-Z0)*2):int((190-Z0)*2),int((-120-X0)*2):int((480-X0)*2)].copy(); q=cv2.resize(r[-260-Z0:190-Z0,-120-X0:480-X0],None,fx=2,fy=2); c=np.where((c<200).any(2,keepdims=True),(c*.5+110).astype(np.uint8),q)
    for x in range(-100,480,50): cv2.putText(c,str(x),((x+120)*2,14),0,.5,(0,0,255),1); cv2.line(c,((x+120)*2,0),((x+120)*2,900),(190,190,190),1)
    for z in range(-250,190,50): cv2.putText(c,str(z),(2,(z+260)*2),0,.5,(0,0,255),1); cv2.line(c,(0,(z+260)*2),(1200,(z+260)*2),(190,190,190),1)
    cv2.imwrite('c.jpg',c)
