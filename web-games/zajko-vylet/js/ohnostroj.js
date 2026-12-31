// Le feu d'artifice de Noel pour tout le monde : on s'arrete trois secondes pres du grand sapin, et le ciel s'allume.
import * as THREE from '../vendor/three.module.min.js';

export function buildOhnostroj({ scene, tree, snd, big }) {
  const c = document.createElement('canvas'); c.width = c.height = 64; { const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const N = 4200, geo = new THREE.BufferGeometry(), P = new Float32Array(N * 3).fill(-999), C = new Float32Array(N * 3), V = new Float32Array(N * 3), T = new Float32Array(N), D = new Float32Array(N).fill(1), H = new Float32Array(N * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.6, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), col = new THREE.Color(); pts.frustumCulled = false; scene.add(pts);
  const FARBY = [['#ffb52e', '#ffe9a0'], ['#ff2f20', '#ffb52e'], ['#2f9bff', '#cfeaff'], ['#36d860', '#fff2c8'], ['#ff4fb0', '#ffd0ea']];
  let k = 0, show = 0, next = 0, caka = 0, nabity = true, hore = 0;
  const burst = (x, y, z, r, cols) => { for (let i = 0; i < 330; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), q = r * (.75 + Math.random() * .3); P.set([x, y, z], k * 3); V.set([Math.cos(a) * s * q, u * q, Math.sin(a) * s * q], k * 3); col.set(cols[i % cols.length]); H.set([col.r, col.g, col.b], k * 3); T[k] = D[k] = 2.7 * (.7 + Math.random() * .5); k = (k + 1) % N; } };
  return {
    get show() { return show; },
    camera(dt, cam) { hore += ((show > 1 ? (innerWidth > innerHeight ? .2 : .13) : 0) - hore) * Math.min(1, dt * .9); if (hore > .002) cam.rotateX(hore); },
    update(dt, car) {
      // on rearme une fois le spectacle fini et le sapin quitte
      const d = Math.hypot(car.x - tree[0], car.z - tree[1]); if (show <= 0 && d > 30) nabity = true;
      caka = nabity && d < 18 && Math.abs(car.v) < .8 ? caka + dt : 0;
      if (caka > 3) { caka = 0; nabity = false; show = 30; next = 0; big(['Šťastný nový rok!', 'Bonne année !'], 7); snd()?.zvuk('vianoce', { v: .45 }); }
      if (show > 0) { show -= dt; if ((next -= dt) < 0) { next = .35 + Math.random() * .75; const a = car.yaw + (Math.random() - .5) * (innerWidth > innerHeight ? 1.1 : .55), q = 95 + Math.random() * 65; burst(car.x + Math.sin(a) * q, car.y + 36 + Math.random() * 26, car.z + Math.cos(a) * q, 19 + Math.random() * 13, FARBY[Math.random() * FARBY.length | 0]); setTimeout(() => snd()?.beep(58 + Math.random() * 20, .35, .22, 'sine'), 260); } }
      let any = false; for (let i = 0; i < N; i++) { if (T[i] <= 0) continue; any = true; T[i] -= dt; const j = i * 3, f = Math.exp(-dt * 1.1); V[j] *= f; V[j + 1] = V[j + 1] * f - 3.2 * dt; V[j + 2] *= f; P[j] += V[j] * dt; P[j + 1] += V[j + 1] * dt; P[j + 2] += V[j + 2] * dt; const a = Math.max(0, T[i] / D[i]); C[j] = H[j] * a; C[j + 1] = H[j + 1] * a; C[j + 2] = H[j + 2] * a; if (T[i] <= 0) P[j + 1] = -999; }
      if (any) geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    },
  };
}
