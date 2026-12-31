// @furki rank=1870 view
// furki sandbox — view only. Z77: in the crane operator's cabin the camera glides over to the magnet, a panel says what the keys do and
// what the magnet is doing, and whatever it would grab is outlined. Z79: you are in the cabin (a head in its window), not in front of
// it. Z81: a melon smashed by a car or a shot is pink pulp full of black seeds with bits of green rind.
let craneK = 0;   // 0 → the camera on you, 1 → on the magnet (eased per frame)
function craneView(cx, cy) { const Mg = W.magnet; craneK += ((VP().crane && Mg ? 1 : 0) - craneK) * 0.1;
  if (!Mg || craneK < 0.002) { craneK = Mg ? craneK : 0; return [cx, cy]; } return [cx + (Mg.x - cx) * craneK, cy + (Mg.y - cy) * craneK]; }
function craneUnder(Mg) {   // what a press of fire would grab (the same rule as magnet.js)
  const V = W.veh.find((v) => !v.svc && v.sinkT == null && !v.magnet && Math.hypot(v.st.x - Mg.x, v.st.y - Mg.y) < MAG.grab);
  if (V) return { x: V.st.x, y: V.st.y, name: V.t.name }; const J = (W.junk || []).find((j) => Math.hypot(j.x - Mg.x, j.y - Mg.y) < MAG.grab);
  return J ? { x: J.x, y: J.y, name: 'wrak' } : null; }
function drawCrane(c) {
  const Mg = W.magnet; if (!Mg || !VP().crane) return; const { Wd, Hd, X, Y, proj, sc } = c, cab = FIXED.find((F) => F.cab);
  // Z79
  if (cab) { const [px, py] = proj((cab.x0 + cab.x1) / 2, (cab.y0 + cab.y1) / 2, cab.h + 0.05); g.fillStyle = '#ffd08a'; g.beginPath(); g.arc(px, py, Math.max(3, 0.06 * sc), 0, Math.PI * 2); g.fill();
    }
  const T = Mg.state === 'move' ? craneUnder(Mg) : null, load = Mg.load && (Mg.load.veh ? Mg.load.veh.t.name : 'wrak');
  if (T) { g.save(); g.setLineDash([6, 4]); g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, 0.035 * sc); g.beginPath(); g.arc(X(T.x), Y(T.y), 0.5 * sc, 0, Math.PI * 2); g.stroke(); g.restore(); }
  const now = { move: T ? `pod magnesem: ${T.name} — strzał chwyta` : 'pod magnesem pusto — ustaw go nad autem albo wrakiem', lower: 'opuszcza się…', rise: 'pusto — wraca w górę…',
    lift: `podnosi: ${load}…`, carry: Mg.dest && Mg.dest.x === Mg.x && Mg.dest.y === Mg.y ? 'stawia…' : `trzyma: ${load} — strzałki przenoszą, strzał stawia`,
      drop: 'puszcza ładunek…' }[Mg.state] || '';
  const fs = Math.max(11, Math.round(Wd / 75)), l1 = 'ELEKTROMAGNES · strzałki: jazda · F / Ctrl: opuść i chwyć, potem postaw · E: wyjście';
  g.font = `600 ${fs}px Inter, sans-serif`; const w = Math.max(g.measureText(l1).width, g.measureText(now).width) + 28, x0 = (Wd - w) / 2, y0 = Hd - fs * 4.6;
  g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(x0, y0, w, fs * 3.1); g.strokeStyle = '#ffb347'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, fs * 3.1 - 1);
  g.textAlign = 'center'; g.fillStyle = '#ffb347'; g.fillText(l1, Wd / 2, y0 + fs * 1.25); g.fillStyle = MAT.ink; g.fillText(now, Wd / 2, y0 + fs * 2.55); g.textAlign = 'left';
}
function drawMelonSplat(g, x, y, R, q) {   // Z81: pink pulp, a lighter middle, black seeds, a few bits of rind
  const k0 = q.k || 0; g.fillStyle = '#ee6f86'; g.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, rr = R * (0.6 + 0.4 * ((k * 7.7 + k0 * 3) % 1));
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.fillStyle = '#f7a1b0'; g.beginPath(); g.arc(x + R * 0.08, y - R * 0.06, R * 0.42, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2f6a26'; g.lineWidth = Math.max(1.5, R * 0.13); for (let k = 0; k < 3; k++) { const a = k * 2.1 + k0 * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * R * 1.05,
    y + Math.sin(a) * R * 1.05, R * 0.22, a + 2.2, a + 4.1); g.stroke(); }
  g.fillStyle = '#1d1410'; for (let i = 0; i < 16; i++) { const a = i * 2.39996 + k0 * 6.28, rr = R * 0.72 * Math.sqrt((i + 0.5) / 16); g.beginPath(); g.ellipse(x + Math.cos(a) * rr,
    y + Math.sin(a) * rr, Math.max(1, R * 0.06), Math.max(0.7, R * 0.035), a, 0, Math.PI * 2); g.fill(); }
}
function boatLights(LX, LY, x, y, f, r, hl, hw, k) {   // (LX, LY: draw()'s light-layer projection)
    // Z94: a boat at night — red to port (left), green to starboard (right), white at the stern
  glow(LX(x - r[0] * hw + f[0] * hl * 0.3), LY(y - r[1] * hw + f[1] * hl * 0.3), 0.35 * k, [255, 60, 50], 0.6);
  glow(LX(x + r[0] * hw + f[0] * hl * 0.3), LY(y + r[1] * hw + f[1] * hl * 0.3), 0.35 * k, [60, 230, 110], 0.6);
  glow(LX(x - f[0] * hl), LY(y - f[1] * hl), 0.3 * k, [255, 245, 225], 0.55); }
function jetFx(g, J, X, Y, sc, fade, L, nx, ny) {   // Z103: a livelier jet — a puddle that spreads with rings, mist at the tip, streaks pulsing
  // down the stream, drops thrown out in arcs; all from the jet's own clock (J.t), nothing random
  const t = J.t, tx = J.x + J.dx * L, ty = J.y + J.dy * L, grow = Math.min(1, t / 400), a = -Math.atan2(J.dy, J.dx);
  g.fillStyle = `rgba(110,170,215,${(0.2 + 0.15 * grow).toFixed(2)})`; g.beginPath(); g.ellipse(X(tx - J.dx * 0.3), Y(ty - J.dy * 0.3), (0.5 + 0.9 * grow) * sc, (0.3 + 0.6 * grow) * sc, a, 0,
    Math.PI * 2); g.fill();
  g.strokeStyle = `rgba(210,235,255,${(0.35 * fade).toFixed(2)})`; g.lineWidth = 1;
  for (let k = 0; k < 3; k++) { const q = ((t * 0.02 + k / 3) % 1); g.globalAlpha = 1 - q; g.beginPath();
    g.ellipse(X(tx - J.dx * 0.3), Y(ty - J.dy * 0.3), (0.2 + q * (0.6 + 0.8 * grow)) * sc, (0.12 + q * (0.4 + 0.5 * grow)) * sc, a, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1;
  const mist = g.createRadialGradient(X(tx), Y(ty), 0, X(tx), Y(ty), 0.7 * sc); mist.addColorStop(0, `rgba(235,245,255,${(0.35 * fade).toFixed(2)})`); mist.addColorStop(1, 'rgba(235,245,255,0)');
  g.fillStyle = mist; g.fillRect(X(tx) - 0.7 * sc, Y(ty) - 0.7 * sc, 1.4 * sc, 1.4 * sc);
  g.strokeStyle = `rgba(240,250,255,${(0.55 * fade).toFixed(2)})`; g.lineWidth = Math.max(1, 0.025 * sc); g.setLineDash([0.18 * sc, 0.22 * sc]);
  for (const s of [-0.5, 0, 0.5]) { g.lineDashOffset = -((t * 0.09 * sc + s * 7) % (0.4 * sc)); const w = JET.half * s * (0.8 + 0.2 * Math.sin(t * 0.4 + s * 3));
    g.beginPath(); g.moveTo(X(J.x), Y(J.y)); g.lineTo(X(tx + nx * w), Y(ty + ny * w)); g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0;
  g.fillStyle = `rgba(215,238,255,${(0.85 * fade).toFixed(2)})`;
  for (let k = 0; k < 10; k++) { const q = (t * 0.05 + k * 0.1) % 1, side = k % 2 ? 1 : -1, sp = (0.3 + ((k * 3.7) % 1) * 0.5) * q, up = Math.sin(Math.PI * q) * 0.25;   // an arc out to the side
    const x = tx - J.dx * (0.2 + 0.3 * q) + nx * side * sp, y = ty - J.dy * (0.2 + 0.3 * q) + ny * side * sp, r = Math.max(1, (0.025 + 0.03 * up) * sc);
    g.beginPath(); g.arc(X(x), Y(y) - up * sc, r, 0, Math.PI * 2); g.fill(); }
}
function drawPunch(g, X, Y, sc, P = VP()) {   // Z85: the attack is the player's own arm (a jab from the right shoulder, fist) or leg (a kick, shoe): it shoots
  // out and comes back over the 5 cycles of P.punchT; two speed strokes behind it (Z111: any player's, not only the viewer's)
  if (typeof bitOwn === 'function' && bitOwn(P)) return;   // Z518 (v281o; D2771): the blow on his figure instead (view_bitka.js) — no stroke
  const f = P.foot, a = f.heading * D2R, fw = [Math.sin(a), Math.cos(a)], rt = [Math.cos(a), -Math.sin(a)], e = Math.sin(Math.PI * (6 - P.punchT) / 6), kick = (P.punchN || 0) % 2 === 0;
  const s0 = kick ? 0.02 : 0.07, reach = (kick ? FIST.kick : FIST.jab) * (0.35 + 0.65 * e),   // Z119: the limb ends where the blow hits (was up to 0.32 and 0.42 b)
    bx = f.x + rt[0] * s0, by = f.y + rt[1] * s0, hx = bx + fw[0] * reach, hy = by + fw[1] * reach;
  g.lineCap = 'round'; g.strokeStyle = kick ? '#3b3a48' : '#ffd08a'; g.lineWidth = Math.max(2, (kick ? 0.06 : 0.045) * sc);
  g.beginPath(); g.moveTo(X(bx), Y(by)); g.lineTo(X(hx), Y(hy)); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = kick ? '#2a2420' : '#ffd08a'; g.beginPath(); g.arc(X(hx), Y(hy), Math.max(2.5, (kick ? 0.055 : 0.05) * sc), 0, Math.PI * 2); g.fill();
  g.strokeStyle = `rgba(255,240,215,${(0.6 * e).toFixed(2)})`; g.lineWidth = 1;
  for (const k of [-1, 1]) { const ox = rt[0] * k * 0.05, oy = rt[1] * k * 0.05; g.beginPath(); g.moveTo(X(hx - fw[0] * 0.08 + ox), Y(hy - fw[1] * 0.08 + oy));
    g.lineTo(X(hx - fw[0] * 0.2 + ox), Y(hy - fw[1] * 0.2 + oy)); g.stroke(); }
}
function hopShadow(g, x, y, sc, hop) {   // Z91: under the jumping player, smaller and fainter the higher he is
  const q = Math.sin(Math.PI * hop.t / hop.T); g.fillStyle = `rgba(10,8,6,${(0.45 - 0.25 * q).toFixed(2)})`; g.beginPath();
  g.ellipse(x + 0.06 * q * sc, y + 0.08 * q * sc, (0.11 - 0.03 * q) * sc, (0.08 - 0.02 * q) * sc, 0, 0, Math.PI * 2); g.fill(); }
function drawHealth(g, Wd, Hd) {   // D32: your health while it is below 100 (police bullets): a red bar over the stamina bar
  const hp = VP().hp; if (hp == null || hp >= 100) return; const w = Wd / 6, x = 12, y = Hd - 20 - Wd / 15 - 18 - (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0);
  g.fillStyle = 'rgba(14,10,8,0.6)'; g.fillRect(x, y, w, 5); g.fillStyle = hp > 25 ? '#d8452e' : '#ff2a1a'; g.fillRect(x, y, w * hp / 100, 5);
}
function drawStamina(g, Wd, Hd) {   // Z91: a thin bar over the weapon label while you sprint or get your breath back
  const f = VP().foot; if (!f || f.stam == null || f.stam >= SPRINT.max) return; const w = Wd / 6, x = 12, y = Hd - 20 - Wd / 15 - 10 - (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0);
  g.fillStyle = 'rgba(14,10,8,0.6)'; g.fillRect(x, y, w, 5); g.fillStyle = f.stam > SPRINT.min || f.sprinting ? '#ffb347' : '#b05a3a'; g.fillRect(x, y, w * f.stam / SPRINT.max, 5); }
function drawTalk(c) {   // Z88: a '…' bubble over two people chatting (once per pair), a '!' over someone who has just panicked
  const { X, Y, sc } = c; g.font = `700 ${Math.max(10, Math.round(0.16 * sc))}px Inter, sans-serif`; g.textAlign = 'center';
  for (const p of W.peds) { if (p.mode === 'chat' && p.mate && W.peds.indexOf(p) < W.peds.indexOf(p.mate)) { const x = X((p.x + p.mate.x) / 2), y = Y((p.y + p.mate.y) / 2) - 0.32 * sc;
      g.fillStyle = 'rgba(245,238,225,0.9)'; g.beginPath(); g.ellipse(x, y, 0.2 * sc, 0.11 * sc, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2614';
      g.fillText('…', x, y + 0.05 * sc); }
    else if (p.mode === 'panic' && p.timer > REACT2.panicT - 20) { g.fillStyle = '#ffb347'; g.fillText('!', X(p.x), Y(p.y) - 0.25 * sc); } }
  g.textAlign = 'left'; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_1500_crane(c) { drawCrane(c); }   // Z77, Z79
function hud_1600_stamina(c) { drawStamina(g, c.Wd, c.Hd); }   // Z91
function hud_1700_health(c) { drawHealth(g, c.Wd, c.Hd); }   // D32
function hud_1800_talk(c) { drawTalk(c); }   // Z88
