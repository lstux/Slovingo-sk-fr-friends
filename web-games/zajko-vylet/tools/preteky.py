"""Les courses de « Zajko na vylete » : un circuit par region, trouve sur les vraies rues.
python3 web-games/zajko-vylet/tools/preteky.py [ke ba ...] [img]  ->  data/preteky.json (seules les villes citees sont refaites)"""
import json,os,sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
O=os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))+'/'
TR=dict(
 spis=('data/svet.json','Výstup na hrad','la montée au château',[[-1240,-40],[-1010,150],[-871,1024],[24,971],[223,640],[137,125],[70,60]]),
 ke=('data/ke/svet.json','Okruh okolo Hlavnej','le tour du centre',[[92,262],[-70,283],[-250,185],[-325,-125],[-200,-125],[-20,-175],[90,-205],[30,-405],[295,-240],[505,150],[92,262]]),
 ba=('data/ba/svet.json','Okruh dvoch mostov','le circuit des deux ponts',[[-60,290],[-231,130],[-216,600],[60,650],[400,790],[731,740],[733,290],[420,250],[-60,290]]),
 **{"or":('data/or/svet.json','Okruh pod hradom','le tour sous le château',[[-128,137],[128,138],[620,-15],[1190,10],[1230,235],[1905,285],[1700,60],[1165,-430],[640,-565],[60,-190],[-140,-60],[-128,137]]),
 "tn":('data/tn/svet.json','Od Váhu až na hrad','du Váh jusqu’au château',[[-930,-600],[-775,-325],[-600,-127],[-508,-29],[-900,480],[-640,300],[-400,340],[-343,292],[-284,230],[-204,114],[-187,24],[-169,-23],[-60,-106],[64,-178],[78,-150],[30,-45],[-2,13],[112,-81],[184,-125],[211,-36],[148,32]]),
 "bo":('data/bo/svet.json','Od kruháča až na zámok','du rond-point jusqu’au château',[[858,400],[640,470],[400,545],[68,690],[95,540],[-10,350],[2,142],[-150,235],[-245,275],[-410,130],[-500,45],[-497,-60],[-515,-205],[-440,-160],[-200,-150],[-12,-186],[32,-171],[38,-134],[78,-126]]),
 "ly":('data/ly/svet.json','Okruh dvoch riek','le circuit des deux fleuves',[[-140,335],[-60,250],[10,60],[28,-114],[-60,-116],[-150,-120],[-215,-440],[-160,-480],[-60,-500],[95,-560],[130,-420],[120,-300],[130,-120],[130,160],[330,225],[490,232],[620,237],[735,242],[745,-140],[640,-150],[525,-145],[525,100],[480,300],[430,560],[200,475],[-140,335]]),
 "sm":('data/sm/svet.json','Okruh pri mori','le tour du bourg et des falaises',[[60,-40],[229,-190],[240,-332],[233,-439],[-107,-510],[-398,-495],[-618,-34],[-193,-162],[-86,-205],[60,-40]]),
 "pn":('data/pn/svet.json','Okruh okolo Trieux','le tour du Trieux',[[0,-224],[-120,-202],[-192,-226],[-312,-338],[-390,-335],[-398,-296],[-300,-182],[-192,-190],[-120,-202],[-132,-392],[-108,-620],[-42,-656],[-12,-548],[46,-356],[42,-215],[0,-224]]),
 "po":('data/po/svet.json','Od Neptúna až na Kalváriu','de Neptune jusqu’au calvaire',[[455,25],[640,360],[720,540],[620,600],[497,650],[330,740],[140,690],[-30,640],[-190,330],[-330,400],[-300,560],[-402,892],[-430,920],[-445,945],[-460,985],[-476,1022],[-502,1031],[-560,1023],[-619,1003],[-627,1018],[-575,1042],[-655,1047]])})
# coins ou la voiture ne passe pas (releves par le robot)
BLOK=dict(ke=[(-125,72,30),(105,-420,26),(-81,-575,15),(235,-318,15),(262,-265,15)])
COST=dict(hlavna=1,rychla=1,cesta=1,ulica=1.25,most=.9,polna=1.6,pesia=3.2,sluzba=5,dialnica=50); out={}
QUI=[a for a in sys.argv[1:] if a in TR]   # « preteky.py ke ba » : seulement ces villes, les autres courses restent
for k,(f,sk,fr,wp) in [(q,TR[q]) for q in QUI or TR]:
    D=json.load(open(O+f)); P=[];E=[];C=[];own=[]
    for r,R in enumerate(D['roads']):
        p=np.array(R['p'],float); 
        if len(p)<2: continue
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(s[-1]/3)+1); t=np.linspace(0,s[-1],n); q=np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]; b=len(P)
        for i in range(n):
            P.append(q[i]); own.append(r)
            if i: E.append((b+i-1,b+i)); C.append(s[-1]/(n-1)*COST.get(R['k'],2))
    P=np.array(P); own=np.array(own); bad={i for i in range(len(P)) for x,z,r in BLOK.get(k,[]) if np.hypot(P[i][0]-x,P[i][1]-z)<r}; EC=[(e,c) for e,c in zip(E,C) if not(e[0] in bad or e[1] in bad)]; E=[e for e,_ in EC]; C=[c for _,c in EC]; most=np.array([D['roads'][r]['k']=='most' for r in own]); T=cKDTree(P); ends=np.r_[True,own[1:]!=own[:-1]]|np.r_[own[1:]!=own[:-1],True]
    for i,j in T.query_pairs(4.2):
        if own[i]!=own[j] and (ends[i] or ends[j]) and not((most[i] and not ends[i]) or (most[j] and not ends[j])): E.append((i,j)); C.append(np.hypot(*(P[i]-P[j]))+.5)
    if k in ('ke','ba','tn','bo','po','or','spis'):
        import cv2; I=cv2.imread(O+os.path.dirname(f)+'/cesty.png'); M=np.maximum(I[:,:,2],I[:,:,1]) if k in ('or','spis') else I[:,:,2]   # distance signee aux rues (128 = le bord)
        mp=D['mpp']; ox,oz=D['ox']*mp,D['oy']*mp
        def surface(a,b):
            q=a+(b-a)*np.linspace(0,1,int(np.hypot(*(b-a)))+2)[:,None]
            return np.hypot(*(b-a))<14 or all(M[int((z+oz)/mp),int((x+ox)/mp)]>=120 for x,z in q)   # un terre-plein, ca se franchit
    for i in np.nonzero(ends)[0]:   # petits trous entre deux rues (places, parkings) : on les traverse, mais ca coute cher
        for j in T.query_ball_point(P[i],34):
            if own[j]!=own[i] and i not in bad and j not in bad and not(most[j] and not ends[j]):
                # aux vraies rues d'OpenStreetMap, pas de raccourci par l'herbe : tout le saut doit rester au bord d'une rue
                if k in ('ke','ba','tn','bo','po','or','spis') and not surface(P[i],P[j]): continue
                E.append((i,j)); C.append(np.hypot(*(P[i]-P[j]))*4+6)
    E=np.array(E); G=coo_matrix((C,(E[:,0],E[:,1])),shape=(len(P),)*2).tocsr(); W=[T.query(w)[1] for w in wp]; path=[]
    # les ponts : le point le plus proche peut tomber sur le quai en dessous
    for a,b in zip(W,W[1:]):
        d,pr=dijkstra(G,False,a,return_predecessors=True); 
        if not np.isfinite(d[b]): print(k,'pas de chemin',P[a],P[b]); continue
        c=[b]
        while c[-1]!=a: c.append(pr[c[-1]])
        path+=c[::-1] if not path else c[::-1][1:]
    cut=[]   # un aller-retour vers un repere : on le coupe
    for n in path:
        near=[i for i in range(max(1,len(cut)-160),len(cut)) if np.hypot(*(P[cut[i]]-P[n]))<1.5 and most[cut[i]]==most[n]]
        if near and near[0]<len(cut)-1: cut=cut[:near[0]]
        cut.append(n)
    if wp[0]==wp[-1]:
        for i in range(120):   # meme chose au depart d'une boucle
            if len(cut)>9 and np.hypot(*(P[cut[1]]-P[cut[-2]]))<1.5: cut=cut[1:-1]
            else: break
    path=cut; q=P[path]; mq=most[path]; keep=np.r_[True,np.hypot(*np.diff(q,axis=0).T)>.3]; q=q[keep]; mq=mq[keep]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.arange(0,s[-1],3.); mq=np.interp(t,s,mq.astype(float))>.5; q=np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]
    out[k]=dict(sk=sk,fr=fr,km=round(s[-1]/1000,2),p=[[round(float(x),1),round(float(z),1)]+[1]*int(b) for (x,z),b in zip(q,mq)]); print(k,out[k]['km'],'km',len(q),'demi-tours',int(sum(np.dot(q[i+4]-q[i],q[i+8]-q[i+4])<0 for i in range(len(q)-8))))
    if 'img' in sys.argv:
        import cv2; X=P[:,0];Z=P[:,1]; x0,z0=X.min(),Z.min(); K=1100/max(X.max()-x0,Z.max()-z0); im=np.full((int((Z.max()-z0)*K)+20,int((X.max()-x0)*K)+20,3),255,np.uint8)
        px=lambda p:(int((p[0]-x0)*K)+10,int((p[1]-z0)*K)+10)
        for R in D['roads']: cv2.polylines(im,[np.array([px(p) for p in R['p']])],False,dict(hlavna=(60,160,240),most=(255,0,0),pesia=(220,170,220),sluzba=(225,225,225),polna=(150,200,200)).get(R['k'],(170,170,170)),2)
        cv2.polylines(im,[np.array([px(p) for p in q])],False,(0,0,230),3)
        for i,w in enumerate(wp): cv2.putText(im,str(i),px(w),0,.8,(0,120,0),2)
        cv2.imwrite(f'/tmp/r_{k}.jpg',im)
# Bojnice : l'arrivee avant l'epingle entre les deux murs du chateau
if 'bo' in out: P=out['bo']['p']; i=max(k for k,q in enumerate(P) if abs(q[0]-37.2)<1.2 and abs(q[1]+135.2)<1.6); out['bo']['p']=P[:i+1]; out['bo']['km']=round(float(np.hypot(*np.diff(np.array([q[:2] for q in P[:i+1]]),axis=0).T).sum())/1000,2)
if QUI: out={**json.load(open(O+'data/preteky.json')),**out}
json.dump(out,open(O+'data/preteky.json','w'),separators=(',',':'),ensure_ascii=False)
