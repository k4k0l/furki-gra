// @furki rank=1066 core
// @furki export=IMIE,imieClean,imieSet,imieDomysl
// furki — zmpgracz (27.12; playability audit: „Imion graczy: wszędzie gracz 1 / gracz 2”, PLAYTEST: „pseudonim z ekranu tytułowego nie przechodzi
// do gry sieciowej”; D972, OWN): a player's name in a network room. The page's nickname (the title screen's PSEUDONIM, view_scores.js, or the
// network page's own field) goes with the guest's hello (session.mjs); the host seats him and calls imieSet — the core's P.name, which every line
// already reads (mg.js mgNick: the uncle, the chat, the score table, the name tags; weapons.js pname: the kill lines; police.js: an arrest). Each
// guest is told the names in one shared key of the frame (NETF 'nm', netf.js), when they change and once a second: [[id, name], …] of the
// players (not the bots — a bot's tag has its own place) with one; his copy puts them on its players. No name: „gracz N”, as before.
const IMIE = { max: 16, bad: /[^0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż _.-]+/g };   // (the same letters as view_scores.js nickClean and mg.js mgNick)
function imieClean(s) {   // any input → a safe name, '' when nothing is left (never „… [BOT]”: a bot's tag is the core's own)
  if (typeof s !== 'string') return ''; const t = s.slice(0, 64).replace(/\s+/g, ' ').replace(/ ?\[BOT\]/gi, '').replace(IMIE.bad, '')
    .replace(/(^| )bot(?= |$)/gi, ' ').replace(/ {2,}/g, ' ').trim();   // (D976: a lone „BOT” too — the page's nickClean has taken the brackets off „Ala [BOT]”)
  return [...t].slice(0, IMIE.max).join('').trim(); }
function imieSet(W, id, raw) {   // the host: player id's name (raw from his page); taken by another player — his seat's number added; '' — none („gracz N”)
  const P = W && W.players ? W.players.find((Q) => Q.id === id) : null; if (!P || P.bot) return null; let n = imieClean(raw);
  if (/^gracz \d+$/i.test(n)) n = '';   // (a „gracz 3” typed by hand would pass for another seat's default)
  const low = (x) => String(x || '').replace(/ \[BOT\]$/, '').toLowerCase(), taken = (x) => W.players.some((Q) => Q !== P && low(Q.name) === x.toLowerCase());
  if (n && taken(n)) n = ([...n].slice(0, IMIE.max - 1 - String(id).length).join('').trim() + ' ' + id);
  if (n) P.name = n; else delete P.name; return n; }
// v275h (D1949; the newcomer's audit D1920 item 9 — „decyzja o odczuciu — rekomendacja, Michał może cofnąć”): nobody in a room is „gracz 1 / gracz 2”
// any more — the uncle's greeting („O, gracz 2 dojechał!”), the FRAGI table and the tags over the cars read P.name. A person who typed no name gets the
// first free one of IMIE.domyslne in his seat's order (the host the first) — the uncle's words for the boys of the block, as „Młody” solo (D1713). The
// page calls it (town_demo.mjs: the host's own seat, each guest's after his hello), never the step: a bare world has no names (the traces).
// IMIE.domysl false: none — „gracz N” as v275.
Object.assign(IMIE, { domysl: true, domyslne: ['Kierowca', 'Młody', 'Szwagier', 'Kuzyn', 'Sąsiad', 'Ziomek', 'Wąsaty', 'Szef'] });
function imieDomysl(W, id) {   // the host: player id has no name → the first free friendly one (his seat's own first); → the name given, or '' (none)
  const P = W && W.players ? W.players.find((Q) => Q.id === id) : null; if (!IMIE.domysl || !P || P.bot || (typeof P.name === 'string' && P.name)) return '';
  const L = IMIE.domyslne, used = new Set(W.players.filter((Q) => Q !== P && typeof Q.name === 'string').map((Q) => Q.name.replace(/ \[BOT\]$/, '').toLowerCase()));
  const k = W.players.filter((Q) => !Q.bot).indexOf(P); for (let i = 0; i < L.length; i++) { const n = L[(Math.max(0, k) + i) % L.length];
    if (!used.has(n.toLowerCase())) { P.name = n; return n; } } return ''; }
function imieFrame(W) {   // NETF 'nm' — the host: the people's names ([] once none has one any more: send below)
  const o = W.players.filter((Q) => !Q.bot && typeof Q.name === 'string' && Q.name).map((Q) => [Q.id, Q.name]); return o.length ? o : null; }
function imieApply(W, d) {   // the guest: the frame's rows → each player's name (a bot keeps its tag: replicate.mjs); a bad row skipped, 8 seats at most
  if (!Array.isArray(d)) return; const m = new Map();
  for (const r of d.slice(0, 8)) if (Array.isArray(r) && Number.isInteger(r[0]) && typeof r[1] === 'string') { const n = imieClean(r[1]); if (n) m.set(r[0], n); }
  W.netNames = m; for (const Q of W.players || []) if (!Q.bot) { if (m.has(Q.id)) Q.name = m.get(Q.id); else delete Q.name; } }
NETF.add({ key: 'nm', at: 'shared', of: imieFrame, send: (out) => out || [], apply: imieApply });
