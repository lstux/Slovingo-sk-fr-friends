#!/usr/bin/env python3
"""Fabrique ../tatry.js (relief réel des Hautes Tatras) à partir d'une tuile SRTM/Sonny.

    python3 tools/tatry.py N49E020.hgt[.zip|.gz] [N49E019.hgt...]

Tuiles 1" (3601 points) ou 3" (1201). Source conseillée : https://sonny.4lima.de (CC BY 4.0).
Il faut numpy."""
import base64, gzip, heapq, json, math, pathlib, re, sys, zipfile
import numpy as np

N, SIDE = 512, 24000.0                     # grille et côté de la carte en mètres
LAT0, LON0 = 49.165, 20.155                # centre : entre Gerlach et Lomnický štít
# points de passage de la boucle (lat, lon) ; le tracé cherche ensuite les fonds de vallée
PASS = [(49.121, 20.063), (49.153, 20.079), (49.176, 20.088), (49.205, 20.070), (49.235, 20.100),
        (49.230, 20.190), (49.225, 20.240), (49.195, 20.232), (49.175, 20.220), (49.155, 20.170), (49.140, 20.110)]
# les lacs (lat, lon, rayon en mètres) : l'altitude seule ne les montre pas
LAKES = [(49.1225, 20.0605, 260), (49.1537, 20.0795, 180), (49.1793, 20.0607, 200), (49.1975, 20.0705, 270),
         (49.2093, 20.2225, 150), (49.1893, 20.2335, 110)]

def load(path):
    p = pathlib.Path(path)
    m = re.search(r'([NS])(\d\d)([EW])(\d{3})', p.name.upper())
    if not m: sys.exit(f'nom de tuile attendu, comme N49E020 : {p.name}')
    if p.suffix.lower() == '.zip':
        with zipfile.ZipFile(p) as z: raw = z.read(next(n for n in z.namelist() if n.lower().endswith('.hgt')))
    else: raw = gzip.decompress(p.read_bytes()) if p.suffix.lower() == '.gz' else p.read_bytes()
    n = int(math.isqrt(len(raw) // 2))
    a = np.frombuffer(raw, '>i2').reshape(n, n).astype(np.float32)
    a[a < -1000] = np.nan
    return (int(m[2]), int(m[4])), a

def main(files):
    tiles = dict(load(f) for f in files)
    mlat, mlon = 111200.0, 111320.0 * math.cos(math.radians(LAT0))
    xs = LON0 + ((np.arange(N) + .5) / N - .5) * SIDE / mlon      # x vers l'est
    ys = LAT0 - ((np.arange(N) + .5) / N - .5) * SIDE / mlat      # y vers le sud
    lon, lat = np.meshgrid(xs, ys)
    out = np.full((N, N), np.nan, np.float32)
    for (la, lo), a in tiles.items():
        n = a.shape[0] - 1
        u, v = (lon - lo) * n, (la + 1 - lat) * n
        ok = (u >= 0) & (u < n) & (v >= 0) & (v < n)
        i, j, fu, fv = v[ok].astype(int), u[ok].astype(int), u[ok] % 1, v[ok] % 1
        top = a[i, j] * (1 - fu) + a[i, j + 1] * fu
        bot = a[i + 1, j] * (1 - fu) + a[i + 1, j + 1] * fu
        out[ok] = top * (1 - fv) + bot * fv
    if np.isnan(out).mean() > .2: sys.exit('les tuiles ne couvrent pas les Hautes Tatras (il faut N49E020)')
    for row in out:                                              # petits trous : voisin de la même ligne
        bad = np.isnan(row)
        if bad.any() and not bad.all(): row[bad] = np.interp(np.flatnonzero(bad), np.flatnonzero(~bad), row[~bad])
    out = np.nan_to_num(out, nan=float(np.nanmedian(out)))
    lakes = []
    for la, lo, r in LAKES:                                      # cuvette mise à plat, au niveau du point le plus bas
        x = ((lo - LON0) * mlon / SIDE + .5) * N; y = (.5 - (la - LAT0) * mlat / SIDE) * N; rr = r * N / SIDE
        jj, ii = np.meshgrid(np.arange(N) + .5, np.arange(N) + .5)
        inside = np.hypot(jj - x, ii - y) <= rr
        out[inside] = np.percentile(out[inside], 10)
        lakes.append([round(x, 1), round(y, 1), round(rr, 1)])
    loop = route(out, mlat, mlon)
    data = base64.b64encode(np.round(out).astype('<i2').tobytes()).decode()
    dest = pathlib.Path(__file__).resolve().parent.parent / 'tatry.js'
    dest.write_text('// Relief : SRTM / Sonny (sonny.4lima.de), CC BY 4.0. Fabriqué par tools/tatry.py\n'
                    f'window.TATRY={json.dumps({"side": SIDE, "loop": loop, "lakes": lakes, "data": data})};\n')
    print(f'{dest} : {out.min():.0f} à {out.max():.0f} m, boucle de {len(loop)} points')

def route(h, mlat, mlon):
    """Boucle de moindre coût : monter coûte cher, l'altitude aussi."""
    step = 4; g = h[::step, ::step]; n = g.shape[0]; low = float(g.min())
    cost = 1 + ((g - low) / 300) ** 3
    def cell(la, lo):
        x = ((lo - LON0) * mlon / SIDE + .5) * n; y = (.5 - (la - LAT0) * mlat / SIDE) * n
        return min(n - 6, max(5, int(y))), min(n - 6, max(5, int(x)))
    pts = [cell(*p) for p in PASS]; full = []
    for a, b in zip(pts, pts[1:] + pts[:1]):
        best, prev, q = {a: 0}, {}, [(0, a)]
        while q:
            d, c = heapq.heappop(q)
            if c == b: break
            if d > best[c]: continue
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    m = (c[0] + dy, c[1] + dx)
                    if not (dy or dx) or not (3 <= m[0] < n - 3 and 3 <= m[1] < n - 3): continue
                    nd = d + math.hypot(dx, dy) * cost[m] + max(0, g[m] - g[c]) / 25
                    if nd < best.get(m, 1e18): best[m], prev[m] = nd, c; heapq.heappush(q, (nd, m))
        leg = [b]
        while leg[-1] != a: leg.append(prev[leg[-1]])
        full += leg[::-1][:-1]
    k = np.array([(x * step, y * step) for y, x in full], float)
    for _ in range(45): k = (np.roll(k, 1, 0) + k * 2 + np.roll(k, -1, 0)) / 4      # virages adoucis
    return [[round(float(x), 1), round(float(y), 1)] for x, y in k]

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
