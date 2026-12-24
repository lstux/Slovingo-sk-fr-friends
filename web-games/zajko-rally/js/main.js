// Zajko Rally : ecrans, commandes, voix et sons. La conduite est dans sim.js, l'image dans view.js.
import { STAGES } from './stages.js?v=20';
import { buildTrack } from './track.js?v=20';
import { Sim, bot, MODES, params } from './sim.js?v=20';
import { garage, sliders, effects } from './garage.js?v=20';
import { View } from './view.js?v=20';

// Une ancienne page gardee en memoire par le telephone, avec ce code plus recent : on recharge la bonne page (une seule fois).
const VERSION = '20';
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
let ac = null, eng, engG, skidG, windG, rumG, rumF, lfo, lfoG, voice = null;
const pickVoice = () => { if ('speechSynthesis' in window) voice = speechSynthesis.getVoices().find((v) => /^sk/i.test(v.lang)) || null; };
pickVoice(); if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
function speak(sk, force) {
  if (!sound && !force) return; if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sk.replace(/[!…]/g, '')); u.lang = 'sk-SK'; if (voice) u.voice = voice; u.rate = 1.12 * (stage.rate || 1); u.pitch = 1.12; speechSynthesis.speak(u);
}
function audio() {
  if (ac || !(window.AudioContext || window.webkitAudioContext)) return; ac = new (window.AudioContext || window.webkitAudioContext)();
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; engG = ac.createGain(); engG.gain.value = 0; eng = ['sawtooth', 'square'].map((ty, i) => { const o = ac.createOscillator(); o.type = ty; o.detune.value = i * 9; o.connect(lp); o.start(); return o; }); lp.connect(engG).connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = ac.createBufferSource(); n.buffer = b; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; skidG = ac.createGain(); skidG.gain.value = 0; n.connect(bp).connect(skidG).connect(ac.destination); const wl = ac.createBiquadFilter(); wl.type = 'lowpass'; wl.frequency.value = 420; windG = ac.createGain(); windG.gain.value = 0; n.connect(wl).connect(windG).connect(ac.destination);
  rumF = ac.createBiquadFilter(); rumF.type = 'bandpass'; rumF.Q.value = .8; rumG = ac.createGain(); rumG.gain.value = 0; lfo = ac.createOscillator(); lfo.type = 'square'; lfoG = ac.createGain(); lfoG.gain.value = 0; lfo.connect(lfoG).connect(rumG.gain); lfo.start(); n.connect(rumF).connect(rumG).connect(ac.destination); n.start();   // le bruit du revetement ; paves : hache par lfo
}
function beep(f, t = .12, v = .12, ty = 'triangle') { if (!ac || !sound) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + t); }
function engine(run) { if (!ac) return; const on = run && sound, r = sim.v / sim.m.vmax, gear = Math.min(4, Math.floor(r * 5)), rev = (r * 5 - gear) * .55 + .45; eng.forEach((o, i) => o.frequency.setTargetAtTime((46 + rev * 88 + gear * 13) * (i ? .5 : 1), ac.currentTime, .05)); engG.gain.setTargetAtTime(on ? .05 : 0, ac.currentTime, .1); windG.gain.setTargetAtTime(on ? .3 * r * r : 0, ac.currentTime, .15); skidG.gain.setTargetAtTime(on ? Math.min(.17, (sim.drift ? .05 + Math.abs(sim.slip) * .12 : 0) + (sim.off && sim.v > 5 ? .06 : 0)) : 0, ac.currentTime, .06);
  const R = sim.surf && !sim.air && RUM[(stage.surf || []).find((z) => sim.s >= z.a && sim.s < z.b)?.type], T = ac.currentTime, vol = on && R ? R[1] * Math.min(1, sim.v / 25) : 0; if (R) { rumF.frequency.setTargetAtTime(R[0], T, .08); lfo.frequency.setTargetAtTime(6 + sim.v * .7, T, .05); } rumG.gain.setTargetAtTime(vol, T, .08); lfoG.gain.setTargetAtTime(R ? vol * R[2] : 0, T, .08); }
const RUM = { sotolina: [2300, .13, .15], polna: [260, .3, .45], blato: [520, .2, .2], macky: [330, .26, .85] };   // hauteur, volume, saccade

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
  return { steer, brake, hand, gas: brake ? 0 : (touch && auto && !p) || keys.g || (p && p.buttons[7]?.value) || 0 };
}

// ---------------------------------------------------------------- bulles
const FACE = { think: 'think', ok: 'content', wow: 'bravo', oops: 'comfort' };
const face = (n) => { $('#face').src = `art/portraits/andrea-${FACE[n]}.webp`; };
const ICON = { 0: { crest: '⌒', flat: '↑', finish: '🏁', surf: '⚠️' }, 1: ['↖', '↗'], 2: ['←', '→'], 3: ['⬅', '➡'], 4: ['↶', '↷'] };
function showNote(n) {
  const el = $('#note'), k = SUBS[subs][1]; el.dataset.level = n.level; el.dataset.subs = k; $('#icon').textContent = n.level ? ICON[n.level][n.dir > 0 ? 0 : 1] : ICON[0][n.icon]; $('#sk').textContent = k === 'none' ? '🔊 …' : n.sk; $('#fr').textContent = k === 'full' ? n.fr : '';
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); face(n.level >= 3 || n.icon === 'surf' ? 'think' : n.icon === 'finish' ? 'wow' : 'ok'); speak(n.sk); beep(n.level >= 3 ? 740 : 560, .08, .06); if (!heard.has(n.sk)) heard.set(n.sk, n.fr);
}
function chat(who, sk, fr, say) { const c = $('#chat'); c.innerHTML = ''; const w = document.createElement('b'), s = document.createElement('span'), f = document.createElement('i'); w.textContent = who; s.textContent = sk; f.textContent = SUBS[subs][1] === 'full' ? fr : ''; c.append(w, s, f); c.classList.add('on'); chatT = 3.2; if (say) speak(sk); if (!heard.has(sk)) heard.set(sk, fr); }
const HIT = { balvan: ['To bola skala.', 'C\'était un rocher.'], slama: ['To bola slama.', 'C\'était de la paille.'] };
function events() {
  for (const e of sim.events.splice(0)) {
    if (e.type === 'note') showNote(e.note);
    else if (e.type === 'scrape') { beep(160, .12, .1, 'sawtooth'); view.sparks(...pos()); if (e.hard > .2) navigator.vibrate?.(40); } else if (e.type === 'crash') { beep(90, .35, .3, 'square'); navigator.vibrate?.(120); face('oops'); const m = HIT[e.what] || (/^(smrek|suchy|jarabina)/.test(e.what) ? ['To bol strom.', 'C\'était un arbre.'] : ['To bola značka.', 'C\'était un panneau.']); chat('🐰', ...m, true); view.puff(...pos(), 8, 1.6); } else if (e.type === 'reset') { chat('🧭', 'Prepočítavam trasu…', 'Recalcul de l\'itinéraire…', true); face('oops'); } else if (e.type === 'jump') chat('🧢', 'Juchú!', 'Youhou !', false);
    else if (e.type === 'land') { beep(120, .15, .2, 'square'); view.puff(...pos(), 5, 1.1); } else if (e.type === 'finish') finish(e.time);
  }
}
const pos = () => { const p = track.pos(sim.s, sim.d); return [p.x, p.y, p.z]; };

// ---------------------------------------------------------------- deroulement
function show(id) { document.body.dataset.state = state; document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id; }); }
function fresh(m) { track = buildTrack(stage); sim = new Sim(track, view.obstacles, m, effects(shop.on, hand)); view.wear(shop.on); talkI = 0; view.camP = null; placeI = 0; saidKids = false; heard = new Map(); chatT = 0; $('#chat').classList.remove('on'); $('#place').classList.remove('on'); }
function title() { state = 'title'; fresh('lahke'); sim.running = true; show('title'); const b = store.get(`${stage.id}:${mode}`, null); $('#best').textContent = b ? `Rekord ${MODES[mode].name} : ${fmt(b)}` : `Zlatý čas : ${fmt(stage.gold)}`; document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.mode === mode)); $('#subs').textContent = SUBS[subs][0]; label(); }
// le choix de la speciale : numero, noms, medaille obtenue
const medal = (id) => { const st = STAGES.find((x) => x.id === id), b = Math.min(...Object.keys(MODES).map((m) => store.get(`${id}:${m}`, null) ?? 1e9)); return b <= st.gold ? '🥇' : b <= st.silver ? '🥈' : b < 1e9 ? '🥉' : ''; };
function label() { const i = STAGES.indexOf(stage); $('#num').textContent = `${i + 1} / ${STAGES.length} · ${stage.region}`; $('#name').textContent = `${stage.name} ${medal(stage.id)}`; $('#way').textContent = `${stage.from} → ${stage.to}`; $('#what').textContent = stage.fr; document.title = `Zajko Rally — ${stage.name}`; }
let busy = false;
async function choose(step) { if (busy) return; busy = true; stage = STAGES[(STAGES.indexOf(stage) + step + STAGES.length) % STAGES.length]; store.set('stage', stage.id); label(); $('#best').textContent = 'Načítavam… (chargement)'; await new Promise((r) => setTimeout(r, 30)); try { track = buildTrack(stage); await view.load(stage, track); title(); } finally { busy = false; } }
function start() { if (busy) return; audio(); ac?.resume?.(); fresh(mode); state = 'count'; count = 3.6; show(''); $('#sk').textContent = 'Pripravený?'; $('#fr').textContent = subs === 0 ? 'Prêt ?' : ''; $('#icon').textContent = '•'; $('#note').dataset.level = 0; face('ok'); }
function pause() { if (state === 'race') { state = 'pause'; show('pause'); engine(false); } else if (state === 'pause') { state = 'race'; show(''); last = performance.now(); } }
function finish(t) {
  const k = `${stage.id}:${mode}`, old = store.get(k, null), rec = !old || t < old; if (rec) store.set(k, Math.round(t * 10) / 10);
  const m = t <= stage.gold ? ['🥇', 'Zlatý čas!', 'Temps en or !'] : t <= stage.silver ? ['🥈', 'Výborne!', 'Excellent !'] : ['🥉', 'Pomaly ďalej zájdeš.', 'Qui va lentement va loin.'];
  setTimeout(() => { state = 'end'; show('end'); engine(false); $('#medal').textContent = m[0]; $('#endSk').textContent = m[1]; $('#endFr').textContent = m[2]; $('#endTime').textContent = fmt(t) + (rec && old ? ' · nový rekord!' : ''); const n = sim.resets + sim.crashes; $('#endInfo').textContent = n ? `${n} sortie${n > 1 ? 's' : ''} de route ou choc${n > 1 ? 's' : ''}` : 'Pas une égratignure !'; speak(m[1]); const won = { '🥇': 5, '🥈': 3, '🥉': 2 }[m[0]] + (n ? 0 : 1); $('#won').textContent = `+ ${won} 🌰 pour l'atelier (tu en as ${shop.earn(won)})`;
    const l = $('#words'); l.innerHTML = ''; for (const [sk, fr] of heard) { const b = document.createElement('button'); b.type = 'button'; const s = document.createElement('b'), f = document.createElement('span'); s.textContent = sk; f.textContent = fr; b.append(s, f); b.addEventListener('click', () => speak(sk, true)); l.append(b); } }, 2300);
}
const COUNT = [['Štart!', 'Partez !'], ['Jeden', 'Un'], ['Dva', 'Deux'], ['Tri', 'Trois']];
function tick(dt) {
  if (state === 'title') { const i = bot(sim, .8); sim.braking = i.brake; sim.step(dt, i); sim.events.length = 0; if (sim.done) fresh('lahke'), sim.running = true; } else if (state === 'count') { const a = Math.ceil(count); count -= dt; const b = Math.ceil(count); if (b !== a && b >= 0 && b < 4) { const c = COUNT[b]; if (c) { $('#count').textContent = c[0]; $('#count').classList.remove('pop'); void $('#count').offsetWidth; $('#count').classList.add('pop'); speak(c[0]); beep(b ? 440 : 880, b ? .15 : .4, .2); } } if (count <= 0) { state = 'race'; document.body.dataset.state = state; sim.running = true; setTimeout(() => { $('#count').textContent = ''; }, 700); } } else if (state === 'race') {
    const i = input(); sim.braking = i.brake; sim.step(dt, i); events(); const p = stage.places[placeI]; if (p && sim.s > p.s) { placeI++; $('#place').innerHTML = ''; const b = document.createElement('b'), f = document.createElement('span'); b.textContent = p.sk; f.textContent = p.fr; $('#place').append(b, f); $('#place').classList.add('on'); setTimeout(() => $('#place').classList.remove('on'), 4200); }
    const w = stage.talk[talkI]; if (w && sim.s > w[0]) { talkI++; chat(w[1], w[2], w[3], false); }
    if (!saidKids && sim.s > track.len * .52) { saidKids = true; chat('🐇', 'Už sme tam?', 'On est arrivés ?', false); }
  }
  if (chatT > 0 && (chatT -= dt) <= 0) $('#chat').classList.remove('on');
}
function hud() { $('#speed').textContent = Math.round(sim.v * 3.6); $('#time').textContent = fmt(sim.time); $('#bar i').style.width = (100 * Math.min(1, sim.s / track.finish)).toFixed(1) + '%'; }
function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (state !== 'pause' && state !== 'load' && !busy) { acc += dt; while (acc >= 1 / 120) { tick(1 / 120); acc -= 1 / 120; } } if (state !== 'load' && !busy) { view.frame(sim, state === 'pause' ? 0 : dt); if (state !== 'title') { hud(); engine(state === 'race' && !sim.done); } } requestAnimationFrame(loop); }

let back = 'title'; const open = (id) => { back = state === 'pause' ? 'pause' : 'title'; if (id === 'garage') shop.open(); show(id); }; const close = () => { if (back === 'title') title(); else show(back); };
$('#toGarage').addEventListener('click', () => { audio(); open('garage'); }); document.querySelectorAll('[data-tune]').forEach((b) => b.addEventListener('click', () => open('tune'))); document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', close));
$('#prev').addEventListener('click', () => choose(-1)); $('#next').addEventListener('click', () => choose(1)); $('#go').addEventListener('click', start); $('#again').addEventListener('click', start); $('#restart').addEventListener('click', start); $('#resume').addEventListener('click', pause); $('#pauseBtn').addEventListener('click', pause);
for (const b of document.querySelectorAll('[data-title]')) b.addEventListener('click', title);
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; store.set('mode', mode); title(); }));
$('#subs').addEventListener('click', () => { subs = (subs + 1) % 3; store.set('subs', subs); $('#subs').textContent = SUBS[subs][0]; });
const syncAuto = () => { $('#auto').textContent = auto ? 'Plyn : sám (accélération automatique)' : 'Plyn : tvoj palec (tu accélères)'; document.body.dataset.auto = auto ? 1 : 0; }; $('#auto').addEventListener('click', () => { auto = !auto; store.set('auto', auto); syncAuto(); }); syncAuto();
const syncSound = () => { $('#snd').textContent = sound ? '🔊' : '🔇'; }; $('#snd').addEventListener('click', () => { sound = !sound; store.set('sound', sound); syncSound(); if (!sound && 'speechSynthesis' in window) speechSynthesis.cancel(); }); syncSound();
addEventListener('resize', () => view.resize());
(async () => { track = buildTrack(stage); await view.load(stage, track); title(); requestAnimationFrame(loop); window.__rally = { get sim() { return sim; }, get state() { return state; }, get track() { return track; }, get stage() { return stage; }, choose, STAGES, shop, view, start, bot, tick, hud, setTouch: (v) => { touch = v; }, keys }; })().catch((e) => { $('#loading').textContent = 'Le jeu n\'a pas pu démarrer : ' + e.message; console.error(e); });
