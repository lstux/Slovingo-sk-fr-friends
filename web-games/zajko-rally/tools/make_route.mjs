// Dessine une route au hasard (mais toujours la meme pour une graine) : node tools/make_route.mjs
// Phases : [metres, serrage max 1-4, relief 0-1, part de lignes droites]. Le resultat se copie dans js/stages.js (segs), puis se retouche a la main.
import { buildTrack } from '../js/track.js';
const PLAN = {
  bratislava: { heading: 0, max: 60, ph: [[1300, 1, 0, .5], [1500, 2, .15, .4], [900, 3, .7, .3], [300, 1, .3, .7]] },
  bojnice: { heading: 0, max: 75, ph: [[700, 2, .1, .5], [900, 3, .5, .3], [1100, 3, .9, .25], [1000, 3, .5, .35], [350, 1, .1, .7]] },
  orava: { heading: 0, max: 85, ph: [[500, 2, .2, .4], [900, 3, .5, .2], [1000, 4, .8, .2], [1000, 3, .6, .25], [500, 2, .3, .5]] },
  spis: { heading: 0, max: 70, ph: [[500, 1, .1, .5], [1500, 2, .7, .6], [900, 3, .5, .3], [1500, 2, .8, .6], [400, 1, .2, .8]] },
  kosice: { heading: 0, max: 90, ph: [[400, 2, .3, .3], [2300, 4, 1, .12], [600, 3, .3, .3], [900, 2, 0, .5]] },
  presov: { heading: 0, max: 85, ph: [[500, 2, .2, .4], [1300, 3, .7, .25], [1200, 4, .9, .2], [700, 3, .3, .35], [700, 1, 0, .6]] },
};
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (r, a, b, q = 10) => Math.round((a + (b - a) * r()) / q) * q;
function route(P, seed, down) {
  const r = rng(seed), segs = [[R(r, 130, 170), 0, 0]]; let h = 0, last = 0, hair = 0;
  for (const [len, lv, hill, straight] of P.ph) {
    let left = len;
    while (left > 60) {
      const g = () => Math.round((r() * 2 - 1 - (down ? .25 : 0)) * 7 * hill);
      let s;
      if (hair) { s = [R(r, 80, 90), hair, g()]; hair = 0; last = Math.sign(s[1]); }
      else if (!last || r() > straight) {
        const kind = lv === 4 && r() < .26 ? 4 : 1 + Math.floor(r() * Math.min(3, lv) * .999), dir = h > P.max * .45 ? -1 : h < -P.max * .45 ? 1 : last && r() < .7 ? -last : r() < .5 ? 1 : -1;
        if (kind === 4 && Math.abs(h) < 40) { s = [R(r, 80, 90), dir * R(r, 145, 160, 5), g()]; hair = -dir * R(r, 145, 160, 5); segs.push(s); left -= s[0]; h += s[1]; const st = [R(r, 100, 140), 0, g()]; segs.push(st); left -= st[0]; h += hair; last = 0; continue; }
        const [rad, a, b] = kind === 3 ? [52, 60, 95] : kind === 2 ? [105, 40, 75] : [200, 25, 50], deg = R(r, a, b, 5) * dir; s = [Math.max(60, Math.round(rad * Math.abs(deg) * Math.PI / 180 / 10) * 10), deg, g()]; last = dir; h += deg;
      } else { const crest = hill > .4 && r() < .4; if (crest) { segs.push([R(r, 60, 80), 0, 9]); s = [R(r, 150, 200), 0, -8]; left -= 70; } else s = [R(r, 90, lv < 3 ? 280 : 170), 0, g()]; last = 0; }
      segs.push(s); left -= s[0];
    }
  }
  segs.push([260, 0, 0]); return segs;
}
for (const id in PLAN) {
  const P = PLAN[id]; let best = null;
  for (let seed = 1; seed < 900; seed++) {
    const segs = route(P, seed * 7919 + id.length, id === 'kosice'), t = buildTrack({ segs, open: [], heading: 0 }); if (t.len < 3900 || t.len > 5000) continue;
    let near = 1e9; for (let i = 0; i < t.N; i += 6) for (let j = i + 42; j < t.N; j += 6) near = Math.min(near, Math.hypot(t.X[i] - t.X[j], t.Z[i] - t.Z[j]));
    if (near < 58) continue; const y = [...t.Y], span = Math.max(...y) - Math.min(...y), lv = [0, 0, 0, 0, 0]; t.notes.forEach((n) => lv[n.level]++);
    const crest = t.notes.filter((n) => n.icon === 'crest').length, hairs = lv[4], score = -Math.abs(hairs - ({ orava: 2, kosice: 5, presov: 3 }[id] || 0)) * 3 + Math.min(3, crest) + Math.min(6, lv[3]) * .5 - Math.max(0, span - 110) / 15 + (id === 'kosice' ? (y[0] - y[y.length - 1]) / 25 : 0) + new Set(t.notes.map((n) => n.sk)).size * .3;
    if (!best || score > best.score) best = { score, segs, len: t.len, near, span, lv, crest, seed };
  }
  console.log(`${id}|${JSON.stringify(best.segs)}`); console.error(id, best.len, 'm, ecart', best.near.toFixed(0), 'denivele', best.span.toFixed(0), 'serrages', best.lv.join('/'), 'bosses', best.crest, 'graine', best.seed);
}
