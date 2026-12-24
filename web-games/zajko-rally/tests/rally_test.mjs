// node web-games/zajko-rally/tests/rally_test.mjs : chaque speciale se termine, et il faut vraiment conduire.
import { STAGES } from '../js/stages.js';
import { buildTrack } from '../js/track.js';
import { Sim, bot, MODES } from '../js/sim.js';
import { WHERE } from '../js/art.js';
let ko = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'ECHEC ') + m); if (!ok) ko++; };
function run(stage, mode, drive, max = 600) {
  const t = buildTrack(stage), s = new Sim(t, [], mode); s.running = true; const ev = {}; const notes = [];
  while (!s.done && s.time < max) { s.step(1 / 60, drive(s)); for (const e of s.events.splice(0)) { ev[e.type] = (ev[e.type] || 0) + 1; if (e.type === 'note') notes.push([Math.round(s.time * 10) / 10, Math.round(e.note.s - s.s), e.note.sk]); } }
  return { t: s.time, ev, notes, s, tr: t };
}
for (const st of STAGES) {
  for (const l of st.landmarks) if (!WHERE[l.art]) check(false, `${st.id} : repere inconnu ${l.art}`);
  for (const [n] of [...st.forest, ...st.low]) if (!WHERE[n]) check(false, `${st.id} : plante inconnue ${n}`);
  const t = buildTrack(st);
  let near = 1e9; for (let i = 0; i < t.N; i += 5) for (let j = i + 40; j < t.N; j += 5) near = Math.min(near, Math.hypot(t.X[i] - t.X[j], t.Z[i] - t.Z[j]));
  check(near > 34, `${st.id} : ${t.len} m, la route ne se recoupe pas (au plus pres ${near.toFixed(0)} m)`);
  for (const m in MODES) {
    const r = run(st, m, (s) => bot(s)); check(r.s.done && !r.ev.reset, `${st.id} ${m} : robot ${r.t.toFixed(1)} s ${JSON.stringify(r.ev)}`);
    const n = run(st, m, () => ({ steer: 0, gas: 1, brake: 0, hand: 0 }), 60), hits = (n.ev.reset || 0) + (n.ev.scrape || 0), slow = n.s.s / 60 / (r.s.s / r.t); check(m === 'lahke' ? hits > 0 || slow < 1.05 : st.id === 'bratislava' ? hits > 0 : hits > 2, `${st.id} ${m} : sans tourner le volant, ${n.ev.reset || 0} sorties et ${n.ev.scrape || 0} frottements en 60 s, ${Math.round(slow * 100)} % de l'allure du robot`);
  }
  // au moment d'entrer dans un virage, la derniere annonce d'Andrea est bien celle de ce virage
  for (const m in MODES) {
    let said = null, k = 0, bad = [], least = 99; const at = new Map(); const turns = t.notes.filter((n) => n.level);
    run(st, m, (s) => { if (!s.spy) { s.spy = s.emit; s.emit = (ty, d) => { if (ty === 'note' && d.note.icon !== 'surf') { said = d.note; if (!at.has(said.s)) at.set(said.s, s.time); } s.spy(ty, d); }; } while (k < turns.length && s.s >= turns[k].s) { const n = turns[k++]; if (!said || said.s !== n.s) bad.push(n.sk); else least = Math.min(least, s.time - at.get(n.s)); } return bot(s); });
    check(!bad.length && least > 1, `${st.id} ${m} : ${turns.length} virages annonces a temps (au moins ${least.toFixed(1)} s avant) ${bad.join(' ')}`);
  }
  // les revetements : chacun est annonce avant d'y etre, sans couper (ni se faire couper) la parole
  for (const m in MODES) {
    const L = [], r = run(st, m, (s) => { if (!s.spy) { s.spy = s.emit; s.emit = (ty, d) => { if (ty === 'note') L.push([s.time, d.note, s.s]); s.spy(ty, d); }; } return bot(s); }), S = L.filter((n) => n[1].icon === 'surf');
    let gap = 9, lead = 99; for (const x of S) { const i = L.indexOf(x); if (i) gap = Math.min(gap, x[0] - L[i - 1][0]); if (L[i + 1]) gap = Math.min(gap, L[i + 1][0] - x[0]); lead = Math.min(lead, x[1].s - x[2]); }
    check(r.s.done && S.length === st.surf.length && gap > 1.15 && lead > 20, `${st.id} ${m} : ${st.surf.map((u) => u.type).join(', ')} annonces ${Math.round(lead)} m avant, ${gap.toFixed(1)} s entre deux annonces`);
  }
  // le frein a main : le nez part vraiment en travers, la glisse se tient aux gaz, et contre-braquer l'arrete
  if (t.notes.some((n) => n.level === 4)) for (const m in MODES) {
    let most = 0, long = 0; const r = run(st, m, (s) => {
      const i = bot(s, 1.35), n = t.notes.find((o) => o.level === 4 && s.s > o.s - 6 && s.s < o.s + 74);
      if (s.drift) {
        most = Math.max(most, Math.abs(s.slip)); long = Math.max(long, s.driftT);
        const km = Math.min(.08, s.grip / (s.v * s.v + 1)), want = (t.at(t.K, s.s + 5) - .012 * s.d - .16 * s.phi - s.m.assist * .5 * t.at(t.K, s.s)) * s.drift;
        i.steer = Math.max(-1, Math.min(1, 2 * want / km - 1)) * s.drift; i.gas = 1; i.brake = 0; if (!n) i.steer = -s.drift;
      } else if (n && s.s < n.s + 30) { i.hand = 1; i.steer = n.dir; }
      return i;
    });
    check(r.s.done && r.ev.drift >= 2 && most > .6 && long > 1 && (r.ev.reset || 0) < 2, `${st.id} ${m} : derapages ${r.ev.drift}, ${Math.round(most * 57)} degres, tenu ${long.toFixed(1)} s, ${r.t.toFixed(1)} s, sorties ${r.ev.reset || 0}`);
  }
  if (process.argv[2]) for (const n of run(st, 'normalne', (s) => bot(s)).notes) console.log(n.join('\t'));
}
process.exit(ko ? 1 : 0);
