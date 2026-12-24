// Zajko Rally : ecrans, commandes, voix et sons. La conduite est dans sim.js, l'image dans view.js.
import { STAGES } from './stages.js?v=27';
import { buildTrack } from './track.js?v=27';
import { Sim, bot, MODES, params } from './sim.js?v=27';
import { garage, sliders, effects } from './garage.js?v=27';
import { radio as makeRadio, FIRST } from './radio.js?v=27';
import { echo } from './okolo.js?v=27';
import { sound as makeSound } from './zvuk.js?v=27';
import { PAINTED } from './art.js?v=27';
import { View } from './view.js?v=27';

// Une ancienne page gardee en memoire par le telephone, avec ce code plus recent : on recharge la bonne page (une seule fois).
const VERSION = '27';
if (document.body.dataset.v !== VERSION) {
  const l = document.querySelector('#loading'), again = location.search.includes('maj=' + VERSION);
  l.textContent = again ? 'Une ancienne version est restée en mémoire : ferme cet onglet et rouvre le jeu.' : 'Mise à jour du jeu…';
  if (!again) location.replace(location.pathname + '?maj=' + VERSION);
  await new Promise(() => { /* on s'arrete la */ });
}

const $ = (s) => document.querySelector(s), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('zajkoRally:' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('zajkoRally:' + k, JSON.stringify(v)); } catch (e) { /* rien */ } } };
let stage = STAGES.find((s) => s.id === store.get('stage', 'tatry')) || STAGES[3], talkI = 0, hand; const view = new View($('#c'));
const SUBS = [['Titulky : SK + FR', 'full'], ['Titulky : SK', 'sk'], ['Len hlas (voix seule)', 'none']];
let mode = store.get('mode', 'lahke'), subs = store.get('subs', 0), sound = store.get('sound', true), track, sim, state = 'load', count = 0, heard = new Map(), last = 0, acc = 0, placeI = 0, chatT = 0, saidKids = false;
const retune = () => { if (sim) { sim.m = params(sim.mode, effects(shop.on, hand), track.wet || 1); view.wear(shop.on); } };
const shop = garage({ root: $('#garage'), store, speak: (t) => { if (state !== 'load') speak(t); }, changed: () => retune() }); hand = sliders({ root: $('#tune'), store, changed: () => retune() });
if (!MODES[mode]) mode = 'lahke';
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

// ---------------------------------------------------------------- voix et sons
let ac = null, snd = null, voice = null, talkT = 0, aroundI = 0, natureT = 2, fm = null, fmOn = store.get('radio', true), fmVol = store.get('radioVol', .5), motorVol = store.get('motor', .7);   // talkT : jusqu'a quand quelqu'un parle
const pickVoice = () => { if ('speechSynthesis' in window) voice = speechSynthesis.getVoices().find((v) => /^sk/i.test(v.lang)) || null; };
pickVoice(); if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
function speak(sk, force) {
  if (!sound && !force) return; if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sk.replace(/[!…]/g, '')); u.lang = 'sk-SK'; if (voice) u.voice = voice; u.rate = 1.12 * (stage.rate || 1); u.pitch = 1.12; talkT = performance.now() + 500 + sk.length * 85; u.onend = () => { talkT = Math.min(talkT, performance.now() + 120); }; speechSynthesis.speak(u);
}
function audio() { if (ac || !(window.AudioContext || window.webkitAudioContext)) return; ac = new (window.AudioContext || window.webkitAudioContext)(); snd = makeSound(ac); snd.level = motorVol; fm = makeRadio(ac, { level: fmVol, on: fmOn, changed: onAir }); }
// la radio annonce le titre dans la bulle, sans parler : la voix reste a Andrea
function onAir(song) { if (fm) { fmOn = fm.on; store.set('radio', fmOn); syncRadio(); } if (state === 'title' || state === 'load') return; if (song) chat('📻', `Rádio Zajko: ${song.sk}`, song.fr, false); else chat('📻', 'Rádio je vypnuté.', 'La radio est éteinte.', false); }
function beep(...a) { if (snd && sound) snd.beep(...a); }
function engine(run, dt = .016) {
  if (!snd) return; const on = run && sound, z = sim.surf && (stage.surf || []).find((u) => sim.s >= u.a && sim.s < u.b);
  snd.frame(dt, on ? { v: sim.v, vmax: sim.m.vmax, gas: sim.gas ? 1 : 0, brake: sim.braking, air: sim.air, off: sim.off, drift: sim.drift, slip: sim.slip, surf: z?.type, loose: z && z.type !== 'macky', turbo: shop.on.zadok === 'chladnicka', climb: track.at(track.G, sim.s), bend: track.at(track.K, sim.s + sim.v * .35), echo: echo(stage, sim.s) } : null, performance.now() < talkT);
  snd.rain(on && stage.world?.rain);
  // le decor qui defile : arbres, public, animaux, clochers
  const L = view.around || []; while (aroundI < L.length && L[aroundI].s < sim.s) { const a = L[aroundI++]; if (on && sim.s - a.s < 12) snd.pass(a.kind, a.side, a.v, sim.v); }
  if (on && (natureT -= dt) <= 0 && state === 'race') { natureT = 1.6 + Math.random() * 3.4; const city = view.isCity(sim.s), W = stage.world || {}; snd.pass(W.rain ? Math.random() < .22 ? 'thunder' : 'splash' : W.beam ? city ? '' : 'cricket' : city ? '' : 'bird', Math.random() < .5 ? 1 : -1, .6 + Math.random() * .4); }
}

// ---------------------------------------------------------------- commandes
const keys = {}, KEY = { ArrowLeft: 'l', KeyA: 'l', KeyQ: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'g', KeyW: 'g', KeyZ: 'g', ArrowDown: 'b', KeyS: 'b', Space: 'h' };
let auto = store.get('auto', false), touch = matchMedia('(pointer: coarse)').matches;
addEventListener('keydown', (e) => { if (KEY[e.code]) { keys[KEY[e.code]] = 1; if (state === 'race') e.preventDefault(); } else if ((e.code === 'Escape' || e.code === 'KeyP') && (state === 'race' || state === 'pause')) pause(); });
addEventListener('keyup', (e) => { if (KEY[e.code]) keys[KEY[e.code]] = 0; });
addEventListener('blur', () => { fingers.clear(); for (const k in keys) keys[k] = 0; if (state === 'race') pause(); });
// Au doigt : chaque pouce peut glisser d'un bouton a l'autre, et entre deux boutons il appuie sur les deux (gaz + frein a main).
const pads = [...document.querySelectorAll('[data-k]')], fingers = new Map();
const press = () => { for (const b of pads) { const r = b.getBoundingClientRect(), m = 9, on = [...fingers.values()].some(([x, y]) => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m) ? 1 : 0; if (r.width) { keys[b.dataset.k] = on; b.classList.toggle('on', !!on); } } };
const nav = $('#touch');
nav.addEventListener('pointerdown', (e) => { e.preventDefault(); touch = true; try { nav.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); press(); });
nav.addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, [e.clientX, e.clientY]); press(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) nav.addEventListener(n, (e) => { if (fingers.delete(e.pointerId)) press(); });
nav.addEventListener('contextmenu', (e) => e.preventDefault());
function input() {
  const p = [...(navigator.getGamepads?.() || [])].find((g) => g && g.connected), ax = p ? p.axes[0] : 0;
  const steer = (keys.l ? 1 : 0) - (keys.r ? 1 : 0) || (Math.abs(ax) > .15 ? -ax : 0), brake = keys.b || (p && p.buttons[6]?.value) || 0, hand = keys.h || (p && p.buttons[0]?.pressed ? 1 : 0);
  // l'ODROID-GO en manette (« Zajko Pad ») n'a pas de gachettes : memes boutons que le rallye de la console
  if (p && /zajko|02e5/i.test(p.id)) { const on = (i) => !!p.buttons[i]?.pressed, b = brake || (p.axes[1] > .5 ? 1 : 0); return { steer, brake: b, hand: hand && !on(0) || on(1) || keys.h ? 1 : 0, gas: !b && (keys.g || on(0) || p.axes[1] < -.5) ? 1 : 0 }; }
  return { steer, brake, hand, gas: brake ? 0 : (touch && auto && !p) || keys.g || (p && p.buttons[7]?.value) || 0 };
}

// ---------------------------------------------------------------- bulles
// un portrait : la case d'une planche peinte (pilot : Gab casque, kopilot : Andrea casquee), sinon l'ancien portrait
const portrait = (el, who, sheet, cell, old) => { const p = PAINTED[sheet]; el.style.backgroundImage = `url(${p || `art/portraits/${who}-${old}.webp`})`; const Z = 1.14, R = el.clientWidth / el.clientHeight || 1; /* case de 1,5 de large, posee en bas, un peu agrandie */ el.style.backgroundSize = p ? `auto ${Z * 200}%` : 'contain'; el.style.backgroundPosition = p ? `${((cell % 4 + .5) * 1.5 * Z - R / 2) / (6 * Z - R) * 100}% ${(((cell >> 2) + 1) * Z - 1) / (2 * Z - 1) * 100}%` : 'center bottom'; };
const FACE = { ok: [0, 'content'], think: [1, 'think'], wow: [2, 'bravo'], oops: [3, 'comfort'] };
const face = (n) => portrait($('#face'), 'andrea', 'kopilot', ...FACE[n]);
// Gab, dans son coin : une petite replique de temps en temps, sans voix (la voix reste a Andrea). [case, ancien portrait, sk, fr]
const GAB = {
  start: [[0, 'content', 'Ideme na to!', 'On y va !'], [1, 'think', 'Počúvam ťa, Andrea.', 'Je t\'écoute, Andrea.']],
  crash: [[3, 'comfort', 'Au! To bolelo.', 'Aïe ! Ça fait mal.'], [3, 'comfort', 'Nič sa nestalo!', 'Il ne s\'est rien passé !']],
  reset: [[4, 'comfort', 'Ups. Prepáč.', 'Oups. Pardon.'], [4, 'think', 'To bola skratka.', 'C\'était un raccourci.']],
  drift: [[2, 'bravo', 'Videli ste to?', 'Vous avez vu ça ?'], [7, 'bravo', 'Som majster!', 'Je suis un champion !']],
  jump: [[5, 'bravo', 'Letíme!', 'On vole !']], scrape: [[4, 'comfort', 'To nič nie je.', 'Ce n\'est rien.']],
  sotolina: [[5, 'think', 'Kde je asfalt?', 'Où est l\'asphalte ?']], polna: [[5, 'think', 'Toto je cesta?', 'C\'est une route, ça ?']], blato: [[4, 'comfort', 'Auto umyjem zajtra.', 'Je laverai la voiture demain.']], macky: [[6, 'comfort', 'Trasú sa mi zuby!', 'J\'ai les dents qui tremblent !']],
  fast: [[2, 'bravo', 'Rýchlejšie to nejde!', 'Elle ne va pas plus vite !'], [7, 'content', 'Rozumiem všetko. Skoro.', 'Je comprends tout. Presque.'], [0, 'content', 'Dobrá pesnička!', 'Bonne chanson !']],
  finish: [[7, 'bravo', 'Dokázali sme to!', 'On a réussi !']],
};
let gabT = 0, gabWait = 0, gabN = 0, lastSurf = null, driftT = 0, fastT = 0;
function gab(k, now) { if (!now && gabWait > 0) return; const L = GAB[k], [c, old, sk, fr] = L[gabN++ % L.length]; portrait($('#gab span'), 'gab', 'pilot', c, old); $('#gab b').textContent = sk; $('#gab i').textContent = SUBS[subs][1] === 'full' ? fr : ''; $('#gab').classList.add('on'); gabT = 2.8; gabWait = 9; if (!heard.has(sk)) heard.set(sk, fr); }
function gabTick(dt) {   // ce qui le fait parler pendant la course
  gabWait -= dt; const z = (stage.surf || []).find((u) => sim.s >= u.a + 25 && sim.s < u.b)?.type || null; if (z !== lastSurf) { lastSurf = z; if (z) gab(z); }
  if (sim.drift) driftT += dt; else { if (driftT > 1.1 && sim.crashT <= 0) gab('drift'); driftT = 0; }
  fastT = sim.v > sim.m.vmax * .86 && !sim.drift ? fastT + dt : 0; if (fastT > 7 && gabWait < -5) { gab('fast'); fastT = 0; }
}
const ICON = { 0: { crest: '⌒', flat: '↑', finish: '🏁', surf: '⚠️' }, 1: ['↖', '↗'], 2: ['←', '→'], 3: ['⬅', '➡'], 4: ['↶', '↷'] };
function showNote(n) {
  const el = $('#note'), k = SUBS[subs][1]; el.dataset.level = n.level; el.dataset.subs = k; $('#icon').textContent = n.level ? ICON[n.level][n.dir > 0 ? 0 : 1] : ICON[0][n.icon]; $('#sk').textContent = k === 'none' ? '🔊 …' : n.sk; $('#fr').textContent = k === 'full' ? n.fr : '';
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); face(n.level >= 3 || n.icon === 'surf' ? 'think' : n.icon === 'finish' ? 'wow' : 'ok'); speak(n.sk); beep(n.level >= 3 ? 740 : 560, .08, .06); if (!heard.has(n.sk)) heard.set(n.sk, n.fr);
}
function chat(who, sk, fr, say) { const c = $('#chat'); c.innerHTML = ''; const w = document.createElement('b'), s = document.createElement('span'), f = document.createElement('i'); w.textContent = who; s.textContent = sk; f.textContent = SUBS[subs][1] === 'full' ? fr : ''; c.append(w, s, f); c.classList.add('on'); chatT = 3.2; if (say) speak(sk); if (!heard.has(sk)) heard.set(sk, fr); }
const HIT = { balvan: ['To bola skala.', 'C\'était un rocher.'], slama: ['To bola slama.', 'C\'était de la paille.'] };
function events() {
  for (const e of sim.events.splice(0)) {
    if (GAB[e.type] && (e.type !== 'drift') && (e.type !== 'scrape' || e.hard > .2)) gab(e.type, e.type === 'crash' || e.type === 'reset' || e.type === 'finish');
    if (e.type === 'note') showNote(e.note);
    else if (e.type === 'scrape') { beep(160, .12, .1, 'sawtooth'); view.sparks(...pos()); if (e.hard > .2) navigator.vibrate?.(40); } else if (e.type === 'crash') { beep(90, .35, .3, 'square'); navigator.vibrate?.(120); face('oops'); const m = HIT[e.what] || (/^(suchy|jarabina)/.test(e.what) || stage.forest.some((f) => f[0] === e.what) ? ['To bol strom.', 'C\'était un arbre.'] : ['To bola značka.', 'C\'était un panneau.']); chat('🐰', ...m, true); view.puff(...pos(), 8, 1.6); } else if (e.type === 'reset') { chat('🧭', 'Prepočítavam trasu…', 'Recalcul de l\'itinéraire…', true); face('oops'); } else if (e.type === 'jump') chat('🧢', 'Juchú!', 'Youhou !', false);
    else if (e.type === 'land') { beep(120, .15, .2, 'square'); view.puff(...pos(), 5, 1.1); } else if (e.type === 'finish') finish(e.time);
  }
}
const pos = () => { const p = track.pos(sim.s, sim.d); return [p.x, p.y, p.z]; };

// ---------------------------------------------------------------- deroulement
function show(id) { document.body.dataset.state = state; document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id; }); }
function fresh(m) { track = buildTrack(stage); sim = new Sim(track, view.obstacles, m, effects(shop.on, hand)); view.wear(shop.on); talkI = 0; aroundI = 0; view.camP = null; placeI = 0; saidKids = false; heard = new Map(); chatT = 0; gabT = gabWait = driftT = fastT = 0; lastSurf = null; $('#gab').classList.remove('on'); $('#chat').classList.remove('on'); $('#place').classList.remove('on'); }
function title() { state = 'title'; fm?.stop(); fresh('lahke'); sim.running = true; show('title'); const b = store.get(`${stage.id}:${mode}`, null); $('#best').textContent = b ? `Rekord ${MODES[mode].name} : ${fmt(b)}` : `Zlatý čas : ${fmt(stage.gold)}`; document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.mode === mode)); $('#subs').textContent = SUBS[subs][0]; label(); }
// le choix de la speciale : numero, noms, medaille obtenue
const medal = (id) => { const st = STAGES.find((x) => x.id === id), b = Math.min(...Object.keys(MODES).map((m) => store.get(`${id}:${m}`, null) ?? 1e9)); return b <= st.gold ? '🥇' : b <= st.silver ? '🥈' : b < 1e9 ? '🥉' : ''; };
function label() { const i = STAGES.indexOf(stage); $('#num').textContent = `${i + 1} / ${STAGES.length} · ${stage.region}`; $('#name').textContent = `${stage.name} ${medal(stage.id)}`; $('#way').textContent = `${stage.from} → ${stage.to}`; $('#what').textContent = stage.fr; document.title = `Zajko Rally — ${stage.name}`; }
let busy = false;
async function choose(step) { if (busy) return; busy = true; stage = STAGES[(STAGES.indexOf(stage) + step + STAGES.length) % STAGES.length]; store.set('stage', stage.id); label(); $('#best').textContent = 'Načítavam… (chargement)'; await new Promise((r) => setTimeout(r, 30)); try { track = buildTrack(stage); await view.load(stage, track); title(); } finally { busy = false; } }
function start() { if (busy) return; audio(); ac?.resume?.(); fresh(mode); state = 'count'; count = 3.6; show(''); if (fm) { fm.n = 0; fm.play(FIRST[stage.id]); } $('#sk').textContent = 'Pripravený?'; $('#fr').textContent = subs === 0 ? 'Prêt ?' : ''; $('#icon').textContent = '•'; $('#note').dataset.level = 0; face('ok'); }
function pause() { if (state === 'race') { state = 'pause'; show('pause'); engine(false); } else if (state === 'pause') { state = 'race'; show(''); last = performance.now(); } }
function finish(t) {
  const k = `${stage.id}:${mode}`, old = store.get(k, null), rec = !old || t < old; if (rec) store.set(k, Math.round(t * 10) / 10);
  const m = t <= stage.gold ? ['🥇', 'Zlatý čas!', 'Temps en or !'] : t <= stage.silver ? ['🥈', 'Výborne!', 'Excellent !'] : ['🥉', 'Pomaly ďalej zájdeš.', 'Qui va lentement va loin.'];
  setTimeout(() => { state = 'end'; show('end'); engine(false); $('#medal').textContent = m[0]; $('#endSk').textContent = m[1]; $('#endFr').textContent = m[2]; $('#endTime').textContent = fmt(t) + (rec && old ? ' · nový rekord!' : ''); const n = sim.resets + sim.crashes; $('#endInfo').textContent = n ? `${n} sortie${n > 1 ? 's' : ''} de route ou choc${n > 1 ? 's' : ''}` : 'Pas une égratignure !'; speak(m[1]); const won = { '🥇': 5, '🥈': 3, '🥉': 2 }[m[0]] + (n ? 0 : 1); $('#won').textContent = `+ ${won} 🌰 pour l'atelier (tu en as ${shop.earn(won)})`;
    const l = $('#words'); l.innerHTML = ''; for (const [sk, fr] of heard) { const b = document.createElement('button'); b.type = 'button'; const s = document.createElement('b'), f = document.createElement('span'); s.textContent = sk; f.textContent = fr; b.append(s, f); b.addEventListener('click', () => speak(sk, true)); l.append(b); } }, 2300);
}
const COUNT = [['Štart!', 'Partez !'], ['Jeden', 'Un'], ['Dva', 'Deux'], ['Tri', 'Trois']];
function tick(dt) {
  if (state === 'count') sim.gas = input().gas; if (state === 'title') { const i = bot(sim, .8); sim.braking = i.brake; sim.step(dt, i); sim.events.length = 0; if (sim.done) fresh('lahke'), sim.running = true; } else if (state === 'count') { const a = Math.ceil(count); count -= dt; const b = Math.ceil(count); if (b !== a && b >= 0 && b < 4) { const c = COUNT[b]; if (c) { $('#count').textContent = c[0]; $('#count').classList.remove('pop'); void $('#count').offsetWidth; $('#count').classList.add('pop'); speak(c[0]); beep(b ? 440 : 880, b ? .15 : .4, .2); } } if (count <= 0) { if (snd && sound && shop.on.motor === 'kazeta') snd.brass(.75); state = 'race'; document.body.dataset.state = state; sim.running = true; gab('start', true); setTimeout(() => { $('#count').textContent = ''; }, 700); } } else if (state === 'race') {
    const i = input(); sim.braking = i.brake; sim.gas = sim.done ? 0 : i.gas; if (!sim.done) gabTick(dt); sim.step(dt, i); events(); const p = stage.places[placeI]; if (p && sim.s > p.s) { placeI++; $('#place').innerHTML = ''; const b = document.createElement('b'), f = document.createElement('span'); b.textContent = p.sk; f.textContent = p.fr; $('#place').append(b, f); $('#place').classList.add('on'); setTimeout(() => $('#place').classList.remove('on'), 4200); }
    const w = stage.talk[talkI]; if (w && sim.s > w[0]) { talkI++; chat(w[1], w[2], w[3], false); }
    if (!saidKids && sim.s > track.len * .52) { saidKids = true; chat('🐇', 'Už sme tam?', 'On est arrivés ?', false); }
  }
  if (gabT > 0 && (gabT -= dt) <= 0) $('#gab').classList.remove('on');
  if (chatT > 0 && (chatT -= dt) <= 0) $('#chat').classList.remove('on');
}
function hud() { $('#speed').textContent = Math.round(sim.v * 3.6); $('#time').textContent = fmt(sim.time); $('#bar i').style.width = (100 * Math.min(1, sim.s / track.finish)).toFixed(1) + '%'; }
function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (state !== 'pause' && state !== 'load' && !busy) { acc += dt; while (acc >= 1 / 120) { tick(1 / 120); acc -= 1 / 120; } } if (state !== 'load' && !busy) { view.frame(sim, state === 'pause' ? 0 : dt); if (state !== 'title') { hud(); engine(state === 'race' || state === 'count', dt); } fm?.frame(sound && (state === 'count' || state === 'race' || state === 'end'), performance.now() < talkT); } requestAnimationFrame(loop); }

let back = 'title'; const open = (id) => { back = state === 'pause' ? 'pause' : 'title'; if (id === 'garage') shop.open(); show(id); }; const close = () => { if (back === 'title') title(); else show(back); };
$('#toGarage').addEventListener('click', () => { audio(); open('garage'); }); document.querySelectorAll('[data-tune]').forEach((b) => b.addEventListener('click', () => open('tune'))); document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', close));
$('#prev').addEventListener('click', () => choose(-1)); $('#next').addEventListener('click', () => choose(1)); $('#go').addEventListener('click', start); $('#again').addEventListener('click', start); $('#restart').addEventListener('click', start); $('#resume').addEventListener('click', pause); $('#pauseBtn').addEventListener('click', pause);
for (const b of document.querySelectorAll('[data-title]')) b.addEventListener('click', title);
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; store.set('mode', mode); title(); }));
$('#subs').addEventListener('click', () => { subs = (subs + 1) % 3; store.set('subs', subs); $('#subs').textContent = SUBS[subs][0]; });
const syncAuto = () => { $('#auto').textContent = auto ? 'Plyn : sám (accélération automatique)' : 'Plyn : tvoj palec (tu accélères)'; document.body.dataset.auto = auto ? 1 : 0; }; $('#auto').addEventListener('click', () => { auto = !auto; store.set('auto', auto); syncAuto(); }); syncAuto();
const vol = $('#motor'); vol.value = motorVol; vol.addEventListener('input', () => { motorVol = +vol.value; store.set('motor', motorVol); if (snd) snd.level = motorVol; });
const rvol = $('#radioVol'); rvol.value = fmVol; rvol.addEventListener('input', () => { fmVol = +rvol.value; store.set('radioVol', fmVol); if (fm) fm.level = fmVol; });
function syncRadio() { $('#radio').classList.toggle('off', !fmOn); } $('#radio').addEventListener('click', () => { audio(); fm?.press(FIRST[stage.id]); }); syncRadio();
const syncSound = () => { $('#snd').textContent = sound ? '🔊' : '🔇'; }; $('#snd').addEventListener('click', () => { sound = !sound; store.set('sound', sound); syncSound(); if (!sound && 'speechSynthesis' in window) speechSynthesis.cancel(); }); syncSound();
addEventListener('resize', () => view.resize());
(async () => { track = buildTrack(stage); await view.load(stage, track); title(); requestAnimationFrame(loop); window.__rally = { get sim() { return sim; }, get state() { return state; }, get track() { return track; }, get stage() { return stage; }, choose, STAGES, shop, view, start, bot, tick, hud, setTouch: (v) => { touch = v; }, keys }; })().catch((e) => { $('#loading').textContent = 'Le jeu n\'a pas pu démarrer : ' + e.message; console.error(e); });
