// La Zajačicomobil : coupé-cabriolet de rallye. pose(t) : 0 = balade, toit rangé ; 1 = course, fermée, grand aileron et bavettes.
import * as THREE from '../vendor/three.module.min.js';
import { CASES, H } from './autocollants.js';

const interp = (S, z) => { if (z <= S[0][0]) return S[0]; for (let i = 1; i < S.length; i++) if (z <= S[i][0]) { const a = S[i - 1], b = S[i], p = S[Math.max(0, i - 2)], n = S[Math.min(S.length - 1, i + 1)], t = (z - a[0]) / (b[0] - a[0]), t2 = t * t, t3 = t2 * t; return a.map((v, k) => Math.max(Math.min(v, b[k]), Math.min(Math.max(v, b[k]), (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * (b[k] - p[k]) / 2 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * (n[k] - v) / 2))); } return S[S.length - 1]; };
// carrosserie lissee : sections [z, ybas, ytaille, yhaut, demi-largeur bas, taille, haut]
function loft(S, { arches = [], rond = .6, N = 90 } = {}) {
  const pos = [], idx = [], z0 = S[0][0], z1 = S[S.length - 1][0]; let K = 0;
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * i / N; let [, yb, ym, yt, wb, wm, wt] = interp(S, z); for (const [za, ya, r] of arches) { const d = z - za; if (Math.abs(d) < r) yb = Math.max(yb, ya + Math.sqrt(r * r - d * d)); } ym = Math.max(ym, yb + .03); yt = Math.max(yt, ym + .005);
    const half = [[0, yb], [wb * .9, yb], [wb, yb + (ym - yb) * .12]], Q = (a, c, b, n) => { for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; half.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } };
    Q(half[2], [wm + (wm - wb) * .25, yb + (ym - yb) * .5], [wm, ym], 7); Q([wm, ym], [wm - (wm - wt) * (1 - rond), yt - (yt - ym) * (1 - rond) * .3], [wt, yt - (yt - ym) * .12], 7); Q([wt, yt - (yt - ym) * .12], [wt * .86, yt], [0, yt + (yt - ym) * .04], 7);
    const ring = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; K = ring.length; for (const [x, y] of ring) pos.push(x, y, z);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K, c = a + K, d = b + K; idx.push(a, b, c, b, d, c); }
  for (const [i, s] of [[0, 1], [N, -1]]) { const o = pos.length / 3; let cy = 0; for (let j = 0; j < K; j++) cy += pos[(i * K + j) * 3 + 1]; pos.push(0, cy / K, pos[i * K * 3 + 2]); for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; s > 0 ? idx.push(o, b, a) : idx.push(o, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const bx = (w, h, d, r = .02) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, P = Math.PI; s.absarc(x, y, r, 0, P / 2); s.absarc(-x, y, r, P / 2, P); s.absarc(-x, -y, r, P, P * 1.5); s.absarc(x, -y, r, P * 1.5, P * 2); return new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: 2, curveSegments: 3 }).translate(0, 0, -(d - 2 * r) / 2); };

// une seule piece par matiere et par partie mobile, pour que le telephone suive
function fondre(groupe) {
  const par = new Map(); for (const o of [...groupe.children]) { if (!o.isMesh || o.userData.seul) continue; o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); (par.get(o.material) || par.set(o.material, []).get(o.material)).push(g); groupe.remove(o); }
  for (const [m, L] of par) { const g = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { if (!L.every((x) => x.attributes[n])) continue; const A = new Float32Array(L.reduce((s, x) => s + x.attributes[n].count * k, 0)); let i = 0; for (const x of L) { A.set(x.attributes[n].array, i); i += x.attributes[n].count * k; } g.setAttribute(n, new THREE.BufferAttribute(A, k)); } const o = new THREE.Mesh(g, m); o.castShadow = !m.transparent; o.receiveShadow = true; groupe.add(o); }
  return groupe;
}

/** lesk : les reflets du decor (voir auto.js) ; body : la caisse ; root : ce qui ne penche pas (les roues). */
export function buildBolide({ lesk, body, root, tc }) {
  const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }), lum = (c) => new THREE.MeshBasicMaterial({ color: c });
  const Ph = (c, s = 60, sp = 0x555a66, f = [.05, .6, 1]) => lesk(new THREE.MeshPhongMaterial({ color: c, shininess: s, specular: sp }), ...f);
  const noir = L(0x181b22), carbone = Ph(0x2a2f38, 40, 0x444444, [.03, .35, 1]), pneu = L(0x111214), jante = Ph(0xeef1f5, 90, 0xffffff, [.2, .7, .9]), bleu = Ph(0x0d47a8, 80), rouge = L(0xc40d1e), cuir = L(0x2a2f3a), disque = L(0x8a909a);
  const verre = lesk(new THREE.MeshPhongMaterial({ color: 0x33506e, transparent: true, opacity: .34, shininess: 160, side: THREE.DoubleSide, depthWrite: false }), .10, .9, 1, 1);
  // la livree, calculee en chaque point
  const peint = Ph(0xffffff, 80, 0x667080, [.05, .7, 1]); { const o = peint.onBeforeCompile; peint.onBeforeCompile = (s) => { o(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 W = vec3(.86, .88, .9), B = vec3(.004, .07, .36), R = vec3(.62, .012, .025), N = vec3(.008, .012, .028), c = W; float y = vP.y, d = vP.z - y * 1.1; if (d < -.35) c = B; if (d >= -.35 && d < -.2) c = W; if (d >= -.2 && d < .08) c = R; if (y > 1.4) c = B; if (y < .36) c = N; diffuseColor.rgb = c; }'); }; peint.customProgramCacheKey = () => 'livree'; }
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); return o; };
  const G = (p) => { const g = new THREE.Group(); p.add(g); return g; };
  const texte = (g, txt, w, h, x, y, z, ry) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const q = c.getContext('2d'); q.font = `italic 900 ${c.height * .82}px "Baloo 2","Trebuchet MS",sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = c.height * .08; q.strokeStyle = '#0a1d52'; q.strokeText(txt, 512, c.height * .55, 990); q.fillStyle = '#fff'; q.fillText(txt, 512, c.height * .55, 990); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const o = add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z, 0, ry); o.userData.seul = true; o.castShadow = false; return o; };
  // les autocollants (art/auto/autocollants.webp) : une petite grille projetee sur la carrosserie, pour qu'elle en epouse les courbes
  const colle = (o) => new o.constructor({ map: tc, transparent: true, alphaTest: .35, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const mat = colle(new THREE.MeshLambertMaterial()), lumineux = colle(new THREE.MeshBasicMaterial()), ray = new THREE.Raycaster();
  const uvs = (g, nom, miroir) => { const [x, y, w, h] = CASES[nom], u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const a = miroir ? 1 - u.getX(i) : u.getX(i); u.setXY(i, (x + a * w) / 1024, 1 - (y + (1 - u.getY(i)) * h) / H); } return g; };
  /** nom, largeur, centre [x, y, z], direction de la projection, haut de l'image. La hauteur suit l'image. */
  const auto = (groupe, cibles, nom, w, c, d, haut = [0, 1, 0], { m = mat, miroir = false, h = w * CASES[nom][3] / CASES[nom][2] } = {}) => {
    const D = new THREE.Vector3(...d).normalize(), droite = D.clone().cross(new THREE.Vector3(...haut)).normalize(), en = droite.clone().cross(D), C = new THREE.Vector3(...c), g = new THREE.PlaneGeometry(w, h, 12, 10), P = g.attributes.position, o = new THREE.Vector3(), rate = [];
    for (const q of cibles) q.updateMatrixWorld(true);
    for (let i = 0; i < P.count; i++) { o.copy(C).addScaledVector(droite, P.getX(i)).addScaledVector(en, P.getY(i)).addScaledVector(D, -1); ray.set(o, D); ray.far = 1.6; const hit = ray.intersectObjects(cibles, false)[0]; if (hit) o.copy(hit.point).addScaledVector(D, -.012); else { o.addScaledVector(D, 1); rate.push(i); } P.setXYZ(i, o.x, o.y, o.z); }
    if (rate.length) { const ok = new Set(rate), I = g.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (!ok.has(I[i]) && !ok.has(I[i + 1]) && !ok.has(I[i + 2])) J.push(I[i], I[i + 1], I[i + 2]); g.setIndex(J); }
    g.computeVertexNormals(); const e = add(groupe, uvs(g, nom, miroir), m); e.castShadow = false; return e;
  };
  const r = .4, zf = 1.26, zr = -1.16, caisse = G(body);
  add(caisse, loft([[-1.8, .38, .82, 1.02, .74, .78, .6], [-1.65, .3, .86, 1.08, .82, .88, .7], [-1.0, .26, .86, 1.04, .83, .89, .72], [0, .25, .78, .96, .8, .84, .72], [.8, .25, .74, .93, .8, .85, .68], [1.45, .26, .68, .84, .82, .88, .66], [1.95, .28, .54, .66, .76, .8, .58], [2.08, .34, .46, .54, .64, .68, .5]], { arches: [[zf, r, .49], [zr, r, .49]], rond: .55, N: 140 }), peint);
  add(caisse, bx(1.3, .07, 1.6, .03), cuir, 0, .99, -.15);
  for (const x of [.32, -.32]) { add(caisse, bx(.42, .42, .12, .05), cuir, x, 1.13, -.33, -.15); add(caisse, bx(.34, .02, .02, .006), rouge, x, 1.32, -.29, -.15); }
  add(caisse, bx(1.22, .36, .14, .06), cuir, 0, 1.11, -.93, -.2); add(caisse, bx(1.1, .02, .02, .006), rouge, 0, 1.27, -.89, -.2); add(caisse, bx(1.25, .12, .22, .05), cuir, 0, 1.06, .62);
  add(caisse, loft([[.2, 1.38, 1.43, 1.49, .68, .66, .53], [.62, 1.1, 1.22, 1.27, .72, .68, .53], [1.05, .9, .93, .96, .72, .72, .52]], { rond: .45, N: 24 }), verre);
  for (const s of [1, -1]) add(caisse, bx(.045, .8, .055, .016), noir, s * .64, 1.22, .6, -1.02, 0, s * .2); add(caisse, bx(1.15, .04, .07, .016), bleu, 0, 1.495, .2);
  // le toit qui se range
  const toit = G(body);
  add(toit, loft([[-1.2, 1.0, 1.04, 1.1, .7, .72, .56], [-.9, .98, 1.12, 1.4, .73, .74, .55], [-.55, .96, 1.12, 1.5, .75, .74, .56], [.18, .94, 1.1, 1.48, .72, .72, .54]], { rond: .45, N: 30 }), verre);
  add(toit, loft([[-.86, 1.38, 1.41, 1.45, .54, .6, .52], [-.5, 1.47, 1.5, 1.545, .58, .62, .55], [.2, 1.45, 1.48, 1.515, .55, .59, .5]], { rond: .7, N: 30 }), peint);
  for (const s of [1, -1]) { add(toit, bx(.035, .58, .06, .012), noir, s * .715, 1.2, -.35, .04, 0, s * .3); add(toit, bx(.05, .6, .14, .016), bleu, s * .66, 1.22, -1.0, .72, 0, s * .25); }
  add(toit, bx(.36, .14, .46, .05), bleu, 0, 1.59, -.22); add(toit, bx(.28, .07, .03, .01), noir, 0, 1.6, .01);
  // le couvercle du coffre, articule a l'arriere
  const coffre = G(body); coffre.position.set(0, 1.075, -1.72); add(coffre, bx(1.34, .045, .7), bleu, 0, 0, .36); add(coffre, bx(1.34, .012, .03, .004), noir, 0, .026, .72);
  // l'aileron : un petit bequet en balade
  const aileron = G(body), hautes = G(aileron); add(aileron, bx(1.74, .055, .42), carbone, 0, 1.6, -1.8, -.1); add(aileron, bx(1.74, .035, .15, .01), rouge, 0, 1.69, -1.97, -.4);
  for (const s of [1, -1]) { add(hautes, bx(.06, .34, .44, .015), carbone, s * .82, 1.47, -1.78); add(aileron, bx(.05, .52, .14), noir, s * .42, 1.3, -1.74, -.25); }
  const bavettes = [];
  for (const s of [1, -1]) {
    for (const z of [zf, zr]) {
      const a = new THREE.Shape(); a.absarc(0, 0, .575, .06, Math.PI - .06); a.absarc(0, 0, .49, Math.PI - .06, .06, true); add(caisse, new THREE.ExtrudeGeometry(a, { depth: .22, bevelEnabled: true, bevelSize: .018, bevelThickness: .025, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -.11).rotateY(Math.PI / 2).translate(s * .88, r, z), peint);
      const f = G(body); f.position.set(s * .86, .42, z - .56); add(f, bx(.3, .3, .03, .008), bleu, 0, -.15, 0); bavettes.push(f);
    }
    add(caisse, bx(.14, .1, 1.44, .03), carbone, s * .86, .28, .05); add(caisse, bx(.03, .05, 1.4, .01), rouge, s * .93, .28, .05);
    add(caisse, bx(.3, .22, .05), noir, s * .52, .38, 2.04, 0, s * .22);
    add(caisse, bx(.3, .04, .44), noir, s * .34, .93, 1.05, .18);
    add(caisse, bx(.14, .03, .05, .01), noir, s * .8, 1.04, .76); add(caisse, bx(.14, .11, .2, .045), carbone, s * .9, 1.06, .76);
    texte(caisse, 'ZAJAČICOMOBIL', .98, .17, s * .915, .52, .05, s * Math.PI / 2);
    add(caisse, new THREE.CircleGeometry(.1, 28), lum(0xf4f4f4), s * .893, .77, .05, 0, s * Math.PI / 2); texte(caisse, '1', .16, .16, s * .9, .77, .05, s * Math.PI / 2);
  }
  add(caisse, bx(1.78, .04, .4, .015), carbone, 0, .23, 2.02); 
  add(caisse, bx(1.5, .05, .5, .015), carbone, 0, .34, -1.74, -.22); for (let i = 0; i < 6; i++) add(caisse, bx(.025, .16, .46, .008), noir, -.7 + i * .28, .3, -1.76, -.22);
  texte(caisse, 'ZAJAČICOMOBIL', 1.1, .16, 0, .9, -1.83, Math.PI);
  {
    const coque = caisse.children.filter((o) => o.isMesh && o.material === peint), dessus = toit.children.filter((o) => o.material === peint);
    auto(caisse, coque, 'capot', .84, [0, .8, 1.43], [0, -1, 0], [0, 0, -1], { h: .96 });
    auto(toit, dessus, 'blason', .54, [0, 1.6, -.33], [0, -1, 0], [0, 0, 1]);
    add(coffre, uvs(new THREE.PlaneGeometry(.58, .59), 'blason'), mat, 0, .029, .36, -Math.PI / 2).castShadow = false;
    for (const s of [1, -1]) {
      const cote = (nom, w, y, z) => auto(caisse, coque, nom, w, [s * 1.0, y, z], [-s, 0, 0]);
      cote(s > 0 ? 'bryndza' : 'bobor', .39, .75, -.38); cote(s > 0 ? 'mrkvicka' : 'halusky', .39, .73, .46);
      auto(caisse, coque, 'phare', .5, [s * .47, .66, 1.98], [-s * .2, -.6, -.75], [0, 1, 0], { m: lumineux, miroir: s < 0 });
      auto(caisse, coque, 'feu', .2, [s * .66, .84, -1.8], [0, 0, 1], [0, 1, 0], { m: lumineux, miroir: s > 0 });
      auto(caisse, coque, s > 0 ? 'svist' : 'jezko', .34, [s * .34, .62, -1.8], [0, 0, 1]);
      add(hautes, uvs(new THREE.PlaneGeometry(.38, .29), s > 0 ? 'tatry' : 'kapusta'), mat, s * .853, 1.47, -1.78, 0, s * Math.PI / 2).castShadow = false;
    }
    add(caisse, uvs(new THREE.PlaneGeometry(.86, .38), 'calandre'), lumineux, 0, .4, 2.105).castShadow = false;
  }
  // la prise de recharge : en electrique seulement
  const prise = G(body); auto(prise, caisse.children.filter((o) => o.material === peint), 'prise', .19, [1.0, .9, -1.6], [-1, 0, 0]);
  for (const g of [caisse, toit, coffre, aileron, hautes, ...bavettes]) fondre(g);
  // les roues : p suit la suspension et braque, s tourne
  const roues = [], jantes = [];
  for (const [z, front] of [[zf, true], [zr, false]]) for (const x of [-.86, .86]) {
    const p = new THREE.Group(), w = new THREE.Group(), s = Math.sign(x), l = .28; p.position.set(x, r, z); p.add(w); root.add(p);
    add(w, new THREE.LatheGeometry([[r * .66, -l / 2], [r * .93, -l / 2], [r, -l * .36], [r, l * .36], [r * .93, l / 2], [r * .66, l / 2]].map((q) => new THREE.Vector2(...q)), 32), pneu, 0, 0, 0, 0, 0, Math.PI / 2);
    add(w, new THREE.CylinderGeometry(r * .5, r * .5, .03, 24), disque, s * l * .1, 0, 0, 0, 0, Math.PI / 2);
    add(w, new THREE.TorusGeometry(r * .64, .022, 6, 32), jante, s * l * .46, 0, 0, 0, Math.PI / 2, 0);
    fondre(w);
    const disques = ['jante', 'jante_or'].map((nom) => { const o = add(w, uvs(new THREE.CircleGeometry(r * .66, 40), nom), mat, s * l * .48, 0, 0, 0, s * Math.PI / 2); o.castShadow = false; return o; });   // blanches en balade, dorees en course
    disques[1].visible = false; jantes.push(disques); roues.push({ p, s: w, front });
  }
  const doux = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const pose = (t) => {
    coffre.rotation.x = doux(0, .2, t) * (1 - doux(.68, .86, t)) * 1.05;
    const m = doux(.16, .68, t); toit.position.set(0, -(1 - m) * .66 + Math.sin(Math.PI * m) * .36, -(1 - m) * .3); toit.visible = m > .001;
    const w = doux(.7, .92, t); aileron.position.set(0, -(1 - w) * .47, (1 - w) * .02); aileron.scale.x = .86 + .14 * w; hautes.visible = w > .5;
    for (const [b, o] of jantes) { o.visible = t > .5; b.visible = !o.visible; }
    const k = doux(.78, .96, t); for (const f of bavettes) { f.scale.y = Math.max(.001, k); f.visible = k > .01; }
  };
  return { pose, roues, r, doux, prise };
}
