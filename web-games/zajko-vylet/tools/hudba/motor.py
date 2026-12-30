"""Deux moteurs en boucles parfaites, un modele d'echappement ecrit pour le jeu.
Chaque explosion est une bouffee de pression ; elle passe par sa tubulure (longueurs inegales), le collecteur, la ligne (une colonne d'air qui resonne), le pot (qui mange les aigus) et la sortie.
Tout est calcule dans le domaine des frequences sur un nombre entier de cycles : la boucle se referme toute seule."""
import numpy as np, json, subprocess, os, soundfile as sf
SR = 32000; Cz = 480.   # vitesse du son dans les gaz chauds
AUTA = dict(
    # le cabriolet : quatre cylindres tranquille, gros silencieux
    kabrio=dict(cyl=4, rpm=(800, 1150, 1600, 2150, 2800, 3550, 4400, 5300), runner=(.34, .39, .36, .42), pipe=(2.6, .55), muf=((.42, .30), (.55, .22)), cut=260, cutl=520, tilt=.15, tick=.022, air=.035, dur=.30, ruz=.07, intake=(118, 2.2, .35), sat=.8),
    # la ZajkaMobile : six cylindres, ligne courte, presque pas de pot
    zajka=dict(cyl=6, rpm=(1100, 1700, 2500, 3500, 4600, 5800, 7000, 8200), runner=(.46, .55, .48, .58, .50, .62), pipe=(1.55, .5), muf=((.22, .22),), tilt=.5, cut=650, cutl=1750, tick=.008, air=.018, dur=.24, ruz=.03, intake=(210, 1.4, .3), sat=1.5))
def slucka(c, rpm, plyn, seed):
    r = np.random.default_rng(seed); cyc = 120 / rpm; k = max(6, int(round(1.7 / cyc))); n = int(round(k * cyc * SR)); T = n / k; N = c['cyl']; f = np.fft.rfftfreq(n, 1 / SR); w = 2j * np.pi * f; x = (rpm - c['rpm'][0]) / (c['rpm'][-1] - c['rpm'][0]); Y = np.zeros(len(f), complex); tok = np.zeros(n)
    amp = 1 + r.normal(0, c['ruz'] * (1.8 - x) * (1.5 if not plyn else 1), (k, N)); jit = r.normal(0, (.004 if N == 4 else .002) * (1.4 - x), (k, N))
    for z in range(N):
        s = np.zeros(n)
        for q in range(k):   # une bouffee : la soupape s'ouvre (raide), la pression tombe, puis un petit creux
            t0 = (q + (z + jit[q, z]) / N) * T; m = int(T * c['dur'] * 2.2); i = np.arange(m); u = (i + 1 - (t0 % 1)) / (T * c['dur']); a = .045 if plyn else .11; p = np.where(u > 0, (1 - np.exp(-u / a)) * np.exp(-u * (3.4 if plyn else 2.6)) - .20 * np.exp(-((u - 1.05) / .33) ** 2), 0); s[(int(t0) + i) % n] += p * amp[q, z] * (1 if plyn else .42)
        tok += s; d = c['runner'][z] / Cz; Rn = .42 * np.exp(-(f / 2600) ** 2); Y += np.fft.rfft(s) * np.exp(-w * d) / (1 + Rn * np.exp(-2 * w * d))
    # le souffle des gaz, module par les bouffees
    e = np.clip(tok, 0, None); e /= e.max() + 1e-9; b = np.fft.rfft(r.standard_normal(n) * (e ** .8) * (1 if plyn else .5)); b *= 1 / (1 + (400 / np.maximum(f, 1)) ** 2) / (1 + (f / 3800) ** 2); Y += b * c['air'] * np.abs(np.fft.rfft(tok)).max() / (np.abs(b).max() + 1e-9) * (.35 + .9 * x)
    # la ligne : une colonne d'air ouverte au bout, puis les chambres du pot
    L, g = c['pipe']; d = L / Cz; loss = g * np.exp(-(f / 1700) ** 1.2); H = 1 / (1 + loss * np.exp(-2 * w * d))
    for l, g in c['muf']: H *= (1 + g) / (1 + g * np.exp(-2 * w * l / Cz)) * .8
    fc = c['cutl'] if plyn else c['cut'] * 1.35; fc *= .75 + .7 * x; H *= 1 / np.sqrt(1 + (f / fc) ** 4) * (f / np.sqrt(f ** 2 + 70 ** 2)) ** 1.2 * (1 + f / 350) ** c['tilt']; Y = Y * H
    # l'admission : un souffle grave qui chante au rythme des explosions
    fi, q, a = c['intake']; fr = f / fi; Hi = 1 / np.sqrt((1 - fr ** 2) ** 2 + (fr / q) ** 2 + 1e-6); I = np.fft.rfft(np.roll(tok, int(T * .31))) * Hi / (1 + (f / 900) ** 2); Y += I * a * (1 if plyn else .25) * np.sqrt((np.abs(Y) ** 2).sum() / ((np.abs(I) ** 2).sum() + 1e-9)) * .8
    y = np.fft.irfft(Y, n); y -= y.mean(); y /= np.sqrt((y ** 2).mean()); y = np.tanh(y * .33 * c['sat']) / (.33 * c['sat'])   # l'echappement sature un peu
    # la mecanique : soupapes et chaine, tout doux
    tk = np.zeros(n); 
    for q in range(k * N * 2): i = int((q + r.normal(0, .02)) * T / N / 2) % n; m = int(.004 * SR); tk[(i + np.arange(m)) % n] += r.standard_normal(m) * np.exp(-np.arange(m) / (m * .22)) * r.uniform(.6, 1)
    K_ = np.fft.rfft(tk); K_ *= (f / 2600) ** 2 / ((1 - (f / 2600) ** 2) ** 2 + (f / 2600 / .9) ** 2 + 1e-6); tk = np.fft.irfft(K_, n); tk /= np.sqrt((tk ** 2).mean()) + 1e-9; y = y + tk * c['tick']
    return y / np.sqrt((y ** 2).mean())
def vsetko(out):
    J = {}
    for n, c in AUTA.items():
        P = []; t = 0; M = []
        for i, rpm in enumerate(c['rpm']):
            for g in (1, 0):
                y = slucka(c, rpm, g, 11 + i * 2 + g); L = len(y); pre = int(.12 * SR); z = np.concatenate([y[-pre:], y, y[:pre * 2]]) * (.16 if g else .11); fa = 400; z[:fa] *= np.linspace(0, 1, fa); z[-fa:] *= np.linspace(1, 0, fa); M.append([rpm, g, round(t + pre / SR, 5), L / SR]); P.append(z); t += len(z) / SR
        x = np.concatenate(P); sf.write(f'/tmp/{n}.wav', x, SR); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'/tmp/{n}.wav', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', f'{out}/{n}.mp3'], check=True); J[n] = M; print(n, round(t, 1), 's', os.path.getsize(f'{out}/{n}.mp3') // 1000, 'ko', 'crete', round(float(np.abs(x).max()), 2))
    json.dump(J, open(f'{out}/motor.json', 'w'), separators=(',', ':'))
def ukazka(n, wav):
    """Une montee en regime avec passages de vitesse, melangee comme dans le jeu, pour l'ecouter a part."""
    c = AUTA[n]; R = c['rpm']; S = {(i, g): slucka(c, r, g, 11 + i * 2 + g) for i, r in enumerate(R) for g in (0, 1)}; T = 15; m = T * SR; t = np.arange(m) / SR; rpm = np.zeros(m); gas = np.ones(m); top = R[-1] * .97; g = 0; r = float(R[0]); lim = [(0, 1.2, R[0], R[0], 0)]; a = 1.2
    for k, (d, lo) in enumerate(((1.7, .30), (1.9, .52), (2.2, .64), (2.6, .72))): lim.append((a, a + d, lo * top, top, 1)); a += d + .13
    lim += [(a, a + 2.6, top * .95, top * .45, 0), (a + 2.6, T, top * .45, R[0], 0)]
    for x0, x1, r0, r1, gg in lim: q = (t >= x0) & (t < x1); rpm[q] = r0 + (r1 - r0) * (np.clip((t[q] - x0) / (x1 - x0), 0, 1)) ** .8; gas[q] = gg
    rpm[rpm == 0] = top * .7; k = np.ones(1600) / 1600; rpm = np.convolve(np.pad(rpm, 800, 'edge'), k, 'same')[800:-800]; gas = np.clip(np.convolve(np.pad(gas, 800, 'edge'), k, 'same')[800:-800], 0, 1); o = np.zeros(m)
    for (i, g), y in S.items():
        ph = np.cumsum(rpm / R[i]) % len(y); j = ph.astype(int); u = ph - j; v = y[j] * (1 - u) + y[(j + 1) % len(y)] * u; l = np.log(rpm); lo = np.log(R[i - 1]) if i else -9; hi = np.log(R[i + 1]) if i < len(R) - 1 else 99; me = np.log(R[i]); w = np.where(l < me, np.clip((l - lo) / (me - lo), 0, 1), np.clip((hi - l) / (hi - me), 0, 1)) ** .5; o += v * w * (gas ** .5 if g else .62 * (1 - gas) ** .5)
    o *= .13; e = np.ones(m); e[-8000:] = np.linspace(1, 0, 8000); sf.write(wav, o * e, SR); return o, rpm
if __name__ == '__main__':
    import sys; vsetko(sys.argv[1])
