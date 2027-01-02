// @furki rank=1700 view
// furki sandbox — the buildings in perspective (MP1 S7: moved out of render.js draw(); the same code, given the frame's context R)
// Z261 (17.12, own — a newcomer's play: „the car is drawn over the roof's edge”): with the camera's lead over a tower the eye's foot is in its
// footprint, its roof (6 storeys under an eye at 7.4) is drawn 4.4× its size round it and covers the frame; it hides you, so (Z118) it is see-through,
// at 0.2 — its parapet too, and the faint slab read as a flat empty square with your car on top. Now its parapet is drawn at rim: the edge reads,
// and where it passes over you it is drawn over you. on: false — v228's faint rim.
const SEETHRU = { on: true, rim: 0.85 };
// Z275 (18.12, D216 — Michał: „rób z kamerą co chcesz”; Z261's open end: beside a 6-storey tower the see-through roof covered ~70% of the
// frame, a flat faint slab with your car on it). WINCUT: a block whose picture lies over you or the street round you (its roof or a wall over
// your spot or a point near (b) of it off its own footprint) gets a clear round window cut at your place — nothing of it within r b of you, a
// soft edge of `steps` rings out to r + soft, outside it its roof at `roof` and its walls at `wall` (they fade): you, your car and the street
// round it are always seen. The window opens and closes over a few frames (ease per frame, per viewer). View only (?wincut=0 went in D363)
const WINCUT = { r: 1.7, soft: 1, steps: 5, near: 0.8, roof: 0.9, wall: 0.45, ease: 0.25,
  st: new WeakMap() };
function winPasses(F, hid, hit, c, sc, Wd, Hd) {   // Z275: the passes F is drawn in — [its roof's alpha, its walls' alpha, a clip or null]
  const me = typeof VP === 'function' ? VP() : null; let M = me && WINCUT.st.get(me); if (me && !M) WINCUT.st.set(me, (M = new Map()));
  const o = Math.max(0, Math.min(1, (M ? M.get(F) || 0 : hit ? 1 : 0) + (hit ? WINCUT.ease : -WINCUT.ease))); if (M) { if (o > 0) M.set(F, o); else M.delete(F); }
  if (!(o > 0) || typeof g.clip !== 'function') return [[hid ? 0.2 : 1, hid ? 0.2 : 1, null]];   // (no window — or a context that cannot clip: as Z118)
  const r = WINCUT.r * sc * o, s = WINCUT.soft * sc * o, n = WINCUT.steps, ra = 1 + (WINCUT.roof - 1) * o, wa = 1 + (WINCUT.wall - 1) * o;
  const ring = (r0, r1) => () => { g.beginPath(); if (r1 == null) g.rect(0, 0, Wd, Hd); else { g.moveTo(c[0] + r1, c[1]); g.arc(c[0], c[1], r1, 0, 2 * Math.PI); }
    g.moveTo(c[0] + r0, c[1]); g.arc(c[0], c[1], r0, 0, 2 * Math.PI); g.clip('evenodd'); };   // (outside r0 and inside r1: even-odd)
  const P = [[ra, wa, ring(r + s, null)]];
  for (let k = 0; k < n; k++) { const a = (k + 1) / (n + 1); P.push([ra * a, wa * a, ring(r + s * k / n, r + s * (k + 1) / n)]); }
  return P; }
function drawBuildings(R) {
  const { Wd, Hd, P, h, ax, ay, me0, ex: cx, ey: cy, sc, X, Y, E, proj, at, vx0, vx1, vy0, vy1, vis, rect, anchor, alpha } = R;   // Z118: faces from the eye's foot
  // 5. buildings with perspective: walls facing away from the eye, then the roof (scaled by eye height); far ones first
  const prism = (R, hb, ht, side, top) => { const base = [[R.x0, R.y0], [R.x1, R.y0], [R.x1, R.y1], [R.x0, R.y1]], B = base.map(([wx, wy]) => proj(wx, wy, hb)), T = base.map(([wx,
    wy]) => proj(wx, wy, ht));
    for (let e = 0; e < 4; e++) { const a0 = base[e], a1 = base[(e + 1) % 4], nx = a1[1] - a0[1], ny = a0[0] - a1[0], mx = (a0[0] + a1[0]) / 2 - cx, my = (a0[1] + a1[1]) / 2 - cy;
      if (nx * mx + ny * my >= 0) continue; g.fillStyle = side; g.beginPath(); g.moveTo(...B[e]); g.lineTo(...B[(e + 1) % 4]); g.lineTo(...T[(e + 1) % 4]); g.lineTo(...T[e]); g.closePath();
        g.fill(); }
    g.fillStyle = top; g.beginPath(); T.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  const bayRoof = { x0: SPRAY.x0 - 0.1, x1: SPRAY.x1 + 0.1, y0: SPRAY.y0 - 0.2, y1: SPRAY.y1, hb: 1.05, h: 1.15, kind: 'bayroof' };
  const lads = ORDER3D.on ? ROOFNET.ladders.filter((L) => !L.rail && !L.gang).map(ladderBox).filter(vis) : [];   // Z209: the fire escapes among them
  const tall = buildOrder(FIXED.filter((F) => F.kind !== 'wall' && vis(F)).concat(BRIDGES.filter(vis), vis(bayRoof) ? [bayRoof] : [], vis(SHOP.roof) ? [SHOP.roof] : [], lads), cx, cy, E);
  // Z118: with the camera tilted a tall block leans north over whoever stands just north of it — the one that hides you is drawn see-through
  const mz = VP().foot && VP().foot.ride ? VP().foot.z : 0, meS = mz ? proj(me0.x, me0.y, mz) : [X(me0.x), Y(me0.y)], onRoof = VP().foot && VP().foot.roof;   // (v118: in a train)
  const inQuad = (q, m = meS) => { let sg = 0; for (let k = 0; k < 4; k++) { const [a, b] = [q[k], q[(k + 1) % 4]], c = (b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0]);
    if (Math.abs(c) < 1e-9) continue; if (sg && Math.sign(c) !== sg) return false; sg = Math.sign(c); } return true; };
  const covers = (F, m, z = F.h) => { const b = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]], t = b.map(([wx, wy]) => proj(wx, wy, z)), s0 = b.map(([wx, wy]) => [X(wx), Y(wy)]);
    return inQuad(t, m) || [0, 1, 2, 3].some((e) => inQuad([s0[e], s0[(e + 1) % 4], t[(e + 1) % 4], t[e]], m)); };
  const seen = MAPCAP.city && RAIL ? railSeen(R) : [];   // v118: a block leaning over the rail's stairs or platform near you is see-through too (view_rail.js)
  const hidesMe = (F) => { if (!(F.h >= 1) || ['bridge', 'rail', 'fence', 'tree', 'post', 'booth', 'kiosk', 'ladder'].includes(F.kind)) return false;
    if (typeof tunSees === 'function' && tunSees(F)) return true;   // Z478: you down in a rail tunnel under it (view_tunel.js)
    if (seen.some((m) => covers(F, m))) return true; if (onRoof) return false;
    if (me0.x > F.x0 - 0.05 && me0.x < F.x1 + 0.05 && me0.y > F.y0 - 0.05 && me0.y < F.y1 + 0.05) return false;   // inside or under it: its own rules (K7)
    return covers(F, meS); };
  const blocks = tall.filter((F) => F.kind === 'building'), street = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [me0.x + WINCUT.near
    * Math.cos(k * Math.PI / 4), me0.y + WINCUT.near * Math.sin(k * Math.PI / 4)]).filter(([wx, wy]) => !blocks.some((B) => wx > B.x0 && wx < B.x1 && wy > B.y0
    && wy < B.y1)).map(([wx, wy]) => [X(wx), Y(wy)]);   // Z275: the street round you (points near b off, on no block's footprint), on the screen
  const wcHit = (F) => F.kind === 'building' && F.h >= 1 && !onRoof && !mz   // Z275: F's picture over you or that street
    && !(me0.x > F.x0 - 0.05 && me0.x < F.x1 + 0.05 && me0.y > F.y0 - 0.05 && me0.y < F.y1 + 0.05) && (covers(F, meS, F.h + 0.15) || street.some((m) => covers(F, m, F.h + 0.15)));   // (+ its parapet)
  for (const F of tall) { const wp = winPasses(F, hidesMe(F), wcHit(F), meS, sc, Wd, Hd); let cl = false;   // Z275: one pass, or the window's (WINCUT)
   for (const [fade, wa, clip] of wp) { if (cl) g.restore(); cl = !!clip; if (clip) { g.save(); clip(); } g.globalAlpha = fade;   // (Z128: 0.35 greyed the street)
    if (F.kind === 'ladder') { drawLadder(g, F.L, proj, sc, W.players.filter((Q) => onLadder(Q) && Q.foot.stair.L === F.L).map((Q) => [footUpZ(Q.foot), () => drawUp(g, R, Q)]));
      continue; }   // Z209 (view_hud.js)
    if (F.air && typeof drawAirFixed === 'function') { drawAirFixed(R, F, prism); continue; }   // Z277: the old airfield's hangars, hut, tower, tank, windsock, fence
    if (F.mil && typeof drawMilFixed === 'function') { drawMilFixed(R, F, prism); continue; }   // Z193: the military base's wall, tower, box, bags, flag (view_base.js)
    if (F.lm === 'aquapark' && typeof drawZjWieza === 'function') { drawZjWieza(R, F, prism); continue; }   // Z385 (zsz2): the slide's tower (view_zjezdzalnia.js)
    if (F.bh != null && MAPCAP.bay) { drawBay(R, F); continue; }   // Z3 (zatoka): containers, the crane's rails, the lighthouse, the ship (view_bay.js)
    if (F.kind === 'shoproof') { const H = SHOP.hall, inside = me0.x > H.x0 && me0.x < H.x1 && me0.y > H.y0 && me0.y < H.y1; g.globalAlpha = inside ? 0.25 : fade; prism(F, F.hb, F.h,
      MAT.wall[1], MAT.roof[F.tint || 0] || MAT.roof[0]);   // K7: see-through while you are inside
      const [px, py] = proj((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, F.h); if (!inside) signBoard(g, px, py, 'MEBLE', sc, '#c98a2e');   // Z139: a readable board
      g.globalAlpha = 1; continue; }
    if (F.kind === 'glass') { g.globalAlpha = 0.7 * fade; prism(F, 0, F.h, '#7fb1c4', '#cfeaf2'); g.globalAlpha = 1; const a = proj(F.x0, F.y0 + 0.3, F.h), b = proj(F.x1, F.y0 + 0.7, F.h);
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); continue; }   // K7: the shop window
    if (F.kind === 'gate') { prism(F, 0, F.h, '#5f6468', '#9aa0a6'); g.strokeStyle = '#c98a2e'; g.lineWidth = Math.max(1, sc * 0.02); for (let k = 1; k < 6;
      k++) { const yy = F.y0 + k * (F.y1 - F.y0) / 6, a = proj(F.x0, yy, F.h), b = proj(F.x1, yy, F.h); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } continue;
        }   // K7: the roller gate
    if (F.kind === 'bayroof') { const inside = !VP().foot && me0.x > SPRAY.x0 && me0.x < SPRAY.x1 && me0.y > SPRAY.y0 && me0.y < SPRAY.y1; g.globalAlpha = inside ? 0.35 : fade;   // respray bay (OWN)
      prism(F, F.hb, F.h, MAT.bay[0], MAT.bay[1]); const [px, py] = proj((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, F.h);
      signBoard(g, px, py, 'LAKIERNIA', sc, '#d8962e'); g.globalAlpha = 1; continue; }   // Z139: a readable board
    if (F.kind === 'bridge') { prism(F, F.hb, F.h, MAT.bridge[1], MAT.bridge[0]); g.strokeStyle = 'rgba(255,236,200,0.35)'; g.lineWidth = 1; const T = [[F.x0, F.y0], [F.x1, F.y0], [F.x1,
      F.y1], [F.x0, F.y1]].map(([wx, wy]) => proj(wx, wy, F.h)); g.beginPath(); T.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); continue; }
    if (F.kind === 'rail') { prism(F, 0, F.h, MAT.bridge[1], MAT.bridge[0]); continue; }
    if (F.kind === 'fence' && F.works) { worksFence(R, F, prism); continue; }   // Z117 slice 10: the works' concrete fence (view_style.js)
    if (F.kind === 'fence') { const a = proj(F.x0, F.y0, F.h), b = proj(F.x1, F.y1, F.h); g.strokeStyle = 'rgba(190,200,205,0.55)'; g.lineWidth = Math.max(1, sc * 0.04); g.beginPath();
      g.moveTo(X((F.x0 + F.x1) / 2 - (F.x1 - F.x0) / 2), Y((F.y0 + F.y1) / 2 - (F.y1 - F.y0) / 2)); g.lineTo(X(F.x1), Y(F.y1)); g.stroke(); g.setLineDash([2, 3]); g.beginPath();
        g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); continue; }   // K17: wire fence
    if (F.palm) { drawPalm(g, F, proj, sc); continue; }   // Z188: a palm along the boardwalk (view_coast.js)
    if (F.kind === 'tree') { prism(F, 0, 0.6, MAT.trunk, MAT.trunk); const [px, py] = proj(F.cx, F.cy, 1.3), s = persS(E, 1.3), gr = g.createRadialGradient(px - F.r * sc * 0.3,
      py - F.r * sc * 0.3, 0, px, py, F.r * sc * s);
      gr.addColorStop(0, MAT.canopy[1]); gr.addColorStop(0.7, MAT.canopy[0]); gr.addColorStop(1, MAT.canopy[2]); g.fillStyle = gr;
      g.globalAlpha = VP().foot && Math.hypot(VP().foot.x - F.cx, VP().foot.y - F.cy) < F.r * 1.2 ? 0.45 : 1; g.beginPath(); g.arc(px, py, F.r * sc * s, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1; continue; }
    if (F.silo) { drawSilo(R, F); continue; }   // Z117 slice 10: the cement works' silo (view_style.js)
    const H = F.h || 1, k = F.tint || 0, base = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]];
    const top = base.map(([wx, wy]) => proj(wx, wy, H)), toEye = (e) => { const [a0, a1] = [base[e], base[(e + 1) % 4]];   // Z161: wall e (S, E, N, W) faces the eye
      return (a1[1] - a0[1]) * ((a0[0] + a1[0]) / 2 - cx) + (a0[0] - a1[0]) * ((a0[1] + a1[1]) / 2 - cy) < 0; };
    const frontSeen = !!F.front && toEye('SENW'.indexOf(F.front.side));   // Z161: the shop front's wall turned to the eye or away
    if (F.front && !frontSeen) styleFront(g, F, proj, sc, false);   // Z161: behind its building — drawn first, the walls and roof cover it (no board)
    const cf = F.cafe || F.pks, cafe = cf && { ...F, front: cf }, cafeSeen = !!cafe && toEye('SENW'.indexOf(cf.side)); if (cafe && !cafeSeen) styleFront(g, cafe, proj, sc, false);
    // (Z190; Z268: F.pks — a bus shelter's PKS board, drawn as a front's, no shop and no door)
    g.globalAlpha = wa;   // (Z275: a window's block — its walls fade)
    for (let e = 0; e < 4; e++) { const [a0, a1] = [base[e], base[(e + 1) % 4]], nx = a1[1] - a0[1], ny = a0[0] - a1[0];   // outward normal (counter-clockwise footprint)
      const mx = (a0[0] + a1[0]) / 2 - cx, my = (a0[1] + a1[1]) / 2 - cy; if (nx * mx + ny * my >= 0) continue;   // Z1: the walls facing the eye are the visible ones
      const shade = (nx * -1 + ny * 1) > 0 ? 0 : (nx > 0 || ny < 0) ? 3 : 1;
      const fac = facadeOf(F), wq = [[X(a0[0]), Y(a0[1])], [X(a1[0]), Y(a1[1])], top[(e + 1) % 4], top[e]], kf = [1.0, 0.86, 1.08, 0.74][shade];   // Z139: view_textures.js
      if (!(fac && texWall(g, LOOKOF.wall[fac], wallCol(F, fac), a0, a1, H, proj, [Wd, Hd]))) g.fillStyle = F.kind === 'post' ? '#8a6a3a' : F.kind === 'booth' ? '#2f57b8'
        : F.kind === 'kiosk' ? '#7d6c38' : F.col ? shadeHex(F.col, kf) : MAT.wall[shade];
      else g.fillStyle = kf < 1 ? `rgba(30,18,10,${(1 - kf).toFixed(2)})` : `rgba(255,240,220,${(kf - 1).toFixed(2)})`;   // the side's light over the grain
      g.beginPath(); wq.forEach((q) => g.lineTo(...q)); g.closePath(); g.fill();
      if (fac) styleWall(g, fac, [[X(a0[0]), Y(a0[1])], [X(a1[0]), Y(a1[1])], top[(e + 1) % 4], top[e]], Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), H, sc, E); }   // Z128
    if (GATES.on) gateDoor(R, F);   // Z157: a base's roller door in its wall (view_gates.js)
    if (typeof drawDoors === 'function') drawDoors(R, F);   // Z205: the entrances on its walls that face the eye (view_doors.js)
    if (typeof drawDecorWalls === 'function') drawDecorWalls(R, F);   // M4 (zwyp2, D591): its neons, AC units, graffiti on those walls (view_decor.js)
    if (typeof drawPlakaty === 'function') drawPlakaty(R, F);   // P9 (zsz1, D741): the posters with a player's face on its walls (view_plakat.js)
    if (typeof drawSzkloWalls === 'function') drawSzkloWalls(R, F);   // Z363 (zsz2, D810): its windows a blast broke (view_szklo.js)
    g.globalAlpha = fade; if (F.house && F.roofCol) { styleHouseRoof(g, F, proj, H, sc, E); continue; }   // Z128: a house in Ogrody — its pitched roof (Z139: tiles)
    const rf = facadeOf(F), rk = rf && LOOKOF.roof[rf];   // Z139: the roof's grain (tar, gravel, metal sheet), laid on the world
    if (!(rk && texRoof(g, rk, roofCol(F, rk), F, H, proj, sc, E))) g.fillStyle = F.kind === 'post' ? '#e0a84a' : F.kind === 'booth' ? MAT.booth : F.kind === 'kiosk' ? MAT.kiosk
      : F.col ? shadeHex(F.col, 0.7) : MAT.roof[k % 4];
    g.beginPath(); top.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
    if (typeof pogRoof === 'function') pogRoof(g, top, F);   // M10 (zpog): the snow on a flat roof (view_pogoda.js; Z495: F — its place's threshold)
    if (F.planter && typeof drawPlanter === 'function') drawPlanter(g, F, proj, H, sc);   // Z190: the promenade's planters — soil and shrubs (view_courts.js)
    if (frontSeen) styleFront(g, F, proj, sc, true); if (cafeSeen) styleFront(g, cafe, proj, sc, true);   // Z128: a shop front on the street side (Z161: only
    // here when its wall faces the eye; Z190: a café on the promenade, courts.js)
    if (F.kind === 'building') { const ins = 0.14, ring = (d, z) => [[F.x0 + d, F.y0 + d], [F.x1 - d, F.y0 + d], [F.x1 - d, F.y1 - d], [F.x0 + d, F.y1 - d]].map(([wx,
      wy]) => proj(wx, wy, z));   // Z139: the parapet (attyka) — a raised rim round the roof, lit on its top
      if (fade < 1 && SEETHRU.on && !clip) g.globalAlpha = SEETHRU.rim;   // Z261: a see-through block keeps its parapet — its roof's edge reads, over you if you are under it
      const out = ring(0, H + 0.12), inn = ring(ins, H + 0.12); g.fillStyle = rk ? '#b9ad9c' : F.col ? shadeHex(F.col, 0.78) : MAT.roofTop[k % 4]; g.beginPath();
      out.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); inn.reverse().forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,20,12,0.5)'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath(); out.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke();
      g.globalAlpha = fade;   // (the roof's items: see-through with it)
      for (const q of F.roof || []) { const c = MAT.roofItem[q.kind]; prism(q, H, H + q.dh, c[1], c[0]);   // Z17: chimneys, ventilation units, water tanks, masts
        if (q.kind === 'hvac') { const [px, py] = proj((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, H + q.dh); g.strokeStyle = 'rgba(30,26,22,0.7)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py,
          Math.min(q.x1 - q.x0, q.y1 - q.y0) * 0.35 * sc, 0, Math.PI * 2); g.stroke(); } }
      if (typeof drawDishes === 'function') drawDishes(g, F, H, proj, sc);   // Z196: satellite dishes on some roofs (view_sky.js)
      if (typeof drawDachRzeczy === 'function') drawDachRzeczy(R, F, H, proj, sc);   // Z519 (v281q): stacks, AC units, old cans, a beach chair (view_dachrzeczy.js)
      if (GATES.on) gateSign(R, F); if (F.sign) worksSign(R, F); } }   // Z157: the base's name over its door (view_gates.js); Z117 slice 10: a works hall's board
    if (cl) g.restore(); }   // (Z275: the last pass's clip off)
  g.globalAlpha = 1; g.fillStyle = MAT.roof[2];   // beyond the estate (Z190: in the island town the sea goes on there — view_city.js; Z268: past a
  // shapes board's north edge its forest, view_wpoly.js drawPolyUnder — the village's north forest went on into a salmon void)
  if (!CITYCOAST) { if (vx0 < 0) g.fillRect(0, 0, X(0), Hd); if (vx1 > WW) g.fillRect(X(WW), 0, Wd - X(WW), Hd);
    if (vy1 > WH && !MAPCAP.waterShapes) g.fillRect(0, 0, Wd, Y(WH)); if (vy0 < 0) g.fillRect(0, Y(0), Wd, Hd - Y(0)); }
  if (typeof drawFxLit === 'function' && VFX.on && drawFxLit(R)) { /* Z271: smoke, dust, debris soft (view_fx.js); shots, blasts: unlit there */ } else {
  for (const q of W.smoke) { const r = (q.fire ? (q.big ? 0.22 : 0.1) + q.t * 0.012 : 0.1 + q.t * 0.018) * sc, a = q.fire ? 0.85 * (1 - q.t / 18) : 0.55 * (1 - q.t / 40);
    g.fillStyle = q.fire ? `rgba(255,${120 + Math.floor(q.s * 90)},40,${a.toFixed(2)})` : `rgba(70,64,60,${a.toFixed(2)})`; g.beginPath(); g.arc(X(q.x + (q.s - 0.5) * 0.1), Y(q.y), r, 0,
      Math.PI * 2); g.fill(); }
  for (const s of W.shots || []) { const k = WEAPON[s.w].kind;
    if (k === 'flame') { g.fillStyle = `rgba(255,${140 + (s.t * 13) % 90},40,0.8)`; g.beginPath(); g.arc(X(s.x), Y(s.y), (0.08 + s.t * 0.01) * sc, 0, Math.PI * 2); g.fill(); }
    else if (k === 'rocket') { g.strokeStyle = 'rgba(220,210,200,0.6)'; g.lineWidth = Math.max(2, sc * 0.06); g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x - s.vx * 3),
      Y(s.y - s.vy * 3)); g.stroke(); g.fillStyle = '#ffd08a'; g.beginPath(); g.arc(X(s.x), Y(s.y), 0.07 * sc, 0, Math.PI * 2); g.fill(); }
    else { g.strokeStyle = '#fff1c4'; g.lineWidth = Math.max(1.5, sc * 0.03); g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x - s.vx * 0.6), Y(s.y - s.vy * 0.6)); g.stroke(); } }
  for (const b of W.blasts) { const r = (0.3 + b.t * 0.14) * sc; g.strokeStyle = `rgba(255,210,140,${(1 - b.t / 16).toFixed(2)})`; g.lineWidth = Math.max(2, sc * 0.12 * (1 - b.t / 16));
    g.beginPath(); g.arc(X(b.x), Y(b.y), r, 0, Math.PI * 2); g.stroke(); g.fillStyle = `rgba(255,170,60,${(0.8 * (1 - b.t / 8)).toFixed(2)})`; if (b.t < 8) { g.beginPath(); g.arc(X(b.x),
      Y(b.y), r * 0.7, 0, Math.PI * 2); g.fill(); } } }   // (v234's drawing: VFX.on false)
  for (const f of W.foam || []) { if (f.x < vx0 || f.x > vx1 || f.y < vy0 || f.y > vy1) continue; const a = 0.55 * (1 - f.t / BRUSH.foamLife);   // K21: foam trail
    g.fillStyle = f.pink ? `rgba(255,170,200,${(a * 0.7).toFixed(2)})` : `rgba(235,245,255,${(a * 0.7).toFixed(2)})`;   // Z38: thin foam — a few small bubbles
    for (let k = 0; k < 3; k++) { const u = (f.x * 7.31 + f.y * 3.17 + k * 0.37) % 1, w = (f.x * 2.11 + f.y * 5.71 + k * 0.53) % 1;
      g.beginPath(); g.arc(X(f.x + (u - 0.5) * 0.22), Y(f.y + (w - 0.5) * 0.22), (0.035 + 0.025 * u) * sc, 0, Math.PI * 2); g.fill(); } }
  { const F = FIXED.find((B) => B.kind === 'building' && WASH.x0 + 0.8 > B.x0 && WASH.x0 + 0.8 < B.x1 && WASH.y1 + 0.5 > B.y0 && WASH.y1 + 0.5 < B.y1);   // K21: the car wash (M5 observation point)
    if (F && vis(F)) { g.fillStyle = 'rgba(120,190,230,0.32)'; rect({ x0: WASH.rx ?? ROAD, x1: WASH.hallX1, y0: WASH.y0, y1: WASH.y1 });   // (Z379: a board's wash from its kerb)
      for (const bx of WASH.brush) for (const by of [WASH.y0 + 0.22, WASH.y1 - 0.22]) { g.save(); g.translate(X(bx), Y(by));
        g.rotate(W.cycle * 0.35 * (by < (WASH.y0 + WASH.y1) / 2 ? 1 : -1));   // the brushes
        for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#e8f6ff' : '#3f8fd0'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.22 * sc, k * Math.PI / 3, (k + 1) * Math.PI / 3);
          g.closePath(); g.fill(); } g.restore(); }
      const [px, py] = proj(WASH.x0 + 0.9, WASH.y1 + 0.6, F.h || 1), fs = Math.max(10, Math.round(sc * 0.26)); g.font = `800 ${fs}px Inter, sans-serif`; const tw = g.measureText('MYJNIA').width;
      g.fillStyle = '#1d3a52'; g.fillRect(px - tw / 2 - fs * 0.4, py - fs * 0.8, tw + fs * 0.8, fs * 1.3); g.fillStyle = '#bfe6ff'; g.textAlign = 'center'; g.fillText('MYJNIA', px,
        py + fs * 0.25); g.textAlign = 'left'; } }
  if (W.draw && !MAPCAP.city) { const D = W.draw, bx = drawX(), mid = drawMid(), x0 = bx - ROAD / 2, x1 = bx + ROAD / 2, gap = drawGap(W);   // M3: drawbridge leaves and gates
    if (vis({ x0, x1, y0: RIVER.y0 - 1, y1: RIVER.y1 + 1 })) {
      if (D.a > 0) { g.fillStyle = MAT.water; rect({ x0, x1, y0: mid - gap, y1: mid + gap });
        const th = D.a * Math.PI / 2, H = LEAF * Math.sin(th), reach = LEAF * Math.cos(th);
        for (const s of [-1, 1]) { const yp = s < 0 ? RIVER.y0 : RIVER.y1, yt = yp - s * reach, P = [[x0, yp, 0], [x1, yp, 0], [x1, yt, H], [x0, yt, H]].map(([wx, wy, hh]) => proj(wx, wy, hh));
          g.fillStyle = MAT.bridge[1]; g.beginPath(); P.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill();
          g.strokeStyle = MAT.dash; g.lineWidth = Math.max(1, sc * 0.05); const m0 = proj(bx, yp, 0), m1 = proj(bx, yt, H); g.beginPath(); g.moveTo(m0[0], m0[1]); g.lineTo(m1[0], m1[1]); g.stroke();
          const e0 = proj(x0, yt, H), e1 = proj(x1, yt, H); g.strokeStyle = '#3a332c'; g.lineWidth = Math.max(3, sc * 0.16); g.beginPath(); g.moveTo(e0[0], e0[1]); g.lineTo(e1[0], e1[1]); g.stroke();
          // Z71: a steep leaf reads as a wall   // the leaf edge, thick so a raised leaf still reads from above
          if (D.a > DRAW.wallA) { const d = Math.max(0.22, reach); prism({ x0, x1, y0: Math.min(yp, yp - s * d), y1: Math.max(yp, yp - s * d) }, 0, H, MAT.bridge[0], MAT.bridge[1]); } } }
      for (const [px, py] of [[x0 - 0.2, RIVER.y0 - 0.2], [x1 + 0.2, RIVER.y0 - 0.2], [x0 - 0.2, RIVER.y1 + 0.2], [x1 + 0.2, RIVER.y1 + 0.2]]) prism({ x0: px - 0.22, x1: px + 0.22,
        y0: py - 0.22, y1: py + 0.22 }, 0, 1.3, MAT.bridge[1], MAT.bridge[0]);   // four pylons: this bridge opens
      const down = gatesDown(W), blink = Math.floor(W.cycle / 8) % 2;
      for (const [gy, gx0, gx1] of [[RIVER.y0 - DRAW.gate, bx, x1], [RIVER.y1 + DRAW.gate, x0, bx]]) {
        if (down) for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#f2efe6' : '#d23a2a'; rect({ x0: gx0 + (gx1 - gx0) * k / 6, x1: gx0 + (gx1 - gx0) * (k + 1) / 6, y0: gy - 0.06,
          y1: gy + 0.06 }); }
        for (const px of [gx0, gx1]) { g.fillStyle = '#1b1714'; rect({ x0: px - 0.08, x1: px + 0.08, y0: gy - 0.08, y1: gy + 0.08 }); if (down) { g.fillStyle = blink ? '#ff3b2a' : '#5a1a14';
          g.beginPath(); g.arc(X(px), Y(gy), 0.06 * sc, 0, Math.PI * 2); g.fill(); } } } } }
}
// Z133 (Michał 3.12: „Drzewo wystaje przez dom, światła auta świecą przez ścianę”): a crown that reaches over a house taller than it is drawn
// before that house (the house's walls and roof cover it, as from above); a car's beam stops at the first building in its way
const CROWNOVER = new WeakMap(), treeUnder = (T) => { if (!CROWNOVER.has(T)) CROWNOVER.set(T, FIXED.filter((B) => B.kind === 'building' && (B.h || 1) + (B.house ? 0.75 : 0) > 1.3
  && T.cx + T.r > B.x0 && T.cx - T.r < B.x1 && T.cy + T.r > B.y0 && T.cy - T.r < B.y1)); return CROWNOVER.get(T); };
// Z199 (Michał 5.12: „Perspektywa płata figle — co widać … dla drzew na chodniku”, OWN): Z133's rule hid a pavement tree under the block
// behind it, though the tree stands between the eye and that block's wall — the wall's picture (from its foot up and away from the eye) then
// covered the crown. Now a tree goes under a block only from where the block stands between the eye and the trunk; a trunk on the eye's side
// of one of a block's walls (within TREEORD.reach of it) is drawn after that block. on: false — v192's order.
const TREEORD = { on: true, reach: 1.5 }, TREENEAR = new WeakMap(), treeNear = (T) => { if (!TREENEAR.has(T)) TREENEAR.set(T, FIXED.filter((B) => B !== T
  && !['tree', 'wall', 'fence'].includes(B.kind) && T.cx + T.r + TREEORD.reach > B.x0 && T.cx - T.r - TREEORD.reach < B.x1 && T.cy + T.r + TREEORD.reach > B.y0
  && T.cy - T.r - TREEORD.reach < B.y1)); return TREENEAR.get(T); };
const treeFront = (T, B, ex, ey) => (T.cx < B.x0 && ex < B.x0) || (T.cx > B.x1 && ex > B.x1) || (T.cy < B.y0 && ey < B.y0) || (T.cy > B.y1 && ey > B.y1);   // a wall between
function buildOrder(list, cx, cy, E) {   // far ones first (painter's order from the eye's foot); a crown over a taller house goes under it
  if (ORDER3D.on && E) return order3d(list, cx, cy, E);
  const far = (F) => Math.hypot((F.x0 + F.x1) / 2 - cx, (F.y0 + F.y1) / 2 - cy), on = TREEORD.on;   // (them and the eye's foot faces the eye: the trunk is in front)
  const key = (F) => { if (F.kind !== 'tree') return far(F); if (!on) return Math.max(far(F), ...treeUnder(F).map((B) => far(B) + 1e-3));
    let k = Math.max(far(F), ...treeUnder(F).filter((B) => !treeFront(F, B, cx, cy)).map((B) => far(B) + 1e-3));
    for (const B of treeNear(F)) if (treeFront(F, B, cx, cy)) k = Math.min(k, far(B) - 1e-3); return k; };
  return list.map((F) => [key(F), F]).sort((a, b) => b[0] - a[0]).map((q) => q[1]);
}
const BEAM = { step: 0.1, near: 6 }, NOBLOCK = ['tree', 'fence', 'post', 'rail', 'bridge', 'glass', 'kiosk', 'booth'];
let BLOCKERS = null;
const beamBlockers = (x, y) => (BLOCKERS || (BLOCKERS = FIXED.filter((F) => (F.h || 0) >= 0.8 && !NOBLOCK.includes(F.kind))))
  .filter((F) => F.x1 > x - BEAM.near && F.x0 < x + BEAM.near && F.y1 > y - BEAM.near && F.y0 < y + BEAM.near);
function beamReach(near, S, T) {   // how far (0..1) from S towards T the light goes before a building
  const n = Math.max(1, Math.ceil(Math.hypot(T[0] - S[0], T[1] - S[1]) / BEAM.step));
  for (let k = 1; k <= n; k++) { const t = k / n, x = S[0] + (T[0] - S[0]) * t, y = S[1] + (T[1] - S[1]) * t;
    if (near.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return (k - 1) / n; }
  return 1;
}
function beamShape(x, y, n0, tip, r) {   // the cone's outline in the world: its two edges and its middle, each cut where it meets a wall
  const near = beamBlockers(x, y), at = (S, T, t) => [S[0] + (T[0] - S[0]) * t, S[1] + (T[1] - S[1]) * t];
  const SR = [n0[0] + r[0] * 0.2, n0[1] + r[1] * 0.2], TR = [tip[0] + r[0] * 1.6, tip[1] + r[1] * 1.6], SL = [n0[0] - r[0] * 0.2, n0[1] - r[1] * 0.2],
    TL = [tip[0] - r[0] * 1.6, tip[1] - r[1] * 1.6];
  return [SR, at(SR, TR, beamReach(near, SR, TR)), at(n0, tip, beamReach(near, n0, tip)), at(SL, TL, beamReach(near, SL, TL)), SL];
}
// Z209 (Michał 5.12, the scene „schody”: „nie ma zachowanej kolejności Z przedmiotów … Z dachu na dole przez dach prześwituje budka
// telefoniczna, a kładka niżej wygląda jak bryła rysowana na samym wierzchu”, OWN): far-first by the middles' distance put a booth, a gate or
// the footbridge whose middle is nearer the eye's foot over the roof you stand on. Now two things whose pictures may overlap are ordered by
// what stands between: footprints apart along an axis, the one on the far side of the gap from the eye goes first (the eye in the gap, or
// two axes that disagree: no order); footprints that overlap — the lower top first. A tree by its trunk; behind a block no taller than its
// crown (1.3) it is drawn after it (the crown shows over the roof). The rest stays far-first. on: false — v192's order (Z199's trees).
const ORDER3D = { on: true, eps: 0.02, crown: 1.3 };
const topOf = (F) => (F.kind === 'tree' ? ORDER3D.crown : (F.h || 1) + (F.house ? 0.75 : 0));
const ladderBox = (L) => { const w = L.wall, x = w.x + Math.sign(L.base.x - w.x) * 0.22; return { kind: 'ladder', L, x0: Math.min(w.x, x), x1: Math.max(w.x, x), y0: w.y - 0.3,
  y1: w.y + 0.3, h: w.h }; };
function picBox(F, ex, ey, E) {   // the world box its picture lies in: its footprint and its top's (a crown: its disk), pushed out from the eye
  const s = persS(E, topOf(F)), r = F.kind === 'tree' ? F.r || 0.4 : 0, px = (x) => ex + (x - ex) * s, py = (y) => ey + (y - ey) * s;
  if (F.kind === 'tree') { const qx = px(F.cx), qy = py(F.cy); return [Math.min(F.x0, qx - r * s), Math.max(F.x1, qx + r * s), Math.min(F.y0, qy - r * s), Math.max(F.y1, qy + r * s)]; }
  return [Math.min(F.x0, px(F.x0)), Math.max(F.x1, px(F.x1)), Math.min(F.y0, py(F.y0)), Math.max(F.y1, py(F.y1))]; }
function drawnFirst(A, B, ex, ey) {   // 1: A before B, −1: B before A, 0: no order between them
  if (A.kind === 'tree' && B.kind === 'tree') return 0; const e = ORDER3D.eps;
  const ax = (a0, a1, b0, b1, q) => (a1 <= b0 + e ? (q >= b0 ? 1 : q <= a1 ? -1 : 0) : b1 <= a0 + e ? (q >= a0 ? -1 : q <= b1 ? 1 : 0) : null);
  const vx = ax(A.x0, A.x1, B.x0, B.x1, ex), vy = ax(A.y0, A.y1, B.y0, B.y1, ey);
  let v = vx === null && vy === null ? Math.sign(topOf(B) - topOf(A)) : vx === null ? vy : vy === null ? vx : vx === vy || !vy ? vx : !vx ? vy : 0;
  if (v === 1 && A.kind === 'tree' && topOf(B) <= ORDER3D.crown) v = -1; if (v === -1 && B.kind === 'tree' && topOf(A) <= ORDER3D.crown) v = 1;   // (the crown over a low roof)
  return v; }
function order3d(list, ex, ey, E) {
  const n = list.length, far = list.map((F) => Math.hypot((F.x0 + F.x1) / 2 - ex, (F.y0 + F.y1) / 2 - ey)), box = list.map((F) => picBox(F, ex, ey, E));
  const after = list.map(() => []), deg = new Array(n).fill(0), byX = list.map((_, i) => i).sort((i, j) => box[i][0] - box[j][0]);
  for (let a = 0; a < n; a++) { const i = byX[a]; for (let b = a + 1; b < n; b++) { const j = byX[b]; if (box[j][0] > box[i][1]) break;
    if (box[j][2] > box[i][3] || box[j][3] < box[i][2]) continue; const v = drawnFirst(list[i], list[j], ex, ey);
    if (v === 1) { after[i].push(j); deg[j]++; } else if (v === -1) { after[j].push(i); deg[i]++; } } }
  const out = [], done = new Array(n).fill(false);
  for (let k = 0; k < n; k++) { let best = -1;   // Kahn's: of the ready ones the farthest; a loop (rare) — the farthest of the least held
    for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || deg[i] < deg[best] || (deg[i] === deg[best] && far[i] > far[best]))) best = i;
    done[best] = true; out.push(list[best]); for (const j of after[best]) deg[j]--; }
  return out; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_3000_buildings(R) { drawBuildings(R); }   // 5: the buildings
