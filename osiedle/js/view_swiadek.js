// @furki rank=1902 view
// furki — Z485 (v281a, D2401/D2403): a witness on the phone to the police (swiadek.js) — a small dark phone at his ear, over his head a dark disc
// with „☎” and a ring that runs down to the moment he gets through (amber, red and blinking for its last third); while he has lost you from
// sight the disc says „?” and the ring goes grey. View layer only: reads W, never writes it. SWIADEK off: view_hud.js draws v280's „☎”.
const VSWIAD = { ear: 0.07, head: 0.21, badge: 0.44, red: 0.34 };   // b: the phone off his head's middle, its height, the disc's; the ring's red share
function drawSwiadek(c) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = c; if (!W.peds || typeof SWIADEK !== 'object' || !SWIADEK.on) return;
  for (const p of W.peds) { if (!p.wit || p.wit.t0 == null || !witShown(W, p) || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue;
    const a = (p.h || 0) * D2R, ex = X(p.x + Math.cos(a) * VSWIAD.ear), ey = Y(p.y - Math.sin(a) * VSWIAD.ear) - VSWIAD.head * sc;   // (his right side)
    const pw = Math.max(4, 0.06 * sc), ph = pw * 1.7; g.fillStyle = 'rgba(18,14,12,0.95)'; g.fillRect(ex - pw / 2, ey - ph / 2, pw, ph);
    g.fillStyle = '#9fd0ff'; g.fillRect(ex - pw / 2 + 1, ey - ph / 2 + 1, Math.max(1, pw - 2), Math.max(1, ph * 0.45));
    const lost = (p.wit.lost || 0) > 0, f = witLeft(W, p), x = X(p.x), y = Y(p.y) - VSWIAD.badge * sc, r = Math.max(8, 0.15 * sc);
    const hot = !lost && f < VSWIAD.red, col = lost ? '#9aa0a6' : hot ? (W.cycle % 10 < 5 ? '#ff5a3a' : '#ffb08a') : '#ffd08a';
    g.fillStyle = 'rgba(24,18,14,0.9)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = Math.max(2, r * 0.28); g.beginPath(); g.arc(x, y, r + g.lineWidth * 0.6, 0, Math.PI * 2); g.stroke();
    if (f > 0) { g.strokeStyle = col; g.beginPath(); g.arc(x, y, r + g.lineWidth * 0.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); g.stroke(); }
    g.fillStyle = col; g.font = `800 ${Math.round(r * 1.25)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(lost ? '?' : '☎', x, y + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; } }
function hud_0201_swiadek(c) { drawSwiadek(c); }   // Z485 (D2401): the witness's phone at his ear and the ring of his call
function jak_2417_swiadek() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof SWIADEK !== 'object' || !SWIADEK.on || !MAPCAP.city) return null;
  return { t: 'Świadkowie i telefon na policję', d: 'przechodzień widzi potrącenie albo zabójstwo tylko przed sobą (jak policjant) albo tuż obok; kto widział, '
    + 'wyciąga telefon — nad głową ☎ z pierścieniem, który się kończy. Zanim się dodzwoni: zabij go, podejdź, zatrąb, przejedź mu koło nosa albo strzel obok — '
    + 'spanikuje i schowa telefon; zniknij mu z oczu (daleko, za róg — „?”) — nie zadzwoni. Dodzwoni się — 1 gwiazdka (scenka „swiadek-potracenie”)' }; }
