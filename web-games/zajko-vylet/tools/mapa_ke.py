# Assemble les vues d'OpenStreetMap (Overpass turbo) : batiments a 0,495 m/px, rues a 0,99 m/px. Origine : 48.7206 N 21.2580 E
import cv2,numpy as np
K=1920/1527; M18=.39398*K; M17=M18*2; M16=M18*4; CX,CY=763.5,415.
B=[('1798566587048-qrucgt-e075d6db',-1,-2),('1798566630912-sc1z2v-897f7965',-1,-1),('1798566630913-0yy2dy-78bad556',-1,0),('1798566646618-73708m-957f67d0',-1,1),('1798566646619-na53bw-71d90ccc',-1,2),
('1798566669620-0qvuqn-58022d9e',0,2),('1798566669621-frb7um-e5766f27',0,1),('1798566689555-srq7rl-0280f11c',0,0),('1798566689555-s0pjry-0b37adc4',0,-1),('1798566717519-rx4yuz-148cb617',0,-2),
('1798566717519-7quzs0-810481e6',1,-2),('1798566733629-39vevb-d8f26d1a',1,-1),('1798566733630-28c19f-032b9d26',1,0),('1798566750291-utso4z-cc5d0046',1,1),('1798566750291-egyk3m-8a3f4065',1,2)]
R=[('1798566821385-vimpx0-630e2fc9',0,0),('1798566877958-c4p31j-0cbbf7f0',-480,-480),('1798566906676-qbdviv-866259a7',-480,0),('1798566942010-4oilya-524bdf82',480,0)]
X0,X1,Z0,Z1=-1040,1040,-740,740
def mosaic(views,mpp,step,out,first=None):
    s=1; W=round((X1-X0)/out); H=round((Z1-Z0)/out); M=np.full((H,W,3),255,np.uint8) if first is None else first; prev=None
    for f,dx,dy in views:
        i=cv2.imread(f'shots/{f}.jpg'); m=np.ones(i.shape[:2],np.uint8); m[:43]=0; m[:232,:38]=0; m[44:80,1160:]=0; m[742:,1285:]=0; m[768:,:68]=0; m[:, :2]=0
        # position : pas exact connu (240 px css par touche)
        ox=(dx*step[0]*mpp/K-CX*mpp-X0)/out; oy=(dy*step[1]*mpp/K-CY*mpp-Z0)/out; A=np.float32([[mpp/out,0,ox],[0,mpp/out,oy]])
        w=cv2.warpAffine(i,A,(W,H),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); q=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST)>0
        if prev is not None:
            o=q&prev; print(f[:16],dx,dy,'recouvrement',round(float(np.abs(w[o].astype(int)-M[o]).mean()),1),o.sum())
        M[q]=w[q]; prev=q if prev is None else prev|q
    return M,prev
if __name__=='__main__':
    b,_=mosaic(B,M18,(1680,720),.5); cv2.imwrite('bat.png',b)
    r0,_=mosaic([('1798567007441-f9yw6d-5f08e65e',0,0)],M16,(1,1),1.); r,p=mosaic(R,M17,(1,1),1.,first=r0.copy()); cv2.imwrite('ces.png',r); cv2.imwrite('ces16.png',r0); np.save('cov.npy',p)
    cv2.imwrite('bs.png',cv2.resize(b,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
