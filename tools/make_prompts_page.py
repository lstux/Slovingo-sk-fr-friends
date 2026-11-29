#!/usr/bin/env python3
"""Génère la page « Prompts des chapitres » (artifact claude.ai) à partir de web-games/aventure/art/PROMPTS_v2.md.

    python3 tools/make_prompts_page.py ch8 > /tmp/prompts.html

Une carte par prompt : titre, image de référence à joindre (lien), prompt à copier, points à vérifier, case « générée ».
L'état (URL de la conversation ChatGPT, cases cochées) est publié dans la page elle-même par l'artifact
(capacité « artifact ») : Claude le relit avec read_artifact. Pour un nouveau chapitre : ajouter une entrée à CHAPTERS.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MD = os.path.join(HERE, 'web-games/aventure/art/PROMPTS_v2.md')
RAW = 'https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/'

# chapitre -> (titre, numéros de prompts, ligne « Choix faits » du chapitre : ancre du titre de chapitre dans le .md)
CHAPTERS = {
    'ch8': ('Chapitre 8 · Portes ouvertes (le datacentre)', range(63, 73), '# Chapitre 8 '),
}


def clean(t):
    t = re.sub(r'\[lien direct\]\([^)]*\)', '', t)
    t = re.sub(r'\(\s*\)', '', t).replace('**', '').replace('`', '')
    t = re.sub(r'sources/refs/\d+\.jpg', '(bouton ci-dessous)', t)
    return re.sub(r'\s+', ' ', t).replace(' :', ' :').strip()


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
<title>Zajko Friends · prompts des images</title>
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
  const root = $('#root'); root.textContent = '';
  const cards = DATA.cards, done = cards.filter((c) => S.done[c.n]).length;
  const chat = el('input', { type: 'url', placeholder: 'https://chatgpt.com/c/…', value: S.chat || '' });
  chat.addEventListener('change', () => { S.chat = chat.value.trim(); save(); });
  root.append(el('div', { class: 'top' },
    el('h1', {}, DATA.title),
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
render();
(async () => { try { artifact = await claude.use('artifact'); } catch (e) {} if (!artifact) setMsg('Mode lecture : les cases ne sont pas sauvegardées dans cette vue.'); })();
</script></body></html>
'''


def build(ch):
    title, nums, anchor = CHAPTERS[ch]
    intro, cards = parse(nums, anchor)
    data = {'claudeUrl': 'https://claude.ai/code/session_017uTLcb4ks9ZVtt15isWSWj', 'title': title, 'intro': intro, 'cards': cards, 'state': {'chat': '', 'done': {}, 'notes': {}, 'open': cards[0]['n']}}
    return TEMPLATE.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('<', '\\u003c'))


if __name__ == '__main__':
    sys.stdout.write(build(sys.argv[1] if len(sys.argv) > 1 else 'ch8'))
