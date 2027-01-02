// @furki rank=426 core
// @furki export=PEDLOOK,pedLookOff,pedLookStop,pedLookHi,pedLookIn,pedLookArc
// @furki switch=PEDLOOK url=pedlook default=on d=D1890 v=v275 — PEDLOOK=0: a town car brakes only for a walker already in its nose's band (0.4 b off its line,
// @furki switch=PEDLOOK — 0.5 b + 4 × its speed ahead; on its arc 0.6 b past its middle), so one walking into its way is seen ~0.3 b before him; a getaway car brakes for people too (v274)
// furki — v275a (D1890–D1891, OWN; the finding of v274n, D1868): „ruch hamuje przed pieszym na jezdni dopiero ~0,5 b przed nim — za późno
// przy 0,146 b/c”. The case (mech_zawody_net, miasto, without the test's clearAt): a traffic motorcycle at 0.146 b/step and the paramedics
// walking across the road to the call, 0.08 b/step sideways: the car's look (traffic.js targetSpeed) took only people already within 0.4 b
// of its line, so each came into it 0.27 b before the nose — the car needs ~0.3 b to stop — and was run over. Now, in the town:
// (1) the stopping distance, from the nose: one step to react, braking at TRAFFIC.decel, PEDLOOK.margin more (pedLookStop) — the window
//     ahead is the longer of it and the old one (pedLookHi; the old is the longer up to ~0.17 b/step, so a walker standing in the lane is
//     stopped for as before, at speed farther);
// (2) a walker outside the band (up to PEDLOOK.lat b off the line) moving into it by his last step (sim.js stepPeds p.vx, p.vy): the time he
//     is in the band and the time the nose gets to him (at its speed now) overlap, give or take PEDLOOK.slack steps — and he is within its
//     stopping distance — it stops (pedLookIn); one who will be across before the nose gets there, or comes later, is no stop;
// (3) on its arc the same: the window to its stopping distance, and a walker's place where he will be when the nose reaches the probe point
//     (pedLookArc; at most PEDLOOK.arcMax b on — arcNear's reach, skan.js).
// The brutal game stays: one who steps out closer than the car can stop is hit as before (the car brakes, the bonnet takes him); a getaway
// driver (ai.flee — zawody_poscig.js) brakes for nobody; a driver in panic (a shot or a blast heard, omijanie.js omijPanika) looks only at
// his nose as v274; police in a chase drive by physics (police.js copControl), never here. No drunk traffic driver exists (mg_czar.js's
// „pijany” is a player's car). No new scan: the same loop over the people, its sieve PEDLOOK.lat wide (skan.js).
const PEDLOOK = { on: !!MAPCAP.townTraffic && CITYSW('pedlook', typeof FURKI_PEDLOOK !== 'undefined' ? FURKI_PEDLOOK : true),
  lat: 1.2, band: 0.4, margin: 0.3, slack: 3, vMin: 0.03, vlMin: 0.004, vlMax: 0.15, arcMax: 0.85 };
const pedLookFlee = (V) => PEDLOOK.on && !!(V.ai && V.ai.flee);   // a getaway car: no braking for people at all
function pedLookOff(W, V) {   // the old look: the switch off, or a driver in panic (omijanie.js)
  return !PEDLOOK.on || (typeof omijPanika === 'function' && omijPanika(W, V)); }
function pedLookStop(V) {   // from its nose: one step at its speed, then braking by TRAFFIC.decel a step to a stop, and the margin
  const v = Math.max(0, V.st.v), d = TRAFFIC.decel, n = Math.floor(v / d); return v + n * v - d * n * (n + 1) / 2 + PEDLOOK.margin; }
function pedLookHi(W, V, hi) { return pedLookOff(W, V) ? hi : Math.max(hi, V.t.L / 2 + pedLookStop(V)); }   // the window ahead, from its middle
function pedLookIn(V, p, ahead, lat, f0, f1, stop) {   // (2) a walker outside the band, coming into it as the nose gets to him
  const vl = (p.vx || 0) * f1 - (p.vy || 0) * f0, gap = ahead - V.t.L / 2;   // (vl: his last step across its line, the sign of lat)
  if (!(gap <= stop) || lat * vl >= 0 || Math.abs(vl) < PEDLOOK.vlMin) return false;   // (standing, walking along, or away: not in its way)
  const a = Math.min(Math.abs(vl), PEDLOOK.vlMax), L0 = Math.abs(lat), tIn = (L0 - PEDLOOK.band) / a, tOut = (L0 + PEDLOOK.band) / a;
  const tn = gap / Math.max(V.st.v, PEDLOOK.vMin); return tIn <= tn + PEDLOOK.slack && tOut >= tn - PEDLOOK.slack; }
function pedLookArc(V, p, px, py, sd) {   // (3) on its arc: the walker where he will be when the nose reaches the probe point sd b on
  const tn = Math.max(0, sd - V.t.L / 2) / Math.max(V.st.v, PEDLOOK.vMin); let dx = (p.vx || 0) * tn, dy = (p.vy || 0) * tn;
  const m = Math.hypot(dx, dy); if (m > PEDLOOK.arcMax) { dx *= PEDLOOK.arcMax / m; dy *= PEDLOOK.arcMax / m; }
  return Math.hypot(p.x + dx - px, p.y + dy - py) < V.t.W / 2 + 0.1; }
