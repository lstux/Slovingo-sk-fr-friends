// node web-games/zajko-rally/tests/rally_test.mjs : chaque speciale se termine, et il faut vraiment conduire.
import { STAGES } from '../js/stages.js';
import { buildTrack } from '../js/track.js';
import { Sim, bot, MODES } from '../js/sim.js';
let ko = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'ECHEC ') + m); if (!ok) ko++; };
function run(stage, mode, drive, max = 600) {
  const t = buildTrack(stage), s = new Sim(t, [], mode); s.running = true; const ev = {}; const notes = [];
  while (!s.done && s.time < max) { s.step(1 / 60, drive(s)); for (const e of s.events.splice(0)) { ev[e.type] = (ev[e.type] || 0) + 1; if (e.type === 'note') notes.push([Math.round(s.time * 10) / 10, Math.round(e.note.s - s.s), e.note.sk]); } }
  return { t: s.time, ev, notes, s, tr: t };
}
for (const st of STAGES) {
  const t = buildTrack(st);
  let near = 1e9; for (let i = 0; i < t.N; i += 5) for (let j = i + 40; j < t.N; j += 5) near = Math.min(near, Math.hypot(t.X[i] - t.X[j], t.Z[i] - t.Z[j]));
  check(near > 34, `${st.id} : ${t.len} m, la route ne se recoupe pas (au plus pres ${near.toFixed(0)} m)`);
  for (const m in MODES) {
    const r = run(st, m, (s) => bot(s)); check(r.s.done && !r.ev.reset, `${st.id} ${m} : robot ${r.t.toFixed(1)} s ${JSON.stringify(r.ev)}`);
    const n = run(st, m, () => ({ steer: 0, gas: 1, brake: 0, hand: 0 }), 90); check(n.ev.reset > (m === 'lahke' ? 0 : 2), `${st.id} ${m} : sans tourner le volant, on sort ${n.ev.reset || 0} fois en 90 s`);
  }
  if (process.argv[2]) for (const n of run(st, 'normalne', (s) => bot(s)).notes) console.log(n.join('\t'));
}
process.exit(ko ? 1 : 0);
