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
// ---- zsprawdz: the queue „Lista na nowy rok” — zsprawdz (D1255; Michał 28.12 22:44: „Mam nadzieję, że tryb »odpalania zakolejkowanych rzeczy do sprawdzenia w miejscu na
// planszy z miejscem na komentarz« jeszcze działa! Tylko w takim trybie sprawdzę te 40 zgłoszeń i ile tylko zdołam do 306”). On sceny.html the
// queue „Lista na nowy rok” (made by make_sceny.mjs from docs/lista-nowy-rok.md and the log, in the page as JSON): sceny.html?kolejka=nowyrok
// keeps it in this browser and opens the item you stopped at (else the first without a verdict) in the game, where js/view_kolejka.js walks it;
// &od=1 starts again at the first (the verdicts stay). Without ?kolejka the button shows how far you are.
const KOLQ = { key: 'furki.kolejka.nowyrok', stan: 'furki.kolejka.nowyrok.stan' };
function kolejkaStan(raw) {   // → {k, v: {Z: 'ok'|'nie'}} from what the browser kept (anything broken: the start)
  let o = null; try { o = JSON.parse(raw || 'null'); } catch (e) { o = null; }
  return { k: o && Number.isInteger(o.k) && o.k > 0 ? o.k : 0, v: o && o.v && typeof o.v === 'object' ? o.v : {} }; }
function kolejkaNext(Q, st, od) {   // → the 1-based place to open: the kept one, else the first item without a verdict, else 1
  if (!od && st.k >= 1 && st.k <= Q.items.length) return st.k;
  const i = Q.items.findIndex((it) => !st.v[it.z]); return od || i < 0 ? 1 : i + 1; }
(() => {
  if (typeof document === 'undefined' || typeof location === 'undefined') return;
  const el = document.getElementById('kolejka-nowyrok'); if (!el) return;
  let Q = null; try { Q = JSON.parse(el.textContent); } catch (e) { Q = null; }
  if (!Q || !Array.isArray(Q.items) || !Q.items.length) return;
  let raw = null; try { raw = localStorage.getItem(KOLQ.stan); } catch (e) { raw = null; }
  const st = kolejkaStan(raw), q = new URLSearchParams(location.search), done = Q.items.filter((it) => st.v[it.z]).length;
  const info = document.getElementById('kolejka-stan');
  if (info && (st.k || done)) info.textContent = `jesteś przy ${st.k || 1}/${st.k > Q.top ? Q.items.length : Q.top} · werdykty: ${done} z ${Q.items.length}`;
  if (q.get('kolejka') !== 'nowyrok') return;
  try { localStorage.setItem(KOLQ.key, JSON.stringify(Q)); } catch (e) { if (info) info.textContent = 'Przeglądarka nie zapisała kolejki (okno prywatne?).'; return; }
  const k = kolejkaNext(Q, st, q.has('od'));
  try { localStorage.setItem(KOLQ.stan, JSON.stringify({ k, v: st.v })); } catch (e) { /* the place only: the game keeps it too */ }
  location.replace(Q.items[k - 1].href);
})();
