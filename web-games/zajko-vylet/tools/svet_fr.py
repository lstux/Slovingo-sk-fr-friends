# Les cartes de France : python3 svet_fr.py sm|pn|ly (Saint-Marc-sur-Mer, Pontrieux, Lyon). Vues Overpass turbo et altitudes dans <carte>/shots/. Sort tout dans site/data/<carte>/
import cv2,numpy as np,json,math,os
from skimage.morphology import skeletonize
from skimage.measure import label,regionprops
from scipy.ndimage import gaussian_filter,gaussian_filter1d as gf,distance_transform_edt as edt,convolve,map_coordinates
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,box,LineString,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
import shapely,mapbox_earcut as earcut,sys
ID=sys.argv[1]
HOT=[(142,-37)] if ID=='sm' else []
MOSTY_=dict(sm={},pn=dict(centre=dict(w=8,k='ulica',p=[[-48,-211.5,0],[-31,-215,5.6],[-12,-221,0]]),nord=dict(w=7,k='ulica',p=[[-70,-648,0],[-50,-657.5,5.8],[-32,-668,0]]),lavka=dict(w=2.6,k='pesia',p=[[-131.5,-134,0],[-129.5,-116,5.4],[-128,-98,0]]),hat=dict(w=2.6,k='pesia',p=[[-88,-470,0],[-65,-488,5.4],[-40,-508,0]])))
_L=lambda a,b,w,k='hlavna':dict(w=w,k=k,p=[[round((a[0]-581)*1.513,1),round((a[1]-516.5)*1.513,1),0],[round((a[0]+b[0]-1162)*.7565,1),round((a[1]+b[1]-1033)*.7565,1),0.01],[round((b[0]-581)*1.513,1),round((b[1]-516.5)*1.513,1),0]])
MOSTY_['ly']=dict(vincent=_L((407,104),(383,150),3.4,'pesia'),feuillee=_L((501,185),(443,216),10),juin=_L((486,438),(592,441),12),justice=_L((461,557),(553,580),3.6,'pesia'),bonaparte=_L((398,705),(476,734),12),georges=_L((285,877),(341,911),3.4,'pesia'),college=_L((945,276),(1075,260),3.6,'pesia'),lafayette=_L((948,418),(1075,416),13),wilson=_L((922,671),(1058,681),13),guillotiere=_L((871,888),(993,941),13))
for k_,m_ in MOSTY_['ly'].items():   # les ponts vont jusqu'aux rues du quai, pas seulement jusqu'a l'eau
    if m_['w']>5:
        a_,b_=m_['p'][0],m_['p'][-1]; l_=math.hypot(b_[0]-a_[0],b_[1]-a_[1]); e_=dict(juin=13).get(k_,8)/l_; u_=[(b_[0]-a_[0])*e_,(b_[1]-a_[1])*e_]; m_['p'][0]=[round(a_[0]-u_[0],1),round(a_[1]-u_[1],1),0]; m_['p'][-1]=[round(b_[0]+u_[0],1),round(b_[1]+u_[1],1),0]
SPEC_=dict(sm=dict(fara=(8,-232,9.5)),pn=dict(fara=(14,-193,11)),ly=dict(fourviere=(-694,-9,22),jean=(-316,165,19),justice=(-276,34,13),opera=(398,-620,18),radnica=(277,-605,19),pierre=(163,-515,18),nizier=(171,-280,17),dieu=(394,373,17),burza=(377,-197,18),bonaventure=(422,-98,15),celestins=(-13,251,17),georges=(-475,505,13),paul=(-341,-488,11)))   # l'eglise : x, z, hauteur des murs
CFG=dict(sm=dict(la=47.2378,lo=-2.2815,box=(-760,800,-850,480),bat=[('b00',-405,-560),('b10',405,-560),('b01',-405,-180),('b11',405,-180)],ces=(0,-165),dem=(4043,2873)),
 pn=dict(la=48.6953,lo=-3.1597,box=(-700,620,-690,120),bat=[('b0',-390,-330),('b1',390,-330)],ces=(0,0),dem=(4023,2823)),
 ly=dict(la=45.7622,lo=4.8315,box=(-810,4110,-720,920),pas=dict(h=[[800,-318],[1590,-245],[2395,-245],[2430,-55],[3240,-55],[3285,155],[4110,155]],d=[[800,440],[1590,440],[1610,505],[2420,505],[2440,700],[3240,700],[3270,910],[4110,910]]),bat=[('v0',1200,60),('v1',2030,130),('v2',2860,320),('v3',3690,530),('b00',-410,-400),('b10',410,-400),('b01',-410,0),('b11',410,0),('b02',-410,400),('b12',410,400)],ces=(0,0),dem=(4205,2921)))[ID]
X0,X1,Z0,Z1=CFG['box']; PAS=CFG.get('pas'); rng=np.random.default_rng(5); LA,LO=CFG['la'],CFG['lo']; Hr,Wr=Z1-Z0,X1-X0; SC=1162/1055; MZ=lambda z:156543.034*math.cos(math.radians(LA))/2**z
def pose(f,cx,cz,m,out,M,ok,fond):
    i=cv2.imread(f'{ID}/shots/{f}.png'); k=np.ones(i.shape[:2],np.uint8); k[:52,655:]=0; k[:262,:50]=0; k[972:,858:]=0; k[1005:,:76]=0; k[:2]=0; k[-2:]=0; k[:,:2]=0; k[:,-2:]=0
    q=m/SC; A=np.float32([[q/out,0,(cx-(1392.5-865)*SC*q-X0)/out],[0,q/out,(cz-(521-52)*SC*q-Z0)/out]]); W_,H_=M.shape[1],M.shape[0]
    w=cv2.warpAffine(i,A,(W_,H_),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)); u=cv2.warpAffine(k,A,(W_,H_),flags=cv2.INTER_NEAREST)>0
    o=u&ok
    if o.sum(): print(f,'ecart entre vues',round(float(np.abs(w[o].astype(int)-M[o]).mean()),1))
    n=u&~ok; M[n]=w[n]; ok|=u
b=np.full((Hr*2,Wr*2,3),255,np.uint8); ok=np.zeros(b.shape[:2],bool)
for f,x,z in CFG['bat']: pose(f,x,z,MZ(17),.5,b,ok,1)
r=np.full((Hr,Wr,3),255,np.uint8); ok2=np.zeros((Hr,Wr),bool); pose('c',*CFG['ces'],MZ(16),1.,r,ok2,1); [pose(f,x,z,MZ(16),1.,r,ok2,1) for f,x,z in ([('c1',1640,90),('c2',3360,450)] if PAS else [])]; print('trous rues',round(float((~ok2).mean()),4),'maisons',round(float((~ok).mean()),4))
if PAS:   # la ville continue vers l'est dans un couloir : dehors, on ne garde rien
    xx_=np.arange(Wr)+X0+.5; hz_=np.interp(xx_,*zip(*PAS['h'])); dz_=np.interp(xx_,*zip(*PAS['d'])); zz_=(np.arange(Hr)+Z0+.5)[:,None]; VNU=(xx_[None]<800)&(zz_<720)|(zz_>hz_[None])&(zz_<dz_[None])&(xx_[None]>=800)|(xx_[None]<880)&(zz_<440)&(zz_>-318)&(xx_[None]>=800); r[~VNU]=255; b[~np.repeat(np.repeat(VNU,2,0),2,1)]=255
else: VNU=np.ones((Hr,Wr),bool)
cv2.imwrite(f'{ID}/ces.png',r); cv2.imwrite(f'{ID}/bat.png',b); r=r.astype(int); b=b.astype(np.int16); B,G,R=r[...,0],r[...,1],r[...,2]
# altitudes : rouge*256+vert+bleu/256-32768 ; quatre pixels par point
T_=np.hstack([cv2.imread(f'{ID}/shots/d{i}.png') for i in ((0,1,2) if ID=='ly' else (0,1))]).astype(float); T_=np.vstack([T_,np.hstack([cv2.imread(f'{ID}/shots/e{i}.png') for i in (0,1,2)]).astype(float)]) if ID=='ly' else T_; n4=len(T_)//4; m4=T_.shape[1]//4; T_=np.median(T_.reshape(n4,4,m4,4,3).transpose(0,2,1,3,4)[:,:,1:3,1:3].reshape(n4,m4,4,3),2); DEM=T_[...,2]*256+T_[...,1]+T_[...,0]/256-32768
from scipy.ndimage import median_filter
for _ in range(4): Dm=median_filter(DEM,7); bad_=np.abs(DEM-Dm)>14; DEM=np.where(bad_,Dm,DEM)   # au passage des 256 m, l'image melange deux couleurs : on repare
print('alt',DEM.min(),DEM.max()); n_=2**13; PX=((LO+180)/360*n_-CFG['dem'][0])*256; PY=((1-math.asinh(math.tan(math.radians(LA)))/math.pi)/2*n_-CFG['dem'][1])*256; MD=MZ(13)
near=lambda c,t:(np.abs(r-np.array(c)[::-1]).max(2)<t)
mx=lambda c,t:near(c,t).astype(np.uint8)
blue=((B>165)&(G<95)&(R<95)).astype(np.uint8); mag=((R>190)&(G<135)&(B>180)).astype(np.uint8); ora=((R>215)&(G>90)&(G<175)&(B<95)).astype(np.uint8); red=np.zeros((Hr,Wr),np.uint8); grn=((G>140)&(R<75)&(B<75)).astype(np.uint8)
tram=np.zeros((Hr,Wr),np.uint8); rail=((R<90)&(G<90)&(B<90)).astype(np.uint8); cyan=((B>200)&(G>140)&(G<235)&(R<150)&(B-R>70)&(G-R>50)).astype(np.uint8); hneda=((R>90)&(R<165)&(G<100)&(B<60)).astype(np.uint8)
pink=np.zeros((Hr,Wr),bool); water=near((144,176,255),30); park=near((175,255,175),26); wood=near((112,192,112),30); grey=near((221,221,221),10); tree=np.zeros((Hr,Wr),bool); piesok=near((255,224,128),24); skala=near((192,160,144),26); ker=near((200,224,144),16)
# les fontaines et les bassins de la vue large
clean=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k)))
# le trait des ponts sur la carte faisait des bancs de sable : on rebouche l'eau dessous
zx=np.arange(Wr)+X0+.5; zz=(np.arange(Hr)+Z0)[:,None]+.5
def sur(P,l): # bande de largeur 2l autour d'une ligne
    m=np.zeros((Hr,Wr),np.uint8); cv2.polylines(m,[np.round((np.array(P)-[X0,Z0])*8).astype(np.int32)],False,1,int(2*l),cv2.LINE_8,3); return m>0
# le trait des rues coupe les surfaces : on rebouche chaque surface dessous
zav=lambda m,k:cv2.morphologyEx(cv2.copyMakeBorder(m.astype(np.uint8),k,k,k,k,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))[k:-k,k:-k]>0
trait=((blue|mag|ora|grn|cyan|rail|hneda)>0)
if ID=='pn':
    wl=(np.abs(B-192)<45)&(np.abs(G-192)<45)&(R<120); w0=cv2.morphologyEx((water|wl).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3))); w0=cv2.morphologyEx(w0,cv2.MORPH_OPEN,np.ones((6,6)))>0; w0=zav(w0,21)&(w0|trait|water|wl); l0=label(w0); water=np.isin(l0,[g.label for g in regionprops(l0) if g.area>1500]); water=cv2.morphologyEx(water.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0; 
    for m in MOSTY_['pn'].values(): water|=(cv2.morphologyEx(water.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((31,31)))>0)&sur([q[:2] for q in m['p']],m['w']/2+5)
    print('riviere',[g.area for g in regionprops(label(water))])
if ID=='ly':
    red=((R>200)&(G<80)&(B<80)).astype(np.uint8); w0=cv2.morphologyEx(water.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0; w0=zav(w0|(red>0)&(cv2.dilate(water.astype(np.uint8),np.ones((13,13)))>0),13); 
    for m in MOSTY_['ly'].values(): w0|=(cv2.morphologyEx(w0.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41)))>0)&sur([q[:2] for q in m['p']],m['w']/2+4)
    l0=label(w0); water=np.isin(l0,[g.label for g in regionprops(l0) if g.area>20000]); print('fleuves',[int(g.area) for g in regionprops(label(water))]); red[:]=0; piesok=zav(grey,5)&(np.hypot(np.arange(Wr)[None]+X0-10,np.arange(Hr)[:,None]+Z0-470)<130)
more=np.zeros((Hr,Wr),bool); breh=np.zeros((Hr,Wr),bool)
if ID=='sm':
    # la mer : tout ce qui est au sud du trait de cote ; a maree basse, le sable et les rochers sortent de l'eau
    c_=cv2.dilate(cv2.morphologyEx(cyan|((R>95)&(R<175)&(G<125)&(B<100)&(R-B>45)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7))),np.ones((3,3)))>0; lb_=label(~c_,connectivity=1); id_=lb_[Hr-20,Wr//2]; sud=lb_==id_; sud=cv2.dilate(sud.astype(np.uint8),np.ones((3,3)))>0
    piesok=zav(piesok,9)&(piesok|trait); skala=zav(skala,9)&(skala|trait|sud)&~piesok; breh=sud&(piesok|skala); more=sud&~breh; more=cv2.morphologyEx(more.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0; breh=sud&~more; skala=(skala|breh)&~piesok; water=more.copy(); print('mer',round(more.mean(),2),'plage et rochers decouverts',round(breh.mean(),3))
water=water.astype(np.uint8)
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
for L_ in ():
    b_=LineString(L_).buffer(3.6); P=[g for p in P for g in ([p] if not p.intersects(b_) else [k for k in (lambda d:d.geoms if d.geom_type=='MultiPolygon' else [d])(p.difference(b_)) if k.geom_type=='Polygon' and k.area>45 and k.buffer(-2).area>4])]
if PAS:
    def tenky(p): e=np.array(p.minimum_rotated_rectangle.exterior.coords); s=sorted([np.hypot(*(e[1]-e[0])),np.hypot(*(e[2]-e[1]))]); return s[0]<40 and s[1]>140 and p.area/s[1]<14
    n_0=len(P); P=[p for p in P if not(2140<p.centroid.x<2320 and tenky(p))]; print('quais retires',n_0-len(P))
LODE=[p for p in P if ID=='ly' and p.area>60 and water[min(Hr-1,max(0,int(p.centroid.y-Z0))),min(Wr-1,max(0,int(p.centroid.x-X0)))]]
P=[p for p in P if not(ID=='ly' and p.area>900 and any(p.distance(Point(*q))<16 for q in((122,561),(-645,312))))]; P=[p for p in P if not(ID=='ly' and p.distance(Point(191,470))<9)]   # le metro et le funiculaire sont sous terre
if ID=='ly': dw_=edt(water==0); P=[p for p in P if not(p.area<170 and dw_[min(Hr-1,max(0,int(p.centroid.y-Z0))),min(Wr-1,max(0,int(p.centroid.x-X0)))]<16)]   # les cabanes des quais genent les ponts
if ID=='ly':
    osy=[]
    for m in MOSTY_['ly'].values():
        A_,B_=np.array(m['p'][0][:2]),np.array(m['p'][-1][:2]); u_=(B_-A_)/np.hypot(*(B_-A_)); osy.append((LineString([A_-u_*28,B_+u_*28]),m['w']/2+3.5))
    ro_=cv2.dilate((ora|blue),np.ones((3,3))); nr=lambda p:max(ro_[min(Hr-1,max(0,int(y-Z0))),min(Wr-1,max(0,int(x-X0)))] for x,y in [p.centroid.coords[0]]+list(p.exterior.coords)); P=[p for p in P if not(p.area<220 and (any(p.distance(l)<d for l,d in osy) or nr(p)))]
P=[p for p in P if not water[min(Hr-1,max(0,int(p.centroid.y-Z0))),min(Wr-1,max(0,int(p.centroid.x-X0)))]]   # les bateaux et pontons du Danube ne sont pas des maisons
KAP=[]; P=[p for p in P if p.area>14]   # les petites chapelles du calvaire sont dressees par js/presov.js
if PAS:   # refaits en volume par js/lyon.js : le crayon, Incity, Oxygene, To-Lyon, l'auditorium
    for x,z in((1729,127),(1514,-125),(1985,-3),(2130,325),(1653,61)):
        i=min(range(len(P)),key=lambda i:P[i].distance(Point(x,z))+P[i].centroid.distance(Point(x,z))*.01); p=P.pop(i); e=np.array(p.minimum_rotated_rectangle.exterior.coords); print('tour',x,z,round(p.centroid.x,1),round(p.centroid.y,1),round(p.area),[round(float(np.hypot(*(e[k+1]-e[k]))),1) for k in(0,1)],round(math.atan2(*(e[1]-e[0])[::-1]),2),[(round(a),round(b_)) for a,b_ in p.simplify(1.5).exterior.coords][:14])
print('batiments',len(P)); T=STRtree(P)
bmask=np.zeros((Hr,Wr),np.uint8)
for p in P: cv2.fillPoly(bmask,[np.round((np.array(p.exterior.coords)-[X0,Z0])*8).astype(np.int32)]+[np.round((np.array(q.coords)-[X0,Z0])*8).astype(np.int32) for q in p.interiors],1,cv2.LINE_8,3)
# --- rues
MOSTY=MOSTY_[ID]
small=pink.copy(); dt=edt(pink); lb=label(pink)
for g in regionprops(lb):
    if dt[tuple(g.coords.T)].max()>9: small[tuple(g.coords.T)]=0
car=(blue|mag|ora|red|small|grn); car[breh|more]=0; car=cv2.morphologyEx(car,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); 
YY,XX=np.mgrid[0:Hr,0:Wr]; YY=YY+Z0+.5; XX=XX+X0+.5; pont=np.zeros((Hr,Wr),bool); axe=lambda P,z:np.interp(z,[q[1] for q in P],[q[0] for q in P])
for m in MOSTY.values(): pont|=sur([q[:2] for q in m['p']],m['w']/2+3)
car[pont]=0; car[water>0]=0
if PAS:   # a l'est : les doubles voies n'en font qu'une, et une rue ne traverse pas un centre commercial
    c9=cv2.morphologyEx(car,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))); car=np.where(XX>1000,c9,car).astype(np.uint8); vb=np.zeros((Hr,Wr),np.uint8)
    for p in P:
        if p.area>9000 and p.centroid.x>1000: cv2.fillPoly(vb,[np.round((np.array(p.buffer(3).exterior.coords)-[X0,Z0])*8).astype(np.int32)],1,cv2.LINE_8,3)
    car[(vb>0)&(XX>1000)]=0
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
roads=[dict(k='most',w=m['w'],p=[[float(x),float(z)] for x,z,_ in m['p']]) for m in MOSTY.values()]; W={'ulica':5.2,'pesia':2.6,'hlavna':6.4,'sluzba':3.4}
# les rues : un releve au pixel, donc en dents de scie. On recolle d'abord les troncons qui se suivent (meme type, presque tout droit), puis on passe une courbe souple a travers les points.
from scipy.interpolate import splprep,splev
def hladke(a,tol=.42):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; t=np.arange(0,s[-1]+.5,1.); q=np.c_[np.interp(t,s,a[:,0]),np.interp(t,s,a[:,1])]
    if len(q)<7: return np.array([q[0],q[-1]])
    q=gf(np.vstack([2*q[0]-q[1:7][::-1],q,2*q[-1]-q[-7:-1][::-1]]),2.2,axis=0)[6:-6]; w=np.ones(len(q)); w[[0,-1]]=30; q=q[np.r_[True,np.hypot(*np.diff(q,axis=0).T)>1e-3]]; w=np.ones(len(q)); w[[0,-1]]=30
    if len(q)<5: return q
    tck,_=splprep(q.T,s=len(q)*tol**2,w=w,k=3); return np.array(splev(np.linspace(0,1,max(3,int(s[-1]/1.5))),tck)).T
keep=[]
for k,a,j0,j1 in SEG:
    ln=np.hypot(*np.diff(a,axis=0).T).sum(); dead=not(j0 and j1)
    if ln<((30 if k in('sluzba','pesia') else 12) if ID=='ly' else 16 if k=='sluzba' else 9) and dead or ln<2: continue
    if np.mean([bmask[min(Hr-1,int(y)),min(Wr-1,int(x))] for x,y in a])>.22 and k in('sluzba','pesia'): continue
    keep.append([k,a,j0,j1])
def smer(a,end): p=a if not end else a[::-1]; i=min(len(p)-1,14); d=p[i]-p[min(1,i-1)]; return d/(np.hypot(*d) or 1)
at_={}
for i,(k,a,j0,j1) in enumerate(keep):
    for e,j in((0,j0),(1,j1)):
        if j: at_.setdefault(j,[]).append((i,e))
spoj={}
for j,L in at_.items():
    C=sorted((float(smer(keep[i][1],e)@smer(keep[m][1],f)),(i,e),(m,f)) for n,(i,e) in enumerate(L) for m,f in L[n+1:] if m!=i and keep[i][0]==keep[m][0])
    for c,p,q in C:
        if c<-.88 and p not in spoj and q not in spoj: spoj[p]=q; spoj[q]=p
hot=set()
for i0 in sorted(range(len(keep)),key=lambda i:((i,0) in spoj)+((i,1) in spoj)):
    if i0 in hot: continue
    i,e=i0,1 if (i0,0) not in spoj else 0
    if e==0 and (i0,1) in spoj: e=1
    ch=[]
    while i not in hot:
        hot.add(i); a=keep[i][1]; a=a if e else a[::-1]; ch+=list(a if not ch else a[1:]); n=spoj.get((i,e))
        if not n: break
        i,e=n[0],1-n[1]
    k=keep[i0][0]
    if ID=='sm' and k=='pesia' and np.mean([y+Z0>8 for _,y in ch])>.6 and ch[0][1]!=ch[-1][1] and np.max([y for _,y in ch])+Z0>40: continue   # un chemin dessine sur l'estran : on laisse le sable
    q=hladke(np.array(ch)); q=cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),.07,False).reshape(-1,2)
    roads.append(dict(k=k,w=W[k],p=[[round(float(x+.5+X0),2),round(float(y+.5+Z0),2)] for x,y in q]))
# les rues s'arretaient un peu avant les ponts : on les raccorde
for m in MOSTY.values():
    if m['w']<4: continue
    for (ex,ez,_),(ix,iz,_) in((m['p'][0],m['p'][1]),(m['p'][-1],m['p'][-2])):
        for d in roads:
            if d['k']=='most' or d['k']=='pesia': continue
            for e in(0,-1):
                x,z=d['p'][e]
                if 1<math.hypot(x-ex,z-ez)<19 and (x-ex)*(ix-ex)+(z-ez)*(iz-ez)<40: (d['p'].insert(0,[float(ex),float(ez)]) if e==0 else d['p'].append([float(ex),float(ez)])); print('raccord',d['k'],round(x),round(z),'->',ex,ez)
if ID=='pn':   # le pont du nord finit juste avant la rue du quai : un bout de rue fait la jonction
    MOSTY['nord']['p'][-1]=[-38.8,-664,0]; roads.append(dict(k='hlavna',w=W['hlavna'],p=[[-38.8,-664.],[-32.,-668.]])); [d.__setitem__('p',[[float(x),float(z)] for x,z,*_ in MOSTY['nord']['p']]) for d in roads if d['k']=='most' and d['p'][0]==[-70.,-648.]]
if PAS:   # les rues qui passent sous les voies de la gare
    def prichyt(x,z):
        q=min(((math.hypot(a-x,b-z),a,b) for d in roads if d['k'] in('hlavna','ulica') for a,b in d['p'])); return [q[1],q[2]] if q[0]<45 else [x,z]
    for L_ in (((2120,-160),(2310,-160)),((2150,-64),(2320,-76)),((2095,397),(2150,381),(2200,374),(2280,366),(2312,364),(2346,354))):
        q=[prichyt(*L_[0])]+[list(map(float,v)) for v in L_[1:-1]]+[prichyt(*L_[-1])]; roads.append(dict(k='hlavna',w=W['hlavna'],p=[[round(float(a),2),round(float(b_),2)] for a,b_ in q])); l_=LineString(q).buffer(5); print('sous les voies',q,'maisons touchees',[(round(p.centroid.x),round(p.centroid.y),round(p.area)) for p in P if p.intersects(l_)])
print('voies',{k:sum(d['k']==k for d in roads) for k in W}); W['most']=1
def lines(mask,minl):
    s=skeletonize(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((3,3)))>0); n=convolve(s.astype(np.uint8),np.ones((3,3)),mode='constant')*s; s=s&~cv2.dilate((s&(n>3)).astype(np.uint8),np.ones((3,3))).astype(bool); out=[]
    for g in regionprops(label(s,connectivity=2)):
        if len(g.coords)<minl: continue
        c=[tuple(x[::-1]) for x in g.coords]; S=set(c); N=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if(i or j) and (t[0]+i,t[1]+j) in S]; e=next((t for t in c if len(N(t))<=1),c[0]); o=[e]; S.discard(e)
        while N(o[-1]): q=min(N(o[-1]),key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1])); o.append(q); S.discard(q)
        a=np.array(o,float); a=gf(a,4,axis=0,mode='nearest') if len(a)>10 else a; a=cv2.approxPolyDP(a.astype(np.float32).reshape(-1,1,2),.3,False).reshape(-1,2); out.append([[round(float(x+.5+X0),1),round(float(y+.5+Z0),1)] for x,y in a])
    return out
if PAS:
    VIA=[]; rr_=(rail>0)&(XX>2150)&(XX<2320)
    for z in range(int(np.interp(2230,*zip(*PAS['h'])))+3,int(np.interp(2230,*zip(*PAS['d'])))-3,12):
        q=np.nonzero(rr_[z-Z0-3:z-Z0+4].any(0))[0]
        if len(q)>4: VIA.append([z,float(q.min()+X0),float(q.max()+X0)])
    V_=np.array(VIA); V_[:,1:]=gf(V_[:,1:],2,axis=0,mode='nearest'); VIA=[[round(float(v),1) for v in q] for q in V_]; print('viaduc',VIA[:2],VIA[-1])
tram[:]=0; rail[:]=rail if ID=='pn' else 0; rail=cv2.morphologyEx(rail,cv2.MORPH_CLOSE,np.ones((11,11))); tr=[]; ra=lines(rail,45) if ID=='pn' else []; print('tram',len(tr),'rail',len(ra))
# --- cartes : route, eau, sols
MP=1.25 if PAS else .8; Wm,Hm=round(Wr/MP),round(Hr/MP); px=lambda p:(np.array(p)-[X0,Z0])/MP
def ras(ks,e=0,s=2):
    m=np.zeros((Hm*s,Wm*s),np.uint8)
    for d in roads:
        if d['k'] in ks: cv2.polylines(m,[np.round(px(d['p'])*s*8).astype(np.int32)],False,1,max(1,round((d['w']+e)/MP*s)),cv2.LINE_8,3)
    return m
def sdf(m2,sm=0,scale=8.):
    d=edt(m2)-edt(1-m2); d=gaussian_filter(d,sm) if sm else d; d=cv2.resize(d.astype(np.float32),(Wm,Hm),interpolation=cv2.INTER_AREA)*MP/2; return np.clip(128+d*127/scale,0,255).astype(np.uint8)
up=lambda m,f=1:cv2.resize(m.astype(np.float32),(Wm*f,Hm*f),interpolation=cv2.INTER_LINEAR)
road=ras(('hlavna','ulica','pesia','sluzba')); wat=(up(gaussian_filter(water.astype(np.float32),.8),2)>.5).astype(np.uint8)
O='../site/data/'+ID; os.makedirs(O,exist_ok=True)
cv2.imwrite(O+'/cesty.png',np.dstack([sdf(wat,1.5),np.zeros((Hm,Wm),np.uint8),sdf(road,2)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
green=np.ones((Hr,Wr),np.uint8); far=edt(1-(blue|ora|red|mag|grn).clip(0,1)); fb=edt(1-bmask); green[grey]=0
# au coeur du bourg, le sol est goudronne ou pave entre les maisons serrees
ZENTR=dict(sm=[(120,-215,60),(95,-60,36),(225,-250,60)],pn=[(-30,-240,120),(-130,-205,110),(-220,-180,90),(25,-150,80)],ly=[(0,0,3000)])[ID]; zc=np.zeros((Hr,Wr),bool)
for x,z,q in ZENTR: zc|=np.hypot(XX-x,YY-z)<q
green[zc&(far<9)&(water==0)]=0; green[zc&(fb<3)]=0
if ID=='ly': alti=map_coordinates(gaussian_filter(DEM,1),[ZZ_/MZ(13)+PY for ZZ_ in [YY]]+[XX/MZ(13)+PX],order=1,mode='nearest'); vrch_=(alti>183)&(XX<200); green=((park|wood|(vrch_&(far>7)&(fb>4)))&(water==0)).astype(np.uint8)
paved=1-green; ped=np.zeros((Hr,Wr),np.uint8); q=cv2.resize(ras(('pesia',),9,1),(Wr,Hr),interpolation=cv2.INTER_NEAREST); ped[(q>0)|(pink>0)]=1
ped[:]=0; ped[zc&(far<8)&(green==0)&(gaussian_filter(bmask.astype(np.float32),14)>.22)]=1
if ID=='ly': ped[:]=0; ped[(cv2.dilate(mag,np.ones((9,9)))>0)&(green==0)&~piesok]=1
soft=lambda m,s:(gaussian_filter(up(m)[::2,::2],s)*255).clip(0,255).astype(np.uint8)
cv2.imwrite(O+'/plochy.png',np.dstack([soft(ped,.8),soft(paved,.7),soft(wood.astype(np.uint8),3)]),[cv2.IMWRITE_PNG_COMPRESSION,9]); les_=(wood|(ker&(ID=='sm')&(rng.random((Hr,Wr))<.0))); cv2.imwrite(O+'/lucky.png',np.dstack([soft(piesok.astype(np.uint8),1.),soft(skala.astype(np.uint8),1.),np.zeros(soft(piesok.astype(np.uint8),1.).shape,np.uint8)])[:Hm//2,:Wm//2]); cv2.imwrite(O+'/polia.png',np.zeros((Hm//8,Wm//8,3),np.uint8))
ST=3 if PAS else 4; gh,gw=Hm//ST+1,Wm//ST+1; yy,xx=np.mgrid[0:gh,0:gw]; wx=X0+xx*ST*MP; wz=Z0+yy*ST*MP

Z_=gaussian_filter(np.maximum(DEM,-2),.7); F=map_coordinates(Z_,[wz/MD+PY,wx/MD+PX],order=3,mode='nearest'); LV=dict(sm=0.,pn=3.4,ly=162.)[ID]
ton=cv2.resize((gaussian_filter(bmask.astype(np.float32),25)>.10).astype(np.float32),(gw,gh)); F=np.where(ton>.3,gaussian_filter(F,3),gaussian_filter(F,1.2))
rs_=lambda m:cv2.resize(m.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)
sg=gaussian_filter(edt(water==0)-edt(water>0),1.5); sg=map_coordinates(sg,[(yy*ST*MP).clip(0,Hr-1),(xx*ST*MP).clip(0,Wr-1)],order=1); riv=(sg<0).astype(np.uint8)
if ID=='sm':
    ds=edt(water==0); dc=edt(sud|(water>0)); gm=lambda a:map_coordinates(a,[(yy*ST*MP).clip(0,Hr-1),(xx*ST*MP).clip(0,Wr-1)],order=1)
    dcote=edt(sud); u=ds/(ds+dcote+1e-6)   # 0 au bord de l'eau, 1 au trait de cote
    plz=.15+u**1.15*2.9+.22*gaussian_filter(rng.standard_normal((Hr,Wr)),1.6)*3*(skala&breh)
    psz=3.05+np.minimum(edt(~sud)*.075,2.4); zem=edt(~(sud|(piesok)|(water>0)))   # distance a la plage, cote terre
    Fg=gm(plz); Fp=gm(psz); m1=gaussian_filter(gm((breh).astype(float)),.6); m2=gaussian_filter(gm((piesok&~sud).astype(float)),.6); zz_=gm(zem); land=np.maximum(F,3.4+np.minimum(zz_*.8,4.6)); land=np.where(zz_<45,np.minimum(land,np.maximum(F,3.4+zz_*.9+1)),land)
    F=land*(1-m2)+Fp*m2; F=F*(1-m1)+Fg*m1; F=np.where(sg<0,LV-.8*np.clip(-sg/6,0,1),F)
else:
    F=np.maximum(F,LV+1.7); F=np.where(sg<0,LV-.8*np.clip(-sg/5,0,1),np.minimum(F,LV+1.1+np.maximum(sg,0)*(.9 if ID=='ly' else .35)))   # des quais
if ID=='ly':   # les ponts arrivent au niveau du quai haut : on remonte le sol autour des culees
    from scipy.ndimage import maximum_filter
    af=lambda x,z:float(map_coordinates(F,[[(z-Z0)/(ST*MP)],[(x-X0)/(ST*MP)]],order=1,mode='nearest')[0]); F0=F.copy()
    for m in MOSTY.values():
        A,B=m['p'][0],m['p'][-1]; l_=math.hypot(B[0]-A[0],B[1]-A[1]); ux,uz=(B[0]-A[0])/l_,(B[1]-A[1])/l_; wd=m['w']/2+3
        for (ex,ez,_),sgn in((A,-1),(B,1)):
            y=max(af(ex+ux*sgn*d,ez+uz*sgn*d) for d in(0,6,12,18,24,32,42)); y=min(y,LV+7.5); du=((wx-ex)*ux+(wz-ez)*uz)*sgn; dv=np.abs((wx-ex)*-uz+(wz-ez)*ux); d_=np.maximum(np.maximum(-du-3,0),np.maximum(dv-wd,0))+np.maximum(du-14,0)*.6; k_=np.clip(1-d_/17,0,1); k_=k_*k_*(3-2*k_)*(sg>-2); F=np.maximum(F,F*(1-k_)+y*k_)
small_w=np.zeros((gh,gw),np.float32)
# les rues en pente : bien a plat en travers
def chaussee(F,L_):
    num=np.zeros_like(F); den=np.zeros_like(F); C_=ST*MP; dm=np.full(F.shape,99.)
    for q,wd,h_ in L_:
        q=np.array(q,float); ln=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; s_=np.arange(0,ln[-1]+.01,2.5); X=np.interp(s_,ln,q[:,0]); Y=np.interp(s_,ln,q[:,1]); h0=map_coordinates(F,[(Y-Z0)/C_,(X-X0)/C_],order=1,mode='nearest'); h=gf(h0,6,mode='nearest') if h_ is None else np.interp(s_,np.linspace(0,ln[-1],len(h_)),h_); k_=np.minimum(np.minimum(s_,ln[-1]-s_)/15,1) if h_ is None else 1; h=h0*(1-k_)+h*k_; rr=wd/2+7
        for x,y,v in zip(X,Y,h):
            i0,i1=max(0,int((x-X0-rr)/C_)),min(gw,int((x-X0+rr)/C_)+2); j0,j1=max(0,int((y-Z0-rr)/C_)),min(gh,int((y-Z0+rr)/C_)+2)
            if i0>=i1 or j0>=j1: continue
            q_=np.hypot(wx[j0:j1,i0:i1]-x,wz[j0:j1,i0:i1]-y); w_=np.exp(-(q_/3.2)**2)+1e-9; num[j0:j1,i0:i1]+=w_*v; den[j0:j1,i0:i1]+=w_; dm[j0:j1,i0:i1]=np.minimum(dm[j0:j1,i0:i1],q_-wd/2)
    b=np.clip(1-(dm-1.2)/5,0,1); b=b*b*(3-2*b); G=F*(1-b)+np.where(den>1e-8,num/np.maximum(den,1e-9),F)*b; return np.clip(G,F-1.4,F+1.4)

F=chaussee(F,[(d['p'],d['w'],None) for d in roads if d['k'] in('ulica','pesia','sluzba','hlavna')]); F=np.where(sg<0,LV-.8*np.clip(-sg/6,0,1),F)
w2=cv2.resize(cv2.erode(wat,np.ones((3,3))).astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA); F=(F-small_w*.35*(riv==0)).astype(np.float32); hm=float(F.min()); alt=lambda x,z:float(map_coordinates(F,[[(z-Z0)/(ST*MP)],[(x-X0)/(ST*MP)]],order=1)[0]); [q.__setitem__(2,round(alt(q[0],q[1])+.06,2)) for m in MOSTY.values() for q in m['p'] if not q[2]]; [m['p'][1].__setitem__(2,round((m['p'][0][2]+m['p'][-1][2])/2+.15,2)) for m in MOSTY.values()]; print('ponts',MOSTY);  q=np.round((F-hm)*200).astype(np.int32); q[:,1:]-=q[:,:-1].copy(); q=((q+32768)%65536).astype(np.uint16)
cv2.imwrite(O+'/relief.png',np.dstack([np.zeros_like(q),q&255,q>>8]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
at0=lambda m,x,z:m[int(np.clip(z-Z0,0,Hr-1)),int(np.clip(x-X0,0,Wr-1))]
# --- arbres : un point jaune = un vrai arbre de la carte
edt_park=edt(park); trees=[]; g8=label(tree,connectivity=2)
for g in regionprops(g8):
    if g.area<2: continue
    for k in range(max(1,min(6,round(g.area/7.)))): c=g.coords[int((k+.5)/max(1,min(6,round(g.area/7.)))*len(g.coords))]; trees.append([float(c[1]+.5+X0),float(c[0]+.5+Z0)])
pk=[]; Q_=np.random.default_rng(12); cl={}
for _ in range(170000 if PAS else 60000):
    x,z=Q_.uniform(X0+15,X1-15),Q_.uniform(Z0+15,Z1-15)
    if (not at0(park.astype(np.uint8),x,z)) or at0((sud if ID=='sm' else water>0).astype(np.uint8),x,z) or at0(water,x,z) or at0(far,x,z)<4.5 or at0(fb,x,z)<4: continue
    dn=15 if at0(edt_park,x,z)<10 else 46; k=(int(x//24),int(z//24))
    if all(np.hypot(x-a,z-b)>dn for i in(-1,0,1) for j in(-1,0,1) for a,b in cl.get((k[0]+i,k[1]+j),[])) and all(np.hypot(x-a,z-b)>8 for a,b in trees): cl.setdefault(k,[]).append((x,z)); pk.append((x,z))
trees+=[[float(x),float(z)] for x,z in pk]
print('arbres',len(trees),'relief',F.min(),F.max())
# --- maisons
OLD=unary_union([Point(x,z).buffer(q) for x,z,q in ZENTR]); rs=np.zeros((Hr*2,Wr*2),np.uint8)
for d in roads:
    if d['k']!='sluzba': cv2.polylines(rs,[np.round((np.array(d['p'])-[X0,Z0])*16).astype(np.int32)],False,1,2,cv2.LINE_8,3)
rd=edt(1-rs)/2
# places, parcs : aussi une facade
rd=np.minimum(rd,edt(1-cv2.resize(ped,(Wr*2,Hr*2),interpolation=cv2.INTER_NEAREST))/2+3)
at=lambda m,x,z,s=1:m[int(np.clip((z-Z0)*s,0,m.shape[0]-1)),int(np.clip((x-X0)*s,0,m.shape[1]-1))]
SPEC=SPEC_[ID]
spec={}
for k,(x,z,_) in SPEC.items():
    i=T.nearest(Point(x,z)); spec[int(i)]=k; print(k,round(P[i].distance(Point(x,z)),1),round(P[i].area),[round(v) for v in P[i].bounds])
info=[]
for i,p in enumerate(P):
    A=p.area; mr=p.minimum_rotated_rectangle; e=np.array(mr.exterior.coords); s=sorted([np.hypot(*(e[1]-e[0])),np.hypot(*(e[2]-e[1]))]); old=OLD.contains(p.centroid); h=(math.sin(p.centroid.x*12.9+p.centroid.y*78.2)*43758.5)%1; fill=A/mr.area
    ring=np.array(p.exterior.coords); front=0
    for a,c in zip(ring,ring[1:]):
        m=(a+c)/2; l=np.hypot(*(c-a)); nx,nz=(c-a)[1]/l,-(c-a)[0]/l
        if not p.contains(Point(m[0]-nx*.4,m[1]-nz*.4)): nx,nz=-nx,-nz
        if l>3 and at(rd,m[0]+nx*5,m[1]+nz*5,2)<8 and not at(bmask,m[0]+nx*3,m[1]+nz*3): front+=l
    if ID=='ly':
        c_=p.centroid; hill=at0(vrch_.astype(np.uint8),c_.x,c_.y); vl=c_.x<-120 and not hill and c_.y>-560
        sam=A<260 and not any(j!=i and P[j].distance(p)<1.2 for j in T.query(p.buffer(1.5)))   # tout seul : un kiosque, pas un immeuble
        cx_,cz_=c_.x,c_.y; vil=cx_>2420
        if cx_>860 and A>=60:
            if A>9000: f,t=3,'hala'
            elif A>1500 and sam is False and not front: f,t=2,'hala'
            elif A<150 and vil and not front: f,t=1+(h>.5),'dom'
            elif A<170 and vil: f,t=(2 if h<.7 else 3),'mesto'
            elif not front: f,t=(2 if A<260 else 5 if not vil and h>.4 else 3),('dvor' if A<260 else 'panelak' if s[1]>34 else 'mesto')
            elif s[1]>46 and s[0]<22 and fill>.7: f,t=(9 if h>.7 else 7 if h>.3 else 6) if not vil else (8 if h>.8 else 6 if h>.35 else 5),'panelak'
            elif A>1100 and vil and h<.5: f,t=2,'hala'
            elif vil: f,t=(6 if h>.8 else 5 if h>.5 else 4 if h>.2 else 3),'mesto'
            else: f,t=(7 if h>.8 else 6 if h>.3 else 5),'mesto'
        elif A<30 or sam and A<60: f,t=1,'garaz'
        elif sam and not hill: f,t=1 if A<130 else 2,'dom'
        elif hill: f,t=(3 if h>.6 and A>90 else 2),'mesto'
        elif not front and A<160: f,t=2,'dvor'
        elif vl: f,t=(5 if h>.72 else 4 if h>.2 else 3),'mesto'
        else: f,t=(6 if h>.62 else 5 if h>.12 else 4),'mesto'
    elif old:
        if A<34: f,t=1,'garaz'
        elif not front: f,t=1,'dvor'
        elif A>1300: f,t=2,'hala'
        else: f,t=(3 if ID=='pn' and h>.62 else 2),'mesto'
    else:
        if A<34: f,t=1,'garaz'
        elif any(np.hypot(p.centroid.x-x,p.centroid.y-z)<12 for x,z in HOT): f,t=3,'mesto'
        elif A>900 and fill>.55 and not(ID=='sm' and front>30 and s[0]<18): f,t=1,'hala'
        elif A>420: f,t=(3 if h>.4 else 2),'mesto'
        else: f,t=(2 if h>(.45 if ID=='sm' else .3) and A>60 else 1),'dom'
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
FL={'mesto':3.0,'dvor':2.7,'dom':2.75,'garaz':2.4,'hala':5.,'panelak':2.9}
SH={k:v[2] for k,v in SPEC_[ID].items()}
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
    if i in spec: own[i]=(P[i],1.25,[0,2,4,6.5,9]); continue
    c=[u for u in UT.query(P[i]) if U[u].intersects(P[i])]; k=max(c,key=lambda u:U[u].intersection(P[i]).area) if c else None; own[i]=(k,1.0,[0,1.5,3.0,4.6])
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
w=np.array(wal); t=np.array(tri)
if PAS:   # la carte est trop large pour des positions absolues sur deux octets : on compte depuis le centre de la maison
    ce=np.array([[round(p.centroid.x),round(p.centroid.y)] for p in P],float)
    for c in(1,3): w[:,c:c+2]-=ce[w[:,0].astype(int)]
    for c in(1,4,7): t[:,c:c+2]-=ce[t[:,0].astype(int)]
q5=lambda a:np.round(a*20).astype('<i2')
bw=np.zeros((len(w),9),'<i2'); bw[:,0]=w[:,0]; bw[:,1:5]=q5(w[:,1:5]); bw[:,5:8]=np.round(w[:,5:8]*100); bw[:,8]=w[:,8]
bt=np.zeros((len(t),10),'<i2'); bt[:,0]=t[:,0]
for k in range(3): bt[:,1+3*k:3+3*k]=q5(t[:,1+3*k:3+3*k]); bt[:,3+3*k]=np.round(t[:,3+3*k]*100)
open(O+'/domy.bin','wb').write(bw.tobytes()+bt.tobytes())
D=[[round(q['e'],2),q['f'],'mesto dvor dom garaz hala panelak pamiatka'.split().index(q['t']),round(p.centroid.x),round(p.centroid.y),round(q['h'],2)] for p,q in zip(P,info)]
if PAS:
    KRAB=[]
    for p in P:
        e=np.array(p.minimum_rotated_rectangle.exterior.coords); a_,b_=e[1]-e[0],e[2]-e[1]; c_=e[:4].mean(0); k_=math.sqrt(min(1,p.area/max(1e-6,p.minimum_rotated_rectangle.area))); KRAB+=[round(float(c_[0]),1),round(float(c_[1]),1),round(float(np.hypot(*a_)*k_),1),round(float(np.hypot(*b_)*k_),1),round(math.atan2(a_[1],a_[0]),2)]
cv2.imwrite('/tmp/F.png',np.clip((F+1)*5,0,255).astype(np.uint8)); json.dump(dict(**(dict(pas=PAS,rel=1,krab=KRAB,viadukt=VIA) if PAS else {}),lode=[[round(p.centroid.x,1),round(p.centroid.y,1),round(max(np.hypot(*(np.array(p.minimum_rotated_rectangle.exterior.coords)[i+1]-np.array(p.minimum_rotated_rectangle.exterior.coords)[i])) for i in(0,1)),1),(lambda e:round(max(((np.hypot(*(e[i+1]-e[i])),math.atan2(*(e[i+1]-e[i])[::-1])) for i in(0,1)))[1],3))(np.array(p.minimum_rotated_rectangle.exterior.coords))] for p in LODE],kap=[[round(p.centroid.x,1),round(p.centroid.y,1),round(p.area)] for p in KAP],mosty=MOSTY,mpp=MP,ox=-X0/MP,oy=-Z0/MP,w=Wm,h=Hm,st=ST,gw=gw,gh=gh,hmin=hm,roads=roads,rail=[],kolaj=ra,tram=tr,bat=[],domy=D,nw=len(bw),nt=len(bt),spec={k:i for i,k in spec.items()},stromy=[[round(v,1) for v in q] for q in trees]),open(O+'/svet.json','w'),separators=(',',':'),default=float)
os.system(f'ls -la {O}')
