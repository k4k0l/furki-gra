// @furki page=sceny
// werdykty.js — goal 19.12 (Michał: „Zrób stronę zbiorczego przeglądu „DO SPRAWDZENIA” po filarach ze scenkami, żebym potwierdzał hurtem”): on
// sceny.html every report card gets three buttons — ✓ działa, ✗ nie działa, ? nie wiem — and a short note; the choices stay in this browser
// (localStorage) until sent. „Wyślij werdykty” posts them all as ONE remark to the local remarks server (uwagi_server.mjs, POST /uwagi,
// kind 'werdykty'), which experiments/apply_werdykty.mjs turns into statuses; without that server (the public copy, a file) „Kopiuj” puts
// them on the clipboard as text to paste in the chat. Everything the player types is shown as text only (textContent), never as HTML.
(() => {
  const KEY = 'furki.werdykty', LAB = { ok: '✓ działa', nie: '✗ nie działa', '?': '? nie wiem' };
  const local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && location.port === '8790';   // (only the remarks server's own page sends)
  const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  let V = load(); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch (e) { /* a private window: kept for this page only */ } };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const cards = [...document.querySelectorAll('article.z[data-z]')];
  for (const a of cards) {
    const z = a.dataset.z, box = el('div', 'verdict');
    for (const v of ['ok', 'nie', '?']) { const b = el('button', 'v-' + (v === '?' ? 'q' : v), LAB[v]); b.type = 'button'; b.dataset.v = v;
      b.onclick = () => { if (V[z] && V[z].v === v) delete V[z]; else V[z] = { v, note: (V[z] && V[z].note) || '' }; save(); paint(); }; box.appendChild(b); }
    const n = el('input', 'v-note'); n.type = 'text'; n.maxLength = 300; n.placeholder = 'uwaga (nie musisz)'; n.value = (V[z] && V[z].note) || '';
    n.oninput = () => { if (!V[z]) V[z] = { v: '?', note: '' }; V[z].note = n.value; save(); paint(); };
    box.appendChild(n); a.appendChild(box); }
  const bar = el('div', 'vbar'), cnt = el('span', 'v-cnt'), send = el('button', 'v-send', 'Wyślij werdykty'), copy = el('button', 'v-copy', 'Kopiuj'),
    clr = el('button', 'v-clr', 'Wyczyść'), msg = el('span', 'v-msg');
  for (const b of [send, copy, clr]) b.type = 'button';
  if (!local) send.style.display = 'none';
  bar.append(cnt, send, copy, clr, msg); document.body.appendChild(bar);
  const list = () => Object.keys(V).filter((z) => V[z] && LAB[V[z].v]).map((z) => ({ z, v: V[z].v, note: String(V[z].note || '').slice(0, 300) }));
  const text = () => list().map((o) => `${o.z} ${LAB[o.v]}${o.note ? ' — ' + o.note : ''}`).join('\n');
  function paint() {
    for (const a of cards) { const o = V[a.dataset.z]; a.dataset.v = o ? o.v : ''; for (const b of a.querySelectorAll('.verdict button')) b.classList.toggle('on', !!o && o.v === b.dataset.v); }
    const L = list(), k = (v) => L.filter((o) => o.v === v).length;
    cnt.textContent = L.length ? `${L.length} z ${cards.length}: ✓ ${k('ok')} · ✗ ${k('nie')} · ? ${k('?')}` : `zaznacz werdykty (${cards.length} zgłoszeń)`;
    send.disabled = copy.disabled = clr.disabled = !L.length; }
  const say = (s) => { msg.textContent = s; };
  send.onclick = () => { const L = list(); if (!L.length) return; say('wysyłam…');
    fetch('/uwagi', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'werdykty', scena: 'werdykty', text: 'WERDYKTY\n' + text(), verdicts: L, at: new Date().toISOString() }) })
      .then((r) => r.json()).then((j) => { if (j && j.ok) { V = {}; save(); paint(); say(`wysłane (${L.length}) — dzięki!`); } else say('nie przyjęte: ' + ((j && j.why) || '?')); })
      .catch(() => say('serwer uwag nie odpowiada — użyj „Kopiuj” i wklej mi w czacie')); };
  copy.onclick = () => { const t = 'WERDYKTY\n' + text(), done = () => say('skopiowane — wklej mi w czacie');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => fallback(t)); else fallback(t); };
  function fallback(t) { const ta = el('textarea', 'v-ta'); ta.value = t; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (ok) { ta.remove(); say('skopiowane — wklej mi w czacie'); } else say('zaznaczone poniżej — Ctrl+C'); }
  clr.onclick = () => { V = {}; save(); for (const n of document.querySelectorAll('.v-note')) n.value = ''; paint(); say(''); };
  paint();
})();
