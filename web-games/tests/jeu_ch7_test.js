// Joue le chapitre 7 de Zajko Quest v2 (« Cesta ») dans Chromium : on part de la chantier, avec l'etat de fin du ch. 6.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch7_test.js
// Conception : docs/Jeu-conception-v2.md, section 7 (chapitre 7).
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
  const pickCards = async (a, b2) => {
    for (const id of [a, b2]) { await pg.evaluate((id) => { const r = __zajka.boardCardRects().find((q) => q.id === id); __zajka.click([r.x + r.w / 2, r.y + r.h / 2]); }, id); await pg.waitForTimeout(80); }
  };


  let s;
  await pg.evaluate(() => {
    const g = __zajka;
    g.items = ['flasa', 'pero', 'vizitka', 'nabijacka', 'pohar'];
    g.cards = ['kniha', 'fontana', 'zastavka', 'telefon', 'fotky', 'permis', 'pan', 'bobry', 'potok_raj', 'register_sucho', 'register_nula', 'stroje', 'mokrad', 'bager_sirka', 'fotka_vykop', 'vizitka', 'ruka', 'sucho', 'krabicka', 'sused', 'poklop', 'web42', 'web_kopia', 'starosta'];
    g.struck = ['bobry', 'sucho']; g.solved = ['q_nahoda', 'q_nula', 'q_sucho', 'q_kabel', 'q_cisla'];
    g.flags = { mato_in: true, katka_in: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 3, max: 5, dead: false };
    g.enter('stavba');
  });
  // ---------------------------------------------------------------- 1. le plan : la goutte d'eau
  await until((q) => q.panel === 'custom', 'plan ouvert', 2000);
  await shot('70_plan');
  // 1er essai : la source (mauvais endroit), puis le chantier
  await click(121 + 500 * 0.62, 70 + 118 * 0.62);
  await pg.waitForTimeout(100);
  await until((q) => q.dlg, 'Andrea : la source', 1500);
  await until((q) => q.panel === 'custom' && !q.dlg, 'retour au plan', 1500);
  await click(121 + 1186 * 0.62, 70 + 470 * 0.62);
  await pg.waitForTimeout(600); await shot('71_goutte');
  await until((q) => q.flags.plan_ok, 'plan_ok', 3000);
  await idle('apres le plan');
  s = await st(); if (!s.struck.includes('stavba')) await fail('stavba pas raye'); if (!s.cards.includes('plan_voda')) await fail('carte plan_voda');
  // ---------------------------------------------------------------- 2. carton + craie, le panneau
  await useW(1210, 420, 'carton', 1210); s = await st(); if (!s.items.includes('karton')) await fail('carton absent');
  await useW(840, 450, 'craie', 840); s = await st(); if (!s.items.includes('krieda')) await fail('craie absente');
  await shot('72_inventaire');
  picks = [0];   // premier essai faux : Banská Štiavnica (nominatif)
  await pg.evaluate(() => { const c = __zajka.data.combos.find((q) => q.a === 'karton' && q.b === 'krieda'); __zajka.run(() => c.run(__zajka.api())); });
  await idle('ecrire la tabule'); s = await st(); if (!s.items.includes('tabula') || !s.items.includes('zvysok')) await fail('tabula/zvysok ' + JSON.stringify(s.items));
  picks = [1];   // Ferko corrige, Gab reecrit juste
  await useW(1880, 560, 'Ferko et la tabule', 1740); s = await st(); if (!s.flags.tabula_ok) await fail('tabula_ok');
  await shot('73_ferko');
  await pg.evaluate(() => { __zajka.selected = null; });
  await useW(1880, 560, 'Ferko et les chaussures', 1740);
  await until((q) => q.sc === 'kabina', 'cabine', 3000);
  // ---------------------------------------------------------------- 3. la cabine : trois indices
  await idle('intro cabine'); await shot('74_kabina');
  for (const k of [0, 1, 2]) { picks = [k]; await useHere(1000, 300, 'Ferko indice ' + k); }
  s = await st(); if (!s.flags.c_all) await fail('3 indices pas recueillis ' + JSON.stringify(s.flags));
  await idle('apres indices');
  // la boite : annee, mois, lettre
  await click(200, 680); await until((q) => q.panel === 'custom', 'boite ouverte', 800); await shot('75_boite');
  await click(570, 380); await pg.waitForTimeout(150);
  await click(570, 380); await pg.waitForTimeout(150);
  await click(900, 260);
  await until((q) => q.panel === 'custom' && !q.flags.piece6 && q.flags.dodak_done, 'bon de livraison', 1500);
  await shot('76_dodak'); await click(640, 400);
  picks = [0, 1, 0, 1, 1, 0, 0, 0, 0, 1];
  await until((q) => q.q, 'question q_dodak', 2500);
  await pickCards('permis', 'dodak');
  await until((q) => q.sc === 'kabina' && q.flags.ticho, 'la gaffe', 2500); await shot('77_ticho');
  await until((q) => q.sc === 'dc_vstup', 'chaine vers le chapitre 8', 4000);
  s = await st(); if (!s.flags.piece6 || !s.flags.ch7_done) await fail('flags de fin ' + JSON.stringify(s.flags));
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 7 joue de bout en bout');
  await b.close(); srv.close();
})();
