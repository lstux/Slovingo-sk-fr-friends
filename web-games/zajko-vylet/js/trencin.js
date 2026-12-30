// Trenčín : le chateau sur son rocher, la tour de ville, la synagogue, les ponts du Váh.
import * as THREE from '../vendor/three.module.min.js';
import { lerp } from './svet.js';
import { board } from './priroda.js';
import { nastroje } from './nastroje.js';

export function buildTrencin(W, K, { gy, pic, dome, base, turned }) {
  const { cell, box, block, lathe, cross, spire, plaque, lin, scene } = K, S = W.D.spec, Q = Math.PI / 2;
  const { ST, PL, okna, mur, most } = nastroje(W, K), DK = '#4a4c52';
  const Y = 271;
  // --- horny hrad : les palais blancs aux trois pignons, le vieux palais, la grosse tour
  { const y0 = Y - 9; // Barborin palac, cote ville
    block({ ...PL, x: 142, z: -13, w: 20, d: 25, ang: 0, h: 26, y0, col: '#f3ead6', roof: 'hip', rh: 6, over: .5, rt: 'slate', rcol: DK }); pic('palac', 131.93, -13, Math.PI, Y - 3.6, 25, 20.6); pic('palac', 142, -.43, Q, Y + .4, 20, 16.6); // tes facades
    for (const z of [-22, -13.2, -4.4]) lathe(134.2, z, y0 + 25.6, [[3.9, 0], [.08, 9]], 4, DK, 'slate');
    // Ludovitov palac, plus ancien et plus ocre
    block({ ...PL, x: 151, z: -36, w: 24, d: 17, ang: .08, h: 27, y0, col: '#dcc49c', roof: 'flat', rcol: '#8c7f6a' }); block({ ...PL, x: 151, z: -36, w: 24.8, d: 17.8, ang: .08, h: 1.3, y0: y0 + 26.4, col: '#c79a72', roof: 'flat', rcol: '#8c7f6a', solid: false, open: 1 }); pic('stary', 151 - 12.45 * Math.cos(.08), -36 - 12.45 * Math.sin(.08), Math.PI + .08, Y + 5.1, 17.8, 13.4); pic('stary', 151 + 8.95 * Math.sin(.08), -36 - 8.95 * Math.cos(.08), .08 - Q, Y + .7, 24.8, 18);
    lathe(136, -37, Y - 13, [[9.2, 0], [8.4, 14.5], [8.9, 14.9], [8.9, 16], [8.1, 16], [8.1, 14.8], [.1, 14.8]], 18, '#cdbf9f', 'stone'); box({ x: 136, z: -37, w: 14, d: 14, a: 0, top: Y + 3 });
    // galerie entre les deux
    block({ ...PL, x: 135.5, z: -27.4, w: 9, d: 4.6, ang: 0, h: 17, y0, col: '#efe4cb', roof: 'hip', rh: 1.8, rt: 'slate', rcol: DK }); pic('galeria', 130.93, -27.4, Math.PI, Y + 4.6, 4.6, 3);
    // Zapolskeho palac, au levant
    block({ ...PL, x: 184, z: -33, w: 22, d: 25, ang: -.12, h: 24, y0, col: '#e9dcc0', roof: 'hip', rh: 6.5, over: .4, rt: 'slate', rcol: DK }); pic('palac', 184 + 11.06 * Math.cos(-.12), -33 + 11.06 * Math.sin(-.12), -.12, Y - 5.7, 25, 20.6); pic('palac', 184 + 12.56 * Math.sin(.12), -33 + 12.56 * Math.cos(.12), Q - .12, Y - 3.3, 22, 18.2);
    // chapelle et corps bas du sud
    block({ ...ST, x: 176, z: -12, w: 17, d: 11, ang: -.35, h: 19, y0, col: '#f2ead8', roof: 'hip', rh: 4, rt: 'slate', rcol: DK }); block({ ...ST, x: 156, z: -2, w: 9, d: 9, ang: -.2, h: 16, y0, col: '#f2ead8', roof: 'hip', rh: 4, rt: 'slate', rcol: DK }); }
  { // Matusova veza : 33 m de pierre claire, une galerie de bois et un toit noir
    const x = 165, z = -25, w = 12, y = Y - 4, h = 34; block({ ...ST, x, z, w, d: w, ang: .1, h, y0: y, col: '#fff6e2', roof: 'flat', rcol: '#777' }); for (let k = 0; k < 4; k++) { const a = .1 + k * Q; pic('veza', x + Math.cos(a) * (w / 2 + .05), z + Math.sin(a) * (w / 2 + .05), a, y + 10, w, 24); }
    block({ ...PL, x, z, w: w + 2.6, d: w + 2.6, ang: .1, h: 2, y0: y + h - .3, col: '#3f342c', roof: 'flat', rcol: '#3f342c', solid: false, open: 1 }); block({ ...PL, x, z, w: w - .6, d: w - .6, ang: .1, h: 4, y0: y + h + 1.5, col: '#2a2420', roof: 'flat', rcol: '#222', solid: false, open: 1 });
    for (let k = 0; k < 4; k++) { const a = .1 + k * Q, r = w / 2 + 1.36; pic('pavlac', x + Math.cos(a) * r, z + Math.sin(a) * r, a, y + h - .7, w + 2.9, 5.6); }
    block({ ...PL, x, z, w: w + 2.4, d: w + 2.4, ang: .1, h: .5, y0: y + h + 4, col: '#3f342c', roof: 'hip', rh: 8, over: .7, rt: 'slate', rcol: '#3d3f45', solid: false, open: 1 }); lathe(x, z, y + h + 11.6, [[.7, 0], [.7, 1.4], [.1, 3]], 6, '#3d3f45', 'plain');
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 7, 6), new THREE.MeshLambertMaterial({ color: 0xe8e8e8 })); p.position.set(x, y + h + 17, z); scene.add(p); }
  // --- les remparts : la grande courbe au-dessus de la ville, et la bastide a canons
  mur([[131, -29], [117, -12], [108, 8], [107, 36], [116, 53, 1], [130, 60, 5]], 4.6); lathe(139, 55, 258, [[8.6, 0], [8.2, 19], [8.6, 19.3], [8.6, 20.6], [7.4, 20.6], [7.4, 19], [.1, 19]], 9, '#ffffff', 'stone'); box({ x: 139, z: 55, w: 12, d: 12, a: 0, top: 278 }); mur([[147, 55], [168, 52], [184, 44]], 3.4);
  mur([[199, -50], [186, -58], [160, -58], [146, -52]], 6); // sous le vieux palais
  // le mur du levant et ses deux tours rondes
  { mur([[190, -182], [214, -132], [240, -88], [262, -54]], 5.5, { t: 1.6 }); for (const [x, z, r] of [[186, -190, 7], [271, -52, 6]]) { const y = W.height(x, z) - 4; lathe(x, z, y, [[r + .3, 0], [r, 15], [r + .5, 15.4], [r + .5, 16.8], [r - .7, 16.8]], 16, '#ffffff', 'stone'); lathe(x, z, y + 16.4, [[r + .4, 0], [.1, 6.2]], 16, '#8a4a38', 'roof'); box({ x, z, w: r * 1.7, d: r * 1.7, a: .4, top: y + 16 }); } }
  // bastion sud, en fer a cheval
  { const x = 147, z = 112, y = W.height(x, z) - 5; for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55, X = x + Math.cos(a + 1.57) * 7.4, Z = z + Math.sin(a + 1.57) * 7.4; block({ ...ST, x: X, z: Z, w: 1.8, d: 4.4, ang: a + 1.57, h: 11, y0: y, roof: 'flat', rcol: '#a79f8c' }); } }
  /** Un portail : deux piliers et un etage au-dessus de la rue. */
  const brana = (x, z, a, w, h, col, roof = '#8a4a38') => { const y = gy(x, z), c = Math.cos(a), s = Math.sin(a); for (const q of [-1, 1]) block({ ...ST, x: x + c * q * (w / 2 + 1.5), z: z + s * q * (w / 2 + 1.5), w: 3, d: 5, ang: a, h: h + 2, y0: y - 2, col, roof: 'flat', rcol: '#a79f8c' }); block({ ...ST, x, z, w: w + 6.2, d: 5.3, ang: a, h: h - 4.4, y0: y + 4.4, col, roof: 'gable', rh: 2.6, rcol: roof, solid: false, open: 1 }); for (const q of [-1, 1]) pic('brana', x - s * 2.72 * q, z + c * 2.72 * q, a + Q * q, y - .3, w * 2.62, h * 1.42); };
  brana(112, -80.5, .48, 5.6, 8.4, '#fff4dc'); brana(188.6, -109, -.28, 6, 8.6, '#ffffff');
  // le puits de l'amour, sous son toit pointu
  { const x = 173, z = -112, y = gy(x, z); lathe(x, z, y - .3, [[2.1, 0], [2.1, 1.3], [1.7, 1.3], [1.7, .4]], 14, '#ffffff', 'stone'); lathe(x, z, y + .85, [[1.7, 0], [.05, .02]], 14, '#2f5f74', 'plain'); for (let k = 0; k < 4; k++) { const a = .5 + k * Q; block({ ...PL, x: x + Math.cos(a) * 1.9, z: z + Math.sin(a) * 1.9, w: .24, d: .24, ang: 0, h: 3.4, y0: y, col: '#6b4a30', roof: 'flat', rcol: '#6b4a30', solid: false, open: 1 }); } spire(x, z, y + 3.3, 2.1, 2.6, '#7a5236', .5 - Math.PI / 4, 'shingle'); box({ x, z, w: 4, d: 4, a: 0, top: y + 3 }); }

  // --- Mestska veza : la rue passe dessous, puis un fut a huit pans, l'horloge et son petit bonnet
  { const x = -168.5, z = -23.6, y = gy(x, z), d = 9, L = Math.atan2(35, -28), ux = Math.cos(L - Q), uz = Math.sin(L - Q), c = '#f7f4ea'; for (const q of [-1, 1]) block({ ...PL, x: x + ux * q * 4.1, z: z + uz * q * 4.1, w: 2.2, d, ang: L - Q, h: 8, y0: y - 1, col: c, roof: 'flat', rcol: '#ccc' });
    block({ ...PL, x, z, w: 10.6, d: d + .2, ang: L - Q, h: 7.6, y0: y + 5.4, col: c, roof: 'flat', rcol: '#c9c2b2', solid: false, open: 1 }); block({ ...PL, x, z, w: 11, d: d + .6, ang: L - Q, h: .5, y0: y + 12.8, col: '#d9d2c0', roof: 'flat', rcol: '#c9c2b2', solid: false, open: 1 });
    { const M = cell(x, z).plain, P = (u, v) => [x + ux * u + Math.cos(L) * v, y + 5.4, z + uz * u + Math.sin(L) * v]; for (const o of [0, 1]) { const A = [P(-3, -d / 2), P(3, -d / 2), P(3, d / 2), P(-3, d / 2)]; if (o) A.reverse(); M.quad(...A, [0, 0, 1, 0, 1, 1, 0, 1], lin('#cfc6b2')); } }
    for (const q of [0, 1]) pic('dole', x + Math.cos(L + q * Math.PI) * (d / 2 + .16), z + Math.sin(L + q * Math.PI) * (d / 2 + .16), L + q * Math.PI, y - .2, 11, 13.4);
    lathe(x, z, y + 13, [[5.3, 0], [5.75, 6.7]], 8, c, 'plain'); turned('hore', x, z, y + 19.6, 21, 8, L + Math.PI / 8); }

  // --- synagoga : la grande coupole verte sur son tambour, deux petites aux angles
  { const y = base[S.synag] + 11, G = '#7fa895', x = -209, z = -50; block({ ...PL, x, z, w: 19, d: 24, ang: -.35, h: 4.5, y0: y - .5, col: '#dfddd4', roof: 'flat', rcol: '#a9aaa4', solid: false, open: 1 }); lathe(x, z, y + 3.6, [[9.6, 0], [9.6, 4.6], [10.2, 4.9], [10.2, 5.4]], 28, '#e7e5dc', 'plain'); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; okna(x + Math.cos(a) * 9.62, z + Math.sin(a) * 9.62, a, 2, 1, [y + 5], 1.3, 2.2, '#3f4c58'); } lathe(x, z, y + 9, dome(9.8, 7.6), 28, G, 'slate'); lathe(x, z, y + 16.4, [[.8, 0], [.8, .8], [.12, 1.4], [.12, 3]], 8, G, 'plain');
    { const g = gy(-219, -45); pic('synag', -219.4, -45.15, 2.7, g - .3, 29.6, 18.8); } // ta facade, tournee vers la place
    for (const [X, Z] of [[-218, -58], [-208.3, -37.3]]) { const g = gy(X - 3, Z); block({ ...PL, x: X, z: Z, w: 5, d: 5, ang: -.44, h: y + 2.4 - g, y0: g, col: '#e2e0d7', roof: 'flat', rcol: '#a9aaa4' }); lathe(X, Z, y + 2.4, [[3.4, 0], [3.4, .7], ...dome(3.2, 3.2).map(([r, h]) => [r, h + .7])], 16, G, 'slate'); lathe(X, Z, y + 6.2, [[.2, 0], [.1, 1.6]], 6, G, 'plain'); } }

  // --- kostol piaristov : deux tours jumelles aux bulbes noirs, tournees vers la place
  const bulb = (x, z, y, r, col = '#3c4246') => { lathe(x, z, y, [[r * 1.15, 0], [r * .8, r * .5], [r * .6, r * .95], [r * .95, r * 1.35], [r * 1.1, r * 1.85], [r * .8, r * 2.4], [r * .35, r * 2.9], [r * .35, r * 3.6], [.05, r * 4.4]], 16, col, 'slate'); cross(x, z, y + r * 4.3); };
  const veza = (x, z, w, h, an, col, zlta) => { const y = gy(x, z); block({ ...PL, x, z, w, d: w, ang: an, h: h + 1, y0: y - 1, col, roof: 'flat', rcol: '#777' }); for (const f of [.55, .97]) block({ ...PL, x, z, w: w + .7, d: w + .7, ang: an, h: .5, y0: y + h * f, col: '#fff4d8', roof: 'flat', rcol: '#ddd', solid: false, open: 1 }); for (let k = 0; k < 4; k++) { const a = an + k * Q; zlta ? (pic('piar', x + Math.cos(a) * (w / 2 + .38), z + Math.sin(a) * (w / 2 + .38), a, y + h - 14.4, w + .7, 14.9), pic('piar', x + Math.cos(a) * (w / 2 + .3), z + Math.sin(a) * (w / 2 + .3), a, y - .6, w + .55, h - 13.8, [0, 1, 0, .74])) : okna(x + Math.cos(a) * w / 2, z + Math.sin(a) * w / 2, a, w, 1, [y + h * .28, y + h * .68], 1.5, 3); } return y + h; };
  for (const [x, z] of [[-153.5, -74.5], [-140, -84.5]]) bulb(x, z, veza(x, z, 6.4, 27, -.62, '#f0cf6a', 1) + .5, 3.3);
  // --- farsky kostol, a mi-pente
  { const x = -54, z = 28; bulb(x, z, veza(x, z, 6.6, 22, -.25, '#f4ead2') + .5, 3.2, '#5f7d72'); spire(-34, 23, base[S.fara] + 13 + 7.4, 1.1, 6, '#5f7d72', .2, 'slate'); }

  // --- la colonne de la peste, au milieu de la place, et les fontaines
  { const x = -77, z = -104.5, y = gy(x, z); lathe(x, z, y - .4, [[4.4, 0], [4.4, .7], [3.4, .7], [3.4, .95], [.05, 1]], 12, '#e4d9bf', 'plain'); W.veci.push(board(W.ke.r.stlp, x, y + .3, z, 13.4)); box({ x, z, w: 5.6, d: 5.6, a: 0, top: y + 4 }); }
  const trysk = [], fontana = (x, z, r, c) => { const y = gy(x, z); lathe(x, z, y - .4, [[r, 0], [r, 1.05], [r - .45, 1.05], [r - .45, .5]], 20, c, 'plain'); lathe(x, z, y + .3, [[r - .4, 0], [.05, .02]], 20, '#5fa9c4', 'plain'); box({ x, z, w: r * 1.7, d: r * 1.7, a: 0, top: y + 1 }); return y; };
  { const x = -58, z = -115, y = fontana(x, z, 3.2, '#d8cdb8'); trysk.push([x, y + .3, z, 2.2, 0]); for (let k = 0; k < 5; k++) trysk.push([x + Math.cos(k * 1.257) * 1.8, y + .3, z + Math.sin(k * 1.257) * 1.8, 1.2, k]); }
  { // vodnik Valentin : le genie des eaux, vert, avec son chapeau
    const x = -216, z = 115, y = fontana(x, z, 3.4, '#b9b2a4'); W.veci.push(board(W.ke.r.vodnik, x, y + .1, z, 4.6)); for (const q of [-1, 1]) { trysk.push([x + q * 2.2, y + .3, z, 1.7, q]); trysk.push([x, y + .3, z + q * 2.2, 1.7, q + 2]); } }
  { const g = new THREE.ConeGeometry(.14, 1, 6, 1, true).translate(0, .5, 0), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xe9f6ff, transparent: true, opacity: .75, emissive: 0x9fc4dd, emissiveIntensity: .35, depthWrite: false }), trysk.length), M = new THREE.Matrix4(); m.frustumCulled = false; scene.add(m); W.flag = (t) => { trysk.forEach(([x, y, z, h, k], i) => { const H = h * (.75 + .25 * Math.sin(t * 2.3 + k * 1.7)); m.setMatrixAt(i, M.makeScale(1, H, 1).setPosition(x, y, z)); }); m.instanceMatrix.needsUpdate = true; }; W.flag(0); }
  // --- le stade : quatre pylones d'eclairage et des tribunes
  { const cx = 130, cz = -562; for (const [q, r] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + q * 62, z = cz + r * 52; if (W.road(x, z) > -2) continue; const y = gy(x, z); block({ ...PL, x, z, w: .9, d: .9, ang: 0, h: 27, y0: y, col: '#c9ced2', roof: 'flat', rcol: '#c9ced2' }); block({ ...PL, x, z, w: 6, d: .6, ang: Math.atan2(-q, r) , h: 3.4, y0: y + 26, col: '#eef3f6', roof: 'flat', rcol: '#c9ced2', solid: false, open: 1 }); } }

  // --- les ponts
  for (const m of Object.values(W.D.mosty)) most(m); zelezny();
  /** Le pont du chemin de fer : des arcs d'acier sur le Váh. On passe dessous, pas dessus. */
  function zelezny() {
    const A = [-560, -590], B = [-160, -465], L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]), y = 215.5, c = Math.cos(a), s = Math.sin(a), at = (t, o, h) => [A[0] + c * t - s * o, y + h, A[1] + s * t + c * o], m = new THREE.MeshLambertMaterial({ color: 0x5f8f86 }), Lz = []; const beam = (p, q, r) => { const v = new THREE.Vector3(...q).sub(new THREE.Vector3(...p)), o = new THREE.Object3D(); o.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); o.scale.set(r, v.length(), r); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); o.updateMatrix(); Lz.push(o.matrix); };
    const wet = (t) => { const p = at(t, 0, 0); return W.water(p[0], p[2]) > -6; }; let t0 = 0, t1 = L; while (t0 < L && !wet(t0)) t0 += 2; while (t1 > 0 && !wet(t1)) t1 -= 2; t0 -= 8; t1 += 8; if (t1 - t0 < 40) return;
    const n = Math.round((t1 - t0) / 62), sp = (t1 - t0) / n; { const p = at((t0 + t1) / 2, 0, 0); block({ ...PL, x: p[0], z: p[2], w: t1 - t0, d: 9.4, ang: a, h: 1.1, y0: y - 1.1, col: '#8b8f8c', roof: 'flat', rcol: '#7d766a', solid: false, open: 1 }); } for (const o of [-3, -1.5, 1.5, 3]) beam(at(t0, o, .1), at(t1, o, .1), .16);
    for (const [e, d] of [[t0, -1], [t1, 1]]) for (let k = 0; k < 6; k++) { const p = at(e + d * (k * 6 + 3), 0, 0), g = W.teren(p[0], p[2]), h = lerp(y, g + .2, k / 6) - g; if (h > .4 && W.road(p[0], p[2]) < -2) block({ ...ST, x: p[0], z: p[2], w: 6.2, d: 9.4, ang: a, h: h + 3, y0: g - 3, roof: 'flat', rcol: '#7d766a' }); }
    for (let i = 0; i < n; i++) { const b = t0 + i * sp; for (const o of [-4.9, 4.9]) { let pr = null; for (let k = 0; k <= 10; k++) { const h = .6 + 10 * Math.sin(Math.PI * k / 10), p = at(b + sp * k / 10, o, h); if (pr) beam(pr, p, .7); if (k && k < 10) beam(at(b + sp * k / 10, o, 0), p, .26); pr = p; } beam(at(b, o, .3), at(b + sp, o, .3), .6); } for (let k = 3; k <= 7; k += 2) beam(at(b + sp * k / 10, -4.9, .6 + 10 * Math.sin(Math.PI * k / 10)), at(b + sp * k / 10, 4.9, .6 + 10 * Math.sin(Math.PI * k / 10)), .35);
      if (i) { const p = at(b, 0, 0), g = W.teren(p[0], p[2]); block({ ...ST, x: p[0], z: p[2], w: 3, d: 9, ang: a, h: y - 1 - g + 3, y0: g - 3, roof: 'flat', rcol: '#a79f8c' }); } }
    const I = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, Lz.length); Lz.forEach((q, i) => I.setMatrixAt(i, q)); I.castShadow = true; I.frustumCulled = false; scene.add(I); }
  void pic; void plaque;
}
