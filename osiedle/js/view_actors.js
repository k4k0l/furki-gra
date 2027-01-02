// @furki rank=1550 view
// furki sandbox — pedestrians and vehicles, you among them (MP1 S7: moved out of render.js draw(); the same code, given the frame's context R)
// Z169 (OWN): a person's step follows how fast he goes — his last step (p.vx, p.vy: the host's step, a guest's frames, replicate.mjs).
// The phase runs on by the speed: at the median walk 0.065 b/step the old 1.7 rad a step (the same look), slower for a pensioner, faster
// for a runner (cadence ∝ speed^0.7), the stride (the body's stretch) with the speed; standing still — no step; from 0.085 he runs: arms.
const GAIT = new WeakMap(), GAITK = { v0: 0.065, w0: 1.7, a0: 0.015, still: 0.004, run: 0.085, arm: 0.07, ampLo: 0.6, ampHi: 1.8 };
function pedGait(p, c, alpha, k) {   // → { bob, run, swing, w } at step c (+ alpha of the next): w — radians a step
  const v = Math.min(0.2, Math.hypot(p.vx || 0, p.vy || 0)), w = v < GAITK.still ? 0 : GAITK.w0 * Math.pow(v / GAITK.v0, 0.7);
  let s = GAIT.get(p); if (!s) GAIT.set(p, (s = { ph: k * 3 * GAITK.w0, c }));
  if (c !== s.c) { s.ph += w * Math.min(4, Math.max(0, c - s.c)); s.c = c; }   // (a frame lost or a jump back: at most 4 steps on)
  const ph = s.ph + w * (alpha || 0), amp = w ? GAITK.a0 * Math.min(GAITK.ampHi, Math.max(GAITK.ampLo, v / GAITK.v0)) : 0;
  return { bob: Math.sin(ph) * amp, run: v >= GAITK.run, swing: Math.sin(ph), w }; }
function drawRunArms(g, sc, col, ink, swing) {   // two arms swinging against each other along his way (forward: −y in his frame)
  g.strokeStyle = col; g.lineWidth = Math.max(2, 0.03 * sc); g.beginPath(); g.fillStyle = ink;
  for (const s of [-1, 1]) { g.moveTo(s * 0.06 * sc, 0); g.lineTo(s * 0.11 * sc, -s * swing * GAITK.arm * sc); } g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.11 * sc, -s * swing * GAITK.arm * sc, Math.max(1.5, 0.022 * sc), 0, Math.PI * 2); g.fill(); } }
function drawActors(R) {
  const { Wd, Hd, P, h, ax, ay, me0, cx, cy, sc, X, Y, E, proj, at, vx0, vx1, vy0, vy1, vis, rect, anchor, alpha } = R;
  // 4. pedestrians and vehicles (ground level, before the buildings so roofs and overhangs can hide them)
  { const Mg = W.magnet; if (Mg && Mg.x > vx0 && Mg.x < vx1 && Mg.y > vy0 && Mg.y < vy1) { const r = (0.35 + 0.25 * Mg.h) * sc;
    g.fillStyle = `rgba(10,8,6,${(0.55 - 0.25 * Mg.h).toFixed(2)})`; g.beginPath(); g.ellipse(X(Mg.x + 0.3 * Mg.h), Y(Mg.y - 0.3 * Mg.h), r, r * 0.8, 0, 0, Math.PI * 2); g.fill();
      } }   // K26: the magnet's shadow (smaller and darker as it comes down)
  for (const b of W.concrete || []) { if (b.x < vx0 - 1 || b.x > vx1 + 1 || b.y < vy0 - 1 || b.y > vy1 + 1) continue; const wet = b.wet > 0;
    if (b.puddle) { g.fillStyle = wet ? 'rgba(150,146,138,0.55)' : 'rgba(176,170,160,0.45)'; g.beginPath(); g.arc(X(b.x), Y(b.y), b.r * sc, 0, Math.PI * 2); g.fill();
      }   // K36: a puddle with a thinner rim, a strip
    g.fillStyle = wet ? 'rgba(120,118,112,0.9)' : 'rgba(168,162,150,0.8)'; g.beginPath(); g.arc(X(b.x), Y(b.y), (b.puddle ? b.r * 0.7 : b.r) * sc, 0, Math.PI * 2); g.fill(); }
  for (const p of W.prints || []) { if (p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue; g.fillStyle = 'rgba(60,56,50,0.7)'; const r = p.k === 'wheel' ? 0.05 : 0.025;
    g.fillRect(X(p.x) - r * sc, Y(p.y) - r * sc, 2 * r * sc, 2 * r * sc); }   // K35: prints in the concrete
  // K6: steps in the quay
  for (const l of W.landings || []) { if (l.x < vx0 || l.x > vx1 || l.y < vy0 - 1 || l.y > vy1 + 1) continue;
    if (LADDERS.on) { drawQuayLadder(g, proj, l.x, l.y, true, -l.side, R.ex, R.ey, sc); continue; }   // Z210: a ladder in the wall (view_water.js)
    g.fillStyle = '#8f8676'; for (let k = 0; k < 3; k++) { const [X, Y,
    sc] = at(-0.3 * (k + 1)); g.fillRect(X(l.x - 0.3), Y(l.y + l.side * (0.08 + k * 0.12)) - 1, 0.6 * sc, Math.max(2, 0.06 * sc)); } }
  // K6: a jetty
  for (const j of W.jetties || []) { if (j.x < vx0 - 2 || j.x > vx1 + 2) continue; const [X, Y, sc] = at(-0.6), y0 = j.y > RIVER.y1 - 1 ? RIVER.y1 : RIVER.y0; g.fillStyle = '#7a5a3a';
    if (j.pier) { const q = j.pier; g.fillRect(X(q.x0), Y(q.y1), (q.x1 - q.x0) * sc, (q.y1 - q.y0) * sc); continue; }   // Z117 slice 7: the town's pier along its quay
    g.fillRect(X(j.x - 0.8), Math.min(Y(y0), Y(j.y + (j.y > y0 ? 0.25 : -0.25))), 1.6 * sc, Math.abs(Y(y0) - Y(j.y + (j.y > y0 ? 0.25 : -0.25)))); }
  if (W.ferry && DECK) { const [X, Y, sc] = at(LEVEL.ferry), F = W.ferry, D = DECK; g.fillStyle = '#56524c'; g.fillRect(X(D.x0), Y(D.y1), (D.x1 - D.x0) * sc, (D.y1 - D.y0) * sc);   // K5: the deck
    if (FX.ax === 'x') { const t = Math.max(2, 0.06 * sc); g.fillStyle = '#c98a2e'; g.fillRect(X(D.x0), Y(D.y1), (D.x1 - D.x0) * sc, t); g.fillRect(X(D.x0), Y(D.y0) - t, (D.x1 - D.x0) * sc, t);
      for (const s of [-1, 1]) { const open = F.phase === 'dock' && F.side === s, ex = s < 0 ? D.x0 : D.x1; g.fillStyle = open ? '#8d877c' : '#c98a2e';   // v64: the town's
        if (open) g.fillRect(X(s < 0 ? ex - 0.25 : ex), Y(D.y1 - 0.15), 0.25 * sc, (D.y1 - D.y0 - 0.3) * sc); else g.fillRect(X(ex) - t / 2, Y(D.y1), t, (D.y1 - D.y0) * sc); } }   // ferry, along x
    else {
    g.fillStyle = '#3e3b37'; for (let k = 1; k < 6; k++) g.fillRect(X(D.x0 + k * (D.x1 - D.x0) / 6), Y(D.y1), Math.max(1, 0.02 * sc), (D.y1 - D.y0) * sc);
    g.fillStyle = '#c98a2e'; g.fillRect(X(D.x0), Y(D.y1), Math.max(2, 0.06 * sc), (D.y1 - D.y0) * sc); g.fillRect(X(D.x1) - Math.max(2, 0.06 * sc), Y(D.y1), Math.max(2, 0.06 * sc),
      (D.y1 - D.y0) * sc);   // rails
    for (const s of [-1, 1]) { const open = F.phase === 'dock' && F.side === s, ey = s < 0 ? D.y0 : D.y1; g.fillStyle = open ? '#8d877c' : '#c98a2e';
      if (open) g.fillRect(X(D.x0 + 0.15), Y(s < 0 ? ey : ey + 0.25), (D.x1 - D.x0 - 0.3) * sc, 0.25 * sc); else g.fillRect(X(D.x0), Y(ey) - Math.max(2, 0.05 * sc) / 2, (D.x1 - D.x0) * sc,
        Math.max(2, 0.05 * sc)); }   // a ramp: down onto the quay, or up (a wall)
    }
    if ((F.phase === 'dock' && F.t > FERRY.dock - FERRY.warn) || F.phase === 'cross') { if (W.cycle % 20 < 10) { g.fillStyle = '#ffb347'; for (const [x, y] of [[D.x0, D.y0], [D.x1, D.y0],
      [D.x0, D.y1], [D.x1, D.y1]]) { g.beginPath(); g.arc(X(x), Y(y), Math.max(2, 0.07 * sc), 0, Math.PI * 2); g.fill(); } } } }   // blinking before and while it sails
  for (const s of W.shards || []) { if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1) continue; g.fillStyle = s.glass ? 'rgba(210,240,250,0.85)' : '#6a6f73'; g.beginPath();
    g.moveTo(X(s.x + Math.cos(s.a) * s.r), Y(s.y + Math.sin(s.a) * s.r)); g.lineTo(X(s.x + Math.cos(s.a + 2.3) * s.r), Y(s.y + Math.sin(s.a + 2.3) * s.r));
      g.lineTo(X(s.x + Math.cos(s.a + 4.1) * s.r * 0.6), Y(s.y + Math.sin(s.a + 4.1) * s.r * 0.6)); g.fill(); }   // K7: shards and bits of the gate
  for (const k of W.broken || []) { const F = k.F; g.fillStyle = '#2a2622'; g.fillRect(X(F.x0), Y(F.y1), Math.max(2, (F.x1 - F.x0) * sc), Math.max(3, 0.12 * sc)); g.fillRect(X(F.x0),
    Y(F.y0) - Math.max(3, 0.12 * sc), Math.max(2, (F.x1 - F.x0) * sc), Math.max(3, 0.12 * sc)); }   // K7: the empty frame
  // K6: drifting bodies
  for (const b of W.floaters || []) { if (b.x < vx0 || b.x > vx1 || b.y < vy0 || b.y > vy1) continue; const [X, Y, sc] = at(LEVEL.water); g.fillStyle = MAT.ped[b.col] || '#888'; g.globalAlpha = 0.7;
    g.beginPath(); g.ellipse(X(b.x), Y(b.y), 0.1 * sc, 0.06 * sc, 0.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  for (const P of W.patches || []) { if (P.x < vx0 || P.x > vx1 || P.y < vy0 || P.y > vy1) continue; g.fillStyle = 'rgba(205,196,176,0.45)'; g.fillRect(X(P.x - 0.9), Math.min(Y(P.y - 0.5),
    Y(P.y + 0.5)), 1.8 * sc, sc); }   // K31: a mended patch (lighter)
  for (const c of W.cracks || []) { if (c.x < vx0 || c.x > vx1 || c.y < vy0 || c.y > vy1) continue; g.save(); g.translate(X(c.x), Y(c.y)); g.rotate(c.h * D2R);
    g.strokeStyle = 'rgba(30,22,16,0.85)'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(-0.22 * sc, 0); g.lineTo(-0.07 * sc, 0.06 * sc); g.lineTo(0.05 * sc, -0.05 * sc);
      g.lineTo(0.22 * sc, 0.03 * sc); g.moveTo(0.05 * sc, -0.05 * sc); g.lineTo(0.09 * sc, -0.18 * sc); g.stroke(); g.restore(); }   // K31: cracked slabs
  for (const J of W.junk || []) { if (J.x < vx0 || J.x > vx1 || J.y < vy0 || J.y > vy1) continue; g.save(); g.translate(X(J.x), Y(J.y)); g.rotate(J.h * D2R);
    if (W.magnet && W.magnet.load && W.magnet.load.junk === J) g.scale(1 + 0.25 * W.magnet.h, 1 + 0.25 * W.magnet.h);
      /* K26: up on the magnet, nearer the camera */ g.fillStyle = '#3a3330'; g.fillRect(-0.25 * sc, -0.5 * sc, 0.5 * sc, 1.0 * sc); g.fillStyle = '#5a4a40'; g.fillRect(-0.2 * sc, -0.3 * sc,
        0.4 * sc, 0.5 * sc); g.restore(); }   // K29: the scrapyard pile
  if (W.works && W.works.wetT > 0) { const Wk = W.works, wet = Math.min(1, Wk.wetT / 600); for (let y = Wk.y0 + 0.25; y < Wk.y1 - 0.2;
    y += 0.4) { g.fillStyle = `rgba(250,244,228,${(0.55 + 0.35 * wet).toFixed(2)})`; rect({ x0: Wk.x0, x1: Wk.x1, y0: y, y1: y + 0.2 }); }   // K32: wet zebra paint
    g.fillStyle = `rgba(255,255,255,${(0.25 * wet).toFixed(2)})`; rect({ x0: Wk.x0, x1: Wk.x1, y0: Wk.y0, y1: Wk.y1 }); }
  if (W.asph && W.asph.softT > 0) { const A = W.asph; g.fillStyle = 'rgba(18,16,15,0.78)'; rect({ x0: A.x0, x1: A.x1, y0: A.y0, y1: A.y1 }); g.fillStyle = 'rgba(255,220,170,0.06)';
    rect({ x0: A.x0, x1: A.x1, y0: A.y0 + 0.1, y1: A.y0 + 0.3 }); }   // K33: fresh asphalt
  for (const m of W.ruts || []) { if (m.x < vx0 || m.x > vx1 || m.y < vy0 || m.y > vy1) continue; g.save(); g.translate(X(m.x), Y(m.y)); g.rotate(m.h * D2R);
    g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(-0.04 * sc, -0.1 * sc, 0.08 * sc, 0.2 * sc); g.restore(); }   // K33: ruts
  for (const m of W.marks || []) { if (m.x < vx0 || m.x > vx1 || m.y < vy0 || m.y > vy1) continue; const age = W.cycle - m.t, a = m.a * Math.max(0, 1 - age / PAINT.fade);
    if (a < 0.03) continue;   // K32: paint tracks
    g.save(); g.translate(X(m.x), Y(m.y)); g.rotate(m.h * D2R); g.fillStyle = `rgba(245,236,214,${(0.75 * a).toFixed(2)})`; g.fillRect(-0.035 * sc, -0.09 * sc, 0.07 * sc,
      m.slip ? 0.22 * sc : 0.16 * sc); g.restore(); }
  for (const s of W.stops || []) { if (s.pks || s.px < vx0 || s.px > vx1 || s.py < vy0 || s.py > vy1) continue; const ox = -s.nx * 0.2, oy = -s.ny * 0.2;
    // K13: a bus stop (shelter on the kerb side of the waiting spot + sign)
    g.fillStyle = 'rgba(40,52,60,0.85)'; rect({ x0: s.px + ox - (s.ny ? 0.55 : 0.08), x1: s.px + ox + (s.ny ? 0.55 : 0.08), y0: s.py + oy - (s.nx ? 0.55 : 0.08),
      y1: s.py + oy + (s.nx ? 0.55 : 0.08) });
    g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(X(s.x + s.nx * 0.8), Y(s.y + s.ny * 0.8), 0.09 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1b1714';
      g.font = `800 ${Math.max(8, Math.round(sc * 0.12))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('A', X(s.x + s.nx * 0.8), Y(s.y + s.ny * 0.8) + sc * 0.04); g.textAlign = 'left'; }
  for (const q of W.splats || []) { if (q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue;   // K19: melon splats, crate splinters, rings where something sank
    if (q.ripple != null) { const [X, Y, sc] = at(LEVEL.water), t = W.cycle - q.ripple; if (t < 60) { g.strokeStyle = `rgba(220,235,240,${(0.6 - t / 100).toFixed(2)})`; g.lineWidth = 1; g.beginPath();
      g.arc(X(q.x), Y(q.y), (0.1 + t * 0.01) * sc, 0, Math.PI * 2); g.stroke(); } continue; }
    if (q.melon) { drawMelonSplat(g, X(q.x), Y(q.y), q.r * sc, q); continue; }   // Z81
    g.fillStyle = q.col; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rr = q.r * (0.55 + 0.45 * ((k * 7.7) % 1)); g.lineTo(X(q.x + Math.cos(a) * rr),
      Y(q.y + Math.sin(a) * rr)); } g.closePath(); g.fill();
    if (q.slats) { g.fillStyle = '#c08a4a'; for (let k = 0; k < 4; k++) { g.save(); g.translate(X(q.x + Math.cos(k * 1.9) * 0.2), Y(q.y + Math.sin(k * 1.9) * 0.2)); g.rotate(k * 0.9);
      g.fillRect(-0.1 * sc, -0.02 * sc, 0.2 * sc, 0.04 * sc); g.restore(); } } }
  if (!MAPCAP.city) drawRaisedBridge(g, proj, cx, sc, vy0, vy1, anchor(PAT.asphalt, 64));   // Z106: the west bridge on its ramps (view_levels.js)
  // Z63: people after the ground layer and the ferry deck (passengers used to vanish under the deck while it crossed)
  const late = [], drawPed = (p, k) => {   // one person (Z149: an officer in a tackle, or by a player on foot, waits for the players — copOver)
    const pp = p.pv || [p.x, p.y], px = lerp(pp[0], p.x, alpha), py = lerp(pp[1], p.y, alpha);   // Z113: its own place a step ago (keepPose)
    const [X, Y, sc] = at(thingZ(px, py, { swim: p.mode === 'swim' }));   // Z105/Z106: at their level (in the water, on the bridge)
    if (px < vx0 || px > vx1 || py < vy0 || py > vy1 || (p.mode === 'swim' && underDeck(px, py))) return;   // (Z117 port: under a deck — hidden, as a boat)
    if (p.hoseR && p.hoseR.live && typeof RAGSIM === 'object' && RAGSIM.on) return;   // Z384 (D525): flung by the water — his puppet is drawn (view_ragsim.js)
    if (typeof bronSkip === 'function' && bronSkip(p)) return;   // M2 (D563): crawling or shocked — drawn by view_bron.js
    if (p.mode === 'kanalwlaz' && typeof drawSchClimb === 'function' && drawSchClimb(p, X, Y, sc, px, py, alpha)) return;   // v285e (D2986): an officer down a manhole (view_kanal_poscig.js)
    if (typeof ppHideFor === 'function' && ppHideFor(p)) return;   // Z511 (D2565): under the street in the underpass, you not down there (view_przejscie.js)
    if (p.mode === 'swim') drawSwimRings(g, px, py, sc, X, Y, W.cycle, k);   // Z44
    if (typeof ludPedFig === 'function' && ludPedFig(p, k, X, Y, sc, px, py)) return;   // M7 (D642, Z425): from above in his pose, kit and all (view_ludzie.js)
    g.save(); g.translate(X(px), Y(py)); g.rotate(p.h * D2R);
    const lies = p.mode === 'lezy' || p.mode === 'down' || p.under, kit = lies && typeof strojPed === 'function' ? strojPed(p) : null;   // Z507 (D2560): in his vest
    if (p.mode === 'lezy' || p.mode === 'down' || p.under) drawRag(g, sc, MAT.ped[pedLook(p)], ragAge(W, p, true), k + 0.37, MAT.inkDark, ragBlow(W, p), kit);
    // (Z60: the rag doll, view_ragdoll.js; Z369, D2665: a protester lying in the road)
    else { ragAge(W, p, false); if (p.mode === 'sit' && (CITYCOAST || BAYBEACH) && beachPose(g, sc, p)) { g.restore(); return; }   // Z188: on a towel, wading (view_coast.js)
      const gt = PACE.on && !p.scoot ? pedGait(p, W.cycle, alpha, k) : null;   // Z169: the step follows his speed
      const bob = gt ? gt.bob : p.mode === 'idle' || p.scoot ? 0 : Math.sin((W.cycle + k * 3) * 1.7) * 0.015;
      if (p.scoot) { if (p.walking !== false) { g.strokeStyle = 'rgba(120,240,210,0.35)'; g.lineWidth = Math.max(1.5, 0.025 * sc); for (const sx of [-0.05, 0.05]) { g.beginPath();
        g.moveTo(sx * sc, 0.24 * sc); g.lineTo(sx * sc, 0.5 * sc); g.stroke(); } }   // K14: a speed streak behind
        g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.strokeStyle = '#e8fff8'; g.lineWidth = Math.max(2, 0.03 * sc); g.beginPath(); g.moveTo(-0.13 * sc,
          -0.24 * sc); g.lineTo(0.13 * sc, -0.24 * sc); g.stroke(); }   // the deck and the handlebar
      const tk = tkOf(p), pose = tk === 'lunge' ? [0.065, 0.14, -0.13] : tk === 'kneel' ? [0.1, 0.05, -0.07] : null;   // Z149: the dive stretched out, low on one knee
      if (pose) { g.strokeStyle = MAT.ped[pedLook(p)]; g.lineWidth = Math.max(2, 0.03 * sc); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 0.05 * sc, pose[2] * 0.4 * sc);
        g.lineTo(s * 0.035 * sc, (pose[2] - 0.09) * sc); } g.stroke(); }   // (arms reaching ahead)
      if (gt && gt.run && !pose) drawRunArms(g, sc, MAT.ped[pedLook(p)], MAT.inkDark, gt.swing);   // Z169: a runner pumps his arms (under the body)
      if (p.mode === 'sit' && typeof drawSitLegs === 'function') drawSitLegs(g, sc, p);   // Z190: sitting at a café or on a bench (view_courts.js)
      g.fillStyle = MAT.ped[pedLook(p)]; g.beginPath(); g.ellipse(0, 0, (pose ? pose[0] : 0.09) * sc, (pose ? pose[1] : 0.065 + bob) * sc, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, (pose ? pose[2] : -0.04) * sc, 0.04 * sc, 0, Math.PI * 2); g.fill();
      if ((p.mil || /^mil/.test(p.col || '')) && typeof drawSoldierKit === 'function') drawSoldierKit(g, sc, p);   // Z193: a soldier's helmet and rifle
      // (view_base.js; Z276: a guest's soldiers too — by their uniform)
      if (p.mode === 'crewman' && typeof drawCrewKit === 'function') drawCrewKit(g, sc, p, bob);   // Z192: a road crew's vest, a paramedic's band (view_crews.js)
      if (p.mode === 'crewman' && p.col === 'fare' && typeof drawHailArm === 'function') drawHailArm(g, sc, p, k);   // Z238 taxi: a fare hails (view_jobs.js)
      if (p.swat) { g.fillStyle = '#14171b'; g.fillRect(0.035 * sc, -0.2 * sc, 0.026 * sc, 0.17 * sc); g.strokeStyle = '#4c5560'; g.lineWidth = Math.max(1, 0.018 * sc);
        g.beginPath(); g.arc(0, -0.04 * sc, 0.05 * sc, 0, Math.PI * 2); g.stroke(); }   // Z123: a trooper — the rifle ahead, the helmet's rim
      if (p.mode === 'busk') { g.fillStyle = '#d08a3c'; g.beginPath(); g.ellipse(0.04 * sc, 0.08 * sc, 0.075 * sc, 0.05 * sc, 0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2614';
        g.beginPath(); g.arc(0.04 * sc, 0.08 * sc, 0.018 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a2614'; g.lineWidth = Math.max(1.5, 0.02 * sc); g.beginPath();
          g.moveTo(0.06 * sc, 0.09 * sc); g.lineTo(-0.15 * sc, -0.01 * sc); g.stroke(); } }   // K16: a guitar
    g.restore();
  };
  if (typeof drawStretchers === 'function') drawStretchers(R);   // Z192: the paramedics' stretcher, under them (view_crews.js)
  if (typeof drawStages === 'function') drawStages(R);   // Z236 C2: a festival's stage, under its musicians (view_events.js)
  W.peds.forEach((p, k) => { if (p.mode !== 'dead' && p.upZ == null) { if (copOver(W, p)) late.push([p, k]); else drawPed(p, k); } });
  if (typeof drawDeco2Rest === 'function') drawDeco2Rest(R);   // Z306: the household things asleep where they lie (view_props2.js)
  for (const q of W.props || []) { if (q.gone || q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue; const r = q.r * sc;   // K19: loose things
    if (q.kind === 'umbrella') { drawUmbrella(R, q); continue; }   // Z188: a beach umbrella (view_coast.js)
    if (q.d2 != null) { drawDeco2(R, q); continue; }   // Z306: a household thing knocked about (view_props2.js)
    if (q.rg && typeof drawReagProp === 'function') { drawReagProp(R, q); continue; }   // M5 (zreag): a parasol that fell, a sausage (view_reakcja.js)
    g.save(); g.translate(X(q.x), Y(q.y)); g.rotate(q.h * D2R); if (q.lifted) g.scale(1.2, 1.2);   // K40: up on the forks
    g.fillStyle = 'rgba(8,5,3,0.35)'; g.beginPath(); g.arc(0.04 * sc, 0.04 * sc, r, 0, Math.PI * 2); g.fill();
    if (q.kind === 'cart') { g.fillStyle = q.col; g.fillRect(-r * 0.8, -r, r * 1.6, r * 2); g.strokeStyle = '#7d878e'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath();
      g.moveTo(-r * 0.8, k * r * 0.4); g.lineTo(r * 0.8, k * r * 0.4); g.stroke(); } g.fillStyle = '#d23a2a'; g.fillRect(-r * 0.8, r * 0.85, r * 1.6, r * 0.2); }
    else if (q.kind === 'melon') { g.rotate(((q.rh ?? q.h) - q.h) * D2R); drawMelon(g, r, q.roll || 0); }   // Z42: stripes roll the way it goes
    else if (q.kind === 'case') { g.fillStyle = q.col; g.fillRect(-r * 1.3, -r * 0.7, r * 2.6, r * 1.4); g.fillStyle = '#8a2f3a'; g.fillRect(-r * 1.1, -r * 0.5, r * 2.2, r);
      g.fillStyle = '#e6c14a'; for (let k = 0; k < Math.min(q.coins || 0, 8); k++) { g.beginPath(); g.arc(-r * 0.9 + (k % 4) * r * 0.6, -r * 0.2 + Math.floor(k / 4) * r * 0.45, Math.max(1,
        r * 0.16), 0, Math.PI * 2); g.fill(); } }   // K16: the open guitar case
    else if (q.kind === 'scooter') drawScooter(g, q, r, W.cycle);   // K14: a dropped scooter; Z167: standing, bent, burnt (view_props.js)
    else if (q.kind === 'coin') { g.fillStyle = q.col; g.beginPath(); g.arc(0, 0, Math.max(1.5, r), 0, Math.PI * 2); g.fill(); }
    else if (q.kind === 'cone') { if (q.down) { g.fillStyle = q.col; g.beginPath(); g.moveTo(-r, -r * 0.7); g.lineTo(r * 1.3, 0); g.lineTo(-r, r * 0.7); g.closePath(); g.fill();
      } else { g.fillStyle = q.col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff1dc'; g.lineWidth = Math.max(1, r * 0.3); g.beginPath(); g.arc(0, 0,
        r * 0.55, 0, Math.PI * 2); g.stroke(); } }
    else if (q.kind === 'bin') { g.fillStyle = q.col; if (Math.abs(q.w) > 2) g.fillRect(-r, -r * 0.7, r * 2, r * 1.4); else { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4b7a58'; g.beginPath(); g.arc(0, 0, r * 0.7, 0, Math.PI * 2); g.fill(); } }
    else if (q.kind === 'crate') drawMelonCrate(g, r);   // Z61: a slatted crate, the same melons as loose ones
    else if (q.kind === 'ball') { g.rotate(((q.rh ?? q.h) - q.h) * D2R); drawBall(g, r, q.col, q.roll || 0); }   // Z86: the patches roll with it (view_props.js)
    else if (q.kind === 'trash') drawTrash(g, q.var ?? 3, Math.max(2, r * 1.6));   // Z51: a banana skin, a tomato, a can, paper, a bottle
    else { g.fillStyle = q.col; g.fillRect(-r, -r * 0.6, r * 2, r * 1.2); }
    g.restore(); }
  for (const D of W.dogs || []) { if (D.away || (D.dead && !D.body) || D.x < vx0 || D.x > vx1 || D.y < vy0 || D.y > vy1) continue;   // Z115: a body stays
    const o = D.owner;   // K15: the leash (straight when taut, sagging when slack) and the dog
    if (o && !D.free && o.mode !== 'dead') { const d = Math.hypot(D.x - o.x, D.y - o.y), sag = Math.max(0, DOG.leash - d) * 0.35, mx = (D.x + o.x) / 2, my = (D.y + o.y) / 2 - sag;
      g.strokeStyle = '#1b1410'; g.lineWidth = Math.max(1.5, 0.022 * sc); g.beginPath(); g.moveTo(X(o.x), Y(o.y)); g.quadraticCurveTo(X(mx), Y(my), X(D.x), Y(D.y)); g.stroke(); }
    if (D.dead && D.ash != null && typeof drawBeastAsh === 'function') { g.save(); g.translate(X(D.x), Y(D.y)); g.rotate(D.h * D2R);   // Z360 (D571): the ray — a heap of ash
      drawBeastAsh(g, D.x, D.y, DOG.r, '#c99a5c', '#3c2818', D.ash, sc, W.cycle); g.restore(); continue; }
    if (D.dead) { g.save(); g.translate(X(D.x), Y(D.y)); g.rotate((D.h + 90) * D2R); g.fillStyle = '#7d5f3c';   // Z115: on its side
      g.beginPath(); g.ellipse(0, 0, 0.06 * sc, 0.11 * sc, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(0, -0.1 * sc, 0.04 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#5a4128'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath();
      for (const k of [-0.05, 0.04]) { g.moveTo(0.04 * sc, k * sc); g.lineTo(0.1 * sc, (k + 0.02) * sc); } g.stroke(); g.restore(); continue; }
    if (D.free) { const a = D.h * D2R, wob = Math.sin(W.cycle * 0.3) * 0.08; g.strokeStyle = '#1b1410'; g.lineWidth = Math.max(1.5, 0.022 * sc); g.beginPath();   // Z115: the leash trails
      g.moveTo(X(D.x), Y(D.y)); g.quadraticCurveTo(X(D.x - Math.sin(a) * 0.25 + wob), Y(D.y - Math.cos(a) * 0.25), X(D.x - Math.sin(a) * 0.5), Y(D.y - Math.cos(a) * 0.5 + wob)); g.stroke(); }
    if (D.burn > 0) { g.fillStyle = `rgba(255,${120 + (W.cycle % 3) * 40},40,0.75)`; g.beginPath(); g.arc(X(D.x), Y(D.y), (0.13 + (W.cycle % 2) * 0.03) * sc, 0, Math.PI * 2); g.fill(); }
    g.save(); g.translate(X(D.x), Y(D.y)); g.rotate(D.h * D2R); const run = D.moving ? Math.sin(W.cycle * 0.9) * 0.012 : 0;
    g.fillStyle = '#c99a5c'; g.beginPath(); g.ellipse(0, 0, 0.055 * sc, (0.11 + run) * sc, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(0, -0.1 * sc, 0.045 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3c2818'; g.beginPath(); g.arc(-0.03 * sc, -0.11 * sc, 0.018 * sc, 0, Math.PI * 2); g.arc(0.03 * sc, -0.11 * sc, 0.018 * sc, 0, Math.PI * 2); g.fill(); g.restore();
    if (W.cycle - D.bark < 12) { g.strokeStyle = 'rgba(255,214,150,0.9)'; g.lineWidth = 2; for (const r of [0.2, 0.3]) { g.beginPath(); g.arc(X(D.x), Y(D.y), r * sc,
      -2.2 + D.h * D2R - Math.PI / 2 + 1.6, -0.9 + D.h * D2R - Math.PI / 2 + 1.6); g.stroke(); } } }
  for (const H of W.hydrants || []) { if (H.x < vx0 || H.x > vx1 || H.y < vy0 || H.y > vy1) continue; const r = JET.r * sc;   // K22: hydrants, broken ones as a stump
    g.fillStyle = 'rgba(8,5,3,0.4)'; g.beginPath(); g.arc(X(H.x) + 0.03 * sc, Y(H.y) + 0.03 * sc, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = H.broken ? '#5a2b20' : '#d23a2a'; g.beginPath(); g.arc(X(H.x), Y(H.y), H.broken ? r * 0.7 : r, 0, Math.PI * 2); g.fill(); if (!H.broken) { g.fillStyle = '#ffcf4a';
      g.beginPath(); g.arc(X(H.x), Y(H.y), r * 0.45, 0, Math.PI * 2); g.fill(); } }
  for (const J of W.jets || []) { if (J.x < vx0 - 3 || J.x > vx1 + 3 || J.y < vy0 - 3 || J.y > vy1 + 3) continue; const fade = Math.min(1, (J.life - J.t) / 120),
    L = (J.len || JET.len) * fade, nx = -J.dy, ny = J.dx;
    jetFx(g, J, X, Y, sc, fade, L, nx, ny);   // Z103 (view_crane.js)
    g.fillStyle = 'rgba(120,180,220,0.22)'; g.beginPath(); g.ellipse(X(J.x + J.dx * L * 0.85), Y(J.y + J.dy * L * 0.85), 0.7 * sc, 0.45 * sc, -Math.atan2(J.dy, J.dx), 0, Math.PI * 2);
      g.fill();   // the puddle
    // Z70: a bluish stream — a widening veil, a bright core, droplets thrown out, a splash where it lands or hits a wall
    const veil = g.createLinearGradient(X(J.x), Y(J.y), X(J.x + J.dx * L), Y(J.y + J.dy * L)); veil.addColorStop(0, `rgba(150,205,255,${(0.75 * fade).toFixed(2)})`);
    veil.addColorStop(1, `rgba(70,140,230,${(0.25 * fade).toFixed(2)})`); g.fillStyle = veil; g.beginPath(); g.moveTo(X(J.x + nx * 0.05), Y(J.y + ny * 0.05));
    g.lineTo(X(J.x + J.dx * L + nx * JET.half), Y(J.y + J.dy * L + ny * JET.half)); g.lineTo(X(J.x + J.dx * L - nx * JET.half), Y(J.y + J.dy * L - ny * JET.half));
    g.lineTo(X(J.x - nx * 0.05), Y(J.y - ny * 0.05)); g.closePath(); g.fill();
    g.strokeStyle = `rgba(225,242,255,${(0.8 * fade).toFixed(2)})`; g.lineWidth = Math.max(1.5, 0.05 * sc);
      g.beginPath(); g.moveTo(X(J.x), Y(J.y)); g.lineTo(X(J.x + J.dx * L * 0.9), Y(J.y + J.dy * L * 0.9)); g.stroke();
    g.fillStyle = 'rgba(200,230,255,0.9)'; for (let k = 0; k < 16; k++) { const a = ((J.t * 0.06 + k * 0.0625) % 1) * L, s = (((k * 7.3) % 1) - 0.5) * 2.4 * JET.half * a / L;
      g.fillRect(X(J.x + J.dx * a + nx * s) - 1.5, Y(J.y + J.dy * a + ny * s) - 1.5, 3, 3); }
    g.strokeStyle = `rgba(190,225,255,${(0.6 * fade).toFixed(2)})`; g.lineWidth = Math.max(1, 0.03 * sc); for (const r of [0.18, 0.32]) { const k = (J.t * 0.1 + r) % 1;
      g.beginPath(); g.arc(X(J.x + J.dx * L), Y(J.y + J.dy * L), (r + k * 0.15) * sc, -Math.atan2(J.dy, J.dx) + Math.PI / 2, -Math.atan2(J.dy, J.dx) + Math.PI * 1.5); g.stroke(); } }
  const vpose = W.veh.map((V, i) => { const b = V.pv || { x: V.st.x, y: V.st.y, h: V.st.heading }; return { V, i, x: lerp(b.x, V.st.x, alpha), y: lerp(b.y, V.st.y, alpha), hd: lerp(b.h,
    V.st.heading, alpha) + (V.ai && V.tilt || 0) }; }).map((q) => Object.assign(q, { hid: GATES.on && gateInside(W, q.V) }))   // Z157: in its bay — drawn nowhere (view_gates.js)
    // Z107: up on the viaduct last   // Z54: a roller climbing a wreck is drawn over it; cars in the air on top
    .sort((a, b) => (a.V.lay ? 4 : 0) - (b.V.lay ? 4 : 0) + (a.V.air ? 2 : a.V.t.roller ? 1 : 0) - (b.V.air ? 2 : b.V.t.roller ? 1 : 0));
  const me = VP().foot ? { st: VP().foot, lay: VP().foot.lay } : VP().car, under = !me.lay && inViaSquare(me.st.x, me.st.y); let via = false;
  const sc0 = sc, deckAt = (V) => { if (!via && V.lay && (MAPCAP.city || vis({ x0: VIA.x - 2, x1: VIA.x + 2, y0: VIA.y - 4, y1: VIA.y + 4 }))) { via = true;
    if (CITY) drawFlyDecks(g, R, me); else drawViaduct(g, proj, cx, sc0, vy0, vy1, anchor(PAT.asphalt, 64), under); } };   // Z107: the deck between the cars below it and those on it
  // (v116: in the town every flyover, view_levels.js)
  carSpriteFrame();   // Z166: this picture's sprite builds start again (view_cars.js)
  for (const { V, i, x, y, hd, hid } of vpose) { if (hid) continue;   // (Z157: kept in the list — the overlays find your car by it)
    deckAt(V);
    const [X, Y, sc] = at(thingZ(x, y, { boat: V.t.boat && V.sinkT == null && (inWater(x, y) || (PORTON && drawWater(W, x, y))), sink: V.sinkT != null, air: V.air,
      lay: V.lay }));   // Z105–Z107 (Z117 port: a boat in the raised drawbridge's span is on the water)
    if (x < vx0 - 1 || x > vx1 + 1 || y < vy0 - 1 || y > vy1 + 1) continue;
    if (V.sinkT >= SINK) continue;
    if (V.t.heli || (V.t.samolot && typeof drawPlaneVeh === 'function' && drawPlaneVeh(R, V, x, y, hd))) continue;   // Z490: view_smiglowiec.js (over the roofs); Z512: the old plane
    if (V.t.boat && underDeck(x, y)) continue;   // v60: under the low bridge's deck — hidden (Z117 port: any fixed deck; a swimmer too)
    if (V.lay === -1 && typeof tunHideFor === 'function' && tunHideFor(x, y)) continue;   // Z478: under a rail tunnel's cover, you up on the street (view_tunel.js)
    if (V.t.boat && V.sinkT == null) { drawWake(g, V, x, y, hd, sc, X, Y, W.cycle); g.save(); g.translate(X(x), Y(y)); g.rotate(hd * D2R); drawBoat(g, V, sc); g.restore(); continue; }   // Z40/Z65
    // K4: in the air over the drawbridge
    const L = V.t.L, Wv = V.t.W; g.save(); if (V.sinkT != null) g.globalAlpha = Math.max(0.2, 1 - 0.6 * V.sinkT / SINK); g.translate(X(x), Y(y)); g.rotate(hd * D2R);
      // Z97: off the quay, down a level
      if (V.sinkT != null) { const z = 1 - 0.2 * Math.min(1, V.sinkT / SINK); g.scale(z, z); } if (V.air) { const q = V.air.t / V.air.T,
        k = V.air.water ? 1 + 0.25 * Math.sin(Math.PI * q) - 0.1 * q : 1 + (V.air.k ?? 0.4) * Math.sin(Math.PI * q); g.scale(k, k);   // (Z386: its height — jump.js)
        if (V.air.roll) g.scale(Math.max(0.25, Math.abs(Math.cos(V.air.roll * V.air.t * D2R))), 1); }   // (Z386: rolling — its width turns away)
    const look = carLook(V);   // (Z427: its axles for the tyres, before the springs)
    if (typeof suspDraw === 'function' && !V.air && V.sinkT == null) suspDraw(g, V, sc, W.cycle, alpha, look);   // Z301: the body on its springs (view_susp.js)
    const drv = look && W.players.find((Q) => Q.car === V && !Q.foot);   // Z166: an ordinary car's own body (view_cars.js); the rest as before
    if (look) stampCar(g, V, look, sc, R.dk || 0, !!drv || V.st.v > 0.01, carBrakes(V, W.cycle) || (drv === W.players[0] && V.st.v > 0.002 && typeof lastCtl !== 'undefined'
      && !!(lastCtl.brake || (V.at ? V.at.bp > 0 || !!V.at.ah : lastCtl.back))));   // (its shadow, tyres, body, glass, lamps; brake lights: its slowing, or the first player's
    // pedal — lastCtl is his; Z353: with the automatic its brake pedal — in R ↓ is the gas)
    else { g.fillStyle = 'rgba(8,5,3,0.5)'; g.fillRect(-Wv / 2 * sc + 0.05 * sc, -L / 2 * sc + 0.06 * sc, Wv * sc, L * sc);   // contact shadow
      g.fillStyle = V.state === 'wreck' ? '#2a2420' : (typeof V.paint === 'string' && V.paint) || MAT.car[V.t.col];
      if (V.strefy && V.strefy.n && V.state !== 'wreck' && typeof strefyBox === 'function') strefyBox(g, V, Wv, L, sc); else g.fillRect(-Wv / 2 * sc, -L / 2 * sc, Wv * sc, L * sc); }   // (Z373)
    if (V.crush && V.crush.d > 0 && look) { g.save(); g.beginPath(); carPath(g, look.g.out, sc); g.clip(); }   // (Z166: on its own body)
    if (V.crush && V.crush.d > 0) { const d = Math.min(L, V.crush.d), y0 = V.crush.from > 0 ? -L / 2 : L / 2 - d; g.fillStyle = 'rgba(24,20,16,0.6)'; g.fillRect(-Wv / 2 * sc, y0 * sc,
      Wv * sc, d * sc); g.strokeStyle = 'rgba(200,190,170,0.5)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { const yy = (y0 + d * k / 4) * sc; g.beginPath(); g.moveTo(-Wv / 2 * sc, yy);
        g.lineTo(Wv / 2 * sc, yy); g.stroke(); } }   // K34: the flattened part, low and shadowless
    if (V.crush && V.crush.d > 0 && look) g.restore();
    if (V.t.police && V.state !== 'wreck') { const by = look ? look.g.bar + 0.12 : 0; if (!look) { g.fillStyle = MAT.trim; g.fillRect(-Wv / 2 * sc, -0.05 * sc, Wv * sc, 0.1 * sc); }
      // S5: side trim + light bar (Z166: the police fastback has its stripes; the bar on its roof)
      const on = (V.cop && V.cop.mode === 'chase') || (VP().sirenOn && !VP().foot && V === VP().car) || V.lightsT > 0, ph = Math.floor(W.cycle / 4) % 2;
        g.fillStyle = on && ph ? '#ff4b3d' : '#7a2620'; g.fillRect(-Wv * 0.4 * sc, (by - 0.12) * sc, Wv * 0.4 * sc, 0.07 * sc);
      g.fillStyle = on && !ph ? '#4f86ff' : '#24345a'; g.fillRect(0, (by - 0.12) * sc, Wv * 0.4 * sc, 0.07 * sc); }
    if (V.t.pizza && typeof drawPizzaBox === 'function') drawPizzaBox(g, V, Wv, L, sc);   // Z238: the box on its roof (view_jobs.js)
    if ((V.t.taxi || V.cab) && typeof drawTaxiSign === 'function') drawTaxiSign(g, V, Wv, L, sc);   // Z238 taxi: the TAXI box on its roof (view_jobs.js)
    if (V.t.wed && typeof drawWedDeco === 'function') drawWedDeco(g, V, Wv, L, sc);   // Z236 C2: a wedding's ribbons and balloons (view_events.js)
    // Z76: blue lamps on a call
    if ((V.t.amb || V.t.fire) && V.state !== 'wreck') { const on = (VP().sirenOn && !VP().foot && V === VP().car) || (V.svc && V.svc.phase === 'out' && ['med', 'fire'].includes(V.svc.call.kind)),
      ph = Math.floor(W.cycle / 4) % 2;
      g.fillStyle = on && ph ? '#4f86ff' : '#24345a'; g.fillRect(-Wv * 0.4 * sc, -0.18 * sc, Wv * 0.35 * sc, 0.07 * sc); g.fillStyle = on && !ph ? '#4f86ff' : '#24345a'; g.fillRect(Wv * 0.05 * sc,
        -0.18 * sc, Wv * 0.35 * sc, 0.07 * sc); }
    if (V.t.mix && V.state !== 'wreck') { g.fillStyle = '#c9c2b2'; g.beginPath(); g.ellipse(0, 0.12 * sc, Wv * 0.42 * sc, L * 0.3 * sc, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a7f6c'; g.lineWidth = Math.max(1, 0.025 * sc); for (let k = 0; k < 3; k++) { const yy = (0.12 + (k - 1) * 0.14 + ((W.cycle * 0.01) % 0.14)) * sc; g.beginPath();
        g.moveTo(-Wv * 0.36 * sc, yy); g.lineTo(Wv * 0.36 * sc, yy); g.stroke(); } if (V.chute) { g.fillStyle = '#e8a33a'; g.fillRect(-0.04 * sc, (L / 2 - 0.02) * sc, 0.08 * sc, 0.18 * sc);
          } }   // K36: the turning drum, the chute
    if (V.t.garb && V.state !== 'wreck') { g.fillStyle = '#4a5532'; g.fillRect(-Wv * 0.46 * sc, 0.02 * sc, Wv * 0.92 * sc, L * 0.45 * sc); g.fillStyle = '#e8a33a'; g.fillRect(-Wv * 0.3 * sc,
      -0.04 * sc, Wv * 0.6 * sc, 0.05 * sc); g.fillStyle = '#b9b3a2'; g.fillRect(-Wv * 0.42 * sc, (L / 2 - 0.02) * sc, Wv * 0.84 * sc, 0.07 * sc); }   // K27: the hopper, a beacon, the rear step
    if (V.t.sweep && V.state !== 'wreck') { const on = V.svc && V.svc.phase !== 'back', rot = on ? W.cycle * 0.5 : 0; g.fillStyle = '#e8a33a'; g.fillRect(-Wv * 0.35 * sc, -0.05 * sc,
      Wv * 0.7 * sc, 0.07 * sc);   // K28: amber beacon bar, two brushes at the front corners
      for (const s of [-1, 1]) { const bx = s * (Wv / 2) * sc, by = -(L / 2) * sc; g.fillStyle = 'rgba(70,60,48,0.9)'; g.beginPath(); g.arc(bx, by, 0.2 * sc, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#d8c79a'; g.lineWidth = Math.max(1, 0.025 * sc); for (let k = 0; k < 4; k++) { const aa = rot * s + k * Math.PI / 2; g.beginPath(); g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(aa) * 0.2 * sc, by + Math.sin(aa) * 0.2 * sc); g.stroke(); } } }
    if (V.t.tow && V.state !== 'wreck') { g.fillStyle = V.ramp ? '#8a7a62' : '#b8ab92'; g.fillRect(-Wv * 0.45 * sc, (V.ramp ? 0.05 : -0.02) * sc, Wv * 0.9 * sc,
      (L * 0.62 + (V.ramp ? 0.25 : 0)) * sc);   // K29: the platform (longer and darker when down)
      if (TOWBED.on && !V.cargoCar) towBed(g, V, Wv, L, sc);   // Z221: an empty platform's ribs and rails, no window (view_cars.js)
      if (V.cargoCar) { const C2 = V.cargoCar, lk = carLook(C2); g.fillStyle = MAT.car[C2.t.col] || '#777';
        if (lk) { g.save(); g.translate(0, C2.t.L * 0.85 / 2 * sc); g.scale(0.9, 0.85); stampCar(g, C2, lk, sc, 0, false, false); g.restore(); }   // Z166: its own body
        else g.fillRect(-C2.t.W / 2 * 0.9 * sc, 0.0 * sc, C2.t.W * 0.9 * sc, C2.t.L * 0.85 * sc);
        if (C2.t.rare) { g.fillStyle = '#f2e6c8'; g.fillRect(-0.03 * sc, 0, 0.06 * sc, C2.t.L * 0.85 * sc); } if (C2.state === 'wreck') { g.fillStyle = 'rgba(20,16,14,0.6)';
          if (!lk) g.fillRect(-C2.t.W / 2 * 0.9 * sc, 0, C2.t.W * 0.9 * sc, C2.t.L * 0.85 * sc); } g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, 0.04 * sc);
            g.strokeRect(-C2.t.W / 2 * 0.9 * sc, 0, C2.t.W * 0.9 * sc, C2.t.L * 0.85 * sc); } }   /* K29 (readability): the load outlined, so it reads from the fly-over zoom */
    if (V.t.rare && V.state !== 'wreck') { g.fillStyle = '#f2e6c8'; g.fillRect(-0.03 * sc, -L / 2 * sc, 0.06 * sc, L * sc); g.fillStyle = MAT.car.rare; for (const s of [-1,
      1]) { g.beginPath(); g.moveTo(s * Wv / 2 * sc, L * 0.3 * sc); g.lineTo(s * (Wv / 2 + 0.07) * sc, L * 0.55 * sc); g.lineTo(s * Wv / 2 * sc, L * 0.5 * sc); g.closePath(); g.fill();
        } }   // K30: the classic — a cream stripe and tail fins
    if ((V.t.amb || V.t.fire) && V.state !== 'wreck') { const on = V.svc && V.svc.phase !== 'back', ph = Math.floor(W.cycle / 4) % 2;   // K24: a red cross / a ladder, and the light bar
      if (V.t.amb) { g.fillStyle = '#d8262e'; g.fillRect(-0.04 * sc, 0.02 * sc, 0.08 * sc, 0.26 * sc); g.fillRect(-0.13 * sc, 0.11 * sc, 0.26 * sc, 0.08 * sc); }
      else { g.strokeStyle = '#e8e2d4'; g.lineWidth = Math.max(1, 0.02 * sc); for (const s of [-0.09, 0.09]) { g.beginPath(); g.moveTo(s * sc, -0.05 * sc); g.lineTo(s * sc, 0.6 * sc);
        g.stroke(); } for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-0.09 * sc, (k * 0.11) * sc); g.lineTo(0.09 * sc, (k * 0.11) * sc); g.stroke(); } }
      g.fillStyle = on && ph ? (V.t.fire ? '#ff4b3d' : '#4f86ff') : '#3a3030'; g.fillRect(-Wv * 0.4 * sc, -0.22 * sc, Wv * 0.8 * sc, 0.07 * sc); }
    if ((V.alarmT > 0 || hazardOn(W, V)) && Math.floor(W.cycle / 6) % 2 === 0) { g.fillStyle = '#ffb347'; const s = 0.07 * sc;   // K23: indicators flash while the alarm wails
      if (look) for (const [bx, by] of look.g.blink) g.fillRect(bx * sc - s / 2, by * sc - s / 2, s, s);   // (Z166: at its lamps)
      else for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(cx * (Wv / 2 * sc - s / 2) - s / 2, cy * (L / 2 * sc - s / 2) - s / 2, s, s); }
    if (V.dents && V.state !== 'wreck') { g.save(); g.beginPath(); if (look) carPath(g, look.g.out, sc); else g.rect(-Wv / 2 * sc, -L / 2 * sc, Wv * sc, L * sc); g.clip(); }
    // Z101: inside the body only (Z166: its own outline)
    if (V.dents && V.state !== 'wreck') for (const d of V.dents) {   // Z23: dents where it was hit (crumpled dark patch + bright scrape)
      const cx = d.r * sc, cy = -d.f * sc, s = d.s * sc; g.fillStyle = 'rgba(24,16,10,0.55)'; g.beginPath();
      for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2, rr = s * (0.6 + 0.4 * ((d.k * (k + 3) * 7.3) % 1)); g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr);
        } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,236,200,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - s * 0.5, cy - s * 0.2); g.lineTo(cx + s * 0.4, cy + s * 0.3); g.stroke(); }
    if (V.dents && V.state !== 'wreck') g.restore();
    g.fillStyle = 'rgba(20,28,40,0.75)';                                                                      // windscreen and rear window
    if (!V.t.tank && !look) g.fillRect(-Wv / 2 * sc + 0.06 * sc, -L / 2 * sc + 0.16 * L * sc, Wv * sc - 0.12 * sc, 0.14 * L * sc);   // (Z122: a tank has none; Z166: its own)
    if (V.t.ice && V.state !== 'wreck') { g.fillStyle = '#fff6e8'; g.beginPath(); g.arc(0, -0.05 * sc, 0.13 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c98a4a'; g.beginPath();
      g.moveTo(-0.07 * sc, -0.02 * sc); g.lineTo(0.07 * sc, -0.02 * sc); g.lineTo(0, 0.16 * sc); g.closePath(); g.fill(); g.fillStyle = '#ff9ec4'; g.beginPath(); g.arc(0, -0.07 * sc,
        0.075 * sc, 0, Math.PI * 2); g.fill(); }   // K18: a cone on the roof
    if (V.t.fork) { g.fillStyle = '#4a4a46'; for (const s of [-1, 1]) g.fillRect(s * Wv * 0.25 * sc - 0.025 * sc, -L / 2 * sc - (V.load ? 0.5 : 0.42) * sc, 0.05 * sc,
      (V.load ? 0.5 : 0.42) * sc); g.fillStyle = '#2b2b28'; g.fillRect(-Wv * 0.32 * sc, -L / 2 * sc - 0.04 * sc, Wv * 0.64 * sc, 0.06 * sc); }   // K40: the forks (longer when up)
    if (V.t.bus && V.ai && V.ai.dwell > 0) { const fw = V.t.door ?? 0.05; g.fillStyle = '#ffe9a8'; g.fillRect(Wv / 2 * sc - 0.05 * sc, -fw * sc - 0.14 * sc, 0.08 * sc, 0.28 * sc);
      }   // K13: the door open
    if (V.t.tank) drawTank(g, V, Wv, L, sc);   // Z122 (view_tank.js)
    if (V.t.tractor && typeof drawTractor === 'function') drawTractor(g, V, Wv, L, sc);   // Z233 „wieś”: the tractor (view_wies.js)
    if (V.t.mil && typeof drawMilTruck === 'function') drawMilTruck(g, V, Wv, L, sc);   // Z193: the military truck (view_base.js)
    if (V.t.roller) { for (const e of [1, -1]) { const y = -e * (L / 2 - 0.12) * sc; g.fillStyle = '#7d7a74'; g.fillRect(-Wv / 2 * sc - 0.03 * sc, y - 0.13 * sc, (Wv + 0.06) * sc,
      0.26 * sc); g.fillStyle = '#a9a59c'; g.fillRect(-Wv / 2 * sc - 0.03 * sc, y - 0.13 * sc, (Wv + 0.06) * sc, 0.06 * sc); } }   // K33: the drums
    if (V.t.van && V.state !== 'wreck') { g.fillStyle = '#5b4a32'; g.fillRect(-Wv / 2 * sc + 0.04 * sc, 0, Wv * sc - 0.08 * sc, L / 2 * sc - 0.02 * sc);   // K20: the open bed, the crates on it
      for (const c of V.cargo || []) { const cx = c.l * sc, cy = -c.s * sc, s = 0.1 * sc; g.fillStyle = '#a8743a'; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); g.fillStyle = '#3f7d2c';
        g.beginPath(); g.arc(cx, cy, s * 0.55, 0, Math.PI * 2); g.fill(); } }
    if (V.blood && V.state !== 'wreck') { g.fillStyle = 'rgba(160,20,16,0.85)'; for (const [bx, by] of look ? look.g.blood : [[-0.25 * Wv, -0.45 * L], [0.1 * Wv, -0.47 * L],
      [0.3 * Wv, -0.42 * L]]) { g.beginPath(); g.arc(bx * sc, by * sc, 0.06 * sc, 0, Math.PI * 2); g.fill(); } }   // K21: blood on the bonnet until washed (Z166: its bonnet)
    if (V.splat && V.state !== 'wreck') { const cx = Wv * 0.2 * sc, cy = (look ? look.g.ws : -L / 2 + 0.23 * L) * sc, s = Math.max(3, 0.11 * sc); g.fillStyle = 'rgba(170,24,18,0.95)'; g.beginPath();
      // K37: blood on the windscreen, driver's side
      for (let k = 0; k < 9; k++) { const an = k / 9 * Math.PI * 2, rr = s * (0.5 + 0.5 * ((k * 5.7) % 1)); g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } g.closePath(); g.fill(); }
    if (V.dmg > 0.3 && V.state !== 'wreck') { g.strokeStyle = 'rgba(230,240,255,0.6)'; g.lineWidth = 1; const gy = (look ? look.g.ws : -L / 2 + 0.23 * L) * sc; g.beginPath();   // cracked glass
      g.moveTo(-0.02 * sc, gy); g.lineTo(-Wv * 0.3 * sc, gy - 0.05 * L * sc); g.moveTo(-0.02 * sc, gy); g.lineTo(Wv * 0.28 * sc, gy + 0.04 * L * sc); g.moveTo(-0.02 * sc, gy);
        g.lineTo(0.03 * sc, gy - 0.06 * L * sc); g.stroke(); }
    if (look) { /* Z166: its own glass (view_cars.js) */ } else if (!V.t.bus) { if (!(TOWBED.on && V.t.tow)) g.fillRect(-Wv / 2 * sc + 0.07 * sc,
      L / 2 * sc - 0.24 * L * sc, Wv * sc - 0.14 * sc, 0.1 * L * sc); }   // (Z221: no rear window over a tow truck's platform)
    else { g.globalAlpha = 0.45; for (let k = 1; k < 6; k++) g.fillRect(-Wv / 2 * sc + 3, (-L / 2 + 0.3 + k * 0.24) * sc, Wv * sc - 6, 0.1 * sc); g.globalAlpha = 1; }
    if (!look) { g.fillStyle = 'rgba(255,240,210,0.9)'; g.fillRect(-Wv / 2 * sc + 1, -L / 2 * sc, 0.09 * sc, 0.04 * sc); g.fillRect(Wv / 2 * sc - 1 - 0.09 * sc, -L / 2 * sc,
      0.09 * sc, 0.04 * sc); }   // headlamps (Z166: an ordinary car has its own)
    if (typeof pojOverlay === 'function') pojOverlay(g, V, look, sc, R, x, y, hd);   // M8 (zpoj): a rider, a TV crew, an awning, nitro's flame, creases (view_pojazdy.js)
    if (V.sinkT != null) { const k = Math.min(1, V.sinkT / SINK); g.globalAlpha = 1;   // Z64: it goes under nose first — the water creeps back along it, and it shrinks a little
      g.fillStyle = `rgba(24,62,74,${(0.35 + 0.6 * k).toFixed(2)})`; g.fillRect(-Wv / 2 * sc - 1, -L / 2 * sc - 1, Wv * sc + 2, L * sc * Math.min(1, 0.25 + k) + 2); }
    g.restore();
    if (V.sinkT != null) drawBubbles(g, x, y, sc, X, Y, V.sinkT, L); }
  if (!via) { if (CITY) drawFlyDecks(g, R, me); else drawViaduct(g, proj, cx, sc, vy0, vy1, anchor(PAT.asphalt, 64), under); }   // Z107: the deck over everything below it
  // (see-through when you are under)
  // (Z79: in the crane cabin you are inside) the player on foot (ground level: under canopies and footbridges; on the roofs: drawn after the buildings)
  const drawWalker = (Q, ax, ay, ph, col, key) => {   // MP1 S8: a player on foot (the viewer as before; the others in their own colour)
    if (Q.foot.swim && underDeck(ax, ay)) return;   // Z117 port: swimming under a fixed deck — hidden under it, as a boat
    if (Q.foot.lay === -1 && typeof tunHideFor === 'function' && tunHideFor(ax, ay)) return;   // Z478: under a rail tunnel's cover (view_tunel.js)
    if (typeof ppHideWalker === 'function' && ppHideWalker(Q)) return;   // Z511 (D2565): another player down in the underpass, you not (view_przejscie.js)
    const bob = Q.foot.walking ? Math.sin(W.cycle * 1.9) * 0.02 : 0;
    const [X, Y, sc] = at(Q.foot.nz && Q.foot.lay == null ? Q.foot.nz : thingZ(ax, ay, { swim: Q.foot.swim, lay: Q.foot.lay }));   // Z105–Z107; v118: a guest — his frame's level
    if (Q.foot.swim) drawSwimRings(g, ax, ay, sc, X, Y, W.cycle, 0);   // Z44: you leave rings on the water too
    if (Q.foot.hop) hopShadow(g, X(ax), Y(ay), sc, Q.foot.hop);   // Z91: the shadow stays on the ground (view_crane.js)
    if (typeof bronWalker === 'function' && bronWalker(g, Q, X(ax), Y(ay), sc, ph)) return;   // M2 (D571): ash or charred — his body's record; shaking from a Tesla bomb
    if (typeof ludWalkerFig === 'function' && ludWalkerFig(Q, X, Y, sc, ax, ay, ph, col, key)) return;   // M7 (D642, Z425): you from above — walking, sprinting (view_ludzie.js)
    g.save(); g.translate(X(ax), Y(ay)); g.rotate(ph); if (Q.foot.hop) { const k = 1 + (Q.foot.hop.lift || HOP.lift) * Math.sin(Math.PI * Q.foot.hop.t / Q.foot.hop.T); g.scale(k, k); }   // (zreag, D603: a trampoline's hop its own lift)
    if (Q.foot.scoot) { g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.fillStyle = '#e8fff8'; g.fillRect(-0.13 * sc, -0.26 * sc, 0.26 * sc,
      0.03 * sc); }   // Z58
    if (Q.dead || Q.foot.down > 0) {   // Z22: knocked down or run over: lying flat (blood when run over)
      if (Q.dead) { g.fillStyle = MAT.blood; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(0, 0, 0.2 * sc, 0.13 * sc, 0.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
      drawRag(g, sc, col, ragAge(W, key, true), 0.71, MAT.inkDark); }   // Z60
    else { ragAge(W, key, false); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 0.11 * sc, (0.08 + bob) * sc, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, -0.07 * sc, 0.045 * sc, 0, Math.PI * 2); g.fill(); }
    g.restore(); };
  // Z519 (v281p): one lying as his fall's puppet is drawn by view_dachy.js (dachPup), not here
  const walks = (Q) => Q.foot && !Q.foot.sewer && !Q.foot.ride && footUpZ(Q.foot) == null && !Q.foot.fall && !Q.crane
    && !(typeof dachPup === 'function' && dachPup(W, Q));   // (up there — a roof, a stair, the rail — view_hud.js;
  // Z305 K3: a rider never walks — under the tunnel's cover not drawn at all, view_rail.js footUpZ)
  if (walks(VP())) { const fp = P.foot || VP().foot; drawWalker(VP(), R.bx ?? ax, R.by ?? ay, lerp(fp.heading, VP().foot.heading, alpha) * D2R, '#ffd08a',
    VP() === W.players[0] ? W : VP()); }   // (Z79: in the crane cabin you are inside) you on foot (ground level: under canopies and footbridges; Z248: R.bx —
    // your body's own place, not the camera's: with the drone out it was drawn under the drone)
  for (const Q of W.players) if (Q !== VP() && walks(Q)) { const q = prevPose && prevPose.players && prevPose.players[Q.id], f = Q.foot, o = (q && q.foot) || f;   // S8: the others
    drawWalker(Q, lerp(o.x, f.x, alpha), lerp(o.y, f.y, alpha), (o.heading + wrap(f.heading - o.heading) * alpha) * D2R, Q.col || '#ffb070', Q === W.players[0] ? W : Q); }
    // Z113: between their two places too (they jumped 20 times a second)
  for (const [p, k] of late) drawPed(p, k);   // Z149: over the players — never hidden under your sprite again
  if (MAPCAP.city && RAIL) drawRailMarks(g, R);   // Z143 (v161): the stations' posts on the street, under the rail
  if (CITY && RAIL) drawRail(g, R, me);   // v118: the elevated rail over all of it (view_rail.js)
  if (MAPCAP.city && RAIL && typeof drawUpPeds === 'function') drawUpPeds(g, R);   // Z211: on a station's bed and platform (view_zap.js)
  return vpose;
}
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_2000_actors(R) { R.vpose = drawActors(R); }   // 4: pedestrians and vehicles (their poses: the lamps, the HUD)
