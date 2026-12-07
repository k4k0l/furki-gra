// furki sandbox — rendering: ground, shadows, actors, perspective buildings, sodium lighting, grain, overlays.
const LC = document.createElement('canvas'), lg = LC.getContext('2d');
function fit() { const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
  LC.width = Math.max(1, cv.width >> 1); LC.height = Math.max(1, cv.height >> 1); }
const lerp = (a, b, t) => a + (b - a) * t;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function glow(x, y, r, col, a) { const gr = lg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.45, rgba(col, a * 0.35)); gr.addColorStop(1, rgba(col, 0)); lg.fillStyle = gr; lg.fillRect(x - r, y - r, 2 * r, 2 * r); }
let VIEW = null;   // MP1 S7: whose picture this is — the viewer (the page's player unless draw is told otherwise)
const VP = () => VIEW || W.players[0];
try { const z = JSON.parse(localStorage.getItem('furki.zoom')), q = new URLSearchParams(location.search);   // Z162: the viewer's ODDALENIE (view_title.js)
  if (VIEWF.opts.includes(z) && !q.has('test') && !q.has('panel')) VIEWF.f = z; } catch (e) { VIEWF.f = VIEWF.def; }   // (both pages; the probes: the default)
const lastViews = {};   // S8: each viewer's last frame (the split screen, its probe)
function draw(alpha, viewer, port) {   // S8: port — a part of the canvas { x, w } (the split screen); none: all of it
  VIEW = viewer || null;
  const Wd = port ? port.w : cv.width, Hd = cv.height, P0 = prevPose || pose(); if (Wd < 2 || Hd < 2) return;
    // not laid out yet (width 0 made the view endless and the dash loops below never ended: a frozen tab)
  const PV = P0.players && P0.players[VP().id], P = PV ? { ...P0, foot: PV.foot, cam: PV.cam } : P0;   // S8: the viewer's own pose a step ago
  if (port) { g.save(); g.beginPath(); g.rect(port.x, 0, port.w, Hd); g.clip(); g.translate(port.x, 0); }
  const useCam = document.getElementById('opt-cam').checked;
  const h = useCam ? viewH(lerp(P.cam.h, VP().cam.h, alpha), VIEWF.f) : 1.6;   // Z162: the measured zoom, drawn with the viewer's F (model.js viewH)
  let ax, ay; const AT = typeof window !== 'undefined' && window.ATTRACT;   // Z120: the title's attract mode
  if (AT && AT.V && W.veh.includes(AT.V)) { const a = AT.V.st, b = AT.V.pv || { x: a.x, y: a.y }; ax = lerp(b.x, a.x, alpha); ay = lerp(b.y, a.y, alpha); }
  else if (VP().gadget) { const G = VP().gadget; ax = lerp(G.px ?? G.x, G.x, alpha); ay = lerp(G.py ?? G.y, G.y, alpha); }   // Z189: the camera on the drone / RC car
  else if (VP().foot) { const fp = P.foot || VP().foot; ax = lerp(fp.x, VP().foot.x, alpha); ay = lerp(fp.y, VP().foot.y, alpha); }
  else { const V = VP().car, a = V.st, b = V.pv || { x: a.x, y: a.y }; ax = lerp(b.x, a.x, alpha); ay = lerp(b.y, a.y, alpha); }
  const me0 = posOf(W, VP());
  const rum = VP().car && !VP().foot ? rumbleOf(VP().car.st.v) : 0;   // Z118: the rumble at speed (model.js)
  const boom = W.shake > 0 ? W.shake * 0.012 : 0; let cx = ax + (useCam ? lerp(P.cam.LE, VP().cam.LE, alpha) : 0), cy = ay + (useCam ? lerp(P.cam.LN, VP().cam.LN,
    alpha) : 0);
  const clk = typeof window !== 'undefined' && window.RUMBLE_T ? window.RUMBLE_T() : (W.cycle || 0) - 1 + alpha;   // (the network guest: its own clock — v160 review)
  const tw = clk / RUMBLE_KNOT, tb = clk;   // Z146: on the screen and smooth — the rumble's knot every 3 steps, a blow's every step
  const wx0 = (rum ? wobble(tw, 1) * rum : 0) + (boom ? wobble(tb, 3) * boom : 0), wy0 = (rum ? wobble(tw, 2) * rum : 0) + (boom ? wobble(tb, 4) * boom : 0);
  [cx, cy] = craneView(cx, cy);   // Z77: in the crane cabin the camera follows the magnet
  const sc = Wd / (5.9 * h), X = (wx) => (wx - cx - wx0) * sc + Wd / 2, Y = (wy) => -(wy - cy - wy0) * sc + Hd / 2;
  const E = PERSP.E, [ex, ey] = eyeFoot(cx, cy, E, h);   // Z132: the original's eye, the same at every zoom (model.js PERSP); Z118, Z162: its foot
  const proj = (wx, wy, H) => { const [px, py] = projAt(ex, ey, E, wx, wy, H); return [X(px), Y(py)]; };
  const at = (z) => { if (!z) return [X, Y, sc]; const s = persS(E, z); return [(wx) => X(ex + (wx - ex) * s), (wy) => Y(ey + (wy - ey) * s), sc * s]; };   // Z105: draw at level z
  lastView = { cx, cy, sc, E, Wd, Hd, ex, ey }; lastViews[VP().id] = lastView;
  const vx0 = cx - Wd / sc / 2 - 3, vx1 = cx + Wd / sc / 2 + 3, vy0 = cy - Hd / sc / 2 - 3, vy1 = cy + Hd / sc / 2 + 3;
  const vis = (R) => !(R.x1 < vx0 || R.x0 > vx1 || R.y1 < vy0 || R.y0 > vy1);
  const rect = (R) => g.fillRect(X(R.x0), Y(R.y1), (R.x1 - R.x0) * sc, (R.y1 - R.y0) * sc);
  const anchor = (pat, px) => { pat.setTransform(new DOMMatrix().translate(X(0), Y(0)).scale(sc / px)); return pat; };
  const L = dayLight(W, alpha), dk = L.dk;   // Z216, Z217 (view_clock.js): the light from the clock — sunset, night, dawn; frozen: the night switch as before
  const R = { Wd, Hd, P, h, ax, ay, me0, cx, cy, sc, X, Y, E, ex, ey, proj, at, vx0, vx1, vy0, vy1, vis, rect, anchor, alpha, dk, shk: L.shk, L };   // MP1 S7: the
  // frame's context for the drawing stages (Z166: dk — the night, for the cars' lamps; Z217: shk — the shadows' length; Z218: L.rain, L.wet)
  drawGround(R);   // 1–3: ground, shadows, marks and bodies (view_ground.js)
  if (L.wet > 0) drawWet(R);   // Z218: wet ground, puddles, the drops' rings (view_weather.js)
  if (typeof drawSky === 'function') drawSky(R, 'shadow');   // Z196: a flock's shadows on the ground (view_sky.js)
  if (typeof drawGadgetsLow === 'function') drawGadgetsLow(R);   // Z189: RC cars (under the cars), the drone's shadow (view_gadgets.js)
  const vpose = drawActors(R);   // 4: pedestrians and vehicles (view_actors.js)
  if (CITYCOAST) drawDust(R);   // Z188: a dust cloud behind a car on the beach's sand (view_coast.js)
  if (L.wet > 0) drawSplash(R, vpose);   // Z218: spray from the wheels in a puddle
  drawBuildings(R);   // 5: the buildings (view_build.js)
  if (BAY) drawBayHigh(R);   // Z3 (zatoka): the gantry crane over its yard (view_bay.js)
  if (typeof drawSky === 'function') drawSky(R, 'birds');   // Z196: the flock high above (view_sky.js)
  if (typeof drawGadgetsHigh === 'function') drawGadgetsHigh(R);   // Z189: the drone over the roofs, its grenades falling, the pilot's bar
  // 6. light: sodium lamps, headlights, brake lights and a faint self-light on actors, multiplied over the scene
  if (L.lit) {   // (Z217: by day too while the light is tinted — a sunset, a dawn, the rain)
    const s2 = 0.5, LX = (wx) => X(wx) * s2, LY = (wy) => Y(wy) * s2;
    lg.globalCompositeOperation = 'source-over'; lg.fillStyle = L.fill; lg.fillRect(0, 0, LC.width, LC.height);
    lg.globalCompositeOperation = 'lighter';
    if (L.lamps) for (const l of LAMPS) if (l.x > vx0 && l.x < vx1 && l.y > vy0 && l.y < vy1) { glow(LX(l.x), LY(l.y), 2.6 * sc * s2, MAT.lamp, 0.62);   // (Z217: lit at dusk)
      if (L.wet > 0) lampMirror(LX, LY, l, sc * s2, L.wet); }   // Z218: mirrored on the wet ground
    waterGlints(R, LX, LY, s2);   // Z187: the lamps' amber glints on the water at night (view_perlin.js)
    if (CITY && RAIL) railLights(R, s2);   // v118: the rail's platforms and trains (view_rail.js)
    if (BAY) bayLights(R, s2);   // Z3 (zatoka): the lighthouse's beam, the crane's and the ship's lamps (view_bay.js)
    for (const { V, i, x, y, hd, hid } of vpose) { if (hid || x < vx0 - 4 || x > vx1 + 4 || y < vy0 - 4 || y > vy1 + 4) continue;   // (Z157: hid — in its bay)
      const a = hd * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, lit = (!VP().foot && V === W.players[0].car) || V.st.v > 0.01;
      if (V.t.boat) { boatLights(LX, LY, x, y, f, r, hl, V.t.W / 2, sc * s2); continue; }   // Z94: navigation lights, not headlights (view_crane.js)
      glow(LX(x), LY(y), 0.9 * sc * s2, MAT.head, 0.22);
      if (lit) { const n0 = [x + f[0] * hl, y + f[1] * hl], tip = [x + f[0] * (hl + 4.2), y + f[1] * (hl + 4.2)];
        const gr = lg.createLinearGradient(LX(n0[0]), LY(n0[1]), LX(tip[0]), LY(tip[1])); gr.addColorStop(0, rgba(MAT.head, 0.55)); gr.addColorStop(1, rgba(MAT.head, 0));
        lg.fillStyle = gr; lg.beginPath(); for (const [px, py] of beamShape(x, y, n0, tip, r)) lg.lineTo(LX(px), LY(py)); lg.closePath(); lg.fill();   // Z133: not through walls
        if (V === W.players[0].car && !VP().foot && (lastCtl.brake || lastCtl.back)) glow(LX(x - f[0] * hl), LY(y - f[1] * hl), 0.7 * sc * s2, MAT.tail, 0.7); }
      if (carLook(V) && V.state !== 'wreck' && (lit || carBrakes(V, W.cycle))) glow(LX(x - f[0] * hl), LY(y - f[1] * hl), 0.4 * sc * s2, MAT.tail, carBrakes(V, W.cycle) ? 0.5 : 0.18); }
      // Z166: an ordinary car's tail lamps — running at night, bright when it brakes
    W.peds.forEach((p) => { if (p.mode !== 'dead' && p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1) glow(LX(p.x), LY(p.y), 0.35 * sc * s2, MAT.head, 0.25); });
    for (const s of W.shots || []) if (WEAPON[s.w].kind !== 'bullet') glow(LX(s.x), LY(s.y), 0.9 * sc * s2, [255, 160, 70], 0.45);
    for (const V of W.veh) if ((V.svc && V.svc.phase !== 'back') && !(GATES.on && gateInside(W, V))   // (Z157: not from behind a shut door)
      && V.st.x > vx0 && V.st.x < vx1 && V.st.y > vy0 && V.st.y < vy1 && Math.floor(W.cycle / 4) % 2)
      glow(LX(V.st.x), LY(V.st.y), 1.2 * sc * s2, V.t.fire ? [255, 70, 60] : [80, 130, 255], 0.45);   // K24: units on a call
    for (const V of W.veh) if (((V.cop && V.cop.mode === 'chase') || (VP().sirenOn && !VP().foot && V === VP().car) || V.lightsT > 0)
      && !(GATES.on && gateInside(W, V)) && V.st.x > vx0 && V.st.x < vx1 && V.st.y > vy0 &&
      V.st.y < vy1) glow(LX(V.st.x), LY(V.st.y), 1.3 * sc * s2, Math.floor(W.cycle / 4) % 2 ? [255, 70, 60] : [80, 130, 255], 0.45);   // police lights
    for (const V of W.veh) if (V.onFire > 0) glow(LX(V.st.x), LY(V.st.y), (0.8 + 1.4 * V.onFire / FIRE.boom) * sc * s2, [255, 140, 50], 0.3 + 0.4 * V.onFire / FIRE.boom);   // Z83
    for (const V of W.veh) if (V.flameT > 0 || V.burnT > 0) glow(LX(V.st.x), LY(V.st.y), (V.flameT > 0 ? 2.4 : 1.2) * sc * s2, [255, 150, 60], (V.flameT > 0 ? 0.7 : 0.35) + 0.15 * Math.sin(W.cycle));
    for (const q of W.flashes || []) glow(LX(q.x), LY(q.y), q.r * sc * s2, [255, 200, 120], q.a);
    gateLights(proj, ey, s2, sc);   // Z157: a moving door's lamp (view_gates.js)
    if (W.draw && !CITY && gatesDown(W) && Math.floor(W.cycle / 8) % 2)
      for (const [gx, gy] of [[drawX() + ROAD / 2, RIVER.y0 - DRAW.gate], [drawX() - ROAD / 2, RIVER.y1 + DRAW.gate]]) glow(LX(gx), LY(gy), 0.9 * sc * s2, [255, 60, 40], 0.5);   // M3
    for (const V of W.veh) if (V.alarmT > 0 && Math.floor(W.cycle / 6) % 2 === 0) glow(LX(V.st.x), LY(V.st.y), 1.1 * sc * s2, [255, 170, 70], 0.4);   // K23
    for (const s of W.sparks) glow(LX(s.x), LY(s.y), 0.35 * sc * s2, [255, 200, 120], 0.5 * (1 - s.t / 9));
    g.save(); g.globalCompositeOperation = 'multiply'; if (port) g.drawImage(LC, 0, 0, Math.max(1, Wd >> 1), Math.max(1, Hd >> 1), 0, 0, Wd, Hd);
    else g.drawImage(LC, 0, 0, Wd, Hd); g.restore();   // (S8: a half of the screen lights its own part of the layer)
    g.save(); g.globalAlpha = 0.07; g.globalCompositeOperation = 'overlay'; PAT.grain.setTransform(new DOMMatrix().translate((W.cycle * 37) % 192, (W.cycle * 53) % 192));
    g.fillStyle = PAT.grain; g.fillRect(0, 0, Wd, Hd); g.restore();
  }
  if (L.rain > 0) drawRain(R);   // Z218: the drops' streaks over the lit picture (view_weather.js)
  drawOverlays({ Wd, Hd, P, X, Y, ax, ay, cx, cy, h, E, proj, sc, vx0, vx1, vy0, vy1, vpose, alpha });   // 7. overlays (view_hud.js; the rail: alpha)
  if (port) g.restore();
}
