// Le pilote automatique : une petite visite guidee des lieux de la carte, par les vraies rues. On touche au volant : il rend la main.
import { clamp } from './svet.js';

const CENA = { hlavna: 1, rychla: 1, cesta: 1, ulica: 1.15, most: 1, polna: 1.7, pesia: 2.6, sluzba: 3.5 }, VMAX = { hlavna: 16, rychla: 18, cesta: 17, ulica: 13, most: 12, polna: 10, pesia: 7.5, sluzba: 7 };

/** Le plan des rues : un point tous les 4 m, relie a ses voisins. */
export function siet(W) {
  const P = [], own = [], K = [], E = [], C = 6, G = new Map(), key = (x, z) => Math.floor(x / C) * 100003 + Math.floor(z / C), end = [];
  const link = (a, b, c) => { E[a].push([b, c]); E[b].push([a, c]); };
  W.D.roads.forEach((R, r) => { if (R.k === 'dialnica' || R.k === 'most' && R.w < 4 || R.p.length < 2) return; /* pas d'autoroute, pas de passerelle */ let s = 0; const S = [0]; for (let i = 1; i < R.p.length; i++) S.push(s += Math.hypot(R.p[i][0] - R.p[i - 1][0], R.p[i][1] - R.p[i - 1][1])); const n = Math.max(1, Math.round(s / 4)); let j = 1; for (let i = 0; i <= n; i++) { const d = s * i / n; while (j < S.length - 1 && S[j] < d) j++; const u = (d - S[j - 1]) / (S[j] - S[j - 1] || 1), a = R.p[j - 1], b = R.p[j], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, q = P.push([x, z]) - 1; own.push(r); K.push(R.k); E.push([]); end.push(i === 0 || i === n); if (i) link(q - 1, q, s / n * (CENA[R.k] || 2)); const k = key(x, z); if (!G.has(k)) G.set(k, []); G.get(k).push(q); } });
  const near = (x, z, d, f) => { const m = Math.ceil(d / C); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (const q of G.get((Math.floor(x / C) + i) * 100003 + Math.floor(z / C) + j) || []) { const l = Math.hypot(P[q][0] - x, P[q][1] - z); if (l <= d) f(q, l); } };
  const volne = (a, b) => { for (let t = .2; t < 1; t += .2) { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (W.water(x, z) > -.5) return false; for (const s of W.solids.near(x, z)) { if (s.bas !== undefined) continue; const c = Math.cos(s.a), n = Math.sin(s.a), u = x - s.x, v = z - s.z; if (Math.abs(u * c + v * n) < s.w / 2 + 1.1 && Math.abs(v * c - u * n) < s.d / 2 + 1.1) return false; } } return true; };
  P.forEach((p, i) => { if (end[i]) near(p[0], p[1], 15, (q, l) => { if (own[q] === own[i] || K[q] === 'most' && !end[q]) return; if (l < 4.6) link(i, q, l + .5); else if (volne(p, P[q])) link(i, q, l * 4 + 6); }); });
  const bod = (x, z, moze) => { let b = -1, d = 1e9; P.forEach((p, i) => { if (K[i] === 'most' && !end[i] && !moze) return; const l = Math.hypot(p[0] - x, p[1] - z) + (K[i] === 'sluzba' ? 4 : 0); if (l < d && E[i].length) { d = l; b = i; } }); return b; };
  /** Le plus court chemin de a vers b (tas binaire) ; null si on ne passe pas. */
  const cesta = (a, b) => { const D = new Float64Array(P.length).fill(Infinity), pr = new Int32Array(P.length).fill(-1), H = [[0, a]]; D[a] = 0; const up = (i) => { while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, down = () => { let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < H.length && H[c][0] < H[m][0]) m = c; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } };
    while (H.length) { const [d, i] = H[0], l = H.pop(); if (H.length) { H[0] = l; down(); } if (d > D[i]) continue; if (i === b) break; for (const [q, c] of E[i]) if (d + c < D[q]) { D[q] = d + c; pr[q] = i; H.push([d + c, q]); up(H.length - 1); } } if (D[b] === Infinity) return null; const o = [b]; while (o[0] !== a) o.unshift(pr[o[0]]); return o; };
  const dosah = (a) => { const v = new Array(P.length).fill(false), q = [a]; v[a] = true; while (q.length) for (const [j] of E[q.pop()]) if (!v[j]) { v[j] = true; q.push(j); } return v; };
  return { P, K, bod, cesta, dosah };
}

export function buildPilot(W, places) {
  let S = null, on = false, R = null, i = 0, ciel = null, seen = new Set(), wait = 0, st = 0, zle = 0, cuv = 0, krat = 0; const api = { get on() { return on; }, get at() { return on && wait > 0 ? ciel : null; }, get R() { return R; }, stop() { on = false; R = null; }, start(car) { S ||= siet(W); seen = new Set(); on = true; ciel = null; wait = 0; zle = cuv = st = 0; return plan(car); } };
  /** Vers le lieu le plus proche qu'on n'a pas encore vu. */
  function plan(car, meme) { const a = S.bod(car.x, car.z, !!W.na), L = meme && ciel ? [ciel] : places.filter((p) => !seen.has(p.id)).sort((p, q) => Math.hypot(p.p[0] - car.x, p.p[1] - car.z) - Math.hypot(q.p[0] - car.x, q.p[1] - car.z));
    for (const p of L) { const c = S.cesta(a, S.bod(...p.p, true)); if (!c) { seen.add(p.id); continue; } let q = c.map((n) => [...S.P[n], VMAX[S.K[n]] || 9]); for (let k = 0; k < 2; k++) q = q.map((v, j) => j && j < q.length - 1 ? [(q[j - 1][0] + 2 * v[0] + q[j + 1][0]) / 4, (q[j - 1][1] + 2 * v[1] + q[j + 1][1]) / 4, Math.min(q[j - 1][2], v[2], q[j + 1][2])] : v);
      const n = q.length, V = q.map((v, j) => { const A = q[Math.max(0, j - 2)], B = q[Math.min(n - 1, j + 2)], l1 = Math.hypot(v[0] - A[0], v[1] - A[1]), l2 = Math.hypot(B[0] - v[0], B[1] - v[1]), l3 = Math.hypot(B[0] - A[0], B[1] - A[1]), ar = Math.abs((v[0] - A[0]) * (B[1] - A[1]) - (v[1] - A[1]) * (B[0] - A[0])) / 2; return Math.min(v[2], clamp(Math.sqrt(5 * (ar < 1e-3 ? 1e5 : l1 * l2 * l3 / (4 * ar))), 3.6, 40)); }); V[n - 1] = 0; for (let j = n - 2; j >= 0; j--) V[j] = Math.min(V[j], Math.sqrt(V[j + 1] ** 2 + 2 * 3.2 * Math.hypot(q[j + 1][0] - q[j][0], q[j + 1][1] - q[j][1])));
      ciel = p; R = { q, V }; i = 0; return true; } return false; }
  /** Une image : ce que font les pieds et les mains du pilote. Rend [commandes, evenement]. */
  api.step = (dt, car) => { const I = { steer: 0, gas: 0, brake: 0, hand: false, nitro: 0 }; if (!R) { if (!plan(car)) { on = false; return [I, 'koniec']; } }
    if (wait > 0) { krat = 0; I.hand = true; if ((wait -= dt) <= 0) { seen.add(ciel.id); if (!plan(car)) { on = false; return [I, 'koniec']; } } return [I, null]; }
    const { q, V } = R, n = q.length; let d = 1e9, b = i; for (let k = Math.max(0, i - 3); k < Math.min(n, i + 12); k++) { const l = Math.hypot(q[k][0] - car.x, q[k][1] - car.z); if (l < d) { d = l; b = k; } } i = b; const v = Math.abs(car.v); if (d > 16) { plan(car, true); return [I, null]; }
    if (i >= n - 2 && (v < 1.2 || i === n - 1) || n < 4) { wait = 7; return [I, 'miesto']; }
    let L = 3.8 + v * .48, k = i; for (let s = 0; k < n - 1 && s < L; k++) s += Math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]); const a = Math.atan2(q[k][0] - car.x, q[k][1] - car.z), u = Math.atan2(Math.sin(a - car.yaw), Math.cos(a - car.yaw));
    if (cuv > 0) { cuv -= dt; I.brake = 1; I.steer = u > 0 ? -1 : 1; return [I, null]; }
    let lim = V[Math.min(n - 1, i + 1)]; if (i < n - 3) lim = Math.max(lim, 3); if (Math.abs(u) > .9) lim = Math.min(lim, 4); I.steer = clamp(u * 2.4, -1, 1); if (v < lim) I.gas = clamp((lim - v) * .5, .25, .8); else if (v > lim + .8) I.brake = clamp((v - lim) * .25, .1, .8);
    // coince : une marche arriere, et si ca recommence on se repose sur la rue
    if (v < .6) st += dt; else { st = 0; if (zle > 0) zle -= dt * .1; } if (Math.abs(u) > 2.2 && v < 5 && st === 0) st = 0; if (st > 2) { st = 0; zle += 1; if (zle < 1.6) cuv = 1.5; else if (++krat > 2) { krat = 0; zle = 0; seen.add(ciel.id); if (!plan(car)) { on = false; return [I, 'koniec']; } } else { zle = 0; const j = Math.min(n - 2, i + 2), A = q[j], B = q[j + 1]; car.place(A[0], A[1], Math.atan2(B[0] - A[0], B[1] - A[1])); return [I, 'polozit']; } } return [I, null]; };
  return api;
}
