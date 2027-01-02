// @furki rank=50 core
// @furki export=STIM,stimEmit,stimLive,hear,see,stimSirens
// furki — MANIFEST-AI AI-F2 (§4.3; D91, OWN): the stimulus bus. Two stores: W.stim, a ring of 64 for the moment (shots, blasts, crashes,
// horns, sirens) and W.stimHold, a list of 32 that lasts (bodies, burning cars, wrecks, the ice-cream tune) — never pushed out by the
// moment's records. A record { k, x, y, r, lvl, c, ttl, src, n }: the same k and src in the same 1 b cell within 5 steps is not made
// again — its n grows and its c moves on (a burst of fire is one record, a fire or a tune kept alive while it lasts). Full: out goes the
// one with the least lvl × the steps it has left, not the oldest. Records past their ttl drop out on the next write and are never read.
// hear gives the sounds that reach a point; see gives what is in sight there (a body or a fire behind a building is not).
// Nothing in the step reads the bus yet (the people, drivers, police and bots will — AI-P5, AI-T4, AI-B6), so the traces stay.
const STIM = { ring: 64, hold: 32, cell: 1, win: 5, HOLD: new Set(['corpse', 'fire', 'wreck', 'tune']),
  K: { shot: [6, 3, 30, 'ear'], boom: [10, 3, 60, 'ear'], crash: [2, 2, 30, 'ear'], horn: [3, 1, 15, 'ear'], siren: [7, 2, 30, 'ear'],
    corpse: [5, 3, 600, 'eye'], fire: [5, 2, 40, 'eye'], wreck: [5, 2, 600, 'eye'], tune: [7, 1, 40, 'ear'] } };   // r b, lvl, ttl steps, sense
const stimLeft = (q, c) => q.c + q.ttl - c;
function stimPrune(W) { if (W.stimC === W.cycle) return; W.stimC = W.cycle; for (const k of ['stim', 'stimHold']) if (W[k]) W[k] = W[k].filter((q) => stimLeft(q, W.cycle) >= 0); }
function stimEmit(W, k, x, y, src, r) {   // one record of kind k at (x, y) from src (a player's id, a car's uid, a person's number)
  const D = STIM.K[k], hold = STIM.HOLD.has(k), key = hold ? 'stimHold' : 'stim', cap = hold ? STIM.hold : STIM.ring, c = W.cycle;
  if (!W[key]) W[key] = []; stimPrune(W); const L = W[key], cx = Math.floor(x / STIM.cell), cy = Math.floor(y / STIM.cell);
  for (const q of L) if (q.k === k && q.src === src && c - q.c <= STIM.win && Math.floor(q.x / STIM.cell) === cx && Math.floor(q.y / STIM.cell) === cy) {
    q.n++; q.c = c; if (r > q.r) q.r = r; return q; }
  if (L.length >= cap) { let w = 0; for (let i = 1; i < L.length; i++) if (L[i].lvl * stimLeft(L[i], c) < L[w].lvl * stimLeft(L[w], c)) w = i; L.splice(w, 1); }
  const q = { k, x, y, r: r || D[0], lvl: D[1], c, ttl: D[2], src: src ?? null, n: 1 }; L.push(q); return q; }
const stimLive = (W) => (W.stim || []).concat(W.stimHold || []).filter((q) => stimLeft(q, W.cycle) >= 0);
function stimClear(x0, y0, x1, y1) {   // nothing built between two points (a building, a wall; not a fence or a tree)
  const B = fixedNear(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.25);
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    for (const F of B) if (F.kind !== 'fence' && F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) return false; }
  return true; }
const hear = (W, x, y) => stimLive(W).filter((q) => STIM.K[q.k][3] === 'ear' && Math.hypot(q.x - x, q.y - y) <= q.r);
const see = (W, x, y) => stimLive(W).filter((q) => STIM.K[q.k][3] === 'eye' && Math.hypot(q.x - x, q.y - y) <= q.r && stimClear(x, y, q.x, q.y));
function stimSirens(W) {   // sirens: a police car in a chase, a service vehicle on a call, your car with its siren on (K9)
  for (const V of W.veh) if ((V.cop && V.cop.mode === 'chase') || (V.svc && V.svc.phase !== 'back' && !V.svc.job && !V.svc.ev)) stimEmit(W, 'siren', V.st.x, V.st.y, V.uid);
  for (const P of W.players) if (P.sirenOn && !P.foot && P.car) stimEmit(W, 'siren', P.car.st.x, P.car.st.y, P.car.uid); }
