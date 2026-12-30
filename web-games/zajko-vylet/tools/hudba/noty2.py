import sys, kusy2 as Q; from orch import *
def test(st,t,L,o,nom):
    bad=[];n=0
    for b,m,d in L:
        a,e=t(o+b),t(o+b+d); x=st.a[int((a+(e-a)*.25)*SR):int((a+(e-a)*.85)*SR)]
        if len(x)<5000: continue
        S=np.abs(np.fft.rfft(x.mean(1)*np.hanning(len(x)),1<<17)); best=max(np.arange(m-13,m+13.01,.1),key=lambda q:sum(np.log1p(200*S[int(round(440*2**((q-69)/12)*k*(1<<17)/SR))]/S.max())/k**.6 for k in range(1,6))); n+=1
        if abs(best-m)>.45: bad.append((b,m,round(float(best),1)))
    print('  ',nom,n,'notes, ecarts :',bad[:6])
for k in sys.argv[1:]:
    y,t,L=getattr(Q,k)()
    if isinstance(L,dict): L=[('mel',L['A'],L['S'][1],L['P']),('vln',L['A'],L['S'][2],L['P'])]
    for n,M,o,P in L: test(P[n],t,M,o,k+' '+n)
