// Le mode cadeau : Košice a Noel pour quelqu'un. window.DARCEK = { meno, slovo: [...], od } est pose par darcek.html (tools/darcek.py).
// Des paquets caches dans la ville, un survol au depart, un premier passant qui la reconnait (seule fois ou le prenom est dit), et un feu d'artifice a la fin.
import * as THREE from '../vendor/three.module.min.js';
import { lerp, clamp } from './svet.js';
import { buildVitanie } from './vitanie.js';

/** Le cadeau arrive par le nord : on traverse le marche, puis on descend la Hlavna jusqu'a la grande roue. Les paquets suivent ce trajet. */
export const START = [-180, -522], LOOK = [-150, -440];
const BALIKY = [
  { id: 'punc', p: [-160, -452], who: 'gab-bravo', line: ['Zimný punč! Pozor, je horúci.', 'Du punch d’hiver ! Attention, c’est chaud.'] },
  { id: 'vianocka', p: [-128, -340], who: 'andrea-bravo', line: ['Vianočka! Ešte je teplá.', 'Une brioche tressée ! Encore tiède.'] },
  { id: 'medovnik', p: [-84, -214], who: 'andrea-content', line: ['Medovníček v tvare srdca.', 'Un petit pain d’épices en forme de cœur.'] },
  { id: 'oblatky', p: [-60, -96], who: 'andrea-think', line: ['Oblátky s medom. Mňam!', 'Des oblátky au miel. Miam !'] },
  { id: 'ponozky', p: [-6, -8], who: 'gab-content', line: ['Teplé ponožky. Klasika!', 'Des chaussettes bien chaudes. Un classique !'] },
  { id: 'zvoncek', p: [12, 62], who: 'andrea-bravo', line: ['Zvonček pre šťastie!', 'Une clochette porte-bonheur !'] },
  { id: 'kapustnica', p: [40, 152], who: 'gab-bravo', line: ['Kapustnica! Ešte sa z nej parí.', 'De la kapustnica ! Elle fume encore.'] },
  { id: 'listok', p: [58, 222], who: 'gab-content', line: ['Malý kúsok Košíc na cestu.', 'Un petit morceau de Košice pour la route.'] },
];
export const SK = { 'Son coupé': 'Zvuk vypnutý', 'Son remis': 'Zvuk zapnutý', 'images/s': 'snímok/s', 'Léger': 'Ľahká', 'Beau': 'Pekná', 'Superbe': 'Nádherná', 'Cartes postales': 'Pohľadnice', 'Radio : ': 'Rádio: ', 'Radio éteinte': 'Rádio vypnuté', 'à trouver': 'zostáva nájsť', 'Toutes les cartes postales ! Výborne!': 'Máš všetky pohľadnice! Výborne!',
  'Mode photo : flèches pour voler, souris pour viser, molette pour zoomer, Entrée pour la photo, P pour sortir': 'Fotoaparát: šípkami lietaš, myšou mieriš, Enter odfotí, P skončí', 'Belle vue, mais il faut être près d’un lieu pour garder la carte postale.': 'Pekný výhľad! Pohľadnica sa uloží iba pri známom mieste.' };

/** Les passants de la version cadeau souhaitent la bonne annee. */
export const NOVY_ROK = { koledn: ['Šťastný nový rok!', 'Bonne année !'], koledn2: ['Všetko dobré do nového roka!', 'Tous nos vœux pour la nouvelle année !'], mikulas: ['Nech sa vám darí!', 'Que tout vous réussisse !'], veverz: ['Psst, to sú malé prekvapenia!', 'Chut, ce sont des petites surprises !'] };
/** Les bulles du renard se modifient dans bubliny.txt : une ligne = une bulle, « slovaque = francais » ; # devant = ignoree. */
export const BUBLINY = await fetch('bubliny.txt', { cache: 'no-store' }).then((r) => r.ok ? r.text() : '').then((t) => t[0] === '<' ? [] : t.replace(/^\uFEFF/, '').split(/\r?\n/).map((x) => x.trim()).filter((x) => x && x[0] !== '#').map((x) => { const i = x.indexOf('='), a = (i < 0 ? x : x.slice(0, i)).trim(), b = i < 0 ? '' : x.slice(i + 1).trim(), h = /^hasa\s*:\s*/i; return [h.test(a) ? 'andrea-content' : 'gab-content', a.replace(h, ''), b]; }).filter((x) => x[1])).catch(() => []);

export function buildGift({ W, scene, snd, say, big, store, onCount, walkers }) {
  const G = window.DARCEK, meno = G.meno, got = store.get('darceky', {}), Y = (x, z) => W.height(x, z);
  const HI = [['Šťastný nový rok!', 'Bonne année !'], ['Pozri, aké krásne sú Košice!', 'Regarde comme Košice est belle !'], ['Pozri, Dóm svieti!', 'Regarde, la cathédrale est illuminée !']]; let hi = 0;
  const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); };
  const dot = cnv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const luc = cnv(32, 128, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.sin(Math.PI * (x + .5) / w) ** 2 * (y / h) ** 1.6; im.data.set([255, 214, 120, 255 * a], (y * w + x) * 4); } g.putImageData(im, 0, 0); });

  // --- les paquets
  const house = (x, z, m) => W.solids.near(x, z).some((b) => { const c = Math.cos(b.a), s = Math.sin(b.a), u = x - b.x, v = z - b.z; return Math.abs(u * c + v * s) < b.w / 2 + m && Math.abs(v * c - u * s) < b.d / 2 + m; });
  const spot = ([X, Z]) => { let b = [X, Z], best = 1e9; for (let r = 0; r < 46; r += 1.5) for (let a = 0; a < 6.28; a += Math.max(.12, 1.5 / (r + 1))) { const x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, d = W.road(x, z); if (d > 1.4 || d < -3.4 || house(x, z, 1.6) || W.water(x, z) > -2 || W.trees.near(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 1.6)) continue; const s = r + Math.abs(d + .6) * 2; if (s < best) { best = s; b = [x, z]; } } return b; };
  const L = (c, e = .28) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e }), COL = [['#c8202f', '#ffd76a'], ['#1f6f4a', '#ffe9b0'], ['#f3e8d2', '#c8202f'], ['#23508f', '#ffd76a']], cube = new THREE.BoxGeometry(1, 1, 1), loop = new THREE.TorusGeometry(.19, .055, 8, 18);
  const list = BALIKY.map((q, i) => { const [x, z] = spot(q.p), g = new THREE.Group(), b = new THREE.Group(), [c1, c2] = COL[i % 4], m1 = L(c1), m2 = L(c2, .4), add = (geo, m, sx, sy, sz, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(px, py, pz); o.castShadow = true; b.add(o); return o; };
    add(cube, m1, 1.3, 1, 1.3, 0, .5, 0); add(cube, m1, 1.44, .26, 1.44, 0, 1.08, 0); add(cube, m2, .26, 1.02, 1.33, 0, .5, 0); add(cube, m2, 1.33, 1.02, .26, 0, .5, 0); add(cube, m2, .28, .28, 1.47, 0, 1.08, 0); add(cube, m2, 1.47, .28, .28, 0, 1.08, 0); for (const s of [-1, 1]) { const o = add(loop, m2, 1.25, 1, 1, s * .24, 1.4, 0); o.rotation.z = s * .5; }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffc65a, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(5); s.position.y = .9; const p = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 30, 14, 1, true).translate(0, 15, 0), new THREE.MeshBasicMaterial({ map: luc, color: 0xffc56a, transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    g.add(b, s, p); g.position.set(x, Y(x, z) + .1, z); g.visible = !got[q.id]; scene.add(g); return { ...q, x, z, g, b, s, off: 0 }; });
  const n = () => Object.keys(got).length; onCount(n(), list.length);

  // --- etincelles et feu d'artifice : une seule reserve de points
  const N = 4200, geo = new THREE.BufferGeometry(), P = new Float32Array(N * 3).fill(-999), C = new Float32Array(N * 3), V = new Float32Array(N * 3), T = new Float32Array(N), D = new Float32Array(N).fill(1), H = new Float32Array(N * 3), gr = new Float32Array(N); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); const mk = (size) => new THREE.PointsMaterial({ size, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), pts = new THREE.Points(geo, mk(2.6)); pts.frustumCulled = false; scene.add(pts); let k = 0; const col = new THREE.Color();
  const put = (x, y, z, vx, vy, vz, c, d, g) => { P.set([x, y, z], k * 3); V.set([vx, vy, vz], k * 3); col.set(c); H.set([col.r, col.g, col.b], k * 3); T[k] = D[k] = d; gr[k] = g; k = (k + 1) % N; };
  const burst = (x, y, z, r, cols, m, d = 2.2) => { for (let i = 0; i < m; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), q = r * (.75 + Math.random() * .3); put(x, y, z, Math.cos(a) * s * q, u * q, Math.sin(a) * s * q, cols[i % cols.length], d * (.7 + Math.random() * .5), 3.2); } };
  const FARBY = [['#ffb52e', '#ffe9a0'], ['#ff2f20', '#ffb52e'], ['#2f9bff', '#cfeaff'], ['#36d860', '#fff2c8'], ['#ff4fb0', '#ffd0ea']]; let pristal = false, hore = 0, show = 0, sklon = 1, next = 0, done = !!store.get('darceky_hotovo', 0), konec = 0;
  const vita = buildVitanie({ W, scene, meno, say, snd, walkers, start(d) { show = d; sklon = .55; next = 0; big(['Šťastný nový rok!', 'Bonne année !'], 9); }, more: () => show > 0 });
  const finale = () => { show = 46; sklon = 1; next = 0; done = true; store.set('darceky_hotovo', 1); big(['Šťastný nový rok!', 'Bonne année !'], 9); };

  // --- le survol du depart
  const cat = (A) => new THREE.CatmullRomCurve3(A.map((a) => new THREE.Vector3(...a)), false, 'centripetal'), st = W.stromcek || [-9, -24], e = (x, z, h) => [x, Y(x, z) + h, z]; let fl = 0; const FD = 15, path = cat([e(-6, 70, 46), e(-18, -60, 40), e(st[0] + 26, st[1] - 6, 30), e(-118, -335, 34), e(-176, -498, 16)]), aim = cat([e(-28, 40, 24), e(-30, 30, 20), e(st[0], st[1], 9), e(-132, -362, 6), e(-160, -462, 4)]), pp = new THREE.Vector3(), qq = new THREE.Vector3(), q0 = new THREE.Quaternion(), p0 = new THREE.Vector3();
  return {
    vita, list, get n() { return n(); }, get flying() { return fl > 0; }, fly() { fl = 1e-4; document.body.classList.add('let'); }, skip() { if (fl > 0 && fl < FD - 1.6) fl = FD - 1.6; }, finale,
    greet() { const g = HI[hi % HI.length]; hi++; return hi === 1 || hi % 2 ? g : null; },
    camera(dt, cam) { vita.camera(cam); hore = lerp(hore, show > 1 ? (innerWidth > innerHeight ? .2 : .13) * sklon : 0, Math.min(1, dt * .9)); if (hore > .002 && !fl) cam.rotateX(hore); if (!fl) return; fl += dt; const u = clamp(fl / FD, 0, 1), s = u * u * (3 - 2 * u); p0.copy(cam.position); q0.copy(cam.quaternion); path.getPoint(s, pp); aim.getPoint(s, qq); cam.position.copy(pp); cam.lookAt(qq); const b = clamp((fl - (FD - 2.6)) / 2.6, 0, 1), w = b * b * (3 - 2 * b); cam.position.lerp(p0, w); cam.quaternion.slerp(q0, w); if (u >= 1) { fl = 0; pristal = true; document.body.classList.remove('let'); this.landed?.(); } },
    update(dt, t, car) {
      vita.update(dt, car, !pristal);
      for (const [i, q] of list.entries()) { if (!q.g.visible) continue; const d = Math.hypot(car.x - q.x, car.z - q.z); if (q.off) { q.off -= dt; q.b.scale.setScalar(Math.max(.01, q.off * 1.6)); q.b.position.y += dt * 3; if (q.off <= 0) q.g.visible = false; continue; } q.b.rotation.y = t * .7 + i; q.b.position.y = .18 + .14 * Math.sin(t * 2 + i); q.s.material.opacity = .42 + .12 * Math.sin(t * 2.6 + i); if (d < 5.2 && !fl) { q.off = .6; got[q.id] = 1; store.set('darceky', got); burst(q.x, q.g.position.y + 1.4, q.z, 6, ['#ffd76a', '#ffffff', '#ff6a5a'], 130, 1.1); snd()?.zvuk('darcek', { v: .5 }); say([q.who, ...q.line], 6.5); onCount(n(), list.length); if (n() === list.length) konec = 7.5; } }
      if (konec > 0 && (konec -= dt) <= 0) finale();
      if (show > 0) { show -= dt; if ((next -= dt) < 0) { next = .35 + Math.random() * .75; const a = car.yaw + (Math.random() - .5) * (innerWidth > innerHeight ? 1.1 : .55), d = 95 + Math.random() * 65, x = car.x + Math.sin(a) * d, z = car.z + Math.cos(a) * d, y = car.y + 36 + Math.random() * 26; burst(x, y, z, 19 + Math.random() * 13, FARBY[Math.random() * FARBY.length | 0], 330, 2.7); setTimeout(() => snd()?.beep(58 + Math.random() * 20, .35, .22, 'sine'), 260); } }
      let any = false; for (let i = 0; i < N; i++) { if (T[i] <= 0) continue; any = true; T[i] -= dt; const j = i * 3, f = Math.exp(-dt * 1.1); V[j] *= f; V[j + 1] = V[j + 1] * f - gr[i] * dt; V[j + 2] *= f; P[j] += V[j] * dt; P[j + 1] += V[j + 1] * dt; P[j + 2] += V[j + 2] * dt; const a = Math.max(0, T[i] / D[i]); C[j] = H[j] * a; C[j + 1] = H[j + 1] * a; C[j + 2] = H[j + 2] * a; if (T[i] <= 0) P[j + 1] = -999; } if (any) { geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; }
    },
  };
}
