// @furki rank=866 core
// @furki export=AKCJA,NITRO,nitroOf,nitroStep,nitroCans,nitroHas,nitroGas,nitroWire,nitroUnwire
// @furki switch=NITRO url=nitro default=on z=Z362 d=D662 v=v260 — NITRO=0: as v258 — Shift in a car does nothing, no nitro on any car, no canisters on the streets
// furki — Z362 (Michał 22.12 00:23–01:09, docs/plan-2212.md: „nitro pod osobnym klawiszem — w niektórych autach albo po wizycie w warsztacie, na
// chwilę”; plan-mechaniki §3 M8: nitro as a row of `akcja` and `hud` — the flame from the exhaust, the kick, the bar; D662, OWN). AKCJA is the table of
// a vehicle's actions as data; this module brings its first row, nitro:
//   klawisz — the control's field that fires it (sprint: Shift; in a car it did nothing — on foot it is still the sprint; the second player of a split
//     screen: his sprint key), ladunki — the charges a car that has it starts with, max — at most, czas — one charge's burn (s), moc — the engine's thrust
//     × moc while it burns (the top speed rises with it: model.js a / k), poslizg — under that speed (b/c) the driven wheels spin as it kicks in
//     (the heading wobbles, smoke from under them), fx / hud — what the view draws (view_pojazdy.js: a blue-orange flame out of the exhaust, a bar
//     NITRO with its charges).
// Which cars have it: a row's field `nitro` (the charges: the sports car A — model.js VT.A — and the motorbike), and one ordinary car in NITRO.share
// by a hash of its uid (a tuned one; never a draw); any car picks it up from a canister by the kerb (NITRO.cans of them on a town board — two by
// the start — driven over: + ladunki, up to max; back after NITRO.back steps out of everyone's sight). A person's car only (model.js burnStep: the
// host's step and the guest's prediction); traffic, the police and the bots never fire it. The P4 workshop (v261) is a row of ULEPSZENIE later.
const AKCJA = { nitro: { klawisz: 'sprint', ladunki: 3, max: 6, czas: 2.5, moc: 1.65, poslizg: 0.14, fx: 'plomien_wydech', hud: 'pasek' } };
const NITRO = { on: !!MAPCAP.city && CITYSW('nitro', typeof FURKI_NITRO !== 'undefined' ? FURKI_NITRO : true), share: 0.12, cans: 12, start: 2, take: 0.55, back: 4000, tuned: ['B', 'D'] };
Object.assign(RND, { NITRO: 106 });   // (rnd.js: which car is tuned, where the canisters stand)
VT.A.nitro = AKCJA.nitro.ladunki;   // (the sports car has it from the factory)
function nitroHas(V) {   // the charges a car starts with: its row's, a tuned ordinary car's, else none
  if (!V || !V.t || V.t.boat) return 0; if (V.t.nitro) return V.t.nitro;
  return NITRO.tuned.includes(V.id) && V.uid != null && u01(h32(RND.NITRO, V.uid | 0)) < NITRO.share ? AKCJA.nitro.ladunki : 0; }
function nitroOf(V) { return V.nitro || (V.nitro = { n: nitroHas(V), t: 0, t0: 0, held: false }); }
const nitroWire = (V) => { if (!NITRO.on || !V || V.t.boat) return 0; const N = V.nitro || { n: nitroHas(V), t: 0, held: false };   // town.mjs own[20]: the host's
  return N.n || N.t > 0 || N.held ? [N.n, N.t, N.held ? 1 : 0] : 0; };   // charges, the burn's steps left, the press spent (0: none of them)
const nitroUnwire = (a) => (Array.isArray(a) ? { n: a[0] | 0, t: a[1] | 0, t0: a[1] | 0, held: !!a[2] } : { n: 0, t: 0, t0: 0, held: false });   // predict.mjs rebase
// zpoj fix (the review of 24.12, D662): a charge fires and burns only with the gas forward and no brake — the automatic's forward gear with its pedal
// down (c.throttle after jazdaCtl), no handbrake (c.brake), no brake pedal (c.bp: also its hold at a standstill), not in R; Shift without the gas
// spends nothing (it fires once the gas goes down with Shift still held), the brake or a lifted foot ends a burning one at once (its rest is lost).
// held — this press is spent: set on firing, cleared when Shift is let go; on the first step a person drives the car (W.cycle not the next of the
// last driven step: he has just got in, by any door, a scene, a mode) it is taken from the key — Shift held while running up to the car never fires
// on sitting down. The guest's prediction gets all three (n, t, held) from the host's frame (town.mjs own[20], nitroWire / nitroUnwire).
const nitroGas = (c) => !!c && !!c.throttle && c.fwd !== 0 && !c.brake && !c.back && !(c.bp > 0) && !(c.gear < 0);   // (fwd: automat.js — ↑ held, not
// the pedal easing up after it)
function nitroStep(V, c, s0, W) {   // model.js burnStep, a person's car after the model's step: Shift fires a charge; while it burns — the kick, the spin
  if (!NITRO.on || !c) return; const A = AKCJA.nitro, N = nitroOf(V), hold = !!c[A.klawisz], go = nitroGas(c);
  if (W) { if (N.drv !== W.cycle - 1) N.held = hold; N.drv = W.cycle; }   // (just got in: the key as it is now)
  if (!hold) N.held = false;
  if (hold && !N.held && go && N.t <= 0 && N.n > 0 && V.state !== 'wreck') { N.n--; N.held = true; N.t = N.t0 = Math.round(A.czas * CPS);
    const Q = W && W.players.find((q) => q.car === V && !q.foot); if (Q) event(W, 'door', `NITRO! (zostało ${N.n})`, Q.id); }
  if (N.t > 0 && !go) N.t = 0;   // (the brake, R or the foot off the gas: the burn ends)
  if (N.t <= 0) return; N.t--; if (V.state === 'wreck') { N.t = 0; return; }
  const st = V.st, p = PARAMS[V.t.p] || PARAMS.B, back = Math.abs(wrap(st.heading - st.phi)) > 90; if (back) return;
  st.v += p.a * (A.moc - 1) * engineOf(V);   // (the thrust × moc: a damaged engine gives less of it too)
  if (s0.v < A.poslizg) { const k = 1 - s0.v / A.poslizg, rwd = V.t.drive === 'rwd'; st.heading += Math.sin(N.t * 1.3) * 1.6 * k * (rwd ? 1 : 0.4);
    if (W && W.cycle % 2 === 0) { const a = st.heading * D2R, bk = (rwd ? -1 : 1) * 0.38 * V.t.L;   // (smoke from the spinning wheels, as a burnout's)
      for (const sd of [-1, 1]) W.smoke.push({ x: st.x + Math.sin(a) * bk + sd * 0.2 * Math.cos(a), y: st.y + Math.cos(a) * bk - sd * 0.2 * Math.sin(a), t: 0, fire: false,
        big: false, s: (W.cycle % 5) / 5 }); } } }
// ---- the canisters: placed on a town board's first step (two near the first player's start, the rest at the kerbs of buildings picked by a hash)
function nitroFree(W, x, y) { return !wetRaw(x, y) && !inWater(x, y) && !fixedNear(x - 0.3, y - 0.3, x + 0.3, y + 0.3).some((F) => x > F.x0 - 0.2 && x < F.x1 + 0.2
  && y > F.y0 - 0.2 && y < F.y1 + 0.2) && !(W.nitroCans || []).some((q) => Math.hypot(q.x - x, q.y - y) < 3); }
function nitroPlace(W) {
  W.nitroCans = []; const P = W.players[0], S = P && posOf(W, P); if (!S) return;
  for (const d of [3.2, 4.4, 5.6, 7]) for (let k = 0; k < 16 && W.nitroCans.length < NITRO.start; k++) { const a = (k * 22.5 + 11) * D2R, x = S.x + Math.sin(a) * d, y = S.y + Math.cos(a) * d;
    if (nitroFree(W, x, y)) W.nitroCans.push({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, st: 'ok', t: 0 }); }
  const B = FIXED.filter((F) => F.kind === 'building' && F.front); for (let k = 0; k < 6 * NITRO.cans && W.nitroCans.length < NITRO.cans && B.length; k++) {
    const F = B[Math.floor(u01(h32(RND.NITRO, W.seed | 0, k, 7)) * B.length)], s = typeof jobSpot === 'function' ? jobSpot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2) : null;
    if (s && Number.isFinite(s.x) && nitroFree(W, s.x, s.y)) W.nitroCans.push({ x: s.x, y: s.y, st: 'ok', t: 0 }); } }
function nitroCans(W) {   // pojazdy.js stepPojazdy (a town board): placed once; a player's car over one takes it; a taken one back out of everyone's sight
  if (!NITRO.on) return; if (!W.nitroCans) nitroPlace(W); const A = AKCJA.nitro;
  for (const q of W.nitroCans) { if (q.st !== 'ok') { if (W.cycle - q.t > NITRO.back && NEAR.out(W, q.x, q.y, 1)) q.st = 'ok'; continue; }
    for (const Q of W.players) { const V = Q.car; if (Q.foot || !V || V.t.boat || V.state === 'wreck' || Math.hypot(V.st.x - q.x, V.st.y - q.y) > NITRO.take + V.t.L / 2) continue;
      const N = nitroOf(V); N.n = Math.min(A.max, N.n + A.ladunki); q.st = 'gone'; q.t = W.cycle; W.sfx.push({ type: 'pickup', to: Q.id });
      event(W, 'pick', `kanister nitro: ${N.n} ${N.n === 1 ? 'ładunek' : N.n < 5 ? 'ładunki' : 'ładunków'} — Shift odpala`, Q.id); break; } } }
NETF.add({ key: 'nc', name: 'nitroCans', rows: (W, id, c) => (W.nitroCans || []).map((q, i) => [i, q.st, [i, q.x, q.y, q.st === 'ok' ? 1 : 0]]).filter((r) => c.near(r[2][1], r[2][2])),
  apply: (W, d) => { const L = W.nitroCans || (W.nitroCans = []); for (const [i, x, y, ok] of Array.isArray(d) ? d : []) { if (!Number.isSafeInteger(i) || i < 0 || i > 256) continue;
    L[i] = { x, y, st: ok ? 'ok' : 'gone', t: 0 }; } for (let i = 0; i < L.length; i++) if (!L[i]) L[i] = { x: -99, y: -99, st: 'gone', t: 0 }; } });
