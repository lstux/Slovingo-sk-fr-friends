// Format texte des niveaux (esp32/zajko-run/levels/*.txt) : lecture, verification, ecriture.
// Port de esp32/zajko-run/src/game/level_text.cpp : memes regles, memes messages.
(function (root) {
  'use strict';

  const THEMES = ['kosice', 'sucho', 'raj', 'tatry', 'udolie', 'povoden', 'data', 'cerpadla', 'bratislava', 'hrad'];
  const NPCS = ['orol', 'bobor', 'gazda', 'katka', 'marek', 'hotesse', 'marek2', 'gab'];
  const TEXTS = ['name', 'subtitle', 'hint', 'tip', 'next'];
  const NUMBERS = ['music', 'weather', 'light', 'gold', 'cave', 'flood', 'limit'];
  const MAX_W = 400, MAX_H = 200, MAX_CELLS = 8000, MAX_SPAWNS = 240;
  const MAX_BYTES = { name: 39, subtitle: 55, hint: 71, tip: 71, next: 39 };   // au-dela, la console coupe

  // les objets du niveau tel qu'il se joue (en Tazke : la seconde couche posee sur la premiere)
  function cellAt(l, x, y, hard) {
    if (hard && l.hardRows) {
      const c = l.hardRows[y][x];
      if (c !== ' ') return c === '.' ? ' ' : c;
    }
    return l.rows[y][x];
  }

  function checkLayer(l, hard) {
    let starts = 0, ends = 0, trains = 0, things = 0;
    for (let y = 0; y < l.h; y++) {
      for (let x = 0; x < l.w; x++) {
        const c = cellAt(l, x, y, hard);
        if (c === ' ') continue;
        if (!' .#x=B?^XHu~|S'.includes(c)) things++;
        if (c === 'S') starts++;
        if (c === 'F' || c === 'W') ends++;
        if (c === 'W') trains++;
        if ((c === 'S' || c === 'C') && y + 1 < l.h && !'#=xXB?'.includes(cellAt(l, x, y + 1, hard)))
          return { error: c === 'S' ? 'départ S au-dessus du vide' : 'point C au-dessus du vide', x, y };
      }
    }
    if (starts !== 1) return { error: starts ? 'plusieurs départs S' : 'il manque le départ S' };
    if (!ends) return { error: "il manque l'arrivée F" };
    if (trains > 1) return { error: 'un seul train W par niveau' };
    if (things > MAX_SPAWNS) return { error: "trop d'objets (240 maximum)" };
    return null;
  }

  function check(l) {
    if (l.w < 20 || l.h < 15) return { error: 'carte trop petite (20 x 15)' };
    if (l.w > MAX_W) return { error: 'carte trop large (400 cases)' };
    if (l.h > MAX_H || l.w * l.h > MAX_CELLS) return { error: 'carte trop grande (8000 cases)' };
    const e = checkLayer(l, false);
    if (e || !l.hardRows) return e;
    const t = checkLayer(l, true);
    return t && { ...t, hard: true };
  }

  const int = (v) => { const n = parseInt(v, 10); return isNaN(n) ? 0 : n; };

  // texte -> niveau { name, ..., theme, npc, music, ..., w, h, rows, hardRows, comments }. Jette une Error si illisible.
  // strict = false (editeur) : on ouvre aussi un niveau pas fini (sans depart, trop petit...)
  function parse(text, strict = true) {
    const l = { name: '?', subtitle: '', hint: '', tip: '', next: '', theme: 'kosice', npc: '', music: 0, weather: 0,
      light: 0, gold: 0, cave: 0, flood: 0, limit: 0, comments: [], rows: [], hardRows: null };
    const lines = text.replace(/^\uFEFF/, '').split('\n').map((s) => s.replace(/\r$/, ''));
    let i = 0, inMap = false;
    for (; i < lines.length; i++) {
      const s = lines[i].trim();
      if (s === '---') { inMap = true; i++; break; }
      if (s.startsWith('#')) { l.comments.push(lines[i]); continue; }
      const c = s.indexOf(':');
      if (c < 0) continue;
      const k = s.slice(0, c).trim(), v = s.slice(c + 1).trim();
      if (TEXTS.includes(k)) l[k] = v;
      else if (k === 'theme') { if (!THEMES.includes(v)) throw new Error('décor (theme) inconnu'); l.theme = v; }
      else if (k === 'npc') { if (v && !NPCS.includes(v)) throw new Error('personnage (npc) inconnu'); if (v) l.npc = v; }
      else if (NUMBERS.includes(k)) l[k] = int(v);
    }
    if (!inMap) throw new Error('pas de carte (ligne --- absente)');
    if (l.music < 0 || l.music > 4) throw new Error('musique : de 0 à 4');
    if (l.weather < 0 || l.weather > 3) throw new Error('météo : de 0 à 3');
    if (l.light < 0 || l.light > 2) throw new Error('lumière : de 0 à 2');
    if (l.gold < 0 || l.limit < 0 || l.cave < 0) throw new Error('nombre négatif');
    const rows = [];
    let hard = null;
    for (; i < lines.length; i++) {
      const s = lines[i];
      if (s.startsWith(';')) continue;
      if (!hard && s.trim() === '--- tazke') { hard = []; continue; }
      if (s.length > MAX_W) throw new Error('carte trop large (400 cases)');
      if (/[^ -~]/.test(s)) throw new Error('caractère interdit dans la carte');
      (hard || rows).push(s);
    }
    for (const part of [rows, hard || []]) while (part.length && part[part.length - 1] === '') part.pop();
    l.w = Math.max(0, ...rows.map((r) => r.length));
    l.h = rows.length;
    l.rows = rows.map((r) => r.padEnd(l.w));
    if (hard) {
      if (hard.length > l.h || hard.some((r) => r.length > l.w)) throw new Error('la couche tazke dépasse');
      l.hardRows = l.rows.map((_, y) => (hard[y] || '').padEnd(l.w));
    }
    if (strict) {
      const e = check(l);
      if (e) throw new Error(e.error);
    }
    return l;
  }

  // niveau -> texte, relisible par parse(), par build_assets.py et par la console
  function serialize(l) {
    const out = [...(l.comments || [])];
    for (const k of ['name', 'subtitle', 'hint', 'tip', 'theme', 'music', 'npc', 'weather', 'light', 'cave', 'flood', 'limit', 'gold', 'next']) {
      const v = l[k];
      if (k === 'name' || k === 'theme' || k === 'music' || v) out.push(`${k}: ${String(v).replace(/[\r\n]+/g, ' ')}`);
    }
    out.push('---');
    // une ligne garde ses espaces de fin si elle est la seule a donner la largeur
    const full = l.rows.some((r) => r[l.w - 1] !== ' ');
    // la premiere colonne ne peut pas etre un ';' (commentaire) : ce n'est pas un symbole du jeu
    const trim = (r) => r.replace(/ +$/, '');
    l.rows.forEach((r, y) => out.push(!full && y === l.h - 1 ? r : (y === l.h - 1 && trim(r) === '') ? ' ' : trim(r)));
    if (l.hardRows && l.hardRows.some((r) => trim(r))) {
      out.push('--- tazke');
      const last = l.hardRows.reduce((n, r, y) => (trim(r) ? y : n), 0);
      for (let y = 0; y <= last; y++) out.push(trim(l.hardRows[y]));
    }
    return out.join('\n') + '\n';
  }

  // niveau lu -> definition pour le moteur (assets = ZajkoRun.buildAssets)
  function toDef(l, A) {
    return { ...l, theme: A.themes[l.theme], npc: l.npc ? A['spr_' + l.npc] : null };
  }

  // fichiers [{ file, text }] -> liste pour Game.setCustom
  function customList(files, A) {
    return files.map(({ file, text }) => {
      try { return { file, def: toDef(parse(text), A), error: '' }; } catch (e) { return { file, def: null, error: e.message }; }
    });
  }

  const ns = root.ZajkoRun = root.ZajkoRun || {};
  ns.Niveau = { parse, serialize, check, toDef, customList, cellAt, THEMES, NPCS, MAX_W, MAX_H, MAX_CELLS, MAX_SPAWNS, MAX_BYTES };
})(globalThis);
