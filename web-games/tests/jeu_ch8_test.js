// Joue le chapitre 8 de Zajko Quest v2 (« Deň otvorených dverí ») dans Chromium : on part de l'entree du datacentre, avec l'etat de fin du ch. 7.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch8_test.js
// Conception : docs/Jeu-conception-v2.md, section 8 (chapitre 8).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader('Content-Type', mt[path.extname(p)] || 'application/octet-stream'); r.end(d); } });
}).listen(0);
(async () => {
  const port = srv.address().port, b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } });
  var shot = async (n) => { if (process.env.SHOTS) await pg.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
  const fail = async (m) => { console.error('ECHEC :', m); await shot('zz_echec'); process.exit(1); };
  const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  const missing = []; pg.on('response', (r) => { if (r.status() === 404 && !/\/audio\//.test(r.url())) missing.push(r.url()); });   // les sons pas encore trouves (docs/Sons-a-chercher.md) sont ignores
  await pg.goto(`http://localhost:${port}/aventure/jeu.html`);
  await pg.waitForFunction(() => window.__zajka && window.__zajka.scene);
  await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForFunction(() => window.__zajka && window.__zajka.scene);
  const click = (x, y) => pg.evaluate(([x, y]) => __zajka.click([x, y]), [x, y]);
  const st = () => pg.evaluate(() => ({ sc: __zajka.scene.id, flags: __zajka.flags, items: __zajka.items, dlg: !!__zajka.dialog, ch: !!__zajka.choices, busy: __zajka.busy, panel: __zajka.panel, end: !!__zajka.endCard, cards: __zajka.cards, struck: __zajka.struck || [], q: !!__zajka.boardQ, sel: __zajka.boardSel.length, dsk: __zajka.dialog && __zajka.dialog.sk }));
  let picks = [];
  const until = async (fn, what, n) => {
    for (let i = 0; i < (n || 1500); i++) {
      const s = await st();
      if (fn(s)) { if (process.env.V) console.log("..", what); return s; }
      if (s.panel === 'map') await click(640, 360);
      else if (s.dlg) await click(640, 600);
      else if (s.ch) { const n2 = await pg.evaluate(() => __zajka.choices.opts.length); const k = picks.length ? picks.shift() : 0; await pg.evaluate(([k, n2]) => { const r = __zajka.choiceRect(k, n2); __zajka.click([r.x + 10, r.y + 10]); }, [k, n2]); }
      await pg.waitForTimeout(30);
    }
    await fail(what + ' ' + JSON.stringify(await st()));
  };
  const idle = (what) => until((s) => !s.busy && !s.dlg && !s.ch && !s.panel, what);
  const near = async (wx) => { await pg.evaluate(async (x) => { await __zajka.walk('fox', x, 650); __zajka.cam = __zajka.camTarget(); }, wx); return pg.evaluate(() => __zajka.cam); };
  const useW = async (wx, wy, what, gx) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); await click(wx - cam, wy); await idle(what); };
  const itemW = async (name, wx, wy, what, gx) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); await pg.evaluate((n) => { __zajka.selected = n; }, name); await click(wx - cam, wy); await idle(what); };
  // sans marcher (la gorge : Gab est sur les echelles) : la camera suit Gab, on clique a l'ecran
  const useHere = async (wx, wy, what) => { await idle('avant ' + what); const cam = await pg.evaluate(() => { __zajka.cam = __zajka.camTarget(); return __zajka.cam; }); await click(wx - cam, wy); await idle(what); };
  const clickW = async (wx, wy, what, gx, item) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); if (item) await pg.evaluate((n) => { __zajka.selected = n; }, item); await click(wx - cam, wy); };
  const pickCards = async (a, b2) => {
    for (const id of [a, b2]) { await pg.evaluate((id) => { const r = __zajka.boardCardRects().find((q) => q.id === id); __zajka.click([r.x + r.w / 2, r.y + r.h / 2]); }, id); await pg.waitForTimeout(80); }
  };


  let s;
  await pg.evaluate(() => {
    const g = __zajka;
    g.items = ['flasa', 'pero', 'vizitka', 'nabijacka', 'pohar'];
    g.cards = ['kniha', 'fontana', 'zastavka', 'telefon', 'fotky', 'permis', 'pan', 'bobry', 'potok_raj', 'register_sucho', 'register_nula', 'stroje', 'mokrad', 'bager_sirka', 'fotka_vykop', 'vizitka', 'ruka', 'sucho', 'krabicka', 'sused', 'poklop', 'web42', 'web_kopia', 'starosta', 'marek', 'para', 'teplota', 'video', 'marek_videl', 'beton', 'web_zmena', 'starosta_kecal', 'treba_cisla', 'treba_vnutri', 'stavba', 'plan_voda', 'dodak'];
    g.struck = ['bobry', 'sucho', 'stavba']; g.solved = ['q_nahoda', 'q_nula', 'q_sucho', 'q_kabel', 'q_cisla', 'q_dodak'];
    g.flags = { mato_in: true, katka_in: true, piece6: true, ch7_done: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 3, max: 5, dead: false };
    g.enter('dc_vstup');
  });
  // ---------------------------------------------------------------- 1. l'entree : hostesse, gril, programme, plan
  await idle('intro entree'); await shot('80_vstup');
  picks = [1, 0];   // limonade : mauvaise forme puis bonne
  await useW(520, 520, 'hostesse limonade (faux)', 640); s = await st(); if (s.flags.limo_ok) await fail('limonade acceptee a tort');
  await useW(520, 520, 'hostesse limonade', 640); s = await st(); if (!s.flags.limo_ok || !s.items.includes('pohar_lep')) await fail('limonade ' + JSON.stringify(s.flags));
  picks = [2, 0];
  await useW(520, 520, 'hostesse visacka (faux)', 640);
  await useW(520, 520, 'hostesse visacka', 640); s = await st(); if (!s.items.includes('visacka')) await fail('visacka absente');
  await useW(740, 440, 'gril', 720); s = await st(); if (!s.items.includes('parok') || !s.items.includes('servitka')) await fail('parok/servitka absents');
  await useW(950, 450, 'programme', 950); s = await st(); if (!s.cards.includes('prehliadka')) await fail('carte prehliadka');
  await useW(1450, 390, 'plan evacuation', 1450); s = await st(); if (!s.flags.evak_ok) await fail('evak_ok');
  await shot('81_vstup_fin');
  await useW(1240, 430, 'portes vitrees', 1240);
  await until((q) => q.sc === 'dc_hala', 'hall', 3000);
  // ---------------------------------------------------------------- 2. le hall : guide puis agent
  await idle('intro hall'); await shot('82_hala');
  // l'agent avant le guide : refuse
  await itemW('parok', 300, 450, 'parok pour Mato trop tot', 360);
  s = await st(); if (s.flags.agent_away || !s.items.includes('parok')) await fail('Mato a cru pouvoir passer avant le guide');
  // le guide : la question fermee d'abord (rate), puis deux questions longues
  picks = [3];
  await useW(440, 450, 'Katka : Je tu wifi', 540); s = await st(); if (s.flags.guide_busy) await fail('guide occupe par une question fermee');
  picks = [0]; await useW(440, 450, 'Katka : question 1', 540);
  picks = [1]; await useW(440, 450, 'Katka : question 2', 540);
  s = await st(); if (!s.flags.guide_busy) await fail('guide pas occupe ' + JSON.stringify(s.flags));
  await shot('83_guide_occupe');
  // la porte avant l'agent : refus
  await useW(1580, 300, 'porte trop tot', 1480); s = await st(); if (s.sc !== 'dc_hala') await fail('la porte s\'est ouverte avant le depart de l\'agent');
  await itemW('parok', 300, 450, 'parok pour Mato', 360);
  s = await st(); if (!s.flags.agent_away || s.items.includes('parok')) await fail('agent pas parti ' + JSON.stringify(s.flags));
  await shot('84_mato_coince');
  picks = [0, 1];   // panneau : faux puis juste
  await useW(1580, 300, 'porte', 1480); await useW(1580, 300, 'porte (2e essai)', 1480);
  await until((q) => q.sc === 'dc_cerpadla', 'salle des pompes', 4000);
  // ---------------------------------------------------------------- 3. les pompes : photo floue, essuyer, cadrer, lire le compteur
  await idle('intro pompes'); await shot('85_cerpadla');
  await clickW(1170, 400, 'compteur (photo floue)', 1170);
  await until((q) => q.panel === 'custom', 'panneau photo flou', 3000); await shot('86_photo_floue');
  await click(640, 300);
  await idle('apres la photo floue'); s = await st(); if (!s.flags.blurry || !s.items.includes('fotka_hmla')) await fail('photo floue ' + JSON.stringify(s.flags));
  await clickW(1170, 400, 'essuyer', 1170, 'servitka');
  await until((q) => q.panel === 'custom', 'panneau photo net', 3000);
  await click(280, 300); await pg.waitForTimeout(700);   // gauche : rate
  await until((q) => q.dlg, 'Katka : il manque le compteur', 2000);
  await idle('apres cadrage rate'); s = await st(); if (s.flags.photo_ok) await fail('photo acceptee a gauche');
  await clickW(1170, 400, 'compteur (2e essai)', 1170);
  await until((q) => q.panel === 'custom', 'panneau photo net bis', 3000); await shot('87_photo_nette');
  await click(640, 300); await pg.waitForTimeout(700);   // centre
  await until((q) => q.panel === 'custom' && q.flags.photo_ok, 'compteur zoom', 3000); await shot('88_compteur');
  picks = [0, 1, 2];
  await click(640, 400);
  await until((q) => q.q, 'question q_merac', 5000);
  await pickCards('permis', 'merac180');
  await until((q) => q.flags.piece7 && q.sc === 'dc_cerpadla', 'piece 7', 3000);
  await idle('arrivee de Marek'); await shot('89_marek');
  // ---------------------------------------------------------------- 4. Marek : les sujets
  picks = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];   // nerozumiem, bageta, povolenie, snimky, kto, povedat, deti (les sujets utilises disparaissent)
  await clickW(1720, 450, 'Marek : sujets', 1600);
  await until((q) => q.q, 'question q_okruh', 6000);
  await pickCards('okruh25', 'teplota');
  await idle('apres q_okruh'); s = await st();
  if (!s.flags.marek_done) await fail('Marek pas ebranle ' + JSON.stringify(s.flags));
  if (!s.cards.includes('okruh25') || !s.cards.includes('marek_program') || !s.cards.includes('vnutri_marek')) await fail('cartes Marek ' + JSON.stringify(s.cards));
  await shot('90_marek_fin');
  // ---------------------------------------------------------------- 5. la sortie
  await useW(2000, 420, 'escalier droit', 2000);
  await until((q) => q.sc === 'dc_stromy', 'derriere les arbres', 4000);
  await shot('91_stromy');
  await until((q) => q.end, 'fin de l\'apercu', 8000);
  s = await st(); if (!s.flags.piece7 || !s.flags.ch8_done) await fail('flags de fin ' + JSON.stringify(s.flags));
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 8 joue de bout en bout');
  await b.close(); srv.close();
})();
