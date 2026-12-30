"""Les petits sons du jeu, enregistres d'avance dans une seule bande (hudba/zvuky.mp3 + zvuky.json).
Voix d'animaux : un murmure sans mots, chante par un modele de bouche (cordes vocales, levres, joues) a la taille du personnage. Glockenspiel et cloches : vraies notes de VSCO 2 CE et VCSL (CC0)."""
import numpy as np, soundfile as sf, json, subprocess, glob, sys, os
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
SR = 44100; H = os.path.dirname(os.path.abspath(__file__))
# bouche : trois resonances (Hz) et ouverture
V = dict(m=(250, 1050, 2100, .16), a=(720, 1240, 2500, 1), o=(470, 850, 2450, .8), e=(480, 1750, 2500, .8), u=(330, 780, 2300, .6), y=(320, 2100, 2800, .55))
def hlas(f0, vel, slova, seed, drsno=0., dych=.05, rych=1.):
    """slova : liste de (voyelle, duree, hauteur relative)."""
    r = np.random.default_rng(seed); pts = [(0., 'm', slova[0][2] * .94)]; t = .05
    for v, d, p in slova: d *= rych * r.uniform(.9, 1.1); pts += [(t + d * .4, v, p * r.uniform(.98, 1.02)), (t + d * .72, v, p), (t + d, 'm', p * .97)]; t += d
    T = t + .13; n = int(T * SR); x = np.arange(n) / SR; k = [q[0] for q in pts]; sm = np.hanning(int(.05 * SR)); sm /= sm.sum(); hl = lambda y: np.convolve(np.pad(y, len(sm) // 2, 'edge'), sm, 'same')[len(sm) // 2:][:n]
    P = [hl(np.interp(x, k, [V[q[1]][i] for q in pts])) for i in range(4)]; w = np.convolve(r.standard_normal(n), np.ones(900) / 900, 'same'); w /= np.abs(w).max(); f = f0 * hl(np.interp(x, k, [q[2] for q in pts])) * (1 + .012 * w + .008 * np.sin(2 * np.pi * 5.3 * x + r.uniform(0, 6))); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.zeros(n); bw = (95, 120, 190)
    for h in range(1, int(5200 / f0) + 1):
        fh = f * h; g = np.zeros(n)
        for i, a in enumerate((1, .62, .3)): F = P[i] * vel; b = bw[i] * vel; g += a / np.sqrt(1 + ((fh - F) / b) ** 2)
        y += np.sin(ph * h + r.uniform(0, .6)) * g * h ** -.75 / (1 + (fh / (2300 * vel)) ** 4)
    if drsno: y *= 1 - drsno * (.5 + .5 * np.sin(ph / 2 + .7)) - drsno * .5 * np.abs(w)
    s = r.standard_normal(n); S = np.fft.rfft(s); fr = np.fft.rfftfreq(n, 1 / SR); S *= np.exp(-((fr - 1500 * vel) / (900 * vel)) ** 2); s = np.fft.irfft(S, n); s /= np.abs(s).max(); y = y / np.abs(y).max() + dych * s
    e = P[3] * np.clip(x / .035, 0, 1) * np.clip((T - x) / .12, 0, 1) ** 1.5; y = y * e; return y / np.sqrt((y ** 2).mean())
REC = [[('u', .13, 1.02), ('a', .17, 1.12), ('o', .22, .9)], [('e', .14, 1.1), ('o', .13, .95), ('a', .24, 1.02)], [('o', .2, .95), ('a', .26, 1.13)], [('a', .13, 1.08), ('e', .12, 1.15), ('u', .13, .98), ('o', .2, .88)]]
TYPY = dict(medved=(98, .84, .35, .07), velky=(138, .95, .15, .05), stredny=(215, 1.14, .05, .05), maly=(330, 1.36, 0, .05), mys=(520, 1.62, 0, .04))
def nota(f, midi, zakl, dur):
    x, sr = sf.read(f, always_2d=True); x = x.mean(1); e = np.abs(x); x = x[max(0, int(np.argmax(e > e.max() * .08)) - 60):]; k = 2 ** ((midi - zakl) / 12) * sr / SR; i = np.arange(int(min(dur * SR, (len(x) - 2) / k))); y = np.interp(i * k, np.arange(len(x)), x); m = min(len(y), int(.12 * SR)); y[-m:] *= np.linspace(1, 0, m); return y / np.abs(y).max()
def miestnost(y, dur, mix, fc, seed=3):
    r = np.random.default_rng(seed); n = int(dur * SR); h = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / dur); h = sosfilt(butter(1, fc, 'low', fs=SR, output='sos'), h); h[:int(.012 * SR)] = 0; h /= np.sqrt((h ** 2).sum()); w = fftconvolve(y, h); o = np.zeros(len(w)); o[:len(y)] = y; return o * (1 - mix) + w * mix
G = H + '/VSCO-2-CE/Percussion/Glock/glock_medium_'; GN = {67: 'G4', 72: 'C5', 79: 'G5', 84: 'C6', 91: 'G6', 96: 'C7'}
def glock(L, chvost=1.3):
    n = int((max(t for t, _, _ in L) + chvost) * SR); y = np.zeros(n)
    for t, m, v in L:   # le glockenspiel sonne une octave au-dessus de la note ecrite
        m -= 12; z = min(GN, key=lambda q: abs(q - m)); a = nota(G + GN[z] + '.wav', m, z, chvost); i = int(t * SR); a = a[:n - i]; y[i:i + len(a)] += a * v
    f = int(.25 * SR); y[-f:] *= np.linspace(1, 0, f); return miestnost(sosfilt(butter(1, 4200, 'low', fs=SR, output='sos'), y), .7, .22, 5000)
C = glob.escape(H) + '/VCSL/Idiophones/Struck Idiophones/Tubular Bells 1/chimes_'; CN = {46: 'A#3_ff_rr1', 48: 'C3_f_rr1', 50: 'D3_ff_rr1', 52: 'E3_ff_rr2', 54: 'F#3_fff_rr1', 56: 'G#3_ff_rr1'}
def zvony(L, chvost, fc, mix, dole):
    n = int((max(t for t, _, _ in L) + chvost) * SR); y = np.zeros(n)
    for t, m, v in L:
        z = min(CN, key=lambda q: abs(q - m)); a = nota(C + CN[z] + '.wav', m - dole, z, chvost); i = int(t * SR); a = a[:n - i]; y[i:i + len(a)] += a * v
    y = sosfilt(butter(2, fc, 'low', fs=SR, output='sos'), y); y = miestnost(y, 2.6, mix, 1800); y = y[:n]; f = int(1.6 * SR); y[-f:] *= np.linspace(1, 0, f) ** 1.5; return y
def vsetko():
    Z = {}
    for t, (f, v, d, h) in TYPY.items():
        for i, s in enumerate(REC): Z[f'{t}{i}'] = (hlas(f * (1, 1.05, .94, 1.02)[i], v, s, 40 + i + len(t), d, h, 1.12 if t == 'medved' else .88 if t == 'mys' else 1), .10)
        Z[f'{t}_hej'] = (hlas(f * 1.18, v, [('e', .16, 1), ('y', .34, 1.32)], 70, d * .5, h), .13)
    r = np.random.default_rng(5); n = int(2.3 * SR); y = np.zeros(n)   # tout le monde fait « ééé ! » en meme temps
    for i in range(16):
        f, v, d, h = list(TYPY.values())[i % 4]; a = hlas(f * r.uniform(1.0, 1.35), v * r.uniform(.94, 1.06), [('e', .25, .92), (r.choice(['a', 'e', 'y']), .75, 1.2), ('a', .3, 1.0)], 100 + i, d * .6, .1, r.uniform(.8, 1.15)); j = int(r.uniform(0, .55) * SR); a = a[:n - j]; y[j:j + len(a)] += a * r.uniform(.5, 1)
    y *= np.clip((n - np.arange(n)) / (.5 * SR), 0, 1); y = miestnost(y, .9, .35, 5000); Z['dav'] = (y / np.sqrt((y ** 2).mean()), .10)
    Z['macka'] = (hlas(560, 1.45, [('y', .16, 1.05), ('a', .34, 1.16), ('u', .2, .82)], 8, 0, .06), .10)
    Z['kacka'] = (np.concatenate([hlas(250, 1.75, [('a', .15, 1.06)], 9 + i, .55, .12) * (1, .8, .7)[i] for i in range(3)]), .09)
    Z['sova'] = (np.concatenate([hlas(300, 1.0, [('u', d, 1)], 12 + i, 0, .16) for i, d in enumerate((.3, .14, .5))]), .10)
    Z['karta'] = (glock([(0, 79, .5), (.10, 84, .6), (.20, 88, .75)]), .075)
    Z['darcek'] = (glock([(0, 79, .5), (.09, 84, .55), (.18, 88, .6), (.27, 91, .7), (.42, 96, .55), (.42, 88, .4)], 1.6), .075)
    Z['hviezda'] = (glock([(0, 84, .55), (.12, 91, .7)], 1.2), .07)
    # l'eglise : trois cloches qui se balancent, chacune a son pas ; de loin
    L = [(t0 + i * p, m, v * (1 - .12 * (i % 2))) for m, p, v, t0, k in ((46, 1.55, 1, 0, 6), (50, 1.28, .7, .55, 7), (53, 1.09, .5, 1.05, 8)) for i in range(k)]; Z['kostol'] = (zvony(L, 4.5, 1500, .55, 5), .075)
    L = [(t0 + i * p, m, v) for m, p, v, t0, k in ((50, 1.2, .9, 0, 7), (54, 1.0, .7, .3, 8), (57, .86, .6, .62, 9), (62, .74, .4, .9, 10)) for i in range(k)]; Z['vianoce'] = (zvony(L, 4.5, 2600, .45, 0), .085)
    # le castor ronchon : ca grogne et ca descend, avec un soupir a la fin
    for i, s in enumerate(([('u', .2, 1.12), ('o', .2, .95), ('m', .3, .74)], [('o', .13, 1.05), ('u', .11, 1.1), ('o', .15, .92), ('a', .3, .72)], [('m', .28, 1.0), ('o', .4, .7)], [('a', .12, 1.15), ('o', .12, 1.0), ('a', .12, 1.08), ('u', .34, .7)])): Z[f'bobor{i}'] = (hlas(148, .95, s, 200 + i, .5, .12, 1.1), .10)
    return Z
if __name__ == '__main__':
    out = sys.argv[1]; P = [np.zeros(int(.2 * SR))]; t = .2; J = {}
    for k, (y, lv) in vsetko().items():
        a = y / np.sqrt((y ** 2).mean()) * lv; a = np.tanh(a / .8) * .8; J[k] = [round(t - .015, 3), round(len(a) / SR + .03, 3)]; g = np.zeros(int(.16 * SR)); P += [a, g]; t += (len(a) + len(g)) / SR; S = np.abs(np.fft.rfft(a)) ** 2; f = np.fft.rfftfreq(len(a), 1 / SR); print(k, J[k], 'crete %.2f' % np.abs(a).max(), 'centre %d Hz' % ((S * f).sum() / S.sum()))
    x = np.concatenate(P); sf.write('/tmp/zvuky.wav', x, SR); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/zvuky.wav', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '4', out + '/zvuky.mp3'], check=True); json.dump(J, open(out + '/zvuky.json', 'w'), separators=(',', ':')); print(round(t, 1), 's', os.path.getsize(out + '/zvuky.mp3') // 1000, 'ko')
