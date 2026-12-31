// @furki rank=2004 view
// furki — Z392 (zspawn, D760–D761), drawing only (odrodzenie.js holds the spawn points and the protection): a protected player blinks — a
// white-blue ring round him on and off four times a second, so everyone sees he cannot be hurt yet; your own protection's seconds on the
// screen; the spawn points on the whole map (M) with the legend's line (the network game). Nothing here writes the world.
const ODRV = { ring: '#bfe6ff', core: 'rgba(191,230,255,0.28)', blink: 3 };
function drawOdrOchrona(R) {   // each protected player in view: the blinking ring (as the host or a guest has him: P.ochr, NETF och)
  const { X, Y, sc } = R, t = W.cycle || 0; if (Math.floor(t / ODRV.blink) % 2) return;
  for (const Q of W.players) { if (!odrShield(W, Q)) continue; const q = posOf(W, Q); if (!q || q.x < R.vx0 - 1 || q.x > R.vx1 + 1 || q.y < R.vy0 - 1 || q.y > R.vy1 + 1) continue;
    const r = sc * (Q.foot ? 0.3 : 0.7); g.fillStyle = ODRV.core; g.beginPath(); g.arc(X(q.x), Y(q.y), r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ODRV.ring; g.lineWidth = Math.max(2, sc * 0.05); g.stroke(); } }
function hud_2387_odrodz(c) {   // your protection's seconds (top middle) — the spawn points on the whole map: mapa_2387_odrodz
  const me = typeof VP === 'function' ? VP() : W.players[0], left = me ? odrLeft(W, me) : 0;
  if (left > 0) { const s = (left / CPS).toFixed(1).replace('.', ','), txt = `OCHRONA PO ODRODZENIU ${s} s — strzał albo auto ją kończą`;
    g.save(); g.font = `700 ${Math.max(13, Math.round(c.Wd / 60))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,14,20,0.9)';
    g.fillStyle = ODRV.ring; g.strokeText(txt, c.Wd / 2, Math.round(c.Hd * 0.16)); g.fillText(txt, c.Wd / 2, Math.round(c.Hd * 0.16)); g.restore(); } }
function mapa_2387_odrodz(M) {   // zmapa (D923, U-52): the spawn points on the whole map — white diamonds (were green, as the metro's line); their legend row:
  // view_mapa_dane.js odrodzenie. Called only while the whole map is drawn (view_minimap.js), so never after NIE ŻYJESZ or in a pause (U-17)
  if (!ODR.on || typeof MAPAIK !== 'object') return; const s = Math.max(5, M.r * 1.4); for (const q of odrPoints()) { const [x, y] = M.pt(q.x, q.y); MAPAIK.diamond('#f4f4f4')(g, x, y, s); } }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_2007_odrOchrona(R) { if (ODR.on) drawOdrOchrona(R); }   // Z392: a protected player blinks
