// @furki rank=1357 core
// @furki export=SLADY,sladyKrok,sladyAuto,sladyOdcinki,SLADZIEM,sladZiem,sladZiemRodzaj
// @furki switch=SLADY url=slady default=on z=Z453 d=D902 v=zv269 — SLADY=0: tyre marks as v268 — only the sandbox's own page (ui.js simTick) left them,
// @furki switch=SLADY — for its one driven car from its keys; the network page (host and guest) none at all
// @furki switch=SLADZIEM url=sladziem default=on z=Z506 d=D2550 v=v281h — SLADZIEM=0: no tracks on sand, grass nor earth (v280: only the tyre marks
// @furki switch=SLADZIEM — of a burnout, a slide or hard braking, on any ground alike)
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
// Z506 (Michał 31.12: „Na piasku powinny na jakiś czas zostawać ślady kół, podobnie na trawie zostawać powinny zielone i brązowe ślady na jakiś
// czas”; D2550, OWN — to his veto): soft ground keeps the wheels' tracks whatever the car does — the same mechanism (a point under each rear wheel,
// numbered strokes, sladyOdcinki joins them), its own list W.tracks with each point's step: [x, y, side, stroke, kind, step]. The ground from
// framework B (mats.js matGround: the beach's sand, a lawn, a field, a dirt road, mud; nawierzchnia.js nawGround: an avenue's grassy median)
// mapped by SLADZIEM.rodzaj to a kind of track — piasek (a darker groove in the sand), trawa (pressed green grass with brown earth torn up in
// the middle), ziemia (a brown rut). A point every SLADZIEM.co b of travel; it fades over its kind's life (SLADZIEM.zyje steps: about a
// minute and a half on sand, two on grass) and goes; at most SLADZIEM.max points (the oldest go first). Every player's car, from where the car
// is — the guest lays the same from the frame (the ground is the board's own, the same on every machine). Drawn by view_slady.js.
const SLADZIEM = { on: CITYSW('sladziem', typeof FURKI_SLADZIEM !== 'undefined' ? FURKI_SLADZIEM : true), co: 0.18, v: 0.008, max: 3600, cut: 1.5,
  rodzaj: { piasek: 'piasek', trawa: 'trawa', pole: 'trawa', grunt: 'ziemia', bloto: 'ziemia', kaluza: 'ziemia' }, kinds: ['piasek', 'trawa', 'ziemia'],
  zyje: { piasek: 2000, trawa: 2800, ziemia: 2400 } };
function sladZiemRodzaj(x, y) {   // the kind of track the ground at (x, y) keeps (an index of SLADZIEM.kinds), or -1 (asphalt, paving, water)
  const g = typeof matGround === 'function' ? matGround(x, y, 0) : null, k = g ? SLADZIEM.rodzaj[g.k] : typeof nawGround === 'function' && nawGround(x, y) === 'trawa' ? 'trawa' : null;
  return k ? SLADZIEM.kinds.indexOf(k) : -1; }
function sladZiem(W) {   // every player's car on soft ground: a point under each rear wheel every SLADZIEM.co b, the old ones gone
  if (!SLADZIEM.on) return; const T = W.tracks || (W.tracks = []), c = W.cycle | 0;
  for (const Q of W.players || []) { const V = !Q.foot && Q.car; if (!V || !V.st || !V.t || V.air || V.netAir || V.sinkT != null || V.t.boat || (typeof tunIn === 'function' && tunIn(V))) {
      if (V) V.tkK = null; continue; }
    const st = V.st; if (Math.abs(st.v) < SLADZIEM.v) continue; const p = V.tkP;
    if (p && Math.hypot(st.x - p[0], st.y - p[1]) < SLADZIEM.co) continue; if (p && Math.hypot(st.x - p[0], st.y - p[1]) > SLADZIEM.cut) V.tkK = null;   // (a jump: the stroke ends)
    V.tkP = [st.x, st.y]; const w = wheelsAt(st, V.t); let any = false;
    for (const i of [2, 3]) { const [x, y] = w[i], k = sladZiemRodzaj(x, y), K = V.tkK || (V.tkK = [null, null]), s = i === 2 ? 0 : 1;
      if (k < 0) { K[s] = null; continue; } if (K[s] == null || K[s][1] !== k) K[s] = [W.slN = (W.slN || 0) + 1, k];   // (a new stroke where the ground's kind changes)
      T.push([x, y, s ? 1 : -1, K[s][0], k, c]); any = true; }
    if (!any) V.tkK = null; }
  let cut = 0; while (cut < T.length && (c - T[cut][5] > SLADZIEM.zyje[SLADZIEM.kinds[T[cut][4]]] || T.length - cut > SLADZIEM.max)) cut++;   // (oldest first: the list is in step order)
  if (cut) T.splice(0, cut); }
function sladyKrok(W) {   // every player's car (on foot: none) — two marks under the wheels, each in its car's own stroke
  sladZiem(W);   // Z506: the tracks on soft ground (above)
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
