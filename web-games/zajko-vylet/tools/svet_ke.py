# Košice : rues, batiments (murs + toits), arbres, sols. Sort tout dans site/data/ke/
import cv2,numpy as np,json,math,os
from skimage.morphology import skeletonize
from skimage.measure import label,regionprops
from scipy.ndimage import gaussian_filter,gaussian_filter1d as gf,distance_transform_edt as edt,convolve,map_coordinates
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,box,LineString,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
import shapely,mapbox_earcut as earcut
X0,X1,Z0,Z1=-1040,1040,-740,740; rng=np.random.default_rng(5)
r=cv2.imread('ces.png').astype(int); r16=cv2.imread('ces16.png').astype(int); b=cv2.imread('bat.png').astype(int); Hr,Wr=r.shape[:2]; B,G,R=r[...,0],r[...,1],r[...,2]
near=lambda c,t:(np.abs(r-np.array(c)[::-1]).max(2)<t)
mx=lambda c,t:near(c,t).astype(np.uint8)
blue=((B>150)&(G<100)&(R<100)).astype(np.uint8); mag=((R>190)&(G<130)&(B>190)).astype(np.uint8); ora=((R>215)&(G>85)&(G<185)&(B<110)).astype(np.uint8); red=((R>200)&(G<85)&(B<90)).astype(np.uint8); grn=((G>140)&(R<80)&(B<80)).astype(np.uint8)
tram=((np.abs(R-G)<26)&(R<205)&(B<110)&(R>70)).astype(np.uint8); rail=((r.max(2)<110)).astype(np.uint8); cyan=((B>200)&(G>200)&(R<110)).astype(np.uint8)
pink=near((255,192,255),26); water=near((144,176,255),26); park=((G>225)&(R>140)&(R<215)&(B>140)&(B<215)); wood=near((112,192,112),30); grey=near((221,221,221),12); tree=((R>225)&(G>225)&(B<130))
# les fontaines et les bassins de la vue large
clean=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k)))
water=clean(water,2); pink=cv2.morphologyEx(pink.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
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
print('batiments',len(P)); T=STRtree(P)
bmask=np.zeros((Hr,Wr),np.uint8)
for p in P: cv2.fillPoly(bmask,[np.round((np.array(p.exterior.coords)-[X0,Z0])*8).astype(np.int32)]+[np.round((np.array(q.coords)-[X0,Z0])*8).astype(np.int32) for q in p.interiors],1,cv2.LINE_8,3)
# --- rues
small=pink.copy(); dt=edt(pink); lb=label(pink)
for g in regionprops(lb):
    if dt[tuple(g.coords.T)].max()>9: small[tuple(g.coords.T)]=0
car=(blue|mag|ora|red|small|grn); car=cv2.morphologyEx(car,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); car[bmask*0>0]=0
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
    j0,j1=jn(a[0]),jn(a[-1]); v=np.array([[blue[y,x],mag[y,x]|small[y,x],ora[y,x]|red[y,x],grn[y,x]] for x,y in o]).sum(0); k=['ulica','pesia','hlavna','sluzba'][int(v.argmax())]
    if j0: a=np.vstack([jc[j0],a])
    if j1: a=np.vstack([a,jc[j1]])
    SEG.append([k,a,j0,j1])
roads=[]; W={'ulica':5.6,'pesia':5.4,'hlavna':6.6,'sluzba':3.8}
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
print('voies',{k:sum(d['k']==k for d in roads) for k in W})
def lines(mask,minl):
    s=skeletonize(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((3,3)))>0); n=convolve(s.astype(np.uint8),np.ones((3,3)),mode='constant')*s; s=s&~cv2.dilate((s&(n>3)).astype(np.uint8),np.ones((3,3))).astype(bool); out=[]
    for g in regionprops(label(s,connectivity=2)):
        if len(g.coords)<minl: continue
        c=[tuple(x[::-1]) for x in g.coords]; S=set(c); N=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if(i or j) and (t[0]+i,t[1]+j) in S]; e=next((t for t in c if len(N(t))<=1),c[0]); o=[e]; S.discard(e)
        while N(o[-1]): q=min(N(o[-1]),key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1])); o.append(q); S.discard(q)
        a=np.array(o,float); a=gf(a,4,axis=0,mode='nearest') if len(a)>10 else a; a=cv2.approxPolyDP(a.astype(np.float32).reshape(-1,1,2),.3,False).reshape(-1,2); out.append([[round(float(x+.5+X0),1),round(float(y+.5+Z0),1)] for x,y in a])
    return out
tr=lines(tram,14); ra=lines(rail,40); print('tram',len(tr),'rail',len(ra))
# --- cartes : route, eau, sols
MP=.8; Wm,Hm=2600,1850; px=lambda p:(np.array(p)-[X0,Z0])/MP
def ras(ks,e=0,s=2):
    m=np.zeros((Hm*s,Wm*s),np.uint8)
    for d in roads:
        if d['k'] in ks: cv2.polylines(m,[np.round(px(d['p'])*s*8).astype(np.int32)],False,1,max(1,round((d['w']+e)/MP*s)),cv2.LINE_8,3)
    return m
def sdf(m2,sm=0,scale=8.):
    d=edt(m2)-edt(1-m2); d=gaussian_filter(d,sm) if sm else d; d=cv2.resize(d.astype(np.float32),(Wm,Hm),interpolation=cv2.INTER_AREA)*MP/2; return np.clip(128+d*127/scale,0,255).astype(np.uint8)
up=lambda m,f=1:cv2.resize(m.astype(np.float32),(Wm*f,Hm*f),interpolation=cv2.INTER_LINEAR)
road=ras(('hlavna','ulica','pesia','sluzba')); wat=(up(gaussian_filter(water.astype(np.float32),.8),2)>.5).astype(np.uint8)
O='../site/data/ke'; os.makedirs(O,exist_ok=True)
cv2.imwrite(O+'/cesty.png',np.dstack([sdf(wat,1.5),np.zeros((Hm,Wm),np.uint8),sdf(road,3)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
green=((park|wood|tree)&(bmask==0)).astype(np.uint8); green=cv2.morphologyEx(green,cv2.MORPH_CLOSE,np.ones((3,3)))
# hors de la vue detaillee, le vert des residences n'est pas dessine : on en met la ou il n'y a ni route ni maison
cov=np.load('cov.npy'); far=edt(1-(blue|ora|red|mag|grn|rail|tram).clip(0,1)); fb=edt(1-bmask); green[(~cov)&(far>9)&(fb>5)&(gaussian_filter(rng.standard_normal((Hr,Wr)),9)>-.012)]=1
paved=1-green; ped=np.zeros((Hr,Wr),np.uint8); q=cv2.resize(ras(('pesia',),9,1),(Wr,Hr),interpolation=cv2.INTER_NEAREST); ped[(q>0)|(pink>0)]=1
# toute la Hlavna entre les facades
hz=np.zeros((Hr,Wr),np.uint8); cv2.fillPoly(hz,[np.array([[880,215],[960,215],[1090,520],[1100,700],[1165,1050],[1120,1050],[985,770],[925,520]],np.int32)],1); ped[(hz>0)&(green==0)]=1; ped=cv2.dilate(ped,np.ones((3,3)))
soft=lambda m,s:(gaussian_filter(up(m)[::2,::2],s)*255).clip(0,255).astype(np.uint8)
cv2.imwrite(O+'/plochy.png',np.dstack([soft(ped,.8),soft(paved,.7),soft(wood.astype(np.uint8),3)]),[cv2.IMWRITE_PNG_COMPRESSION,9]); cv2.imwrite(O+'/lucky.png',np.zeros((Hm//2,Wm//2),np.uint8)); cv2.imwrite(O+'/polia.png',np.zeros((Hm//8,Wm//8,3),np.uint8))
ST=4; gh,gw=Hm//ST+1,Wm//ST+1; yy,xx=np.mgrid[0:gh,0:gw]; wx=X0+xx*ST*MP; wz=Z0+yy*ST*MP
F=208-.0045*wx-.0025*wz+1.2*gaussian_filter(rng.standard_normal((gh,gw)),40)*40; w2=cv2.resize(cv2.erode(wat,np.ones((3,3))).astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA); F=(F-w2*.35).astype(np.float32); hm=float(F.min()); q=np.round((F-hm)*200).astype(np.int32); q[:,1:]-=q[:,:-1].copy(); q=((q+32768)%65536).astype(np.uint16)
cv2.imwrite(O+'/relief.png',np.dstack([np.zeros_like(q),q&255,q>>8]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
# --- arbres : un point jaune = un vrai arbre de la carte
trees=[]; g8=label(tree,connectivity=2)
for g in regionprops(g8):
    if g.area<2: continue
    for k in range(max(1,min(6,round(g.area/7.)))): c=g.coords[int((k+.5)/max(1,min(6,round(g.area/7.)))*len(g.coords))]; trees.append([float(c[1]+.5+X0),float(c[0]+.5+Z0)])
print('arbres',len(trees),'relief',F.min(),F.max())
# --- maisons
OLD=Polygon([(-500,-650),(-30,-745),(360,-190),(420,60),(500,250),(150,430),(-350,440)]); rs=np.zeros((Hr*2,Wr*2),np.uint8)
for d in roads:
    if d['k']!='sluzba': cv2.polylines(rs,[np.round((np.array(d['p'])-[X0,Z0])*16).astype(np.int32)],False,1,2,cv2.LINE_8,3)
rd=edt(1-rs)/2
# places, parcs : aussi une facade
rd=np.minimum(rd,edt(1-cv2.resize(ped,(Wr*2,Hr*2),interpolation=cv2.INTER_NEAREST))/2+3)
at=lambda m,x,z,s=1:m[int(np.clip((z-Z0)*s,0,m.shape[0]-1)),int(np.clip((x-X0)*s,0,m.shape[1]-1))]
SPEC={'dom':(15,37),'michal':(29,76),'urban':(10.6,-7.4),'divadlo':(-50,-128),'evanj':(224,-50),'univ':(-12,-190),'domin':(-219,-18),'jakab':(349,-150),'stanica':(715,-251),'greko':(-381,8),'synag':(289,27)}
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
        elif fill>.72 and 17<s[0]<30 and s[1]<34 and A>300: f,t=10,'panelak'
        elif fill>.7 and s[0]<17 and s[1]/s[0]>1.0 and A>170 and (p.centroid.x<-520 or p.centroid.y>400): f,t=(8 if s[1]>45 or h>.4 else 5),'panelak'
        elif A<230: f,t=(2 if h>.35 else 1),'dom'
        else: f,t=(4 if h>.5 else 3),'mesto'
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
SH={'dom':20,'michal':12,'urban':5,'divadlo':15,'evanj':14,'univ':16,'domin':16,'jakab':12,'stanica':9,'greko':12,'rodosto':8,'muzeum':15,'synag':12}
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
    if i in spec: own[i]=(P[i],1.25 if spec[i] in('dom','evanj','univ','domin','michal','greko') else .75,[0,2,4,6.5,9,12] if spec[i]=='dom' else [0,2,4,6.5]); continue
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
json.dump(dict(mpp=MP,ox=-X0/MP,oy=-Z0/MP,w=Wm,h=Hm,st=ST,gw=gw,gh=gh,hmin=hm,roads=roads,rail=[],kolaj=ra,tram=tr,bat=[],domy=D,nw=len(bw),nt=len(bt),spec={k:i for i,k in spec.items()},stromy=[[round(v,1) for v in q] for q in trees]),open(O+'/svet.json','w'),separators=(',',':'),default=float)
os.system(f'ls -la {O}')
