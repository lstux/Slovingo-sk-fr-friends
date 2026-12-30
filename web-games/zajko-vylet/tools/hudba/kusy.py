from orch import *
SMAP = V + 'Strings/'
VLN = Inst(SMAP + 'Solo Violin/Arco Vib/*.wav', shift=0, att=.02, rel=.11); VL2 = Inst(SMAP + 'Solo Violin/Arco Vib/*.wav', shift=0, att=.03, rel=.11)
CB = Inst(SMAP + 'Solo Contrabass/Pizz/*.wav', rel=.12, keep=r'_(A#0|C1|E[012]|F#[01]|G0|A1|C#2|G#0)_'); CBA = Inst(SMAP + 'Solo Contrabass/SusVib/*.wav', att=.08, rel=.4)
VS = Inst(SMAP + 'Violin Section/susVib/*.wav', att=.35, rel=.7); VSS = Inst(SMAP + 'Violin Section/Spic/*.wav', rel=.1); VE = Inst(SMAP + 'Viola Section/spic/*.wav', rel=.1); VPZ = Inst(SMAP + 'Violin Section/Pizz/*.wav', rel=.15); VES = Inst(SMAP + 'Viola Section/susvib/*.wav', att=.3, rel=.6); CE = Inst(SMAP + 'Cello Section/susvib/*.wav', att=.16, rel=.45)
CL = Inst(V + 'Woodwinds/Clarinet/susLong/*.wav', att=.012, rel=.09); FL = Inst(V + 'Woodwinds/Flute/susvib/*.wav', att=.04, rel=.16)
PF = Inst(C + 'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav', shift=0, rel=.5); GL = Inst(C + '*/*/Glockenspiel/glock_soft*.wav', shift=12, rel=.4); HA = Inst(C + '*/*/Folk Harp/*.wav', rel=.6)
KIT = Kit(ram='Frame Drum/HDrumL_Hand*', ramt='Frame Drum/HDrumL_HitMuted_v2*', ramm='Frame Drum/HDrumS_HitMuted_v2*', shd='Shaker, Small/Mid_ShakerDouble_Down*', shu='Shaker, Small/Mid_ShakerDouble_Up*', cresc='Suspended Cymbal 1/susCymb1_cresc_2s*', tamb='Tambourine 1/Tamb1_Hit_v1*', sane='Sleigh Bells/Sleighbells_Hit*')
CH = dict(Am=(57, 60, 64), E=(56, 59, 64), Dm=(57, 62, 65), C=(55, 60, 64), G=(55, 59, 62), F=(57, 60, 65)); RO = dict(Am=45, E=40, Dm=38, C=36, G=43, F=41)
def seq(s):
    L, t = [], 0.
    for x in s.split():
        if x == '|': continue
        n, d = x.split(':'); d = float(d)
        if n != 'r': L.append((t, int(n), d))
        t += d
    return L
j = lambda s=.006: float(np.clip(rng.normal(0, s), -2 * s, 2 * s))
GAMA = [9, 11, 0, 2, 4, 5, 7]   # la gamme du morceau en cours (pour les petites notes)
def krok(n, up, ch):
    """La note voisine dans la gamme de la mineur ; sol diese sur l'accord de mi."""
    q = n + (1 if up else -1)
    while q % 12 not in ([9, 11, 0, 2, 4, 5, 8] if ch == 'E' else GAMA): q += 1 if up else -1
    return q
def tercia(n, ch):
    q = n - 3
    while q % 12 not in [x % 12 for x in CH[ch]]: q -= 1
    return q if n - q < 9 else n - 5 if (n - 5) % 12 in [x % 12 for x in CH[ch]] else q

class Cas:
    """Le temps musical : tempo par temps, avec ralentis."""
    def __init__(s, t0=.35): s.T = [t0]
    def add(s, beats, a, b=None, rub=None):
        k = len(s.T) - 1
        for i in range(beats): u = a + ((b or a) - a) * (i / max(1, beats - 1)); s.T.append(s.T[-1] + 60 / u * (rub[i] if rub else 1))
        return k
    def __call__(s, b): i = min(int(b), len(s.T) - 2); return s.T[i] + (b - i) * (s.T[i + 1] - s.T[i])
def melodia(I, P, L, t, v=.8, leg=1., oz=0, g=1., pr=None, sk=0, orn=.4, chs=None, ob=0, rap=.32, tak=2):
    """Une phrase a l'archet ou au souffle : liee, avec petites notes, nuances et respiration."""
    N = len(L)
    for i, (b, n, d) in enumerate(L):
        a, e = t(ob + b) + j(.005), t(ob + b + d); D = (e - a); n += sk; bar = b % 2; arc = .82 + .18 * np.sin(np.pi * min(1, (i + .5) / N)); V_ = v * arc * (1.06 if bar == 0 else .94 if b % 1 == 0 else .84) + j(.02); ch = chs[min(len(chs) - 1, int(b // tak))] if chs else 'Am'
        lie = i > 0 and abs(L[i - 1][0] + L[i - 1][2] - b) < .01
        if oz and (bar == 0 or d >= 1) and d >= .5 and rng.random() < oz: q = krok(n, True, ch); P.put(a - .052, I.note(q, .045, V_ * .75, off=.09), g * .8)
        if orn and d >= 1 and D > .55 and rng.random() < orn: 
            k = .075; P.put(a, I.note(n, D * .42, V_, off=.05 if lie else 0), g); x = a + D * .45
            for m in (krok(n, True, ch), n, krok(n, False, ch)): P.put(x, I.note(m, k, V_ * .85, off=.09), g * .9); x += k
            P.put(x, I.note(n, max(.08, e - x), V_, off=.07), g); continue
        if D < rap: P.put(a, I.note(n, D * .82, min(1, V_ * 1.05), off=.075), g)
        else: P.put(a, I.note(n, D * leg, V_, off=.05 if lie else 0), g)

def csardas():
    A, Ac = seq('69:.5 72:.5 76:.5 76:.5 | 77:.5 76:.5 74:.5 72:.5 | 71:.5 74:.5 76:.5 68:.5 | 69:1 69:1 | 74:.5 77:.5 81:.5 81:.5 | 76:.5 72:.5 69:.5 72:.5 | 71:.5 72:.5 74:.5 71:.5 | 69:1 r:1'), 'Am Am E Am Dm Am E Am'.split()
    B, Bc = seq('79:.5 79:.5 76:.5 72:.5 | 74:.5 74:.5 71:.5 67:.5 | 72:.5 76:.5 79:.5 76:.5 | 79:1.5 77:.5 | 77:.5 76:.5 74:.5 77:.5 | 76:.5 74:.5 72:.5 76:.5 | 74:.5 72:.5 71:.5 68:.5 | 69:2'), 'C G C C Dm Am E Am'.split()
    kA = seq('76:1 72:1 | 69:2 | 68:1 71:1 | 72:2 | 74:1 77:1 | 76:2 | 74:1 71:1 | 69:1.5 r:.5'); kB = seq('67:1 72:1 | 71:2 | 72:1 76:1 | 76:2 | 74:1 77:1 | 72:2 | 71:1 68:1 | 69:2')
    t = Cas(); rub = [1.25, .95, .9, 1, .95, .85, .9, 1.05, 1.1, .95, 1, 1.35, 1.15, .95, .95, 1, .9, .9, 1.05, 1.1, 1.15, 1.3, 1.6, 1.9]
    # le lent : une version large de la melodie, un temps par croche
    L = [(b * 2, n, d * 2) for b, n, d in A if b < 8] + [(16, 74, 1), (17, 77, 1), (18, 81, 1.5), (19.5, 79, .5), (20, 77, .5), (20.5, 76, .5), (21, 74, 1), (22, 76, 2)]; Lc = 'Am Am Am Am E E Am Am Dm Dm E E'.split(); i0 = t.add(24, 76, None, rub)
    R = []; 
    for a, b in ((112, 118), (126, 134), (146, 158)): R.append(t.add(64, a, b))
    ko = t.add(32, 164, 180); fin = t.add(8, 176, 150); sec = t.T[-1] + 3.2
    P = {k: Stopa(sec) for k in 'vln vl2 cb ve cl pad kit cba'.split()}; cim, aco = [], []
    # --- le lent
    melodia(VLN, P['vln'], L, t, .8, 1.04, .35, orn=.5, rap=.1, chs=[Lc[k] for k in range(12)])
    for k, c in enumerate(Lc):
        a, e = t(k * 2), t(k * 2 + 2); P['cba'].put(a, CBA.note(RO[c], e - a, .5)); 
        for n in CH[c]: P['pad'].put(a, VES.note(n, e - a, .45), .8)
        if k % 2 == 0 or c == 'E':
            q = [RO[c] + 12] + [n + 12 for n in CH[c]] + [CH[c][0] + 24]; x = a + .02
            for n in q: cim.append((x, 1.6, n, .42 + j(.05))); x += .055
            x = a + .5
            while x < min(e, a + 1.9): cim.append((x, .3, q[1 + int((x * 97) % 3)], .2 + .16 * (x - a))); x += .068
    x = t(22.55); G = [64, 68, 71, 74, 76, 80, 83, 86, 88]   # la gamme qui lance la danse
    for i, n in enumerate(G): cim.append((x + i * .085, .5, n, .45 + i * .045))
    # --- la danse
    def rytmus(o, ch, lv, n=2, cimb=0, akor=0, bub=0):
        for k, c in enumerate(ch):
            r = RO[c]; b = o + k * 2; f = r + 7 if r < 41 else r - 5
            for h, m in ((0, r), (1, f if k % 4 != 3 else r)): P['cb'].put(t(b + h) + j(.004), CB.note(m, .34, .78 if h == 0 else .66), lv)
            for h in (.5, 1.5):
                x = t(b + h) + .006 + j(.004)
                for m in CH[c]: P['ve'].put(x + j(.003), VE.note(m, .13, .62 if h > 1 else .55), lv * .8)
            if cimb == 1:
                for h in (.5, 1.5): cim.extend((t(b + h) + i * .012, .25, m + 12, .4 + j(.04)) for i, m in enumerate(CH[c]))
            if cimb == 2:
                q = [CH[c][0], CH[c][1], CH[c][2], CH[c][0] + 12, CH[c][1] + 12, CH[c][0] + 12, CH[c][2], CH[c][1]]
                for i, m in enumerate(q): cim.append((t(b + i * .25) + j(.003), .35, m + 12, (.62 if i % 4 == 0 else .42) + j(.04)))
            if akor:
                for m in CH[c]: aco.append((t(b) + .01, (t(b + 2) - t(b)) * .93, m + (12 if akor > 1 else 0), .42))
            if bub:
                P['kit'].put(t(b), KIT.hit('ramt', .55 * bub)); P['kit'].put(t(b + 1), KIT.hit('ramm', .4 * bub))
                if bub > .8: [P['kit'].put(t(b + h), KIT.hit('tamb', .16)) for h in (.5, 1.5)]
    def beh(o, c, up=True):
        q = sorted({m + 12 * k for m in CH[c] for k in (0, 1, 2)}); q = q[2:8] if up else q[2:8][::-1]
        for i, m in enumerate(q): cim.append((t(o + i / 6), .4, m + 12, .5 + .04 * i))
    def var(L, ch):
        """La reprise brodee : chaque croche se divise vers la note suivante."""
        o = []
        for i, (b, n, d) in enumerate(L):
            m = L[(i + 1) % len(L)][1]
            if d == .5 and (int(b * 2) % 4 != 3): o += [(b, n, .25), (b + .25, krok(n, m > n or (m == n and i % 2 == 0), ch[int(b // 2)]), .25)]
            else: o.append((b, n, d))
        return o
    ter = lambda L, ch: [(b, tercia(n, ch[int(b // 2)]), d) for b, n, d in L]
    for r, o in enumerate(R):
        for p, (M, c, K) in enumerate(((A, Ac, kA), (A, Ac, kA), (B, Bc, kB), (B, Bc, kB))):
            q = o + p * 16; rytmus(q, c, .85 + .07 * r, cimb=(0, 1, 1, 2)[p] if r == 0 else (1, 2, 1, 2)[p] if r == 1 else 2, akor=(0 if r == 0 and p < 2 else 1), bub=(0, .7, .85)[r])
            if r == 0:
                melodia(VLN, P['vln'], M, t, .82, 1., .4, chs=c, ob=q)
                if p % 2: melodia(VL2, P['vl2'], ter(M, c), t, .62, 1., .1, chs=c, ob=q, orn=0)
            elif r == 1:
                if p < 2: melodia(CL, P['cl'], M, t, .8, .97, .5, chs=c, ob=q, orn=.6, rap=.2); melodia(VL2, P['vl2'], K, t, .55, 1.02, 0, chs=c, ob=q, orn=0)
                else: aco.extend((t(q + b), (t(q + b + d) - t(q + b)) * .9, n, .8) for b, n, d in M); aco.extend((t(q + b), (t(q + b + d) - t(q + b)) * .9, tercia(n, c[int(b // 2)]), .6) for b, n, d in M)
                if p == 2: melodia(CL, P['cl'], K, t, .6, 1.02, 0, chs=c, ob=q, orn=.3)
                if p == 3: melodia(VLN, P['vln'], M, t, .8, 1., .5, chs=c, ob=q); melodia(CL, P['cl'], K, t, .62, 1.02, 0, chs=c, ob=q, orn=.2)
            else:
                melodia(VLN, P['vln'], var(M, c) if p % 2 else M, t, .88, 1., .3, chs=c, ob=q); melodia(VL2, P['vl2'], ter(M, c), t, .66, 1., 0, chs=c, ob=q, orn=0)
                melodia(CL, P['cl'], M if p % 2 == 0 else K, t, .62, .97, 0, chs=c, ob=q, sk=0, orn=0)
            if p in (1, 3): beh(q + 15, c[7])
    # --- la fin, de plus en plus vite
    for p in (0, 1):
        q = ko + p * 16; rytmus(q, Ac, 1.05, cimb=2, akor=1, bub=1); melodia(VLN, P['vln'], var(A, Ac) if p else A, t, .92, 1., .2, chs=Ac, ob=q); melodia(VL2, P['vl2'], ter(A, Ac), t, .7, 1., 0, chs=Ac, ob=q, orn=0); melodia(CL, P['cl'], [(b, n, d) for b, n, d in A], t, .7, .95, 0, chs=Ac, ob=q, orn=0)
        aco.extend((t(q + b), (t(q + b + d) - t(q + b)) * .85, n, .66) for b, n, d in A)
    F = [(0, 'Dm', .5), (1, 'Am', .5), (2, 'E', .5), (3, 'E', .5), (4, 'Am', .4), (5, 'E', .4), (6, 'Am', 1.2)]; top = [77, 76, 74, 71, 69, 68, 69]
    for (b, c, d), m in zip(F, top):
        a = t(fin + b); D = t(fin + b + 1) - a if b < 6 else 1.1; D *= .8 if b < 6 else 1
        P['cb'].put(a, CB.note(RO[c], .5, .95)); P['cba'].put(a, CBA.note(RO[c], D, .8), .7); [P['ve'].put(a, VE.note(n, .2, .9)) for n in CH[c]]; P['vln'].put(a, VLN.note(m + (12 if b == 6 else 0), D, .95, off=.05)); P['vl2'].put(a, VL2.note(tercia(m, c), D, .8, off=.05)); P['cl'].put(a, CL.note(m, D, .8)); P['kit'].put(a, KIT.hit('ramt', .7))
        aco.extend((a, D, n, .75) for n in CH[c]); cim.extend((a + i * .01, .8, n + 12, .8) for i, n in enumerate(CH[c]))
        if b == 6: [P['pad'].put(a, VES.note(n, 1.1, .7)) for n in CH[c]]
    p = lambda n: P[n].a
    return mix(dict(vln=(p('vln'), -17, -.12, .30, (180, None)), vl2=(p('vl2'), -24, .34, .34, (180, 9000)), cl=(p('cl'), -23, .28, .30, (140, None)), aco=(gm(aco, 21, sec), -26.5, -.42, .26, (140, 7000)), cim=(gm(cim, 15, sec), -23.5, .5, .36, (110, 9000)), ve=(p('ve'), -26, -.5, .30, (130, None)), cb=(p('cb'), -20.5, .05, .10, (36, 5000)), cba=(p('cba'), -26, .05, .2, (36, 4000)), pad=(p('pad'), -28, -.3, .4, (130, None)), kit=(p('kit'), -30, .1, .25, (60, None))), sala(1.35) * .5, sec, 'cardas.wav'), t, dict(A=A, R=R, P=P)

def noc():
    A = seq('76:2 74:1 72:1 | 69:3 72:1 | 79:2 76:1 74:1 | 74:3 71:1 | 72:1 74:1 76:2 | 77:1 76:1 72:2 | 74:2 71:1 74:1 | 72:4'); Ac = 'C F C G C F G C'.split()
    B = seq('81:3 79:1 | 79:2 74:2 | 76:1 77:1 76:1 72:1 | 76:2 79:2 | 81:3 84:1 | 83:2 79:2 | 84:1 83:1 79:1 76:1 | 79:4'); Bc = 'F G C C F G C G'.split()
    kA = seq('64:2 62:2 | 60:2 57:2 | 64:2 67:2 | 62:2 59:2 | 60:2 64:2 | 65:2 60:2 | 59:2 62:2 | 64:4'); kB = seq('60:2 57:2 | 59:2 62:2 | 64:2 62:2 | 60:2 64:2 | 65:2 60:2 | 62:2 65:2 | 64:2 60:2 | 59:2 62:2')
    ARP = dict(Am=(45, 52, 57, 59, 60, 64), F=(41, 48, 53, 57, 60, 64), C=(36, 48, 55, 62, 64, 67), G=(43, 50, 55, 59, 60, 62), E=(40, 47, 52, 56, 59, 62), Dm=(38, 45, 53, 57, 60, 65)); PAD = dict(Am=(60, 64, 69), F=(60, 65, 69), C=(60, 64, 67), G=(59, 62, 67), E=(59, 64, 68))
    t = Cas(.3); S = [t.add(16, 116, 118)]
    for k in range(6): S.append(t.add(32, 118, 118 if k < 5 else 110))
    o9 = t.add(12, 106, 84); sec = t.T[-1] + 4.5
    P = {k: Stopa(sec) for k in 'pf mel vln vs ce cb fl gl ha kit piz'.split()}; X = lambda b: t(b)
    def klavir(o, ch, v, vzor=0):
        for k, c in enumerate(ch):
            a = ARP[c]; b = o + k * 4; q = [(0, 0), (.5, 1), (1, 2), (1.5, 4), (2, 5), (2.5, 4), (3, 3), (3.5, 2)] if vzor == 0 else [(0, 0), (.5, 2), (1, 4), (1.5, 5), (2, 1), (2.5, 4), (3, 5), (3.5, 4)]
            for h, i in q: x = X(b + h) + j(.007) + (.004 if h % 1 else 0); P['pf'].put(x, PF.note(a[i], X(b + 4) - x + .12, v * (1.12 if h == 0 else .82 + .1 * np.sin(np.pi * h / 4)) + j(.02)))
    def pad(o, ch, v, hi=0, ce=1):
        for k, c in enumerate(ch):
            a, e = X(o + k * 4), X(o + k * 4 + 4); u = v * (.85 + .15 * np.sin(np.pi * (k + .5) / 8))
            for n in PAD[c]: P['vs'].put(a - .12, VS.note(n + hi, e - a + .1, u))
            if ce: P['ce'].put(a - .06, CE.note(RO[c] + (12 if RO[c] < 41 else 0), e - a, u * .9), .8)
    def spodok(o, ch, v, bub=1):
        for k, c in enumerate(ch):
            b = o + k * 4; r = RO[c]
            for h, n, w in ((0, r, 1), (1.5, r + 7 if r < 41 else r - 5, .6), (2, r, .8), (3.5, r + 12 if r < 40 else r, .5)): P['cb'].put(X(b + h) + j(.005), CB.note(n, .75 if h in (0, 2) else .3, v * w))
            if bub:
                P['kit'].put(X(b), KIT.hit('ram', .5 * bub)); P['kit'].put(X(b + 2.5), KIT.hit('ram', .3 * bub)); [P['kit'].put(X(b + h) + j(.004), KIT.hit('ramm', .22 * bub)) for h in (1, 3)]
                for i in range(8): P['kit'].put(X(b + i / 2) + .012 * (i % 2) + j(.004), KIT.hit('shu' if i % 2 else 'shd', (.10 if i % 2 else .16) * bub, .3))
    def pizz(o, ch, v):
        for k, c in enumerate(ch):
            for h in (1, 2, 3, 3.5):
                for n in PAD[c][:2] if h != 3.5 else PAD[c][2:]: P['piz'].put(X(o + k * 4 + h) + j(.005), VPZ.note(n, .3, v * (1 if h in (1, 3) else .7)))
    def zvon(o, L, okt=12):
        for b, n, d in L:
            if d >= 2 or b % 4 == 0: P['gl'].put(X(o + b) + .01, GL.note(n + okt, 1.4, .5))
    def pfm(o, L, v, ok=0):
        for b, n, d in L:
            a = X(o + b) + j(.006); D = X(o + b + d) - a; P['mel'].put(a, PF.note(n, D + .1, v * (1.05 if b % 4 == 0 else .92) + j(.02)))
            if ok: P['mel'].put(a + .008, PF.note(n + 12, D, v * .55))
    spv = dict(leg=1.05, oz=.0, orn=.0, rap=.1)
    klavir(S[0], ['C', 'F', 'C', 'G'], .46); pizz(S[0] + 8, ['C', 'G'], .5)
    pad(S[0] + 8, ['C', 'G'], .26, ce=0)
    klavir(S[1], Ac, .42); pfm(S[1], A, .66); pizz(S[1], Ac, .55); spodok(S[1], Ac, .6, .7); zvon(S[1], A)
    klavir(S[2], Ac, .44, 1); melodia(VLN, P['vln'], A, t, .72, ob=S[2], **spv); pad(S[2], Ac, .4); spodok(S[2], Ac, .75, 1); pizz(S[2], Ac, .6)
    P['kit'].put(X(S[3]) - 2.05, KIT.hit('cresc', .22, 4)); klavir(S[3], Bc, .5); melodia(VLN, P['vln'], B, t, .8, ob=S[3], **spv); pad(S[3], Bc, .55); spodok(S[3], Bc, .8, 1); melodia(CE, P['ce'], kB, t, .6, ob=S[3], **spv)
    klavir(S[4], Ac, .42, 1); melodia(FL, P['fl'], A, t, .75, ob=S[4], **spv); melodia(CE, P['ce'], kA, t, .62, ob=S[4], **spv); spodok(S[4], Ac, .68, .8); pizz(S[4], Ac, .6); zvon(S[4], A, 0)
    for k, c in enumerate(Ac):
        for h in (1, 2.5): P['gl'].put(X(S[4] + k * 4 + h), GL.note(PAD[c][int(h) % 3] + 24, 1.2, .45))
    P['kit'].put(X(S[5]) - 2.05, KIT.hit('cresc', .3, 4)); klavir(S[5], Bc, .56); melodia(VLN, P['vln'], B, t, .9, ob=S[5], **spv); melodia(FL, P['fl'], B, t, .6, ob=S[5], sk=0, **spv); pad(S[5], Bc, .7); melodia(VS, P['vs'], [(b, n - 12, d) for b, n, d in B], t, .7, ob=S[5], **spv); melodia(CE, P['ce'], kB, t, .75, ob=S[5], **spv); spodok(S[5], Bc, .85, 1.15); pfm(S[5], B, .5, 1)
    klavir(S[6], Ac, .38); pfm(S[6], A, .44); melodia(VLN, P['vln'], [(b, n - 12, d) for b, n, d in seq('r:16 88:4 | 84:4 | 83:4 | 84:4')], t, .45, ob=S[6], **spv); pad(S[6], Ac, .3); spodok(S[6], Ac, .6, .6); pizz(S[6], Ac, .5); zvon(S[6], A)
    klavir(o9, ['F', 'G'], .34); pad(o9, ['F', 'G', 'C'], .28)
    for i, n in enumerate((48, 55, 60, 64, 67, 72, 74, 76)): P['pf'].put(X(o9 + 8) + i * .11, PF.note(n, 3.6, .36 - .012 * i))
    for b, n in ((0, 81), (2, 84), (4, 83), (6, 79), (9.6, 88)): P['gl'].put(X(o9 + b), GL.note(n, 2, .4))
    p = lambda n: P[n].a
    y = mix(dict(pf=(p('pf'), -22.5, -.1, .22, (38, None)), mel=(p('mel'), -18, .06, .25, (120, None)), vln=(p('vln'), -18.5, -.2, .42, (180, 9500)), vs=(p('vs'), -25, -.35, .45, (150, 8000)), ce=(p('ce'), -23, .32, .38, (60, 7000)), cb=(p('cb'), -20.5, .04, .10, (36, 4500)), fl=(p('fl'), -21, .22, .42, (200, 9500)), piz=(p('piz'), -25.5, .3, .34, (150, None)), gl=(p('gl'), -30, .4, .5, (400, None)), kit=(p('kit'), -29, 0, .22, (50, None))), sala(2.3, seed=5) * .55, sec, 'noc.wav', -18.); return y, t, dict(A=A, S=S, P=P)
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:]: globals()[k]()
