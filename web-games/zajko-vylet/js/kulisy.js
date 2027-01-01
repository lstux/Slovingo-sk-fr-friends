// Les vrais dessins de Kosice poses dans la ville : le monument du marathon, le musee, la gare et la fontaine du parc.
import * as THREE from '../vendor/three.module.min.js';

const charge = (n) => new Promise((ok) => new THREE.TextureLoader().load(`art/tex/ke_${n}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null)));

export async function buildKulisy(W, scene) {
  const [socha, muzeum, stanica, park, aupark, pomnik, miklus, basta, domin, ...stanky] = await Promise.all(['maraton', 'muzeum', 'stanica', 'park', 'aupark', 'pomnik', 'miklus', 'basta', 'domin', 'stanok0', 'stanok1', 'stanok2', 'stanok3'].map(charge)), zima = !!W.K.zima, ratio = (t) => t.image.width / t.image.height;
  const solide = (x, z, r) => W.trees.add({ x, z, r, tree: 1 }, x, z, Math.ceil(r));
  // toujours face a la camera
  const debout = (t, x, z, h) => W.boards(t, [[x, W.height(x, z) - .15, z, 0, 0, 1, 1, h * ratio(t), h, 1, 0]]);
  // une facade fixe, avec un volume simple derriere
  const facade = (t, x, z, an, w, fond, col, r = 1.8) => {
    const h = w / ratio(t), y = W.height(x, z) - .3, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = an; scene.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, emissive: zima ? 0x2a2418 : 0x000000, emissiveMap: zima ? t : null })); f.position.set(0, h / 2, 0); g.add(f);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w * .96, h * .6, fond), new THREE.MeshLambertMaterial({ color: col })); b.position.set(0, h * .3, -fond / 2 - .15); b.castShadow = true; g.add(b);
    for (let u = -w / 2 + 2; u <= w / 2 - 2; u += 3) solide(x + Math.cos(an) * u, z - Math.sin(an) * u, r);
  };
  if (socha) { debout(socha, -311, -727, 10); solide(-311, -727, 1.6); W.socha = [-311, -727]; }
  if (muzeum) facade(muzeum, -256, -743, 0, 36, 14, zima ? '#c9bfa6' : '#e6cf9c');   // sa vraie place est 7 m plus au nord que le bord de la carte
  if (stanica) facade(stanica, 683.5, -244, Math.atan2(-.968, .252), 64, 10, zima ? '#7f97a8' : '#8fa9b8');
  if (park) for (let i = 0; i < 300; i++) { const r = i * .3, a = i * 2.4, x = 470 + Math.cos(a) * r, z = -205 + Math.sin(a) * r; if ([0, 1, 2, 3, 4, 5, 6, 7].every((k) => W.road(x + Math.cos(k * .785) * 12, z + Math.sin(k * .785) * 12) < -.5) && !W.solids.near(x, z).some((b) => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.w, b.d) / 2 + 10)) { debout(park, x, z, 6.6); solide(x, z, 8); W.fontana = [x, z]; break; } }
  // la place des Liberateurs : l'entree d'Aupark face a la Hlavna, et le memorial au milieu
  if (aupark) facade(aupark, 250, 378, Math.atan2(-.993, -.115), 58, 10, zima ? '#7f97a8' : '#9fb6bc');
  if (pomnik) { debout(pomnik, 200, 417, 17); solide(200, 417, 5); W.pomnik = [200, 417]; }
  // la ruelle des artisans : la prison de Miklus et le bastion du bourreau
  const creme = zima ? '#c4bfae' : '#ece2c6';
  if (miklus) facade(miklus, 122.3, -240.8, Math.atan2(.37, .93), 22, 5, creme, .8);
  if (basta) {   // le mur rond : le dessin suit le vrai contour
    const P = [[185.2, -230.9], [192, -233], [198, -241.8], [201.2, -251], [200.4, -258], [197.4, -263.4], [192.4, -270], [184.4, -276], [174, -275]], L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const y = Math.min(...P.map(([x, z]) => W.height(x, z))) - .3, H = 23, pos = [], uv = [], ix = [];
    P.forEach(([x, z], i) => { pos.push(x, y, z, x, y + H, z); uv.push(L[i] / L.at(-1), 0, L[i] / L.at(-1), 1); if (i) { const q = i * 2; ix.push(q - 2, q, q - 1, q - 1, q, q + 1); solide(x, z, 1.5); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: basta, alphaTest: .5, side: THREE.DoubleSide, emissive: zima ? 0x2a2418 : 0x000000, emissiveMap: zima ? basta : null })); m.castShadow = true; scene.add(m); W.basta = [201, -251]; }
  // la place des Dominicains : le chevet de l'eglise et son couvent vus de la Hlavna, et les etals du marche
  if (domin) facade(domin, -187, -33, Math.PI / 2, 30, 3, zima ? '#c4bfae' : '#ece2c6', 1.2);
  stanky.forEach((t, i) => { if (!t) return; const x = -290 + i * 6, z = -46; debout(t, x, z, 4.6); solide(x, z, 1.6); });
  W.stanky = [-281, -46];
  W.kulisy = 1;
}
