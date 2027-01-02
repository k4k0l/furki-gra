// @furki rank=1820 view
// furki sandbox — rendering: ground, shadows, actors, perspective buildings, sodium lighting, grain, overlays.
const LC = document.createElement('canvas'), lg = LC.getContext('2d');
// A1-lite (v238, PLAN-RAMY §3 pt 4, D283): the draw layers and the HUD's slots are declared by the modules that draw them, not called here
// one by one: a view module defines `function layer_1300_airGround(R) { … }` (R — this frame's context) or `function hud_0600_gpsNav(c) { … }`
// (c — the overlays' context). The number in the name is its rank — the place in the frame, the order explicit, never the order the files
// load in; two of one rank throw. LAYER's bands (drawFrame): [0, 5000) the picture before the light — ground 1000, actors 2000 (their
// poses into R.vpose), buildings 3000, what is over them; [5000, 6000) and [6000, 7000) the light layer before and after the cars' lamps
// (R.LX, R.LY, R.s2); [7000, 9000) after the light (rain, the sewer). The functions are found among the page's globals at the first frame;
// a module that is not loaded has none (a test loading a few view files draws only theirs — as the `typeof drawX` guards did before v238).
function layerRegistry(prefix) {
  let list = null, seen = -1;   // seen: how many scripts the page had when the list was found (D555)
  const find = () => { const re = new RegExp(`^${prefix}(\\d+)_\\w+$`), out = [];
    for (const k of Object.getOwnPropertyNames(globalThis)) { const m = re.exec(k); if (m && typeof globalThis[k] === 'function') out.push({ id: k, rank: +m[1], draw: globalThis[k] }); }
    out.sort((a, b) => a.rank - b.rank); const tie = out.find((e, i) => i && e.rank === out[i - 1].rank);
    if (tie) throw new Error(`${prefix}: rank ${tie.rank} taken twice (${tie.id}) — pick a free rank`); return out; };
  return { get list() { const k = typeof document === 'object' && document && document.scripts ? document.scripts.length : 0;
      if (!list || k !== seen) { seen = k; list = find(); } return list; },
    // (D555: index.html inserts its scripts one by one (v248, D472) and ui.js starts the loop before view_zoomout.js, view_karty.js, view_oko.js…
    // load — a list found then lacked their layers and HUD for good; now it is found again whenever the page has another script)
    reset() { list = null; },
    run(ctx, lo = -Infinity, hi = Infinity) { for (const e of this.list) if (e.rank >= lo && e.rank < hi) e.draw(ctx); } };
}
const LAYER = layerRegistry('layer_'), HUDSLOT = layerRegistry('hud_'), CAMSLOT = layerRegistry('cam_');   // (Z356, D555: cam_ — the frame's centre, view_oko.js)
function fit() { const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2) * (typeof RES === 'object' && RES ? RES.k : 1);   // (Z435: view_res.js)
  cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
  LC.width = Math.max(1, cv.width >> 1); LC.height = Math.max(1, cv.height >> 1); }
const lerp = (a, b, t) => a + (b - a) * t;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const GLOWSPR = new Map();   // Z396 (zpion, D783): a lamp's, a car's, a person's glow — one sprite a colour (the same three stops at alpha 1), drawn
function glowSpr(col) { const k = col.join(); let c = GLOWSPR.get(k); if (c !== undefined) return c; if (GLOWSPR.size >= 96) return null;   // scaled with
  c = null; try { const s = document.createElement('canvas'); s.width = s.height = 128; const x = s.getContext && s.getContext('2d');   // globalAlpha = a:
    if (x && x.createRadialGradient) { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(0.45, rgba(col, 0.35));
      gr.addColorStop(1, rgba(col, 0)); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); c = s; } } catch (e) { c = null; }   // the stops a, 0.35 a, 0 as before
  GLOWSPR.set(k, c); return c; }   // (v264 built a new gradient for every glow of every frame — 300 people at night: 300 gradients a frame)
function glow(x, y, r, col, a) { const S = r > 0 && a > 0 && a <= 1 ? glowSpr(col) : null;
  if (S) { const a0 = lg.globalAlpha, sm = lg.imageSmoothingEnabled; lg.globalAlpha = a0 * a; lg.imageSmoothingEnabled = true; lg.drawImage(S, x - r, y - r, 2 * r, 2 * r);
    lg.globalAlpha = a0; lg.imageSmoothingEnabled = sm; return; }
  const gr = lg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.45, rgba(col, a * 0.35)); gr.addColorStop(1, rgba(col, 0)); lg.fillStyle = gr; lg.fillRect(x - r, y - r, 2 * r, 2 * r); }
let VIEW = null;   // MP1 S7: whose picture this is — the viewer (the page's player unless draw is told otherwise)
const VP = () => VIEW || W.players[0];
let VPORT = null;   // zmpgracz (D974): the part of the canvas drawn now (the split screen's right half: x > 0)
const viewFirst = () => !VPORT || !VPORT.x;   // the page's first picture this frame — its sound and its radio once (a guest's page: his own, VP() is not W.players[0] there)
try { const z = JSON.parse(localStorage.getItem('furki.zoom')), q = new URLSearchParams(location.search);   // Z162: the viewer's ODDALENIE (view_title.js)
  if (VIEWF.opts.includes(z) && !q.has('test') && !q.has('panel')) VIEWF.f = z; } catch (e) { VIEWF.f = VIEWF.def; }   // (both pages; the probes: the default)
const viewZoom = (h) => (typeof ZOOMOUT === 'object' && ZOOMOUT ? ZOOMOUT.h(h) : h);   // Z382 (D522): the viewer's zoom-out, drawing only (none loaded: as v248)
const lastViews = {};   // S8: each viewer's last frame (the split screen, its probe)
function draw(alpha, viewer, port) {   // Z251: the start's flight over the town (view_intro.js) — the camera only; none: the game's own frame
  const I = !viewer && !port && typeof introCam === 'function' ? introCam(cv.width, cv.height) : null; if (!I) { drawFrame(alpha, viewer, port); return; }
  if (I.fly < 1) { const f0 = VIEWF.f, e0 = PERSP.E; if (I.F != null) { VIEWF.f = I.F; PERSP.E = I.E; }   // the descent: the game's frame with the viewer's
    try { drawFrame(alpha, viewer, port, true); } finally { VIEWF.f = f0; PERSP.E = e0; } }   // zoom and eye raised, both put back (the sim reads PERSP.E)
  introPaint(g, I, cv.width, cv.height); }   // (high over the town only its own picture: the game's frame is not drawn under it)
function drawFrame(alpha, viewer, port, bare) {   // S8: port — a part of the canvas { x, w } (the split screen); none: all of it; bare (Z251): no HUD
  VIEW = viewer || null; VPORT = port || null;
  const Wd = port ? port.w : cv.width, Hd = cv.height, P0 = prevPose || pose(); if (Wd < 2 || Hd < 2) return;
    // not laid out yet (width 0 made the view endless and the dash loops below never ended: a frozen tab)
  const PV = P0.players && P0.players[VP().id], P = PV ? { ...P0, foot: PV.foot, cam: PV.cam } : P0;   // S8: the viewer's own pose a step ago
  if (port) { g.save(); g.beginPath(); g.rect(port.x, 0, port.w, Hd); g.clip(); g.translate(port.x, 0); }
  const useCam = document.getElementById('opt-cam').checked;
  const h = viewZoom(useCam ? viewH(lerp(P.cam.h, VP().cam.h, alpha), VIEWF.f) : 1.6);   // Z162: the measured zoom, drawn with the viewer's F (model.js viewH);
  // Z382 (D522): times the viewer's zoom-out (view_zoomout.js ZOOMOUT.h)
  let ax, ay; const AT = typeof window !== 'undefined' && window.ATTRACT;   // Z120: the title's attract mode
  if (AT && AT.V && W.veh.includes(AT.V)) { const a = AT.V.st, b = AT.V.pv || { x: a.x, y: a.y }; ax = lerp(b.x, a.x, alpha); ay = lerp(b.y, a.y, alpha); }
  else if (VP().gadget) { const G = VP().gadget; ax = lerp(G.px ?? G.x, G.x, alpha); ay = lerp(G.py ?? G.y, G.y, alpha); }   // Z189: the camera on the drone / RC car
  else if (VP().foot) { const fp = P.foot || VP().foot; ax = lerp(fp.x, VP().foot.x, alpha); ay = lerp(fp.y, VP().foot.y, alpha); }
  else { const V = VP().car, a = V.st, b = V.pv || { x: a.x, y: a.y }; ax = lerp(b.x, a.x, alpha); ay = lerp(b.y, a.y, alpha); }
  let bx = ax, by = ay;   // Z248: where the viewer's body is drawn — his own place; with a drone or an RC car out the camera is on it, the body stays
  if (VP().gadget && VP().foot) { const fp = P.foot || VP().foot; bx = lerp(fp.x, VP().foot.x, alpha); by = lerp(fp.y, VP().foot.y, alpha); }   // (it flew with it)
  const me0 = posOf(W, VP());
  const rum = VP().car && !VP().foot ? rumbleOf(VP().car.st.v) : 0;   // Z118: the rumble at speed (model.js)
  const shk = shakeOf(W, VP()), boom = shk > 0 ? shk * 0.012 : 0; let cx = ax + (useCam ? lerp(P.cam.LE, VP().cam.LE, alpha) : 0), cy = ay + (useCam ? lerp(P.cam.LN, VP().cam.LN,
    alpha) : 0);
  const clk = typeof window !== 'undefined' && window.RUMBLE_T ? window.RUMBLE_T() : (W.cycle || 0) - 1 + alpha;   // (the network guest: its own clock — v160 review)
  const tw = clk / RUMBLE_KNOT, tb = clk;   // Z146: on the screen and smooth — the rumble's knot every 3 steps, a blow's every step
  const wx0 = (rum ? wobble(tw, 1) * rum : 0) + (boom ? wobble(tb, 3) * boom : 0), wy0 = (rum ? wobble(tw, 2) * rum : 0) + (boom ? wobble(tb, 4) * boom : 0);
  [cx, cy] = craneView(cx, cy);   // Z77: in the crane cabin the camera follows the magnet
  { const C = { cx, cy, port }; CAMSLOT.run(C); cx = C.cx; cy = C.cy; }   // Z356 (D555): a module's own camera centre — `cam_RANK_name(C)` (view_oko.js: F2)
  const sc = Wd / (5.9 * h), tx = Math.round((-cx - wx0) * sc + Wd / 2), ty = Math.round((cy + wy0) * sc + Hd / 2);   // Z501 (D2541):
  // the picture's offset in whole device pixels — the ground moves a whole pixel at a time, each point's fraction of a pixel the same in every
  // frame of one zoom (the patterns of the pavement, the squares, the asphalt, the grass, the sand never shimmer against the pixel filter's blocks)
  const snap = typeof PIXSNAP !== 'object' || PIXSNAP.on;   // (Z501: view_pix.js PIXSNAP — D2784: declared there, not here)
  let X = (wx) => (wx - cx - wx0) * sc + Wd / 2, Y = (wy) => -(wy - cy - wy0) * sc + Hd / 2;   // (the shake on the screen after the projection — z146_pace)
  if (snap) { X = (wx) => wx * sc + tx; Y = (wy) => -wy * sc + ty; }   // Z501 (v282 D2823: the same two maps, written so z146_pace reads the shake's)
  const E = PERSP.E, [ex, ey] = eyeFoot(cx, cy, E, h);   // Z132: the original's eye, the same at every zoom (model.js PERSP); Z118, Z162: its foot
  const proj = (wx, wy, H) => { const [px, py] = projAt(ex, ey, E, wx, wy, H); return [X(px), Y(py)]; };
  const at = (z) => { if (!z) return [X, Y, sc]; const s = persS(E, z); return [(wx) => X(ex + (wx - ex) * s), (wy) => Y(ey + (wy - ey) * s), sc * s]; };   // Z105: draw at level z
  lastView = { cx, cy, sc, E, Wd, Hd, ex, ey }; lastViews[VP().id] = lastView;
  const vx0 = cx - Wd / sc / 2 - 3, vx1 = cx + Wd / sc / 2 + 3, vy0 = cy - Hd / sc / 2 - 3, vy1 = cy + Hd / sc / 2 + 3;
  const vis = (R) => !(R.x1 < vx0 || R.x0 > vx1 || R.y1 < vy0 || R.y0 > vy1);
  const rect = (R) => g.fillRect(X(R.x0), Y(R.y1), (R.x1 - R.x0) * sc, (R.y1 - R.y0) * sc);
  const anchor = (pat, px) => { pat.setTransform(new DOMMatrix().translate(X(0), Y(0)).scale(sc / px)); return pat; };
  const L = dayLight(W, alpha), dk = L.dk;   // Z216, Z217 (view_clock.js): the light from the clock — sunset, night, dawn; frozen: the night switch as before
  const R = { Wd, Hd, P, h, ax, ay, bx, by, me0, cx, cy, sc, X, Y, E, ex, ey, proj, at, vx0, vx1, vy0, vy1, vis, rect, anchor, alpha, dk, shk: L.shk, L };   // MP1 S7: the
  // frame's context for the drawing stages (Z166: dk — the night, for the cars' lamps; Z217: shk — the shadows' length; Z218: L.rain, L.wet)
  LAYER.run(R, 0, 5000);   // 1–5: ground, shadows, actors (R.vpose), buildings and what is over them — each view module's `layer_RANK_name(R)`
  const vpose = R.vpose;   // (view_actors.js: the drawn cars and people, for the lamps below and the overlays)
  // 6. light: sodium lamps, headlights, brake lights and a faint self-light on actors, multiplied over the scene
  if (L.lit && !L.flat) {   // (Z217: by day too while the light is tinted — a sunset, a dawn, the rain; Z330: L.flat — the rain's tint flat, view_weather.js)
    const s2 = 0.5, LX = (wx) => X(wx) * s2, LY = (wy) => Y(wy) * s2;
    lg.globalCompositeOperation = 'source-over'; lg.fillStyle = L.fill; lg.fillRect(0, 0, LC.width, LC.height);
    lg.globalCompositeOperation = 'lighter';
    if (L.lamps) for (const l of LAMPS) if (l.x > vx0 && l.x < vx1 && l.y > vy0 && l.y < vy1) { glow(LX(l.x), LY(l.y), 2.6 * sc * s2, MAT.lamp, 0.62);   // (Z217: lit at dusk)
      if (L.wet > 0) lampMirror(LX, LY, l, sc * s2, L.wet); }   // Z218: mirrored on the wet ground
    R.LX = LX; R.LY = LY; R.s2 = s2; LAYER.run(R, 5000, 6000);   // the water's glints, the rail's, the bay's and the base's lights (layer_5xxx_*)
    for (const { V, i, x, y, hd, hid } of vpose) { if (hid || x < vx0 - 4 || x > vx1 + 4 || y < vy0 - 4 || y > vy1 + 4) continue;   // (Z157: hid — in its bay)
      const a = hd * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, lit = (!VP().foot && V === VP().car) || V.st.v > 0.01
        || (MAPCAP.airfield && typeof airLit === 'function' && airLit(V));   // Z277: the evening meet's cars (view_airfield.js)
      if (V.t.boat) { boatLights(LX, LY, x, y, f, r, hl, V.t.W / 2, sc * s2); continue; }   // Z94: navigation lights, not headlights (view_crane.js)
      glow(LX(x), LY(y), 0.9 * sc * s2, MAT.head, 0.22);
      if (lit) { const n0 = [x + f[0] * hl, y + f[1] * hl], tip = [x + f[0] * (hl + 4.2), y + f[1] * (hl + 4.2)];
        const gr = lg.createLinearGradient(LX(n0[0]), LY(n0[1]), LX(tip[0]), LY(tip[1])); gr.addColorStop(0, rgba(MAT.head, 0.55)); gr.addColorStop(1, rgba(MAT.head, 0));
        lg.fillStyle = gr; lg.beginPath(); for (const [px, py] of beamShape(x, y, n0, tip, r)) lg.lineTo(LX(px), LY(py)); lg.closePath(); lg.fill();   // Z133: not through walls
        if (V === W.players[0].car && !VP().foot && (lastCtl.brake || (V.at ? V.at.bp > 0 || !!V.at.ah : lastCtl.back))) glow(LX(x - f[0] * hl), LY(y - f[1] * hl), 0.7 * sc * s2, MAT.tail, 0.7); }
      if (carLook(V) && V.state !== 'wreck' && (lit || carBrakes(V, W.cycle))) glow(LX(x - f[0] * hl), LY(y - f[1] * hl), 0.4 * sc * s2, MAT.tail, carBrakes(V, W.cycle) ? 0.5 : 0.18); }
      // Z166: an ordinary car's tail lamps — running at night, bright when it brakes
    W.peds.forEach((p) => { if (p.mode !== 'dead' && p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1) glow(LX(p.x), LY(p.y), 0.35 * sc * s2, MAT.head, 0.25); });
    for (const s of W.shots || []) if (WEAPON[s.w].kind !== 'bullet') glow(LX(s.x), LY(s.y), 0.9 * sc * s2, [255, 160, 70], 0.45);
    for (const V of W.veh) if ((V.svc && V.svc.phase !== 'back' && !V.svc.job && !V.svc.ev) && !(GATES.on && gateInside(W, V))   // (Z157: not from behind a shut door)
      && V.st.x > vx0 && V.st.x < vx1 && V.st.y > vy0 && V.st.y < vy1 && Math.floor(W.cycle / 4) % 2)
      glow(LX(V.st.x), LY(V.st.y), 1.2 * sc * s2, V.t.fire ? [255, 70, 60] : [80, 130, 255], 0.45);   // K24: units on a call
    for (const V of W.veh) if (((V.cop && V.cop.mode === 'chase') || (VP().sirenOn && !VP().foot && V === VP().car) || V.lightsT > 0)
      && !(GATES.on && gateInside(W, V)) && V.st.x > vx0 && V.st.x < vx1 && V.st.y > vy0 &&
      V.st.y < vy1) glow(LX(V.st.x), LY(V.st.y), 1.3 * sc * s2, Math.floor(W.cycle / 4) % 2 ? [255, 70, 60] : [80, 130, 255], 0.45);   // police lights
    for (const V of W.veh) if (V.onFire > 0) glow(LX(V.st.x), LY(V.st.y), (0.8 + 1.4 * V.onFire / FIRE.boom) * sc * s2, [255, 140, 50], 0.3 + 0.4 * V.onFire / FIRE.boom);   // Z83
    for (const V of W.veh) if (V.flameT > 0 || V.burnT > 0) glow(LX(V.st.x), LY(V.st.y), (V.flameT > 0 ? 2.4 : 1.2) * sc * s2, [255, 150, 60], (V.flameT > 0 ? 0.7 : 0.35) + 0.15 * Math.sin(W.cycle));
    for (const q of W.flashes || []) glow(LX(q.x), LY(q.y), q.r * sc * s2, [255, 200, 120], q.a);
    LAYER.run(R, 6000, 7000);   // Z157: a moving door's lamp (view_gates.js)
    if (W.draw && !MAPCAP.city && gatesDown(W) && Math.floor(W.cycle / 8) % 2)
      for (const [gx, gy] of [[drawX() + ROAD / 2, RIVER.y0 - DRAW.gate], [drawX() - ROAD / 2, RIVER.y1 + DRAW.gate]]) glow(LX(gx), LY(gy), 0.9 * sc * s2, [255, 60, 40], 0.5);   // M3
    for (const V of W.veh) if (V.alarmT > 0 && Math.floor(W.cycle / 6) % 2 === 0) glow(LX(V.st.x), LY(V.st.y), 1.1 * sc * s2, [255, 170, 70], 0.4);   // K23
    for (const s of W.sparks) glow(LX(s.x), LY(s.y), 0.35 * sc * s2, [255, 200, 120], 0.5 * (1 - s.t / 9));
    g.save(); g.globalCompositeOperation = 'multiply'; if (port) g.drawImage(LC, 0, 0, Math.max(1, Wd >> 1), Math.max(1, Hd >> 1), 0, 0, Wd, Hd);
    else g.drawImage(LC, 0, 0, Wd, Hd); g.restore();   // (S8: a half of the screen lights its own part of the layer)
    if (L.grain) { g.save(); g.globalAlpha = 0.07; g.globalCompositeOperation = 'overlay';   // (Z330: L.grain — none in the day's rain)
      PAT.grain.setTransform(new DOMMatrix().translate((W.cycle * 37) % 192, (W.cycle * 53) % 192)); g.fillStyle = PAT.grain; g.fillRect(0, 0, Wd, Hd); g.restore(); }
  }
  LAYER.run(R, 7000, 9000);   // Z218: the rain's streaks over the lit picture (view_weather.js); Z239: the viewer in the sewer (view_sewer.js)
  if (!bare) drawOverlays({ Wd, Hd, P, X, Y, ax, ay, bx, by, cx, cy, h, E, proj, sc, vx0, vx1, vy0, vy1, vpose, alpha });   // 7. overlays (view_hud.js; the rail: alpha)
  if (port) g.restore();
}
