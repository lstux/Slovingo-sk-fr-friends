// La Hlavná de Košice : les deux anciennes voies (data/ke_trat.json) et une vieille électrique à deux postes de conduite qui fait la navette.
// Elle descend par une voie, remonte par l'autre, sonne et attend quand Zajko lui coupe la route.
import * as THREE from '../vendor/three.module.min.js';

const L = 9.6, W2 = 1.15;   // longueur et demi-largeur de la voiture

export async function buildTrat(W, scene, lampes = []) {
  const d = await (await fetch(`data/${W.K.trat}.json`)).json(), zima = !!W.K.zima;
  rails(W, scene, [d.a, d.b], zima);
  // les lampadaires poses au hasard sur une voie font un pas de cote
  for (const o of lampes) for (const l of [d.a, d.b]) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1, u = ((o.x - a[0]) * dx + (o.z - a[1]) * dz) / (n * n), e = ((o.x - a[0]) * -dz + (o.z - a[1]) * dx) / n; if (u >= 0 && u <= 1 && Math.abs(e) < 1.7) { const m = 1.9 * (Math.sign(e) || 1) - e; o.x += -dz / n * m; o.z += dx / n * m; } }
  // le circuit : la voie a vers le sud, puis la voie b vers le nord
  const P = [...d.a, ...d.b.slice(0, -1).reverse()], Ls = [0]; for (let i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const Lt = Ls.at(-1), mid = Ls[d.a.length - 1], at = (s) => { s = Math.max(0, Math.min(Lt, s)); let i = 1; while (i < P.length - 1 && Ls[i] < s) i++; const t = (s - Ls[i - 1]) / (Ls[i] - Ls[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
  const tram = vuz(zima); scene.add(tram);
  // au depart, elle remonte la rue depuis le sud de la cathedrale : on la voit vite
  let s = mid; while (s < Lt && at(s)[1] > 190) s += 2;
  let wait = 0, bell = 0, v = 0, last = null; const old = W.flag;
  W.tram = tram; W.flag = (t, car, cam) => {
    old?.(t, car, cam); const dt = last === null ? 0 : Math.max(0, Math.min(.1, t - last)); last = t;
    tram.visible = !W.preteky;
    const A = at(s - 3.2), B = at(s + 3.2), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, X = (A[0] + B[0]) / 2, Z = (A[1] + B[1]) / 2;
    const yA = W.height(A[0], A[1]), yB = W.height(B[0], B[1]), Y = (yA + yB) / 2;
    tram.position.set(X, Y + .05, Z); tram.rotation.set(0, Math.atan2(-uz, ux), Math.atan2(yB - yA, l), 'YXZ');
    let free = true;
    if (car && !W.preteky && Math.abs(car.y - Y) < 4) {
      const a = (car.x - X) * ux + (car.z - Z) * uz, b = -(car.x - X) * uz + (car.z - Z) * ux;
      if (Math.abs(b) < W2 + 1.1 && a > 0 && a < L / 2 + 11) free = false;
      const ha = L / 2 + 1.2, hb = W2 + .9;   // on ne traverse pas un tram
      if (Math.abs(a) < ha && Math.abs(b) < hb) { if (ha - Math.abs(a) < hb - Math.abs(b)) { const m = (ha - Math.abs(a)) * (Math.sign(a) || 1); car.x += ux * m; car.z += uz * m; car.vx *= .8; car.vz *= .8; } else { const m = (hb - Math.abs(b)) * (Math.sign(b) || 1); car.x += -uz * m; car.z += ux * m; car.vx *= .97; car.vz *= .97; } }
    }
    bell -= dt;
    const ring = (n) => { if (bell > 0 || !car || !tram.visible) return; const dx = X - car.x, dz = Z - car.z, r = Math.hypot(dx, dz); if (r < 70) { W.cink = { side: Math.sign(dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)), v: Math.min(1, 18 / (r + 6)) }; bell = n; } };
    if (!free) ring(2.5);
    // sur la vraie Hlavna il n'en passe pas d'ordinaire : le renard le fait remarquer quand on le croise
    if (car && !W.preteky && Math.hypot(X - car.x, Z - car.z) < 22 && t - (W.videl ?? -1e9) > 90) { W.videl = t; W.potkal = true; }
    const end = s < mid ? mid : Lt, stop = !free || wait > 0;
    v += ((stop ? 0 : Math.min(6, 1.2 + (end - s) * .25)) - v) * Math.min(1, dt * (free ? .8 : 5));
    if (wait > 0) { wait -= dt; if (wait <= 0) ring(4); } else { s += v * dt; if (s >= end - .3) { s = end >= Lt - .1 ? 0 : mid; wait = 7; v = 0; } }
  };
  W.flag(0);
}

/** Les rails : deux filets d'acier à fleur de pavés, écartement 1,435 m, sur une bande un peu plus sombre. */
function rails(W, scene, voies, zima) {
  const pos = [], col = [], ix = [];
  const strip = (P, o, w, h, c) => { const k = new THREE.Color(c), b = pos.length / 3; P.forEach(([x, z], i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, nz = (B[0] - A[0]) / l; for (const q of [-w, w]) { const X = x + nx * (o + q), Z = z + nz * (o + q); pos.push(X, W.height(X, Z) + h, Z); col.push(k.r, k.g, k.b); } if (i) { const q = b + i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } }); };
  for (const l of voies) { const P = []; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P.push(l.at(-1));
    for (const q of [-.72, .72]) { strip(P, q, .22, .045, zima ? '#7d8794' : '#8f887c'); strip(P, q, .11, .06, '#4a4a4c'); strip(P, q, .045, .07, zima ? '#aeb9c6' : '#c9cdd0'); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m);
}

/** La voiture : caisse verte à filets dorés, baies crème, toit à lanterneau et perche. Les peintures sont faites ici, au canvas. */
function vuz(zima) {
  const tram = new THREE.Group(), lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t, emissive: zima ? 0x1c1a12 : 0x000000, emissiveMap: zima ? t : null }); };
  const GREEN = '#1f4a38', GOLD = '#d9b45a', CREAM = '#ece3c8', glass = (g, x, y, w, h) => { g.fillStyle = CREAM; g.fillRect(x - 5, y - 5, w + 10, h + 10); const k = g.createLinearGradient(x, y, x + w, y + h); k.addColorStop(0, zima ? '#ffe9a8' : '#8fb0c4'); k.addColorStop(1, zima ? '#e8b25c' : '#34495c'); g.fillStyle = k; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + w * .12, y); g.lineTo(x + w * .34, y); g.lineTo(x + w * .12, y + h * .55); g.fill(); };
  const panel = (g, x, y, w, h) => { g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, w - 14, h - 14); };
  const bok = paint(1024, 270, (g, w, h) => { g.fillStyle = GREEN; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 34 + i * 162; glass(g, x + 14, 30, 118, 112); g.fillStyle = CREAM; g.fillRect(x + 14, 60, 118, 6); } g.fillStyle = GOLD; g.fillRect(0, 160, w, 5); panel(g, 10, 170, 250, 92); panel(g, 764, 170, 250, 92); panel(g, 270, 170, 484, 92); g.fillStyle = GOLD; g.font = '800 54px "Baloo 2",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CASSOVIA', w / 2, 219); });
  const celo = paint(256, 270, (g, w, h) => { g.fillStyle = GREEN; g.fillRect(0, 0, w, h); glass(g, 18, 34, 46, 108); glass(g, 80, 30, 96, 108); glass(g, 192, 34, 46, 108); g.fillStyle = GOLD; g.fillRect(0, 160, w, 5); panel(g, 6, 170, 244, 92); g.fillStyle = GOLD; g.font = '800 42px "Baloo 2",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('104', w / 2, 219); });
  const green = lam(0x1f4a38), dark = lam(0x222528), roof = lam(zima ? 0xe9f0f8 : 0x3f5a4c), gold = lam(0xd9b45a), iron = lam(0x55595e);
  const add = (geo, mat, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; tram.add(o); return o; };
  const box = (sx, sy, sz, mat, x, y, z) => add(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z);
  const body = L - 1.8, Y0 = .62, H = 2.15;
  box(body, H, W2 * 2, [green, green, green, green, bok, bok], 0, Y0 + H / 2, 0);
  // les deux plateformes, à pans coupés : la voiture est la même des deux côtés
  for (const q of [-1, 1]) {
    const x0 = q * body / 2, x1 = q * L / 2, z1 = W2 * .68, m = (a, b, mat) => { const dx = b[0] - a[0], dz = b[1] - a[1], o = add(new THREE.PlaneGeometry(Math.hypot(dx, dz), H), mat, (a[0] + b[0]) / 2, Y0 + H / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx)); return o; };
    const A = [x0, q * W2], B = [x1, q * z1], C = [x1, -q * z1], D = [x0, -q * W2]; m(A, B, green); m(B, C, celo); m(C, D, green);
    for (const [a, b] of [[A, B], [C, D]]) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), g = add(new THREE.PlaneGeometry(l * .7, .85), lam(zima ? 0xf0c46a : 0x41586c), (a[0] + b[0]) / 2 + dz / l * .012, Y0 + 1.5, (a[1] + b[1]) / 2 - dx / l * .012, Math.atan2(-dz, dx)); g.castShadow = false; }
    box(.9, .1, W2 * 1.7, roof, q * (L / 2 - .48), Y0 + H + .05, 0);
    box(.18, .2, 1.9, dark, q * (L / 2 + .12), .6, 0);                                    // tampon
    add(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), q * (L / 2 + .02), Y0 + .42, 0);   // phare
  }
  box(body + .5, .14, W2 * 2 + .16, roof, 0, Y0 + H + .07, 0); box(body - .9, .3, 1.35, green, 0, Y0 + H + .28, 0); box(body - .7, .1, 1.6, roof, 0, Y0 + H + .48, 0);
  box(body + .06, .07, W2 * 2 + .05, gold, 0, Y0 + .05, 0);
  // le châssis et les roues
  box(L - .9, .28, W2 * 1.5, dark, 0, .48, 0);
  const wheel = new THREE.CylinderGeometry(.36, .36, .14, 14).rotateX(Math.PI / 2);
  for (const x of [-1.9, 1.9]) { box(1.5, .2, W2 * 1.8, iron, x, .4, 0); for (const z of [-.72, .72]) for (const dx of [-.5, .5]) add(wheel, dark, x + dx, .36, z); }
  // la perche et son archet
  const rod = (ax, ay, bx, by) => { const o = box(Math.hypot(bx - ax, by - ay), .07, .07, dark, (ax + bx) / 2, (ay + by) / 2, 0); o.rotation.z = Math.atan2(by - ay, bx - ax); };
  const top = Y0 + H + .55; box(.5, .16, .7, iron, 0, top, 0); rod(0, top, -.8, top + .7); rod(-.8, top + .7, .1, top + 1.4); box(.1, .08, 1.5, iron, .1, top + 1.43, 0);
  return tram;
}
