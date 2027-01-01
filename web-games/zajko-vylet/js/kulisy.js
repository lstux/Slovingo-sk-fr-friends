// Les vrais dessins de Kosice poses dans la ville : le monument du marathon, le musee, la gare et la fontaine du parc.
import * as THREE from '../vendor/three.module.min.js';

const charge = (n) => new Promise((ok) => new THREE.TextureLoader().load(`art/tex/ke_${n}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null)));

export async function buildKulisy(W, scene) {
  const [socha, muzeum, stanica, park, aupark, pomnik] = await Promise.all(['maraton', 'muzeum', 'stanica', 'park', 'aupark', 'pomnik'].map(charge)), zima = !!W.K.zima, ratio = (t) => t.image.width / t.image.height;
  const solide = (x, z, r) => W.trees.add({ x, z, r, tree: 1 }, x, z, Math.ceil(r));
  // toujours face a la camera
  const debout = (t, x, z, h) => W.boards(t, [[x, W.height(x, z) - .15, z, 0, 0, 1, 1, h * ratio(t), h, 1, 0]]);
  // une facade fixe, avec un volume simple derriere
  const facade = (t, x, z, an, w, fond, col) => {
    const h = w / ratio(t), y = W.height(x, z) - .3, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = an; scene.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, emissive: zima ? 0x2a2418 : 0x000000, emissiveMap: zima ? t : null })); f.position.set(0, h / 2, 0); g.add(f);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w * .96, h * .6, fond), new THREE.MeshLambertMaterial({ color: col })); b.position.set(0, h * .3, -fond / 2 - .15); b.castShadow = true; g.add(b);
    for (let u = -w / 2 + 2; u <= w / 2 - 2; u += 3) solide(x + Math.cos(an) * u, z - Math.sin(an) * u, 1.8);
  };
  if (socha) { debout(socha, -311, -727, 10); solide(-311, -727, 1.6); W.socha = [-311, -727]; }
  if (muzeum) facade(muzeum, -256, -743, 0, 36, 14, zima ? '#c9bfa6' : '#e6cf9c');   // sa vraie place est 7 m plus au nord que le bord de la carte
  if (stanica) facade(stanica, 683.5, -244, Math.atan2(-.968, .252), 64, 10, zima ? '#7f97a8' : '#8fa9b8');
  if (park) for (let i = 0; i < 300; i++) { const r = i * .3, a = i * 2.4, x = 470 + Math.cos(a) * r, z = -205 + Math.sin(a) * r; if ([0, 1, 2, 3, 4, 5, 6, 7].every((k) => W.road(x + Math.cos(k * .785) * 12, z + Math.sin(k * .785) * 12) < -.5) && !W.solids.near(x, z).some((b) => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.w, b.d) / 2 + 10)) { debout(park, x, z, 6.6); solide(x, z, 8); W.fontana = [x, z]; break; } }
  // la place des Liberateurs : l'entree d'Aupark face a la Hlavna, et le memorial au milieu
  if (aupark) facade(aupark, 250, 378, Math.atan2(-.993, -.115), 58, 10, zima ? '#7f97a8' : '#9fb6bc');
  if (pomnik) { debout(pomnik, 200, 417, 17); solide(200, 417, 5); W.pomnik = [200, 417]; }
  W.kulisy = 1;
}
