// Le mobilier urbain, la ou il est vraiment (data/ke_mobilier.json, releves OpenStreetMap) : bancs, poubelles, fontaines a boire, horloges, boites aux lettres.
import * as THREE from '../vendor/three.module.min.js';
import { merge } from './priroda.js';

const col = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const bx = (w, h, d, x, y, z, c) => col(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const cyl = (r0, r1, h, y, c, n = 10) => col(new THREE.CylinderGeometry(r0, r1, h, n).translate(0, y, 0), c);
const disc = (r, y, z, c) => col(new THREE.CylinderGeometry(r, r, .06, 20).rotateX(Math.PI / 2).translate(0, y, z), c);

const WOOD = '#a9713f', IRON = '#2f3a36';
// le banc regarde vers +z, sa longueur est sur x
const MODEL = {
  b: () => merge([...[-.13, .04, .21].map((z) => bx(1.8, .05, .14, 0, .46, z, WOOD)), ...[.66, .84].map((y) => bx(1.8, .13, .05, 0, y, -.27 - (y - .66) * .25, WOOD)),
    ...[-.78, .78].flatMap((x) => [bx(.08, .46, .08, x, .23, .22, IRON), bx(.08, .95, .08, x, .47, -.27, IRON), bx(.08, .06, .58, x, .42, -.02, IRON), bx(.08, .05, .5, x, .64, 0, IRON)])]),
  p: () => merge([cyl(.27, .22, .78, .46, '#31463d'), cyl(.3, .3, .08, .89, IRON), cyl(.19, .19, .02, .94, '#15191a'), cyl(.05, .05, .1, .05, IRON)]),
  e: () => merge([cyl(.16, .22, .95, .47, '#55606a'), cyl(.3, .2, .12, 1.0, '#8d979f'), bx(.05, .18, .05, 0, 1.14, 0, '#c9a44a')]),
  h: () => merge([cyl(.09, .15, 3.0, 1.5, IRON), disc(.55, 3.45, 0, IRON), ...[-.05, .05].map((z) => disc(.47, 3.45, z, '#f6f1e2')), ...[-.09, .09].flatMap((z) => [bx(.05, .34, .02, 0, 3.6, z, '#1d1d1d'), bx(.24, .05, .02, .1, 3.45, z, '#1d1d1d')]), cyl(.1, .02, .22, 4.12, IRON)]),
  l: () => merge([cyl(.05, .07, .85, .42, IRON), bx(.46, .56, .28, 0, 1.12, 0, '#f08a1d'), bx(.5, .08, .32, 0, 1.43, 0, '#c96f10'), bx(.3, .035, .02, 0, 1.24, .15, '#3a2a14')]),
};
const RAYON = { b: .75, p: .3, e: .3, h: .2, l: .25 };

export async function buildMobilier(W, scene, nom) {
  const D = await (await fetch(`data/${nom}.json`)).json(), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0), n = {};
  const house = (x, z) => W.solids.near(x, z).some((b) => { const c = Math.cos(b.a), s = Math.sin(b.a), u = x - b.x, v = z - b.z; return Math.abs(u * c + v * s) < b.w / 2 + .1 && Math.abs(v * c - u * s) < b.d / 2 + .1; });
  // un banc s'aligne sur son voisin ; seul, il longe la rue la plus proche
  const axe = (x, z) => { let best = 4.5, a = null; for (const [u, v] of D.b) { const d = Math.hypot(u - x, v - z); if (d > .5 && d < best) { best = d; a = [(u - x) / d, (v - z) / d]; } }
    if (a) return a; let m = 1e9; for (const R of W.D.roads) for (let i = 1; i < R.p.length; i++) { const [x0, z0] = R.p[i - 1], dx = R.p[i][0] - x0, dz = R.p[i][1] - z0, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / L)), d = Math.hypot(x - x0 - dx * t, z - z0 - dz * t); if (d < m) { m = d; const l = Math.sqrt(L); a = [dx / l, dz / l]; } } return a || [1, 0]; };
  // le dos au parc, le nez vers la chaussee la plus proche
  const face = (x, z, [ux, uz]) => { let a = Math.atan2(-uz, ux); if (W.road(x + Math.sin(a) * 3, z + Math.cos(a) * 3) < W.road(x - Math.sin(a) * 3, z - Math.cos(a) * 3)) a += Math.PI; return a; };
  // les clotures basses des pelouses : poteaux et chaine ou lisse, interrompus la ou passe la chaussee ou le tram
  { const geo = { c: merge([bx(.06, .5, .06, 0, .25, 0, IRON), bx(.09, .06, .09, 0, .52, 0, IRON), bx(1.2, .025, .025, .6, .44, 0, IRON), bx(1.2, .025, .025, .6, .24, 0, IRON)]),
      g: merge([bx(.07, 1.05, .07, 0, .52, 0, IRON), bx(1.2, .05, .05, .6, 1.0, 0, IRON), bx(1.2, .03, .03, .6, .18, 0, IRON), ...[.2, .4, .6, .8, 1].map((u) => bx(.02, .84, .02, u, .59, 0, IRON))]),
      m: merge([bx(1.22, .3, .3, .6, .13, 0, '#b6ab98'), bx(1.22, .05, .36, .6, .3, 0, '#cbc2b0')]) }, seg = { c: [], g: [], m: [] };
    for (const [t, P2] of D.ploty || []) for (let i = 1; i < P2.length; i++) { const [x0, z0] = P2[i - 1], [x1, z1] = P2[i], L = Math.hypot(x1 - x0, z1 - z0), q = Math.max(1, Math.round(L / 1.2));
      for (let j = 0; j < q; j++) { const x = x0 + (x1 - x0) * j / q, z = z0 + (z1 - z0) * j / q, mx = x + (x1 - x0) / q / 2, mz = z + (z1 - z0) / q / 2; if (W.road(mx, mz) > 1.2 || house(mx, mz)) continue; seg[t].push([x, z, Math.atan2(-(z1 - z0), x1 - x0), L / q / 1.2]); } }
    for (const t in seg) { const m = new THREE.InstancedMesh(geo[t], mat, Math.max(1, seg[t].length)); m.count = seg[t].length; m.receiveShadow = true; m.frustumCulled = false; seg[t].forEach(([x, z, a, k], i) => { M.compose(P.set(x, W.height(x, z) - .02, z), Q.setFromAxisAngle(Y, a), S.set(k, 1, 1)); m.setMatrixAt(i, M); }); scene.add(m); n[t] = seg[t].length; } S.set(1, 1, 1); }
  for (const k in D) { if (k === 'ploty') continue;
    const L = D[k].filter(([x, z]) => !house(x, z)), m = new THREE.InstancedMesh(MODEL[k](), mat, Math.max(1, L.length)); m.count = L.length; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; n[k] = L.length;
    L.forEach(([x, z], i) => { const a = k === 'b' ? face(x, z, axe(x, z)) : k === 'h' || k === 'l' ? face(x, z, axe(x, z)) : 0; M.compose(P.set(x, W.height(x, z) - .03, z), Q.setFromAxisAngle(Y, a), S); m.setMatrixAt(i, M);
      // on ne bute dessus que hors de la chaussee : rien d'invisible au milieu de la route
      if (W.road(x, z) < -.3) W.trees.add({ x, z, r: RAYON[k], tree: 1 }, x, z, 1); });
    scene.add(m);
  }
  return n;
}
