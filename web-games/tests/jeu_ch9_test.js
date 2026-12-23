// Joue le chapitre 9 de Zajko Quest v2 (« Le lac du haut ») dans Chromium : on part de la ville, avec l'etat de fin du ch. 8.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch9_test.js
// Conception : docs/Jeu-conception-v2.md, section 9 (chapitre 9).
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
  const fail = async (m) => { console.error('ECHEC :', m, errs.slice(0,3).join(' / ')); await shot('zz_echec'); process.exit(1); };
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
    g.cards = ['kniha', 'fontana', 'permis', 'register_sucho', 'register_nula', 'mokrad', 'fotka_vykop', 'web_kopia', 'video', 'dodak', 'merac180', 'treba_cisla', 'treba_vnutri', 'marek_program'];
    g.flags = { mato_in: true, katka_in: true, piece6: true, piece7: true, ch8_done: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 3, max: 5, dead: false };
    g.enter('st_mesto');
  });
  // ---------------------------------------------------------------- 1. la ville : Jan, Dychaj, le chemin
  picks = [1, 0];   // mauvaise forme, puis « Dýchaj. »
  await idle('intro ville'); s = await st();
  if (!s.flags.jan_calm || !s.items.includes('orechy') || !s.cards.includes('cesta_jazero')) await fail('Jan ' + JSON.stringify(s));
  await shot('90_mesto');
  // mauvais ordre : cafe d'abord -> reinitialisation
  await useW(1030, 520, 'cafe', 1030);
  await useW(780, 450, 'pharmacie trop tot', 780); s = await st(); if (s.flags.route) await fail('route sans boulangerie');
  await useW(220, 440, 'boulangerie', 220);
  await useW(780, 450, 'pharmacie', 780);
  await useW(1550, 440, 'patisserie', 1550); s = await st(); if (!s.flags.route_ok) await fail('route_ok ' + JSON.stringify(s.flags));
  await useW(460, 440, 'escalier 1 (boucle)', 460); s = await st(); if (s.sc !== 'st_mesto') await fail('escalier 1 doit boucler');
  await shot('91_boucle');
  await useW(1285, 440, 'escalier 2', 1285);
  await until((q) => q.sc === 'st_jazera', 'lac', 4000);
  // ---------------------------------------------------------------- 2. le lac
  await idle('intro lac'); await shot('92_jazera');
  picks = [1, 0];
  await useW(1040, 600, 'Jan regle (faux)', 1150);
  await useW(1040, 600, 'Jan regle', 1150);
  await pg.waitForTimeout(500); await idle('regle'); s = await st();
  await shot('93_regle');
  if (!s.items.includes('pravitko')) await fail('pas de regle ' + JSON.stringify(s));
  await itemW('pravitko', 870, 500, 'regle a Vydrova', 870); s = await st(); if (!s.flags.vydra_ok) await fail('vydra_ok');
  picks = [1, 0];
  await clickW(680, 480, 'banc', 680);
  await until((q) => q.panel && q.panel !== 'map', 'panneau banc', 600);
  await shot('94_banc');
  // sept noix
  const SHUF = [4, 1, 6, 0, 3, 5, 2];
  for (let i = 0; i < 7; i++) await click(70 + i * 168 + 70, 300);
  await pg.waitForTimeout(900);
  await shot('95_banc_ordre');
  const order = [0, 1, 2, 3, 4, 5, 6];
  for (const id of order) { const slot = SHUF.indexOf(id); await click(70 + slot * 168 + 70, 300); await pg.waitForTimeout(120); }
  await idle('banc fini'); s = await st(); if (!s.flags.bench_done) await fail('bench_done ' + JSON.stringify(s));
  await clickW(440, 420, 'tableau', 440); await until((q) => q.panel && q.panel !== 'map', 'panneau tableau', 600); await shot('96_tableau_panel');
  await click(300, 395); await click(560, 455); await pg.waitForTimeout(6000); await shot('97_tableau_vide');
  await click(1090 + 20, 664 + 10); await idle('tableau fini'); s = await st(); if (!s.flags.schema_ok) await fail('schema_ok ' + JSON.stringify(s.flags));
  await useW(1110, 370, 'roue 2', 1110); await useW(960, 370, 'roue 1', 960); await useW(1255, 370, 'roue 3', 1255);
  await shot('98_roue3');
  await useW(1255, 370, 'fermer 3', 1255); await clickW(960, 370, 'fermer 1', 960);
  await until((q) => q.q, 'question jazero', 3000);
  for (const [a, b2] of [['tajch_klesa', 'mokrad'], ['koleso3', 'dodak'], ['pramen_nula', 'register_nula']]) { await pickCards(a, b2); await pg.waitForTimeout(400); while ((await st()).dlg) { await click(640, 600); await pg.waitForTimeout(80); } }
  await until((q) => q.sc === 'st_kancelaria', 'bureau', 6000);
  // ---------------------------------------------------------------- 3. le bureau
  await idle('intro bureau'); await shot('99_kancelaria');
  await clickW(520, 300, 'boites', 820); await until((q) => q.panel && q.panel !== 'map', 'panneau boites', 800);
  await shot('9a_boites');
  const go = async (n, bx, by) => { for (let i = 0; i < n; i++) { await click(bx, by); await pg.waitForTimeout(40); } };
  await go(4, 90 + 10, 560 + 10);   // ligne 4 -> 0 (haut)
  await go(1, 430 + 10, 590 + 10);  // colonne 0 -> 1
  await click(640 + 10, 590 + 10); await pg.waitForTimeout(200);
  await go(2, 90 + 10, 620 + 10); await click(640 + 10, 590 + 10); await pg.waitForTimeout(200);
  await go(2, 90 + 10, 620 + 10); await click(640 + 10, 590 + 10); await pg.waitForTimeout(1500);
  await until((q) => q.q, 'boites finies', 3000); s = await st(); if (!s.flags.kanc_done) await fail('kanc_done ' + JSON.stringify(s));
  await until((q) => q.q, 'question trou', 3000);
  for (const [a, b2] of [['trou2', 'zapisnik_roky'], ['trou2', 'marek_program']]) { await pickCards(a, b2); await pg.waitForTimeout(400); while ((await st()).dlg) { await click(640, 600); await pg.waitForTimeout(80); } }
  await idle('q_trou'); s = await st(); if (!s.cards.includes('vydra_svedok')) await fail('vydra_svedok ' + JSON.stringify(s.cards));
  await useW(160, 400, 'porte', 180);
  await until((q) => q.sc === 'vl_kupe', 'le train du chapitre 10', 8000);
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 9 joue de bout en bout');
  await b.close(); srv.close();
})();
