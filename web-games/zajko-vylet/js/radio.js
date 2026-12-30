// Radio Zajko : les morceaux sont enregistres d'avance (tools/hudba, de vrais instruments note par note) et lus comme un disque, au fil de l'eau.
// Melodies originales, sauf ticha (F. X. Gruber, 1818) et rolnicky (J. Pierpont, 1857). Slovaque a faire relire par un natif.
export const SONGS = {
  cardas: { sk: 'Čardáš na štvorke', fr: 'csardas en quatrième' }, noc: { sk: 'Nočná jazda', fr: 'conduite de nuit' }, polka: { sk: 'Dedinská polka', fr: 'la polka du village' }, tanec: { sk: 'Plný plyn', fr: 'à fond' },
  dazd: { sk: 'Dážď na Orave', fr: 'la pluie sur Orava' }, vracak: { sk: 'Vracák 95', fr: 'épingle 95' }, rolnicky: { sk: 'Rolničky', fr: 'Vive le vent' }, ticha: { sk: 'Tichá noc', fr: 'Douce nuit' },
};
export const LETO = ['cardas', 'tanec', 'polka', 'dazd', 'vracak', 'noc'], ZIMA = ['noc', 'rolnicky', 'ticha', 'cardas'];

/** L'autoradio. list : l'ordre des morceaux ; le bouton passe au suivant, puis eteint la radio apres le tour complet. */
export function radio(ac, { level = .5, list = LETO, changed } = {}) {
  const g = ac.createGain(), el = new Audio(); el.preload = 'auto'; ac.createMediaElementSource(el).connect(g); g.gain.value = 0; g.connect(ac.out || ac.destination);
  let cur = null, live = false, chyby = 0, cakaj = 0; const next = (id) => list[(list.indexOf(id) + 1) % list.length], hraj = () => { if (api.on && live && !document.hidden) el.play().catch(() => {}); };
  const api = {
    level, on: true, n: 0, el, get title() { return SONGS[cur]; },
    play(id) { cur = id; if (!api.on) return; changed?.(SONGS[id]); el.src = `hudba/${id}.mp3`; hraj(); }, stop() { el.pause(); },
    press(first = list[0]) { if (!api.on) { api.on = true; api.n = 0; api.play(first); } else if (++api.n >= list.length) { api.on = false; el.pause(); changed?.(null); } else api.play(next(cur)); },
    frame(run, talk) { if (run !== live) { live = run; clearTimeout(cakaj); if (run) hraj(); else cakaj = setTimeout(() => el.pause(), 900); } g.gain.setTargetAtTime(run ? api.level * (talk ? .3 : 1) : 0, ac.currentTime, talk ? .06 : .3); },
  };
  el.onended = () => { chyby = 0; api.play(next(cur)); }; el.onerror = () => { if (++chyby < list.length) setTimeout(() => api.play(next(cur)), 800); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else hraj(); });
  return api;
}
