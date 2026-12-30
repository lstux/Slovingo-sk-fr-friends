// L'accueil du cadeau : le herisson a la lanterne la reconnait, appelle tout le monde, les passants accourent
// et font une haie devant la voiture, des bulles de bienvenue s'ouvrent, puis le feu d'artifice part au marche.
import * as THREE from '../vendor/three.module.min.js';
import { clamp } from './svet.js';

const PRIATELIA = ['babkaz', 'mikulas', 'koledn', 'medvedik', 'matoz', 'veverz', 'boborz', 'jelen', 'kominar', 'koledn', 'orol', 'medvedik', 'jelen8', 'veverz', 'babkaz'];

export function buildVitanie({ W, scene, meno, say, snd, walkers, start, more }) {
  const $hud = document.querySelector('#hud'), few = innerWidth < innerHeight || matchMedia('(pointer: coarse)').matches, POCET = few ? 12 : 16, { crowd, runs, free, LUDIA } = walkers, hostia = [];
  const SLOVA = ['Veselé Vianoce, ' + meno + '!', 'Ahoj, ' + meno + '!', 'Pozri, aké krásne sú Košice!', 'Hurá!', 'Krásne sviatky!', 'Daj si punč s nami!', meno + '! ' + meno + '!', 'Vianočné pozdravy z Košíc!', 'Veselé Vianoce!', 'To je ale prekvapenie!', 'Pekné auto!', 'Dobrú zábavu!'];
  let faza = 0, cas = 0, ja = null, slovo = 0, dalsie = 0, zvon = 0, cam = null; const pv = new THREE.Vector3();   // faza : 0 en vol, 1 le herisson attend, 2 il la reconnait, 3 tout le monde accourt, 4 feu d'artifice, 5 fini
  const rel = (car, x, z) => { const s = Math.sin(car.yaw), c = Math.cos(car.yaw), dx = x - car.x, dz = z - car.z; return [dx * s + dz * c, dx * c - dz * s]; };
  /** Une place libre au bord de la rue, devant la voiture, entre f0 et f1 metres. */
  function miesto(car, f0, f1, side, l0 = 3.3) { let b = null, best = 1e9; for (let n = 0; n < runs.length; n++) { const r = runs[n]; for (let i = 0; i < r.length; i++) { const [x, z] = r[i]; if (Math.abs(x - car.x) > f1 + 6 || Math.abs(z - car.z) > f1 + 6) continue; const [f, l] = rel(car, x, z); if (f < f0 || f > f1 || Math.abs(l) < l0 || Math.abs(l) > 5 + f * .5 || side && l * side < 0) continue; if (hostia.some((g) => g.host && Math.hypot(g.host.x - x, g.host.z - z) < 2.1)) continue; const s = f + Math.abs(l) * .8 + Math.random() * 6; if (s < best) { best = s; b = { x, z, n, i }; } } }
    if (!b) for (let k = 0; k < 40; k++) { const f = f0 + (f1 - f0) * Math.random(), l = (side || (Math.random() < .5 ? 1 : -1)) * (l0 + 1 + Math.random() * 3), s = Math.sin(car.yaw), c = Math.cos(car.yaw), x = car.x + s * f + c * l, z = car.z + c * f - s * l; if (free(x, z) && !hostia.some((g) => g.host && Math.hypot(g.host.x - x, g.host.z - z) < 2)) return { x, z }; } return b; }
  const posli = (g, m, o = {}) => { g.host = { v: 6 + Math.random() * 2.2, skok: .16 + Math.random() * .14, ...o, x: m.x, z: m.z }; if (m.n !== undefined) { g.n = m.n; g.i = m.i; } };
  /** Il arrive d'un peu plus loin, en courant. */
  const zjav = (g, m, car, d0, d1) => { let p = null; for (let k = 0; k < 40 && !p; k++) { const a = Math.random() * 6.283, d = d0 + (d1 - d0) * Math.random(), x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d; if (free(x, z) && Math.hypot(x - car.x, z - car.z) > (k < 25 ? 18 : 9) && rel(car, x, z)[0] > 7) p = [x, z]; } p ||= [m.x, m.z]; g.x = p[0]; g.z = p[1]; g.grow = 0; };
  const novy = (typ, car) => { let g = null, far = -1; for (const q of crowd) { if (q.host || hostia.includes(q)) continue; const d = q.off ? 1e6 : Math.hypot(q.x - car.x, q.z - car.z); if (d > far) { far = d; g = q; } } if (!g) return null; for (const q of crowd) if (q !== g && !q.host && q.d.who === LUDIA[typ].who) q.off = 1; Object.assign(g, { d: LUDIA[typ], off: 0, sk: 0, stop: 0, back: 0, s: 1 }); hostia.push(g); return g; };

  // --- les bulles : deux ou trois etiquettes de la page, chacune au-dessus de quelqu'un
  { const e = document.createElement('style'); e.textContent = '.bub{position:absolute;left:0;top:0;z-index:3;padding:.32em .85em .38em;border-radius:1.1em;background:#fffaf0;color:#7a1420;font-weight:800;font-size:clamp(15px,2.1vmax,23px);line-height:1.15;white-space:nowrap;pointer-events:none;box-shadow:0 3px 10px rgba(10,14,40,.35);will-change:transform;opacity:0}.bub:after{content:"";position:absolute;left:var(--k,50%);top:100%;margin:-1px 0 0 -9px;border:9px solid transparent;border-top:11px solid #fffaf0;border-bottom:0}'; document.head.append(e); }
  const bubliny = Array.from({ length: few ? 2 : 3 }, () => { const s = document.createElement('div'); s.className = 'bub'; s.setAttribute('aria-hidden', 'true'); $hud.append(s); return { s, g: null, l: 0, w: 0, h: 0 }; });
  function pis(b, txt) { b.s.textContent = txt; b.w = b.s.offsetWidth; b.h = b.s.offsetHeight; }
  function hovor(car) { const b = bubliny.find((q) => q.l <= 0); if (!b || !cam) return; const iny = bubliny.filter((q) => q.l > 0).map((q) => q.g), uhol = (f, l) => l / (f + 7), kde = iny.map((g) => uhol(...rel(car, g.x, g.z))), siroko = .62 * Math.min(1.1, cam.aspect * 1.1); let best = 1e9, kto = null; for (const g of hostia) { if (!g.host || iny.includes(g) || g.grow < 1) continue; const [f, l] = rel(car, g.x, g.z); if (f < 3 || f > 32 || Math.abs(l) > (f + 6) * .5 * Math.max(.45, Math.min(1.2, cam.aspect))) continue; if (kde.some((u) => Math.abs(u - uhol(f, l)) < siroko)) continue; const s = f + (g === b.last ? 20 : 0) + Math.random() * 6; if (s < best) { best = s; kto = g; } } if (!kto) return; b.g = b.last = kto; b.l = 2.9; pis(b, kto.d.who === 'macka' ? 'Mňau!' : kto.d.frfle ? kto.d.frfle[(kto.frf = (kto.frf ?? -1) + 1) % kto.d.frfle.length][0] : SLOVA[slovo++ % SLOVA.length]); snd()?.hlas(kto.d, true, { v: .3, side: Math.sign(rel(car, kto.x, kto.z)[1]) }); }

  function zvolaj(car) { ja.host.skok = .28; { const m = miesto(car, 5, 13, 0); if (m) posli(ja, m, { v: 6.5 }); } for (let i = 0; i < POCET - 1; i++) { const m = miesto(car, 5 + i * .9, 22 + i * 2, i % 2 ? 1 : -1); if (!m) continue; const g = novy(PRIATELIA[i % PRIATELIA.length], car); if (!g) break; zjav(g, m, car, 14, 34); posli(g, m); g.beh = i === 3 ? 1 : i === 4 ? -1 : 0; } snd()?.pass('crowd', -1, 1); snd()?.pass('crowd', 1, 1); }
  return {
    hostia, get faza() { return faza; }, get busy() { return faza < 5; }, camera(c) { cam = c; },
    update(dt, car, vzduch) {
      if (faza === 5) return;
      if (!ja) { const m = miesto(car, 13, 24, 0) || miesto(car, 8, 40, 0); ja = novy('jezz', car); if (!ja) { faza = 5; return; } if (m) { ja.x = m.x; ja.z = m.z; posli(ja, m, { v: 3, skok: .12 }); } }
      if (faza === 0) { if (vzduch) return; faza = 1; cas = 0; }
      cas += dt; const D = Math.hypot(ja.x - car.x, ja.z - car.z);
      if (faza === 1 && (cas > 1.2 && D < 11 || cas > 5)) { faza = 2; cas = 0; ja.host.skok = .32; say(['ch_jezz', meno + ', si to ty?!', meno + ', c’est toi ?!'], 3); snd()?.hlas(ja.d, true, { v: .6 }); if (D > 14) { const m = miesto(car, 6, 14, 0); if (m) posli(ja, m, { v: 8, skok: .3 }); } }
      else if (faza === 2 && cas > 2.8) { faza = 3; cas = 0; say(['ch_jezz', 'Hej, kamaráti, ' + meno + ' je tu!', 'Eh, les amis, ' + meno + ' est là !'], 4); zvolaj(car); dalsie = 2.6; }
      else if (faza === 3) { const trh = (W.trhy || []).some(([x, z]) => Math.hypot(x - car.x, z - car.z) < 20); if (cas > 9 && trh || cas > 16) { faza = 4; cas = 0; start(52); zvon = 0; } }
      else if (faza === 4) { if ((zvon -= dt) < 0 && cas < 30) { zvon = 11.5; snd()?.zvuk('vianoce', { v: .45 }); } if (!more()) { faza = 5; for (const g of hostia) { g.host = null; if (g.n === undefined) g.off = 1; } for (const b of bubliny) b.s.remove(); return; } }
      if (faza >= 3) { const s = Math.sin(car.yaw), c = Math.cos(car.yaw), v = Math.max(0, car.v);
        for (const g of hostia) { if (!g.host) continue; const [f, l] = rel(car, g.x, g.z), d = Math.hypot(f, l);
          // un de chaque cote accompagne la voiture, a hauteur des portieres ; s'il n'y a pas la place, il se remet dans la haie
          if (g.beh && cas > 4 && v > 1 && v < 9 && d < 26) { const x = car.x + s * .6 + c * g.beh * 3.6, z = car.z + c * .6 - s * g.beh * 3.6; g.zle = free(x, z, .5) ? 0 : (g.zle || 0) + dt; if (g.zle < .6) { if (!g.zle) { g.host.x = x; g.host.z = z; } g.host.beh = 1; g.host.v = clamp(v * 1.35 + 1, 4, 11); g.n = undefined; continue; } g.beh = 0; }
          if (g.host.beh) { const m = miesto(car, 6, 30, Math.sign(l) || 1) || miesto(car, 6, 50, 0); if (m) posli(g, m); }
          if (f < -9 || d > 60) { const m = miesto(car, 14 + v * 2, 40 + v * 3, Math.sign(l) || 1) || miesto(car, 6, 50, 0); if (m) { zjav(g, m, car, 5, 14); posli(g, m); } } }
        if ((dalsie -= dt) < 0) { dalsie = few ? 1.5 : 1.05; hovor(car); } }
      for (const b of bubliny) { if (b.l <= 0) { b.s.style.opacity = 0; continue; } b.l -= dt; const g = b.g, [f] = rel(car, g.x, g.z); if (!cam || f < 0) { b.l = 0; continue; } pv.set(g.x, g.y + g.d.h + .25, g.z).project(cam); const W2 = innerWidth, X = (pv.x * .5 + .5) * W2, Y = (.5 - pv.y * .5) * innerHeight, x = clamp(X - b.w / 2, 8, W2 - b.w - 8), pop = Math.min(1, (2.9 - b.l) * 6, b.l * 5); b.s.style.opacity = pop; b.s.style.setProperty('--k', clamp(X - x, 20, b.w - 20) + 'px'); b.s.style.transform = `translate(${x}px, ${Y - b.h - 12}px) scale(${.8 + .2 * pop})`; }
    },
  };
}
