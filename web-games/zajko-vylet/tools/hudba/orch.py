"""Un petit orchestre : lit de vraies notes enregistrees (VSCO 2 CE et VCSL, domaine public CC0 ; accordeon et cymbalum : FluidR3 GM, licence MIT)."""
import glob, os, re, subprocess, tempfile
import numpy as np, soundfile as sf
from functools import lru_cache
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); V = H + '/VSCO-2-CE/'; C = H + '/VCSL/'
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
rng = np.random.default_rng(7)

@lru_cache(None)
def wav(f):
    x, sr = sf.read(f, always_2d=True, dtype='float32')
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[:, :2]
    if sr != SR: x = resample_poly(x, SR, sr, axis=0).astype('float32')
    e = np.abs(x).max(1); p = e.max(); on = int(np.argmax(e > p * .06)); return x[max(0, on - 130):] / 1.0

def f0(x, guess):
    """Hauteur mesuree (en demi-tons midi) autour de la note annoncee."""
    m = x.mean(1); n = min(len(m), SR * 2); a = int(SR * .12) if n > SR * .5 else 0; m = m[a:n]
    if len(m) < 2000: return guess
    w = m * np.hanning(len(m)); N = 1 << 18; S = np.abs(np.fft.rfft(w, N)); best = (-1, guess)
    for g in (guess,):
        for d in np.arange(-.8, .81, .02):
            f = 440 * 2 ** ((g + d - 69) / 12); s = 0
            for k in range(1, 7):
                i = int(round(f * k * N / SR))
                if i + 3 < len(S): s += np.log1p(S[i - 1:i + 2].max() / (S.max() + 1e-9) * 200) / k ** .5
            i = int(round(f * .5 * N / SR)); s -= .5 * np.log1p(S[max(0, i - 1):i + 2].max() / (S.max() + 1e-9) * 200) * 0
            if s > best[0] * (1.0 if g == guess else 1.12): best = (s, g + d)
    return best[1]

class Inst:
    def __init__(s, pat, vel=r'_(v\d|vl\d|p|mp|mf|f|ff|pp)(?=[_.])', att=0., rel=.18, shift=12, level=.12, tune=True, keep=None):
        s.att, s.rel, s.Z = att, rel, {}; s.last = {}
        for f in sorted(sum((glob.glob(p) for p in ([pat] if isinstance(pat, str) else pat)), [])):
            b = os.path.basename(f)
            if keep and not re.search(keep, b): continue
            m = re.findall(r'_([A-G]#?)(-?\d)(?=[_.])', b)
            if not m: continue
            n = PC[m[0][0][0]] + ('#' in m[0][0]) + 12 * (int(m[0][1]) + 1) + shift; v = re.findall(vel, b); s.Z.setdefault(n, {}).setdefault(v[0] if v else 'v', []).append(f)
        O = ['pp', 'p', 'mp', 'mf', 'f', 'ff']; s.k = {}
        for n, L in s.Z.items(): s.Z[n] = [L[k] for k in sorted(L, key=lambda k: O.index(k) if k in O else 9 + int(re.sub(r'\D', '', k) or 0))]
        s.level, s.tune, s.T = level, tune, {}
    def info(s, f, n):
        if f not in s.T:
            x = wav(f); t = f0(x, n) if s.tune else n; a, b = int(.03 * SR), int(.6 * SR); r = np.sqrt((x[:b] ** 2).mean()) + 1e-9; s.T[f] = (t, r)
        return s.T[f]
    def note(s, n, dur, v=.8, off=0.):
        """n : midi (peut etre a virgule), dur : secondes tenues, v : 0..1"""
        z = min(s.Z, key=lambda k: (abs(k - n), k)); L = s.Z[z]; R = L[min(len(L) - 1, int(v * len(L)))]; i = s.last.get((z, v > .5), -1) + 1; s.last[(z, v > .5)] = i; f = R[i % len(R)]
        t, r = s.info(f, z); x = wav(f)[int(off * SR):]; q = 2 ** ((n - t) / 12); m = int(min((dur + s.rel) * SR, (len(x) - 2) / q)); p = np.arange(m) * q; j = p.astype(int); u = (p - j)[:, None].astype('float32'); y = x[j] * (1 - u) + x[j + 1] * u
        e = np.ones(m, 'float32'); a = int(s.att * SR)
        if off > 0: a = max(a, int(.03 * SR))
        if a: e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2 if m > a else 1
        k = min(m, int(s.rel * SR)); e[m - k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 1.5
        return y * e[:, None] * (s.level / r * (.25 + .75 * v ** 1.4))

class Kit:
    def __init__(s, **k): s.F = {a: sorted(sum((glob.glob(C + '*/*/' + p) for p in (b if isinstance(b, list) else [b])), [])) for a, b in k.items()}; s.i = {}; assert all(s.F.values()), {a: len(b) for a, b in s.F.items()}
    def hit(s, a, v, dur=2.): i = s.i[a] = s.i.get(a, -1) + 1; x = wav(s.F[a][i % len(s.F[a])]); m = min(len(x), int(dur * SR)); y = x[:m] / (np.abs(x).max() + 1e-9) * v * .5; k = min(m, 4000); y = y.copy(); y[m - k:] *= np.linspace(1, 0, k)[:, None]; return y

class Stopa:
    """Une piste : on y pose des sons."""
    def __init__(s, sec): s.a = np.zeros((int(sec * SR), 2), 'float32')
    def put(s, t, y, g=1.):
        i = int(t * SR)
        if i < 0: y = y[-i:]; i = 0
        m = min(len(y), len(s.a) - i)
        if m > 0: s.a[i:i + m] += y[:m] * g

def gm(notes, prog, sec, bank=0, cc=(), sf2='/usr/share/sounds/sf2/FluidR3_GM.sf2', chan=0):
    """Une piste jouee par une banque General MIDI : notes = [(t, duree, midi, 0..1)], cc = [(t, controleur, valeur)]"""
    import mido
    E = [(t, 1, mido.Message('note_on', channel=chan, note=int(n), velocity=max(1, min(127, int(v * 127))))) for t, d, n, v in notes] + [(t + d, 0, mido.Message('note_off', channel=chan, note=int(n))) for t, d, n, v in notes] + [(t, -1, mido.Message('control_change', channel=chan, control=c, value=int(v))) for t, c, v in cc]
    M = mido.MidiFile(ticks_per_beat=960); T = mido.MidiTrack(); M.tracks.append(T); T.append(mido.MetaMessage('set_tempo', tempo=500000)); T.append(mido.Message('program_change', channel=chan, program=prog)); p = 0
    for t, _, m in sorted(E, key=lambda e: (e[0], e[1])): k = max(p, int(t * 1920)); T.append(m.copy(time=k - p)); p = k
    d = tempfile.mkdtemp(); M.save(d + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-g', '.6', '-R', '0', '-C', '0', '-r', str(SR), '-F', d + '/a.wav', sf2, d + '/a.mid'], check=True, capture_output=True); x, _ = sf.read(d + '/a.wav', dtype='float32'); y = np.zeros((int(sec * SR), 2), 'float32'); m = min(len(x), len(y)); y[:m] = x[:m]; return y

def sala(sec=1.7, pre=.018, jas=5200, seed=3):
    """La reverberation d'une salle en bois : premiers echos, puis une queue dont les aigus meurent plus vite."""
    r = np.random.default_rng(seed); n = int(sec * 1.5 * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); 
    for lo, hi, k in ((90, 400, 1.05), (400, 1600, 1.), (1600, 4200, .72), (4200, 11000, .42)):
        s = butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'); o += sosfilt(s, r.standard_normal((n, 2)), axis=0) * np.exp(-6.9 * t / (sec * k))[:, None] * (1 if hi < jas else .6)
    o *= np.minimum(1, t / .025)[:, None]
    for d, g in ((.011, .5), (.017, .42), (.023, .36), (.031, .3), (.041, .22)):
        for c in (0, 1): o[int((d + c * .0023) * SR), c] += g * 9
    o = np.vstack([np.zeros((int(pre * SR), 2)), o]); return (o / np.sqrt((o ** 2).sum(0).mean())).astype('float32')
def eq(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, 'highpass', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(1, hi, 'lowpass', fs=SR, output='sos'), x, axis=0)
    return x.astype('float32')
def pan(x, p):
    """p : -1 gauche, 1 droite ; on garde l'image stereo d'origine, resserree."""
    m = x.mean(1, keepdims=True); s = x * .45 + m * .55; a = (p + 1) * np.pi / 4; return s * np.array([np.cos(a), np.sin(a)], 'float32') * 1.414
def rms(x): e = np.convolve((x ** 2).mean(1), np.ones(4096) / 4096, 'same')[::1024]; return float(np.sqrt(e[e > e.max() * .02].mean() + 1e-12))
def mix(P, reverb, sec, out, lufs=-17.):
    """P = {nom: (piste, niveau dB voulu, panoramique, envoi reverb, (grave, aigu))} ; niveaux mesures, pas devines."""
    import pyloudnorm as pl
    d = np.zeros((int(sec * SR), 2), 'float32'); w = d.copy()
    for n, (x, db, p, r, b) in P.items(): x = eq(x[:len(d)], *b); x = pan(x, p) * (10 ** (db / 20) / rms(x)); d[:len(x)] += x; w[:len(x)] += x * r
    w = eq(w, 160, 7500); y = d + np.stack([fftconvolve(w[:, c], reverb[:, c])[:len(d)] for c in (0, 1)], 1); y = eq(y, 32); y = y + .42 * sosfilt(butter(1, 3800, 'highpass', fs=SR, output='sos'), y, axis=0).astype('float32')
    m = pl.Meter(SR); y *= 10 ** ((lufs - m.integrated_loudness(y)) / 20); a = np.abs(y); y = np.where(a > .7, np.sign(y) * (.7 + .25 * np.tanh((a - .7) / .25)), y); sf.write(out, y, SR, subtype='PCM_16'); print(out, 'duree', round(len(y) / SR, 1), 'LUFS', round(m.integrated_loudness(y), 1), 'crete', round(float(np.abs(y).max()), 2), 'adouci', round(float((a > .7).mean() * 100), 3), '%'); return y
