#!/usr/bin/env python3
"""Génère la page « Prompts des chapitres » (artifact claude.ai) à partir de web-games/aventure/art/PROMPTS_v2.md.

    python3 tools/make_prompts_page.py ch8 > /tmp/prompts.html

Onglet Images : une carte par prompt : titre, image de référence à joindre (lien), prompt à copier, points à vérifier, case « générée ».
L'état (URL de la conversation ChatGPT, cases cochées) est publié dans la page elle-même par l'artifact
(capacité « artifact ») : Claude le relit avec read_artifact. Pour un nouveau chapitre : ajouter une entrée à CHAPTERS.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MD = os.path.join(HERE, 'web-games/aventure/art/PROMPTS_v2.md')
RAW = 'https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/'

# chapitre -> (titre, numéros de prompts, ligne « Choix faits » du chapitre : ancre du titre de chapitre dans le .md)
CHAPTERS = {
    'ch9': ('Chapitre 9 · Le lac du haut (Banská Štiavnica)', range(73, 84), '# Chapitre 9 '),
    'ch10': ('Chapitre 10 · L\'offre (le train)', range(84, 92), '# Chapitre 10 '),
    'ch11': ('Chapitre 11 · La voiture noire (la télévision, le tram n° 9)', range(92, 100), '# Chapitre 11 '),
    'ch12': ('Chapitre 12 · Cinq minutes (le château)', range(100, 110), '# Chapitre 12 '),
    'ch11-12': ('Chapitres 11 et 12 · La voiture noire, Cinq minutes', range(92, 110), '# Chapitre 11 '),
    'epilogue': ('Épilogue · Le pommier · 3 images', range(115, 118), '# Épilogue « Le pommier »'),
    'retouches': ('Retouches de la revue · 5 images', range(110, 115), '# Retouches de la revue '),
    'ch8': ('Chapitre 8 · Portes ouvertes (le datacentre)', range(63, 73), '# Chapitre 8 '),
}


def clean(t):
    t = re.sub(r'\[lien direct\]\([^)]*\)', '', t)
    t = re.sub(r'\(\s*\)', '', t).replace('**', '').replace('`', '')
    t = re.sub(r'sources/refs/\d+\.jpg', '(bouton ci-dessous)', t)
    return re.sub(r'\s+', ' ', t).replace(' :', ' :').strip()


SONS = os.path.join(HERE, 'docs/Sons-a-chercher.md')


def parse_sons(first=4, last=12):
    """Tableaux « ## Chapitre N » de docs/Sons-a-chercher.md -> [{ch, title, rows:[{id, scene, what, kw, file, links:[{kw, urls:[[label,url]]}]}]}]."""
    md = open(SONS, encoding='utf-8').read()
    out = []
    for m in re.finditer(r'^## Chapitre (\d+) : (.+?)$', md, re.M):
        n = int(m.group(1))
        if not first <= n <= last:
            continue
        end = re.search(r'^## ', md[m.end():], re.M)
        body = md[m.end(): m.end() + end.start()] if end else md[m.end():]
        rows = []
        for line in body.split('\n'):
            if not line.startswith('|') or line.startswith('|---') or line.startswith('| Scène'):
                continue
            c = [x.strip() for x in line.strip().strip('|').split(' | ')]
            if len(c) < 5:
                continue
            links = []
            for seg in c[4].split('<br>'):
                urls = [[a, b] for a, b in re.findall(r'\[([^\]]+)\]\(([^)]+)\)', seg)]
                kw = re.split(r'\s*:?\s*\[', seg, 1)[0].strip(' :')
                if urls:
                    links.append({'kw': kw, 'urls': urls})
            rows.append({'id': 'c%d-%d' % (n, len(rows)), 'scene': clean(c[0]), 'what': clean(c[1]), 'kw': clean(c[2]), 'file': clean(c[3]), 'links': links})
        out.append({'ch': n, 'title': m.group(2).strip(), 'rows': rows})
    return out


def parse(nums, anchor):
    md = open(MD, encoding='utf-8').read()
    # introduction du chapitre : du titre « # Chapitre … » au premier « ## »
    i = md.index(anchor)
    intro = md[i:md.index('\n## ', i)]
    cards = []
    for n in nums:
        m = re.search(r'^## %d\. (.+?) : `(sources/[^`]+)`(?: \(([^)]*)\))?\s*$' % n, md, re.M)
        if not m:
            raise SystemExit(f'prompt {n} introuvable')
        end = re.search(r'^## |^# ', md[m.end():], re.M)
        body = md[m.end(): m.end() + end.start()] if end else md[m.end():]
        code = re.search(r'```\n(.*?)\n```', body, re.S).group(1)
        before = body[:body.index('```')].strip()
        after = body[body.index('```', body.index('```') + 3) + 3:].strip()
        ref = re.search(r'refs/%d\.jpg' % n, before)
        card = {
            'n': n, 'title': m.group(1), 'file': m.group(2).replace('sources/', ''), 'kind': m.group(3) or '',
            'refUrl': RAW + '%d.jpg' % n if ref else '',
            'attach': clean(before.split('\n')[0]) if before else '',
            'note': '\n'.join(before.split('\n')[1:]).strip(),
            'prompt': code, 'check': re.sub(r'^À vérifier : ?', '', after).strip(),
        }
        cards.append(card)
    return intro, cards


TEMPLATE = r'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zajko Friends · prompts et sons</title>
<style>
:root{--bg:#f6f3ec;--card:#fff;--ink:#2b2a26;--mute:#6f6b60;--line:#e1dccf;--ok:#2e7d4f;--acc:#c4622d;--code:#f1ede2}
@media(prefers-color-scheme:dark){:root{--bg:#1d1c19;--card:#27261f;--ink:#ece8dc;--mute:#a39e8f;--line:#3a382f;--ok:#6fcf97;--acc:#f0975f;--code:#1a1914}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:18px 14px 60px}
h1{font-size:1.3rem;margin:.2em 0}h2{font-size:1.05rem;margin:0}
.top{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:14px}
label{display:block;font-weight:600;font-size:.9rem;margin:.4em 0 .2em}
input[type=url],input[type=text]{width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.bar{height:10px;background:var(--line);border-radius:6px;overflow:hidden;margin:.6em 0 .2em}.bar i{display:block;height:100%;background:var(--ok)}
.mute{color:var(--mute);font-size:.88rem}
details.intro{margin:.6em 0 0}details.intro summary{cursor:pointer;color:var(--acc)}details.intro div{white-space:pre-wrap;font-size:.88rem;color:var(--mute);margin-top:.4em}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:12px;overflow:hidden}
.card.done{opacity:.72}.card.done h2{text-decoration:line-through}
.head{display:flex;gap:10px;align-items:center;padding:12px 14px;cursor:pointer}
.num{background:var(--acc);color:#fff;border-radius:8px;padding:2px 9px;font-weight:700;font-size:.9rem}
.head h2{flex:1}.chk{display:flex;gap:6px;align-items:center;font-size:.85rem;white-space:nowrap}
.chk input{width:22px;height:22px;accent-color:var(--ok)}
.body{display:none;padding:0 14px 14px}.card.open .body{display:block}
.tag{display:inline-block;font-size:.75rem;background:var(--code);border-radius:6px;padding:1px 7px;margin-right:6px;color:var(--mute)}
a.btn,button{display:inline-block;background:var(--acc);color:#fff;border:0;border-radius:8px;padding:8px 14px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;margin:4px 6px 4px 0}
a.btn.alt,button.alt{background:var(--code);color:var(--ink);border:1px solid var(--line)}
pre{background:var(--code);border:1px solid var(--line);border-radius:8px;padding:10px;white-space:pre-wrap;word-break:break-word;font:.82rem/1.45 ui-monospace,monospace;max-height:340px;overflow:auto;margin:.5em 0}
.verif{border-left:3px solid var(--ok);padding:2px 10px;margin:.5em 0;font-size:.92rem}
.step{margin:.7em 0 .2em;font-weight:600;font-size:.9rem}
.ok{color:var(--ok)}
button.tab{background:var(--code);color:var(--ink);border:1px solid var(--line)}button.tab.on{background:var(--acc);color:#fff}
.srow{border-top:1px solid var(--line);padding:10px 0}.srow.done{opacity:.6}a.btn.sm{padding:3px 10px;font-size:.85rem}
</style></head><body><main id="root"></main>
<script type="application/json" id="data">__DATA__</script>
<script id="app">
const DATA = JSON.parse(document.getElementById('data').textContent);
const S = DATA.state;           // { chat, done:{n:true}, notes:{n:''}, open:n }
let artifact = null, timer = null;
const $ = (s, r = document) => r.querySelector(s);
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v); } for (const c of kids.flat()) e.append(c && c.nodeType ? c : document.createTextNode(c == null ? '' : c)); return e; };

function makeDoc() {
  const esc = (s) => s.replace(/</g, '\\u003c');
  const d = { ...DATA, state: S };
  const close = '<' + '/script>';
  return '<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + document.title + '</title>\n<style>' + $('style').textContent + '</style></head><body><main id="root"></main>\n<script type="application/json" id="data">' + esc(JSON.stringify(d)) + close + '\n<script id="app">' + $('#app').textContent + close + '</body></html>';
}
function save() {            // groupé : un seul enregistrement après une rafale de clics
  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (!artifact) { setMsg('Sauvegarde indisponible ici : les cases ne seront pas gardées.'); return; }
    try { sessionStorage.setItem('scroll', String(scrollY)); } catch (e) {}
    try { await artifact.publish(makeDoc()); } catch (e) { setMsg('Sauvegarde refusée : ' + (e && e.message || e)); }
  }, 700);
}
function setMsg(t) { const m = $('#msg'); if (m) m.textContent = t; }

async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copié ✓'; setTimeout(() => btn.textContent = 'Copier le prompt', 1800); }
  catch (e) { const pre = btn.closest('.body').querySelector('pre'); const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Sélectionné : copie à la main'; }
}

function render() {
  if (S.tab === 'sons') return renderSons();
  const root = $('#root'); root.textContent = '';
  const cards = DATA.cards, done = cards.filter((c) => S.done[c.n]).length;
  const chat = el('input', { type: 'url', placeholder: 'https://chatgpt.com/c/…', value: S.chat || '' });
  chat.addEventListener('change', () => { S.chat = chat.value.trim(); save(); });
  root.append(el('div', { class: 'top' },
    tabs(), el('h1', {}, DATA.title),
    el('label', {}, 'Conversation ChatGPT de ce chapitre'),
    chat,
    S.chat && /^https:\/\//.test(S.chat) ? el('a', { class: 'btn alt', href: S.chat, target: '_blank', rel: 'noopener' }, 'Ouvrir la conversation ChatGPT') : '',
    DATA.claudeUrl ? el('a', { class: 'btn alt', href: DATA.claudeUrl, target: '_blank', rel: 'noopener' }, 'Conversation Claude (cette session)') : '',
    el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.round(100 * done / cards.length) + '%' })),
    el('div', { class: 'mute' }, done + ' / ' + cards.length + ' images générées. Quand tu as des images, envoie-les-moi dans la conversation Claude Code ; je lis cette page pour savoir où tu en es.'),
    el('div', { class: 'mute', id: 'msg' }),
    el('details', { class: 'intro' }, el('summary', {}, 'Règles du chapitre (une seule conversation, ordre des numéros…)'), el('div', {}, DATA.intro))));
  for (const c of cards) {
    const isDone = !!S.done[c.n], isOpen = S.open === c.n;
    const box = el('input', { type: 'checkbox' }); box.checked = isDone;
    box.addEventListener('click', (e) => e.stopPropagation());
    box.addEventListener('change', () => { S.done[c.n] = box.checked; if (box.checked && S.open === c.n) { const i = cards.findIndex((x) => x.n === c.n); S.open = cards[i + 1] ? cards[i + 1].n : null; } save(); render(); });
    const card = el('div', { class: 'card' + (isDone ? ' done' : '') + (isOpen ? ' open' : '') });
    card.append(el('div', { class: 'head', onclick: () => { S.open = isOpen ? null : c.n; render(); } },
      el('span', { class: 'num' }, c.n), el('h2', {}, c.title), el('label', { class: 'chk' }, box, 'générée')));
    const b = el('div', { class: 'body' });
    b.append(el('div', {}, el('span', { class: 'tag' }, c.file), c.kind ? el('span', { class: 'tag' }, c.kind) : ''));
    b.append(el('div', { class: 'step' }, '1 · Image à joindre'));
    b.append(c.refUrl ? el('div', {}, el('a', { class: 'btn alt', href: c.refUrl, target: '_blank', rel: 'noopener' }, 'Ouvrir la référence ' + c.n + '.jpg'), el('div', { class: 'mute' }, c.attach)) : el('div', { class: 'mute' }, c.attach || 'Aucune image de référence : rien à joindre.'));
    if (c.note) b.append(el('div', { class: 'mute', style: 'margin-top:.4em' }, c.note));
    b.append(el('div', { class: 'step' }, '2 · Prompt'));
    const cb = el('button', {}, 'Copier le prompt'); cb.addEventListener('click', () => copy(c.prompt, cb));
    b.append(cb, el('pre', {}, c.prompt));
    if (c.check) { b.append(el('div', { class: 'step' }, '3 · À vérifier sur l\'image'), el('div', { class: 'verif' }, c.check)); }
    const nt = el('input', { type: 'text', placeholder: 'Une remarque pour Claude (ex. : refait 2 fois, Katka avec des dents)…', value: S.notes[c.n] || '' });
    nt.addEventListener('change', () => { S.notes[c.n] = nt.value; save(); });
    b.append(el('div', { class: 'step' }, 'Note'), nt);
    card.append(b); root.append(card);
  }
  try { const y = sessionStorage.getItem('scroll'); if (y) { scrollTo(0, +y); sessionStorage.removeItem('scroll'); } } catch (e) {}
}
function tabs() {
  const mk = (id, t) => el('button', { class: 'tab' + ((S.tab || 'images') === id ? ' on' : ''), onclick: () => { S.tab = id; save(); render(); scrollTo(0, 0); } }, t);
  return el('div', {}, mk('images', 'Images'), mk('sons', 'Sons'));
}
function renderSons() {
  const root = $('#root'); root.textContent = '';
  S.sdone = S.sdone || {}; S.snotes = S.snotes || {};
  const all = DATA.sounds.flatMap((c) => c.rows), n = all.filter((r) => S.sdone[r.id]).length;
  root.append(el('div', { class: 'top' }, tabs(), el('h1', {}, 'Sons à chercher · chapitres 4 à 8'),
    el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.round(100 * n / all.length) + '%' })),
    el('div', { class: 'mute' }, n + ' / ' + all.length + ' sons trouvés. Cherche avec les mots-clés (liens Pixabay « P » et Freesound « F », déjà filtrés CC0), télécharge le .ogg, range-le dans audio/ depuis ta session locale. Note la source et la licence ici pour les crédits.'),
    el('div', { class: 'mute', id: 'msg' })));
  for (const ch of DATA.sounds) {
    const open = S.sopen === ch.ch, d = ch.rows.filter((r) => S.sdone[r.id]).length;
    const sec = el('div', { class: 'card' + (open ? ' open' : '') });
    sec.append(el('div', { class: 'head', onclick: () => { S.sopen = open ? null : ch.ch; render(); } }, el('span', { class: 'num' }, ch.ch), el('h2', {}, ch.title), el('span', { class: 'mute' }, d + '/' + ch.rows.length)));
    const b = el('div', { class: 'body' });
    for (const r of ch.rows) {
      const box = el('input', { type: 'checkbox' }); box.checked = !!S.sdone[r.id];
      box.addEventListener('change', () => { S.sdone[r.id] = box.checked; save(); render(); });
      const row = el('div', { class: 'srow' + (box.checked ? ' done' : '') });
      row.append(el('label', { class: 'chk' }, box, el('b', {}, r.scene)), el('div', { class: 'mute' }, r.what), el('div', {}, el('span', { class: 'tag' }, r.file), el('span', { class: 'tag' }, r.kw)));
      for (const l of r.links) row.append(el('div', {}, l.kw ? l.kw + ' : ' : '', l.urls.map((u) => el('a', { class: 'btn alt sm', href: u[1], target: '_blank', rel: 'noopener' }, u[0].length <= 2 ? (u[0] === 'P' ? 'Pixabay' : u[0] === 'F' ? 'Freesound' : u[0]) : u[0]))));
      const nt = el('input', { type: 'text', placeholder: 'Source, licence, remarque…', value: S.snotes[r.id] || '' });
      nt.addEventListener('change', () => { S.snotes[r.id] = nt.value; save(); });
      row.append(nt); b.append(row);
    }
    sec.append(b); root.append(sec);
  }
  try { const y = sessionStorage.getItem('scroll'); if (y) { scrollTo(0, +y); sessionStorage.removeItem('scroll'); } } catch (e) {}
}
render();
(async () => { try { artifact = await claude.use('artifact'); } catch (e) {} if (!artifact) setMsg('Mode lecture : les cases ne sont pas sauvegardées dans cette vue.'); })();
</script></body></html>
'''


def build(ch, state=None):
    title, nums, anchor = CHAPTERS[ch]
    intro, cards = parse(nums, anchor)
    data = {'claudeUrl': 'https://claude.ai/code/session_017uTLcb4ks9ZVtt15isWSWj', 'title': title, 'intro': intro, 'cards': cards, 'sounds': parse_sons(), 'state': {'chat': '', 'done': {}, 'notes': {}, 'open': cards[0]['n']}}
    if state:
        data['state'].update(state)
    return TEMPLATE.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('<', '\\u003c'))


if __name__ == '__main__':
    # python3 tools/make_prompts_page.py ch8 [etat.json] : l'état existant (cases cochées, notes) est repris tel quel
    st = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
    sys.stdout.write(build(sys.argv[1] if len(sys.argv) > 1 else 'ch8', st))
