# Orava : vues d'OpenStreetMap (Overpass turbo, 1,56 m/px) et altitudes (tuiles Terrarium z13). Origine : le chateau, 49.2619 N 19.3585 E
import cv2,numpy as np,math
from skimage.restoration import unwrap_phase
LA,LO=49.2619,19.3585; K=1920/1527; M=156543.034*math.cos(math.radians(49.262))/2**16*K; CX,CY=763.5,415.
X0,X1,Z0,Z1=-1860,2940,-1490,2150; MP=1.5
def merc(la,lo,z): s=2.**z; return (lo+180)/360*s,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*s
x0,y0=merc(LA,LO,16); xc,yc=merc(49.2690,19.3530,16); DX,DY=(xc-x0)*256/K*M,(yc-y0)*256/K*M
V=dict(A=(0,0),B=(0,720),C=(0,1440),D=(1200,1440),E=(1200,720),F=(1200,0))
def w2p(v,px,py): return DX+(px-CX)*M+V[v][0]/K*M, DY+(py-CY)*M+V[v][1]/K*M
def mosaic():
    W,H=round((X1-X0)/MP),round((Z1-Z0)/MP); O=np.full((H,W,3),255,np.uint8); prev=np.zeros((H,W),bool)
    for k in V:
        i=cv2.imread(f'shots/{k}.jpg'); m=np.ones(i.shape[:2],np.uint8); m[:46]=0; m[:232,:40]=0; m[44:80,1158:]=0; m[740:,1300:]=0; m[766:,:62]=0; m[:,:2]=0
        ox,oz=w2p(k,0,0); A=np.float32([[M/MP,0,(ox-X0)/MP],[0,M/MP,(oz-Z0)/MP]]); w=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); q=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST)>0; o=q&prev
        if o.sum(): print(k,'ecart',round(float(np.abs(w[o].astype(int)-O[o]).mean()),1))
        O[q&~prev]=w[q&~prev]; prev|=q
    print('manque',(~prev).mean()); return O
def dem():
    """altitude par metre : G donne les metres modulo 256, on deroule"""
    T=np.vstack([np.hstack([cv2.imread(f'shots/z{i}{j}.jpg')[:,:,1].astype(float) for i in range(3)]) for j in range(3)]); c=np.exp(1j*2*np.pi*T/256); c=c.reshape(768,4,768,4).mean((1,3)); a=unwrap_phase(np.angle(c))*256/(2*np.pi)
    tx,ty=merc(LA,LO,13); px,py=(tx-4535)*256,(ty-2803)*256; m13=156543.034*math.cos(math.radians(LA))/2**13; r=a[int(py)-3:int(py)+4,int(px)-3:int(px)+4]; 
    # la riviere, a 160 m a l'est du chateau, coule vers 500 m
    rv=a[int(py+60/m13),int(px+130/m13)]; a+=round((500-rv)/256)*256; print('riviere',a[int(py+60/m13),int(px+130/m13)],'chateau',a[int(py)-4:int(py)+5,int(px)-6:int(px)+6].round().astype(int)); return a,px,py,m13
if __name__=='__main__':
    O=mosaic(); cv2.imwrite('carte.png',O); a,px,py,m=dem(); np.savez('dem.npz',a=a,px=px,py=py,m=m); print(a.min(),a.max())
    W,H=O.shape[1],O.shape[0]; s=cv2.resize(O,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); x=((np.arange(s.shape[1])*2*MP+X0)/m+px).astype(np.float32); z=((np.arange(s.shape[0])*2*MP+Z0)/m+py).astype(np.float32); h=cv2.remap(cv2.GaussianBlur(a.astype(np.float32),(0,0),.8),*np.meshgrid(x,z),cv2.INTER_CUBIC)
    for l in range(440,1100,20):
        cs,_=cv2.findContours((h>l).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(s,cs,-1,(60,60,200) if l%100 else (0,0,0),1)
    for q in range(-1500,2901,500): cv2.putText(s,str(q),(int((q-X0)/3),12),0,.4,(0,0,0),1)
    for q in range(-1000,2101,500): cv2.putText(s,str(q),(2,int((q-Z0)/3)),0,.4,(0,0,0),1)
    cv2.imwrite('v.jpg',s)
