// Pencher le telephone pour tourner, comme un volant. En option (reglages), les boutons restent par defaut.
// On lit la gravite dans le repere de l'ecran : seule compte sa composante gauche-droite, donc ca marche
// tenu droit, incline ou presque a plat, en paysage comme en portrait.
const PLEIN = [35, 25, 17], MORT = 2.5, RAD = Math.PI / 180;   // degres pour braquer a fond (doux, normal, vif), zone morte

export function naklon({ store, hint, tr }) {
  let on = false, zero = null, roll = 0, vu = false, garde = 0;
  const sens = () => store.get('naklon_s', 1), $ = (s) => document.querySelector(s);
  function lire(e) {
    if (e.beta == null || e.gamma == null) return;
    const b = e.beta * RAD, g = e.gamma * RAD, a = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD;
    const sx = Math.cos(b) * Math.sin(g) * Math.cos(a) + Math.sin(b) * Math.sin(a);
    const r = Math.asin(Math.max(-1, Math.min(1, sx))) / RAD;
    roll = vu ? roll + (r - roll) * .5 : r; vu = true; if (zero === null) zero = roll;
  }
  const stred = () => { zero = vu ? roll : null; };
  function stop() { on = false; clearTimeout(garde); removeEventListener('deviceorientation', lire); document.body.classList.remove('naklon'); }
  function refus(msg) { stop(); store.set('naklon', 0); hint(tr(msg), 4); ui(); }
  async function go() {   // a appeler depuis un geste (iPhone demande la permission a ce moment-la)
    const D = window.DeviceOrientationEvent; if (!D) return refus('Pas de capteur sur cet appareil');
    if (D.requestPermission) { try { if (await D.requestPermission() !== 'granted') return refus('Capteur refusé'); } catch { return refus('Capteur refusé'); } }
    stop(); on = true; vu = false; zero = null; addEventListener('deviceorientation', lire); document.body.classList.add('naklon');
    garde = setTimeout(() => { if (on && !vu) refus('Pas de capteur sur cet appareil'); }, 2000); ui();
  }
  function ui() {
    for (const b of document.querySelectorAll('#nast [data-n]')) b.setAttribute('aria-pressed', +b.dataset.n === (store.get('naklon', 0) ? 1 : 0));
    for (const b of document.querySelectorAll('#nast [data-v]')) b.setAttribute('aria-pressed', +b.dataset.v === sens());
    if ($('#nsens')) $('#nsens').hidden = !store.get('naklon', 0);
  }
  $('#nnak').hidden = false;
  $('#nast').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { store.set('naklon', +b.dataset.n); if (+b.dataset.n) go(); else { stop(); ui(); } } if (b.dataset.v) { store.set('naklon_s', +b.dataset.v); ui(); } });
  $('#stred').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); stred(); hint(tr('Volant recentré'), 1.5); });
  screen.orientation?.addEventListener('change', () => { vu = false; zero = null; });
  if (store.get('naklon', 0)) addEventListener('click', () => go(), { once: true, capture: true });   // le choix est retenu : on reprend au premier appui
  ui();
  return {
    get on() { return on; }, stred,
    // -1 a 1, positif vers la gauche comme le reste du jeu
    steer() { if (!on || zero === null) return 0; const d = roll - zero, v = (Math.abs(d) - MORT) / (PLEIN[sens()] - MORT); return v <= 0 ? 0 : -Math.sign(d) * Math.min(1, v); },
  };
}
