// @furki rank=1033 core
// @furki export=PRZEJ,PRZEJSCIE,ppList,ppLevel,ppAt,ppStep,ppCross,ppPedStep,stepPrzejscie,ppFrame,ppApply
// @furki switch=PRZEJ url=przejscie default=on z=Z394 d=D763,D764 v=v266 — PRZEJ=0: no pedestrian underpass — the walkers cross the avenue on its
// @furki switch=PRZEJ — zebra as in v265, nothing drawn
// @furki phase=stepPrzejscie | F2 przed ruchem aut | miasto | Z394 (zspawn, D763–D764): przejście podziemne — wejście gracza, woda w ulewie, piesi
// furki — Z394 (Michał 25.12 18:32 „Dorobić :)” on Z378 „zalane przejścia podziemne po ulewie”; zspawn, D763–D764, OWN): a pedestrian underpass
// under a busy street — stairs down on both pavements, a lit walkway under the carriageway. As DATA:
//   PRZEJSCIE[id] — plansza, ulica (the street it goes under, by name), przy (a point by one of its junction's zebras), nazwa. ppList builds it
//                 from the board: the zebra over that street nearest `przy` (world.js CITYCROSS — the walkers' own crossings), its two pavement
//                 corners; each side's stairs run along the pavement away from the junction, set in from the kerb as far as nothing stands
//                 there (PRZEJ.inset), PRZEJ.top–PRZEJ.bot b from the corner, down to PRZEJ.z; the walkway joins the two stairs' feet under
//                 the street. Nothing random, the same on every page and guest.
//   The walkers (D763): one who picks that zebra at its corner (sim.js stepPed — the town's walk graph) takes the underpass instead
//                 (PRZEJ.share of them, by his own hash — never the world's dice): down, along, up to the other corner, then on round his new
//                 block; down there no car touches him (collide.js vehicleVsPeds, sim.js stepPeds), no shot from the street reaches him (pedZ).
//   You (D763): walk into the stairs' top down the stairs and you are in it (f.pp) — the arrows walk you along it as on stairs (turn round to go
//                 back), out at either top. Under the street no car, blast, shot nor police eye of the street reaches you (footZ PRZEJ.z).
//   The flood (D764, Z378): in a downpour (pogoda.js pogNow 'ulewa') the water rises (PRZEJ.fill a step at full strength), after it drains
//                 (PRZEJ.drain); past PRZEJ.closed the walkers go over the zebra instead, you wade — slower the deeper (PRZEJ.wade). The guests
//                 are told its water (NETF pp); the walkers and you go in the frames as ever.
const PRZEJ = { on: CITYSW('przejscie', typeof FURKI_PRZEJ !== 'undefined' ? FURKI_PRZEJ : true), top: 1.1, bot: 2.6, inset: [0.95, 0.8, 0.65, 0.55, 0.45], hw: 0.28,
  z: -1, reach: 0.35, share: 0.7, fill: 0.0012, drain: 0.0005, max: 0.85, closed: 0.25, wade: 0.6, clear: 0.12 };
Object.assign(RND, { PRZEJ: 94 });   // (rnd.js: each purpose its own stream — a walker's choice)
const PRZEJSCIE = {
  pod_aleja_nadmorska: { plansza: 'zatoka', ulica: 'aleja Nadmorska', przy: [210, 139.2], nazwa: 'przejście podziemne pod aleją Nadmorską (Nadmorze)' } };
// (miasto: its avenues' pavements are 0.6 b and the buildings stand at their edge — no room for stairs without cutting a building; none there, D764)
let PPC = null;   // this board's underpasses, built once: [{ id, row, A, B, path: [{x, y, z}], len, sA, sB, ends, box }]
const ppFreeAt = (x, y, m) => !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m) && !inWater(x, y);
function ppOnRun(row, x, y, hz) { if (typeof CITYRUNS === 'undefined') return false;   // a zebra straight over the named street (hz: the zebra runs east–west)
  return CITYRUNS.some((q) => q.o.name === row.ulica && !q.o.fly && q.hz !== hz && (q.hz ? Math.abs(y - q.c) < q.w / 2 && x > q.a && x < q.b : Math.abs(x - q.c) < q.w / 2 && y > q.a && y < q.b)); }
function ppBuild(id, row) {   // the underpass of one row → its geometry, or null (no zebra over that street near it, no room for the stairs)
  if (!row.ulica || !row.przy || !CITYCROSS) return null; const C = [];
  for (const [l, byCi] of CITYCROSS) { const R = ringOf(l); (byCi || []).forEach((opts, ci) => { for (const o of opts || []) { const a = R[ci], mx = (a[0] + o.tx) / 2, my = (a[1] + o.ty) / 2;
    if (!ppOnRun(row, mx, my, Math.abs(o.tx - a[0]) > Math.abs(o.ty - a[1]))) continue;
    C.push({ d: Math.hypot(mx - row.przy[0], my - row.przy[1]) + Math.hypot(a[0] - row.przy[0], a[1] - row.przy[1]) * 0.01, l, ci, o, a }); } }); }
  C.sort((p, q) => p.d - q.d); for (const c of C.slice(0, 8)) { const U = ppFit(id, row, c); if (U) return U; }   // (the nearest zebra whose both pavements have room)
  return null; }
function ppFit(id, row, best) {
  const { l, ci, o, a } = best, A0 = a, B0 = [o.tx, o.ty], L = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), ax = (B0[0] - A0[0]) / L, ay = (B0[1] - A0[1]) / L;
  for (const s of [1, -1]) { const ux = -ay * s, uy = ax * s;   // (along the pavement, away from the junction: the side whose ring goes on in the same lot)
    if (lotAtXY(A0[0] + ux * PRZEJ.bot, A0[1] + uy * PRZEJ.bot) !== l) continue;
    const side = (C, inw) => { for (const ins of PRZEJ.inset) { const T = [C[0] + ux * PRZEJ.top + inw[0] * ins, C[1] + uy * PRZEJ.top + inw[1] * ins];
      const Bt = [C[0] + ux * PRZEJ.bot + inw[0] * ins, C[1] + uy * PRZEJ.bot + inw[1] * ins]; let ok = true;
      for (let k = 0; k <= 6 && ok; k++) { const x = T[0] + (Bt[0] - T[0]) * k / 6, y = T[1] + (Bt[1] - T[1]) * k / 6;
        for (const w of [-PRZEJ.hw, 0, PRZEJ.hw]) if (!ppFreeAt(x + ax * w, y + ay * w, PRZEJ.clear)) ok = false; }
      if (ok) return [T, Bt, ins]; } return null; };   // (each side as far in from its kerb as nothing stands in the stairs' way)
    const SA = side(A0, [-ax, -ay]), SB = side(B0, [ax, ay]); if (!SA || !SB) continue; const [TA, BA] = SA, [TB, BB] = SB;
    const path = [{ x: A0[0], y: A0[1], z: 0 }, { x: TA[0], y: TA[1], z: 0 }, { x: BA[0], y: BA[1], z: PRZEJ.z }, { x: BB[0], y: BB[1], z: PRZEJ.z },
      { x: TB[0], y: TB[1], z: 0 }, { x: B0[0], y: B0[1], z: 0 }], cum = [0];
    for (let k = 1; k < path.length; k++) cum.push(cum[k - 1] + Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y));
    const xs = path.map((q) => q.x), ys = path.map((q) => q.y), m = PRZEJ.hw + 0.1;
    return { id, row, l, ci, o, A: A0, B: B0, path, cum, len: cum[cum.length - 1], sA: cum[1], sB: cum[4], u: [ux, uy], acr: [ax, ay], ins: [SA[2], SB[2]],
      box: { x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, y0: Math.min(...ys) - m, y1: Math.max(...ys) + m } }; }
  return null; }
function ppList() {   // this board's underpasses (PRZEJSCIE rows of this board that fit)
  const id = MAPNOW ? MAPNOW.id : 'osiedle'; if (PPC && PPC.id === id) return PPC.list; const list = [];
  if (PRZEJ.on && MAPCAP.city) for (const [k, row] of Object.entries(PRZEJSCIE)) if (row.plansza === id) { const U = ppBuild(k, row); if (U) list.push(U); }
  PPC = { id, list }; return list; }
function ppAt(U, s) {   // the point s along an underpass's path: x, y, z, the way along (ux, uy)
  const c = U.cum, P = U.path; let k = 1; while (k < P.length - 1 && s > c[k]) k++; const a = P[k - 1], b = P[k], d = c[k] - c[k - 1] || 1, q = Math.max(0, Math.min(1, (s - c[k - 1]) / d));
  return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, z: a.z + (b.z - a.z) * q, ux: (b.x - a.x) / d, uy: (b.y - a.y) / d }; }
const ppLevel = (W, id) => (W && W.pp && W.pp.lv[id]) || 0;   // an underpass's water (0–1 of its depth)
const ppWade = (W, U, z) => (z < -0.3 ? 1 - PRZEJ.wade * Math.min(1, ppLevel(W, U.id) / PRZEJ.max) : 1);   // how fast one walks there (1 dry)
function ppStep(W, f, c) {   // sim.js walkStep: you in the underpass — the arrows walk its stairs and walkway (as roofs.js stepStairs), out at either top
  const S = f.pp, U = ppList()[S.i]; if (!U) { f.pp = null; f.z = 0; return; } const p = ppAt(U, S.s), hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R);
  if (!c.throttle && (hx * p.ux + hy * p.uy) * S.dir < -0.3) S.dir = -S.dir;   // standing, you turned round
  const k = ppWade(W, U, p.z), v = (c.throttle ? S.dir * WALK * 0.85 : c.back ? -S.dir * WALK_BACK : 0) * k; S.s += v; f.walking = v !== 0;
  if (S.s <= U.sA || S.s >= U.sB) { const top = S.s <= U.sA, q = ppAt(U, top ? U.sA : U.sB), o = ppAt(U, top ? U.sA - 0.15 : U.sB + 0.15);
    f.pp = null; f.z = 0; f.x = o.x; f.y = o.y; f.heading = Math.atan2(q.x - o.x, q.y - o.y) / D2R + 180; return; }
  const q = ppAt(U, S.s); f.x = q.x; f.y = q.y; f.z = q.z; if (c.throttle) f.heading = Math.atan2(q.ux * S.dir, q.uy * S.dir) / D2R; }
function ppEnter(W, P) {   // walking into an underpass's stairs from their top (within reach of it, going down them) — you are in it
  const f = P.foot; if (!f || f.pp || !f.walking || f.roof || f.stair || f.swim || f.sewer || f.ride || f.hop || f.fall || f.climb || P.dead || P.entering) return;
  const hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R);
  ppList().forEach((U, i) => { if (f.pp) return; for (const [s, dir] of [[U.sA, 1], [U.sB, -1]]) { const q = ppAt(U, s + dir * 0.01), t = ppAt(U, s);
    if (Math.hypot(f.x - t.x, f.y - t.y) > PRZEJ.reach || (hx * q.ux + hy * q.uy) * dir < 0.5) continue;
    f.pp = { i, s: s + dir * 0.02, dir }; f.z = 0; W.sfx.push({ type: 'carry' }); event(W, 'door', `schodzisz do przejścia podziemnego — ${U.row.nazwa}`, P.id); return; } }); }
function ppCross(W, p, o) {   // sim.js stepPed: a walker at his corner picked zebra o — the underpass instead (true), or the street as ever (false)
  if (!PRZEJ.on || p.pp) return false; const L = ppList(); if (!L.length) return false;
  for (let i = 0; i < L.length; i++) { const U = L[i], ab = U.l === p.lot && U.ci === p.ci && o.l === U.o.l && o.ci === U.o.ci;
    const ba = !ab && U.o.l === p.lot && U.o.ci === p.ci && o.l === U.l && o.ci === U.ci; if (!ab && !ba) continue;
    if (ppLevel(W, U.id) >= PRZEJ.closed || u01(h32(RND.PRZEJ, W.cycle || 0, Math.round(p.x * 100), Math.round(p.y * 100))) >= PRZEJ.share) return false;
    p.pp = { i, s: ab ? 0 : U.len, dir: ab ? 1 : -1, l: o.l, ci: o.ci }; p.back = null; request(W, p, 'cross'); p.cross = [o.l, o.ci]; const q = ppAt(U, p.pp.s + p.pp.dir * 0.5);
    p.tx = q.x; p.ty = q.y; return true; }
  return false; }
function ppPedStep(W, p) {   // sim.js stepPed: a walker in the underpass — along it at his pace (a wade in its water), out onto his new block → true while in it
  if (!p.pp) return false; const U = ppList()[p.pp.i]; if (!U || p.mode !== 'cross') { ppOut(p); return false; } const S = p.pp, a = ppAt(U, S.s);
  S.s += S.dir * p.spd * ppWade(W, U, a.z); const q = ppAt(U, S.s); p.x = q.x; p.y = q.y; S.z = q.z; p.h = Math.atan2(q.ux * S.dir, q.uy * S.dir) / D2R;
  const n = ppAt(U, S.s + S.dir * 0.5); p.tx = n.x; p.ty = n.y;   // (sim.js stepPeds: his target ahead — the stuck counter sees him going on)
  if (S.dir > 0 ? S.s < U.len : S.s > 0) return true;
  p.pp = null; p.lot = S.l; p.ci = (S.ci + p.dir + 4) % 4; const rg = ringOf(p.lot); p.tx = rg[p.ci][0]; p.ty = rg[p.ci][1]; request(W, p, 'walk'); p.cross = null; return true; }
function ppOut(p) { const S = p.pp, U = ppList()[S.i]; p.pp = null; if (!U) return; const q = ppAt(U, S.s < U.len / 2 ? U.sA - 0.1 : U.sB + 0.1); p.x = q.x; p.y = q.y; }
// (a walker taken out of it by something else — a blast's panic, a fight: back up at the nearer top)
function stepPrzejscie(W) {   // sim.js tick, before the cars move: the water in a downpour, you stepping in, walkers no longer crossing it
  const L = ppList(); if (!L.length) return; const N = typeof pogNow === 'function' && POG.on ? pogNow(W) : null, P0 = W.pp;
  const rain = N && N.id === 'ulewa' ? N.s : 0; if (rain > 0 || P0) { const P = W.pp || (W.pp = { lv: {} });
    for (let j$0 = 0, A$0 = L; j$0 < A$0.length; j$0++) { const U = A$0[j$0]; const was = P.lv[U.id] || 0, l = Math.max(0, Math.min(PRZEJ.max, was + (rain > 0 ? PRZEJ.fill * rain : -PRZEJ.drain)));
      if (l > 0) P.lv[U.id] = Math.round(l * 1e4) / 1e4; else delete P.lv[U.id];
      if (was < PRZEJ.closed && l >= PRZEJ.closed) event(W, 'door', `ulewa: ${U.row.nazwa} zalane — piesi idą górą, przez pasy`);
      if (was >= 0.05 && l < 0.05) event(W, 'door', `woda zeszła: ${U.row.nazwa} znowu suche`); }
    let any = false; for (const k in P.lv) { any = true; break; } if (!any) W.pp = null; }
  for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0]; ppEnter(W, P); }
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (p.pp && p.mode !== 'cross') { if (p.mode === 'dead' || p.mode === 'gone') p.pp = null; else ppOut(p); } } }   // (the dead stay where they fell)
function ppFrame(W) { const L = ppList().map((U) => Math.round(ppLevel(W, U.id) * 100)); return L.some((q) => q > 0) ? L : null; }   // NETF pp: the water in hundredths
function ppApply(W, d) { const L = Array.isArray(d) ? d : []; W.pp = { lv: {} }; ppList().forEach((U, i) => { if (L[i] > 0) W.pp.lv[U.id] = L[i] / 100; }); }
if (typeof NETF === 'object') NETF.add({ key: 'pp', at: 'shared', on: () => PRZEJ.on && ppList().length > 0, of: (W) => ppFrame(W), send: (o) => o || [], apply: (W, d) => ppApply(W, d) });
