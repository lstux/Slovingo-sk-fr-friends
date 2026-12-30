# Trenčin : rues, batiments (murs + toits), arbres, sols. Sort tout dans site/data/tn/
import cv2,numpy as np,json,math,os
from skimage.morphology import skeletonize
from skimage.measure import label,regionprops
from scipy.ndimage import gaussian_filter,gaussian_filter1d as gf,distance_transform_edt as edt,convolve,map_coordinates
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,box,LineString,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
import shapely,mapbox_earcut as earcut
X0,X1,Z0,Z1=-1040,1040,-720,730; rng=np.random.default_rng(5)
r=cv2.imread('ces.png').astype(int); b=cv2.imread('bat.png').astype(int); Hr,Wr=r.shape[:2]; B,G,R=r[...,0],r[...,1],r[...,2]
near=lambda c,t:(np.abs(r-np.array(c)[::-1]).max(2)<t)
mx=lambda c,t:near(c,t).astype(np.uint8)
blue=((B>150)&(G<100)&(R<100)).astype(np.uint8); mag=((R>190)&(G<130)&(B>190)).astype(np.uint8); ora=((R>215)&(G>85)&(G<185)&(B<110)).astype(np.uint8); red=((R>200)&(G<85)&(B<90)).astype(np.uint8); grn=((G>140)&(R<80)&(B<80)).astype(np.uint8)
tram=((np.abs(R-G)<26)&(R<205)&(B<110)&(R>70)).astype(np.uint8); rail=((r.max(2)<110)).astype(np.uint8); cyan=((B>200)&(G>200)&(R<110)).astype(np.uint8)
pink=near((255,192,255),26); water=near((144,176,255),26); park=((G>225)&(R>140)&(R<215)&(B>140)&(B<215)); wood=near((112,192,112),30); grey=near((221,221,221),12); tree=((R>225)&(G>225)&(B<130))
# les fontaines et les bassins de la vue large
clean=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k)))
# le trait des ponts sur la carte faisait des bancs de sable : on rebouche l'eau dessous
zx=np.arange(Wr)+X0+.5; zz=(np.arange(Hr)+Z0)[:,None]+.5
def sur(P,l): # bande de largeur 2l autour d'une ligne
    m=np.zeros((Hr,Wr),np.uint8); cv2.polylines(m,[np.round((np.array(P)-[X0,Z0])*8).astype(np.int32)],False,1,int(2*l),cv2.LINE_8,3); return m>0
MA,MB,MR=[(-700,-232),(-505,-26)],[(-40,-745),(100,-470)],[(-650,-620),(-560,-590),(-370,-535),(-160,-465)]
water=clean(water,2); wc_=cv2.morphologyEx(cv2.copyMakeBorder(water,30,30,30,30,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,np.ones((29,29),np.uint8))[30:-30,30:-30]; water=np.where(sur(MA,17)|sur(MB,12)|sur(MR,16),wc_,water).astype(np.uint8)
pink=cv2.morphologyEx(pink.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
# --- batiments : une composante = une maison ; les traits noirs sont partages entre voisines
pur=((b[...,0]>205)&(b[...,1]<70)).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(pur,connectivity=4); keep=np.isin(l,np.nonzero(st[:,4]>=40)[0])&(l>0); l=np.where(keep,l,0)
full=(b[...,1]<150); d,(iy,ix)=edt(l==0,return_indices=True); L=np.where(full&(d<2.6),l[iy,ix],l)
P=[]
for g in regionprops(L):
    m=np.pad(g.image.astype(np.uint8),2); c,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if h is None: continue
    y0,x0=g.bbox[0]-2,g.bbox[1]-2; w=lambda q:[(X0+(x0+x+.5)*.5,Z0+(y0+y+.5)*.5) for x,y in q.reshape(-1,2)]
    outs=[i for i in range(len(c)) if h[0][i][3]<0]; i=max(outs,key=lambda i:cv2.contourArea(c[i])); 
    if cv2.contourArea(c[i])<34: continue
    ho=[w(cv2.approxPolyDP(c[j],1.5,True)) for j in range(len(c)) if h[0][j][3]==i and cv2.contourArea(c[j])>60]
    p=Polygon(w(cv2.approxPolyDP(c[i],1.35,True)),[q for q in ho if len(q)>2]).buffer(.26,join_style=2)
    if p.geom_type!='Polygon': p=max(p.geoms,key=lambda q:q.area)
    if p.area>8: P.append(p)
LANE=[(-1,6),(-2,13),(2,20),(11,21.5),(21,15),(33,5.5),(62,-19),(85,-42),(98,-51),(104,-65),(112,-81),(120,-96),(135,-115),(146,-127),(158,-132),(172,-137),(184,-125),(192,-97),(205,-68),(211,-36),(207,-4),(192,22),(166,34),(146,32)]
HRAD=Polygon([(100,-66),(150,-60),(210,-62),(212,14),(190,64),(120,66),(96,30)]); P=[p for p in P if not HRAD.contains(p.centroid) and not (Point(150,112).distance(p.centroid)<16 or 185<p.centroid.x<272 and -195<p.centroid.y<-50 and p.area<140)]
P=[p for p in P if min(p.distance(Point(q)) for q in[(112,-79),(166,-123)])>4]   # deux portails du chateau, refaits en volume
P=[p for p in P if not(p.area<70 and p.intersects(LineString(LANE).buffer(4.2)))]
for L_ in (LANE[:7],[(-142,-55),(-157,-38),(-169,-23),(-178,-8)],[(-164,-73),(-150,-62),(-120,-36),(-90,-14)]):
    b_=LineString(L_).buffer(3.6); P=[g for p in P for g in ([p] if not p.intersects(b_) else [k for k in (lambda d:d.geoms if d.geom_type=='MultiPolygon' else [d])(p.difference(b_)) if k.geom_type=='Polygon' and k.area>45 and k.buffer(-2).area>4])]
P=[p for p in P if not water[min(Hr-1,max(0,int(p.centroid.y-Z0))),min(Wr-1,max(0,int(p.centroid.x-X0)))]]   # les bateaux et pontons du Danube ne sont pas des maisons
print('batiments',len(P)); T=STRtree(P)
bmask=np.zeros((Hr,Wr),np.uint8)
for p in P: cv2.fillPoly(bmask,[np.round((np.array(p.exterior.coords)-[X0,Z0])*8).astype(np.int32)]+[np.round((np.array(q.coords)-[X0,Z0])*8).astype(np.int32) for q in p.interiors],1,cv2.LINE_8,3)
# --- rues
MOSTY=dict(cesta=dict(w=11,k='cesta',p=[[-694,-226,0],[-676,-207,0],[-640,-169,218.4],[-600,-127,219.2],[-560,-85,218.6],[-524,-46,0],[-508,-29,0]]),sever=dict(w=7,k='ulica',p=[[-22,-700,0],[-6,-664,216.4],[24,-598,216.6],[48,-548,0]]))
small=pink.copy(); dt=edt(pink); lb=label(pink)
for g in regionprops(lb):
    if dt[tuple(g.coords.T)].max()>9: small[tuple(g.coords.T)]=0
car=(blue|mag|ora|red|small|grn); car=cv2.morphologyEx(car,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); 
YY,XX=np.mgrid[0:Hr,0:Wr]; YY=YY+Z0+.5; XX=XX+X0+.5; pont=np.zeros((Hr,Wr),bool); axe=lambda P,z:np.interp(z,[q[1] for q in P],[q[0] for q in P])
for m in MOSTY.values(): pont|=sur([q[:2] for q in m['p']],m['w']/2+3)
car[pont]=0; car[water>0]=0
sk=skeletonize(car>0); nb=convolve(sk.astype(np.uint8),np.ones((3,3)),mode='constant')*sk; br=sk&(nb>3); J=cv2.dilate(br.astype(np.uint8),np.ones((3,3))); jl=label(J); jc={g.label:np.array(g.centroid)[::-1] for g in regionprops(jl)}
seg=sk&(J==0); SEG=[]
for g in regionprops(label(seg,connectivity=2)):
    c=[tuple(x[::-1]) for x in g.coords]; S=set(c); N=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if(i or j) and (t[0]+i,t[1]+j) in S]
    s=next((t for t in c if len(N(t))<=1),c[0]); o=[s]; S.discard(s)
    while N(o[-1]):
        q=min(N(o[-1]),key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1])); o.append(q); S.discard(q)
    a=np.array(o,float)
    def jn(p):
        x,y=int(p[0]),int(p[1]); w=jl[max(0,y-2):y+3,max(0,x-2):x+3]; w=w[w>0]; return int(np.bincount(w).argmax()) if len(w) else 0
    j0,j1=jn(a[0]),jn(a[-1]); v=np.array([[blue[y,x],mag[y,x]|small[y,x],ora[y,x]|red[y,x],grn[y,x]] for x,y in o]).sum(0); k=['ulica','pesia','hlavna','sluzba'][int(v.argmax())]; k='pesia' if k!='hlavna' and 30>np.hypot(np.array(o)[:,0].mean()+X0-75,np.array(o)[:,1].mean()+Z0+45)-60 and v[1] else k
    if j0: a=np.vstack([jc[j0],a])
    if j1: a=np.vstack([a,jc[j1]])
    SEG.append([k,a,j0,j1])
roads=[dict(k='most',w=m['w'],p=[[float(x),float(z)] for x,z,_ in m['p']]) for m in MOSTY.values()]; W={'ulica':5.6,'pesia':5.4,'hlavna':6.6,'sluzba':3.8}
for k,a,j0,j1 in SEG:
    ln=np.hypot(*np.diff(a,axis=0).T).sum(); dead=not(j0 and j1)
    if ln<(16 if k=='sluzba' else 9) and dead or ln<2: continue
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; t=np.arange(0,s[-1]+.5,1.); q=np.c_[np.interp(t,s,a[:,0]),np.interp(t,s,a[:,1])]
    if len(q)>6:
        w=min(20,len(q)-2); pad=np.vstack([2*q[0]-q[1:w+1][::-1],q,2*q[-1]-q[-w-1:-1][::-1]]); q=gf(pad,3.5,axis=0)[w:-w]
        q[0],q[-1]=a[0],a[-1]
    inb=np.mean([bmask[min(Hr-1,int(y)),min(Wr-1,int(x))] for x,y in q])
    if inb>.22 and k in('sluzba','pesia'): continue
    q=cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),.25,False).reshape(-1,2)
    roads.append(dict(k=k,w=W[k],p=[[round(float(x+.5+X0),1),round(float(y+.5+Z0),1)] for x,y in q]))
roads.append(dict(k='pesia',w=5.4,p=[[float(a),float(b)] for a,b in [(-363,308),(-344,293),(-322,278),(-302,268),(-291,250),(-284,230),(-275,205),(-262,180),(-245,158),(-230,142),(-212,130),(-204,114),(-199,95),(-195,70),(-190,45),(-189,27)]]))   # Sturovo et la place
roads.append(dict(k='ulica',w=5.4,p=[[float(a),float(b)] for a,b in LANE]))
print('voies',{k:sum(d['k']==k for d in roads) for k in W}); W['most']=1
def lines(mask,minl):
    s=skeletonize(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((3,3)))>0); n=convolve(s.astype(np.uint8),np.ones((3,3)),mode='constant')*s; s=s&~cv2.dilate((s&(n>3)).astype(np.uint8),np.ones((3,3))).astype(bool); out=[]
    for g in regionprops(label(s,connectivity=2)):
        if len(g.coords)<minl: continue
        c=[tuple(x[::-1]) for x in g.coords]; S=set(c); N=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if(i or j) and (t[0]+i,t[1]+j) in S]; e=next((t for t in c if len(N(t))<=1),c[0]); o=[e]; S.discard(e)
        while N(o[-1]): q=min(N(o[-1]),key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1])); o.append(q); S.discard(q)
        a=np.array(o,float); a=gf(a,4,axis=0,mode='nearest') if len(a)>10 else a; a=cv2.approxPolyDP(a.astype(np.float32).reshape(-1,1,2),.3,False).reshape(-1,2); out.append([[round(float(x+.5+X0),1),round(float(y+.5+Z0),1)] for x,y in a])
    return out
tram[:]=0; rail[water>0]=0; tr=[]; ra=lines(rail,45); print('tram',len(tr),'rail',len(ra))
# --- cartes : route, eau, sols
MP=.8; Wm,Hm=2600,1812; px=lambda p:(np.array(p)-[X0,Z0])/MP
def ras(ks,e=0,s=2):
    m=np.zeros((Hm*s,Wm*s),np.uint8)
    for d in roads:
        if d['k'] in ks: cv2.polylines(m,[np.round(px(d['p'])*s*8).astype(np.int32)],False,1,max(1,round((d['w']+e)/MP*s)),cv2.LINE_8,3)
    return m
def sdf(m2,sm=0,scale=8.):
    d=edt(m2)-edt(1-m2); d=gaussian_filter(d,sm) if sm else d; d=cv2.resize(d.astype(np.float32),(Wm,Hm),interpolation=cv2.INTER_AREA)*MP/2; return np.clip(128+d*127/scale,0,255).astype(np.uint8)
up=lambda m,f=1:cv2.resize(m.astype(np.float32),(Wm*f,Hm*f),interpolation=cv2.INTER_LINEAR)
road=ras(('hlavna','ulica','pesia','sluzba')); wat=(up(gaussian_filter(water.astype(np.float32),.8),2)>.5).astype(np.uint8)
O='../site/data/tn'; os.makedirs(O,exist_ok=True)
cv2.imwrite(O+'/cesty.png',np.dstack([sdf(wat,1.5),np.zeros((Hm,Wm),np.uint8),sdf(road,3)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
green=((park|wood|tree)&(bmask==0)).astype(np.uint8); green=cv2.morphologyEx(green,cv2.MORPH_CLOSE,np.ones((3,3)))
# hors de la vue detaillee, le vert des residences n'est pas dessine : on en met la ou il n'y a ni route ni maison
cov=np.ones((Hr,Wr),bool); cov[~sur([(-40,-60)],1)&~((XX>-300)&(XX<200)&(YY>-230)&(YY<140))]=0; cv_=np.zeros((Hr,Wr),np.uint8); cv2.fillPoly(cv_,[(np.array([(26,-150),(60,-150),(96,-168),(118,-190),(220,-190),(220,140),(-70,140),(-60,60),(0,30),(40,-6),(20,-60)])-[X0,Z0]).astype(np.int32)],1); cov[cv_>0]=0; far=edt(1-(blue|ora|red|mag|grn|rail).clip(0,1)); fb=edt(1-bmask); green[(~cov)&(far>8)&(fb>4.5)&(water==0)&(gaussian_filter(rng.standard_normal((Hr,Wr)),9)>-.03)]=1
paved=1-green; ped=np.zeros((Hr,Wr),np.uint8); q=cv2.resize(ras(('pesia',),9,1),(Wr,Hr),interpolation=cv2.INTER_NEAREST); ped[(q>0)|(pink>0)]=1
# toute la Hlavna entre les facades
hz=np.zeros((Hr,Wr),np.uint8); cv2.fillPoly(hz,[np.round(np.array([[-172,-66],[-150,-98],[-60,-128],[20,-160],[70,-176],[96,-160],[70,-128],[0,-96],[-60,-62],[-112,-34],[-150,-22],[-178,20],[-196,40],[-206,10],[-186,-30]])-[X0,Z0]).astype(np.int32)],1); ped[(hz>0)&(green==0)]=1; ped=cv2.dilate(ped,np.ones((3,3)))
soft=lambda m,s:(gaussian_filter(up(m)[::2,::2],s)*255).clip(0,255).astype(np.uint8)
cv2.imwrite(O+'/plochy.png',np.dstack([soft(ped,.8),soft(paved,.7),soft(wood.astype(np.uint8),3)]),[cv2.IMWRITE_PNG_COMPRESSION,9]); cv2.imwrite(O+'/lucky.png',np.zeros((Hm//2,Wm//2),np.uint8)); cv2.imwrite(O+'/polia.png',np.zeros((Hm//8,Wm//8,3),np.uint8))
ST=4; gh,gw=Hm//ST+1,Wm//ST+1; yy,xx=np.mgrid[0:gh,0:gw]; wx=X0+xx*ST*MP; wz=Z0+yy*ST*MP

D=np.load('dem.npz'); z=gaussian_filter(D['a'].astype(float),1.0); F=map_coordinates(z,[wz/float(D['m'])+float(D['py']),wx/float(D['m'])+float(D['px'])],order=3,mode='nearest'); LV=208.
ton=cv2.resize((gaussian_filter(bmask.astype(np.float32),25)>.06).astype(np.float32),(gw,gh)); F=np.where(ton>.3,gaussian_filter(F,3),gaussian_filter(F,1.2))   # en ville, le relief comptait les toits
F=np.where((np.hypot((wx-160)/75,(wz-75)/65)<1.6),np.minimum(F,274+3*np.clip(np.hypot((wx-160)/75,(wz-75)/65)-1,0,1)),F)
def palier(F,p,y,sl):
    m=np.zeros((gh*4,gw*4),np.uint8); cv2.fillPoly(m,[np.round((np.array(p)-[X0,Z0])/(ST*MP)*4*8).astype(np.int32)],1,cv2.LINE_8,3); d=cv2.resize(edt(1-m).astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)*ST*MP/4
    h=y-d*sl; r=gaussian_filter(rng.standard_normal(F.shape),1.6)*7*np.clip(d/6,0,1); F=np.where(h>F-1,np.maximum(F,h+r),F); return np.where(d<1.5,y,F)
F=palier(F,[(146,-134),(178,-134),(172,-68),(150,-62),(142,-78)],252,1.5); F=palier(F,[(128,-48),(152,-50),(198,-52),(200,-8),(168,10),(128,6)],271,2.4); F=palier(F,[(112,8),(128,-10),(170,10),(168,58),(140,62),(114,44)],267,1.8)
big=label(cv2.resize(wat,(gw,gh),interpolation=cv2.INTER_AREA)); g0=max(regionprops(big),key=lambda g:g.area)
rb=np.isin(label(wat),[g.label for g in regionprops(label(wat)) if g.area>9000]).astype(np.float32); sg=gaussian_filter((edt(rb<.5)-edt(rb>.5))*MP/2,3); sg=map_coordinates(sg,[(yy*ST*2).clip(0,Hm*2-1),(xx*ST*2).clip(0,Wm*2-1)],order=1); riv=(sg<0).astype(np.uint8)
F=np.maximum(F,LV+2.2); F=np.where(sg<0,LV-.8*np.clip(-sg/6,0,1),np.minimum(F,LV+.45+sg*.42)); small_w=cv2.resize((cv2.resize(wat,(gw,gh),interpolation=cv2.INTER_AREA)*(1-riv)).astype(np.float32),(gw,gh))
# les rues en pente : bien a plat en travers
def chaussee(F,L_):
    num=np.zeros_like(F); den=np.zeros_like(F); C_=ST*MP; dm=np.full(F.shape,99.)
    for q,wd,h_ in L_:
        q=np.array(q,float); ln=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; s_=np.arange(0,ln[-1]+.01,2.5); X=np.interp(s_,ln,q[:,0]); Y=np.interp(s_,ln,q[:,1]); h0=map_coordinates(F,[(Y-Z0)/C_,(X-X0)/C_],order=1); h=gf(h0,6,mode='nearest') if h_ is None else np.interp(s_,np.linspace(0,ln[-1],len(h_)),h_); k_=np.minimum(np.minimum(s_,ln[-1]-s_)/15,1) if h_ is None else 1; h=h0*(1-k_)+h*k_; rr=wd/2+7
        for x,y,v in zip(X,Y,h):
            i0,i1=max(0,int((x-X0-rr)/C_)),min(gw,int((x-X0+rr)/C_)+2); j0,j1=max(0,int((y-Z0-rr)/C_)),min(gh,int((y-Z0+rr)/C_)+2)
            if i0>=i1 or j0>=j1: continue
            q_=np.hypot(wx[j0:j1,i0:i1]-x,wz[j0:j1,i0:i1]-y); w_=np.exp(-(q_/3.2)**2)+1e-9; num[j0:j1,i0:i1]+=w_*v; den[j0:j1,i0:i1]+=w_; dm[j0:j1,i0:i1]=np.minimum(dm[j0:j1,i0:i1],q_-wd/2)
    b=np.clip(1-(dm-1.2)/5,0,1); b=b*b*(3-2*b); return F*(1-b)+np.where(den>1e-8,num/np.maximum(den,1e-9),F)*b
y0_=float(map_coordinates(F,[[(13-Z0)/(ST*MP)],[(-2-X0)/(ST*MP)]],order=1)[0]); print('bas de la rampe',round(y0_,1))
F=chaussee(F,[(d['p'],d['w'],None) for d in roads[:-1] if d['k'] in('ulica','pesia','sluzba','hlavna')]); F=chaussee(F,[(q,3.6,None) for q in ra]); F=chaussee(F,[(LANE,7,list(np.interp(np.linspace(0,440,60),[0,12,232,252,400,440],[y0_,y0_,252,252,267,267])))])
w2=cv2.resize(cv2.erode(wat,np.ones((3,3))).astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA); F=(F-small_w*.35*(riv==0)).astype(np.float32); hm=float(F.min()); alt=lambda x,z:float(map_coordinates(F,[[(z-Z0)/(ST*MP)],[(x-X0)/(ST*MP)]],order=1)[0]); [q.__setitem__(2,round(alt(q[0],q[1])+.06,2)) for m in MOSTY.values() for q in m['p'] if not q[2]]; print('ponts',MOSTY);  q=np.round((F-hm)*200).astype(np.int32); q[:,1:]-=q[:,:-1].copy(); q=((q+32768)%65536).astype(np.uint16)
cv2.imwrite(O+'/relief.png',np.dstack([np.zeros_like(q),q&255,q>>8]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
# --- arbres : un point jaune = un vrai arbre de la carte
trees=[]; g8=label(tree,connectivity=2)
for g in regionprops(g8):
    if g.area<2: continue
    for k in range(max(1,min(6,round(g.area/7.)))): c=g.coords[int((k+.5)/max(1,min(6,round(g.area/7.)))*len(g.coords))]; trees.append([float(c[1]+.5+X0),float(c[0]+.5+Z0)])
print('arbres',len(trees),'relief',F.min(),F.max())
# --- maisons
OLD=Polygon([(-262,-150),(-200,-262),(120,-272),(150,-215),(120,-140),(60,-40),(20,30),(-60,70),(-150,40),(-240,60),(-262,-40)]); rs=np.zeros((Hr*2,Wr*2),np.uint8)
for d in roads:
    if d['k']!='sluzba': cv2.polylines(rs,[np.round((np.array(d['p'])-[X0,Z0])*16).astype(np.int32)],False,1,2,cv2.LINE_8,3)
rd=edt(1-rs)/2
# places, parcs : aussi une facade
rd=np.minimum(rd,edt(1-cv2.resize(ped,(Wr*2,Hr*2),interpolation=cv2.INTER_NEAREST))/2+3)
at=lambda m,x,z,s=1:m[int(np.clip((z-Z0)*s,0,m.shape[0]-1)),int(np.clip((x-X0)*s,0,m.shape[1]-1))]
SPEC={'synag':(-208,-50),'fara':(-34,23),'piar':(-155,-92)}
spec={}
for k,(x,z) in SPEC.items():
    i=T.nearest(Point(x,z)); spec[int(i)]=k; print(k,round(P[i].distance(Point(x,z)),1),round(P[i].area),[round(v) for v in P[i].bounds])
info=[]
for i,p in enumerate(P):
    A=p.area; mr=p.minimum_rotated_rectangle; e=np.array(mr.exterior.coords); s=sorted([np.hypot(*(e[1]-e[0])),np.hypot(*(e[2]-e[1]))]); old=OLD.contains(p.centroid); h=(math.sin(p.centroid.x*12.9+p.centroid.y*78.2)*43758.5)%1; fill=A/mr.area
    ring=np.array(p.exterior.coords); front=0
    for a,c in zip(ring,ring[1:]):
        m=(a+c)/2; l=np.hypot(*(c-a)); nx,nz=(c-a)[1]/l,-(c-a)[0]/l
        if not p.contains(Point(m[0]-nx*.4,m[1]-nz*.4)): nx,nz=-nx,-nz
        if l>3 and at(rd,m[0]+nx*5,m[1]+nz*5,2)<8 and not at(bmask,m[0]+nx*3,m[1]+nz*3): front+=l
    if old:
        if A<38: f,t=1,'dvor'
        elif not front: f,t=(2 if h>.45 and A>90 else 1),'dvor'
        else: f,t=(3 if h>.42 else 2) if A<1100 else 3,'mesto'
        if A>2600: f,t=3,'hala'
    else:
        if A<42: f,t=1,'garaz'
        elif A>2300: f,t=2,'hala'
        elif fill>.7 and 9<s[0]<19 and s[1]>30 and (p.centroid.x>200 and p.centroid.y<-60 or p.centroid.x>420): f,t=(8 if h>.6 else 4),'panelak'
        elif fill>.7 and s[0]<17 and s[1]/s[0]>1.0 and A>170 and False: f,t=(8 if s[1]>45 or h>.4 else 5),'panelak'
        elif A<420 and p.centroid.x>-1100 and not(-300<p.centroid.x<330 and p.centroid.y<-150): f,t=(2 if h>.35 else 1),'dom'
        elif A<120: f,t=2,'dom'
        else: f,t=(5 if h>.55 else 4 if h>.2 else 3) if abs(p.centroid.x)<330 and p.centroid.y<200 else (3 if h>.5 else 2),'mesto'
    info.append(dict(f=f,t=t,h=h,A=A,front=front))
# barres : tous les morceaux colles ont la meme hauteur
adj=lambda i:[int(j) for j in T.query(P[i].buffer(.7)) if j!=i and P[j].distance(P[i])<.7]
seen=set()
for i in range(len(P)):
    if info[i]['t']!='panelak' or i in seen: continue
    S=[i]; q=[i]; seen.add(i)
    while q:
        for j in adj(q.pop()):
            if j not in seen and info[j]['t']=='panelak': seen.add(j); S.append(j); q.append(j)
    f=max(set(info[j]['f'] for j in S),key=[info[j]['f'] for j in S].count)
    for j in S: info[j]['f']=f; info[j]['h']=info[i]['h']
FL={'mesto':3.55,'dvor':3.1,'dom':3.,'garaz':2.5,'hala':5.,'panelak':2.9}
SH={'synag':11,'fara':13,'piar':15}
for i,q in enumerate(info): q['e']=round(FL[q['t']]*q['f']+(.5 if q['t']=='mesto' else .1)+(q['h']*7%1)*(.9 if q['t'] in('mesto','dvor','dom') else 0),2); q['flat']=q['t'] in('panelak','hala','garaz') and not i in spec
for i,k in spec.items(): info[i].update(s=k,e=SH[k],t='pamiatka')
pit=[i for i in range(len(P)) if not info[i]['flat']]; U=unary_union([P[i].buffer(.35,join_style=2) for i in pit if i not in spec]).buffer(-.3,join_style=2); U=[g for g in (U.geoms if U.geom_type=='MultiPolygon' else [U])]; print('ilots',len(U))
wal=[]; tri=[]; sol=[]
def tris(g):
    out=[]
    for q in ([g] if g.geom_type=='Polygon' else getattr(g,'geoms',[])):
        if q.geom_type!='Polygon' or q.area<.12: continue
        rings=[np.array(q.exterior.coords)[:-1]]+[np.array(k.coords)[:-1] for k in q.interiors]; v=np.vstack(rings); ix=earcut.triangulate_float64(v,np.cumsum([len(k) for k in rings]).astype(np.uint32)); out.append((v,ix.reshape(-1,3)))
    return out
def roofs(poly,mem,SL,lev):
    prev=poly; shapely.prepare(poly.boundary)
    for n,d0 in enumerate(lev):
        d1=lev[n+1] if n+1<len(lev) else None; nx=poly.buffer(-d1,join_style=2,mitre_limit=3) if d1 else None
        ring=prev if nx is None or nx.is_empty else prev.difference(nx)
        for i in mem:
            c=ring.intersection(P[i])
            if c.is_empty: continue
            for v,t in tris(c.simplify(.06)):
                D=shapely.distance(shapely.points(v),poly.boundary); D=np.minimum(D,lev[-1])
                for a,b_,c_ in t: tri.append((i,*v[a],D[a]*SL,*v[b_],D[b_]*SL,*v[c_],D[c_]*SL))
        if nx is None or nx.is_empty: break
        prev=nx
own={}
UT=STRtree(U)
for i in pit:
    if i in spec: own[i]=(P[i],1.25 if spec[i] in('fara','piar') else .75,[0,2,4,6.5,9] if spec[i]=='fara' else [0,2,4,6.5]); continue
    c=[u for u in UT.query(P[i]) if U[u].intersects(P[i])]; k=max(c,key=lambda u:U[u].intersection(P[i]).area) if c else None; own[i]=(k,.82 if OLD.contains(P[i].centroid) else .7,[0,1.8,3.6,5.6])
by={}
for i,(k,s,l_) in own.items(): by.setdefault(k if isinstance(k,(int,np.integer)) else ('s',i),[]).append(i)
for k,m in by.items():
    if k is None: continue
    if isinstance(k,tuple): roofs(own[m[0]][0],m,own[m[0]][1],own[m[0]][2])
    else: roofs(U[k],m,own[m[0]][1],own[m[0]][2])
rf=lambda i,pts: np.zeros(len(pts)) if info[i]['flat'] or own.get(i,(None,))[0] is None else np.minimum(shapely.distance(shapely.points(pts),(own[i][0] if i in spec else U[own[i][0]]).boundary),own[i][2][-1])*own[i][1]
for i in range(len(P)):
    if info[i]['flat']:
        for v,t in tris(P[i]):
            for a,b_,c_ in t: tri.append((i,*v[a],0,*v[b_],0,*v[c_],0))
    p=shapely.geometry.polygon.orient(P[i],1.)   # exterieur a gauche/droite constant
    for ring in [p.exterior]+list(p.interiors):
        c=np.array(ring.coords)
        for a,e in zip(c,c[1:]):
            l_=np.hypot(*(e-a))
            if l_<.25: continue
            nx,nz=(e-a)[1]/l_,-(e-a)[0]/l_; m=(a+e)/2; n=max(1,round(l_/4.5)) ; t=np.linspace(0,1,n+1)[:,None]; q=a+(e-a)*t; h=rf(i,q); party=[]
            for k in range(n):
                mm=(q[k]+q[k+1])/2; o=[int(j) for j in T.query(Point(mm[0]+nx*.75,mm[1]+nz*.75)) if j!=i and P[j].contains(Point(mm[0]+nx*.75,mm[1]+nz*.75))]; party.append(o[0] if o else -1)
            if max(party)<0 and h.max()<.6:   # facade libre d'un seul tenant
                fr=l_>3 and at(rd,m[0]+nx*5,m[1]+nz*5,2)<8.5 and not at(bmask,m[0]+nx*3.5,m[1]+nz*3.5); wal.append((i,*a,*e,0,0,-9,1 if fr else 0)); continue
            for k in range(n):
                j=party[k]; lo=-9
                if j>=0:
                    if info[j]['e']>=info[i]['e']-.05: continue
                    lo=info[j]['e']-info[i]['e']-.3
                wal.append((i,*q[k],*q[k+1],h[k],h[k+1],lo,2 if j>=0 else 0))
            pass
    # boites de choc le long des murs exterieurs libres
print('murs',len(wal),'triangles de toit',len(tri))
w=np.array(wal); t=np.array(tri); q5=lambda a:np.round(a*20).astype('<i2')
bw=np.zeros((len(w),9),'<i2'); bw[:,0]=w[:,0]; bw[:,1:5]=q5(w[:,1:5]); bw[:,5:8]=np.round(w[:,5:8]*100); bw[:,8]=w[:,8]
bt=np.zeros((len(t),10),'<i2'); bt[:,0]=t[:,0]
for k in range(3): bt[:,1+3*k:3+3*k]=q5(t[:,1+3*k:3+3*k]); bt[:,3+3*k]=np.round(t[:,3+3*k]*100)
open(O+'/domy.bin','wb').write(bw.tobytes()+bt.tobytes())
D=[[round(q['e'],2),q['f'],'mesto dvor dom garaz hala panelak pamiatka'.split().index(q['t']),round(p.centroid.x),round(p.centroid.y),round(q['h'],2)] for p,q in zip(P,info)]
cv2.imwrite('/tmp/F.png',np.clip((F-205)*2.6,0,255).astype(np.uint8)); json.dump(dict(mosty=MOSTY,mpp=MP,ox=-X0/MP,oy=-Z0/MP,w=Wm,h=Hm,st=ST,gw=gw,gh=gh,hmin=hm,roads=roads,rail=[],kolaj=ra,tram=tr,bat=[],domy=D,nw=len(bw),nt=len(bt),spec={k:i for i,k in spec.items()},stromy=[[round(v,1) for v in q] for q in trees]),open(O+'/svet.json','w'),separators=(',',':'),default=float)
os.system(f'ls -la {O}')
