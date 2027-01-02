// Le Zajačicomobil electrique : la borne (nabíjačka) posee au bord de la route, et les repliques de la hase.
import * as THREE from '../vendor/three.module.min.js';

export function buildNabijacka(W, scene, solids, S0, yaw) {
  // un peu apres le depart, sur le trottoir : ni sur la chaussee ni dans un mur
  const libre = (x, z) => { for (const b of solids.near(x, z)) { const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dz = z - b.z; if (Math.abs(dx * c + dz * s) < b.w / 2 + .5 && Math.abs(-dx * s + dz * c) < b.d / 2 + .5) return false; } return true; };
  let x = S0.x + Math.sin(yaw) * 16 + Math.cos(yaw) * -4.6, z = S0.z + Math.cos(yaw) * 16 - Math.sin(yaw) * -4.6;
  cherche: for (const av of [16, 20, 24, 12, 28]) for (const l of [4.6, 5.8, 7, 8.2]) for (const k of [-1, 1]) { const px = S0.x + Math.sin(yaw) * av + Math.cos(yaw) * l * k, pz = S0.z + Math.cos(yaw) * av - Math.sin(yaw) * l * k; if (W.road(px, pz) < -.8 && W.water(px, pz) < -1 && libre(px, pz)) { x = px; z = pz; break cherche; } }
  const g = new THREE.Group(), L = (c) => new THREE.MeshLambertMaterial({ color: c }), add = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(.62, 1.7, .42), L(0xf6efe0), 0, .85, 0); add(new THREE.BoxGeometry(.7, .16, .5), L(0x2fa35a), 0, 1.76, 0); add(new THREE.BoxGeometry(.9, .12, .7), L(0x6d7078), 0, .06, 0);
  const lampe = add(new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0x4dff8a }), 0, 1.93, 0);
  const t = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const q = c.getContext('2d'); q.fillStyle = '#2fa35a'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#fffaf0'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 62px "Baloo 2","Trebuchet MS",sans-serif'; q.fillText('⚡ NABÍJAČKA', 256, 84, 480); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; })();
  for (const s of [1, -1]) { const p = add(new THREE.PlaneGeometry(1.7, .53), new THREE.MeshBasicMaterial({ map: t }), 0, 2.4, s * .012); if (s < 0) p.rotation.y = Math.PI; p.castShadow = false; }
  add(new THREE.CylinderGeometry(.04, .04, .6, 8), L(0x6d7078), 0, 2.0, 0);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.31, 1.2, 0], [.62, .8, .05], [.55, .35, .1], [.31, .6, .12]].map((p) => new THREE.Vector3(...p))), 24, .035, 6), L(0x1d2b3f), 0, 0, 0);
  g.position.set(x, W.height(x, z), z); g.rotation.y = yaw; g.visible = false; scene.add(g);
  return { g, x, z, pres: (car) => Math.hypot(car.x - x, car.z - z) < 7.5 && Math.abs(car.v) < 1, tick(t) { lampe.material.color.setHex(Math.sin(t * 4) > 0 ? 0x4dff8a : 0x1f7a45); } };
}
