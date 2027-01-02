// @furki rank=1950 view
// furki — Z235 B1 (GitHub PR #4 §B, from Michał through ChatGPT: „globalną tablicę wyników oraz widoczne miejsce do wpisania imienia gracza”):
// the player's nickname and the local top 10, both kept in this browser only (localStorage). A view module: never in the simulation core.
// The nickname is cleaned by nickClean (trim, 16 letters at most, only letters with the Polish ones, digits, space, _ . -) and is always
// shown through textContent or drawn on a canvas, never as markup. A run's score (the first player's points) goes into the top 10 at its end:
// R (a new game), leaving the page, the start screen (Esc) — ui.js. B2 (the global board: a Worker + D1) waits for the owner's consent:
// topSubmit is its one seam and sends nothing.
const SCORES = { nickMax: 16, top: 10, nickKey: 'furki.nick', boardKey: 'furki.top10',
  maps: typeof MAPREG === 'object' && MAPREG ? Object.keys(MAPREG) : [] };   // v285d (Z233, D2964): the boards of the registry (map_registry.js) — the village's runs too
// (v285h, D2976: none listed here any more — without the registry, a test with no core, no board; a row's unknown board: the registry's first, the estate)
const NICK_BAD = /[^0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż _.-]+/g;   // (the start screen's pixel font draws every one of them)
function nickClean(s) {   // any input → a safe nickname, '' when nothing is left
  let t = ''; try { t = typeof s === 'string' ? s : s == null ? '' : String(s); } catch (e) { t = ''; }
  if (t.normalize) t = t.normalize('NFC');   // (an „ó” typed as o + accent is one letter)
  t = t.replace(/\s+/g, ' ').replace(NICK_BAD, '').replace(/ {2,}/g, ' ').trim();
  return [...t].slice(0, SCORES.nickMax).join('').trim(); }
const scoreStore = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };   // (a private window may refuse)
function storeGet(st, k) { try { return st ? JSON.parse(st.getItem(k)) : null; } catch (e) { return null; } }
function storeSet(st, k, v) { try { if (st) st.setItem(k, JSON.stringify(v)); return !!st; } catch (e) { return false; } }
const nickLoad = (st = scoreStore()) => nickClean(storeGet(st, SCORES.nickKey) || '');
function nickSave(s, st = scoreStore()) { const n = nickClean(s); storeSet(st, SCORES.nickKey, n); return n; }
function topRow(e) {   // one row of the board, checked field by field (the stored list may have been edited by hand) — or null
  if (!e || typeof e !== 'object') return null; const num = (v) => (Number.isFinite(+v) ? Math.round(Math.max(-1e9, Math.min(1e9, +v))) : 0);
  const id = typeof e.id === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(e.id) ? e.id : null; if (!id) return null;
  return { id, nick: nickClean(e.nick), pts: num(e.pts), kills: Math.max(0, num(e.kills)), map: SCORES.maps.includes(e.map) ? e.map : SCORES.maps[0] || '',
    day: typeof e.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.day) ? e.day : '',
    ...topOdz(e.odz) }; }
function topOdz(L) {   // Z416 (zpamiec, D1398): the run's badges — only the table's own words (the stored list may have been edited by hand); none: no field
  const o = Array.isArray(L) && typeof ODZNAKA === 'object' ? L.filter((s) => Object.values(ODZNAKA).some((B) => B.napis === s)).slice(0, 6) : [];
  return o.length ? { odz: o } : {}; }
const topNorm = (L) => (Array.isArray(L) ? L.map(topRow).filter((e) => e && e.pts > 0) : []).sort((a, b) => b.pts - a.pts).slice(0, SCORES.top);
function topAdd(list, entry) {   // the run's row in (its last score replaces the one it had); best first, equal — the older first; 10 kept
  const e = topRow(entry), L = topNorm(list); if (!e) return { list: L, place: 0 };
  const rest = L.filter((x) => x.id !== e.id); if (e.pts <= 0) return { list: rest, place: 0 };   // (nothing to show: no row)
  const out = [...rest, e].sort((a, b) => b.pts - a.pts).slice(0, SCORES.top); return { list: out, place: out.indexOf(e) + 1 }; }
const topLoad = (st = scoreStore()) => topNorm(storeGet(st, SCORES.boardKey));
const topSave = (list, st = scoreStore()) => storeSet(st, SCORES.boardKey, topNorm(list));
function topSubmit(entry) {   // B2's seam: the global board would get the row here (a Worker + D1) — off until the owner says yes; sends nothing
  return false; }
const RUN = { id: null, n: 0 };   // this page's run: one row per run, updated while it lasts
function runNew(now = Date.now()) { RUN.n++; RUN.id = now.toString(36) + '-' + RUN.n + '-' + Math.floor(Math.random() * 1e6).toString(36); return RUN.id; }
function runSave(W, map, st = scoreStore(), now = new Date()) {   // the first player's points into the board; its place (0: not in the ten)
  const P = W && W.players && W.players[0]; if (!P || !RUN.id) return 0;
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const e = { id: RUN.id, nick: nickLoad(st), pts: P.score || 0, kills: P.kills || 0, map, day, odz: typeof odzRun === 'function' ? odzRun(W, P) : [] }, r = topAdd(topLoad(st), e);
  topSave(r.list, st); if (r.place) topSubmit(topRow(e)); return r.place; }
function topFill(ol, list, doc = document) {   // the board as DOM nodes, every text through textContent: <li><span>nick</span><span>pts</span><span>…</span></li>
  const span = (cls, s) => { const x = doc.createElement('span'); x.className = cls; x.textContent = String(s); return x; };
  ol.textContent = ''; const L = topNorm(list);
  if (!L.length) { const li = doc.createElement('li'); li.className = 'empty'; li.textContent = 'Jeszcze pusto — zagraj, zdobądź punkty i wróć tu (Esc).'; ol.appendChild(li); return; }
  for (const e of L) { const li = doc.createElement('li'); li.appendChild(span('who', e.nick || 'bez pseudonimu')); li.appendChild(span('pts', e.pts + ' pkt'));
    const ofiar = typeof odmLiczba === 'function' ? odmLiczba(e.kills, 'ofiara', 'ofiary', 'ofiar') : 'ofiar';   // (v277a, D2175: „1 ofiara”, „3 ofiary”)
    li.appendChild(span('more', `${e.kills} ${ofiar} · ${e.map}${e.day ? ' · ' + e.day : ''}${e.odz && e.odz.length ? ' · ★ ' + e.odz.join(', ') : ''}`)); ol.appendChild(li); } }
