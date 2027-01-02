// @furki rank=1196 core
// @furki export=CHARAKTER,charOf,charApply,charStep,charFree
// @furki switch=CHARAKTER url=charakter default=on z=Z509 d=D2500 v=v281 — CHARAKTER=0: every town driver as v280 (drvmind.js's five archetypes only — no reckless
// @furki switch=CHARAKTER — overtaker, no grandpa crawling along; charakter.js)
// @furki phase=charStep | F3 ruch pojazdów | miasto | Z509 (D2500): wariat wyprzedza wolniejszego (też na trzeciego), dziadziuś jedzie bardzo wolno (V.ai.drv.ch)
// furki — Z509 (Michał 31.12 01:49: „Samochody w mieście zamiast jeździć grzecznie jak owieczki powinny być też czasem złośliwe i wyprzedzać na trzeciego
// albo w ogóle wyprzedzać, a inne pojazdy jeździć nieprzeciętnie wolno, ale rzadko — jakiś dziadziuś”; v281f, D2500, OWN). drvmind.js gives every town
// driver one of five archetypes (the commuter, the taxi, the delivery man, the retiree, Seba) — all of them stay in their lane behind whoever is in
// front (S2: no overtaking). A CHARACTER is a rare row on top of the archetype, a hash of the world's seed and the car's uid (no draw), weighted by
// the archetype and the hour (CHARAKTER.rows):
//   wariat    — faster (v × cruise), a short headway, through on amber; behind a slower car mid-block (its IDM leader, idm.js) he pulls out over
//               the centre line (the passing slide PASSBY already has: ai.shiftT → 0.85 b towards the axis, traffic.js), past it, and back in —
//               whoever comes the other way (a car passing him with 0.65 b between their middles: three abreast, „na trzeciego”);
//   dziadzius — crawls at about half the town's speed, a long headway, never on amber; the queue behind him follows by IDM (or the wariat goes round).
// The row sits on V.ai.drv.ch (plain JSON). The town only (MAPCAP.townTraffic); the estate as before.
const CHARAKTER = { on: MAPCAP.townTraffic && CITYSW('charakter', typeof FURKI_CHARAKTER !== 'undefined' ? FURKI_CHARAKTER : true),
  rows: {   // p: the share of drivers, × waga[archetype] (1 when not named), × noc by night (drvmind.js archNight); v, T: × the cruise and the headway
    wariat: { p: 0.012, v: 1.3, T: 0.5, amber: 1, wyprzedza: true, waga: { seba: 3, taxi: 1.5, retiree: 0 }, noc: 2 },
    dziadzius: { p: 0.012, v: 0.48, T: 1.7, amber: 0, wyprzedza: false, waga: { retiree: 5, seba: 0, taxi: 0 }, noc: 0.25 } },
  wyp: { near: 1.8, minV: 0.035, dv: 0.025, room: 15, end: 4, back: 0.35, max: 260, band: 0.55, them: 9 } };   // near: the gap to start at; room/end: b to the junction ahead's middle
Object.assign(RND, { CHAR: 285 });   // (rnd.js: each purpose its own stream — a hash, never drawn; D2783: 285 — rezyser.js REZ has 281)
function charOf(seed, uid, arch, night) {   // → the character's id or null (charApply)
  if (!CHARAKTER.on) return null; const u = u01(h32(RND.CHAR, seed | 0, uid | 0, 7)); let a = 0;
  for (const [id, r] of Object.entries(CHARAKTER.rows)) { a += r.p * (r.waga[arch] ?? 1) * (night ? r.noc : 1); if (u < a) return id; }
  return null; }
function charApply(W, o, uid) {   // a rare character on top of driverOf's driver (traffic_spawn.js; driverOf itself stays the same — ai_t2's pinned checksum)
  const ch = o ? charOf(W.seed, uid, o.arch, archNight(W.hour ?? DAYCLOCK.start)) : null; if (!ch) return o; const r = CHARAKTER.rows[ch];
  return Object.assign(o, { ch, cruise: Math.round(o.cruise * r.v * 1e4) / 1e4, Tk: Math.round(o.Tk * r.T * 1e3) / 1e3, amber: r.amber }); }
function charFree(W, V, out) {   // the overtaking band free: nobody going V's way where V will be (out b off its lane line towards the axis), from just behind to
  // a little ahead; nobody coming the other way already out over the line (never two overtakers face to face)
  const st = V.st, d = V.ai.d, [dx, dy] = DIRS[d], C = CHARAKTER.wyp, lo = laneOff(d, st.x, st.y, V.ai.lane), lc = dx ? lo[1] : lo[0];
  const line = (dx ? nearest(HDRIVE, st.y) : nearest(VROADS, st.x)) + lc, want = line - Math.sign(lc) * out;   // (the lane line, then the band's middle)
  for (const U of W.veh) { if (U === V || !U.ai || U === (V.ai.wyp && V.ai.wyp.U)) continue; const al = (U.st.x - st.x) * dx + (U.st.y - st.y) * dy;
    if (al < -1.4 || al > C.them) continue;
    if (U.ai.d === d && al < 4 && Math.abs((dx ? U.st.y : U.st.x) - want) < (U.t.W + V.t.W) / 2 + 0.05) return false;
    if (U.ai.d === BACK[d] && U.ai.wyp && al > 0) return false; }
  return true; }
function charStep(W, V, J, target) {   // railStep, after targetSpeed: the reckless one's overtaking (its slide: traffic.js ai.shiftT → 0.85 b towards the axis)
  const ai = V.ai, r = CHARAKTER.rows[ai.drv.ch]; if (!r || !r.wyprzedza || V.t.bus) return target;
  const st = V.st, [dx, dy] = DIRS[ai.d], C = CHARAKTER.wyp, jd = J && !J.dead ? (J.x - st.x) * dx + (J.y - st.y) * dy : Infinity;
  if (ai.wyp) { const w = ai.wyp, U = w.U, ok = !ai.arc && W.veh.includes(U) && U.ai && U.ai.d === ai.d && ++w.t < C.max;
    const a = ok ? (st.x - U.st.x) * dx + (st.y - U.st.y) * dy : 0, half = ok ? (U.t.L + V.t.L) / 2 : 0;   // a: V ahead of U along the lane
    if (!ok || a - half > C.back || (a < -half && jd < C.end + V.t.L)) { ai.wyp = null; return target; }   // past (or still behind with the junction near): back in
    ai.shiftT = Math.max(ai.shiftT || 0, 2); return target; }
  const L = ai.lead, U = L && L.U; if (!U || !U.ai || U.ai.d !== ai.d || U.ai.arc || ai.arc || ai.lock || !ai.idm) return target;
  if (L.s > C.near || U.st.v < C.minV || st.v < C.minV || U.st.v > (ai.cruise || 0.15) - C.dv || jd < C.room || (ai.off || 0) < -0.05) return target;
  if (!charFree(W, V, 0.85)) return target;
  ai.wyp = { U, t: 0 }; ai.shiftT = Math.max(ai.shiftT || 0, 2); if (NEAR.of(W, st.x, st.y).d < 12) W.sfx.push({ type: 'horn', x: st.x, y: st.y, npc: true });   // (a honk as he pulls out)
  return target; }
