// Joue le chapitre 11 de Zajko Quest v2 (« La voiture noire ») dans Chromium : on part du parvis de la tele, avec l'etat de fin du ch. 10.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch11_test.js
// Conception : docs/Jeu-conception-v2.md, section 11 (chapitre 11).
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
    g.items = ['flasa', 'pero', 'vizitka', 'nabijacka'];
    g.cards = ['permis', 'register_nula', 'fotka_vykop', 'web_kopia', 'video', 'dodak', 'merac180', 'vydra_data', 'veta', 'vizitka'];
    g.flags = { mato_in: true, katka_in: true, ch10_done: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 2, max: 5, dead: false };
    g.enter('tv_parvis');
  });
  await idle('intro'); await shot('b0_parvis');
  // ---------------------------------------------------------------- 1. le portier, les boites
  picks = [1, 0]; await useW(250, 500, 'portier', 360);
  s = await st(); if (!s.flags.poz_ask) await fail('poz_ask');
  picks = [0]; await useW(250, 500, 'francais', 360);
  picks = [2]; await useW(250, 500, 'Mato adulte', 360);
  picks = [1, 0]; await itemW('krabice', 250, 500, 'boites', 360);
  s = await st(); if (!s.flags.redak_in) await fail('redak_in ' + JSON.stringify(s.flags));
  await shot('b1_redak');
  // ---------------------------------------------------------------- 2. la redactrice : trois pieces
  await clickW(640, 540, 'redactrice', 700);
  await until((q) => q.panel && q.panel !== 'map', 'panneau redactrice', 800);
  await shot('b2_trois');
  const pr = (i) => [70 + (i % 4) * 290 + 135, 150 + Math.floor(i / 4) * 200 + 85];
  await click(...pr(3)); await click(...pr(4)); await click(...pr(5)); await click(640, 625); await pg.waitForTimeout(300);   // web_kopia refuse
  await click(...pr(6)); await click(640, 625);
  await idle('redac fin'); s = await st(); if (!s.flags.redak_ok) await fail('redak_ok ' + JSON.stringify(s.flags));
  // ---------------------------------------------------------------- 3. la voiture, le bras, la diversion
  await useW(1720, 530, 'voiture avant', 1760);
  await itemW('vizitka', 1050, 590, 'vizitka a Katka', 1100);
  s = await st(); if (!s.flags.auto_found) await fail('auto_found');
  picks = [0, 1, 2]; await useW(1720, 530, 'voiture 3', 1760);
  s = await st(); if (!s.flags.katka_ready) await fail('katka_ready');
  await useW(90, 560, 'plan', 150);
  await shot('b3_avant');
  // diversion : un « malin » (reset), puis les trois bons (l'ordre des choix tourne : [[0,1,2],[2,0,1],[1,2,0]])
  picks = [1];   // etape 1 : affiche [good, smart, dumb] -> 1 = smart
  await itemW('plan', 1622, 520, 'diversion rate', 1520);
  s = await st(); if (s.flags.zapisnik_ok) await fail('ne devait pas reussir');
  picks = [0, 1, 2, 0];   // etape1 good(0), etape2 [dumb,good,smart] good=1, etape3 [smart,dumb,good] good=2, merci
  await itemW('plan', 1622, 520, 'diversion', 1520);
  await shot('b4_carnet');
  s = await st(); if (!s.flags.zapisnik_ok || !s.items.includes('zapisnik')) await fail('carnet ' + JSON.stringify(s.flags));
  // ---------------------------------------------------------------- 4. l'arret : le 9 ; d'abord sans composter (amende)
  picks = [0, 2]; await useW(1990, 500, 'arret', 1990);
  await until((q) => q.sc === 'tram9', 'tram', 5000);
  await idle('tram intro'); await shot('b5_tram');
  await useW(1838, 470, 'Andrea sans composter', 1760);
  await until((q) => q.sc === 'tv_parvis', 'amende -> parvis', 6000);
  await idle('apres amende'); s = await st(); if (!s.items.includes('listky4')) await fail('listky4 ' + JSON.stringify(s.items));
  picks = [2]; await useW(1990, 500, 'arret 2', 1990);
  await until((q) => q.sc === 'tram9', 'tram 2', 5000);
  await idle('tram 2');
  await itemW('listky4', 1945, 330, 'composter', 1880);
  s = await st(); if (!s.flags.control_done) await fail('controle ' + JSON.stringify(s.flags));
  await shot('b6_vitre');
  await clickW(1838, 470, 'carnet', 1760);
  await until((q) => q.panel && q.panel !== 'map', 'panneau carnet', 800);
  const bx = (i) => 250 + i * 33.5 + (i >= 12 ? 40 : 0) + 11;
  await click(bx(5), 500); await click(bx(8), 500); await pg.waitForTimeout(300);
  await shot('b7_carnet');
  await click(1170, 672);
  picks = [1, 0, 0];
  await until((q) => q.sc === 'hr_zakulisie', 'les coulisses du chapitre 12', 8000);
  s = await st(); if (!s.cards.includes('zlty_papier')) await fail('zlty_papier');
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 11 joue de bout en bout');
  await b.close(); srv.close();
})();
