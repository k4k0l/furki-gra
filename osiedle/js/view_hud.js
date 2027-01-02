// @furki rank=1830 view
// furki sandbox — draw() step 7, the overlays (unlit, on top): who you are, collision boxes, travel vector, popups, the HUD of the
// courier game, the ringing booth, tips and the arrow to the newest one (Z43), ladders, you on a roof. View layer, not in the
// simulation core; split out of render.js (Z43 pushed it over the 64 KB module limit).
function meRing(c, f) {   // Z163 (v168): your marker ring at the level your body is drawn at (view_actors.js) — swimming at the water's level, on the
  // viaduct's deck at its; it floated at the street's level above a swimmer. → [x, y, radius] on the screen
  const z = f.nz && f.lay == null ? f.nz : thingZ(c.ax, c.ay, { swim: f.swim, lay: f.lay }), [x, y] = c.proj(c.ax, c.ay, z);
  return [x, y, 0.17 * c.sc * persS(c.E, z)]; }
function drawOverlays(c) { HUDSLOT.run(c); }   // 7. overlays (unlit, on top): every module's `hud_RANK_name(c)` in rank order (render.js; A1-lite, v238)
function hud_0200_marks(c) {   // who phones the police, who shakes his fist, the officers' shouts
  const { Wd, Hd, P, X, Y, ax, ay, cx, cy, E, proj, sc, vx0, vx1, vy0, vy1, vpose } = c;
  // 7. overlays (unlit): who you are, collision boxes, travel vector, popups
  for (const p of W.peds) if (p.wit && phoning(W, p) && !(typeof SWIADEK === 'object' && SWIADEK.on && p.wit.t0 != null) && p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1) {   // Z124: a witness
    // on the phone (witness.js; Z485: with SWIADEK view_swiadek.js draws him — the phone at his ear, the ring of his call)
    const x = X(p.x), y = Y(p.y) - 0.32 * sc, r = Math.max(7, 0.14 * sc); g.fillStyle = 'rgba(24,18,14,0.9)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = W.cycle % 16 < 8 ? '#ffd08a' : '#ff7a5a'; g.font = `800 ${Math.round(r * 1.3)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('☎', x, y + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
  for (const p of W.peds) if (p.mode === 'shake' && p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1) {   // AI-P6: his fist at a car on the pavement
    const a = (p.h || 0) * D2R, w = Math.sin(W.cycle * 1.6) * 0.035, fx = X(p.x + Math.sin(a) * (0.15 + w)), fy = Y(p.y + Math.cos(a) * (0.15 + w)) - 0.12 * sc;
    g.strokeStyle = MAT.ped[p.col] || '#c9b89c'; g.lineWidth = Math.max(2, 0.035 * sc); g.beginPath(); g.moveTo(X(p.x), Y(p.y) - 0.04 * sc); g.lineTo(fx, fy); g.stroke();
    g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(fx, fy, Math.max(2.5, 0.035 * sc), 0, Math.PI * 2); g.fill();
    g.font = `900 ${Math.max(11, Math.round(0.2 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.9)';
    const t = (p.krzyk && p.krzyk.t) || 'EJ!';   // Z499 (v281d): a courier on a scooter — „AJ!” and the rest (zamet.js: his shout while he jumps and shakes; v283,
    // D2844: read off him, no hook of a feature in the HUD — rama_a)
    g.fillStyle = '#ff8a5a'; g.strokeText(t, X(p.x), Y(p.y) - 0.34 * sc); g.fillText(t, X(p.x), Y(p.y) - 0.34 * sc); g.textAlign = 'left'; }
  drawCopTalk(c);   // Z149: the officers' shouts and the cuff / pull-out bar
}
function hud_0700_fx(c) {   // Z271: the effects' glow (view_fx.js), or the plain parts and sparks without it
  const { Wd, Hd, P, X, Y, ax, ay, cx, cy, E, proj, sc, vx0, vx1, vy0, vy1, vpose } = c;
  if (typeof drawFxGlow === 'function' && VFX.on && drawFxGlow(c)) { /* Z271: tracers, flashes, sparks, fireballs, parts (view_fx.js) */ } else {
  for (const q of W.gibs) { g.fillStyle = q.col === 'red' ? '#b02020' : MAT.ped[q.col] || '#b02020'; g.fillRect(X(q.x) - 0.035 * sc, Y(q.y) - 0.035 * sc, 0.07 * sc, 0.07 * sc); }   // K38: flying parts
  for (const s of W.sparks) { g.strokeStyle = `rgba(255,${250 - s.t * 10},${215 - s.t * 18},${(1 - s.t / 10).toFixed(2)})`; g.lineWidth = Math.max(2.5, sc * 0.045);   // K23: sparks stay bright by day and night;
    g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x - s.vx * 4), Y(s.y - s.vy * 4)); g.stroke(); } }   // long streaks so they read from a moving car
}
function drawCourierLine(c) {   // the courier game's line, bottom left over the weapon's label (zui4: over the bottom bar — c.dolUp from hud_0015_dol, two rows on a narrow screen)
  // zui4: aligned left itself — the base names' block before it in hud_0800_world leaves the text centred when no base gate is in view, and the
  // line's first half ran off the screen's left edge (v269 too); wider than the screen (a phone upright): a smaller font, then cut with „…”;
  // the alignment it found and the font it always left are put back (the popups after it in hud_0800_world draw with them, as before)
  const { Wd, Hd } = c, room = Wd - 44, fnt = (p) => `700 ${p}px "Space Grotesk", Inter, sans-serif`, ta = g.textAlign; let txt = courierLine(W, VP()), p = Math.max(13, Wd / 48);
  g.font = fnt(p); g.textAlign = 'left'; let tw = g.measureText(txt).width; if (tw > room) { p = Math.max(9, Math.floor(p * room / tw)); g.font = fnt(p); tw = g.measureText(txt).width; }
  while (tw > room && txt.length > 1) { txt = txt.slice(0, -2) + '…'; tw = g.measureText(txt).width; }
  const hy = Hd - 20 - Wd / 15 - (c.dolUp || 0); g.fillStyle = 'rgba(14,10,8,0.72)';
  g.fillRect(12, hy, tw + 20, Wd / 30); g.fillStyle = MAT.ink; g.fillText(txt, 22, hy + Wd / 30 * 0.7); g.textAlign = ta; g.font = fnt(Math.max(13, Wd / 48)); }
function hud_0800_world(c) {   // your ring, boxes, the courier game, the booth, tips, ladders, a fall, names, the popups
  const { Wd, Hd, P, X, Y, ax, ay, cx, cy, E, proj, sc, vx0, vx1, vy0, vy1, vpose } = c;
  if (VP().foot && !(MAPCAP.city && footUpZ(VP().foot) != null)) { const [rx, ry, rr] = meRing(c, VP().foot); g.save(); g.translate(rx, ry); g.globalAlpha = 0.9;   // Z27: only
    // the marker ring stays on top; the body is drawn under trees and bridges (v118: up on the rail its ring is drawn up there, below)
    g.strokeStyle = MAT.dash; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke(); g.restore(); }
  else if (!VP().foot) { const me = vpose.find((q) => q.V === VP().car) || vpose[VP().drive];   // (v116: vpose is sorted by layer — your car, not its slot;
    // Z345: on foot up there — a platform, a train — no box round a car)
    g.save(); g.translate(X(me.x), Y(me.y)); g.rotate(me.hd * D2R); g.strokeStyle = MAT.dash; g.lineWidth = 2;
    g.strokeRect(-me.V.t.W / 2 * sc - 3, -me.V.t.L / 2 * sc - 3, me.V.t.W * sc + 6, me.V.t.L * sc + 6); g.restore(); }
  if (document.getElementById('opt-box').checked) {
    g.strokeStyle = '#ff9a3c'; g.lineWidth = 1.5;
    for (const V of W.veh) { const o = obb(V); g.beginPath(); o.poly.forEach((q, k) => (k ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])))); g.closePath(); g.stroke();
      if (V.st.v > 0.03) { const sv = signedV(V.st), d0 = o.hl, d1 = o.hl + RULE.dodgeAhead + RULE.dodgeK * Math.max(0, sv); g.setLineDash([4, 3]);
        g.beginPath(); for (const [ff, rr] of [[d0, -o.hw - 0.12], [d1, -o.hw - 0.12], [d1, o.hw + 0.12], [d0, o.hw + 0.12]]) { const qx = o.x + o.f[0] * ff + o.r[0] * rr, qy = o.y + o.f[1] * ff + o.r[1] * rr; g.lineTo(X(qx), Y(qy)); }
        g.closePath(); g.stroke(); g.setLineDash([]); } }
    for (const p of W.peds) if (p.mode !== 'dead') { g.beginPath(); g.arc(X(p.x), Y(p.y), RULE.pedR * sc, 0, Math.PI * 2); g.stroke(); }
  }
  if (document.getElementById('opt-vec').checked && !VP().foot) { const a = VP().car.st; if (a.v > 0.01) {
    const len = Math.min(3, a.v * 8) * sc, sx = X(ax), sy = Y(ay), ex = sx + Math.sin(a.phi * D2R) * len, ey = sy - Math.cos(a.phi * D2R) * len;
    g.strokeStyle = MAT.dash; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); } }
  g.textAlign = 'center'; g.font = `700 ${Math.max(14, sc * 0.3)}px "Space Grotesk", Inter, sans-serif`;
  for (const B of Object.values(W.bases || {})) { if (GATES.on && B.door) continue;   // Z157: a base with a door has its name over the door (view_gates.js)
    if (B.gx < vx0 || B.gx > vx1 || B.gy < vy0 || B.gy > vy1) continue; const open = B.openT > 0, sgn = B.face === 'N' ? 1 : -1;   // K24: the base gate (opens before a unit pulls out) and its sign
    g.fillStyle = open ? '#f0c878' : '#2c2622'; g.fillRect(X(B.gx - 0.7), Math.min(Y(B.gy), Y(B.gy - sgn * 0.18)), 1.4 * sc, Math.abs(Y(B.gy) - Y(B.gy - sgn * 0.18)));
    g.font = `700 ${Math.max(10, Math.round(sc * 0.2))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.85)'; g.fillStyle = B.kind === 'fire' ? '#ff8a70' : B.kind === 'med' ? '#ffffff' : '#9fc0ff';
    const ty = Y(B.gy - sgn * 0.75); g.strokeText(B.name, X(B.gx), ty); g.fillText(B.name, X(B.gx), ty); g.textAlign = 'left'; }
  { const Bp = W.busker && W.busker.p; if (Bp && Bp.mode === 'busk' && Bp.x > vx0 && Bp.x < vx1 && Bp.y > vy0 && Bp.y < vy1) for (const o of [0, 30]) {   // K16: notes in the air, above the night light so they read from far
    const f = ((W.cycle + o) % 60) / 60, a = (1 - f * 0.85).toFixed(2), tx = X(Bp.x) + (o ? -0.22 : 0.15) * sc, ty = Y(Bp.y) - (0.2 + f * 0.35) * sc; g.font = `bold ${Math.max(15, Math.round(0.34 * sc))}px sans-serif`;
    g.lineWidth = 3; g.strokeStyle = `rgba(30,18,8,${a})`; g.fillStyle = `rgba(255,205,110,${a})`; g.strokeText(o ? '♫' : '♪', tx, ty); g.fillText(o ? '♫' : '♪', tx, ty); } }
  if (W.game) { const G = W.game, b = W.bag, t = W.cycle;   // K1: rings on the courier and the rivals, the bag, the finish, the score
    for (const b of G.bots || []) { const Q = playerById(W, b.id), q = Q && !Q.dead && Q.foot; if (!q) continue;   // AI-B3: the rival bot's red ring, as the ped rival's
      g.strokeStyle = '#e0453a'; g.lineWidth = Math.max(2, 0.04 * sc); g.beginPath(); g.arc(X(q.x), Y(q.y), 0.2 * sc, 0, Math.PI * 2); g.stroke(); }
    for (const p of W.peds) if (p.role && p.mode !== 'dead') { g.strokeStyle = p.role === 'courier' ? '#ffd24a' : '#e0453a'; g.lineWidth = Math.max(2, 0.04 * sc); g.beginPath(); g.arc(X(p.x), Y(p.y), 0.2 * sc, 0, Math.PI * 2); g.stroke(); }
    if (b && G.mode === 'deliver') { const r = (0.5 + 0.15 * Math.sin(t / 8)) * sc; g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, 0.06 * sc); g.beginPath(); g.arc(X(G.drop.x), Y(G.drop.y), r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#ffb347'; g.font = `800 ${Math.max(10, Math.round(0.22 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('META', X(G.drop.x), Y(G.drop.y) - r - 4); g.textAlign = 'left'; }
    if (b) { const up = b.holder ? 0.28 : 0; g.fillStyle = '#e9b43a'; g.fillRect(X(b.x) - 0.11 * sc, Y(b.y) - (up + 0.07) * sc, 0.22 * sc, 0.14 * sc); g.fillStyle = '#5a3b12'; g.fillRect(X(b.x) - 0.02 * sc, Y(b.y) - (up + 0.12) * sc, 0.04 * sc, 0.06 * sc);
      if (G.mode === 'hold' && b.holder && roleOf(b.holder) !== 'courier') { const f = Math.min(1, (b.t || 0) / COURIER.holdN);
        g.fillStyle = 'rgba(14,10,8,0.7)'; g.fillRect(X(b.x) - 0.3 * sc, Y(b.y) - (up + 0.3) * sc, 0.6 * sc, 0.07 * sc);
        g.fillStyle = '#ffd24a'; g.fillRect(X(b.x) - 0.3 * sc, Y(b.y) - (up + 0.3) * sc, 0.6 * sc * f, 0.07 * sc); } }
    drawCourierLine(c); if (G.to) drawMatch(c); else drawBagArrow(c); }   // MP5: arrows to the bag and the rivals, the table (view_match.js); AI-B3: the bag's arrow alone too
  if (W.ring) { const r = W.ring, on = (W.cycle - r.t0) % PHONE.trill < PHONE.trill / 2;   // K3: the ringing booth (rings spreading, a blinking light)
    if (on) { g.strokeStyle = 'rgba(255,190,90,0.85)'; g.lineWidth = Math.max(2, 0.04 * sc); for (const k of [0.35, 0.6]) { g.beginPath(); g.arc(X(r.x), Y(r.y), k * sc, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(X(r.x), Y(r.y), k * sc, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); } }
    g.fillStyle = on ? '#ffcf4a' : '#7a5a2a'; g.beginPath(); g.arc(X(r.x), Y(r.y) - 0.3 * sc, Math.max(2, 0.07 * sc), 0, Math.PI * 2); g.fill(); }
  for (const tp of myTips(W, VP().id)) { const a = Math.max(0.15, 1 - (W.cycle - tp.t0) / tp.ttl), age = Math.round((W.cycle - tp.t0) / CPS);   // K3: a tip ages — fades, says how old it is
    g.globalAlpha = a; g.strokeStyle = tp.kind === 'seen' ? '#ffd24a' : '#9fe0a0'; g.lineWidth = Math.max(2, 0.05 * sc); g.setLineDash([5, 4]); g.beginPath(); g.arc(X(tp.x), Y(tp.y), 0.45 * sc, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = g.strokeStyle; g.font = `800 ${Math.max(10, Math.round(0.2 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText(tp.kind === 'seen' ? `? ${age} s temu` : 'skrzynka', X(tp.x), Y(tp.y) - 0.55 * sc); g.textAlign = 'left'; g.globalAlpha = 1; }
  { const tp = myTips(W, VP().id).at(-1); if (tp) { const tx = X(tp.x), ty = Y(tp.y), m = 34;   // Z43: an arrow at the screen edge to the newest tip, with the distance
      if (tx < m || tx > Wd - m || ty < m || ty > Hd - m) { const cx2 = Wd / 2, cy2 = Hd / 2, dx = tx - cx2, dy = ty - cy2, k = Math.min((Wd / 2 - m) / Math.abs(dx || 1e-6), (Hd / 2 - m) / Math.abs(dy || 1e-6));
        const ax = cx2 + dx * k, ay = cy2 + dy * k, an = Math.atan2(dy, dx), me = posOf(W, VP()); g.save(); g.translate(ax, ay); g.rotate(an);
        g.fillStyle = tp.kind === 'seen' ? '#ffd24a' : '#9fe0a0'; g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
        g.font = `800 ${Math.max(11, Wd / 70)}px Inter, sans-serif`; g.textAlign = 'center'; const dd = Math.hypot(tp.x - me.x, tp.y - me.y);
        g.fillText(typeof ODL === 'object' ? odlTxt(dd) : Math.round(dd) + ' bl', ax - Math.cos(an) * 26, ay - Math.sin(an) * 26 + 4); g.textAlign = 'left'; } } }
  if (VP().tipMsg && W.cycle - VP().tipMsg.t0 < 140) { g.font = `800 ${Math.max(13, Wd / 45)}px "Space Grotesk", Inter, sans-serif`; const tw = g.measureText(VP().tipMsg.text).width, y0 = Hd * 0.13;
    g.globalAlpha = Math.min(1, (140 - (W.cycle - VP().tipMsg.t0)) / 30); g.fillStyle = 'rgba(14,10,8,0.8)'; g.fillRect(Wd / 2 - tw / 2 - 12, y0, tw + 24, Wd / 28); g.fillStyle = '#ffd24a';
    g.textAlign = 'center'; g.fillText(VP().tipMsg.text, Wd / 2, y0 + Wd / 28 * 0.72); g.textAlign = 'left'; g.globalAlpha = 1; }   // Z43: what the call said, for 7 s
  if (!ORDER3D.on) for (const L of ROOFNET.ladders) { const w = L.wall; if (L.rail || w.x < vx0 - 1 || w.x > vx1 + 1 || w.y < vy0 - 1 || w.y > vy1 + 1) continue;
    drawLadder(g, L, proj, sc); }   // Z48: a fire escape (v118: not a platform's stairs — view_rail.js); Z209: drawn among the buildings (view_build.js)
  if (VP().foot && VP().foot.fall && !VP().foot.fall.dach) {   // Z59: tumbling down (Z519: a roof's fall — view_dachy.js's puppet)
    const f = VP().foot, F = f.fall, hh = F.h * (1 - (F.t / F.T) ** 2), [px, py] = proj(f.x, f.y, hh), s = persS(E, hh);
    g.save(); g.translate(px, py); g.rotate(f.heading * D2R); g.fillStyle = '#ffd08a'; g.beginPath(); g.ellipse(0, 0, 0.11 * sc * s, 0.08 * sc * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, -0.07 * sc * s, 0.045 * sc * s, 0, Math.PI * 2); g.fill(); g.fillRect(-0.13 * sc * s, -0.02 * sc * s, 0.26 * sc * s, 0.03 * sc * s);
      g.restore(); }
  // Z20: you on a roof (above the buildings)
  for (const Q of W.players) if (!(ORDER3D.on && onLadder(Q))) drawUp(g, c, Q);   // Z209: one on a fire escape is drawn with it (view_build.js)
  { const Mg = W.magnet, Y0 = yardRect(); if (Mg && Y0 && Mg.x > vx0 - 1 && Mg.x < vx1 + 1 && Mg.y > vy0 - 1 && Mg.y < vy1 + 1) { const hb = 2.4, hm = hb - 0.7 * (1 - (Mg.h || 0)) - 0.25;   // K26 (readability): the gantry beam over the yard and the magnet hanging from it
    const a = proj(Y0.x0 - 0.3, Mg.y, hb), b = proj(Y0.x1 + 0.3, Mg.y, hb), [cx, cy] = proj(Mg.x, Mg.y, hb), [px, py] = proj(Mg.x, Mg.y, hm), s = persS(E, hm);
    g.strokeStyle = '#4a4440'; g.lineWidth = Math.max(3, 0.1 * sc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = '#c98a2e'; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.strokeStyle = '#2a2622'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
    g.fillStyle = '#3a3d40'; g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, 0.04 * sc); g.beginPath(); g.arc(px, py, 0.3 * sc * s, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#ffb347'; g.beginPath(); g.arc(px, py, 0.08 * sc * s, 0, Math.PI * 2); g.fill(); } }
  // K17: GOL! is big; v55: the dark shadow was inside this comment (never drawn)
  // Z264: the damage numbers of a burst drawn as one sum (popShow)
  const pf = g.font; for (const q of popShow(W.popups)) { g.font = q.big ? `800 ${Math.max(28, sc * 0.9)}px "Space Grotesk", Inter, sans-serif` : pf; g.globalAlpha = Math.min(1, q.t / 12);
    g.fillStyle = MAT.inkDark; g.fillText(q.txt, X(q.x) + 2, Y(q.y) - (34 - q.t) * sc * 0.02 - 0.2 * sc + 2);
    g.fillStyle = MAT.ink; g.fillText(q.txt, X(q.x), Y(q.y) - (34 - q.t) * sc * 0.02 - 0.2 * sc); }
  g.globalAlpha = 1; g.textAlign = 'left';
}
function hud_1400_player(c) {   // punches, your weapon, ARESZTOWANY, the wanted heads, NIE ŻYJESZ
  const { Wd, Hd, P, X, Y, ax, ay, cx, cy, E, proj, sc, vx0, vx1, vy0, vy1, vpose } = c;
  for (const P of W.players) if (P.punchT > 0 && P.foot) drawPunch(g, X, Y, sc, P);   // Z85: an arm with a fist or a leg (view_crane.js); Z111: everyone's
  if (!(typeof DOL === 'object' && DOL.on)) { const P = VP(), gun = P.foot ? P.weapon : carGun(P), name = P.foot ? (gun ? WEAPON[gun].name : 'pięści') : gun ? WEAPON[gun].name + ' (z okna, w lewo)'
    : P.weapon ? WEAPON[P.weapon].name + ' (z auta tylko pistolet, karabin)' : '', n = gun ? counter(P, gun) : null;   // Z16: weapon and ammo in the picture
    // Z110: in a car — the gun that fires out of the window (Z32), not "you don't shoot from a car"; Z112: the viewer's own count
    if (name) { g.font = `700 ${Math.max(13, Wd / 48)}px "Space Grotesk", Inter, sans-serif`; const txt = n != null ? `${name}  ${String(n).padStart(2, '0')}` : name, tw = g.measureText(txt).width;
      const bh = Wd / 30, it = P.foot ? gun : gun || P.weapon, iw = typeof WICON === 'object' && WICON.on && wiconOf(it) ? Math.round(bh * 1.5) : 0, ix = iw ? iw + 8 : 0;   // Z357
      g.fillStyle = 'rgba(14,10,8,0.72)'; g.fillRect(12, Hd - 12 - bh, tw + 20 + ix, bh);
      if (iw) drawWIcon(g, it, 20 + iw / 2, Hd - 12 - bh / 2, iw, n === 0 || it !== gun ? 0.45 : 1);   // (D523: the icon first; dim — empty or not from a car)
      g.fillStyle = n === 0 ? '#ff7a5c' : MAT.ink; g.fillText(txt, 22 + ix, Hd - 12 - bh * 0.3); } }
  if (VP().busted) { g.fillStyle = 'rgba(14,10,8,0.6)'; g.fillRect(0, Hd * 0.4, Wd, Hd * 0.2); g.textAlign = 'center'; g.fillStyle = '#7fb0ff';
    g.font = `700 ${Math.round(Wd / 22)}px Inter, sans-serif`;
    g.fillText('ARESZTOWANY', Wd / 2, Hd * 0.49); g.fillStyle = MAT.ink; g.font = `500 ${Math.round(Wd / 48)}px Inter, sans-serif`;
    g.fillText(polOf(W).fine && !VP().formW ? `MANDAT −${polFineOf(W, VP())} pkt, broń zostaje (policja łagodna)` : 'poziom poszukiwania wraca do 0, wynik zostaje', Wd / 2, Hd * 0.555);
    g.textAlign = 'left'; }
  {   // S5: wanted level as cop heads, top centre (4 seen in the demo; the 5th is OWN)
    // Z265 (18.12, own — the night audit: „five grey circles at the top from the start”): an empty place a thin ring (WANTPIP), not a grey head with its cap
    const r = Wd / 95, gap = r * 2.9, hu = copHud(W, VP()), pol = polOf(W), nh = pol.max;   // (Z150: mild 3 heads, off none)
    for (let k = 0; k < nh; k++) { const x = Wd / 2 + (k - (nh - 1) / 2) * gap, y = r * 2.6, on = k < (VP().wanted || 0);
      if (on && VP().wantedFlash > 0 && Math.floor(W.cycle / 3) % 2) continue; g.globalAlpha = on ? (hu.dim ? 0.45 : 1) : 0.28; g.fillStyle = on ? (k >= 4 ? '#ff7a5c' : MAT.ink) : MAT.ink;
      if (on && hu.ring > 0 && k === VP().wanted - 1) { g.strokeStyle = '#7fb0ff'; g.lineWidth = Math.max(1.5, r * 0.28); g.beginPath();   // Z159: the time to this star's drop
        g.arc(x, y + r * 0.1, r * 1.45, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * hu.ring); g.stroke(); }
      if (!on && WANTPIP.on) { g.globalAlpha = WANTPIP.a; g.strokeStyle = MAT.ink; g.lineWidth = Math.max(1, r * WANTPIP.w); g.beginPath();
        g.arc(x, y + r * 0.25, r * WANTPIP.r, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; continue; }   // (Z265: a free place, barely there)
      g.beginPath(); g.arc(x, y + r * 0.25, r, 0, Math.PI * 2); g.fill(); g.fillStyle = on ? '#2f4f8f' : MAT.inkDark; g.fillRect(x - r * 1.1, y - r * 0.95, r * 2.2, r * 0.7); g.globalAlpha = 1; }
    if (polMode(W) !== 'full') { g.font = `800 ${Math.max(10, Math.round(r * 1.1))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = pol.off ? '#9fc0ff' : '#c9b89c';
      g.fillText(pol.off ? 'BEZ POLICJI' : 'POLICJA ŁAGODNA', Wd / 2, pol.off ? r * 2.6 : r * 5.2); g.textAlign = 'left'; } }   // Z150: the mode under the heads
  if (VP().dead && (VP().deathCause || typeof deathLine === 'function')) { g.fillStyle = 'rgba(14,10,8,0.6)'; g.fillRect(0, Hd * 0.4, Wd, Hd * 0.2); g.textAlign = 'center'; g.fillStyle = '#ff7a5c';   // Z34: why you died
    g.font = `700 ${Math.round(Wd / 22)}px Inter, sans-serif`; g.fillText('NIE ŻYJESZ', Wd / 2, Hd * 0.49); g.fillStyle = MAT.ink; g.font = `500 ${Math.round(Wd / 48)}px Inter, sans-serif`;
    g.fillText(typeof deathLine === 'function' ? deathLine(W, VP()) : VP().deathCause, Wd / 2, Hd * 0.555); g.textAlign = 'left'; }   // Z264: for the player, a guest too (view_msgs.js)
}
// zmenu (D982): under the Esc menu (view_menu.js) the pause's own picture is not drawn — the menu says PAUZA
function hud_2400_pause(c) { if (paused && !(window.__furki && window.__furki.det) && !(typeof MENU === 'object' && MENU.open)) drawPause(c); }   // Z264: the picture dimmed, the keys
// Z264 (18.12, own — the night audit of v230, docs: ~/.cache/furki-wt/audit-v230.md): under the soldiers' burst fire each hit's '-8' (base_army.js;
// police.js, weapons.js alike) rose from the same spot and they piled into an unreadable white column. The damage numbers close in place and time
// are drawn as one: their sum, where the newest is (it grows as the hits come). View only: W.popups as the step made them.
const POPSUM = { on: true, r: 0.8, dt: 24, plus: true };   // r: blocks apart at most, dt: steps apart at most (a popup lives 30)
// Z271 (D212): plus — the same score of a burst of hits ('+10' a bullet in a car, shotCar) folded likewise into one '+40' where the newest is:
// a machine gun's '+10's rose from the car one over the other into a smudged '+1016' (false: each drawn, as v234)
function popShow(list) {   // pure: the popups to draw — a damage number ('-8') folded into a newer one within POPSUM.r b and POPSUM.dt steps
  if (!POPSUM.on) return list; const out = [], dmg = /^-(\d+)$/, by = list.map((q, i) => [q, i]).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]);   // (the newest first)
  for (const [q, i] of by) { const m = dmg.exec(String(q.txt)); if (!m && POPSUM.plus && /^\+\d+$/.test(String(q.txt))) { popPlus(out, q, i); continue; }
    if (!m) { out.push({ q, i }); continue; }
    const to = out.find((o) => o.q.sum && Math.hypot(o.q.x - q.x, o.q.y - q.y) < POPSUM.r && Math.abs(o.q.t - q.t) < POPSUM.dt);
    if (to) { to.q.sum += +m[1]; to.q.n++; to.q.txt = `-${to.q.sum}`; } else out.push({ q: { ...q, sum: +m[1], n: 1 }, i }); }
  return out.sort((a, b) => a.i - b.i).map((o) => o.q); }   // (in the list's order, as before)
function popPlus(out, q, i) {   // Z271: a '+N' onto a newer equal '+N' near it (the first stays the step's own object until another joins it)
  const to = out.find((o) => o.plus === q.txt && Math.hypot(o.q.x - q.x, o.q.y - q.y) < POPSUM.r && Math.abs(o.q.t - q.t) < POPSUM.dt);
  if (!to) { out.push({ q, i, plus: q.txt, n: 1 }); return; } if (to.n === 1) to.q = { ...to.q }; to.n++; to.q.txt = `+${to.n * +q.txt.slice(1)}`; }
// Z264 (18.12, own — the night audit of v230, docs: ~/.cache/furki-wt/audit-v230.md): P paused with a small „pauza · P” over your own figure, the
// picture as bright as in play — easy to miss, it looked like a freeze. Now the picture dims and a panel in the middle says PAUZA and the keys.
const PAUSEUI = { on: true, dim: 0.55 };
function pauseRows() { return [['P', 'graj dalej'], ...(typeof TITLE === 'object' && TITLE ? [['Esc', 'menu']] : [])]; }   // (Esc: the start menu, view_title.js — where there is one)
function drawPause(c) {   // view_hud.js drawOverlays while paused (not on a deterministic probe run)
  const { Wd, Hd } = c; if (!PAUSEUI.on) { g.fillStyle = MAT.ink; g.globalAlpha = 0.85; g.font = `600 ${Math.round(Wd / 28)}px Inter, sans-serif`; g.textAlign = 'center';
    g.fillText('pauza · P', Wd / 2, Hd / 2); g.textAlign = 'left'; g.globalAlpha = 1; return null; }   // (v231's)
  const rows = pauseRows(), big = Math.round(Wd / 16), fs = Math.round(Math.max(13, Wd / 44)), pw = Math.min(Wd - 24, Math.max(big * 5.2, fs * 16)), ph = big * 1.4 + rows.length * fs * 1.7 + fs;
  const x = Wd / 2 - pw / 2, y = Hd / 2 - ph / 2; g.save(); g.globalAlpha = 1; g.fillStyle = `rgba(8,6,4,${PAUSEUI.dim})`; g.fillRect(0, 0, Wd, Hd);
  g.fillStyle = 'rgba(20,14,10,0.92)'; g.fillRect(x, y, pw, ph); g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, Wd / 400); g.strokeRect(x, y, pw, ph);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffb347'; g.font = `800 ${big}px "Space Grotesk", Inter, sans-serif`; g.fillText('PAUZA', Wd / 2, y + big * 0.85);
  g.font = `600 ${fs}px Inter, sans-serif`; rows.forEach(([k, what], i) => { const ry = y + big * 1.4 + fs * (0.9 + i * 1.7); g.fillStyle = '#ffe2b0'; g.textAlign = 'right';
    g.fillText(k, Wd / 2 - fs * 0.6, ry); g.fillStyle = MAT.ink; g.textAlign = 'left'; g.fillText('— ' + what, Wd / 2 - fs * 0.1, ry); });
  g.restore(); g.textAlign = 'left'; return { x, y, w: pw, h: ph, rows }; }
function drawCopTalk(c) {   // Z149, Z152: bubbles over officers (and 'PUSZCZAJ!' over a player) — ≤ 3 in view, nearest first, a warning always (talkShown,
  // police_tackle.js); the two-ended bar over a player in cuffs (KAJDANKI: the police's blue fills, your orange is what you hammer back) or pulled
  // out of his car (WYCIĄGANIE)
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = c, me = posOf(W, VP()), inView = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
  g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.9)';
  const put = [];   // (two officers side by side: the second line goes above the first, not over it)
  for (const Q of W.players) { const q = Q.foot; if (q && barOf(W, Q) > 0 && inView(q.x, q.y)) put.push([X(q.x), Y(q.y) - 0.42 * sc - 4, 0.5 * sc]); }   // (nor over a bar)
  const lay = typeof UKLAD === 'object', nav = lay ? [ukladBox('gps'), ukladBox('gpsNapis')].filter(Boolean) : [];   // v273i (D1711): the GPS arrow and its label (the last
  // frame's, view_gps.js) — „STÓJ! POLICJA!” lay under the arrow (D1690 run1/15): a shout moves a line up (or down) off them
  const clash = (x, y, w, fs) => put.some((q) => Math.abs(q[0] - x) < q[2] + w && Math.abs(q[1] - y) < fs)
    || nav.some((b) => x - w < b.x + b.w && b.x < x + w && y - fs < b.y + b.h && b.y < y + fs * 0.25);
  for (const b of talkShown(W, me.x, me.y, inView)) { const fs = Math.max(typeof UKLAD === 'object' && UKLAD.frame ? UKLAD.frame.px || 0 : 0,   // (v274j, D1830: a phone's floor)
    Math.max(11, Math.round((b.k <= 2 ? 0.22 : 0.18) * sc))); g.font = `900 ${fs}px Inter, sans-serif`;
    const x = X(b.x), w = g.measureText(b.txt).width / 2 + 4, y0 = Y(b.y) - 0.34 * sc; let y = y0;
    for (let k = 0; k < 4 && clash(x, y, w, fs); k++) y -= fs * 1.1;
    if (nav.length && clash(x, y, w, fs)) for (let k = 0, y1 = y0; k < 12; k++) { y1 -= fs * 1.1; if (!clash(x, y1, w, fs)) { y = y1; break; }   // (further up past the arrow,
      const y2 = y0 + (k + 1) * fs * 1.1; if (!clash(x, y2, w, fs)) { y = y2; break; } }   // or down)
    put.push([x, y, w]); if (lay) { ukladKom('okrzyk', x - w, y - fs, 2 * w, fs * 1.25); const F = UKLAD.frame; (F.okrzyki || (F.okrzyki = [])).push(F.kom.okrzyk); }   // (v274f
    // D1790: every shout of this frame — the GPS label, drawn later, keeps clear of them: the label moved onto one the shout had left room for)
    g.fillStyle = b.k <= 2 ? '#ffe36a' : b.k === 6 ? '#ffd08a' : '#9fc0ff'; g.strokeText(b.txt, x, y); g.fillText(b.txt, x, y); }
  if (typeof copRadio === 'function') for (const b of copRadio(W, inView)) { const fs = Math.max(10, Math.round(0.15 * sc)); g.font = `italic 800 ${fs}px Inter, sans-serif`;
    const x = X(b.x), w = g.measureText(b.txt).width / 2 + 4; let y = Y(b.y) - 0.55 * sc;   // Z182: an empty police car's radio over it (police_eyes.js)
    for (let k = 0; k < 4 && put.some((q) => Math.abs(q[0] - x) < q[2] + w && Math.abs(q[1] - y) < fs); k++) y -= fs * 1.1;
    put.push([x, y, w]); g.fillStyle = '#b8f0a8'; g.strokeText(b.txt, x, y); g.fillText(b.txt, x, y); }
  for (const Q of W.players) { const v = barOf(W, Q), q = Q.foot || (Q.car && Q.car.st); if (!(v > 0) || !q || !inView(q.x, q.y) || Q.dead) continue;
    const w = 0.9 * sc, h = Math.max(5, 0.08 * sc), x0 = X(q.x) - w / 2, y0 = Y(q.y) - (Q.foot ? 0.42 : 0.7) * sc;
    g.fillStyle = 'rgba(20,14,10,0.85)'; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); g.fillStyle = '#ffb070'; g.fillRect(x0, y0, w, h);
    g.fillStyle = Q.busted ? '#ff5a4a' : '#6f9dff'; g.fillRect(x0, y0, w * Math.min(1, v), h);
    g.font = `800 ${Math.max(9, Math.round(0.13 * sc))}px Inter, sans-serif`; g.lineWidth = 3; g.fillStyle = '#f4ead8'; const t = Q.foot ? 'KAJDANKI' : 'WYCIĄGANIE';
    g.strokeText(t, X(q.x), y0 - 3); g.fillText(t, X(q.x), y0 - 3); }
  drawHeat(c); g.textAlign = 'left'; }
const WANTPIP = { on: true, a: 0.2, w: 0.16, r: 0.7 };   // Z265: the empty wanted places — alpha, the ring's width and radius (of r); on false: v231's grey heads
function drawHeat(c) {   // Z150: the other wanted players' heads over them (the network's rows carry the level: a guest sees them too) — who the police are after
  if (!POLMODE.on || polOf(W).off) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = c, me = VP();
  for (const Q of W.players) { const q = Q.foot || (Q.car && Q.car.st); if (Q === me || !q || !(Q.wanted > 0) || Q.dead || q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue;
    const r = Math.max(2.5, 0.05 * sc), y = Y(q.y) - (Q.foot ? 0.62 : 0.85) * sc;
    for (let k = 0; k < Q.wanted; k++) { const x = X(q.x) + (k - (Q.wanted - 1) / 2) * r * 2.6; g.fillStyle = k >= 4 ? '#ff7a5c' : '#f1e8d8'; g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2f4f8f'; g.fillRect(x - r * 1.1, y - r * 1.2, r * 2.2, r * 0.7); } } }
// Z209 (Michał 5.12, the scene „schody”: „gracz wystaje ponad schody, wchodząc”, OWN): the fire escape is drawn among the buildings in the
// order of what is nearer the eye (view_build.js, ORDER3D) — under the roof of its block seen from that roof, over its wall seen from the
// street — and whoever is on it is drawn with it: after the landings and flights below him, before those above him
const onLadder = (Q) => !!(Q && Q.foot && Q.foot.stair && Q.foot.stair.L && !Q.foot.stair.L.rail && !Q.foot.stair.L.gang && !Q.crane && footUpZ(Q.foot) != null);
const ludLadA = (ups, z, dz) => (typeof LUDUP === 'object' && LUDUP.on && ups.some(([uz]) => uz < z && uz > z - dz) ? 'rgba(44,34,28,0.4)' : 'rgba(44,34,28,0.92)');   // Z521
// (D3045): the grated landing right over one climbing to it lets his figure show through (it hid him whole — the old blob or the new figure alike)
function drawLadder(g, L, proj, sc, ups = []) {   // Z48: landings, flights between; ups: [[z, draw]] — those on it
  // Z519 (v281p, D2698): read from above as a fire escape — grated iron landings with a rust railing on their outer edge, flights of light treads
  // between dark stringers (was a thin ochre line and a brown pad, Michał 31.12: „Nie ustawiłeś chyba żadnych schodów przeciwpożarowych!!”)
  const w = L.wall, sg = Math.sign(L.base.x - w.x), o = sg * 0.22, x = w.x + o, X2 = w.x + sg * 0.32, n = Math.max(1, Math.round(w.h)), parts = [], lw = Math.max(1, sc * 0.03);
  const line = (a, b, col, k) => { g.strokeStyle = col; g.lineWidth = Math.max(1, lw * k); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  for (let k = 1; k <= n; k++) { const z = w.h * k / n; parts.push([z, () => { const a = proj(X2, w.y - 0.34, z), b = proj(X2, w.y + 0.34, z), c = proj(w.x, w.y + 0.34, z),
    d = proj(w.x, w.y - 0.34, z); g.fillStyle = ludLadA(ups, z, w.h / n); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
    for (let t = 1; t < 6; t++) line(proj(X2, w.y - 0.34 + 0.68 * t / 6, z), proj(w.x, w.y - 0.34 + 0.68 * t / 6, z), 'rgba(150,110,70,0.7)', 0.6);   // the grating
    line(a, b, '#d0602a', 1.6); line(a, d, '#d0602a', 1.2); line(b, c, '#d0602a', 1.2); }]); }   // the railing
  for (let k = 0; k < n; k++) { const z0 = w.h * k / n, z1 = w.h * (k + 1) / n, s = k % 2 ? 1 : -1; parts.push([z0 + 1e-6, () => {   // a flight goes by its foot
    const P = (u, e, z) => proj(w.x + sg * e, w.y + s * 0.28 - s * 0.56 * u, z), za = (u) => z0 + (z1 - z0) * u;
    for (let t = 1; t < 7; t++) line(P(t / 7, 0.12, za(t / 7)), P(t / 7, 0.3, za(t / 7)), '#e6b878', 1.1);   // the treads
    line(P(0, 0.12, z0), P(1, 0.12, z1), '#2a201a', 1.4); line(P(0, 0.3, z0), P(1, 0.3, z1), '#2a201a', 1.4); }]); }   // the stringers
  for (const [z, f] of ups) parts.push([z + 2e-6, f]);
  parts.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); }
function drawUp(g, c, Q) {   // Z20: someone up there — on a roof, a platform, in a train, on a stair (v118: view_rail.js footUpZ); the others in their colour
  // (a guest: at the level his frame says); in the town between their two steps, as the trains are
  const { E, proj, sc } = c, ax = c.bx ?? c.ax, ay = c.by ?? c.ay, f = Q.foot, fz = footUpZ(f), me = Q === VP(); if (fz == null || Q.crane || f.ride) return;   // (Z248: bx — the body, not the drone;
  // Z345 (D485): in a train he sits in its car, hidden as in a car — Michał 21.12: „widoczna »przez dach« albo jakby stała na pociągu”)
    const q = MAPCAP.city && !me && prevPose && prevPose.players && prevPose.players[Q.id], o = (q && q.foot) || f, al = c.alpha ?? 1, ix = o.x + (f.x - o.x) * al;
    const [px, py] = proj(me && MAPCAP.city ? ax : q ? ix : f.x, me && MAPCAP.city ? ay : q ? o.y + (f.y - o.y) * al : f.y, fz), s = persS(E, fz), a = f.heading * D2R,
      col = me ? '#ffd08a' : '#ffb070';
    if (MAPCAP.city && typeof drawZapUp === 'function' && drawZapUp(g, Q, px, py, sc * s, a)) return;   // Z211: shocked on the rail's bed (view_zap.js); Z521 (D3040):
    // else the street's figure in his pose (view_ludzie.js ludUpFig — walking, sprinting, standing, the fists, the gun, his ring)
    g.save(); g.translate(px, py); g.rotate(a);
    const rk = Q === W.players[0] ? W : Q; if (MAPCAP.city && (Q.dead || f.down > 0)) drawRag(g, sc * s, col, ragAge(W, rk, true), 0.71, MAT.inkDark);   // (town: lying)
    else { if (MAPCAP.city) ragAge(W, rk, false); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 0.11 * sc * s, 0.08 * sc * s, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = MAT.inkDark;
      g.beginPath(); g.arc(0, -0.07 * sc * s, 0.045 * sc * s, 0, Math.PI * 2); g.fill(); }
    g.restore();
    if (me) { g.strokeStyle = '#ffd08a'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, 0.2 * sc * s, 0, Math.PI * 2); g.stroke(); } }
// Z235 (GitHub PR #4 B): the event log as DOM nodes, every text through textContent — an event's text carries players' names (weapons.js pname,
// a guest's nickname; a network guest shows the host's text), so it is never markup; the same <li><span class="c">c N</span><span[ class="k"]>…
const LOG_START = 'Start w aucie A. Pieszy przechodzi przez jezdnię kilka bloków przed tobą.';
function logFill(ul, evs, doc = document) {
  const li = (c, text, kill) => { const L = doc.createElement('li'), a = doc.createElement('span'), b = doc.createElement('span');
    a.className = 'c'; a.textContent = 'c ' + c; if (kill) b.className = 'k'; b.textContent = String(text); L.appendChild(a); L.appendChild(b); return L; };
  const rows = evs.length ? evs.map((e) => li(e.c, e.text, e.kind === 'kill')) : [li(0, LOG_START, false)];
  ul.textContent = ''; for (const L of rows) ul.appendChild(L); }
