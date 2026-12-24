// node tools/world.mjs <speciale> > monde.json
// Le meme monde que le jeu web : route, carnet de notes, obstacles et decor sortent du code de web-games/zajko-rally.
import { STAGES } from '../../../web-games/zajko-rally/js/stages.js';
import { buildTrack, STEP } from '../../../web-games/zajko-rally/js/track.js';
import { View } from '../../../web-games/zajko-rally/js/view.js';
import { WHERE } from '../../../web-games/zajko-rally/js/art.js';
import { ITEMS } from '../../../web-games/zajko-rally/js/garage.js';
import { SONGS, score, FIRST } from '../../../web-games/zajko-rally/js/radio.js';

if (process.argv[2] === '--liste') { console.log(STAGES.map((s) => s.id).join(' ')); process.exit(0); }
if (process.argv[2] === '--atelier') { console.log(JSON.stringify(Object.values(ITEMS))); process.exit(0); }
const id = process.argv[2] || 'tatry', stage = STAGES.find((s) => s.id === id), t = buildTrack(stage);
const v = Object.create(View.prototype); Object.assign(v, { t, stage, w: stage.world || {}, tx: {}, obstacles: [], sc: { add() {} } });
v.hills = stage.landmarks.filter((l) => l.hill).map((l) => { const p = t.pos(l.s, l.d); return { x: p.x, z: p.z, r: Math.min(l.w * .5 + l.hill * 1.5, Math.abs(l.d) - 16), h: l.hill, top: l.w * .3 }; });
v.nearest(); if (stage.lake) { const L = stage.lake, p = t.pos(L.s, L.d); v.lakeP = { x: p.x, z: p.z, y: p.y - 1.2, r: L.r }; }
const put = []; v.batch = (sheet, list) => { for (const [p] of list) put.push(p); return {}; };
v.scatter();
const r = (x, k = 1000) => Math.round(x * k) / k, land = new Map(stage.landmarks.map((l) => [l.art + l.s, l]));
const songs = {}; for (const k in SONGS) { const { notes, len } = score(k); songs[k] = { sk: SONGS[k].sk, fr: SONGS[k].fr, len, notes: notes.map((n) => [r(n.t, 1e4), r(n.d, 1e4), n.i, n.n, r(n.v)]) }; }
console.log(JSON.stringify({
  id, name: stage.name, fr: stage.fr, region: stage.region, from: stage.from, to: stage.to, gold: stage.gold, silver: stage.silver, pano: stage.pano, turnSky: stage.turnSky || 0, wet: t.wet || 1, first: FIRST[id],
  step: STEP, N: t.N, len: t.len, finish: t.finish, X: [...t.X].map((x) => r(x)), Z: [...t.Z].map((x) => r(x)), Y: [...t.Y].map((x) => r(x)), H: [...t.H].map((x) => r(x, 1e5)), K: [...t.K].map((x) => r(x, 1e6)), G: [...t.G].map((x) => r(x, 1e5)),
  rails: t.rails, fences: t.fences, surf: t.surf, notes: t.notes, places: stage.places, talk: stage.talk, lake: v.lakeP ? { ...v.lakeP, s: stage.lake.s } : null, world: stage.world || {}, forest: stage.forest.map((f) => f[0]), sheets: stage.sheets, landmarks: stage.landmarks, walls: stage.walls || [], water: stage.water || [], city: stage.city || [],
  obstacles: v.obstacles.map((o) => ({ ...o, s: r(o.s), d: r(o.d) })).sort((a, b) => a.s - b.s),
  put: put.map((p) => ({ n: p.name, s: r(p.s, 10), d: r(p.d, 10), w: r(p.w, 100), y: (land.get(p.name + p.s)?.y || 0) + (land.get(p.name + p.s)?.hill || 0) })).sort((a, b) => a.s - b.s), cells: WHERE, songs,
}));
