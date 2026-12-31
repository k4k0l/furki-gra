// @furki rank=1357 core
// @furki export=SLADY,sladyKrok,sladyAuto,sladyOdcinki
// @furki switch=SLADY url=slady default=on z=Z453 d=D902 v=zv269 — SLADY=0: tyre marks as v268 — only the sandbox's own page (ui.js simTick) left them,
// @furki switch=SLADY — for its one driven car from its keys; the network page (host and guest) none at all
// furki — Z453 (Michał 27.12 after the LAN game: „nie ma teraz śladów hamowania i opon po paleniu gumy”; D902, OWN — to his veto). Cause (git log
// -S skids): the marks were only ever laid by the sandbox's page loop (ui.js simTick, from v51 — the driven car, from the keys pressed); the
// network page (town.html, town_demo.mjs) never had them, so from the moment the game is played over the network (the host plays in town.html
// too since zmpgra's full-screen page, Z433) neither the host nor the guest sees a mark. Now one rule from what the car does, not from the keys
// (the guest has no one's keys but his own): every player's car on dry ground — a burnout (its V.burn), a slide (7°–170° between the nose and
// the travel), a spin, or braking hard over SLADY.vb (the review of 27.12: a fixed 0.012 b/c a step never marked car C, its full brake ~0.011 — now the brake
// pedal down past SLADY.bp while it slows, or slowing by SLADY.k of the car's own full brake: jazda.js autoLong's) — two marks under the wheels each step; a break
// between strokes. The sandbox (ui.js) and the host (town_demo.mjs after each room step) decide it; the frame carries the verdict per car (town.mjs
// 1 << 25, V.slOn) and the guest (after each frame it takes) lays the same marks where the frame shows the car.
const SLADY = { on: CITYSW('slady', typeof FURKI_SLADY !== 'undefined' ? FURKI_SLADY : true), k: 0.75, bp: 0.8, vb: 0.08, max: 5000, cut: 1.5 };   // the share of the
// car's full brake; the brake pedal; b/c; points kept; b — a jump of the car between two marks that ends its stroke
function sladyAuto(W, V) {   // → true: this car leaves marks this step (and V.sl keeps its speed and step for the next); the guest's copy (W.byNid): the host's verdict
  if (W.byNid) return !!V.netSlad && !V.netAir && V.sinkT == null;   // (a frame's flag: the guest has no one's keys, nor the travel of a car past FINE)
  const st = V.st, o = V.sl, dc = o ? Math.max(1, W.cycle - o.c) : 1, dv = o && dc < 6 ? (o.v - st.v) / dc : 0; V.sl = { v: st.v, c: W.cycle };
  const dry = !inWater(st.x, st.y) && V.sinkT == null && !V.air, slip = Math.abs(wrap(st.heading - st.phi));
  const p = PARAMS[V.t.p] || PARAMS.B, dn = p.down || JAZDA.down0, full = (st.v + dv) * (p.k + (dn.bk || 0)) + dn.b0;   // (its full service brake at this speed: jazda.js)
  const brk = dv > 0 && st.v + dv > SLADY.vb && slip < 90 && ((V.at && V.at.bp >= SLADY.bp) || dv >= SLADY.k * full);   // (the brake pedal down and slowing, or slowing
  // as hard as most of its own full brake — the handbrake, an automatic off)
  return dry && (V.burn > 0 || (st.v > 0.02 && ((slip > 7 && slip < 170) || st.spin || brk))); }
// The recheck of 27.12 (host + guest on the Nucbox): with two cars marking at once one flat list of points with nulls between strokes drew nothing —
// a car starting a stroke was joined to the other car's last point (a false streak from car to car), and while both marked every step put a break
// between them, so each point stood alone. Now every point carries its stroke's number (V.slK, from W.slN — a new stroke a new number, per car):
// [x, y, side, stroke]; the drawer (sladyOdcinki) joins only points of the same stroke and side. Points without a number (SLADY=0: ui.js v268's,
// the probes' made-up loops) keep the old rule: a null breaks them. The review of the recheck: a stroke also ends when its car is not looked at
// (its player on foot) or jumps — more than SLADY.cut from where it marked last (a teleport, a mode's start, the guest's lost frames, the car
// pushed while its player was out): else the next mark joined the old stroke's last point, a false streak (v268's null did break it there).
function sladyKrok(W) {   // every player's car (on foot: none) — two marks under the wheels, each in its car's own stroke
  if (!SLADY.on || !W.skids) return; const S = W.skids;
  for (const Q of W.players) { const V = !Q.foot && Q.car; if (!V || !V.st || !V.t) { if (Q.car) Q.car.slK = null; continue; }
    V.slOn = sladyAuto(W, V);
    if (V.slOn) { const st = V.st, hd = st.heading * D2R, bk = (napedFront(V) ? 0.38 : -0.38) * V.t.L;   // Z130: a burnout: the driven wheels (Z476: naped.js)
      if (V.slK != null && (!V.slP || Math.hypot(st.x - V.slP[0], st.y - V.slP[1]) > SLADY.cut)) V.slK = null;   // (it jumped: the stroke ends)
      if (V.slK == null) V.slK = W.slN = (W.slN || 0) + 1; V.slP = [st.x, st.y];   // a new stroke for this car; where it marked last
      for (const s of [-1, 1]) S.push([st.x + bk * Math.sin(hd) + s * 0.4 * V.t.W * Math.cos(hd), st.y + bk * Math.cos(hd) - s * 0.4 * V.t.W * Math.sin(hd), s, V.slK]); }
    else V.slK = null; }   // Z56: the stroke ends — the next one gets a new number
  if (S.length > SLADY.max) S.splice(0, S.length - SLADY.max); }
function sladyOdcinki(S, box, seg) {   // → the number of line pieces: seg(x0, y0, x1, y1) for every two points of one stroke and side in box [x0, x1, y0, y1]
  const last = new Map(); let n = 0;   // (key: stroke·2 + side; a point out of the box lifts its own stroke's pen, not the others')
  for (const s of S) { if (!s) { last.delete(-1); last.delete(-2); continue; }   // (a null: the old rule, for points without a stroke number)
    const key = s[3] != null ? s[3] * 2 + (s[2] > 0 ? 1 : 0) : (s[2] > 0 ? -1 : -2);
    if (s[0] < box[0] || s[0] > box[1] || s[1] < box[2] || s[1] > box[3]) { last.delete(key); continue; }
    const p = last.get(key); if (p) { seg(p[0], p[1], s[0], s[1]); n++; } last.set(key, s); }
  return n; }
