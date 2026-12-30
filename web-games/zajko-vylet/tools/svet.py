# Fabrique les donnees du monde a partir de la carte : relief, routes, eau, forets, batiments
import cv2,numpy as np,json,math
from skimage.graph import route_through_array
from skimage.morphology import skeletonize
from skimage.measure import label,regionprops
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,map_coordinates
from mosaic import W,H,OX,OY,MPP
import relief
M=cv2.imread('mosaic.png'); I=M.astype(int); hsv=cv2.cvtColor(M,cv2.COLOR_BGR2HSV).astype(int); void=M.sum(2)==0
r=np.load('rm.npz'); yel,ora,wh,dark=[r[k]>0 for k in('yel','ora','wh','dark')]
wx=lambda x:(x-OX)*MPP; wz=lambda y:(y-OY)*MPP
def simp(p,e=1.2): return cv2.approxPolyDP(np.array(p,np.float32).reshape(-1,1,2),e,False).reshape(-1,2)
def smooth(p,n=2):
    p=np.array(p,float)
    for _ in range(n):
        q=p.copy(); q[1:-1]=p[:-2]*.25+p[1:-1]*.5+p[2:]*.25; p=q
    return p
wide=(I.min(2)>=240)
def cost(kind):
    c=np.full((H,W),9.,np.float32)
    if kind in('hlavna','rychla','dialnica'): c[wide]=5; c[yel]=1; c[ora]=1
    elif kind=='cesta': c[wide]=4; c[wh]=1; c[yel]=1.2; c[dark]=6
    else: c[dark]=1; c[wide]=4
    c[void]=5
    return c
def trace(kind,pts):
    C=cost(kind); out=[]
    P=[(2*a,2*b) for a,b in pts]
    for (x0,y0),(x1,y1) in zip(P,P[1:]):
        f=8 if kind=='rychla' else 40 if kind!='polna' else 24
        def snap(x,y,r=5 if kind=='rychla' else 9):   # point le moins cher aux environs
            a=C[max(0,y-r):y+r+1,max(0,x-r):x+r+1]; g=gaussian_filter(a,1.5); j,i=np.unravel_index(g.argmin(),g.shape); return max(0,x-r)+i,max(0,y-r)+j
        a,b=snap(x0,y0),snap(x1,y1); X0,X1=max(0,min(a[0],b[0])-f),min(W,max(a[0],b[0])+f); Y0,Y1=max(0,min(a[1],b[1])-f),min(H,max(a[1],b[1])+f)
        p,_=route_through_array(C[Y0:Y1,X0:X1],(a[1]-Y0,a[0]-X0),(b[1]-Y0,b[0]-X0),fully_connected=True,geometric=True)
        out+= [(x+X0,y+Y0) for y,x in p][(1 if out else 0):]
    from scipy.ndimage import gaussian_filter1d as gf
    o=np.array(out,float); n=len(o); o=np.vstack([2*o[0]-o[1:25][::-1],o,2*o[-1]-o[-25:-1][::-1]]) if n>60 else o
    g=gf(o,9 if kind!='polna' else 5,axis=0,mode='nearest'); g=g[24:-24] if n>60 else g; g[0],g[-1]=out[0],out[-1]
    return simp(g,.3)
R=[('dialnica',22,[(95,112),(205,122),(400,142),(640,156),(880,148),(1000,165),(1200,197),(1400,208),(1600,185),(1710,163)]),
('rychla',10,[(95,132),(180,128),(260,136),(330,146),(400,152),(500,159),(565,162),(650,165),(750,162),(850,159),(890,161),(940,172),(1000,184),(1060,193),(1120,202),(1240,223),(1320,238),(1400,250),(1710,250)]),
('hlavna',7.5,[(72,427),(130,398),(240,395),(380,432),(460,435),(540,400),(583,433)]),
('hlavna',7,[(95,170),(245,182),(262,197),(372,385),(386,432)]),
('hlavna',7,[(120,30),(190,85),(205,122),(262,197)]),
('hlavna',7.5,[(583,433),(640,430),(690,440),(728,465),(722,515),(740,570),(770,725),(830,1060),(985,1255),(1060,1300),(1180,1318),(1300,1355),(1360,1415)]),
('hlavna',7.5,[(655,433),(675,385),(735,360),(780,300),(890,215),(925,188),(985,183)]),
('hlavna',7,[(890,215),(935,175),(975,145),(995,115),(1030,105),(1058,24)]),
('hlavna',7,[(583,433),(582,500),(543,700),(603,900),(553,1050),(580,1250),(635,1450)]),
('hlavna',7,[(1385,24),(1235,205),(1224,240),(1290,480),(1335,790),(1395,812),(1560,855),(1645,888),(1665,785),(1700,735),(1760,665),(1790,630),(1845,592)]),
('hlavna',7,[(1645,888),(1640,940),(1620,1040),(1575,1130),(1570,1190),(1622,1240),(1600,1330),(1530,1412)]),
('hlavna',6.5,[(1786,480),(1810,540),(1845,592)]),
('cesta',5.5,[(1290,480),(1200,472),(1120,458),(1082,480),(1068,420),(1040,460)]),
('cesta',5,[(1082,480),(1100,515)]),
('polna',3.2,[(1100,515),(1123,560),(1124,640),(1140,735),(1115,800),(1112,865),(1065,915)]),
('cesta',5,[(776,766),(1000,748),(1025,790),(1055,830),(1065,915),(985,1060),(970,1120),(1020,1235),(1110,1228),(1280,1258),(1370,1240),(1390,1180),(1380,1095),(1300,970),(1275,955),(1285,1060)]),
('polna',3.2,[(1285,1090),(1180,1078),(1130,1060)]),
('polna',3.2,[(1380,1095),(1400,1110),(1500,1110),(1570,1110)]),
('cesta',5,[(377,412),(391,411),(425,408),(500,400),(540,390)]),
('cesta',5,[(738,533),(810,525)]),('polna',2.6,[(810,525),(870,523),(960,520),(1000,533)]),
('polna',3,[(830,1065),(900,1105),(985,1185)]),
('polna',3,[(537,695),(490,625),(430,588),(365,603)]),
('polna',3,[(598,985),(640,972),(700,1010),(745,1028),(785,1000)]),
('polna',3,[(598,985),(630,1010),(605,1040),(680,1130),(760,1235),(765,1370),(820,1452)]),
('polna',3,[(372,385),(330,375),(240,310),(180,285),(105,250),(130,335),(190,300)]),
('polna',3,[(1198,770),(1210,700),(1250,682),(1318,678)]),
('polna',3,[(1300,480),(1400,425),(1520,450),(1568,500),(1570,540),(1745,655)]),
('cesta',5,[(565,130),(567,180)]),('cesta',4.5,[(1575,1130),(1640,1135),(1700,1120)]),
('cesta',4.5,[(1335,800),(1345,850),(1395,858),(1405,815)]),('cesta',4.5,[(1622,1240),(1690,1255),(1725,1255)])]
roads=[]
for k,w,p in R:
    q=trace(k,p); roads.append(dict(k=k,w=w,p=[[round(float(wx(x+.5)),1),round(float(wz(y+.5)),1)] for x,y in q]))
_c=[d for d in roads if d['k']=='cesta' and any(math.hypot(x,z-31)<16 for x,z in d['p'])][0]; _p=[q for q in _c['p']]
while _p[-1][0]<44: _p.pop()
_c['p']=_p+[[36,13.5],[27,19],[19.5,21.2],[10,22],[1,19],[-9,10],[-14,0]]
# rues du bourg : squelette des bandes blanches
b=cv2.morphologyEx(wh.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); sk=skeletonize(b>0)
rm=np.zeros((H,W),np.uint8)
def px(p): return np.array([[x/MPP+OX,z/MPP+OY] for x,z in p])
S=8; 
for d in roads: cv2.polylines(rm,[np.round(px(d['p'])*S).astype(np.int32)],False,1,max(2,round(d['w']/MPP)),cv2.LINE_8,3)
from scipy.ndimage import convolve
def segs(sk):
    n=convolve(sk.astype(np.uint8),np.ones((3,3)),mode='constant')*sk; br=sk&(n>3); s=sk&~cv2.dilate(br.astype(np.uint8),np.ones((3,3))).astype(bool)
    for g in regionprops(label(s,connectivity=2)):
        c=g.coords[:, ::-1]
        if len(c)<12: continue
        S2={tuple(x) for x in c}; nb=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and (t[0]+i,t[1]+j) in S2]
        st=next((t for t in S2 if len(nb(t))==1),next(iter(S2))); o=[st]; S2.discard(st)
        while True:
            m=nb(o[-1])
            if not m: break
            o.append(min(m,key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1]))); S2.discard(o[-1])
        yield o
L=[ [np.array(p,float)] for p in segs(sk)]; ends=[(k,e,p[0][e]) for k,p in enumerate(L) for e in(0,-1)]
near=cv2.dilate(rm,np.ones((3,3))); ry,rx=np.nonzero(rm); from scipy.spatial import cKDTree; RT=cKDTree(np.c_[rx,ry]); ET=cKDTree([e[2] for e in ends])
ns=0
for k,[p] in enumerate(L):
    p=list(p)
    for e in (0,-1):   # raccorder les bouts : rue voisine ou grande route
        q=p[e]; c=[ends[i][2] for i in ET.query_ball_point(q,17) if ends[i][0]!=k]; d,i=RT.query(q)
        t=None
        if c: m=np.mean([q]+c,0); t=m
        elif d<16: t=np.array([rx[i],ry[i]],float)
        if t is not None: p.insert(0,t) if e==0 else p.append(t)
    p=np.array(p); 
    if (np.array([RT.query(t_)[0] for t_ in p])<4.5).mean()>.55: continue   # double d'une grande route
    ln_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s_=np.arange(0,ln_[-1]+.5,1.); r_=np.c_[np.interp(s_,ln_,p[:,0]),np.interp(s_,ln_,p[:,1])]; e_=r_.copy()
    if len(r_)>8:
        w_=min(24,len(r_)-2); pad=np.vstack([2*r_[0]-r_[1:w_+1][::-1],r_,2*r_[-1]-r_[-w_-1:-1][::-1]]); r_=gaussian_filter(pad,(7,0))[w_:-w_]; r_[0],r_[-1]=e_[0],e_[-1]
    q=simp(r_,.3)
    if np.hypot(*np.diff(q,axis=0).T).sum()<16: continue
    roads.append(dict(k='ulica',w=5.2,p=[[round(float(wx(x+.5)),1),round(float(wz(y+.5)),1)] for x,y in q])); ns+=1
print('routes',len(roads),'rues',ns)
rail=trace('polna',[(748,540),(757,640),(767,722),(764,752),(735,790),(700,828),(650,884),(600,942),(560,1020),(535,1090),(530,1160),(556,1225),(582,1262),(612,1310),(628,1380),(639,1448)])
rail=[[round(float(wx(x+.5)),1),round(float(wz(y+.5)),1)] for x,y in rail]
def ras(ks,extra=0):
    m=np.zeros((H*2,W*2),np.uint8)
    for d in roads:
        if d['k'] in ks: cv2.polylines(m,[np.round(px(d['p'])*2*8).astype(np.int32)],False,1,max(1,round((d['w']+extra)/MPP*2)),cv2.LINE_8,3)
    return m
def sdf(m2,scale=8.,sm=0):   # distance signee en metres, + dedans ; 128 = bord
    d=(edt(m2)-edt(1-m2)); d=gaussian_filter(d,sm) if sm else d; d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)*MPP/2
    return np.clip(128+d*127/scale,0,255).astype(np.uint8)
road=ras(('dialnica','rychla','hlavna','cesta','ulica')); track=ras(('polna',))
# eau : traits bleus de la carte
blue=((I[...,0]-I[...,2]>45)&(I[...,0]>190)&(I[...,1]<215)&(hsv[...,0]>95)&(hsv[...,0]<128)).astype(np.uint8)
blue=cv2.morphologyEx(blue,cv2.MORPH_CLOSE,np.ones((5,5))); l=label(blue,connectivity=2); keep=np.zeros_like(blue)
for g in regionprops(l):
    if max(g.bbox[2]-g.bbox[0],g.bbox[3]-g.bbox[1])>34 and g.area<0.35*(g.bbox[2]-g.bbox[0]+3)*(g.bbox[3]-g.bbox[1]+3)+60: keep[tuple(g.coords.T)]=1
wsk=skeletonize(cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((9,9)))>0).astype(np.uint8)
water=cv2.dilate(cv2.resize(wsk,(W*2,H*2),interpolation=cv2.INTER_NEAREST),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
# forets, reserve du chateau, bourg
bl=cv2.medianBlur(M,21).astype(int); h2=cv2.cvtColor(bl.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int)
forest=((h2[...,1]>62)&(h2[...,0]>30)&(h2[...,0]<48)).astype(np.uint8); forest=cv2.morphologyEx(forest,cv2.MORPH_CLOSE,np.ones((25,25)))
light=((h2[...,1]>12)&(h2[...,1]<=62)&(h2[...,0]>34)&(h2[...,0]<70)).astype(np.uint8); light=cv2.morphologyEx(cv2.morphologyEx(light,cv2.MORPH_OPEN,np.ones((9,9))),cv2.MORPH_CLOSE,np.ones((31,31)))
# trous de la carte : on continue la foret voisine au sud-ouest
vv=void.astype(np.uint8); near_f=edt(1-forest)*MPP
rng=np.random.default_rng(7); nz=gaussian_filter(rng.standard_normal((H//4+1,W//4+1)),28); nz=cv2.resize((nz/nz.std()).astype(np.float32),(W,H))
forest[(void)&(nz>.15)&(np.arange(H)[:,None]>1900)]=1
# batiments
g=((I.max(2)-I.min(2)<14)&(I.max(2)>62)&(I.max(2)<118)).astype(np.uint8); g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3)))
cm=np.zeros((H,W),np.uint8)
for p in (relief.LOW,relief.MID,relief.UP): cv2.fillPoly(cm,[np.round([relief.hr(*c) for c in p]).astype(np.int32)],1)
g[cv2.dilate(cm,np.ones((15,15)))>0]=0
B=[]; bm=np.zeros((H,W),np.uint8)
rd=edt(1-cv2.resize(road,(W,H),interpolation=cv2.INTER_NEAREST))*MPP
n,l,st,ce=cv2.connectedComponentsWithStats(g,connectivity=4)
fx=np.zeros_like(g)
for k in range(1,n):
    if st[k,4]<13: continue
    x,y,w,h=st[k,:4]; m=(l[y:y+h,x:x+w]==k).astype(np.uint8); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=len)
    (cx,cy),(a,b),an=cv2.minAreaRect(c); a+=2;b+=2; fill=st[k,4]/max(1,(a-1)*(b-1))
    if min(a,b)*MPP<3.5 or max(a,b)/min(a,b)>9: continue
    rects=[(cx+x,cy+y,a,b,an)]
    if fill<.62 and st[k,4]>90:   # batiment en L ou en U : decoupe en bandes
        rects=[]; q=m.copy()
        for _ in range(5):
            if q.sum()<24: break
            R_=cv2.getRotationMatrix2D((w/2,h/2),an,1); D=int(math.hypot(w,h))+4; R_[0,2]+=D/2-w/2; R_[1,2]+=D/2-h/2; z=cv2.warpAffine(q,R_,(D,D),flags=cv2.INTER_NEAREST)
            best=(0,); hh=np.zeros(D,int)
            for yy in range(D):
                hh=np.where(z[yy]>0,hh+1,0); stk=[]
                for xx in range(D+1):
                    v=hh[xx] if xx<D else 0; s0=xx
                    while stk and stk[-1][1]>=v:
                        s0,ht=stk.pop(); ar=ht*(xx-s0)
                        if ar>best[0]: best=(ar,s0,yy-ht+1,xx,yy+1)
                    stk.append((s0,v))
            if best[0]<20: break
            _,ax,ay,bx,by=best; z[ay:by,ax:bx]=0; iR=cv2.invertAffineTransform(R_); c2=iR@np.array([(ax+bx-1)/2,(ay+by-1)/2,1]); rects.append((c2[0]+x,c2[1]+y,bx-ax+1.5,by-ay+1.5,an)); q=(cv2.warpAffine(z,iR,(w,h),flags=cv2.INTER_NEAREST)>0).astype(np.uint8)
    for cx_,cy_,a,b,an_ in rects:
        ix,iy=int(round(cx_)),int(round(cy_)); 
        if not(0<=ix<W and 0<=iy<H) or min(a,b)*MPP<3: continue
        dm=rd[iy,ix]; s=min(1.,max(.5,(dm-.6)/(min(a,b)*MPP/2+.01))) if dm<min(a,b)*MPP/2+.6 else 1.
        if dm<2.5: continue
        t=-math.radians(an_)
        B.append([round(float(v_),k_) for v_,k_ in((wx(cx_+.5),1),(wz(cy_+.5),1),(a*MPP*s,1),(b*MPP*s,1),(-t,3))])
        cv2.fillPoly(bm,[np.round(cv2.boxPoints(((cx_,cy_),(a*s,b*s),an_))).astype(np.int32)],1)
print('batiments',len(B))
town=gaussian_filter(bm.astype(np.float32),16); town=(town>.045).astype(np.uint8)
quarry=np.zeros((H,W),np.uint8); cv2.fillPoly(quarry,[np.array([(1045,665),(1085,668),(1120,745),(1112,860),(1075,880),(1045,860),(1055,790),(1030,720)])*2],1); cv2.fillPoly(quarry,[np.array([(1170,1045),(1215,1045),(1220,1085),(1180,1095)])*2],1)
# relief : plus fin (3 px = 4,7 m), chaussee aplanie en travers, talus doux
Z=np.load('Z.npy'); Z=np.clip(Z,395,640); Z=gaussian_filter(Z,.7); ST=3; gh,gw=(H)//ST+1,(W)//ST+1
yy,xx=np.mgrid[0:gh,0:gw]*ST; F=map_coordinates(Z,[yy/6,xx/6],order=3,mode='nearest').astype(np.float32)
cf=cv2.resize(cm.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)
for ks_ in (('dialnica','rychla','hlavna'),('cesta',),('polna',)):   # les petites voies se raccordent aux grandes
    num=np.zeros_like(F); den=np.zeros_like(F)
    for d in roads:
        if d['k'] not in ks_: continue
        p=px(d['p']); ln=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s=np.arange(0,ln[-1],2.); X=np.interp(s,ln,p[:,0]); Y=np.interp(s,ln,p[:,1]); h=map_coordinates(F,[Y/ST,X/ST],order=1)
        h0=h; lim=.27 if d['k']=='polna' else .24
        for sg in (14,20,28,40,55,75):
            h=gaussian_filter(h0,sg,mode='nearest'); k_=np.minimum(np.minimum(s,ln[-1]-s)/40,1); h=h0*(1-k_)+h*k_
            if len(h)<12 or np.abs(h[8:]-h[:-8]).max()/(16*MPP)<lim: break
        if sg>20: print('adouci',d['k'],sg,round(float(np.abs(h[8:]-h[:-8]).max()/(16*MPP)),2))
        if len(h): pass
        hw_=0; hw=d['w']/2/MPP+2.6; rr=int(hw+6)
        for x,y,v in zip(X,Y,h):
            i0,i1=max(0,int((x-rr)/ST)),min(gw,int((x+rr)/ST)+2); j0,j1=max(0,int((y-rr)/ST)),min(gh,int((y+rr)/ST)+2)
            q=np.hypot(xx[j0:j1,i0:i1]-x,yy[j0:j1,i0:i1]-y); w=np.clip((hw+5-q)/5,0,1)**2*np.exp(-(q/6)**2)+1e-9*(q<rr); m=np.clip((hw+5-q)/5,0,1)
            num[j0:j1,i0:i1]+=w*v; den[j0:j1,i0:i1]+=w
    rm2=ras(ks_); D2=edt(1-cv2.resize(rm2,(W,H),interpolation=cv2.INTER_NEAREST))*MPP; D2=map_coordinates(D2,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1); bl2=np.clip(1-(D2-2.5)/9,0,1); bl2=bl2*bl2*(3-2*bl2); T=np.where(den>1e-7,num/np.maximum(den,1e-9),F); F=F*(1-bl2)+T*bl2
D2=edt(1-cv2.resize(ras(('dialnica','rychla','hlavna','cesta','polna')),(W,H),interpolation=cv2.INTER_NEAREST))*MPP; D2=map_coordinates(D2,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1)
wd=edt(1-cv2.resize(water,(W,H),interpolation=cv2.INTER_NEAREST))*MPP; wd=map_coordinates(wd,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1); F-=np.clip(1-wd/7,0,1)*1.1*np.clip(D2/10,0,1)
F=F.astype(np.float32); hmin=float(F.min()); q=np.round((F-hmin)*200).astype(np.uint16); print('relief',F.shape,F.min(),F.max())
import os; O='site/data'; os.makedirs(O,exist_ok=True); 
d=q.astype(np.int32); d[:,1:]-=q[:,:-1].astype(np.int32); d=((d+32768)%65536).astype(np.uint16)   # differences : PNG compresse mieux
cv2.imwrite(O+'/relief.png',np.dstack([np.zeros_like(d)//1,(d&255),(d>>8)]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'/cesty.png',np.dstack([sdf(water),sdf(track,sm=2),sdf(road,sm=4.5)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
soft=lambda m,s:(gaussian_filter(m.astype(np.float32),s)*255).clip(0,255).astype(np.uint8)
z=lambda a:cv2.resize(a,(W//2,H//2),interpolation=cv2.INTER_AREA)
cv2.imwrite(O+'/plochy.png',np.dstack([z(soft(np.maximum(quarry,cm),2)),z(soft(town,5)),z(soft(forest,3))]),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'/lucky.png',z(soft(light,5)))
json.dump(dict(mpp=MPP,ox=OX,oy=OY,w=W,h=H,st=ST,gw=gw,gh=gh,hmin=hmin,roads=roads,rail=rail,bat=B),open(O+'/svet.json','w'),separators=(',',':'),default=lambda o:round(float(o),2))
v=np.full((H,W,3),(150,200,170),np.uint8); v[forest>0]=(70,130,60); v[light>0]=(120,190,120); v[town>0]=(170,190,190); v[quarry>0]=(200,220,230); v[cv2.resize(water,(W,H))>0]=(230,140,40); v[cv2.resize(track,(W,H))>0]=(80,120,160); v[cv2.resize(road,(W,H))>0]=(60,60,60); v[bm>0]=(40,60,190)
cv2.imwrite('apercu.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
