# Presov : vues d'OpenStreetMap (Overpass turbo). Batiments a 0,5 m/px, rues a 1 m/px, altitudes Terrarium z13. Origine : 48.9978 N 21.2345 E
import cv2,numpy as np,math
K=1920/1527; LA,LO=48.9978,21.2345; M18=156543.034*math.cos(math.radians(LA))/2**18*K; M16=M18*4; CX,CY=1392/K,521/K
X0,X1,Z0,Z1=-1040,1040,-560,1240
def mosaic(out):
    W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8); prev=np.zeros((H,W),bool)
    for c,cx in enumerate((-867.2,-520.8,-174.4,174,521,868)):
        for k in range(11):
            i=cv2.imread(f'shots/b{c}{k}.jpg'); m=np.ones(i.shape[:2],np.uint8); m[:44]=0; m[:,:691]=0; m[:232,:726]=0; m[44:80,1158:]=0; m[742:,1318:]=0; m[768:,:758]=0; m[:,-2:]=0; m[-2:]=0
            dz=-550+172.86*k; A=np.float32([[M18/out,0,(cx-CX*M18-X0)/out],[0,M18/out,(dz-CY*M18-Z0)/out]])
            w=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); q=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST)>0; o=q&prev
            if o.sum(): print(c,k,'ecart',round(float(np.abs(w[o].astype(int)-M[o]).mean()),1),end=' ; ')
            M[q&~prev]=w[q&~prev]; prev|=q
    print('manque',(~prev).mean()); return M
def dem():
    n=2**13; px=((LO+180)/360*n-4578)*256; py=((1-math.asinh(math.tan(math.radians(LA)))/math.pi)/2*n-2813)*256; m=M18/K*32
    T=np.hstack([cv2.imread(f'shots/{k}.png') for k in ('rv9b31','cyim29')]).astype(float); T=np.median(T.reshape(256,4,512,4,3).transpose(0,2,1,3,4)[:,:,1:3,1:3].reshape(256,512,4,3),2)
    lo=T[...,1]>228; h=np.where(lo,T[...,1],T[...,1]+256); k=np.ones((3,3),np.uint8); bord=(cv2.dilate(lo.astype(np.uint8),k)>0)&(cv2.dilate((~lo).astype(np.uint8),k)>0)&(np.abs(h-256)>1.5); h[bord]=256
    return h,px,py,m
# nom, coin x, coin y, largeur (pixels de page), centre de la vue en pixels, puis en metres
RUES=[('lumc3v.jpg',280,55,680,960,0,0),('qytz4l.jpg',950,55,680,960,0,0),('5eyjyp.jpg',280,505,680,960,0,0),('ujb9yx.jpg',950,505,680,960,0,0),('04z2a3.jpg',870,330,525,1392,-300,980),('9l2vhq.jpg',1390,330,525,1392,-300,980),('ds1aco.jpg',1390,330,525,1392,400,980)]
def rues(out=1.):
    W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8); m16=M16/K
    for f,x,y,l,cx,mx,mz in RUES:
        i=cv2.imread(f'shots/{f}'); 
        if f[0]=='q': i[8:86,998:]=255
        s=l/i.shape[1]*m16; A=np.float32([[s/out,0,((x-cx)*m16+mx-X0)/out],[0,s/out,((y-521)*m16+mz-Z0)/out]]); o=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(1,2,3)); k=(o!=np.array((1,2,3))).any(2); k=cv2.erode(k.astype(np.uint8),np.ones((3,3)))>0; M[k]=o[k]
    return M
if __name__=='__main__':
    b=mosaic(.5); cv2.imwrite('bat.png',b); r=rues(); cv2.imwrite('ces.png',r)
    a,px,py,m=dem(); np.savez('dem.npz',a=a,px=px,py=py,m=m); X=lambda x,z:round(float(a[int(py+z/m),int(px+x/m)])); print('alt ouest',[[X(x,z) for x in range(-1000,-300,100)] for z in range(-300,701,200)]); print('hlavna',[X(x,z) for x,z in ((400,-300),(400,0),(450,200),(560,400))],'riv',X(-120,0))
    v=r.copy(); s=cv2.resize(b,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA); k=s[...,1]<140; v[k]=v[k]*.4+np.array([160,120,140])*.6
    zz,xx=np.mgrid[Z0:Z1,X0:X1].astype(np.float32); h=cv2.remap(cv2.GaussianBlur(a.astype(np.float32),(0,0),1),xx/m+px,zz/m+py,cv2.INTER_CUBIC)
    for l in range(235,420,5):
        cs,_=cv2.findContours((h>l).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(v,cs,-1,(60,60,200) if l%50 else (0,0,0),1)
    for x in range(-1000,1001,100): cv2.putText(v,str(x),(x-X0-12,12),0,.4,(0,0,0),1)
    for z in range(-500,1240,100): cv2.putText(v,str(z),(2,z-Z0),0,.4,(0,0,0),1)
    cv2.imwrite('v.jpg',v)
    def det(n,x0,x1,z0,z1,g=50):
        c=b[(z0-Z0)*2:(z1-Z0)*2,(x0-X0)*2:(x1-X0)*2].copy(); q=cv2.resize(r[z0-Z0:z1-Z0,x0-X0:x1-X0],None,fx=2,fy=2); c=np.where((c<200).any(2,keepdims=True),(c*.5+110).astype(np.uint8),q)
        for x in range(x0-x0%g+g,x1,g): cv2.putText(c,str(x),((x-x0)*2,14),0,.5,(0,0,255),1); cv2.line(c,((x-x0)*2,0),((x-x0)*2,9999),(190,190,190),1)
        for z in range(z0-z0%g+g,z1,g): cv2.putText(c,str(z),(2,(z-z0)*2),0,.5,(0,0,255),1); cv2.line(c,(0,(z-z0)*2),(9999,(z-z0)*2),(190,190,190),1)
        cv2.imwrite(n,c)
    det('c1.jpg',220,760,-420,60); det('c2.jpg',260,800,0,480); det('c3.jpg',-900,-360,860,1240)
