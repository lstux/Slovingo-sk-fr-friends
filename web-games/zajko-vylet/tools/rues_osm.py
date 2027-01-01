"""Remplace les rues d'une ville (relevees a l'origine sur des images de carte) par les vrais axes d'OpenStreetMap.
python3 web-games/zajko-vylet/tools/rues_osm.py ke|ba|tn|bo|po|or|spis export.json [--plan plan.jpg]
export.json : Overpass turbo, « donnees brutes », ways avec `out geom;`. Modifie data/<ville>/svet.json et cesty.png
(canal des rues seulement ; l'eau, les maisons, les arbres et le tram ne bougent pas ; les ponts du jeu
sont gardes tels quels, et a Bratislava les rails du tram viennent aussi d'OpenStreetMap). A relancer apres svet_<ville>.py,
puis preteky.py, et pour Bratislava import_ba_cela.py (les facades se calent sur les murs)."""
import collections, json, os, sys
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter
from scipy.spatial import cKDTree

RACINE = os.path.join(os.path.dirname(os.path.dirname(os.path.realpath(__file__))), 'data')
# origine du monde (lat, lon), metres par degre de longitude ; le cadrage se lit dans svet.json
VILLES = dict(ke=(48.7206, 21.2580, 73400), ba=(48.1425, 17.1075, 74270), tn=(48.894, 18.0425, 73190),
              bo=(48.779, 18.577, 73279), po=(48.9978, 21.2345, 72960), spis=(48.9996, 20.7684, 72950),
              **{'or': (49.2619, 19.3585, 72570)})
NATURE = ('or', 'spis')   # a la campagne : chemins de terre, grandes routes du jeu conservees
GARDE = ('most', 'dialnica', 'rychla')
MP, S = .8, 2


def ville(v):
    global D, LAT, LON, KX, X0, X1, Z0, Z1, MP, V
    V, D = v, os.path.join(RACINE, '' if v == 'spis' else v) + os.sep
    LAT, LON, KX = VILLES[v]
    d = json.load(open(D + 'svet.json'))
    MP = d['mpp']
    X0, Z0 = -d['ox'] * MP, -d['oy'] * MP
    X1, Z1 = X0 + d['w'] * MP, Z0 + d['h'] * MP


def xz(geometrie):
    return np.array([[(g['lon'] - LON) * KX, (LAT - g['lat']) * 111200] for g in geometrie])


def rails(E):
    """Les voies du tram, coupees au bord de la carte (les ponts et tunnels sont traites a part)."""
    out = []
    for e in E:
        t = e.get('tags', {})
        if e.get('type') != 'way' or t.get('railway') != 'tram' or t.get('bridge') or t.get('tunnel') or t.get('service'):
            continue
        p = xz(e['geometry'])
        p = p[(p[:, 0] > X0 + 2) & (p[:, 0] < X1 - 2) & (p[:, 1] > Z0 + 2) & (p[:, 1] < Z1 - 2)]
        if len(p) > 1:
            out.append([[round(float(x), 1), round(float(z), 1)] for x, z in p])
    return out
GRAND = ('motorway', 'trunk', 'primary', 'secondary', 'tertiary')


def genre(t):
    """(genre du jeu, largeur en metres) ou None si la voiture n'a rien a y faire."""
    h = t.get('highway', '')
    if t.get('area') == 'yes' or t.get('bridge') and t.get('name') in ('Most SNP', 'Starý most') or t.get('tunnel') in ('yes', 'building_passage') or t.get('layer', '0').startswith('-'):
        return None
    if V in NATURE:
        b = h.replace('_link', '')
        if b in ('primary', 'trunk'):
            return 'hlavna', 7.4
        if b in ('secondary', 'tertiary'):
            return 'cesta', 6.
        if b in ('residential', 'unclassified', 'living_street'):
            return 'ulica', 5.2
        return None   # autoroute : celle du jeu reste ; chemins et dessertes : voir piste()
    voies = int(t['lanes']) if t.get('lanes', '').isdigit() else 0
    sens = t.get('oneway') in ('yes', '-1')
    if h.replace('_link', '') in GRAND:
        return 'hlavna', min(11., max(5., voies * 3.)) if voies else (5.4 if sens else 6.6)
    if h in ('residential', 'unclassified', 'living_street'):
        return 'ulica', max(4.6, min(8., voies * 2.8)) if voies else (4.8 if sens else 5.6)
    if h == 'pedestrian':
        return 'pesia', 5.4
    if h == 'service' and t.get('service') not in ('driveway', 'parking_aisle', 'drive-through'):
        return 'sluzba', 3.8
    return None


def piste(v, e, suivi):
    """Les chemins et dessertes que la course empruntait deja : tour du parc a Bojnice, campagne d'Orava et de Spis."""
    h = e.get('tags', {}).get('highway')
    if v == 'bo' and h == 'track':
        p = xz(e['geometry'])
        return ('ulica', 4.4) if ((p > [-560, -260]) & (p < [60, 60])).all(axis=1).mean() > .6 else None
    if v in NATURE and h in ('track', 'service') and e['tags'].get('service') not in ('driveway', 'parking_aisle'):
        if (suivi.query(echantillons(xz(e['geometry']), 5.))[0] < 30).mean() > .6:
            return ('polna', 3.2) if h == 'track' else ('ulica', 4.4)
    return None


def murs():
    d = json.load(open(D + 'svet.json'))
    if not os.path.exists(D + 'domy.bin'):   # Orava et Spis : les maisons sont des rectangles : centre, cotes, angle
        out = []
        for x, z, w, h, a in d['bat']:
            u, v = np.array([np.cos(a), np.sin(a)]) * w / 2, np.array([-np.sin(a), np.cos(a)]) * h / 2
            q = [np.array([x, z]) + i * u + j * v for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            out += [np.r_[q[i], q[i - 1]] for i in range(4)]
        return np.array(out)
    a = np.frombuffer(open(D + 'domy.bin', 'rb').read(), np.int16, d['nw'] * 9).reshape(-1, 9).astype(float)
    return a[:, 1:5] * .05


def echantillons(p, pas=1.):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    t = np.linspace(0, s[-1], max(2, int(s[-1] / pas) + 1))
    return np.c_[np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])]


def ecarte(p, mur, arbre, marge=2.4):
    """Pousse l'axe loin des murs qui le serrent (les maisons sont a un metre ou deux pres). Les bouts ne bougent pas."""
    q = echantillons(p, 3.)
    if arbre.query(q)[0].min() >= marge or len(q) < 3:
        return p
    for _ in range(6):
        d, i = arbre.query(q)
        v = q - mur[i]
        pousse = v / np.maximum(d, .1)[:, None] * np.maximum(0, marge - d)[:, None] * .6
        pousse[0] = pousse[-1] = 0
        q = q + pousse
        q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
    return cv2.approxPolyDP(q.astype(np.float32).reshape(-1, 1, 2), .25, False).reshape(-1, 2).astype(float)


def degage(roads, marge=2.3):
    """La ou des maisons serrent encore une rue au point de la boucher, on recule leurs murs et leurs toits."""
    d = json.load(open(D + 'svet.json'))
    b = np.frombuffer(open(D + 'domy.bin', 'rb').read(), np.int16).copy()
    w, t = b[:d['nw'] * 9].reshape(-1, 9), b[d['nw'] * 9:d['nw'] * 9 + d['nt'] * 10].reshape(-1, 10)
    mur = w[:, 1:5].astype(float) * .05
    arbre = cKDTree(np.vstack([echantillons(np.array([[a, b_], [c, e]]), .25) for a, b_, c, e in mur]))
    axe = []
    for r in roads:
        if r['k'] == 'sluzba':
            continue
        q = echantillons(np.array(r['p']), .25)
        serre = q[arbre.query(q)[0] < 1.1]
        if len(serre) > 8:   # au moins deux metres de rue
            axe.append(q[cKDTree(serre).query(q)[0] < 6])
    if not axe:
        return 0
    axe = np.vstack(axe)
    A, n = cKDTree(axe), 0
    for bloc, colonnes in ((w, (1, 3)), (t, (1, 4, 7))):
        for c in colonnes:
            v = bloc[:, c:c + 2].astype(float) * .05
            dist, i = A.query(v)
            k = np.nonzero((dist < marge) & (dist > .05))[0]
            bloc[k, c:c + 2] = np.round((axe[i[k]] + (v[k] - axe[i[k]]) / dist[k, None] * marge) / .05).astype(np.int16)
            n += len(k)
    open(D + 'domy.bin', 'wb').write(b.tobytes())
    return n


def grand_reseau(roads):
    """Les bouts de rues qui appartiennent au grand reseau (pas aux petits morceaux isoles)."""
    chef = {}

    def racine(a):
        while chef.setdefault(a, a) != a:
            chef[a] = chef[chef[a]]
            a = chef[a]
        return a

    for r in roads:
        chef[racine(tuple(r['p'][0]))] = racine(tuple(r['p'][-1]))
    taille = collections.Counter(racine(tuple(r['p'][0])) for r in roads)   # une rive = un reseau a elle toute seule
    return [q for r in roads for q in (r['p'][0], r['p'][-1]) if taille[racine(tuple(q))] > 15]


def hors_toits(roads):
    """Coupe les bouts de rue qui passent sous un toit (passages) : on y apparaissait a l'interieur de la maison."""
    d = json.load(open(D + 'svet.json'))
    t = np.frombuffer(open(D + 'domy.bin', 'rb').read(), np.int16)[d['nw'] * 9:][:d['nt'] * 10].reshape(-1, 10)
    K = 2
    m = np.zeros((int((Z1 - Z0) * K), int((X1 - X0) * K)), np.uint8)
    for toit in t.astype(float):
        cv2.fillConvexPoly(m, np.round((toit[[1, 2, 4, 5, 7, 8]].reshape(3, 2) * .05 - [X0, Z0]) * K).astype(np.int32), 1)
    m = cv2.erode(m, np.ones((5, 5)))   # un metre de marge pour les avant-toits
    out = []
    for r in roads:
        if r['k'] == 'most' or r.get('fixe'):
            out.append(r)
            continue
        q = echantillons(np.array(r['p']), .5)
        ix = ((q - [X0, Z0]) * K).astype(int)
        dessous = m[np.clip(ix[:, 1], 0, m.shape[0] - 1), np.clip(ix[:, 0], 0, m.shape[1] - 1)] > 0
        if dessous.sum() < 6:   # moins de trois metres : un avant-toit, on garde
            out.append(r)
            continue
        libre = np.nonzero(~dessous)[0]
        for bout in np.split(libre, np.nonzero(np.diff(libre) > 1)[0] + 1):
            if len(bout) > 6:
                s_ = cv2.approxPolyDP(q[bout].astype(np.float32).reshape(-1, 1, 2), .25, False).reshape(-1, 2)
                out.append(dict(r, p=[[round(float(x), 1), round(float(z), 1)] for x, z in s_]))
    return out


def main():
    v, export = sys.argv[1], sys.argv[2]
    ville(v)
    TOUT = json.load(open(export))['elements']
    avant = json.load(open(D + 'svet.json'))['roads']
    trace = json.load(open(os.path.join(RACINE, 'preteky.json')))[v]['p']
    suivi = cKDTree(np.vstack([echantillons(np.array([q[:2] for q in l], float), 3.)
                               for l in [trace] + [r['p'] for r in avant if r['k'] == 'polna']]))
    G = {}
    for e in TOUT:
        if e.get('type') == 'way':
            g = genre(e.get('tags', {})) or piste(v, e, suivi)
            if g:
                G[e['id']] = g
    E = [e for e in TOUT if e.get('type') == 'way' and e['id'] in G]
    usage = collections.Counter(n for e in E for n in e['nodes'])
    mur = murs()
    mur_pts = np.vstack([echantillons(np.array([[a, b], [c, e]]), .5) for a, b, c, e in mur])
    arbre = cKDTree(mur_pts)
    roads = []
    for e in E:
        k, w = G[e['id']]
        p = xz(e['geometry'])
        # une voie est coupee a chaque carrefour : le pilote et les courses ne tournent qu'aux bouts
        coupes = [0] + [i for i in range(1, len(p) - 1) if usage[e['nodes'][i]] > 1] + [len(p) - 1]
        for a, b in zip(coupes, coupes[1:]):
            q = p[a:b + 1]
            dedans = (q[:, 0] > X0 + 2) & (q[:, 0] < X1 - 2) & (q[:, 1] > Z0 + 2) & (q[:, 1] < Z1 - 2)
            if len(q) < 2 or not dedans.all():
                q = q[dedans]
                if len(q) < 2:
                    continue
            q = ecarte(q, mur_pts, arbre)
            # jamais plus large que la place entre les maisons (les murs viennent de l'image, a un metre pres)
            place = 2 * np.percentile(arbre.query(echantillons(q))[0], 12) - .3
            roads.append(dict(k=k, w=round(float(max(3.4, min(w, place))), 1),
                              p=[[round(float(x), 1), round(float(z), 1)] for x, z in q]))

    d = json.load(open(D + 'svet.json'))
    anciennes = d['roads']
    ponts = [r for r in anciennes if r['k'] in GARDE]
    # Trencin : la place pietonne et la montee du chateau, tracees a la main (le relief est taille pour elles), restent
    main_ = [r for r in anciennes if r.get('fixe')] or anciennes[len(anciennes) - {'tn': 2, 'bo': 1}.get(v, 0):]
    for r in main_:
        r['fixe'] = 1
    # les ponts d'OpenStreetMap qui doublent un pont du jeu s'effacent devant lui
    if v not in ('ke', 'ba'):
        lots = [echantillons(np.array(r['p'], float)[:, :2]) for r in ponts]
        sur, bouts_ = cKDTree(np.vstack(lots)), np.cumsum([len(q) for q in lots])
        bout = set(np.r_[0, bouts_[:-1], bouts_ - 1].tolist())
        garde = []
        for r in roads:
            q = echantillons(np.array(r['p']))
            dist, i = sur.query(q)
            if dist.mean() >= 14:
                garde.append(r)
                continue
            # ce qui depasse du bout du pont (le pont d'OpenStreetMap est plus long que le notre) reste
            dehors = np.nonzero([d_ > 2 and j in bout for d_, j in zip(dist, i)])[0]
            for m in np.split(dehors, np.nonzero(np.diff(dehors) > 1)[0] + 1):
                if len(m) > 5:
                    garde.append(dict(r, p=[[round(float(x), 1), round(float(z), 1)] for x, z in q[m[0]:m[-1] + 1:4].tolist() + [q[m[-1]].tolist()]]))
        roads = garde
    # chaque bout de pont rejoint le bout de rue le plus proche par une petite bretelle, sinon on finit dans l'herbe
    # la ou la course passait sans rue d'OpenStreetMap a moins de 12 m (calvaire, chateau), on garde son trace
    if v in ('po', 'or', 'spis'):
        q = echantillons(np.array([p_[:2] for p_ in trace], float), 3.)
        pres = cKDTree(np.vstack([echantillons(np.array(r['p'], float)[:, :2]) for r in ponts + roads]))
        loin = np.nonzero(pres.query(q)[0] > 12)[0]
        for m in np.split(loin, np.nonzero(np.diff(loin) > 3)[0] + 1):
            if len(m) < 5:
                continue
            a, b = max(0, m[0] - 5), min(len(q) - 1, m[-1] + 5)
            bout = cv2.approxPolyDP(q[a:b + 1].astype(np.float32).reshape(-1, 1, 2), .4, False).reshape(-1, 2)
            main_.append(dict(k='polna' if v in NATURE else 'ulica', w=3.6 if v in NATURE else 5.4, fixe=1,
                              p=[[round(float(x), 1), round(float(z), 1)] for x, z in bout]))
        print('bouts de course gardes', len(main_))
    bouts = np.array(grand_reseau(roads))
    for pont in [r for r in ponts if r['k'] == 'most']:
        for q in (pont['p'][0], pont['p'][-1]):
            dist = np.hypot(*(bouts - q).T)
            if 1 < dist.min() < 35:
                roads.append(dict(k='ulica', w=6.0, p=[list(q), bouts[dist.argmin()].tolist()]))
    d['roads'] = ponts + main_ + roads
    if v == 'ba':
        d['tram'] = rails(TOUT)
    json.dump(d, open(D + 'svet.json', 'w'), separators=(',', ':'), ensure_ascii=False)

    if not os.path.exists(D + 'domy.bin'):
        axe = cKDTree(np.vstack([echantillons(np.array(r['p']), 1.) for r in roads]))
        n = len(d['bat'])
        d['bat'] = [b for b in d['bat'] if axe.query(b[:2])[0] > min(b[2], b[3]) / 2 + 2.5]
        print('maisons retirees des rues', n - len(d['bat']))
    else:
        print('sommets de maisons recules', degage(roads))
        d['roads'] = hors_toits(d['roads'])
    roads = [r for r in d['roads'] if r['k'] != 'most']
    json.dump(d, open(D + 'svet.json', 'w'), separators=(',', ':'), ensure_ascii=False)

    W, H = round((X1 - X0) / MP), round((Z1 - Z0) / MP)
    img = cv2.imread(D + 'cesty.png')
    # canal 2 : les routes ; canal 1, a la campagne seulement : les chemins de terre
    couches = [(2, [r for r in roads if r['k'] != 'polna' or v not in NATURE])]
    if v in NATURE:
        couches.append((1, [r for r in roads if r['k'] == 'polna']))
    for canal, lot in couches:
     m = np.zeros((H * S, W * S), np.uint8)
     for r in lot:
        px = (np.array(r['p']) - [X0, Z0]) / MP * S * 8
        cv2.polylines(m, [np.round(px).astype(np.int32)], False, 1, max(1, round(r['w'] / MP * S)), cv2.LINE_8, 3)
     # deux chaussees cote a cote laissaient entre elles un ruban de paves en zigzag : on bouche les interstices (< 6 m)
     k = round(6 / MP * S) | 1
     m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
     sd = gaussian_filter(edt(m) - edt(1 - m), 2)
     sd = cv2.resize(sd.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA) * MP / 2
     img[:, :, canal] = np.clip(128 + sd * 127 / 8., 0, 255).astype(np.uint8)
    cv2.imwrite(D + 'cesty.png', img, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(len(anciennes), 'rues avant,', len(roads), 'apres', collections.Counter(r['k'] for r in roads))

    if '--plan' in sys.argv:
        K = 2.
        im = np.full((int((Z1 - Z0) * K), int((X1 - X0) * K), 3), 255, np.uint8)
        px = lambda q: np.round((np.array(q) - [X0, Z0]) * K).astype(np.int32)
        for a, b, c, e in mur:
            cv2.line(im, tuple(px([a, b])), tuple(px([c, e])), (150, 150, 150), 1)
        for lot, coul in ((anciennes, (230, 160, 60)), (roads, (40, 40, 220))):
            for r in lot:
                cv2.polylines(im, [px(r['p'])], False, coul, 2)
        cv2.imwrite(sys.argv[sys.argv.index('--plan') + 1], im)


if __name__ == '__main__':
    main()
