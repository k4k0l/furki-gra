// @furki rank=1436 view
// furki — zprom (Michał 28.12 „2 b+c” on D1161, D1191, OWN): the ferry's departures board at both terminals — a post on the slip street's
// pavement by the ramp, a dark board with amber figures (the sodium town's own light): where it sails and in how many seconds the ramp goes
// up („ODPŁYWA ZA 7 s”), „ODPŁYWA” while it goes up, „NASTĘPNY ZA 23 s” while the ferry is away. What it says is ferry.js ferryBoard — the
// ferry's state alone, which the network frame carries: the guest's board says what the host's does. On the map M: „terminal promu”.
const PROMV = { post: '#4a4036', board: '#1a140e', edge: '#6a5440', ink: '#ffb347', hot: '#ffd890', glow: [255, 179, 71], h: 1.15, off: 1.2, side: 1.9 };
function promSpots() {   // → [{ s, x, y }] the two boards: s the terminal (−1 q0, +1 q1), on the pavement beside the slip, off the ramp's end
  if (typeof FX !== 'object' || !FX) return []; const out = [];
  for (const s of [-1, 1]) { const u = s < 0 ? FX.q0 - PROMV.off : FX.q1 + PROMV.off, [x, y] = FX.ax === 'y' ? [FX.w + PROMV.side, u] : [u, FX.w + PROMV.side]; out.push({ s, x, y }); }
  return out; }
function promLines(F, s) {   // → [the board's top line, its figures, blink] for terminal s
  const B = ferryBoard(F, s), top = 'PROM → ' + B.to.toUpperCase();
  if (B.sec == null) return [top, 'ODPŁYWA', true];
  return B.here ? [top, `ODPŁYWA ZA ${B.sec} s`, B.k <= FERRY.warn] : [top, `NASTĘPNY ZA ${B.sec} s`, false]; }
const promNight = (R) => Math.max(0, Math.min(1, ((R.dk || 0) - 0.15) / 0.55)) > 0.3;
function promBoards(R) {
  const Wd = typeof W === 'object' && W ? W : null; if (!Wd || !Wd.ferry || typeof ferryBoard !== 'function') return; const { proj, sc } = R, night = promNight(R);
  for (const S of promSpots()) { if (!R.vis({ x0: S.x - 2, x1: S.x + 2, y0: S.y - 2, y1: S.y + 2 })) continue;
    const [top, big, blink] = promLines(Wd.ferry, S.s), [px0, py0] = proj(S.x, S.y, 0), [px, py] = proj(S.x, S.y, PROMV.h);
    const f1 = Math.max(11, Math.round(sc * 0.16)), f2 = Math.max(14, Math.round(sc * 0.26)); g.save();
    g.strokeStyle = PROMV.post; g.lineWidth = Math.max(1.5, sc * 0.05); g.beginPath(); g.moveTo(px0, py0); g.lineTo(px, py); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${f1}px Inter, sans-serif`; const w1 = g.measureText(top).width; g.font = `800 ${f2}px Inter, sans-serif`;
    const w = Math.max(w1, g.measureText('NASTĘPNY ZA 00 s').width, g.measureText(big).width) + f2, hh = f1 * 1.4 + f2 * 1.4, y0 = py - hh;
    g.fillStyle = PROMV.board; g.fillRect(px - w / 2, y0, w, hh); g.strokeStyle = PROMV.edge; g.lineWidth = Math.max(1, f1 * 0.15); g.strokeRect(px - w / 2, y0, w, hh);
    if (night) { g.shadowColor = PROMV.ink; g.shadowBlur = f1; }
    g.fillStyle = PROMV.ink; g.font = `700 ${f1}px Inter, sans-serif`; g.fillText(top, px, y0 + f1 * 0.8);
    g.fillStyle = blink && (Wd.cycle || 0) % 20 < 10 ? PROMV.hot : PROMV.ink; g.font = `800 ${f2}px Inter, sans-serif`; g.fillText(big, px, y0 + f1 * 1.4 + f2 * 0.7);   // (blink: brighter, never gone)
    g.restore(); } }
function promGlow(R) {   // at night the board lights the pavement under it amber
  const Wd = typeof W === 'object' && W ? W : null; if (!Wd || !Wd.ferry) return; const { proj, sc, s2 } = R;
  for (const S of promSpots()) { if (!R.vis({ x0: S.x - 2, x1: S.x + 2, y0: S.y - 2, y1: S.y + 2 })) continue; const [px, py] = proj(S.x, S.y, PROMV.h);
    glow(px * s2, py * s2, 1.3 * sc * s2, PROMV.glow, 0.55); } }
// A1-lite: this module's draw layers — the board over the lit picture by day too (a dawn's or the rain's tint dimmed its figures: probe 28.12),
// its glow in the light pass at night
function layer_5515_promGlow(R) { if (promNight(R)) promGlow(R); }
function layer_7037_promBoard(R) { promBoards(R); }
