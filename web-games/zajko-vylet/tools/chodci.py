"""Les passants de « Zajko na vylete » : assemble les personnages du jeu d'aventure en une seule planche.
python3 web-games/zajko-vylet/tools/chodci.py  ->  art/tex/chodci.webp, data/chodci.json, art/ch_*.webp (portraits)"""
import cv2,numpy as np,json,os,sys
R=os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); S=R+'/web-games/aventure/art/'; O=R+'/web-games/zajko-vylet/'
L="jez_a jez_b jezci_a jezci_b mato_boxes mato_eat mato_talk mato_cheer mato_idle svist_a svist_b jan_talk jelen_a jelen_b jelen8_a jelen8_b kominar_a kominar_b kozol_a kozol_b orol_idle orol_talk bobor2_talk vydra_read babka_a babka_b mys6_b macka_ide macka_a veverica_a veverica_b lisiak_a lisiak_b technik_a zajace_a zajace_b zajace6_c skupina6_b pudel_a kacka_talk kacky_a bocian_a bocian_b jezkovia_a".split()
F=dict(jez='jez_a',jezci='jezci_a',mato='mato_talk',svist='svist_a',jan='jan_talk',jelen='jelen_a',jelen8='jelen8_a',kominar='kominar_a',kozol='kozol_a',orol='orol_talk',bobor='bobor2_talk',vydra='vydra_read',babka='babka_a',mys='mys6_b',macka='macka_ide',veverica='veverica_a',lisiak='lisiak_a',technik='technik_a',zajace='zajace_a',pudel='pudel_a',kacka='kacka_talk',bocian='bocian_a',jezkovia='jezkovia_a',zajacez='zajace6_c',skupina='skupina6_b')
im={}
for n in L:
    i=cv2.imread(S+n+'.png',-1); a=(i[...,3]>40).astype(np.uint8); k,l,s,_=cv2.connectedComponentsWithStats(a); big=s[1:,4].max(); ok=np.isin(l,[q for q in range(1,k) if s[q,4]>big*.03]); i[~ok]=0
    ys,xs=np.nonzero(i[...,3]>40); i=i[ys.min():ys.max()+1,xs.min():xs.max()+1]
    # couleur etendue sous le transparent : pas de lisere clair au loin
    m=(i[...,3]<250).astype(np.uint8); _,lb=cv2.distanceTransformWithLabels(m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); c=np.zeros((lb.max()+1,3),np.uint8); c[lb[m==0]]=i[...,:3][m==0]; i[...,:3]=c[lb]; im[n]=i
# tes passants qui marchent : deux pas chacun, cadres pareil pour ne pas sauter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from import_ke import cut
C=cut(O+'art/sources/chodci_src.png').astype(np.uint8)
for k,n in enumerate(('mato','jez','svist','jelen')):
    c=[C[(k//2)*512:(k//2+1)*512,(k%2*2+q)*384-(40 if k==3 else 0):(k%2*2+q+1)*384-(40 if k==3 else 0)].copy() for q in(0,1)]
    for q in c:
        K,l,st,_=cv2.connectedComponentsWithStats((q[...,3]>40).astype(np.uint8)); q[l!=1+st[1:,4].argmax()]=0
    m=(c[0][...,3]>40)|(c[1][...,3]>40); ys,xs=np.nonzero(m)
    for q in(0,1): im[f'{n}_c{q+1}']=c[q][ys.min():ys.max()+1,xs.min():xs.max()+1]
# les gens de la montagne (Orava), puis ceux de Noel
G=(0,365,750,1145,1536); PL={f:cut(O+f'art/sources/{f}_src.png').astype(np.uint8) for f in ('or_chodci','vz_chodci','vz_vianoce','tn_chodci','bo_chodci','po_chodci','fr_chodci','ly_chodci')}
for f_,n,r,X in (('or_chodci','baca',0,(0,400,780)),('or_chodci','rysica',0,(780,1150,1536)),('or_chodci','pltnik',1,(0,394,790)),('or_chodci','diviak',1,(790,1150,1536)),
  *((f,n,k//2,G[k%2*2:k%2*2+3]) for f,N in (('vz_chodci',('matoz','jezz','veverz','boborz')),('vz_vianoce',('mikulas','koledn','babkaz','medvedik')),('tn_chodci',('riman','dama','vodnikz','sova')),('bo_chodci',('duchna','kral','zoopan','kupelnik')),('po_chodci',('koniar','krtko','hasic','straka'))) for k,n in enumerate(N)),
  *(('fr_chodci',n,k//2,((0,405,780),(780,1180,1536))[k%2]) for k,n in enumerate(('rybar','pracka','strojnik','plavcica'))),
  *(('ly_chodci',n,k//2,X_) for k,(n,X_) in enumerate((('tkac',(0,400,780)),('kuchar',(780,1180,1536)),('babkar',(0,410,735)),('lev',(735,1165,1536)))))):
    C=PL[f_]
    c=[C[r*512:(r+1)*512,X[q]:X[q+1]].copy() for q in (0,1)]
    for q in c:
        K,l,st,_=cv2.connectedComponentsWithStats((q[...,3]>40).astype(np.uint8)); q[l!=1+st[1:,4].argmax()]=0
        if n=='rysica': f=q.astype(int); p=(np.minimum(f[...,0],f[...,2])-f[...,1]>18)&(q[...,3]>0)&(np.arange(512)[:,None]<140); q[p,:3]=(232,226,214)
    ys=[np.nonzero(q[...,3]>40) for q in c]
    # meme cadre pour les deux pas, cale sur la tete
    hx=[int(np.nonzero(q[:200,:,3].max(0)>40)[0].max()) for q in c]; x0=min(y[1].min()-h for y,h in zip(ys,hx)); x1=max(y[1].max()-h for y,h in zip(ys,hx)); y0=min(y[0].min() for y in ys); y1=max(y[0].max() for y in ys)
    for q in (0,1): p=np.zeros((y1-y0+1,x1-x0+1,4),np.uint8); a=hx[q]+x0; b=max(0,-a); g=c[q][y0:y1+1,max(0,a):a+x1-x0+1]; p[:,b:b+g.shape[1]]=g; im[f'{n}_c{q+1}']=p
# Prešov : le deuxieme pas de la taupe et de la pie, redessine en plus grand ; on le cale sur la tete du premier
Z=cut(O+'art/sources/po_kroky_src.png').astype(np.uint8); fond=lambda q:(q[...,:3]*(q[...,3:]/255.)+128*(1-q[...,3:]/255.)).astype(np.uint8)
for n,(x0,x1) in dict(krtko=(0,768),straka=(768,1536)).items():
    a=im[n+'_c1']; b=Z[:,x0:x1].copy()
    if n=='krtko': b=np.vstack([b[:772],cv2.resize(b[772:976],(b.shape[1],152),interpolation=cv2.INTER_AREA)])   # jambe d'appui raccourcie : sinon il sautille
    K,l,st,_=cv2.connectedComponentsWithStats((b[...,3]>40).astype(np.uint8)); b[l!=1+st[1:,4].argmax()]=0; T=fond(a[4:int(a.shape[0]*.55),4:-4]); best=(-1,)
    for k in np.arange(.42,.56,.004):
        q=cv2.copyMakeBorder(cv2.resize(b,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),60,60,60,60,cv2.BORDER_CONSTANT); r=cv2.minMaxLoc(cv2.matchTemplate(fond(q),T,cv2.TM_CCOEFF_NORMED)); best=max(best,(r[1],k,r[3]),key=lambda t:t[0])
    c,k,(dx,dy)=best; q=cv2.copyMakeBorder(cv2.resize(b,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),60,60,60,60,cv2.BORDER_CONSTANT); dx-=4; dy-=4; ys,xs=np.nonzero(q[...,3]>40); L_,R_=min(0,xs.min()-dx),max(a.shape[1],xs.max()+1-dx); U_=min(0,ys.min()-dy); h=max(a.shape[0]-U_,ys.max()+1-dy-U_)
    A=np.zeros((h,R_-L_,4),np.uint8); B=A.copy(); A[h-a.shape[0]:,-L_:-L_+a.shape[1]]=a; g=q[ys.min():ys.max()+1,xs.min():xs.max()+1]; B[h-g.shape[0]:,xs.min()-dx-L_:xs.max()+1-dx-L_]=g; im[n+'_c1'],im[n+'_c2']=A,B; print(n,'calage',round(c,3),round(k,3),'pieds',a.shape[0]-(ys.max()+1-dy))
F.update({n:n+'_c1' for n in ('matoz','jezz','veverz','boborz','mikulas','koledn','babkaz','medvedik','riman','dama','vodnikz','sova','duchna','kral','zoopan','kupelnik','koniar','krtko','hasic','straka','rybar','pracka','strojnik','plavcica','tkac','kuchar','babkar','lev')}); F.update(baca='baca_c1',rysica='rysica_c1',pltnik='pltnik_c1',diviak='diviak_c1')
def fit(i,h,w=1e9):
    k=min(h/i.shape[0],w/i.shape[1],1); return cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
im={n:fit(i,236,300) for n,i in im.items()}
NOVI=('matoz','jezz','veverz','boborz','mikulas','koledn','babkaz','medvedik'); LEN_ZIMA={n+k for n in NOVI for k in ('_c1','_c2')}|{'zajace6_c','skupina6_b'}
ZIMA=LEN_ZIMA|{'jelen_a','jelen_b','jelen_c1','jelen_c2','kominar_a','kominar_b','macka_ide','macka_a','jelen8_a','jelen8_b','babka_a','babka_b','orol_idle','orol_talk','kacky_a'}
def planche(nom,N):   # une planche pour l'ete, une pour Noel
    W=2048; x=y=8; row=0; pos={}
    for n in sorted(N,key=lambda n:-im[n].shape[0]):
        h,w=im[n].shape[:2]
        if x+w+8>W: x=8; y+=row+16; row=0
        pos[n]=(x,y); x+=w+16; row=max(row,h)
    H=2048 if y+row+8>1024 else 1024; T=np.zeros((H,W,4),np.uint8); J={}
    for n,(x,y) in pos.items():
        i=im[n]; h,w=i.shape[:2]; p=cv2.copyMakeBorder(i,6,6,6,6,cv2.BORDER_REPLICATE); p[:6,:,3]=p[-6:,:,3]=0; p[:,:6,3]=p[:,-6:,3]=0; T[y-6:y+h+6,x-6:x+w+6]=p; J[n]=[round(x/W,5),round(1-(y+h)/H,5),round((x+w)/W,5),round(1-y/H,5),h,w]
    cv2.imwrite(O+f'art/tex/{nom}.webp',T,[cv2.IMWRITE_WEBP_QUALITY,88]); json.dump(J,open(O+f'data/{nom}.json','w'),separators=(',',':')); print(nom,H,os.path.getsize(O+f'art/tex/{nom}.webp')//1024,'ko',len(J))
KRAJ=dict(or_=('baca','rysica','pltnik','diviak'),tn=('riman','dama','vodnikz','sova'),bo=('duchna','kral','zoopan','kupelnik'),po=('koniar','krtko','hasic','straka'),fr=('rybar','pracka','strojnik','plavcica'),ly=('tkac','kuchar','babkar','lev')); MIEST={n+k for q in KRAJ.values() for n in q for k in ('_c1','_c2')}
planche('chodci',[n for n in im if n not in LEN_ZIMA|MIEST])
for k,q in KRAJ.items(): planche('chodci_'+k.strip('_'),[n for n in im if n not in LEN_ZIMA|MIEST or n[:-3] in q])
planche('chodci_zima',[n for n in im if n in ZIMA])
for n,f in F.items():
    i=im[f]; c=np.zeros((156,156,4),np.uint8); i=fit(i,150,150); h,w=i.shape[:2]; c[153-h:153,(156-w)//2:(156-w)//2+w]=i; cv2.imwrite(O+f'art/ch_{n}.webp',c,[cv2.IMWRITE_WEBP_QUALITY,84])

