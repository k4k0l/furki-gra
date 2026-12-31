// @furki rank=881 core
// @furki export=OPER,opMay
// @furki switch=OPER url=oper default=on z=Z451 d=D905 v=zv269 — OPER=0: no operators — the modes in the drawer (P) and the host's console commands
// @furki switch=OPER — only on the host's page, as lanrc (no tape op op.set, no op in the frame)
// furki — Z451 (Michał 27.12 at the LAN game: which command gives the other player the operator? — there was none: the modes and the console's host
// commands were the host's page's alone; D905, OWN — to his veto). The host gives a player the operator's rights and takes them back: the tape op
// op.set { id, on } (only the host's keyboard plays it — role host / local; the console's /op gracz N, /op zabierz N, view_op.js), the world keeps
// W.ops (the operators' ids, sorted), the frame carries it (town.mjs `op`, replicate.mjs), and the guest who is one sees the modes in his drawer and
// may use the host's console commands — his page sends them to the host as a chat line, the host's page runs them as its own (view_op.js opZGosc)
// once it checked opMay here. A player who leaves keeps nothing (his id is never given again). OPER.max: at most so many at once.
const OPER = { on: CITYSW('oper', typeof FURKI_OPER !== 'undefined' ? FURKI_OPER : true), max: 7 };
function opMay(W, id) { return !!(OPER.on && W && Array.isArray(W.ops) && W.ops.includes(id) && W.players.some((P) => P.id === id && !P.bot)); }   // (a bot never)
if (OPER.on && typeof OPS === 'object') OPS['op.set'] = { args: { id: ['player'], on: ['int', 0, 1] }, role: ['host', 'local'], cost: 0, cool: 0,
  check: (W, a) => { const P = W.players.find((Q) => Q.id === a.id); if (!P || P.bot) return 'to nie gracz';
    if (a.on && (W.ops || []).length >= OPER.max && !(W.ops || []).includes(a.id)) return 'za dużo operatorów'; return null; },
  run: (W, a) => { const L = (W.ops || []).filter((x) => x !== a.id && W.players.some((P) => P.id === x)); if (a.on) L.push(a.id);
    W.ops = L.sort((x, y) => x - y); return null; } };
