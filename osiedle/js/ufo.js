// @furki rank=1046 core
// @furki export=UFO,stepUfo,ufoForce,ufoState,ufoAlt,ufoFrame,ufoApply
// @furki switch=UFO url=ufo default=on z=Z496 d=D2486,D2487 v=v281 — UFO=0: no flying saucer over the town (as v280, no field written)
// @furki phase=stepUfo | F7 piesi | miasto | Z496 (v281e, D2486–D2487): bardzo rzadki spodek nad graczem porywa promieniem przechodniów, ludzie w panice; wujek komentuje
// furki — Z496 (Michał 31.12 01:49–02:11: „Niech bardzo rzadko na miasto napada spodek kosmiczny i porywa randomowych NPC.”; branch v281e,
// D2486–D2487, OWN, to his veto). A flying saucer:
// - VERY RARE, AS DATA (D2486): UFO.every minutes between two on average; the host's planner draws one window every UFO.win steps —
//   h32(RND.UFO, W.seed, k) < win / (every · 60 · cps), the seed and the clock only — and none in the first UFO.first steps (a newcomer's first
//   minutes are the town's; the golden traces' 6000 steps never see one). At most one at a time; it comes to a player on the street.
// - ITS VISIT: in from UFO.far b off (UFO.inT steps, coming down), then UFO.stayT steps HUNTING over the walkers round its spot (UFO.hunt b): it
//   glides at the nearest plain passer-by (oslona.js oslRole: never a cop, a crew, a driver, a dog's owner …), and over him within UFO.grab its
//   green beam takes him — he floats up into it (UFO.liftT steps) and is gone from the town (modes.js 'gone'; the town's budget sends others
//   later, out of sight); one at a time, at most n of them; the people round the beam (UFO.scare b) run in panic. Then up and away (UFO.outT).
// - The uncle (mg.js ring) when it comes and when it leaves (how many it took); the feed the same.
// The saucer's place is the host's state (it follows the walkers); the guest gets it, its phase and the people in the beam in NETF 'uf' and
// draws the same (view_ufo.js). Draws: h32(RND.UFO) only. Nothing touches a car or a player. Scene: scenes_v281e.js „ufo”.
const UFO = { on: !!MAPCAP.city && CITYSW('ufo', typeof FURKI_UFO !== 'undefined' ? FURKI_UFO : true), every: 25, win: 23 * 30, first: 23 * 60 * 5, cps: 23,
  ring: [1.5, 3.5], inT: 23 * 4, stayT: 23 * 16, outT: 23 * 3, v: 0.11, grab: 0.45, liftT: 34, n: [3, 6], hunt: 7, scare: 3, far: 16, alt: [9, 1.7, 10] };
Object.assign(RND, { UFO: 2486 });   // (rnd.js: its own stream — the windows, the player, where it comes from, how many it takes)
Object.assign(PERSONY.wujek.linie, {
  ufo_jest: ['O kurwa… {nick}, patrz w górę! SPODEK! Zdzisiek widział takie nad Pcimiem, nikt mu nie wierzył!',
    'Kosmici, {nick}! Kosmici nad osiedlem! Chowaj teściową, bo zabiorą — a może i dobrze.'],
  ufo_koniec: ['Odlecieli, {nick}. Zabrali {n} ludzi. Nie płaczcie — i tak nikt by nie zauważył.',
    'No i po kosmitach, {nick}. {n} osób na pokładzie. W Galaktyce gorzej niż tu nie będzie.'] });
const ufoState = (W) => W.ufo || (W.ufo = { n: 1, list: [], log: { visits: 0, taken: 0 } });
const ufoSay = (W, lk, P, v) => { if (P && typeof MG !== 'undefined' && MG.on && typeof mgOut === 'function') mgOut(W, { at: W.cycle + 1, k: 'ufo', lk, i: W.cycle, dla: P.id, v }); };
const ufoPlain = (p) => !['dead', 'gone', 'carried', 'down', 'burning', 'swim'].includes(p.mode) && !(typeof oslRole === 'function' && oslRole(p)) && !p.ufo;
function ufoAlt(U, c) {   // its height over the ground (b — the view's size and shadow): coming down, hunting (a slow bob), going up
  const t = c - U.c0, [a0, a1, a2] = UFO.alt; if (t < UFO.inT) return a0 + (a1 - a0) * (t / UFO.inT);
  if (U.ph !== 'out') return a1 + 0.15 * Math.sin(t / 9); return a1 + (a2 - a1) * Math.min(1, (c - U.oc) / UFO.outT); }
function ufoAdd(W, P, sx, sy, h) {   // a saucer from now, over (sx, sy) after its way in (h: its hash — where it comes from, how many it takes)
  const S = ufoState(W), a = u01(h32(RND.UFO, W.seed | 0, h, 3)) * 2 * Math.PI, sd = W.seed | 0;
  const U = { id: S.n++, c0: W.cycle, ex: sx + Math.sin(a) * UFO.far, ey: sy + Math.cos(a) * UFO.far, sx, sy, x: sx + Math.sin(a) * UFO.far, y: sy + Math.cos(a) * UFO.far,
    ph: 'in', max: UFO.n[0] + h32(RND.UFO, sd, h, 4) % (UFO.n[1] - UFO.n[0] + 1), taken: 0, lifts: [], pid: P.id, lc: -1e9, out: h32(RND.UFO, sd, h, 5) % 360 };
  S.list.push(U); S.log.visits++; event(W, 'hit', 'coś wielkiego i świecącego leci nad miasto — SPODEK!', P.id); return U; }
function ufoForce(W, P, o = {}) {   // the scenes and the tests: a saucer to player P now (o.spot: its spot; o.now: already over it, hunting)
  const at = posOf(W, P), sp = o.spot || ufoSpot(W, at, ufoState(W).n); const U = ufoAdd(W, P, sp[0], sp[1], ufoState(W).n);
  if (o.now) { U.c0 = W.cycle - UFO.inT; U.x = U.sx; U.y = U.sy; } return U; }
function ufoSpot(W, at, h) {   // where it hovers: over the plain passer-by nearest the player (within UFO.hunt), else a spot UFO.ring b off him
  let best = null, bd = UFO.hunt; for (const p of W.peds) { if (!ufoPlain(p)) continue; const d = Math.hypot(p.x - at.x, p.y - at.y); if (d < bd) { bd = d; best = p; } }
  if (best) return [best.x, best.y]; const a = u01(h32(RND.UFO, W.seed | 0, h, 6)) * 2 * Math.PI, r = UFO.ring[0] + (UFO.ring[1] - UFO.ring[0]) * u01(h32(RND.UFO, W.seed | 0, h, 7));
  return [at.x + Math.sin(a) * r, at.y + Math.cos(a) * r]; }
function ufoPlan(W, c) {   // the host's planner: one draw a window — the seed and the clock only
  if (c < UFO.first || (c - UFO.first) % UFO.win) return; const k = (c - UFO.first) / UFO.win, sd = W.seed | 0;
  if (u01(h32(RND.UFO, sd, k, 0)) >= UFO.win / (UFO.every * 60 * UFO.cps) || (W.ufo && W.ufo.list.length)) return;
  const on = W.players.filter((P) => !P.dead && !(P.foot && P.foot.sewer) && (P.foot || P.car)); if (!on.length) return;
  const P = on[h32(RND.UFO, sd, k, 1) % on.length]; ufoAdd(W, P, ...ufoSpot(W, posOf(W, P), k * 4 + 1), k * 4 + 1); }
function ufoHunt(W, U, c) {   // hunting: at the nearest plain walker round its spot; over him — the beam takes him (one at a time)
  let best = null, bd = 1e9;
  for (const p of W.peds) { if (!ufoPlain(p) || Math.hypot(p.x - U.sx, p.y - U.sy) > UFO.hunt) continue; const d = Math.hypot(p.x - U.x, p.y - U.y); if (d < bd) { bd = d; best = p; } }
  const busy = c - U.lc < UFO.liftT + 6;
  if (best && U.taken < U.max && !busy) { const s = Math.min(UFO.v, bd), dx = best.x - U.x, dy = best.y - U.y; if (bd > 1e-6) { U.x += dx / bd * s; U.y += dy / bd * s; }
    if (bd < UFO.grab) { request(W, best, 'gone'); best.ufo = U.id; U.taken++; U.lc = c; ufoState(W).log.taken++;
      U.lifts.push({ x: Math.round(best.x * 1000) / 1000, y: Math.round(best.y * 1000) / 1000, col: best.col || 'p1', c0: c });
      for (const P of W.players) { const at = posOf(W, P); if (Math.hypot(at.x - U.x, at.y - U.y) < 14) W.sfx.push({ type: 'zap', to: P.id }); }
      if (U.taken === 1) event(W, 'hit', 'zielony promień ze spodka wciąga przechodnia do góry — ludzie, w nogi!', U.pid); } }
  if (c % 12 === 0) for (const p of W.peds) { if (!ufoPlain(p) || p.mode === 'panic' || !SCARED.has(p.mode) || Math.hypot(p.x - U.x, p.y - U.y) > UFO.scare) continue;
    if (p.mate) p.mate.mate = null; p.mate = null; p.look = null; modeKeep(W, p); request(W, p, 'panic'); p.from = [U.x, U.y]; p.timer = Math.max(p.timer || 0, 40); }
  U.lifts = U.lifts.filter((L) => c - L.c0 < UFO.liftT); }
function stepUfo(W) {   // sim.js tick, after the walkers: the planner, each saucer's way in, its hunt, its way out
  if (!UFO.on) return; const c = W.cycle; ufoPlan(W, c); const S = W.ufo; if (!S || !S.list.length) return;
  for (const U of S.list) { const t = c - U.c0, P = W.players.find((Q) => Q.id === U.pid);
    if (U.ph === 'in') { const q = Math.min(1, t / UFO.inT), e = q * q * (3 - 2 * q); U.x = U.ex + (U.sx - U.ex) * e; U.y = U.ey + (U.sy - U.ey) * e;
      if (t >= UFO.inT) { U.ph = 'hunt'; ufoSay(W, 'ufo_jest', P); } continue; }
    if (U.ph === 'hunt') { ufoHunt(W, U, c); if (t >= UFO.inT + UFO.stayT && !U.lifts.length) { U.ph = 'out'; U.oc = c; U.ox = U.x; U.oy = U.y;
      event(W, 'hit', U.taken ? `spodek odlatuje — porwał ${U.taken} ${U.taken === 1 ? 'osobę' : U.taken < 5 ? 'osoby' : 'osób'}` : 'spodek odlatuje z pustymi rękami', U.pid);
      ufoSay(W, 'ufo_koniec', P, { n: U.taken }); } continue; }
    const q = Math.min(1, (c - U.oc) / UFO.outT), a = U.out * D2R; U.x = U.ox + Math.sin(a) * UFO.far * q * q; U.y = U.oy + Math.cos(a) * UFO.far * q * q;
    if (q >= 1) U.done = true; }
  S.list = S.list.filter((U) => !U.done); }
// ---- the network (NETF 'uf'): [id, phase, x, y, age, out-age, taken, [lift x, y, colour, age] …] for each saucer
const UFOPH = ['in', 'hunt', 'out'], ufoR3 = (v) => Math.round(v * 1000) / 1000;
function ufoFrame(W) { if (!W.ufo || !W.ufo.list.length) return null; const c = W.cycle;
  return W.ufo.list.map((U) => [U.id, UFOPH.indexOf(U.ph), ufoR3(U.x), ufoR3(U.y), Math.min(99999, c - U.c0), U.oc != null ? c - U.oc : -1, U.taken,
    U.lifts.map((L) => [L.x, L.y, L.col, c - L.c0])]); }
function ufoApply(W, rows, c) { const S = ufoState(W);
  S.list = (rows || []).filter((r) => Array.isArray(r) && r.length >= 8).map((r) => ({ id: r[0], ph: UFOPH[r[1]] || 'hunt', x: r[2], y: r[3], c0: c - r[4], oc: r[5] >= 0 ? c - r[5] : null,
    taken: r[6], lifts: (Array.isArray(r[7]) ? r[7] : []).map((L) => ({ x: L[0], y: L[1], col: L[2], c0: c - L[3] })) })); }
NETF.add({ key: 'uf', at: 'shared', on: (W) => !!W.ufo, of: (W) => ufoFrame(W), send: (out) => out || [],
  sig: (out) => (out ? JSON.stringify(out.map((r) => [r[0], r[1], Math.round(r[2] * 20), Math.round(r[3] * 20), r[6], r[7].length])) : ''), apply: (W, d) => ufoApply(W, d, W.cycle) });
