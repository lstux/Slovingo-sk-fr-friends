import soundfile as sf,numpy as np,sys,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.signal import spectrogram
fig,ax=plt.subplots(2*len(sys.argv[1:]),1,figsize=(16,3.2*2*len(sys.argv[1:])),squeeze=False)
for i,f in enumerate(sys.argv[1:]):
    x,sr=sf.read(f+'.wav'); m=x.mean(1); w=sr; e=[20*np.log10(np.sqrt((x[k:k+w]**2).mean())+1e-6) for k in range(0,len(x)-w,w)]
    print(f,'niveau/s',np.round(e,0).astype(int).tolist()); d=np.abs(np.diff(m)); print(' clics',int((d>.35).sum()),'max saut',round(float(d.max()),2),'G/D',np.round(np.sqrt((x**2).mean(0)),3),'correl stereo',round(float(np.corrcoef(x[:,0],x[:,1])[0,1]),2))
    S=np.abs(np.fft.rfft(m[:len(m)//2*2])); fr=np.fft.rfftfreq(len(m)//2*2,1/sr); T=(S**2).sum(); print(' bandes %',{f'{a}-{b}':round(float((S[(fr>=a)&(fr<b)]**2).sum()/T*100),1) for a,b in ((20,80),(80,250),(250,800),(800,2500),(2500,6000),(6000,16000))})
    ff,tt,Z=spectrogram(m[::3],sr/3,nperseg=4096,noverlap=2048); k=ff<4500; ax[2*i,0].pcolormesh(tt,ff[k],10*np.log10(Z[k]+1e-12),vmin=-95,vmax=-35,cmap='magma'); ax[2*i,0].set_yscale('symlog',linthresh=200); ax[2*i+1,0].plot(np.arange(len(m))[::200]/sr,m[::200],lw=.4); ax[2*i+1,0].set_xlim(0,len(m)/sr)
plt.tight_layout(); plt.savefig('/tmp/g.png',dpi=70)
