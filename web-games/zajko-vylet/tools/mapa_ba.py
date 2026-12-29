# Bratislava : vues d'OpenStreetMap (Overpass turbo). Batiments a 0,5 m/px, rues a 1 m/px. Origine : 48.1425 N 17.1075 E
import cv2,numpy as np,math
K=1920/1527; M18=156543.034*math.cos(math.radians(48.1425))/2**18*K; M17=M18*2; CX,CY=763.5,415.
B=[(n,-1680,d*720) for n,d in zip('rbq2ha oxnxb8 pb6cb6 4i1ovn toith5 iig80h'.split(),range(-3,3))]+[('whl497',0,-2160),('sibld5',0,-1440),('55k5o7',0,-720),('8v3ki3',0,0),('hwlswj',0,720),('soynq0',0,1440),('p766kw',1680,-2160),('j8dm4e',1680,-1440),('qb5xyl',1680,-720),('a0aqzs',1680,0),('8yw86y',1680,720)]
R=[('nabg0q',0,0),('0rqnwk',0,720),('9wd9o7',0,1440),('7n76u3',-960,720),('mb9tc1',-960,0),('iawp6l',-960,-720),('jnrn7b',0,-720),('5p5ml5',960,-720),('au3mh4',960,0),('mbqa2m',960,720)]
X0,X1,Z0,Z1=-1040,1040,-900,900
def mosaic(views,mpp,out):
    W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8); prev=np.zeros((H,W),bool)
    for f,dx,dy in views:
        i=cv2.imread(f'shots/{f}.jpg'); m=np.ones(i.shape[:2],np.uint8); m[:43]=0; m[:232,:38]=0; m[44:80,1160:]=0; m[742:,1285:]=0; m[768:,:68]=0; m[:,:2]=0
        ox=(dx*mpp/K-CX*mpp-X0)/out; oy=(dy*mpp/K-CY*mpp-Z0)/out; A=np.float32([[mpp/out,0,ox],[0,mpp/out,oy]])
        w=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); q=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST)>0; o=q&prev
        if o.sum(): print(f,dx,dy,'ecart',round(float(np.abs(w[o].astype(int)-M[o]).mean()),1),o.sum())
        M[q&~prev]=w[q&~prev]; prev|=q
    print('manque',(~prev).mean()); return M
if __name__=='__main__':
    b=mosaic(B,M18,.5); cv2.imwrite('bat.png',b); r=mosaic(R,M17,1.); cv2.imwrite('ces.png',r); v=r.copy(); s=cv2.resize(b,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA); k=s[...,1]<140; v[k]=v[k]*.4+np.array([160,120,140])*.6
    for x in range(-1000,1001,200): cv2.putText(v,str(x),(x+1040,12),0,.4,(0,0,0),1); v[:,x+1040]=v[:,x+1040]*.8
    for z in range(-800,801,200): cv2.putText(v,str(z),(2,z+900),0,.4,(0,0,0),1); v[z+900]=v[z+900]*.8
    cv2.imwrite('v.jpg',v)
