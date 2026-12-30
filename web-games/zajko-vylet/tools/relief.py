import cv2,numpy as np,math
from skimage.measure import label,regionprops
from scipy.sparse import coo_matrix,vstack,csr_matrix
from scipy.sparse.linalg import spsolve,cg
from mosaic import merc,X0,Y0,OX,OY,W,H,MPP
VC=dict(A=(48.9990,20.7680),B=(48.9870,20.7680),D=(48.9900,20.7440),E=(48.9930,20.7860),F=(49.0050,20.7800),G=(49.0050,20.7450),H=(48.9780,20.7620),I=(48.9790,20.7880),J=(48.9975,20.7440))
def P(v,jx,jy):
    x,y=merc(*VC[v]); return x-800-X0+OX+jx/.890625, y-475-Y0+OY+jy/.890625
S=dict(A=[(584,109,500),(524,199,490),(839,70,490),(852,232,520),(1208,293,500),(626,690,500),(758,585,550),(724,606,540),(890,615,580),(951,683,550),(1113,568,520),(313,717,440),(531,737,470),(706,780,510),(398,828,450)],
B=[(397,70,450),(496,165,460),(231,290,430),(133,638,420),(272,841,450),(651,558,480),(707,671,500),(819,583,550),(747,751,540),(921,685,600),(1072,519,560),(1130,700,550),(1177,740,540),(1148,278,510),(1216,278,500),(1257,449,490),(1384,243,480),(1422,425,470),(704,20,510),(870,22,570)],
D=[(124,62,460),(301,66,440),(465,172,430),(701,110,430),(689,381,420),(907,428,430),(434,437,420),(80,345,430),(1310,148,440),(1394,259,450),(1228,480,430),(17,655,490),(185,657,480),(473,651,440),(626,734,450),(1130,828,420)],
E=[(820,174,500),(701,131,520),(912,259,480),(1098,331,470),(1263,185,460),(1404,433,450),(1219,657,440),(1123,823,430),(366,188,520),(205,303,550),(143,235,580),(401,654,510),(470,657,500),(636,623,480),(675,805,470),(510,829,490),(123,403,570)],
F=[(526,195,460),(927,351,470),(1094,491,490),(928,641,510),(709,673,500),(342,449,490),(86,488,500),(355,612,520)],
G=[(629,126,450),(584,397,460),(665,412,450),(402,438,480),(150,470,520),(349,611,510),(406,666,500),(692,803,470),(16,656,480),(1184,352,440),(1370,379,450),(1416,158,450)],
H=[(381,69,420),(521,271,450),(838,333,450),(795,382,420),(518,438,490),(532,563,500),(498,618,510),(414,647,500),(327,478,480),(236,437,450),(48,424,440),(54,488,450),(79,662,470),(778,787,450),(861,605,420),(1159,517,440),(1025,720,430),(1229,731,470),(1171,115,600),(998,182,540),(956,101,500),(1067,15,550)],
I=[(713,96,450),(846,12,440),(1232,69,450),(301,193,550),(347,233,540),(92,179,600),(351,418,510),(376,457,500),(80,581,440),(356,690,420),(439,676,450),(587,675,440),(785,549,430),(948,631,420),(1221,624,450),(1226,457,460),(1053,460,440),(149,795,470),(243,12,560)],
J=[(58,181,480),(391,136,510),(448,190,500),(735,329,470),(83,347,470),(723,404,450),(301,540,440),(124,535,460),(465,646,430),(701,583,430),(1310,622,440),(1394,733,450),(81,819,430)])
PEAK=[P('B',898,605)+(609,),P('E',715,68)+(556,),P('G',168,498)+(522,),P('G',74,393)+(522,),P('H',1100,810)+(505,)]
ST=12; gh,gw=H//ST+1,W//ST+1
def grid(n):
    global ST,gh,gw
    ST=n; gh,gw=H//n+1,W//n+1
def solve(pts):
    """plaque mince + rappel aux points (x,y,h,poids)"""
    n=gh*gw; idx=np.arange(n).reshape(gh,gw); rows=[]
    def op(ix,co,w):
        m=ix[0].size; r=np.repeat(np.arange(m)[None],len(ix),0).ravel(); c=np.concatenate([i.ravel() for i in ix]); v=np.repeat(np.array(co)*w,m)
        return coo_matrix((v,(r,c)),shape=(m,n))
    A=[op([idx[:,:-2],idx[:,1:-1],idx[:,2:]],[1,-2,1],1.),op([idx[:-2],idx[1:-1],idx[2:]],[1,-2,1],1.),
       op([idx[1:,1:],idx[1:,:-1],idx[:-1,1:],idx[:-1,:-1]],[1,-1,-1,1],1.4),
       op([idx[:,1:],idx[:,:-1]],[1,-1],.05),op([idx[1:],idx[:-1]],[1,-1],.05)]
    q=np.array(pts); u=(q[:,0]/ST).clip(0,gw-1.001); v=(q[:,1]/ST).clip(0,gh-1.001); i=u.astype(int); j=v.astype(int); a=u-i; b=v-j
    m=len(q); r=np.tile(np.arange(m),4); c=np.concatenate([idx[j,i],idx[j,i+1],idx[j+1,i],idx[j+1,i+1]]); w=q[:,3]
    B=coo_matrix((np.concatenate([(1-a)*(1-b)*w,a*(1-b)*w,(1-a)*b*w,a*b*w]),(r,c)),shape=(m,n))
    K=vstack(A).tocsr(); K=(K.T@K+B.T@B).tocsc(); return spsolve(K,B.T@(q[:,2]*w)).reshape(gh,gw)
def hr(cx,cy):
    """pixel du plan du chateau (hrad17.png) -> pixel mosaique"""
    x,y=merc(48.9995,20.7675); jx=540+cx/3; jy=180+cy/3
    return (x-X0)+(jx/.890625-800)/2+OX,(y-Y0)+(jy/.890625-475)/2+OY
UP=[(665,115),(735,90),(785,100),(800,150),(860,215),(870,260),(830,300),(865,380),(860,480),(790,520),(740,540),(650,510),(640,400),(660,300),(655,240),(690,190)]
MID=[(590,310),(530,460),(620,720),(710,800),(800,785),(830,700),(825,600),(740,540),(650,510),(640,400),(655,310)]
LOW=[(465,500),(525,485),(610,720),(710,810),(690,880),(590,990),(480,1130),(350,1310),(180,1400),(125,1365),(165,1240),(160,1150),(90,1085),(190,920),(330,845),(410,700)]
def castle_pts():
    o=[]; M=np.zeros((1500,1080),np.uint8)
    for k,p in ((1,LOW),(2,MID),(3,UP)): cv2.fillPoly(M,[np.array(p)],k)
    e=cv2.erode((M==3).astype(np.uint8),np.ones((41,41)))
    for y in range(80,1420,26):
        for x in range(80,880,26):
            k=M[y,x]
            if not k: continue
            if k==3:
                if not e[y,x]: continue
                h=629
            elif k==2: h=598-(y-310)*.012
            else: h=589-(y-500)*.036-(max(0,350-x))*.012
            o.append(hr(x,y)+(h,2. if k==3 else .8))
    return o
EST=[(3700,1320,450),(3660,1380,450),(3610,1430,450),(3650,1470,450),(3600,1540,450),(3540,1680,450),(3500,1820,450),(3695,1500,457),(3690,1650,462),(3690,1800,464),(3690,1950,465)]
def main():
    sk=np.load('sk.npy'); L=label(sk,connectivity=2); R={r.label:r.coords[:, ::-1] for r in regionprops(L) if len(r.coords)>=12 and not (r.coords[:,1].mean()>3500 and 1200<r.coords[:,0].mean()<1960)}
    comp={}; 
    from scipy.spatial import cKDTree
    allp=np.concatenate(list(R.values())); lab=np.concatenate([[k]*len(c) for k,c in R.items()]); T=cKDTree(allp)
    miss=0; seeds=[]
    for v,l in S.items():
        for jx,jy,h in l:
            p=P(v,jx,jy); seeds.append(p+(h,)); near=set(lab[T.query_ball_point(p,20)])
            if not near: miss+=1
            for k in near: comp.setdefault(k,[]).append(h)
    print('comps',len(R),'seeded',len(comp),'miss',miss,'conflits',[(k,v) for k,v in comp.items() if len(set(v))>1])
    H0={k:max(set(v),key=v.count) for k,v in comp.items() if len(set(v))==1}
    fixed=set(H0)
    def pts():
        o=[(x,y,h,3.) for x,y,h in PEAK]+[(x,y,h,2.) for x,y,h in EST]+[(x,y,h,1.) for x,y,h in seeds]
        for k,h in H0.items(): o+= [(x,y,h,1.) for x,y in R[k][::3]]
        return o
    from scipy.ndimage import map_coordinates
    for it in range(14):
        Z=solve(pts()); known=np.concatenate([R[k] for k in H0]); KT=cKDTree(known); n0=dict(H0); lim=18+it*9
        for k,c in R.items():
            if k in fixed: continue
            z=map_coordinates(Z,[c[:,1]/ST,c[:,0]/ST],order=1); m=np.median(z); h=round(m/10)*10; d=KT.query(c[::4])[0].min()
            if abs(m-h)<(3. if it<10 else 4.2) and d<lim and z.max()-z.min()<9: H0[k]=h
            elif k in H0: del H0[k]
        print(it,len(H0),sum(len(R[k]) for k in H0)/len(allp),'chg',sum(1 for k in H0 if n0.get(k)!=H0[k]))
    # tri robuste : on retire ce qui contredit ses voisins
    C=np.array(castle_pts())
    q=np.array([(x,y,h,w*.35) for x,y,h,w in pts()]+[tuple(c) for c in C])
    for r in range(4):
        Z=solve(q); z=map_coordinates(Z,[q[:,1]/ST,q[:,0]/ST],order=1); e=abs(z-q[:,2]); lim=[14,9,6,5][r]; k=(e<lim)|(q[:,3]>1); print('rejet',(~k).sum(),len(q)); q=q[k]
    grid(6); 
    for l in q: pass
    Z=solve(q); np.save('Z.npy',Z.astype(np.float32))
    gy,gx=np.gradient(Z,ST*MPP); s=(np.clip(.6-gx*1.6-gy*1.6,0,1)*255).astype(np.uint8); s=cv2.applyColorMap(s,cv2.COLORMAP_BONE)
    s=cv2.resize(s,None,fx=2.4,fy=2.4)
    for lv in range(400,640,10):
        cs,_=cv2.findContours((cv2.resize(Z.astype(np.float32),(s.shape[1],s.shape[0]))>lv).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(s,cs,-1,(0,90,255) if lv%50==0 else (0,170,120),1)
    cv2.imwrite('relief.png',s); print(Z.min(),Z.max())
if __name__=='__main__': main()
