// @furki rank=1373 core
// @furki export=PASY,pasyOf,pasyGreen,pasyWait,pasyList,pasyCzerwStart,pasyCzerw
// @furki switch=PASY url=pasy default=on z=Z502 d=D2502,D2503 v=v281 — PASY=0: no zebras painted at the town's junctions with lights, walkers cross there whenever no
// @furki switch=PASY — car comes (as v280), and no town car ever runs a red light (pasy.js)
// @furki phase=pasyWait | F5 piesi | miasto | Z502 (D2502): pieszy przy przejściu ze światłami czeka na swoje zielone (tryb 'pasy'), potem przechodzi zebrą (W.peds)
// @furki phase=pasyCzerwStart | F3 ruch pojazdów | miasto | Z502 (D2503): rzadko auto ruchu jedzie na czerwonym — pudło wolne, pieszych na pasach nie widzi (V.ai.czerw)
// furki — Z502 (Michał 31.12 01:49: „Na ulicach powinny być przejścia dla pieszych, które NPC przekraczają na ich zielonym — i tak jak samochody mają
// prawo się stuknąć, tak pojazd NPC ma prawo przypadkiem przejechać na czerwonym świetle i kropnąć innego NPC.”; v281f, D2502–D2503, OWN). What was
// there: the town's walkers cross a street at a corner of their block straight to the corner across (world.js CITYCROSS) when no moving car
// comes (sim.js kerbLook, Z124) — no zebra painted (the estate has its ZEBRAS, the avenues' medians theirs: view_median.js), no light minded;
// town cars never ran a red (the archetypes' amber only, drvmind.js). Now, at a junction with lights:
// (1) a ZEBRA over each of its arms where the walkers cross (pasyList — the crossings of CITYCROSS whose street meets a lit junction within
//     PASY.jr b; drawn by view_pasy.js in the ground's paint, as the estate's: white bars across the band);
// (2) a walker at its corner whose light is not green (his green: the cars going his way have it — lightPhase) mostly (PASY.wait) WAITS at the kerb
//     facing the street (mode 'pasy') and goes when it turns green and no car comes (kerbLook as before); after PASY.max steps he walks on;
// (3) now and then (PASY.every steps on average near a player, a hash — never a draw) a town car coming to its red goes through it — only straight
//     on and with the box free (lockOK; the cross traffic then waits for its lock) — flat out, blind to the walkers on the zebras (targetSpeed's
//     window for people, traffic.js) — whoever is on them is run over (collide.js, the usual kill).
// The town only (MAPCAP.townTraffic); the estate and the village's unlit corners as before.
const PASY = { on: MAPCAP.townTraffic && CITYSW('pasy', typeof FURKI_PASY !== 'undefined' ? FURKI_PASY : true), jr: 5.2, wait: 0.85, max: 360, late: 14,
  every: 3800, seen: 18, czerw: 80, due: 1500, k: 1.12, box: ROAD / 2 + 0.3 };   // (box: v282 D2854 — the junction's box a moving car still clears)
Object.assign(RND, { PASY: 283 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const PASYC = new WeakMap();   // a crossing (CITYCROSS's option object) → { J, ax } or false
function pasyOf(x, y, o) {   // the lit junction a crossing from (x, y) to o's corner meets and the axis of the cars going the walker's way — or null
  if (!PASY.on || !MAPCAP.city || !o) return null; const c = PASYC.get(o); if (c !== undefined) return c || null;
  let r = false; const hz = Math.abs(o.ty - y) < 0.05, mx = (x + o.tx) / 2, my = (y + o.ty) / 2;   // hz: he walks along x — over a street running north–south
  if (!(MEDIANS && medAcross(x, y, o.tx, o.ty))) { const line = CITYNET.lines.get(hz ? 'v' + nearest(VROADS, mx) : 'h' + nearest(HROADS, my)) || []; let best = null;
    for (const N of line) { const d = hz ? Math.abs(N.y - y) : Math.abs(N.x - x); if (d <= PASY.jr && (!best || d < best.d)) best = { d, N }; }
    const J = best && best.N; if (J && !J.dead && !J.nolight && !J.bend) r = { J, ax: hz ? 'ew' : 'ns' }; }
  PASYC.set(o, r); return r || null; }
function pasyGreen(W, q) {   // the walker's green at q (pasyOf): the cars going his way have green, and not its last PASY.late steps
  const ph = lightPhase(W, q.J.i, q.J.j), m = q.ax === 'ns' ? ph.ns : ph.ew, t = q.ax === 'ns' ? ph.nsT : ph.ewT; return m === 'g' && t < TRAFFIC.light.green - PASY.late; }
function pasyWait(W, p, o) {   // sim.js stepPed, a walker at a corner about to cross to o: red for him → he waits at the kerb (true), else as before (false)
  if (!BRON.on) return false; const q = pasyOf(p.x, p.y, o); p.pasyZ = q && pasyGreen(W, q) ? 1 : 0; if (!q || p.pasyZ) return false;   // (pasyZ: over it on his green — peds_pace.js)
  if (u01(h32(RND.PASY, W.seed | 0, p.pid | 0, W.cycle)) >= PASY.wait) return false;   // (a few go when nothing comes, as before)
  request(W, p, 'pasy'); p.pasy = { o, q, t: 0 }; p.walking = false; return true; }
PEDMODE.pasy = (W, p) => {   // sim.js stepSpecial (M2's table): standing at the kerb facing the zebra until his green, then over it (mode 'cross', as sim.js)
  const s = p.pasy; if (!s) { modeEnd(W, p, 'walk'); return true; } const o = s.o; p.walking = false; p.h = Math.atan2(o.tx - p.x, o.ty - p.y) / D2R;
  if (++s.t > PASY.max || !PASY.on) { p.pasy = null; modeEnd(W, p, 'walk'); const rg = ringOf(p.lot); p.ci = (p.ci + p.dir + 4) % 4; p.tx = rg[p.ci][0]; p.ty = rg[p.ci][1]; return true; }
  if (pasyGreen(W, s.q) && !kerbLook(W, p.x, p.y, o.tx, o.ty) && !pasyBox(W, s.q.J) && !pasyOgon(W, p.x, p.y, o)) {   // (D2854: and the box clear; D3104: no tail on it)
    p.back = [p.lot, p.ci, p.x, p.y]; modeEnd(W, p, 'cross'); p.tx = o.tx; p.ty = o.ty; p.cross = [o.l, o.ci]; p.pasy = null; p.pasyZ = 1; }
  return true; };
function pasyBox(W, J) {   // v282 (D2854, city_peds): at his green a car of the cross street still clears the box beside the zebra — he waits
  return W.veh.some((V) => V.state !== 'wreck' && Math.abs(V.st.v) >= LOOK.v && Math.abs(V.st.x - J.x) < PASY.box && Math.abs(V.st.y - J.y) < PASY.box); }
// v283fixB (D3104, OWN; city_peds „3 of 107 crossings started with a car coming”, two of them his): at his green a car of the street beside turned
// right out of the box over his zebra (a bus, L 2.6) — its middle past the zebra and going away (kerbLook: 1.50 b of the crossing's middle,
// the limit LOOK.on 1.5), its tail still on the zebra — and he stepped off behind it into its rear. Now the car's body counts: a moving car
// whose length (its middle ± L/2 along its heading) passes within LOOK.on b of the crossing's middle — he waits the few steps it takes to clear.
function pasyOgon(W, x, y, o) { const mx = (x + o.tx) / 2, my = (y + o.ty) / 2;
  return W.veh.some((V) => { if (V.state === 'wreck' || Math.abs(V.st.v) < LOOK.v || apartAt(V, mx, my, 0)) return false;
    const a = V.st.heading * D2R, ux = Math.sin(a), uy = Math.cos(a);
    const h = V.t.L / 2, t = Math.max(-h, Math.min(h, (mx - V.st.x) * ux + (my - V.st.y) * uy)); return Math.hypot(V.st.x + ux * t - mx, V.st.y + uy * t - my) < LOOK.on; }); }
Object.assign(MODECLASS, { pasy: 0 }); if (typeof SCARED === 'object') SCARED.add('pasy');   // (the background: a blast breaks in, modes.js)
let PASYL = null;
function pasyList() {   // the zebras to paint (view_pasy.js): { x0, x1, y0, y1, across } — one per lit crossing (both ways the same band)
  if (PASYL) return PASYL; PASYL = []; if (!PASY.on || !MAPCAP.city || !CITYCROSS) return PASYL; const seen = new Set();
  for (const [l, byCi] of CITYCROSS) { const R = ringOf(l); (byCi || []).forEach((opts, ci) => { for (const o of opts || []) { const [x, y] = R[ci], q = pasyOf(x, y, o); if (!q) continue;
    const hz = q.ax === 'ew', k = hz ? `x${Math.round((x + o.tx) * 5)},${Math.round(y * 20)}` : `y${Math.round(x * 20)},${Math.round((y + o.ty) * 5)}`; if (seen.has(k)) continue; seen.add(k);
    PASYL.push(hz ? { x0: Math.min(x, o.tx) + 0.3, x1: Math.max(x, o.tx) - 0.3, y0: y - 0.28, y1: y + 0.28, across: 'x' }
      : { x0: x - 0.28, x1: x + 0.28, y0: Math.min(y, o.ty) + 0.3, y1: Math.max(y, o.ty) - 0.3, across: 'y' }); } }); }
  return PASYL; }
function pasyCzerwStart(W, V, J) {   // traffic.js targetSpeed, a car before its red with the box free: does it go through? (true: ai.czerw set)
  const ai = V.ai; if (ai.czerw) return true; if (!BRON.on || !kierZwykly(V) || (ai.turn && ai.turn !== ai.d) || J.dead || J.nolight || ai.drv.arch === 'retiree' || ai.drv.ch === 'dziadzius') return false;
  const c = W.cycle, S = W.czer || (W.czer = { next: c + Math.round(PASY.every * (0.5 + u01(h32(RND.PASY, W.seed | 0, 1, 0))))});
  if (c < S.next || NEAR.of(W, V.st.x, V.st.y).d > PASY.seen) { if (c - S.next > PASY.due) S.next = c + Math.round(PASY.every * 0.25); return false; }
  S.next = c + Math.round(PASY.every * (0.5 + u01(h32(RND.PASY, W.seed | 0, 2, c)))); ai.czerw = { k: J.i + ',' + J.j, c };
  eventNear(W, 'door', `${V.t.name.split(' ')[0] === 'C' ? 'maluch' : 'auto'} leci na czerwonym — piesi na pasach, uwaga!`, V.st.x, V.st.y, PASY.seen); return true; }
function pasyCzerw(W, V, target, J) {   // railStep, after targetSpeed: through the red flat out (a car ahead still stops him), until past the box
  const ai = V.ai; if (W.cycle - ai.czerw.c > PASY.czerw || ai.arc) { ai.czerw = null; return target; }
  if (J && J.bend) return target;   // v283 (D3087): a curve ahead (curves.js bendIn) — slowing for it as anyone; flat out he came into it 0.167 > 0.137 (z225)
  return target > 0 ? Math.max(target, (ai.cruise || 0.15) * PASY.k) : target; }
