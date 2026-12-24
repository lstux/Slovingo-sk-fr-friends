// L'atelier de Marek (le blaireau de Friends, qui a quitte le datacentre) : accessoires de tuning familial. Un par emplacement ; chacun multiplie des reglages de la voiture (TUNE, sim.js).
// Monnaie : les sisky (sg. siska : pomme de pin, et aussi beignet). Slovaque a faire relire par un natif.
import { TUNE } from './sim.js?v=20';
import { PAINTED } from './art.js?v=20';
export const SLOTS = { strecha: ['Strecha', 'le toit'], vnutro: ['Vnútro', 'l\'intérieur'], zadok: ['Zadok', 'l\'arrière'], motor: ['Motor a kolesá', 'moteur et roues'] };
// [emplacement, emoji provisoire, prix, nom sk, nom fr, effets, boniment sk, boniment fr, case de « doplnky » visible sur la voiture]
const I = {
  vlajky: ['strecha', '🚩', 2, 'Vlajočky fanúšika', 'petits drapeaux de supporter', { acc: 1.04 }, 'S vlajkou ide každé auto lepšie.', 'Avec un drapeau, toutes les voitures vont mieux.', 3],
  lyze: ['strecha', '🎿', 4, 'Lyže v lete', 'skis en plein été', { off: 1.4, vmax: .96 }, 'Nikdy nevieš, kedy napadne sneh.', 'On ne sait jamais quand la neige va tomber.', 2],
  box: ['strecha', '🧳', 6, 'Aerodynamický strešný box', 'coffre de toit aérodynamique', { vmax: 1.1, grip: .95 }, 'S týmto boxom letíš ako raketa.', 'Avec ce coffre, tu files comme une fusée.', 0],
  doska: ['strecha', '🪽', 8, 'Krídlo zo žehliacej dosky', 'aileron en planche à repasser', { grip: 1.12, vmax: .95 }, 'Moja žena ju stále hľadá.', 'Ma femme la cherche toujours.', 1],
  gulicky: ['vnutro', '🟤', 4, 'Poťah z drevených guličiek', 'housse à billes de bois', { brake: 1.14 }, 'Masáž pri každom brzdení.', 'Un massage à chaque freinage.'],
  volant: ['vnutro', '🧶', 5, 'Chlpatý volant', 'volant en moumoute', { steer: 1.3, grip: .98 }, 'Teplý, mäkký a športový.', 'Chaud, doux et sportif.'],
  psik: ['vnutro', '🐶', 6, 'Kývajúci psík', 'chien qui hoche la tête', { drift: 1.2 }, 'Kýva hlavou. Vždy s tebou súhlasí.', 'Il hoche la tête. Il est toujours d\'accord avec toi.'],
  sedacka: ['vnutro', '💺', 9, 'Karbónová detská sedačka', 'siège enfant en carbone', { mass: .88 }, 'Dieťa je ľahšie. Teda, sedačka.', 'L\'enfant est plus léger. Enfin, le siège.'],
  nalepka: ['zadok', '👶', 2, 'Nálepka „Dieťa v aute“', 'autocollant « Bébé à bord »', { vmax: 1.04 }, 'Športová verzia. Vidíš ten blesk?', 'Version sport. Tu vois l\'éclair ?', 7],
  lopticka: ['zadok', '🎾', 3, 'Tenisová loptička na ťažné', 'balle de tennis sur l\'attache-remorque', { drift: 1.1, acc: 1.02 }, 'Priamo z Wimbledonu. Možno.', 'Tout droit de Wimbledon. Peut-être.', 4],
  zemiaky: ['zadok', '🥔', 5, 'Vrece zemiakov od babky', 'sac de patates de mamie', { mass: 1.12, grip: 1.14 }, 'Auto drží a večera je istá.', 'La voiture tient la route et le dîner est assuré.', 6],
  chladnicka: ['zadok', '🧊', 10, 'Turbo chladnička', 'glacière turbo', { acc: 1.2, mass: 1.06 }, 'Chladí motor aj malinovku.', 'Elle refroidit le moteur et la limonade.', 5],
  stromcek: ['motor', '🌲', 1, 'Vonný stromček', 'sapin désodorisant', { acc: 1.05 }, 'Plus päť koní. Smrekových.', 'Cinq chevaux de plus. En épicéa.'],
  paska: ['motor', '🩹', 3, 'Strieborná lepiaca páska', 'ruban adhésif argenté', { mass: .95, brake: 1.04 }, 'Drží všetko. Aj motor.', 'Il tient tout. Même le moteur.'],
  kazeta: ['motor', '📼', 5, 'Kazeta s dychovkou', 'cassette de fanfare', { acc: 1.12, steer: .95 }, 'Pôjdeš rýchlejšie, aby to už skončilo.', 'Tu iras plus vite, pour que ça finisse.'],
  retaze: ['motor', '⛓️', 7, 'Snehové reťaze', 'chaînes à neige', { off: 1.7, grip: 1.08, vmax: .92 }, 'V lete je na ne zľava.', 'En été, elles sont en promotion.'],
};
export const ITEMS = Object.fromEntries(Object.entries(I).map(([id, a], i) => [id, { id, i, slot: a[0], emoji: a[1], price: a[2], sk: a[3], fr: a[4], fx: a[5], say: [a[6], a[7]], cell: a[8] }]));
export const effects = (on, base = {}) => { const t = {}; for (const k in TUNE) { t[k] = base[k] ?? 1; for (const s in on) if (ITEMS[on[s]]) t[k] *= ITEMS[on[s]].fx[k] ?? 1; } return t; };
const HELLO = [['Vitaj u Mareka!', 'Bienvenue chez Marek !'], ['Už nerobím v datacentre. Tu je veselšie.', 'Je ne travaille plus au datacentre. Ici, c\'est plus gai.'], ['Mám štyri deti. Viem, čo auto potrebuje.', 'J\'ai quatre enfants. Je sais de quoi une voiture a besoin.'], ['Pre teba špeciálna cena.', 'Pour toi, prix spécial.'], ['Auto je pekné, ale chýba mu štýl.', 'Elle est jolie, cette voiture, mais elle manque de style.'], ['Garancia do prvej zákruty.', 'Garantie jusqu\'au premier virage.']];
const POOR = ['Nemáš dosť šišiek, kamarát.', 'Tu n\'as pas assez de pommes de pin, mon ami.'], OFF = ['Dolu? Škoda. Také pekné…', 'On l\'enlève ? Dommage. Si joli…'], DONE = ['Hotovo! Ako nové.', 'Et voilà ! Comme neuf.'];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// une case d'une planche peinte (4 x 2), ou l'emoji en attendant
const icon = (sheet, i, emoji, cls) => { const e = el('span', cls); if (PAINTED[sheet]) { e.style.backgroundImage = `url(${PAINTED[sheet]})`; e.style.backgroundPosition = `${(i % 4) * 100 / 3}% ${(i >> 2) * 100}%`; } else e.textContent = emoji; return e; };

export function garage({ root, store, speak, changed }) {
  const own = store.get('own', []), on = store.get('on', {}); let coins = store.get('sisky', 0), n = 0;
  const save = () => { store.set('own', own); store.set('on', on); store.set('sisky', coins); changed(); };
  const say = ([sk, fr], face = 0) => { const b = root.querySelector('.say'); b.replaceChildren(el('b', '', sk), el('i', '', fr)); root.querySelector('.boss').replaceChildren(icon('marek', face, '🦡', 'pic')); speak(sk); };
  function draw() {
    root.querySelector('.coins').textContent = `🌰 ${coins}`; const L = root.querySelector('.shop'); L.replaceChildren();
    for (const s in SLOTS) {
      const h = el('h3', '', SLOTS[s][0]); h.append(el('small', '', SLOTS[s][1])); const row = el('div', 'row');
      for (const it of Object.values(ITEMS)) if (it.slot === s) {
        const has = own.includes(it.id), worn = on[s] === it.id, b = el('button', 'item' + (worn ? ' worn' : has ? ' has' : coins < it.price ? ' poor' : '')); b.type = 'button';
        b.append(icon(it.i < 8 ? 'tovar_a' : 'tovar_b', it.i % 8, it.emoji, 'pic'), el('b', '', it.sk), el('small', '', it.fr)); const f = el('span', 'fx');
        for (const k in it.fx) { const v = it.fx[k], good = k === 'mass' ? v < 1 : v > 1; f.append(el('em', good ? 'up' : 'down', `${TUNE[k].fr.split(' :')[0]} ${v > 1 ? '+' : '−'}${Math.round(Math.abs(v - 1) * 100)} %`)); }
        b.append(f, el('span', 'price', worn ? '✔ monté' : has ? 'à monter' : `🌰 ${it.price}`));
        b.addEventListener('click', () => { if (worn) { delete on[s]; say(OFF, 4); } else if (has) { on[s] = it.id; say(DONE, 5); } else if (coins >= it.price) { coins -= it.price; own.push(it.id); on[s] = it.id; say(it.say, [1, 2, 3, 7][n++ % 4]); } else say(POOR, 6); save(); draw(); });
        row.append(b);
      }
      L.append(h, row);
    }
  }
  return { on, open() { if (PAINTED.garaz) root.style.background = `linear-gradient(#17262ecc, #17262eb0), url(${PAINTED.garaz}) center / cover fixed`; draw(); say(HELLO[Math.random() * HELLO.length | 0], 0); }, earn(k) { coins += k; save(); return coins; }, get coins() { return coins; } };
}

// Page d'essai : un curseur par reglage, pour trouver les bonnes valeurs au telephone.
export function sliders({ root, store, changed }) {
  const tune = store.get('tune', {}), box = root.querySelector('.sliders'), out = root.querySelector('.copy');
  const draw = () => { box.replaceChildren(); for (const k in TUNE) { const t = TUNE[k], l = el('label'), v = el('output', '', `${Math.round((tune[k] ?? 1) * 100)} %`), i = el('input'); i.type = 'range'; i.min = t.min; i.max = t.max; i.step = .05; i.value = tune[k] ?? 1; i.addEventListener('input', () => { tune[k] = +i.value; v.textContent = `${Math.round(i.value * 100)} %`; store.set('tune', tune); changed(); }); const n = el('span', '', t.fr); n.append(el('small', '', t.sk)); l.append(n, i, v); box.append(l); } };
  root.querySelector('.zero').addEventListener('click', () => { for (const k in tune) delete tune[k]; store.set('tune', tune); changed(); draw(); });
  out.addEventListener('click', async () => { const s = 'Réglages Zajko Rally : ' + Object.keys(TUNE).map((k) => `${k} ${(tune[k] ?? 1).toFixed(2)}`).join(', '); try { await navigator.clipboard.writeText(s); out.textContent = 'Copié ! Colle-les à Claude'; } catch (e) { out.textContent = s; } setTimeout(() => { out.textContent = 'Copier mes réglages'; }, 4000); });
  draw(); return tune;
}
