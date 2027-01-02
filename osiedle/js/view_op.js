// @furki rank=2071 view
// furki — Z451 (D905, operator.js): the operator on the pages. The host's console: /op (the list), /op gracz N (gives him the rights), /op zabierz N
// (takes them back) — onto the tape (op.set, only his keyboard). A guest who is an operator: his console takes the host's commands (/tryb, /scen,
// /mg, /ankieta …, view_konsola.js konHost) and sends each to the host as a chat line (view_konsola.js konRun); the host's page runs it as its
// own (opZGosc, from view_czat.js czatFromGuest) and tells everyone on the chat what came of it; his drawer shows the modes' buttons
// (town_demo.mjs PANTRYB: role 'host' for an operator, a button sends /tryb <id>). /op itself stays the host's. When his rights come or go his
// console says so. A guest who is not one: as before (the console refuses, a /line on the chat is a line).
const OPV = { k: {}, was: null };
function opJa() {   // this page is a guest's and its player is an operator now
  if (typeof CZATV !== 'object' || !CZATV || CZATV.role !== 'guest' || typeof opMay !== 'function') return false;
  const w = typeof konW === 'function' ? konW() : null, me = typeof czatMe === 'function' ? czatMe() : null; return !!(w && me && opMay(w, me.id)); }
function opSend(t) {   // an operator guest's command to the host (the chat) → '' or why not
  if (typeof czatSend !== 'function') return 'czat niedostępny'; const r = czatSend(t) || {}; return r.ok === false ? r.why || 'czat' : ''; }
function opSys(text) {   // host: a line of the system on everyone's chat
  if (typeof czatHub !== 'function' || typeof czatOut !== 'function') return; const L = czatHub().add('sys', null, '', text); if (L) czatOut(L); }
function opZGosc(w, id, text, k) {   // host: a guest's chat packet — an operator's host command is run here as the host's own → { ok } (not a chat line), else null
  const t = String(text || '').trim(); if (!t.startsWith('/') || typeof konParse !== 'function' || typeof konFind !== 'function') return null;
  const p = konParse(t), C = p && !p.err ? konFind(p.name) : null; if (!C || C.role !== 'host' || !opMay(w, id)) return null;   // (not one: a line, as before)
  if (!Number.isSafeInteger(k) || k <= (OPV.k[id] || 0)) return { ok: false, why: 'powtórka' }; OPV.k[id] = k;   // (every guest's line carries its k —
  // view_czat.js czatSend: one without, or an old one again, never runs a command)
  const who = typeof mgNick === 'function' ? mgNick(w, id) : 'gracz ' + id;
  if (C.name === 'op') { opSys(`${who}: operatora nadaje tylko gospodarz`); return { ok: true }; }
  const L = konRun(t).filter((x) => x && x.src !== 'ty'), last = L.length ? L[L.length - 1] : null;
  opSys(`${who} (operator): ${t}${last ? ' — ' + String(last.text).slice(0, 120) : ''}`); return { ok: true }; }
function opNum(a) {   // „gracz 2”, „2”, „gracz2” → 2 (or null)
  const s = a.map((x) => String(x)).join(' ').toLowerCase(), m = s.match(/(\d+)/); return m ? +m[1] : null; }
if (typeof konCmd === 'function') konCmd('op', { role: 'host', use: '/op [gracz N | zabierz N]', desc: 'operator: drugi gracz włącza tryby (szuflada P) i polecenia gospodarza',
  opts: () => ['gracz', 'zabierz'], more: ['np. /op gracz 2 — gracz 2 dostaje uprawnienia; /op zabierz 2 — oddaje je; /op — kto je ma'],
  run: (a) => { const w = konW(); if (!w) return konErr('brak gry'); if (typeof OPER !== 'object' || !OPER.on) return konErr('operatorzy wyłączeni (?oper=0)');
    if (!a.length) { const L = (w.ops || []).map((id) => konNick(w, id)); return L.length ? `operatorzy: ${L.join(', ')}` : 'operatorów nie ma — /op gracz N'; }
    const off = /^(zabierz|odbierz|off|nie|-)/.test(konFold(String(a[0]))), id = opNum(a);
    if (id == null) return konErr('który gracz? /op gracz N');
    if (!w.players.some((P) => P.id === id && !P.bot)) return konErr(`nie ma gracza ${id} (${w.players.filter((P) => !P.bot).map((P) => P.id).join(', ')})`);
    const why = konTape('op.set', { id, on: off ? 0 : 1 }); if (why) return konErr(`nie: ${why}`);
    opSys(off ? `${konNick(w, id)} nie jest już operatorem` : `${konNick(w, id)} jest operatorem: tryby w szufladzie (P) i polecenia gospodarza w konsoli (~)`);
    return off ? `${konNick(w, id)}: uprawnienia zabrane` : `${konNick(w, id)}: operator`; } });
if (typeof setInterval === 'function' && typeof document === 'object') setInterval(() => {   // a guest's page: his rights came or went — his console says so
  const j = opJa(); if (OPV.was !== null && j !== OPV.was && typeof konLog === 'function')
    konLog('info', 'sieć', j ? 'gospodarz dał Ci operatora: tryby w szufladzie (P), /tryb, /scen, /mg w konsoli' : 'gospodarz zabrał Ci operatora'); OPV.was = j; }, 500);
