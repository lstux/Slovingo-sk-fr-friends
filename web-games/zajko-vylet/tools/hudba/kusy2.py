import kusy as K; from kusy import *
CH.update(Bm=(54, 59, 62), D=(57, 62, 66), Em=(55, 59, 64), C7=(55, 58, 64), Bb=(58, 62, 65), F7=(57, 60, 63), Fm=(56, 60, 65), Db=(56, 61, 65), Ab=(56, 60, 63), Eb=(55, 58, 63), G7=(53, 59, 62), Dm9=(53, 60, 64), Cj=(52, 59, 62), Am7=(55, 60, 64))
RO.update(Bm=47, D=38, Em=40, C7=36, Bb=46, F7=41, Fm=41, Db=37, Ab=44, Eb=39, G7=43, Dm9=38, Cj=36, Am7=45)
TPT = Inst(V + 'Brass/Trumpet/susvib/*.wav', att=.01, rel=.1); TPS = Inst(V + 'Brass/Trumpet/stac/*.wav', rel=.1); TUB = Inst(V + 'Brass/Tuba/stac/*.wav', rel=.1); HOR = Inst(V + 'Brass/F Horn/stac/*.wav', rel=.1); CLS = CL; VIB = Inst(C + '*/*/Vibraphone/Soft Mallets/*.wav', rel=.5); FLN = FL
def gama(s): K.GAMA[:] = [int(x) for x in s.split()]
gama_a = '9 11 0 2 4 5 7'
KICK, SNARE, SIDE, HH, OH, CRASH, CLAP, RIDE, TAMB = 36, 38, 37, 42, 46, 49, 39, 51, 54
class Bici:
    """La batterie : on note les coups, une banque les joue d'un coup."""
    def __init__(s): s.L = []
    def __call__(s, t, n, v): s.L.append((t, .1, n, max(.05, min(1, v + j(.04)))))
    def wav(s, sec, prog=0): return gm(s.L, prog, sec, chan=9)
def fill(D, t, b, v=.8): [D(t(b + i / 4), n, v * (.7 + .1 * i)) for i, n in enumerate((SNARE, SNARE, 50, 50, 47, 47, 43, 43)[:int(4)])]
def zem(*n): return {k: Stopa(n[-1]) for k in n[0].split()}

def ticha():
    """Ticha noc (F. X. Gruber, 1818) : harpe, violon, flute, cordes."""
    gama(gama_a); M = [(b / 2, n, d / 2) for b, n, d in seq('67:3 69:1 67:2 64:6 67:3 69:1 67:2 64:6 74:4 74:2 71:6 72:4 72:2 67:6 69:4 69:2 72:3 71:1 69:2 67:3 69:1 67:2 64:6 69:4 69:2 72:3 71:1 69:2 67:3 69:1 67:2 64:6 74:4 74:2 77:3 74:1 71:2 72:6 76:6 72:3 67:1 64:2 67:3 65:1 62:2 60:12')]
    c = 'C C C C G7 G7 C C F F C C F F C C G7 G7 C C C G7 C C'.split(); t = Cas(.3); o0 = t.add(12, 84, 88); o1 = t.add(72, 88, 86); o2 = t.add(72, 90, 88); o3 = t.add(12, 84, 62); sec = t.T[-1] + 4.5
    P = zem('ha vln vl2 fl vs ve ce cb gl', sec); T3 = {'C': (48, 55, 60, 64, 67, 72), 'F': (41, 53, 57, 60, 65, 69), 'G7': (43, 53, 59, 62, 65, 71)}
    def harfa(o, ch, v):
        for k, a in enumerate(ch):
            for i, q in enumerate((0, 1, 2, 3, 4, 3)): P['ha'].put(t(o + k * 3 + i / 2) + j(.008), HA.note(T3[a][q], 1.7, v * (1.15 if i == 0 else .8 + .05 * q)))
    def lak(o, ch, v, s=1):
        for k, a in enumerate(ch):
            x, y = t(o + k * 3), t(o + k * 3 + 3); u = v * (.85 + .2 * np.sin(np.pi * (k % 8 + .5) / 8)); [P['vs'].put(x - .1, VS.note(n, y - x + .1, u)) for n in dict(C=(60, 64, 67), F=(60, 65, 69), G7=(59, 62, 65))[a]]; P['ce'].put(x - .05, CE.note(T3[a][0], y - x, u), .9)
            if s: P['cb'].put(x, CB.note(RO[a], 1.2, .6)); P['cb'].put(t(o + k * 3 + 2), CB.note(RO[a], .5, .35))
    q = dict(leg=1.05, orn=0, rap=.1, chs=c, tak=3)
    harfa(o0, ['C', 'F', 'G7', 'C'], .55); harfa(o1, c, .55); melodia(VLN, P['vln'], M, t, .66, ob=o1, **q); lak(o1 + 24, c[8:], .38, 0)
    harfa(o2, c, .6); melodia(FL, P['fl'], M, t, .8, ob=o2, sk=12, **q); melodia(VLN, P['vln'], [m for m in M if m[0] >= 48], t, .8, ob=o2, **q); melodia(VL2, P['vl2'], [(b, tercia(n, c[int(b // 3)]), d) for b, n, d in M if b >= 24], t, .55, ob=o2, **q); lak(o2, c, .55)
    for b, n, d in M:
        if b % 3 == 0: P['gl'].put(t(o2 + b), GL.note(n + 12, 1.6, .45))
    harfa(o3, ['F', 'C', 'G7'], .45); lak(o3, ['F', 'C', 'G7'], .35, 0); x = t(o3 + 9)
    for i, n in enumerate((48, 55, 60, 64, 67, 72, 76, 79, 84)): P['ha'].put(x + i * .09, HA.note(n, 3.4, .5 - .02 * i))
    P['gl'].put(x + .9, GL.note(96, 2.5, .5)); [P['vs'].put(x, VS.note(n, 2.6, .3)) for n in (60, 64, 67)]; p = lambda n: P[n].a
    return mix(dict(ha=(p('ha'), -20, -.25, .34, (60, None)), vln=(p('vln'), -18, -.1, .42, (180, 9500)), vl2=(p('vl2'), -25, .3, .42, (180, 9000)), fl=(p('fl'), -21, .25, .42, (240, 9500)), vs=(p('vs'), -25, -.35, .45, (150, 8000)), ce=(p('ce'), -24, .35, .38, (60, 7000)), cb=(p('cb'), -25, 0, .15, (36, 4500)), gl=(p('gl'), -31, .45, .5, (400, None))), sala(2.6, seed=5) * .6, sec, 'ticha.wav', -18.), t, [('vln', M, o1, P)]

def krabicka():
    """La boite a musique du paquet : le theme de Nocna jazda, une lame par note (il revient a la radio des qu'on roule)."""
    A = seq('76:2 74:1 72:1 | 69:3 72:1 | 79:2 76:1 74:1 | 74:3 71:1 | 72:1 74:1 76:2 | 77:1 76:1 72:2 | 74:2 71:1 74:1 | 72:4'); B = seq('81:3 79:1 | 79:2 74:2 | 76:1 77:1 76:1 72:1 | 76:2 79:2 | 81:3 84:1 | 83:2 79:2 | 84:1 83:1 79:1 76:1 | 79:4')
    c = 'C F C G C F G C'.split() + 'F G C C F G C G'.split() + 'C F C G C F G C'.split(); M = [(b + o, n + 12, d) for o, S in ((0, A), (32, B), (64, A)) for b, n, d in S]
    t = Cas(1.35); t.add(88, 122, 120); t.add(8, 114, 84); sec = t.T[-1] + 1.8; N = [(.12 + i * .1, 1.6, n, .55) for i, n in enumerate((79, 84, 88, 91, 96))]; P = zem('gl', sec)
    for b, n, d in M: N.append((t(b) + j(.004), max(1.6, d * .5), n, .72 + j(.05))); P['gl'].put(t(b), GL.note(n, 1.6, .4))
    for k, a in enumerate(c):
        for i, n in enumerate(dict(C=(60, 67, 76, 67), F=(65, 69, 72, 69), G=(59, 65, 74, 67))[a]): N.append((t(k * 4 + i) + j(.004), 1.6, n, .38 + j(.04)))
    return mix(dict(mb=(gm(N, 10, sec), -18, 0, .3, (180, None)), gl=(P['gl'].a, -31, .2, .4, (500, None))), sala(1.5, seed=9) * .45, sec, 'krabicka.wav', -19.), t, []

def rolnicky():
    """Rolnicky (Jingle Bells, J. Pierpont, 1857) en fanfare de village."""
    gama('5 7 9 10 0 2 4')
    A = seq('60:1 69:1 67:1 65:1 60:3 60:.5 60:.5 60:1 69:1 67:1 65:1 62:4 62:1 70:1 69:1 67:1 64:4 72:1 72:1 70:1 67:1 69:4 60:1 69:1 67:1 65:1 60:4 60:1 69:1 67:1 65:1 62:3 62:1 62:1 70:1 69:1 67:1 72:1 72:1 72:1 72:1 74:1 72:1 70:1 67:1 65:2 72:2'); Ac = 'F F F Bb Bb C7 C7 F F F F Bb Bb C7 C7 F'.split()
    B = seq('69:1 69:1 69:2 69:1 69:1 69:2 69:1 72:1 65:1.5 67:.5 69:4 70:1 70:1 70:1.5 70:.5 70:1 69:1 69:1 69:.5 69:.5 69:1 67:1 67:1 69:1 67:2 72:2 69:1 69:1 69:2 69:1 69:1 69:2 69:1 72:1 65:1.5 67:.5 69:4 70:1 70:1 70:1.5 70:.5 70:1 69:1 69:1 69:.5 69:.5 72:1 72:1 70:1 67:1 65:4'); Bc = 'F F F F Bb F G7 C7 F F F F Bb F C7 F'.split()
    kB = seq('72:2 69:2 77:2 72:2 69:2 72:2 77:4 74:2 70:2 72:2 77:2 71:2 74:2 76:2 72:2 72:2 69:2 77:2 72:2 69:2 72:2 77:4 74:2 77:2 72:2 69:2 76:2 70:2 69:4')
    t = Cas(.3); o0 = t.add(32, 176, 180); S = [t.add(64, 182, 182), t.add(64, 184, 186), t.add(64, 186, 188), t.add(64, 190, 194)]; o9 = t.add(20, 196, 150); sec = t.T[-1] + 3
    P = zem('vln vl2 cl tp cb ve gl kit', sec); aco = []
    def ryt(o, ch, v, ak=1, sn=1.):
        for k, c in enumerate(ch):
            b = o + k * 4; r = RO[c]; f = r + 7 if r < 41 else r - 5
            for h, m in ((0, r), (2, f)): P['cb'].put(t(b + h) + j(.004), CB.note(m, .4, .8 * v))
            for h in (1, 3): [P['ve'].put(t(b + h) + .005 + j(.004), VE.note(m, .14, .6 * v)) for m in CH[c]]
            if ak: aco.extend((t(b + h) + .008, .2, m, .5) for h in (1, 3) for m in CH[c])
            for h in range(4): P['kit'].put(t(b + h) + j(.006), KIT.hit('sane', (.34 if h % 2 == 0 else .2) * sn, .9))
            P['kit'].put(t(b), KIT.hit('ramt', .5 * v)); P['kit'].put(t(b + 2), KIT.hit('ramt', .35 * v))
    ak = lambda o, L, ch, v=.8, two=1: [aco.append((t(o + b), (t(o + b + d) - t(o + b)) * .9, m, w)) for b, n, d in L for m, w in ([(n, v), (tercia(n, ch[int(b // 4)]), v * .75)] if two else [(n, v)])]
    q = lambda c: dict(chs=c, tak=4, rap=.2); ter = lambda L, c: [(b, tercia(n, c[min(15, int(b // 4))]), d) for b, n, d in L]
    for h in range(16): P['kit'].put(t(o0 + h), KIT.hit('sane', .2 + .16 * (h % 2 == 0), .9))
    ryt(o0 + 16, Bc[12:], .8); ak(o0 + 16, [(b - 48, n, d) for b, n, d in B if b >= 48], Bc[12:])
    ryt(S[0], Ac, .85); melodia(CL, P['cl'], A, t, .82, .94, .3, ob=S[0], orn=.5, **q(Ac))
    ryt(S[1], Bc, .95); melodia(VLN, P['vln'], B, t, .85, .96, .15, ob=S[1], orn=0, **q(Bc)); ak(S[1], B, Bc, .6); melodia(CL, P['cl'], kB, t, .6, 1., 0, ob=S[1], orn=0, **q(Bc))
    ryt(S[2], Ac, .95, 0); ak(S[2], A, Ac, .85); melodia(VLN, P['vln'], [(b, n + 12, d) for b, n, d in A if n < 72 and b >= 32], t, .7, .98, .2, ob=S[2], orn=.3, **q(Ac)); [P['gl'].put(t(S[2] + b), GL.note(n + 12, .8, .5)) for b, n, d in A if b % 2 == 0]
    ryt(S[3], Bc, 1.1); melodia(VLN, P['vln'], B, t, .95, .96, .3, ob=S[3], orn=0, **q(Bc)); melodia(VL2, P['vl2'], ter(B, Bc), t, .7, .96, 0, ob=S[3], orn=0, **q(Bc)); melodia(TPT, P['tp'], [(b, n, d * .85) for b, n, d in B], t, .7, .9, 0, ob=S[3], orn=0, **q(Bc)); melodia(CL, P['cl'], kB, t, .65, 1., 0, ob=S[3], orn=0, **q(Bc)); ak(S[3], B, Bc, .6); [P['gl'].put(t(S[3] + b), GL.note(n + 12, .8, .55)) for b, n, d in B]
    E = [(b - 48, n, d) for b, n, d in B if b >= 48]; ryt(o9, Bc[12:], 1.1); melodia(VLN, P['vln'], E, t, .95, .96, .2, ob=o9, orn=0, **q(Bc[12:])); melodia(TPT, P['tp'], E, t, .8, .85, 0, ob=o9, orn=0, **q(Bc[12:])); ak(o9, E, Bc[12:], .7)
    for b, c in ((16, 'C7'), (17, 'F')):
        a = t(o9 + b); [P['ve'].put(a, VE.note(n, .2, .9)) for n in CH[c]]; P['cb'].put(a, CB.note(RO[c], .6, .95)); aco.extend((a, .3 if b == 16 else 1., n, .8) for n in CH[c]); P['vln'].put(a, VLN.note(76 if b == 16 else 77, .25 if b == 16 else 1.1, .9, off=.06)); P['kit'].put(a, KIT.hit('sane', .5, 1.5)); P['kit'].put(a, KIT.hit('ramt', .7))
    p = lambda n: P[n].a
    return mix(dict(vln=(p('vln'), -18, -.15, .3, (180, None)), vl2=(p('vl2'), -24, .3, .3, (180, 9000)), cl=(p('cl'), -20.5, .3, .3, (140, None)), tp=(p('tp'), -24, .1, .35, (160, 8000)), aco=(gm(aco, 21, sec), -22, -.4, .24, (140, 7500)), ve=(p('ve'), -25.5, -.45, .3, (130, None)), cb=(p('cb'), -20.5, .05, .1, (36, 5000)), gl=(p('gl'), -29, .45, .4, (400, None)), kit=(p('kit'), -25.5, .15, .22, (60, None))), sala(1.4) * .5, sec, 'rolnicky.wav'), t, [('cl', A, S[0], P), ('vln', B, S[1], P)]
def tanec():
    """Plny plyn : une danse d'aujourd'hui, avec un violon de village."""
    gama('8 10 0 1 3 5 7'); A = seq('80:.75 80:.75 79:.5 77:1 75:1 | 77:.75 77:.75 75:.5 73:1 77:1 | 75:.75 80:.75 79:.5 75:1 72:1 | 70:1 72:1 75:2 | 80:.75 80:.75 82:.5 84:1 80:1 | 82:.75 80:.75 77:.5 73:1 77:1 | 79:.75 79:.75 77:.5 75:1 70:1 | 75:1 79:1 82:2'); Ac = 'Fm Db Ab Eb Fm Db Eb Eb'.split()
    B = seq('77:2 80:2 | 79:2 75:2 | 77:1 75:1 72:1 75:1 | 72:3 r:1 | 77:2 80:2 | 82:2 79:2 | 84:1 82:1 80:1 75:1 | 79:2 82:2'); Bc = 'Db Eb Fm Fm Db Eb Ab Eb'.split()
    t = Cas(.3); o0 = t.add(32, 138); S = [t.add(32, 138) for _ in range(7)]; o9 = t.add(4, 138, 130); sec = t.T[-1] + 3; P = zem('vln vl2 vs ve tp kit', sec); D = Bici(); G, BS, PN, AC = [], [], [], []
    def rit(o, ch, bic=1, git=1, kla=1, stk=0, n=4):
        for k, c in enumerate(ch):
            b = o + k * 4; r = RO[c]
            if bic:
                for h in range(4): D(t(b + h), KICK, .92 if bic > 1 or h % 2 == 0 else .0 + .9)
                for h in (1, 3): D(t(b + h), SNARE, .72); D(t(b + h), CLAP, .6 if bic > 1 else .25)
                for h in range(8): D(t(b + h / 2) + .006 * (h % 2), OH if h % 2 and bic > 1 else HH, .62 if h % 2 else .38)
                if k % 4 == 3: [D(t(b + 3 + i / 4), n_, .55 + .1 * i) for i, n_ in enumerate((SNARE, SNARE, 47, 43))]
            for h, m, v in ((.5, r, .85), (.75, r, .6), (1.5, r, .85), (2, r + 7 if r < 42 else r - 5, .7), (2.5, r, .85), (3.5, r + 12 if r < 40 else r, .8)) if bic else ((0, r, .7), (2, r, .6)): BS.append((t(b + h), .24 if bic else .9, m if m >= 31 else m + 12, v))
            if git:
                for h in (0, .75, 1.5, 2.5, 3.25):
                    for i, m in enumerate(CH[c]): G.append((t(b + h) + i * .007 + j(.003), .17, m + 12 * (i == 0), .72 if h in (0, 1.5) else .55))
            if kla:
                for h in (.5, 1.5, 2.5, 3.5): PN.extend((t(b + h) + j(.003), .16, m + 12, .6) for m in CH[c])
            if stk:
                q = [CH[c][i % 3] + 12 * (i // 3) for i in (0, 1, 2, 3, 2, 1, 2, 3)]
                for i in range(16): P['ve'].put(t(b + i / 4) + j(.003), VSS.note(q[i % 8] + (0 if q[i % 8] > 54 else 12), .1, (.7 if i % 4 == 0 else .45) * stk))
    q = lambda c: dict(chs=c, tak=4, rap=.24); ter = lambda L, c: [(b, tercia(n, c[min(7, int(b // 4))]), d) for b, n, d in L]
    lak = lambda o, ch, v, hi=12: [P['vs'].put(t(o + k * 4) - .1, VS.note(m + hi, t(o + k * 4 + 4) - t(o + k * 4) + .1, v)) for k, c in enumerate(ch) for m in CH[c]]
    rit(o0, Ac[:4], 0, 0, 0, .55); rit(o0 + 16, Ac[4:], 1, 1, 0, .7)
    rit(S[0], Ac, 1, 1, 0); melodia(VLN, P['vln'], A, t, .85, .97, .3, ob=S[0], orn=.2, **q(Ac))
    rit(S[1], Ac, 2, 1, 1); melodia(VLN, P['vln'], A, t, .9, .97, .35, ob=S[1], orn=.2, **q(Ac)); melodia(VL2, P['vl2'], ter(A, Ac), t, .7, .97, 0, ob=S[1], orn=0, **q(Ac))
    rit(S[2], Bc, 1, 1, 0, .5); melodia(TPT, P['tp'], [(b, n - 12, d) for b, n, d in B], t, .75, .95, 0, ob=S[2], orn=0, **q(Bc)); lak(S[2], Bc, .5)
    rit(S[3], Bc, 2, 1, 1, .5); melodia(VLN, P['vln'], B, t, .92, 1., .2, ob=S[3], orn=.3, **q(Bc)); melodia(TPT, P['tp'], [(b, n - 12, d) for b, n, d in B], t, .75, .95, 0, ob=S[3], orn=0, **q(Bc)); lak(S[3], Bc, .6)
    rit(S[4], Ac[:4], 0, 1, 1); AC.extend((t(S[4] + b), (t(S[4] + b + d) - t(S[4] + b)) * .9, n, .85) for b, n, d in A); [D(t(S[4] + h), CLAP, .7) for h in range(1, 32, 2)]; rit(S[4] + 16, Ac[4:], 1, 1, 1)
    for o, L, c in ((S[5], A, Ac), (S[6], B, Bc)): rit(o, c, 2, 1, 1, .5); D(t(o), CRASH, .7); melodia(VLN, P['vln'], L, t, .95, .97, .35, ob=o, orn=.1, **q(c)); melodia(VL2, P['vl2'], ter(L, c), t, .75, .97, 0, ob=o, orn=0, **q(c)); melodia(TPT, P['tp'], [(b, n - 12, d * .9) for b, n, d in L], t, .7, .9, 0, ob=o, orn=0, **q(c)); AC.extend((t(o + b), (t(o + b + d) - t(o + b)) * .85, n, .6) for b, n, d in L); lak(o, c, .55)
    a = t(o9); D(a, CRASH, .9); D(a, KICK, 1); BS.append((a, 1.2, 41, .95)); G.extend((a + i * .01, 1.2, m, .85) for i, m in enumerate((53, 60, 65, 68))); [P['vs'].put(a, VS.note(m, 1.2, .8)) for m in (65, 68, 72, 77)]; P['vln'].put(a, VLN.note(84, 1.2, .95, off=.06)); p = lambda n: P[n].a
    return mix(dict(vln=(p('vln'), -18, -.12, .3, (180, None)), vl2=(p('vl2'), -24, .32, .32, (180, 9000)), tp=(p('tp'), -24, .22, .32, (140, 8000)), vs=(p('vs'), -27, -.35, .4, (200, 8000)), ve=(p('ve'), -27, .45, .3, (180, 9000)), aco=(gm(AC, 21, sec), -23, -.35, .22, (140, 7500)), git=(gm(G, 25, sec), -25, .5, .16, (130, 9000)), pn=(gm(PN, 0, sec), -27.5, -.5, .18, (180, 8000)), bas=(gm(BS, 33, sec), -20.5, 0, .02, (36, 4000)), bic=(D.wav(sec), -19.5, 0, .1, (34, None))), sala(1.1) * .42, sec, 'tanec.wav', -16.5), t, [('vln', A, S[0], P)]

def vracak():
    """Vracak 95 : guitares, basse et batterie, violon en tete."""
    gama('7 9 11 0 2 4 6'); A = seq('76:1.5 79:.5 78:.5 76:.5 74:1 | 76:1.5 72:.5 74:.5 76:.5 79:1 | 78:1.5 81:.5 78:.5 74:.5 69:1 | 71:1 74:1 78:2 | 76:1.5 79:.5 83:1 81:.5 79:.5 | 79:1 76:1 72:1 76:1 | 74:1.5 71:.5 74:.5 79:.5 83:1 | 81:3 r:1'); Ac = 'Em C D Bm Em C G D'.split()
    B = seq('81:2 79:1 76:1 | 78:2 74:1 71:1 | 79:2 76:1 72:1 | 78:1 79:1 81:2 | 84:2 81:1 79:1 | 78:1.5 79:.5 78:1 74:1 | 76:1 79:1 84:1 83:1 | 81:4'); Bc = 'Am Bm C D Am Bm C D'.split()
    t = Cas(.3); o0 = t.add(32, 150); S = [t.add(32, 152) for _ in range(7)]; o9 = t.add(4, 150, 140); sec = t.T[-1] + 3.2; P = zem('vln vl2 vs kit', sec); D = Bici(); G1, G2, AG, BS, LD = [], [], [], [], []
    def skala(o, ch, bic=1, el=1, ak=0):
        for k, c in enumerate(ch):
            b = o + k * 4; r = RO[c]; e = r + 12 if r < 40 else r
            for h in range(8): BS.append((t(b + h / 2) + j(.003), .17, r if r >= 28 else r + 12, .88 if h % 2 == 0 else .68)) if bic or h == 0 else None
            if el:
                for h, d, v in ((0, .5, .85), (.75, .2, .6), (1.5, .4, .8), (2.5, .2, .65), (3, .45, .8)): [Gx.extend(((t(b + h) + dx + j(.004), d * .38, m, v * .85) for m in (e, e + 7, e + 12))) for Gx, dx in ((G1, 0), (G2, .011))]
            if ak:
                for h in range(8): AG.extend((t(b + h / 2) + i * .008 * (1 if h % 2 == 0 else -1) + .016, .22, m, (.7 if h % 4 == 0 else .48)) for i, m in enumerate((CH[c][0], CH[c][1], CH[c][2], CH[c][0] + 12)))
            if bic:
                for h in (0, 1.25, 2.5) if k % 2 else (0, 1.5, 2, 2.75): D(t(b + h), KICK, .92)
                for h in (1, 3): D(t(b + h), SNARE, .95)
                D(t(b + 3.75), SNARE, .35)
                for h in range(8): D(t(b + h / 2), RIDE if bic > 1 else HH, .62 if h % 2 == 0 else .42)
                if k == 0: D(t(b), CRASH, .75)
                if k == 7: [D(t(b + 2 + i / 4), (SNARE, SNARE, 50, 50, 47, 47, 43, 43)[i], .6 + .045 * i) for i in range(8)]
    q = lambda c: dict(chs=c, tak=4, rap=.22); ter = lambda L, c: [(b, tercia(n, c[min(7, int(b // 4))]), d) for b, n, d in L]; lak = lambda o, ch, v: [P['vs'].put(t(o + k * 4) - .1, VS.note(m + 12, t(o + k * 4 + 4) - t(o + k * 4) + .1, v)) for k, c in enumerate(ch) for m in CH[c]]
    skala(o0, Ac[:4], 0, 0, 1); [D(t(o0 + h), SIDE, .5) for h in range(8, 16)]; skala(o0 + 16, Ac[4:], 1, 1, 1)
    for i, (L, c, bic, two, led) in enumerate(((A, Ac, 1, 0, 0), (A, Ac, 1, 1, 0), (B, Bc, 2, 0, 0), (A, Ac, 1, 0, 1), (B, Bc, 2, 1, 1), (A, Ac, 1, 1, 1), (B, Bc, 2, 1, 1))):
        o = S[i]; skala(o, c, bic, 1, 1 if i in (0, 2, 3) else 0)
        if i != 3: melodia(VLN, P['vln'], L, t, .9, .98, .25, ob=o, orn=.25, **q(c))
        if two: melodia(VL2, P['vl2'], ter(L, c), t, .7, .98, 0, ob=o, orn=0, **q(c))
        if led: LD.extend((t(o + b) + j(.004), (t(o + b + d) - t(o + b)) * .96, n - 12, .85) for b, n, d in L)
        if L is B: lak(o, c, .6)
    a = t(o9); D(a, CRASH, .95); D(a, KICK, 1); BS.append((a, 1.6, 40, .95)); [Gx.extend((a, 1.7, m, .9) for m in (40, 47, 52, 56 if 0 else 59)) for Gx in (G1, G2)]; P['vln'].put(a, VLN.note(88, 1.7, .95, off=.06)); P['vl2'].put(a, VL2.note(83, 1.7, .8, off=.06)); p = lambda n: P[n].a
    return mix(dict(vln=(p('vln'), -17.5, -.08, .3, (180, None)), vl2=(p('vl2'), -23.5, .3, .32, (180, 9000)), vs=(p('vs'), -26, -.2, .4, (200, 8000)), g1=(gm(G1, 29, sec), -25, -.85, .1, (110, 5200)), g2=(gm(G2, 30, sec), -26, .85, .1, (110, 5000)), ag=(gm(AG, 25, sec), -26, .4, .14, (150, None)), ld=(gm(LD, 29, sec), -23.5, .2, .3, (180, 5600)), bas=(gm(BS, 34, sec), -20, 0, .02, (36, 3800)), bic=(D.wav(sec), -18.5, 0, .12, (34, None))), sala(1.2) * .42, sec, 'vracak.wav', -16.5), t, [('vln', A, S[0], P)]

def polka():
    """Marekova polka : tuba, cors, trompettes, clarinette et accordeon."""
    A = seq('72:.5 77:.5 81:.5 77:.5 | 84:1 81:1 | 79:.5 82:.5 79:.5 76:.5 | 72:2 | 76:.5 79:.5 82:.5 79:.5 | 84:1 82:1 | 81:.5 82:.5 81:.5 79:.5 | 77:2 | 81:.5 81:.5 84:.5 81:.5 | 77:1 77:1 | 82:.5 82:.5 86:.5 82:.5 | 77:1 74:1 | 82:.5 81:.5 79:.5 77:.5 | 81:1 77:1 | 79:.5 82:.5 76:.5 79:.5 | 77:2'); Ac = 'F F C7 C7 C7 C7 F F F F Bb Bb Bb F C7 F'.split()
    B = seq('74:2 | 77:2 | 75:1.5 74:.5 | 72:2 | 69:2 | 72:2 | 75:1.5 72:.5 | 74:2 | 74:1.5 77:.5 | 82:2 | 81:1.5 79:.5 | 77:2 | 75:1 72:1 | 69:1 72:1 | 70:2 | 70:1 r:1'); Bc = 'Bb Bb F7 F7 F7 F7 Bb Bb Bb Bb F7 F7 F7 F7 Bb Bb'.split()
    t = Cas(.3); o0 = t.add(8, 122, 126); S = [t.add(32, 126 + 1.2 * i) for i in range(7)]; o9 = t.add(6, 134, 120); sec = t.T[-1] + 2.6; P = zem('tub hor tp tp2 cl vln kit', sec); D = Bici(); AC = []
    def um(o, ch, v=1., ak=0):
        for k, c in enumerate(ch):
            b = o + k * 2; r = RO[c]; f = r - 5 if r - 5 >= 34 else r + 7
            for h, m in ((0, r), (1, f if k % 4 != 3 else r)): P['tub'].put(t(b + h) + j(.004), TUB.note(m, .3, .8 * v))
            for h in (.5, 1.5):
                for m in CH[c]: P['hor'].put(t(b + h) + j(.004), HOR.note(m, .15, .6 * v))
                if ak: AC.extend((t(b + h) + .006, .15, m, .5) for m in CH[c])
                D(t(b + h), SNARE, .42 * v); D(t(b + h), 42, .3)
            D(t(b), KICK, .75 * v); D(t(b + 1), KICK, .55 * v)
            if k % 8 == 7: [D(t(b + 1 + i / 4), SNARE, .35 + .1 * i) for i in range(4)]
    q = lambda c: dict(chs=c, tak=2, rap=.3); ter = lambda L, c: [(b, tercia(n, c[min(15, int(b // 2))]), d) for b, n, d in L]
    def obloha(L, c): return [(k * 2 + h, m + 12, .5) for k, a in enumerate(c) for h, m in zip((0, .5, 1, 1.5), (CH[a][1] + 0, CH[a][2], CH[a][0] + 12, CH[a][2]))]
    def rada(I, n, L, c, o, v, sk=0, oz=0, orn=0): melodia(I, P[n], L, t, v, .92, oz, ob=o, sk=sk, orn=orn, **q(c))
    for i, m in enumerate((72, 72, 72, 77, 81, 84)): x = t(o0 + (0, .75, 1, 2, 3, 4)[i]); P['tp'].put(x, TPT.note(m, .28 if i < 5 else .8, .85)); P['tp2'].put(x, TPT.note(m - 5 if i > 2 else m - 8, .28 if i < 5 else .8, .7))
    um(o0 + 6, ['C7'], .8); plan = [(A, Ac, 'tp'), (A, Ac, 'cl'), (B, Bc, 'tp'), (B, Bc, 'aco'), (A, Ac, 'cl2'), (B, Bc, 'tp'), (A, Ac, 'all')]
    for i, (L, c, w) in enumerate(plan):
        o = S[i]; um(o, c, 1. if i < 6 else 1.12, 1); gama('5 7 9 10 0 2 4' if L is A else '10 0 2 3 5 7 9')
        if w in ('tp', 'all'): rada(TPT, 'tp', L, c, o, .85); rada(TPT, 'tp2', ter(L, c), c, o, .65)
        if w in ('cl', 'cl2', 'all'): rada(CL, 'cl', L, c, o, .8, 0, .4, .4)
        if w == 'cl2': rada(CL, 'cl', ter(L, c), c, o, .55); AC.extend((t(o + b), (t(o + b + d) - t(o + b)) * .85, n, .7) for b, n, d in L)
        if w == 'aco': AC.extend((t(o + b), (t(o + b + d) - t(o + b)) * .92, m, v) for b, n, d in L for m, v in ((n + 12, .8), (tercia(n, c[int(b // 2)]) + 12, .6)))
        if L is B: rada(CL, 'cl', obloha(L, c), c, o, .5)
        if w == 'all': [D(t(o + h), CRASH, .5) for h in (0, 16)]; AC.extend((t(o + b), (t(o + b + d) - t(o + b)) * .85, n, .6) for b, n, d in L)
    for b, c, m in ((0, 'F', 77), (1, 'C7', 76), (2, 'F', 77)):
        a = t(o9 + b); d = .22 if b < 2 else .5; P['tub'].put(a, TUB.note(RO[c], d, .95)); [P['hor'].put(a, HOR.note(x, d, .85)) for x in CH[c]]; P['tp'].put(a, TPT.note(m, d, .9)); P['tp2'].put(a, TPT.note(m - 5 if c == 'F' else m - 6, d, .8)); P['cl'].put(a, CL.note(m + 12 if m + 12 < 92 else m, d, .8)); D(a, KICK, .9); D(a, SNARE, .8); AC.extend((a, d, x + 12, .8) for x in CH[c])
    D(t(o9 + 2), CRASH, .8); p = lambda n: P[n].a
    return mix(dict(tp=(p('tp'), -18.5, .1, .3, (150, 9500)), tp2=(p('tp2'), -23, .3, .3, (150, 9000)), cl=(p('cl'), -20, -.3, .28, (150, None)), hor=(p('hor'), -25, -.4, .3, (110, 6500)), tub=(p('tub'), -20.5, .05, .16, (38, 4000)), aco=(gm(AC, 21, sec), -23.5, .42, .22, (140, 7500)), bic=(D.wav(sec), -25, 0, .2, (40, None))), sala(1.4) * .5, sec, 'polka.wav'), t, [('tp', A, S[0], P), ('cl', A, S[1], P)]

def dazd():
    """Dazd na Orave : trio de jazz un soir de pluie, avec une flute."""
    gama('9 11 0 2 4 5 7'); A = seq('74:2.5 72:.5 74:1 | 71:2 69:1 67:1 | 72:3 76:1 | 72:2 69:2 | 74:1 77:1 81:2 | 79:1 77:1 74:2 | 76:2 74:1 72:1 | 69:4'); Ac = 'Dm9 G7 Cj Am7 Dm9 G7 Cj Am7'.split()
    B = seq('77:2 81:2 | 79:3 76:1 | 77:1 76:1 74:2 | 72:4 | 81:2 84:2 | 83:1 79:1 76:2 | 77:2 74:2 | 71:3 r:1'); Bc = 'F C Dm9 Am7 F C Dm9 G7'.split()
    V = dict(Dm9=(53, 57, 60, 64), G7=(53, 57, 59, 64), Cj=(52, 55, 59, 62), Am7=(55, 60, 64, 67), F=(52, 57, 60, 67), C=(52, 55, 59, 62)); t = Cas(.35); o0 = t.add(16, 92); S = [t.add(32, 94) for _ in range(5)]; o9 = t.add(12, 90, 66); sec = t.T[-1] + 4.5; P = zem('pf mel fl vib cb vs', sec); D = Bici(); sw = lambda h: h + (.13 if abs(h % 1 - .5) < .01 else 0)
    def trio(o, ch, v=1., bic=1):
        for k, c in enumerate(ch):
            b = o + k * 4; r = RO[c]; nx = RO[ch[(k + 1) % len(ch)]]; w = [r, CH[c][1] - 12, r + 7 if r < 41 else r - 5, nx + (1 if k % 2 else -1)]
            for h in range(4): P['cb'].put(t(b + h) + j(.006), CB.note(w[h], .52, (.82 if h % 2 == 0 else .7) * v))
            for h, d in (((0, 1.2), (1.5, .3), (2.5, 1.)) if k % 2 == 0 else ((.5, .3), (1, 1.4), (3.5, .35))):
                for i, m in enumerate(V[c]): P['pf'].put(t(b + sw(h)) + i * .006 + j(.004), PF.note(m, d * .62, (.42 + .08 * (h == 0)) * v))
            if bic:
                for h in (0, 1, 1.5, 2, 3, 3.5): D(t(b + sw(h)), RIDE, (.4 if h % 1 == 0 else .28) * v)
                for h in (1, 3): D(t(b + h), 44, .45); D(t(b + h), SNARE, .3 * v)
                for h in (0, 2): D(t(b + h), 39 if 0 else 40, .26 * v)
                D(t(b), KICK, .32); 
                if k % 4 == 3: D(t(b + sw(2.5)), SNARE, .42); D(t(b + sw(3.5)), SNARE, .36)
    def solo(I, n, L, o, v, sk=0, ch=Ac, orn=.25, leg=1.02): melodia(I, P[n], [(sw(b), m, d) for b, m, d in L], t, v, leg, .12, ob=o, sk=sk, orn=orn, chs=ch, tak=4, rap=.2)
    def kvap(o, ch, v=.5):
        for k, c in enumerate(ch):
            for h, m in ((1.5, 2), (2, 3), (3, 1)): P['vib'].put(t(o + k * 4 + sw(h)), VIB.note(V[c][m] + 12, 1.1, v))
    for k, c in enumerate(Ac[:4]):
        for i, m in enumerate(V[c]): P['pf'].put(t(o0 + k * 4) + i * .05, PF.note(m, 2.4, .42)); P['vib'].put(t(o0 + k * 4 + 1 + i * .5), VIB.note(m + 12, 1.3, .5))
        if k > 1: P['cb'].put(t(o0 + k * 4), CB.note(RO[c], 1.2, .7)); [D(t(o0 + k * 4 + h), RIDE, .35) for h in range(4)]
    trio(S[0], Ac, .95); solo(FL, 'fl', A, S[0], .78)
    trio(S[1], Ac); kvap(S[1], Ac, .4); [P['mel'].put(t(S[1] + sw(b)) + j(.006), PF.note(n, (t(S[1] + b + d) - t(S[1] + b)) * .98, .68)) for b, n, d in A]
    lak = lambda o, ch, v: [P['vs'].put(t(o + k * 4) - .1, VS.note(m + 12, t(o + k * 4 + 4) - t(o + k * 4) + .1, v)) for k, c in enumerate(ch) for m in V[c][1:]]
    trio(S[2], Bc, 1.05); solo(FL, 'fl', B, S[2], .85, 0, Bc); lak(S[2], Bc, .4)
    trio(S[3], Ac); L = []   # le chorus de vibraphone : la melodie, brodee
    for i, (b, n, d) in enumerate(A): L += [(b, n, .5), (b + .5, krok(n, True, 'C'), .5), (b + 1, n, .5), (b + 1.5, n + 3 if (n + 3) % 12 in (0, 2, 4, 5, 7, 9, 11) else n + 4, d - 1.5)] if d >= 2 else [(b, n, d)]
    [P['vib'].put(t(S[3] + sw(b)) + j(.005), VIB.note(n, max(.4, t(S[3] + b + d) - t(S[3] + b)), .75)) for b, n, d in L]
    trio(S[4], Bc[:4] + Ac[4:], 1.05); X = [m for m in B if m[0] < 16] + [m for m in A if m[0] >= 16]; solo(FL, 'fl', X, S[4], .85, 0, Bc[:4] + Ac[4:]); lak(S[4], Bc[:4] + Ac[4:], .42); kvap(S[4], Bc[:4] + Ac[4:], .35)
    trio(o9, ['Dm9', 'G7'], .85); solo(FL, 'fl', [(0, 74, 2), (2, 77, 2), (4, 76, 1), (5, 74, 1), (6, 71, 2), (8, 72, 4)], o9, .65, orn=0); a = t(o9 + 8)
    for i, m in enumerate((48, 52, 55, 59, 62, 64, 67, 71)): (P['pf'] if i < 5 else P['vib']).put(a + i * .09, (PF if i < 5 else VIB).note(m if i < 5 else m + 12, 3., .42))
    P['cb'].put(a, CB.note(36, 2., .7)); D(a, 51, .4); p = lambda n: P[n].a
    return mix(dict(fl=(p('fl'), -18, .1, .36, (200, 10000)), mel=(p('mel'), -19, -.1, .24, (120, None)), pf=(p('pf'), -22.5, -.32, .22, (60, None)), vib=(p('vib'), -22, .38, .32, (160, None)), cb=(p('cb'), -20, .04, .1, (36, 4500)), vs=(p('vs'), -28, -.3, .42, (180, 7500)), bic=(D.wav(sec, 40), -32, .12, .22, (45, 5200))), sala(1.7, seed=11) * .5, sec, 'dazd.wav', -18.), t, [('fl', A, S[0], P), ('mel', A, S[1], P)]
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:]: globals()[k]()
