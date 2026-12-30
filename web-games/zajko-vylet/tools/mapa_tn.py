# Trenčin : vues d'OpenStreetMap (Overpass turbo). Batiments a 0,5 m/px, rues a 1 m/px, altitudes Terrarium z13. Origine : 48.894 N 18.0425 E
import cv2,numpy as np,math
K=1920/1527; LA,LO=48.894,18.0425; M18=156543.034*math.cos(math.radians(LA))/2**18*K; M17,M16=M18*2,M18*4; CX,CY=763.5,415.
B=[(n,-1680,d*720) for n,d in zip('zctv3n ol9cr2 6dxix2 j0j8h8 7y8vgq lw8y04'.split(),range(-3,3))]+[(n,0,d*720) for n,d in zip('kukdc2 gipb6a rtz7wn fgs5f5 oy29pc 23vzft'.split(),range(-3,3))]+[(n,1680,d*720) for n,d in zip('iga0wr hmc0mo e8km1s huahoz 9nj96n 34tmhc'.split(),range(-3,3))]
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
    n=2**13; px=((LO+180)/360*n-4506)*256; py=((1-math.asinh(math.tan(math.radians(LA)))/math.pi)/2*n-2816)*256; m=M18/K*32
    T=np.vstack([cv2.imread(f'shots/{k}.jpg') for k in ('5dlh52','lmytjm')]).astype(float); r,g=T[...,2],T[...,1]; h=np.where(r>r.min()-1,g,g); hi=(g<128); a=np.where(hi,g+256,g)   # > 256 m : violet
    a=a.reshape(512,4,256,4); a=np.median(a.transpose(0,2,1,3).reshape(512,256,16),2); return a,px,py,m
if __name__=='__main__':
    b=mosaic(B,M18,.5); cv2.imwrite('bat.png',b); r=mosaic([('jqerdc',0,0)],M16,1.); r=mosaic([('mk6fpd',0,0)],M17,1.,r); cv2.imwrite('ces.png',r)
    a,px,py,m=dem(); np.savez('dem.npz',a=a,px=px,py=py,m=m); X=lambda x,z:round(float(a[int(py+z/m),int(px+x/m)])); print('chateau',[[X(x,z) for x in range(60,300,30)] for z in range(-120,150,30)]); print('Vah',X(-300,-60),X(-700,400))
    v=r.copy(); s=cv2.resize(b,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA); k=s[...,1]<140; v[k]=v[k]*.4+np.array([160,120,140])*.6
    zz,xx=np.mgrid[Z0:Z1,X0:X1].astype(np.float32); h=cv2.remap(cv2.GaussianBlur(a.astype(np.float32),(0,0),1),xx/m+px,zz/m+py,cv2.INTER_CUBIC)
    for l in range(205,420,5):
        cs,_=cv2.findContours((h>l).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(v,cs,-1,(60,60,200) if l%50 else (0,0,0),1)
    for x in range(-1000,1001,200): cv2.putText(v,str(x),(x-X0,12),0,.4,(0,0,0),1)
    for z in range(-600,701,200): cv2.putText(v,str(z),(2,z-Z0),0,.4,(0,0,0),1)
    cv2.imwrite('v.jpg',v); c=b[int((-230-Z0)*2):int((190-Z0)*2),int((-260-X0)*2):int((330-X0)*2)].copy()
    for x in range(-250,330,50): cv2.putText(c,str(x),((x+260)*2,14),0,.5,(0,0,255),1); cv2.line(c,((x+260)*2,0),((x+260)*2,900),(190,190,190),1)
    for z in range(-200,190,50): cv2.putText(c,str(z),(2,(z+230)*2),0,.5,(0,0,255),1); cv2.line(c,(0,(z+230)*2),(1200,(z+230)*2),(190,190,190),1)
    cv2.imwrite('c.jpg',c)
