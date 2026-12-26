// @furki rank=1999 view
// furki — Z341, Z351 (zuwA, D488): Komputerek says one line at a time, and briefly. Michał 21.12 12:38: „Komputerek gada równocześnie, gdy np,.
// wciśnie się przycisk karty bez żetonu - i jest wielogłos, nieprzyjemny i bez sensu.” and „Wypowiedzi komputerka są teraz dosyć męczące przez
// jego dźwięk :( zatem nie powinien mówić skomplikowanie, jego wypowiedzi muszą być zwięźlejsze i w punkt.” LEKTOR.speak(text, o) is the queue
// in front of LEKTOR.say (view_lektor.js — one line straight to eSpeak, unchanged): nothing speaking — the line goes at once and its own handle
// comes back (as before); something speaking — it waits in the queue (its handle stands in until it starts: dur 0, then the real one's fields).
// The order: priority (3 a system notice — a refusal, „czekaj”, a scenario's word; 2 the game master's line; 1 the radio's bulletin), then
// arrival. A repeat is dropped: the same words speaking, waiting, or begun in the last 8 s (a card key pressed five times with no token: said
// once); o.key merges — a waiting line of the same key takes the newest words (a refusal of another card: one pending, never a pile). A line
// of the game master cuts the radio's bulletin (its caption stays, radio_news.js); never one of his own. More than 4 waiting: the lowest,
// oldest goes; a line waiting over 10 s goes (said late it means nothing). Z351: the voice says L.brief(text) — whole sentences up to the
// class's words (system 8, the game master 12, a joke's setup or punchline 20, the radio 16), the brackets' asides left out; a first sentence
// too long is cut at its last comma or dash within the cap. The chat and the bubble keep every word (view_czat.js). View and sound only.
// D505 (repair): what is left must keep the point — 3 words or fewer („No pięknie, Zenek.”, „Koniec żniw.”) → the next sentence instead; a
// sentence ends at . ! ? … before a space or the end, never at a dot between digits (12.30) nor inside „…” (a quote's „!” is not its end); a
// cut never inside an open quote. D504 (repair): the watchdog — a line that never ends (its onend lost: eSpeak's audio gone, a dead context)
// held the queue for good, every later line went stale; now the current line is dropped once it ran past its dur + 2 s, or 20 s while its
// dur is still 0 (the voice not ready), checked by every new line and by a 1 s timer on the page (Q.watch); its onend is called, the next goes.
if (typeof LEKTOR === 'object' && LEKTOR) (() => {
  const L = LEKTOR, clock = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
  const Q = L.mowa = { q: [], cur: null, recent: [], wait: 10000, dup: 8000, max: 4, cap: { sys: 8, mg: 12, dowcip: 20, radio: 16 },
    sys: ['nie', 'sys', 'czekaj', 'koniec', 'scen', 'prosba'], st: { said: 0, dup: 0, merged: 0, dropped: 0, cut: 0, stale: 0, hung: 0 },
    dog: { pad: 2000, zero: 20000 } };
  const norm = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  L.cls = (o = {}) => (o.cls || (Q.sys.includes(o.kind) ? 'sys' : ['q', 'a', 'jek'].includes(o.kind) ? 'dowcip' : (o.persona || 'radio') === 'radio' ? 'radio' : 'mg'));
  const sents = (t) => {   // D505: the sentences — . ! ? … (and closing quotes) before a space or the end; never 12.30, never inside „…”
    const out = []; let q = 0, a = 0;
    for (let i = 0; i < t.length; i++) { const ch = t[i]; if (ch === '„' || ch === '«') { q++; continue; } if ((ch === '”' || ch === '»') && q) { q--; continue; }
      if (q || !/[.!?…]/.test(ch) || (ch === '.' && /\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || ''))) continue;
      let j = i + 1; while (j < t.length && /[.!?…"”»]/.test(t[j])) j++; if (j < t.length && !/\s/.test(t[j])) continue;
      out.push(t.slice(a, j).trim()); a = j; i = j - 1; }
    if (t.slice(a).trim()) out.push(t.slice(a).trim()); return out.filter(Boolean); };
  const cutS = (s, cap) => {   // a sentence too long: its words up to the cap, back to its last comma, colon or dash outside a quote (past 40 %, 4+ words)
    const T = s.split(/\s+/), keep = []; let n = 0, q = 0, best = -1, open = -1;
    for (const x of T) { if (/[\p{L}\p{N}]/u.test(x)) n++; if (n > cap) break;
      if (/^[—–-]$/.test(x) && !q && words(keep.join(' ')) >= 4) best = keep.length;   // (before a dash)
      if (/[„«]/.test(x) && !q) open = keep.length; keep.push(x); q = Math.max(0, q + (x.match(/[„«]/g) || []).length - (x.match(/[”»]/g) || []).length);
      if (!q && /[,:;]$/.test(x) && words(keep.join(' ')) >= 4) best = keep.length; }
    let k = q && open >= 0 ? open : keep.length; const full = keep.slice(0, k).join(' ').length;
    if (best > 0 && best <= k && keep.slice(0, best).join(' ').length > full * 0.4) k = best;
    return keep.slice(0, k).join(' ').replace(/[\s,;:—–-]+$/u, '') + '.'; };
  const CONT = /^[—–-]?\s*(a|ale|lecz|ani|tylko|to|niż|że)(?![\p{L}])/iu, SUB = /^[—–-]?\s*(kto|co|jak|gdy|kiedy|jeśli|jeżeli|choć|chociaż|skoro)(?![\p{L}])/iu;
  const clauses = (s) => {   // a sentence's clauses: after , ; : and before a dash, outside a quote (each keeps its own punctuation)
    const out = []; let cur = [], q = 0; for (const x of s.split(/\s+/)) {
      if (/^[—–-]$/.test(x) && !q && cur.length) { out.push(cur.join(' ')); cur = []; }
      cur.push(x); q = Math.max(0, q + (x.match(/[„«]/g) || []).length - (x.match(/[”»]/g) || []).length);
      if (!q && /[,;:]$/.test(x)) { out.push(cur.join(' ')); cur = []; } }
    if (cur.length) out.push(cur.join(' ')); return out; };
  L.brief = (text, cls = 'mg') => {   // the words the voice says (the caption keeps all)
    const cap = Q.cap[cls] || Q.cap.mg, all = String(text).replace(/\s+/g, ' ').trim();
    const t = all.replace(/\s*\([^)\s]+(?:\s+[^)\s]+)+\)/g, '').replace(/\s+([.,!?;:])/g, '$1').replace(/\s+/g, ' ').trim() || all;   // (an aside of 2+ words)
    if (words(t) <= cap) return t;
    const S = sents(t), take = (i) => { let out = '', k = i; for (; k < S.length; k++) { const c = (out + ' ' + S[k]).trim(); if (words(c) > cap) break; out = c; }
      if (!out) return [cutS(S[i], cap), i + 1];
      const C = k < S.length ? clauses(S[k]) : []; let add = '';   // D505: the room left — the next sentence's first clauses (2+ words), whole in sense:
      for (let j = 0; j < C.length - 1 && !SUB.test(C[0]); j++) { const c = C.slice(0, j + 1).join(' '); if (words(out + ' ' + c) > cap) break;   // never „Jak coś.”,
        if (words(c) >= 2 && !CONT.test(C[j + 1]) && !SUB.test(C[j])) add = c; }   // never before „a …”, „że …”, never ending on „kto nie umie”
      return [add ? out + ' ' + add.replace(/[\s,;:—–-]+$/u, '') + '.' : out, k]; };
    let [b, k] = take(0);
    while (words(b) <= 3 && k < S.length) { const [b2, k2] = take(k); if (words(b2) > words(b) || words(b2) > 3) [b, k] = [b2, k2]; else break; }   // (D505: the point)
    return b; };
  const ended = (it) => { it.over = true; if (it.o.onend) it.o.onend(); };
  function run(it) {   // the line to eSpeak now → its handle, or null (no voice for it: the caption alone)
    Q.cur = it; it.t1 = clock(); Q.recent.push([it.n, it.t1]); Q.st.said++;
    const h = L.say(it.text, { ...it.o, onend: () => { if (it.o.onend) it.o.onend(); it.over = true; if (Q.cur === it) { Q.cur = null; next(); } } });
    it.real = h; if (!h && Q.cur === it) Q.cur = null; return h; }
  function next() {   // the queue's first that is still worth saying
    while (!Q.cur && Q.q.length) { const it = Q.q.shift(); if (clock() - it.t > Q.wait) { Q.st.stale++; it.mute = true; ended(it); continue; }
      if (!run(it)) { it.mute = true; ended(it); } } }
  const handle = (it) => new Proxy({}, { get: (_, k) => (k === 'stop' ? () => stop(it) : k === 'queued' ? !it.real && !it.over
    : k === 'over' ? it.over || !!(it.real && it.real.over) : it.real ? it.real[k] : k === 'dur' ? 0 : k === 'mute' ? !!it.mute : undefined) });
  function stop(it) { if (it.real) { it.real.stop(); return; } const i = Q.q.indexOf(it); if (i >= 0) Q.q.splice(i, 1); if (!it.over) ended(it); }
  function put(it) { let i = Q.q.findIndex((x) => x.prio < it.prio); if (i < 0) i = Q.q.length; Q.q.splice(i, 0, it);
    while (Q.q.length > Q.max) { let w = 0; for (let j = 1; j < Q.q.length; j++) if (Q.q[j].prio < Q.q[w].prio || (Q.q[j].prio === Q.q[w].prio && Q.q[j].t < Q.q[w].t)) w = j;
      const x = Q.q.splice(w, 1)[0]; Q.st.dropped++; x.mute = true; ended(x); } }
  const watch = Q.watch = () => {   // D504: the current line past its dur + 2 s (20 s while dur 0) is dropped, its onend called, the next goes
    const it = Q.cur; if (!it || it.t1 == null) return false; const d = it.real && it.real.dur > 0 ? it.real.dur : 0;
    if (clock() - it.t1 <= (d > 0 ? d + Q.dog.pad : Q.dog.zero)) return false;
    Q.cur = null; Q.st.hung++; try { if (it.real && !it.real.over) it.real.stop(); } catch (e) { /* (a broken handle: its onend below) */ }
    if (!it.over) ended(it); next(); return true; };
  if (typeof window === 'object' && typeof setInterval === 'function') setInterval(() => { if (Q.cur) watch(); }, 1000);
  L.speak = (text, o = {}) => {   // the queue's door: → a handle (the line's, or its stand-in while it waits), or null (off, a repeat, no voice)
    const m = L.which(); if (m === 'off' || m === 'sys') return null; watch();
    const cls = L.cls(o), t = L.brief(text, cls), n = norm(t), T = clock(); if (!n) return null;
    Q.recent = Q.recent.filter((r) => T - r[1] < Q.dup);
    if ((Q.cur && Q.cur.n === n) || Q.q.some((x) => x.n === n) || Q.recent.some((r) => r[0] === n)) { Q.st.dup++; return null; }
    if (o.key) { const x = Q.q.find((y) => y.key === o.key); if (x) { Object.assign(x, { text: t, n, o, t: T }); Q.st.merged++; return x.h; } }
    const it = { text: t, n, o, cls, prio: o.prio != null ? o.prio : cls === 'sys' ? 3 : cls === 'radio' ? 1 : 2, key: o.key || null, t: T, real: null, over: false, mute: false };
    it.h = handle(it); if (!Q.cur) return run(it);
    put(it); if (Q.cur.prio <= 1 && it.prio > 1 && Q.cur.real) { Q.st.cut++; Q.cur.real.stop(); }   // (the game master over the radio's bulletin)
    return it.h; };
})();
