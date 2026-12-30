# Orava : relief, routes, riviere et ses ponts, voie ferree, forets, champs en lanieres, maisons. Sort tout dans data/or/ (images source : mapa_or.py)
import cv2,numpy as np,json,math,os
from mapa_or import X0,X1,Z0,Z1,MP
from skimage.morphology import skeletonize
from skimage.measure import label,regionprops
from skimage.graph import route_through_array
from skimage.restoration import inpaint
from scipy.ndimage import gaussian_filter,gaussian_filter1d as gf,distance_transform_edt as edt,convolve,map_coordinates,median_filter
from scipy.spatial import cKDTree
C=cv2.imread('carte.png').astype(int); H,W=C.shape[:2]; B,G,R=C[...,0],C[...,1],C[...,2]; near=lambda c,t:(np.abs(C-np.array(c)[::-1]).max(2)<t); rng=np.random.default_rng(3)
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)*MP,Z0+(np.arange(H)+.5)*MP); PX=lambda p:(np.array(p)-[X0,Z0])/MP
close=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))); opn=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
red=(R>200)&(G<95)&(B<95); ora=(R>215)&(G>95)&(G<165)&(B<95); blu=(B>175)&(R<95)&(G<110); grn=(G>130)&(R<95)&(B<100); brn=(R>120)&(R<200)&(G>55)&(G<135)&(B<85)&(R-G>28); blk=C.max(2)<95; cya=(B>165)&(G>165)&(R<125)&(np.abs(B-G)<30)
pur=(R>95)&(R<165)&(G<75)&(B>190); wat=near((144,176,255),22); wood=near((112,192,112),26); farm=near((240,224,160),20); scrub=near((175,255,175),20); grave=near((221,221,221),9)
# le trait des routes et des ruisseaux coupe les surfaces : on rebouche
wood=wood|scrub; wood[:,:30]=wood[:,30:31]; wood[:,-8:]=wood[:,-9:-8]; wood[:14]=wood[14:15]; wood=close(wood,11); farm=close(farm,11); wat=close(opn(wat,3),13)
# --- voies : squelette de tous les traits, couleur majoritaire
car=(red|ora|blu|grn|brn).astype(np.uint8); car=close(car,5); n,l,st,_=cv2.connectedComponentsWithStats(car,connectivity=8); car=(st[l,4]>25)&(l>0)
sk=skeletonize(car); nb=convolve(sk.astype(np.uint8),np.ones((3,3)),mode='constant')*sk; br=sk&(nb>3); J=cv2.dilate(br.astype(np.uint8),np.ones((3,3))); jl=label(J); jc={g.label:np.array(g.centroid)[::-1] for g in regionprops(jl)}
def order(co):
    c=[tuple(x[::-1]) for x in co]; S=set(c); N=lambda t:[(t[0]+i,t[1]+j) for i in(-1,0,1) for j in(-1,0,1) if(i or j) and (t[0]+i,t[1]+j) in S]; s=next((t for t in c if len(N(t))<=1),c[0]); o=[s]; S.discard(s)
    while N(o[-1]): q=min(N(o[-1]),key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1])); o.append(q); S.discard(q)
    return o
def even(a,sm,lo=.3):
    a=np.array(a,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; t=np.arange(0,s[-1]+.5,1.); q=np.c_[np.interp(t,s,a[:,0]),np.interp(t,s,a[:,1])]
    if len(q)>6: w=min(24,len(q)-2); pad=np.vstack([2*q[0]-q[1:w+1][::-1],q,2*q[-1]-q[-w-1:-1][::-1]]); q=gf(pad,sm,axis=0)[w:-w]; q[0],q[-1]=a[0],a[-1]
    return cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),lo,False).reshape(-1,2)
WD=dict(hlavna=7.4,cesta=6,ulica=5.2,polna=3.2); roads=[]; E=[]
for g in regionprops(label(sk&(J==0),connectivity=2)):
    o=order(g.coords); a=np.array(o,float)
    def jn(p): x,y=int(p[0]),int(p[1]); w=jl[max(0,y-2):y+3,max(0,x-2):x+3]; w=w[w>0]; return int(np.bincount(w).argmax()) if len(w) else 0
    j0,j1=jn(a[0]),jn(a[-1]); f=lambda m:sum(m[max(0,y-1):y+2,max(0,x-1):x+2].any() for x,y in o); v=[f(red),f(ora),f(blu),f(grn),f(brn)]; k=['hlavna','cesta','ulica','sluzba','polna'][int(np.argmax(v))]
    if j0: a=np.vstack([jc[j0],a])
    if j1: a=np.vstack([a,jc[j1]])
    ln=np.hypot(*np.diff(a,axis=0).T).sum()*MP
    if not j0 and not j1 and ln<130: continue
    if ln<(45 if k in('sluzba','polna') else 22) and not(j0 and j1) or ln<2: continue
    if k=='sluzba': k='ulica'
    E.append((k,a,j0,j1))
# raccorder les bouts libres proches d'une autre voie (un trait passe sous un autre, un trait s'arrete a deux pixels)
allp=np.vstack([a for _,a,_,_ in E]); own=np.concatenate([[i]*len(e[1]) for i,e in enumerate(E)]); T=cKDTree(allp)
for i,(k,a,j0,j1) in enumerate(E):
    for e,j in ((0,j0),(-1,j1)):
        if j: continue
        c=[q for q in T.query_ball_point(a[e],14 if k!='polna' else 9) if own[q]!=i]
        if c: q=allp[min(c,key=lambda q:np.hypot(*(allp[q]-a[e])))]; a=np.vstack([q,a]) if e==0 else np.vstack([a,q])
    q=even(a,3.6 if k!='polna' else 2.6); roads.append(dict(k=k,w=WD[k],q=q))
# --- riviere : la carte + le bout manquant a l'est, le long de l'axe
def path(m,P,w=9.):
    c=np.where(m,1.,w); o=[]; my,mx_=np.nonzero(m); tk=cKDTree(np.c_[mx_,my]); sn=lambda p:(lambda r:tk.data[r[1]] if r[0]<45 else p)(tk.query(p)); P=[sn(PX(p))*MP+[X0,Z0] for p in P]
    for a,b in zip(P,P[1:]):
        a,b=PX(a),PX(b); s=lambda p:(int(np.clip(p[1],0,H-1)),int(np.clip(p[0],0,W-1))); p,_=route_through_array(c,s(a),s(b),fully_connected=True,geometric=True); o+=[(x,y) for y,x in p][1 if o else 0:]
    return np.array(o,float)
axis=path(close(cya,3)>0,[(2935,1010),(2310,560),(1960,300),(1400,-170),(1080,-420),(640,-560),(250,-330),(105,-140),(120,100),(130,350),(0,580),(-600,590),(-1040,590),(-1300,800),(-1290,1050),(-960,1300),(-770,1540),(-810,1900),(-980,2145)],30.); axis=even(axis,9,.2)
riv=np.zeros((H,W),np.uint8); cv2.polylines(riv,[np.round(axis*8).astype(np.int32)],False,1,round(40/MP),cv2.LINE_8,3); riv=((riv>0)|(wat>0)).astype(np.uint8); riv=(gaussian_filter(riv.astype(np.float32),3)>.5).astype(np.uint8); lb=label(riv); riv=(lb==max(regionprops(lb),key=lambda g:g.area).label).astype(np.uint8)
st_=skeletonize(close(cya&(cv2.dilate(riv,np.ones((9,9)))==0),5)>0); lb=label(st_,connectivity=2); keep=np.isin(lb,[g.label for g in regionprops(lb) if g.area>40]); rnd=lambda x:round(float(x),1)
stream=cv2.dilate(keep.astype(np.uint8),np.ones((2,2)))
# --- la voie rapide longe la riviere au pied du bourg : un seul long viaduc, qui passe aussi au-dessus du train
VIA=even(path(close(red,3)>0,[(330,372),(170,452),(20,493),(-170,538),(-345,615)],25.),5); vt=cKDTree(even(VIA,.1,.01)); vt=cKDTree(np.vstack([np.linspace(a,b,max(2,int(np.hypot(*(b-a)))+1)) for a,b in zip(VIA,VIA[1:])])); o_=[]
for d in roads:
    q=d['q']; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.arange(0,s[-1]+.5,1.); f=np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]; far=vt.query(f)[0]>(3.2 if d['k']=='hlavna' else 5.5)
    if far.all(): o_.append(d); continue
    i=0
    while i<len(f):
        if not far[i]: i+=1; continue
        j=i
        while j+1<len(f) and far[j+1]: j+=1
        if j-i>9: o_.append({**d,'q':f[i:j+1]})
        i=j+1
roads=o_
for d in roads:   # les deux bouts du viaduc rejoignent la route
    if d['k']=='hlavna':
        for e in (0,-1):
            for v in (VIA[0],VIA[-1]):
                if np.hypot(*(d['q'][e]-v))<7: d['q']=np.vstack([v,d['q']]) if e==0 else np.vstack([d['q'],v])
# --- ponts : la ou une route traverse la riviere
rv=lambda q:riv[np.clip(q[:,1].astype(int),0,H-1),np.clip(q[:,0].astype(int),0,W-1)]; mosty={}; out=[]
for d in roads:
    q=d['q']; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.arange(0,s[-1],1.); f=np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]; w=rv(f)
    if w.sum()*MP<22: out.append(d); continue
    I=np.nonzero(w)[0]; vl=1850<f[I[0]][0]*MP+X0<2000; a,b=max(0,I[0]-(100 if vl else 13)),min(len(f)-1,I[-1]+13); print('pont',d['k'],[rnd(v) for v in f[a]*MP+[X0,Z0]],[rnd(v) for v in f[b]*MP+[X0,Z0]],'longueur',round((b-a)*MP)); mosty['m%d'%len(mosty)]=dict(w=d['w']+1,f=f[a:b+1],k=d['k'],vl=vl)
    if a>8: out.append({**d,'q':f[:a+1]})
    if b<len(f)-9: out.append({**d,'q':f[b:]})
mosty['viadukt']=dict(w=8.6,f=VIA,k='hlavna'); roads=out; print('voies',{k:sum(d['k']==k for d in roads) for k in WD})
# --- voie ferree principale, puis les voies de garage
main=even(path(close(blk,3)>0,[(2935,1120),(2150,620),(1500,60),(1300,-130),(900,-250),(560,-190),(440,-60),(350,200),(190,460),(0,600),(-400,680),(-860,870),(-900,1010),(-885,1200),(-760,1500),(-800,2000),(-850,2145)],14.),6,.25)
mm=np.zeros((H,W),np.uint8); cv2.polylines(mm,[np.round(main).astype(np.int32)],False,1,9); sb=skeletonize(close(blk&(mm==0)&(pur==0),3)>0); nb=convolve(sb.astype(np.uint8),np.ones((3,3)),mode='constant')*sb; sb=sb&(cv2.dilate((sb&(nb>3)).astype(np.uint8),np.ones((3,3)))==0); side=[even(order(g.coords),4) for g in regionprops(label(sb,connectivity=2)) if len(g.coords)>70 and XX[tuple(g.coords[0])]<2300]; print('rail',len(main),'garage',len(side))
# --- relief : le noir et blanc des tuiles saute de 255 a 0 a 512 m ; on efface la couture et on la rebouche
D=np.load('dem.npz'); a,px,py,m13=D['a'],float(D['px']),float(D['py']),float(D['m'])
rk=np.zeros((H,W),np.uint8); [cv2.polylines(rk,[np.round(np.array(d['q'])*8).astype(np.int32)],False,1,round((d['w']+9)/MP),cv2.LINE_8,3) for d in roads]; riv[rk>0]=0; lb=label(riv); riv=np.isin(lb,[g.label for g in regionprops(lb) if g.area>900]).astype(np.uint8)
TG=np.vstack([np.hstack([cv2.imread(f'shots/z{i}{j}.jpg')[:,:,1].astype(float) for i in range(3)]) for j in range(3)]).reshape(768,4,768,4).mean((1,3))
from scipy.ndimage import maximum_filter as mxf,minimum_filter as mnf
bad=(mxf(TG,3)>205)&(mnf(TG,3)<50); a[bad]=np.nan
def fill(a):
    m=np.isnan(a); d,(i,j)=edt(m,return_indices=True); z=a[i,j]
    for s in (6,4,2,1.5,1.5):
        for _ in range(12): g=gaussian_filter(z,s); z=np.where(m,g,z)
    return z
z=fill(a); md=median_filter(z,9); b2=np.abs(z-md)>14; z[b2]=np.nan; z=fill(z); z=gaussian_filter(median_filter(z,3),1.25); np.save('/tmp/z.npy',np.stack([a,z])); print('couture',bad.mean(),b2.mean())
ST=3; gh,gw=H//ST+1,W//ST+1; yy,xx=np.mgrid[0:gh,0:gw]*ST; wx,wz=X0+xx*MP,Z0+yy*MP; F=map_coordinates(z,[wz/m13+py,wx/m13+px],order=3,mode='nearest').astype(np.float32); at=lambda M,q:map_coordinates(M,[np.asarray(q)[:,1]/ST,np.asarray(q)[:,0]/ST],order=1,mode='nearest')
# l'eau descend doucement d'est en ouest
s=np.r_[0,np.cumsum(np.hypot(*np.diff(axis,axis=0).T))]*MP; t=np.arange(0,s[-1],6.); ax=np.c_[np.interp(t,s,axis[:,0]),np.interp(t,s,axis[:,1])]; lv=at(F,ax); print('riviere brute',lv[::60].round()); k=np.polyfit(t,median_filter(lv,41),2); lv=np.polyval(k,t); lv=np.minimum.accumulate(lv)-1.6; print('riviere',lv[0].round(1),lv[-1].round(1))
rg=cv2.resize(riv.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)>.4; dr=edt(~rg)*ST*MP; _,ii=cKDTree(ax).query(np.c_[xx.ravel(),yy.ravel()]); L=lv[ii].reshape(F.shape); L=gaussian_filter(L,2)
bank=L+1.5+np.maximum(0,dr-3)*.10; F=np.maximum(F,bank.clip(max=L+4)); F=np.minimum(F,L+1.7+np.maximum(0,dr-2)*1.15)
# --- le rocher du chateau : trois paliers, du portail a la citadelle
HR=json.load(open('hrad_or.json')); rock=np.zeros((gh,gw),bool); wall=np.full(F.shape,-1e9)
for p in HR['paliers']:
    m=np.zeros((gh*4,gw*4),np.uint8); cv2.fillPoly(m,[np.round(PX(p['p'])/ST*4*8).astype(np.int32)],1,cv2.LINE_8,3); d=cv2.resize(edt(1-m).astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)*ST*MP/4; h=p['y']-d*p['s']; wall=np.maximum(wall,h); rock|=(d<p['r'])
F0=F.copy(); rough=gaussian_filter(rng.standard_normal(F.shape),1.)*3.4+gaussian_filter(rng.standard_normal(F.shape),2.2)*9; F=np.where(wall>F-1,np.maximum(F,wall+np.where(wall<HR['paliers'][0]['y']-.5,rough*2.1*np.clip((HR['paliers'][0]['y']-wall)/8,0,1),np.where((wall<564.5)&(wall>543)|(wall<588.5)&(wall>568),rough*1.6,0))),F).astype(np.float32); F=np.where(rg,L,F)
# --- chaussees aplanies
allr=[dict(k=d['k'],w=d['w'],q=np.array(d['q'],float)) for d in roads]+[dict(k='rail',w=4.4,q=np.array(q,float)) for q in [main]+side]
ramp=[d for d in allr if d['k']=='ulica' and np.hypot(*(d['q']*MP+[X0,Z0]-HR['brana']).T).min()<16]
def ras(L_,ks,e=0):
    m=np.zeros((H*2,W*2),np.uint8)
    for d in L_:
        if d['k'] in ks: cv2.polylines(m,[np.round(np.array(d['q'])*16).astype(np.int32)],False,1,max(1,round((d['w']+e)/MP*2)),cv2.LINE_8,3)
    return m
for ks in (('hlavna','rail'),('cesta',),('ulica',),('polna',)):
    num=np.zeros_like(F); den=np.zeros_like(F)
    for d in allr:
        if d['k'] not in ks: continue
        q=d['q']; ln=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; s=np.arange(0,ln[-1]+.01,2.); X=np.interp(s,ln,q[:,0]); Y=np.interp(s,ln,q[:,1]); h0=h=at(F,np.c_[X,Y]); lim=.27 if d['k']=='polna' else .06 if d['k']=='rail' else .13 if d['k']=='hlavna' else .2
        if any(d is r for r in ramp): e=np.hypot(X*MP+X0-HR['brana'][0],Y*MP+Z0-HR['brana'][1]); u=s/s[-1]; u=u if e[-1]<e[0] else 1-u; h=np.where(True,h0[0 if e[-1]<e[0] else -1]*(1-u)+HR['paliers'][0]['y']*u,0); print('rampe du chateau',round(s[-1]*MP),'m, pente',round((HR['paliers'][0]['y']-h.min())/(s[-1]*MP),2))
        else:
            for sg in (6,10,14,20,28,40,60,90):
                h=gf(h0,sg,mode='nearest'); k_=np.minimum(np.minimum(s,ln[-1]-s)/max(10,sg),1) if d['k']!='rail' else 1; h=h0*(1-k_)+h*k_
                if len(h)<12 or np.abs(h[8:]-h[:-8]).max()/(16*MP)<lim: break
        hw=d['w']/2/MP+2.4; rr=int(hw+7)
        for x,y,v in zip(X,Y,h):
            i0,i1=max(0,int((x-rr)/ST)),min(gw,int((x+rr)/ST)+2); j0,j1=max(0,int((y-rr)/ST)),min(gh,int((y+rr)/ST)+2)
            if i0>=i1 or j0>=j1: continue
            q_=np.hypot(xx[j0:j1,i0:i1]-x,yy[j0:j1,i0:i1]-y); w=np.clip((hw+5-q_)/5,0,1)**2*np.exp(-(q_/6)**2)+1e-9*(q_<rr); num[j0:j1,i0:i1]+=w*v; den[j0:j1,i0:i1]+=w
    D2=edt(1-ras(allr,ks))*MP/2; D2=map_coordinates(D2,[(yy*2).clip(0,H*2-1),(xx*2).clip(0,W*2-1)],order=1); b=np.clip(1-(D2-2.5)/8,0,1); b=b*b*(3-2*b); T_=np.where(den>1e-7,num/np.maximum(den,1e-9),F); F=(F*(1-b)+T_*b).astype(np.float32)
# des berges en pente douce, tracees sur la carte fine : pas de dents de scie
rs=(gaussian_filter(np.pad(riv,20,mode='edge').astype(np.float32),2.5)>.5); sg=gaussian_filter((edt(~rs)-edt(rs))*MP,2.)[20:-20,20:-20]; sg=map_coordinates(sg,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1); rd2=edt(1-ras(allr,('hlavna','rail','cesta','ulica'),3)[::2,::2])*MP; rd2=map_coordinates(rd2,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1)
bk=np.where(sg<0,L-1.4+1.2*np.clip(1+sg/8,0,1)**2*.35,L-.98+sg*.5); k_=np.clip(rd2/5,0,1)*np.clip((26-sg)/8,0,1); F=np.where(sg<0,bk,np.where(F>bk,F*(1-k_)+bk*k_,np.maximum(F,np.minimum(bk,L+.6)))).astype(np.float32)
sd2=edt(1-cv2.resize(stream,(W,H)))*MP; sd2=map_coordinates(sd2,[yy.clip(0,H-1),xx.clip(0,W-1)],order=1); D2=edt(1-ras(allr,('hlavna','rail','cesta','ulica','polna')))*MP/2; D2=map_coordinates(D2,[(yy*2).clip(0,H*2-1),(xx*2).clip(0,W*2-1)],order=1); F-=np.clip(1-sd2/7,0,1)*1.*np.clip((D2-3)/8,0,1)*(~rg)
alt=lambda p:float(at(F,[PX(p)])[0]); w2=lambda q:[[rnd(x*MP+X0),rnd(y*MP+Z0)] for x,y in q]
R2=[dict(k=d['k'],w=d['w'],p=w2(d['q'])) for d in roads]; MO={}
for k,m in mosty.items():
    f=m['f']; p=cv2.approxPolyDP(f.astype(np.float32).reshape(-1,1,2),.5,False).reshape(-1,2); p=np.array(w2(p)); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; ya,yb=alt(p[0]),alt(p[-1]); lev=float(L[tuple((PX(p[len(p)//2])[::-1]/ST).astype(int))]); u=s/s[-1]
    n=max(4,int(s[-1]/9)); VI=k=='viadukt' or m.get('vl'); up_=13.6 if k=='viadukt' else 11.5; u=np.linspace(0,1,n+1); X=np.interp(u*s[-1],s,p[:,0]); Y=np.interp(u*s[-1],s,p[:,1]); h=ya+(yb-ya)*u+.05; top=max(0,lev+5-h.min()); h=h+top*np.minimum(1,np.minimum(u,1-u)*s[-1]/26)**.8+.25*np.sin(np.pi*u); h=gf(np.maximum(h,lev+up_*np.minimum(1,np.minimum(u,1-u)*s[-1]/(85 if k=='viadukt' else 52))+0),2,mode='nearest') if VI else h; h[0],h[-1]=ya+.05,yb+.05
    fx=np.linspace(0,1,400); FX=np.c_[np.interp(fx,u,X),np.interp(fx,u,Y)]; mw=np.array(w2(even(main,.1,.01))); mt=np.vstack([np.linspace(a_,b_,max(2,int(np.hypot(*(b_-a_))/2)+1)) for a_,b_ in zip(mw,mw[1:])]); dd,jj=cKDTree(mt).query(FX); i_=int(dd.argmin())
    if dd[i_]<2: need=max(0,alt(mt[jj[i_]])+6.8-np.interp(fx[i_],u,h)); h=h+need*np.exp(-((u-fx[i_])*s[-1]/42)**2)*np.minimum(1,np.minimum(u,1-u)*s[-1]/30); print(k,'au-dessus du train',round(float(np.interp(fx[i_],u,h)-alt(mt[jj[i_]])),1))
    MO[k]=dict(w=m['w'],k=m['k'],p=[[rnd(x),rnd(y),round(float(v),2)] for x,y,v in zip(X,Y,h)]); R2.append(dict(k='most',w=m['w'],p=[[rnd(x),rnd(y)] for x,y in zip(X,Y)])); print(k,'niveau eau',round(lev,1),'rives',round(ya,1),round(yb,1),'tablier',MO[k]['p'][n//2][2])
# --- maisons : un rectangle par tache, les grandes en bandes
cz=np.zeros((H,W),np.uint8); cv2.fillPoly(cz,[np.round(PX(HR['zone'])).astype(np.int32)],1); up=3; pp=cv2.resize((pur&(cz==0)).astype(np.float32),None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC)>.45; n,l,st,_=cv2.connectedComponentsWithStats(pp.astype(np.uint8),connectivity=4); BT=[]; bm=np.zeros((H,W),np.uint8); rsd=edt(1-ras(allr,('hlavna','cesta','ulica','rail')))*MP/2; q_=MP/up
for k in range(1,n):
    if st[k,4]*q_*q_<18: continue
    x,y,w,h=st[k,:4]; m=np.pad((l[y:y+h,x:x+w]==k).astype(np.uint8),2); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=len); (cx,cy),(aa,bb),an=cv2.minAreaRect(c); full=st[k,4]/max(1,aa*bb); rc=[(cx,cy,aa,bb,an)]; hh_,ww_=m.shape
    if full<.74 and st[k,4]*q_*q_>120:
        rc=[]; q=m.copy(); A0=q.sum()
        for _ in range(6):
            if q.sum()<A0*.07: break
            Rm=cv2.getRotationMatrix2D((ww_/2,hh_/2),an,1); De=int(math.hypot(ww_,hh_))+4; Rm[0,2]+=De/2-ww_/2; Rm[1,2]+=De/2-hh_/2; z_=cv2.warpAffine(q,Rm,(De,De),flags=cv2.INTER_NEAREST); best=(0,); H2=np.zeros(De,int)
            for y2 in range(De):
                H2=np.where(z_[y2]>0,H2+1,0); sk_=[]
                for x2 in range(De+1):
                    v=H2[x2] if x2<De else 0; s0=x2
                    while sk_ and sk_[-1][1]>=v:
                        s0,ht=sk_.pop()
                        if ht*(x2-s0)>best[0]: best=(ht*(x2-s0),s0,y2-ht+1,x2,y2+1)
                    sk_.append((s0,v))
            if best[0]*q_*q_<16: break
            _,ax_,ay_,bx_,by_=best; z_[ay_:by_,ax_:bx_]=0; iR=cv2.invertAffineTransform(Rm); c2=iR@np.array([(ax_+bx_-1)/2,(ay_+by_-1)/2,1]); rc.append((c2[0],c2[1],bx_-ax_,by_-ay_,an)); q=(cv2.warpAffine(z_,iR,(ww_,hh_),flags=cv2.INTER_NEAREST)>0).astype(np.uint8)
    for cx,cy,aa,bb,an in rc:
        X,Y=(cx+x-2+.5)*q_+X0,(cy+y-2+.5)*q_+Z0; aa*=q_; bb*=q_
        if min(aa,bb)<3.2: continue
        dm=rsd[int(np.clip((Y-Z0)/MP*2,0,H*2-1)),int(np.clip((X-X0)/MP*2,0,W*2-1))]
        if dm<2: continue
        s=min(1.,max(.55,(dm-.6)/(min(aa,bb)/2+.01))) if dm<min(aa,bb)/2+.6 else 1.
        BT.append([rnd(X),rnd(Y),rnd(aa*s),rnd(bb*s),round(math.radians(an),3)]); cv2.fillPoly(bm,[np.round((cv2.boxPoints(((X,Y),(aa,bb),an))-[X0,Z0])/MP).astype(np.int32)],1)
print('batiments',len(BT)); town=(gaussian_filter(bm.astype(np.float32),15)>.05).astype(np.uint8)
# --- champs en longues lanieres, comme on les voit la-bas
par=np.zeros((H,W),np.int32); cut=(ras(allr,('hlavna','cesta','ulica','polna','rail'),3)[::2,::2]>0)|(town>0)|(cv2.dilate(stream,np.ones((7,7)))>0); fz=farm.astype(bool)&~cut&(wood==0)&(riv==0)&(edt(1-riv)*MP>22); par=label(fz); idm=np.zeros((H,W),np.uint8)
for g in regionprops(par):
    if g.area*MP*MP<900: continue
    yi,xi=g.coords.T; gy,gx=np.gradient(gaussian_filter(F,8)); gi,gj=(yi//ST).clip(0,gh-1),(xi//ST).clip(0,gw-1); vx,vy=gx[gi,gj].mean(),gy[gi,gj].mean(); a=math.atan2(vy,vx); u=(xi*math.cos(a+math.pi/2)+yi*math.sin(a+math.pi/2))*MP; v=(xi*math.cos(a)+yi*math.sin(a))*MP; blk_=np.floor(v/260+.7*np.sin(u/140)).astype(int); wd=26+14*((blk_*7919)%5)/4; sid=np.floor(u/wd).astype(int); idm[yi,xi]=1+((sid*37+blk_*91+g.label*53)%254)
ed=np.zeros((H,W),bool); ed[:,1:]|=idm[:,1:]!=idm[:,:-1]; ed[1:]|=idm[1:]!=idm[:-1]; ed|=idm==0; de=np.clip(edt(~ed)*MP/1.57*12,0,255).astype(np.uint8)
O='out'; os.makedirs(O,exist_ok=True); hf=(W//2,H//2)
cv2.imwrite(O+'/polia.png',np.dstack([np.zeros_like(de),de,idm])[::2,::2][:hf[1],:hf[0]],[cv2.IMWRITE_PNG_COMPRESSION,9])
def sdf(m2,sm=0,sc=8.): d=edt(m2)-edt(1-m2); d=gaussian_filter(d,sm) if sm else d; d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)*MP/2; return np.clip(128+d*127/sc,0,255).astype(np.uint8)
wt2=cv2.resize(np.maximum(riv,stream),(W*2,H*2),interpolation=cv2.INTER_LINEAR); wt2=(gaussian_filter(wt2.astype(np.float32),1.2)>.42).astype(np.uint8); cv2.imwrite(O+'/cesty.png',np.dstack([sdf(wt2,2.),sdf(ras(allr,('polna',)),2),sdf(ras(allr,('hlavna','cesta','ulica')),3.5)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
soft=lambda m,s:cv2.resize((gaussian_filter(m.astype(np.float32),s)*255).clip(0,255).astype(np.uint8),hf,interpolation=cv2.INTER_AREA)
qr=cv2.resize((rock&(F>F0+1)).astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST); fo=wood.copy()
# les arbres au pied du rocher (photo), et le long de la riviere
zc=edt(1-cz)*MP; fo[(zc>4)&(zc<44)&(ZZ<92)&(riv==0)&(town==0)]=1; fo[(ras(allr,('hlavna','cesta','ulica'),7)[::2,::2]>0)|(bm>0)]=0; gs=np.hypot(*np.gradient(cv2.resize(F,(W,H))))/MP; qr[gs<1.9]=0; qr[cz>0]=1; qr[(cz>0)&(cv2.resize(F,(W,H))<539)]=0; fo[(cz>0)&(cv2.resize(F,(W,H))<538)&(gs<1.9)]=1; fo[(zc<4)&(gs<1.9)&(cz==0)]=1; fo[(ras(allr,('hlavna','cesta','ulica'),7)[::2,::2]>0)|(bm>0)|(riv>0)]=0
white=(wood==0)&(farm==0)&(riv==0)&(town==0)&(cz==0); lk=white&(gaussian_filter(rng.standard_normal((H,W)),60)*150>.0)
cv2.imwrite(O+'/plochy.png',np.dstack([soft(qr,2),soft(town,5),soft(fo,2.5)]),[cv2.IMWRITE_PNG_COMPRESSION,9]); cv2.imwrite(O+'/lucky.png',soft(lk,9))
HK=100; hm=float(F.min()); q=np.round((F-hm)*HK).astype(np.int32); print('relief',F.shape,hm,F.max()); assert q.max()<65536; q[:,1:]-=q[:,:-1].copy(); q=((q+32768)%65536).astype(np.uint16); cv2.imwrite(O+'/relief.png',np.dstack([np.zeros_like(q),q&255,q>>8]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
json.dump(dict(mpp=MP,ox=round(-X0/MP),oy=round(-Z0/MP),w=W,h=H,st=ST,gw=gw,gh=gh,hmin=hm,hk=HK,roads=R2,rail=w2(main),vlecky=[w2(q) for q in side],mosty=MO,bat=BT,hladina=[[rnd(x*MP+X0),rnd(y*MP+Z0),round(float(v),1)] for (x,y),v in list(zip(ax,lv))[::8]]),open(O+'/svet.json','w'),separators=(',',':'))
v=np.full((H,W,3),(130,200,160),np.uint8); v[lk]=(120,215,190); v[fo>0]=(70,130,60); v[idm>0]=(120,210,230); v[town>0]=(170,190,190); v[qr>0]=(200,220,230); v[(wt2[::2,::2]>0)]=(230,140,40)
for d,c in ((allr,None),): 
    for e in d: cv2.polylines(v,[np.round(np.array(e['q'])*8).astype(np.int32)],False,dict(hlavna=(0,0,220),cesta=(0,130,255),ulica=(60,60,60),polna=(60,100,150),rail=(0,0,0))[e['k']],3,cv2.LINE_AA,3)
v[bm>0]=(160,40,90); g=np.gradient(cv2.resize(F,(W,H))); v=(v*np.clip(1-(g[1]+g[0])[...,None]*.35,.5,1.25)).clip(0,255).astype(np.uint8)
for m in MO.values(): cv2.polylines(v,[np.round(PX([p[:2] for p in m['p']])).astype(np.int32)],False,(255,0,255),6)
cv2.imwrite('apercu.jpg',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
