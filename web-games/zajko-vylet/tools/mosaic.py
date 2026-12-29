# Assemble les vues de la carte (OpenTopoMap) dans un repere metrique centre sur le chateau
import cv2,numpy as np,math,glob,json
D='/tmp/claude-tool-results/2a74a237-5bf5-55a1-8be1-703d7e84a08b/mcp-remote-browser-blob-'
V=[('1798558266620-461d9p-591f162b',48.9975,20.7440),('1798558218908-aiagtq-b85c9d41',48.9780,20.7620),('1798558178760-dtnmc2-dd671dad',48.9790,20.7880),
('1798558122787-jyigr2-38950289',48.9900,20.7440),('1798558122788-fyni4m-f962fe26',48.9930,20.7860),
('1798558178760-ee60vx-a9aedd7e',49.0050,20.7800),('1798558218908-8wtefu-b3980a78',49.0050,20.7450),
('1798558089219-bkst8f-9e85b50b',48.9870,20.7680),('1798557976264-bkts97-603fe0e3',48.9990,20.7680)]
LAT0,LON0=48.9996,20.7684
def merc(la,lo): 
    s=256*2**16; return (lo+180)/360*s,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*s
X0,Y0=merc(LAT0,LON0); MPP=156543.034*math.cos(math.radians(LAT0))/65536
W,H=3700,2950  # css px ; origine chateau en (2050,1000)
OX,OY=2080,900
M=np.zeros((H,W,3),np.uint8)
def build():
  for f,la,lo in V:
      i=cv2.imread(D+f+'.jpg'); i=cv2.resize(i,(1600,950),interpolation=cv2.INTER_CUBIC)
      m=np.ones(i.shape[:2],np.uint8)*255
      m[:130,:42]=0; m[130:210,:42]=0; m[:26,115:258]=0; m[:52,1385:]=0; m[-24:,1035:]=0; m[-26:,:80]=0
      x,y=merc(la,lo); ox=round(x-800-X0+OX); oy=round(y-475-Y0+OY)
      # tuiles absentes = gris #ddd uni
      g=(np.abs(i.astype(int)-221).max(2)<=2).astype(np.uint8); g=cv2.erode(g,np.ones((25,25))); g=cv2.dilate(g,np.ones((31,31))); m[g>0]=0
      for yy in [0]:
          a0,b0=max(0,-oy),max(0,-ox); a1=min(950,H-oy); b1=min(1600,W-ox)
          s=M[oy+a0:oy+a1,ox+b0:ox+b1]; mm=m[a0:a1,b0:b1]>0; s[mm]=i[a0:a1,b0:b1][mm]
  cv2.imwrite('mosaic.png',M); print(MPP, W*MPP,H*MPP,(M.sum(2)==0).mean())
  s=cv2.resize(M,None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA); cv2.imwrite('small.png',s)
if __name__=='__main__': build()
