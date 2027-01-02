// @furki rank=880 core
// @furki export=TAPE,OPS,tapeApply,tapeSend,tapeQueue,stepTape,tapePts
// @furki switch=ZYCZENIA url=zyczenia default=on z=Z281 d=D223 v=v236 — ZYCZENIA=0: no tape of commands — nothing queued, the phase #0 returns at once
// @furki switch=ZYCZENIA — (on by default from MG1, D293: the game master acts only through it; an empty tape keeps the traces of v235)
// furki — Z281 „Taśma” (18.12, od Michała przez ChatGPT, GitHub PR #6 §3/§6: „jedno typowane API komend domenowych”; konsylium 18.12,
// docs/AGENTOWE-FURKI.md §5–6; D223, D234; OWN): one typed log of commands that change the world. OPS[op] = { args, role, cost, cool, run }:
// args only enums, whole numbers in a range and ids from tables that exist (a player's id, an event's definition) — never text, code nor HTML;
// role: who may play it; cost: points of the author's budget (start 2, +1 every 60 s of game time, at most 3); cool: steps before the same
// author plays the same op again. Seconds are the game's at its own pace, 23 steps a second (TAPE.cps — never the page's chosen rate).
// tapeApply(W, cmd) → { ok, why }: every check first, the world touched only once all pass — a refusal
// leaves W as it was (nothing charged). Only the host runs commands: tapeSend queues one for c = W.cycle + 1, the step's phase #0 (sim.js
// tick, stepTape; docs/tick-phases.md) runs those due in seq order — a seq already run never again (a duplicate) — and writes each
// to W.tape, a ring of 256 { seq, c, by, op, a, ok, why }. Ops: weather.set (the world's weather, W.weather — grip.js rainForce),
// event.spawn (an event of the town's calendar at a place, its people born out of every player's and every split half's view by the
// calendar's own rules — events_town.js evMat — never forceEvent; outside the planner's limits and chain: e.tape), truce (a quiet spell:
// no command plays while it lasts). TAPE.on false (?zyczenia=0, build_core.sh ZYCZENIA=0; on by default since MG1, D293): nothing is queued,
// the phase returns at once — the traces of v235 byte for byte. A guest's commands are not in this slice (the host and this keyboard).
const TAPE = { on: CITYSW('zyczenia', typeof FURKI_ZYCZENIA !== 'undefined' ? FURKI_ZYCZENIA : true), ring: 256, qmax: 64, cps: 23,
  pts: { start: 2, max: 3, every: 60 * 23 }, near: 3, evMax: 3, rain: 0.85, roles: ['host', 'local', 'auto', 'agent', 'guest'] };
Object.assign(RND, { TAPE: 33 });   // (rnd.js: each purpose its own stream — an event's seed from the world's seed and the command's seq)
const TAPEWHO = ['host', 'local', 'auto', 'agent'];   // (a guest: not in this slice)
const tapeEvDefs = () => (typeof EVDEFS !== 'undefined' ? EVDEFS.filter((d) => !(VENUE.rules[d.kind] || {}).cars).map((d) => d.id) : []);   // (people, not cars — zd: by the kind's rules, venue.js)
const OPS = {
  'weather.set': { args: { w: ['enum', ['zegar', 'deszcz', 'slonce']] }, role: TAPEWHO, cost: 1, cool: 30 * 23,
    run: (W, a) => { W.weather = { force: a.w === 'deszcz' ? TAPE.rain : a.w === 'slonce' ? 0 : null }; return null; } },
  'event.spawn': { args: { def: ['enum', tapeEvDefs], x: ['int', 0, () => WW - 1], y: ['int', 0, () => WH - 1], dla: ['player', true] },
    role: TAPEWHO, cost: 2, cool: 30 * 23, check: tapeEvCheck, run: tapeEvRun },
  truce: { args: { ttl: ['int', 5, 120] }, role: TAPEWHO, cost: 0, cool: 120 * 23, run: (W, a) => { tapeState(W).truce = W.cycle + a.ttl * TAPE.cps; return null; } } };
const tapeOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const tapeState = (W) => W.tapeSt || (W.tapeSt = { n: 0, top: 0, pts: {}, cool: {}, truce: 0 });
function tapeArgs(W, spec, a) {   // the command's arguments against its op's schema → [normalised copy] or the reason
  if (!a || typeof a !== 'object' || Array.isArray(a)) return 'zły argument';
  for (const k of Object.keys(a)) if (!tapeOwn(spec, k)) return 'zły argument';
  const o = {}; for (const k of Object.keys(spec)) { const [t, p, q] = spec[k], v = tapeOwn(a, k) ? a[k] : undefined;
    if (v === undefined && spec[k].length > 3) { o[k] = spec[k][3]; continue; }   // zboty2 (D1490): an int with a default — a command of before (no such key) gets it
    if (t === 'player') { if (v == null && p) continue; if (!Number.isInteger(v) || !W.players.some((P) => P.id === v)) return 'zły argument: ' + k; o[k] = v; continue; }
    if (t === 'enum') { const L = typeof p === 'function' ? p() : p, i = typeof v === 'string' ? L.indexOf(v) : -1; if (i < 0) return 'zły argument: ' + k; o[k] = L[i]; continue; }
    if (t === 'str') { if (typeof v !== 'string' || v.length > q || !p.test(v)) return 'zły argument: ' + k; o[k] = v; continue; }   // v285e (D2988): a short text by its pattern (mg_pojazdy.js)
    const hi = typeof q === 'function' ? q() : q; if (!Number.isInteger(v) || v < p || v > hi) return 'zły argument: ' + k; o[k] = v; }
  return [o]; }
function tapePts(W, by) {   // the author's points now (start 2, +1 every 60 s, at most 3) — read only
  const r = W.tapeSt && W.tapeSt.pts[by], B = TAPE.pts; if (!r) return B.start;
  return Math.min(B.max, r.n + Math.floor((W.cycle - r.c) / B.every)); }
function tapeApply(W, m) {   // { ok, why }: all checks before any write; a refusal changes nothing in W
  if (!m || typeof m !== 'object' || !Number.isInteger(m.seq) || m.seq < 1 || typeof m.op !== 'string') return { ok: false, why: 'zła komenda' };
  if (!tapeOwn(OPS, m.op)) return { ok: false, why: 'nieznana operacja' };
  const O = OPS[m.op], by = typeof m.by === 'string' && TAPE.roles.includes(m.by) ? m.by : null; if (!by || !O.role.includes(by)) return { ok: false, why: 'brak uprawnień' };
  const A = tapeArgs(W, O.args, m.a); if (typeof A === 'string') return { ok: false, why: A }; const a = A[0], S = W.tapeSt;
  if (S && S.truce > W.cycle) return { ok: false, why: 'rozejm' };
  const k = by + ' ' + m.op; if (S && S.cool[k] > W.cycle) return { ok: false, why: `odczekaj ${Math.ceil((S.cool[k] - W.cycle) / TAPE.cps)} s` };
  const p = tapePts(W, by); if (p < O.cost) return { ok: false, why: 'brak żetonów' };
  const no = O.check ? O.check(W, a) : null; if (no) return { ok: false, why: no };
  const why = O.run(W, a, m); if (why) return { ok: false, why };
  const T = tapeState(W), r = T.pts[by], c0 = r ? r.c + Math.floor((W.cycle - r.c) / TAPE.pts.every) * TAPE.pts.every : W.cycle;
  T.pts[by] = { n: p - O.cost, c: p >= TAPE.pts.max ? W.cycle : c0 }; T.cool[k] = W.cycle + O.cool;
  m.a = a; return { ok: true, why: '' }; }
function tapeEvCheck(W, a) {   // event.spawn: the board has a calendar, the kind is on, not in anyone's view, not too many of the tape's own
  if (!MAPCAP.city || typeof TOWNEV === 'undefined' || !TOWNEV.on) return 'brak zdarzeń na tej planszy';
  if (!evOn(EVDEFS.find((d) => d.id === a.def))) return 'wyłączone';
  if (!NEAR.out(W, a.x + 0.5, a.y + 0.5, TAPE.near)) return 'za blisko';
  if ((W.cityEvents ? W.cityEvents.list : []).filter((e) => e.tape && e.st !== 'done').length >= TAPE.evMax) return 'za dużo zdarzeń';
  return null; }
function tapeEvRun(W, a, m) {   // an instance of the calendar's definition at the place (events_town.js evMake; no room there: refused, nothing made)
  const i = EVDEFS.findIndex((d) => d.id === a.def), e = evMake(W, i, h32(RND.TAPE, W.seed | 0, m.seq), W.cycle, { x: a.x + 0.5, y: a.y + 0.5, kind: '' });
  if (!e) return 'brak miejsca'; e.tape = m.seq; if (a.dla != null) e.dla = a.dla; evState(W).list.push(e); return null; }
function tapeQueue(W, m) {   // a command with its seq (a replay, later the network) into the host's queue, run at its c in phase #0
  if (!TAPE.on || !m || typeof m !== 'object' || !Number.isInteger(m.seq) || !Number.isInteger(m.c)) return false; const Q = W.tapeQ || (W.tapeQ = []); if (Q.length >= TAPE.qmax) return false;
  Q.push({ seq: m.seq, c: m.c, by: m.by, op: m.op, a: m.a }); return true; }
function tapeSend(W, op, a, by = 'local') {   // this keyboard (the panel, a test, later the cards): the next seq, due the next step
  if (!TAPE.on) return { ok: false, why: 'wyłączone' }; if ((W.tapeQ || []).length >= TAPE.qmax) return { ok: false, why: 'kolejka pełna' };
  const m = { seq: tapeState(W).n + 1, c: W.cycle + 1, by, op, a }; W.tapeSt.n = m.seq; tapeQueue(W, m); return m; }
function stepTape(W) {   // sim.js tick, phase #0: the commands due this step, by seq; a seq already run is skipped; each written to the ring
  const Q = W.tapeQ; if (!Q || !Q.length) return; const c = W.cycle + 1, due = Q.filter((m) => m.c <= c).sort((x, y) => x.seq - y.seq);
  if (!due.length) return; W.tapeQ = Q.filter((m) => !(m.c <= c)); const T = W.tape || (W.tape = []);
  for (const m of due) { const S = tapeState(W); if (m.seq <= S.top) continue;
    const r = m.c === c ? tapeApply(W, m) : { ok: false, why: 'spóźniona' }; S.top = Math.max(S.top, m.seq);
    const nm = (v, L) => (typeof v === 'string' && L.includes(v) ? v : '?');   // (a refused command's junk never kept: known names, its arguments only when run)
    T.push({ seq: m.seq, c, by: nm(m.by, TAPE.roles), op: nm(m.op, Object.keys(OPS)), a: r.ok ? m.a : null, ok: r.ok, why: r.why });
    if (T.length > TAPE.ring) T.splice(0, T.length - TAPE.ring); } }
