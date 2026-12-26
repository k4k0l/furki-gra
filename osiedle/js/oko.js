// @furki rank=296 core
// @furki export=OKO,okoEye,okoSet,okoOff,okoNear,okoOut,lifeEyes,okoView,okoProj,okoPick,okoUnder,OKOZG
// @furki switch=OKO url=oko default=on z=Z356 d=D552 v=v253 — OKO=0: the free camera (F2, view_oko.js) is a view only — the town never wakes where
// @furki switch=OKO — it looks (decision 6's alternative: far from the players it stays asleep and empty)
// furki — M1 „Oko” (docs/plan-mechaniki.md §3 M1, decision 6; Z356, Michał 22.12: „Tryb podglądu »free look« lub »free view« bym mógł sprawdzać
// i inspektować miasto”; D552, OWN): the free camera's eye in the life of the town. The town lives only round the players — the pools of life.js
// wake people, cars, events in a ring round each of them (NEAR.of, NEAR.out); far from them it sleeps. With the free camera on (solo, or the
// host of a network game) its eye counts as one more: NEAR.of takes it when it is nearer than any player, NEAR.out keeps its frame (the widest
// measured one, CAM.hmax, as a player's) free of anything born or removed, and the spawners that pick a ring (world_city.js cityTrafficNeed,
// sim.js cityPeds) take its ring as a player's (lifeEyes). The eye is no player: not in W.players, nothing steps, steers or hits it; it is kept
// beside the world (a WeakMap, as near.js NEAR_EYES), never in W — with no eye every function here gives back exactly what it was given, so the
// traces without the camera are the traces. A network guest's camera is a view only (his world is the host's picture): the page never sets it.
const OKO = { on: CITYSW('oko', typeof FURKI_OKO !== 'undefined' ? FURKI_OKO : true), eyes: new WeakMap() };
function okoSet(W, x, y) {   // the page (view_oko.js) or a test: the eye at (x, y) — null with OKO off
  if (!OKO.on || !W) return null; let E = OKO.eyes.get(W);
  if (!E) OKO.eyes.set(W, (E = { id: 'oko', oko: true, foot: { x, y, heading: 0, walking: false, down: 0 }, cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 } }));
  E.foot.x = x; E.foot.y = y; return E; }
const okoOff = (W) => { if (W) OKO.eyes.delete(W); };
const okoEye = (W) => (W && OKO.eyes.get(W)) || null;
const lifeEyes = (W) => { const E = okoEye(W); return E ? W.players.concat(E) : W.players; };   // the rings' owners: the players, then the eye
function okoNear(W, r, x, y) {   // NEAR.of: the player r, or the eye when it is nearer (a tie: the player)
  const E = okoEye(W); if (!E) return r; const d = Math.hypot(E.foot.x - x, E.foot.y - y); return d < r.d ? { P: E, d } : r; }
function okoOut(W, x, y, m = 1) {   // NEAR.out: outside the eye's frame (none: true) — the 4:3 frame at the widest measured zoom, as a player's
  const E = okoEye(W); if (!E) return true; return Math.abs(x - E.foot.x) > 5.9 * CAM.hmax / 2 + m || Math.abs(y - E.foot.y) > viewTall(E) * CAM.hmax / 2 + m; }
// ---- Z367 (Michał 22.12: kliknięcie w obszar → współrzędne + zrzut ekranu + komentarz → do mnie, „jak modal F2 ze starego projektu”; D553):
// a click on the picture → the point of the world drawn there. The picture is render.js's: the camera's centre (cx, cy), sc pixels a block,
// the eye E storeys up over its foot (ex, ey) (model.js eyeFoot, persS: a point z up is drawn as the ground's point ex + (x − ex)·s(z)). A screen
// point is one ground point; for each surface drawn over the ground — a roof walked (ROOFNET: a platform, the ship's deck), the flyover's deck and
// ramps (FLY), a building's top and its walls, the rail's viaduct — the world point it stands for at that surface's height; of those inside their
// surface the highest top wins, then a wall, then the ground (water or land). okoProj back: the same point on the screen (< 1 px: mech_oko_test).
const OKOZG = { max: 8, text: 2000, under: { veh: 1.2, ped: 0.6, prop: 0.8 } };   // OWN: 8 shots in one report (as the old project's modal)
function okoView(cx, cy, h, Wd, Hd) { const E = PERSP.E, [ex, ey] = eyeFoot(cx, cy, E, h); return { cx, cy, sc: Wd / (5.9 * h), E, Wd, Hd, ex, ey }; }   // as render.js
const okoS = (V, z) => persS(V.E, z);
function okoZofS(V, s) {   // persS's inverse (s ≥ 1): the height drawn at scale s
  const E = V.E, T = VIEWF.top; if (!VIEWF.on || s <= E / (E - T)) return E - E / s; return T + (s - E / (E - T)) * (E - T) * (E - T) / E; }
function okoProj(V, x, y, z = 0) { const s = okoS(V, z), gx = V.ex + (x - V.ex) * s, gy = V.ey + (y - V.ey) * s;
  return [(gx - V.cx) * V.sc + V.Wd / 2, -(gy - V.cy) * V.sc + V.Hd / 2]; }
function okoPick(V, sx, sy) {   // → { x, y, z, warstwa, nazwa } — what is drawn on top at the screen point
  const gx = (sx - V.Wd / 2) / V.sc + V.cx, gy = -(sy - V.Hd / 2) / V.sc + V.cy, at = (z) => { const s = okoS(V, z); return [V.ex + (gx - V.ex) / s, V.ey + (gy - V.ey) / s]; };
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1; let best = null;
  const take = (z, x, y, warstwa, nazwa, wall) => { if (!best || (!wall && best.wall) || (!!wall === !!best.wall && z > best.z)) best = { x, y, z, warstwa, nazwa, wall: !!wall }; };
  for (const R of ROOFNET.rects) { const [x, y] = at(R.h); if (inR(R, x, y)) take(R.h, x, y, R.ship ? 'pokład' : R.st ? 'peron' : R.name === 'kładka' ? 'kładka' : 'dach', R.name || null); }
  for (const S of typeof FLY !== 'undefined' && FLY ? FLY : []) { let z = S.lv, x = 0, y = 0;   // the flyover: its deck, its ramps (the height where the ray meets the ramp)
    for (let k = 0; k < 6; k++) { [x, y] = at(z); const u = S.hz ? x : y, q = S.hz ? y : x; if (Math.abs(q - S.c) >= S.w / 2 || u <= S.f0 || u >= S.f1) { z = -1; break; }
      z = u >= S.t0 && u <= S.t1 ? S.lv : S.lv * Math.min(1, Math.max(0, u < S.t0 ? (u - S.f0) / S.ramp : (S.f1 - u) / S.ramp)); }
    if (z > 0) take(z, x, y, 'wiadukt', S.name || null); }
  for (const F of FIXED) { const h = F.kind === 'building' || F.kind === 'rail' || F.kind === 'booth' || F.kind === 'kiosk' ? F.h : F.bh; if (!(h > 0.05)) continue;
    const top = F.kind === 'ship' ? null : at(h), nm = F.kind === 'building' ? 'budynek' : F.kind === 'rail' ? 'tor kolejki' : F.kind === 'ship' ? 'statek' : F.kind === 'cont'
      ? 'kontenery' : F.kind;
    if (top && inR(F, top[0], top[1])) take(h, top[0], top[1], F.kind === 'rail' ? 'tor kolejki' : 'dach', nm);
    for (const [ax, x0] of [['x', F.x0], ['x', F.x1], ['y', F.y0], ['y', F.y1]]) {   // its walls: the ray at the wall's plane, the height from the scale
      const e = ax === 'x' ? V.ex : V.ey, g = ax === 'x' ? gx : gy; if (Math.abs(x0 - e) < 1e-6) continue; const s = (g - e) / (x0 - e); if (!(s >= 1)) continue;
      const z = okoZofS(V, s); if (z <= 0 || z > h) continue; const o = ax === 'x' ? V.ey + (gy - V.ey) / s : V.ex + (gx - V.ex) / s, lo = ax === 'x' ? F.y0 : F.x0, hi = ax === 'x' ? F.y1 : F.x1;
      if (o >= lo && o <= hi) take(z, ax === 'x' ? x0 : o, ax === 'x' ? o : x0, 'ściana', nm, true); } }
  if (!best) best = { x: gx, y: gy, z: 0, warstwa: inWater(gx, gy) ? 'woda' : 'ziemia', nazwa: null, wall: false };
  const r3 = (v) => Math.round(v * 1000) / 1000; return { x: r3(best.x), y: r3(best.y), z: r3(best.z), warstwa: best.warstwa, nazwa: best.nazwa }; }
function okoUnder(W, p) {   // what lies under the point: a car, a person, a thing, else the surface itself
  const U = OKOZG.under, near = (L, f, r) => { let b = null, bd = r;
    for (const q of L) { const [x, y] = f(q), e = Math.hypot(x - p.x, y - p.y); if (e < bd) { bd = e; b = q; } } return b; };
  const V = near(W.veh, (q) => [q.st.x, q.st.y], U.veh); if (V) return { rodzaj: 'auto', id: `${V.t && V.t.name ? V.t.name : V.id}#${W.veh.indexOf(V)}` };
  const P = near(W.peds.filter((q) => q.mode !== 'gone'), (q) => [q.x, q.y], U.ped); if (P) return { rodzaj: 'pieszy', id: `${P.mode}#${W.peds.indexOf(P)}` };
  const R = near(W.props || [], (q) => [q.x, q.y], U.prop); if (R) return { rodzaj: 'rzecz', id: `${R.kind}#${W.props.indexOf(R)}` };
  return { rodzaj: 'kafel', id: p.warstwa + (p.nazwa ? ': ' + p.nazwa : '') }; }
