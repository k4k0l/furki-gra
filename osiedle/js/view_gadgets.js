// @furki rank=1690 view
// furki sandbox — Z189: the FPV drone and the RC car drawn (gadgets.js). Low (before the actors, so a car over it hides it): the RC car —
// a small red body, black wheels, an aerial with a blinking tip — the drone's shadow on the ground and the falling grenades' shadows. High
// (over the buildings): the drone at its height (an X frame, four spinning rotors, a red and a green light, the camera's eye), the grenades
// falling from it, and the pilot's bar at the bottom: the battery, the grenades left, the range, the keys.
function drawGadgetsLow(R) {
  const { X, Y, sc, alpha } = R;
  for (const q of W.gad || []) { const x = lerp(q.px ?? q.x, q.x, alpha), y = lerp(q.py ?? q.y, q.y, alpha);
    if (q.k !== 'rc') { const k = Math.min(1, (q.alt || 0) / GADGET.drone.alt);   // the shadow: smaller and paler the higher it is
      g.fillStyle = `rgba(10,8,6,${(0.35 - 0.12 * k).toFixed(2)})`; g.beginPath(); g.ellipse(X(x + 0.25 * k), Y(y - 0.25 * k), 0.22 * sc, 0.22 * sc, 0, 0, Math.PI * 2); g.fill(); continue; }
    const G = GADGET.rc; g.save(); g.translate(X(x), Y(y)); g.rotate(q.h * D2R);
    g.fillStyle = '#141210'; for (const [ax, ay] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect((ax * G.W / 2 - 0.025) * sc, (ay * G.L * 0.32 - 0.03) * sc, 0.05 * sc, 0.06 * sc);
    g.fillStyle = '#c8321e'; g.fillRect(-G.W * 0.4 * sc, -G.L / 2 * sc, G.W * 0.8 * sc, G.L * sc);
    g.fillStyle = '#3a3836'; g.fillRect(-G.W * 0.28 * sc, -0.02 * sc, G.W * 0.56 * sc, G.L * 0.3 * sc);   // the bomb strapped on
    g.strokeStyle = '#222'; g.lineWidth = Math.max(1, 0.012 * sc); g.beginPath(); g.moveTo(G.W * 0.25 * sc, G.L * 0.3 * sc); g.lineTo(G.W * 0.45 * sc, G.L * 0.75 * sc); g.stroke();
    if ((W.cycle >> 2) % 2) { g.fillStyle = '#ff3b2a'; g.beginPath(); g.arc(G.W * 0.45 * sc, G.L * 0.75 * sc, 0.02 * sc, 0, Math.PI * 2); g.fill(); }
    g.restore(); }
  for (const n of W.nades || []) { g.fillStyle = 'rgba(10,8,6,0.3)'; g.beginPath(); g.arc(X(n.x), Y(n.y), 0.06 * sc, 0, Math.PI * 2); g.fill(); }
}
function drawGadgetsHigh(R) {
  const { at, alpha, Wd, Hd } = R, D = GADGET.drone;
  for (const q of W.gad || []) { if (q.k === 'rc') continue; const x = lerp(q.px ?? q.x, q.x, alpha), y = lerp(q.py ?? q.y, q.y, alpha), [Xz, Yz, s] = at(q.alt || 0.01);
    g.save(); g.translate(Xz(x), Yz(y)); g.rotate(q.h * D2R); const a = 0.17 * s;
    g.strokeStyle = '#2a2826'; g.lineWidth = Math.max(2, 0.04 * s); g.beginPath(); g.moveTo(-a, -a); g.lineTo(a, a); g.moveTo(a, -a); g.lineTo(-a, a); g.stroke();
    for (const [ux, uy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillStyle = 'rgba(200,200,190,0.35)'; g.beginPath(); g.arc(ux * a, uy * a, 0.1 * s, 0, Math.PI * 2); g.fill();
      const r = ((W.cycle * 1.7 + ux * 2 + uy) % 3.14); g.strokeStyle = 'rgba(30,30,28,0.8)'; g.lineWidth = Math.max(1, 0.015 * s); g.beginPath();
      g.moveTo(ux * a + Math.cos(r) * 0.1 * s, uy * a + Math.sin(r) * 0.1 * s); g.lineTo(ux * a - Math.cos(r) * 0.1 * s, uy * a - Math.sin(r) * 0.1 * s); g.stroke(); }
    g.fillStyle = '#3d4a3a'; g.fillRect(-0.07 * s, -0.09 * s, 0.14 * s, 0.18 * s); g.fillStyle = '#9fd8ff'; g.fillRect(-0.03 * s, -0.11 * s, 0.06 * s, 0.03 * s);   // the eye ahead
    g.fillStyle = '#ff3b2a'; g.fillRect(-a - 0.02 * s, -a - 0.02 * s, 0.04 * s, 0.04 * s); g.fillStyle = '#3bff6a'; g.fillRect(a - 0.02 * s, -a - 0.02 * s, 0.04 * s, 0.04 * s);
    g.restore(); }
  for (const n of W.nades || []) { const [Xz, Yz, s] = at(Math.max(0.01, (n.z0 ?? D.alt) * n.t / D.fuse)); g.fillStyle = '#4a5a2a'; g.beginPath();
    g.arc(Xz(n.x), Yz(n.y), 0.06 * s, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1c2010'; g.lineWidth = 1; g.stroke(); }
  const P = VP(), q = P && P.gadget; if (!q || !P.foot) return;   // the pilot's bar
  const G = GADGET[q.k], d = Math.hypot(q.x - P.foot.x, q.y - P.foot.y), sec = Math.max(0, Math.ceil(q.bat / (typeof CPS === 'number' ? CPS : 23)));
  const weak = Math.max(0, Math.min(1, (d / G.range - DRONEFAR.weak) / (1 - DRONEFAR.weak)));   // Z247: the signal breaks up over the range's last 20%
  if (weak > 0) { g.fillStyle = `rgba(232,226,212,${(0.06 + 0.2 * weak).toFixed(2)})`;   // white streaks of static, more of them the nearer the edge
    for (let i = 0, n = 3 + Math.round(14 * weak); i < n; i++) g.fillRect(0, (((W.cycle * 7919 + i * 104729) % 997) / 997) * Hd, Wd, Math.max(1, Hd / 260 * (1 + (i % 3)))); }
  const txt = (q.k === 'rc' ? 'SAMOCHODZIK RC' : 'DRON FPV') + ` · bateria ${sec} s` + (q.k === 'rc' ? '' : ` · granaty ${q.nades}/${D.nades}`)
    + ` · zasięg ${Math.round(d)}/${G.range} b${weak > 0 ? ' — SŁABY SYGNAŁ' : ''} · ogień: ${q.k === 'rc' ? 'DETONACJA' : 'granat'} · broń: powrót`;
  g.font = `700 ${Math.max(12, Wd / 56)}px "Space Grotesk", Inter, sans-serif`; const tw = g.measureText(txt).width, bh = Math.max(20, Wd / 34), y0 = Hd - 12 - bh * 2.3;
  g.fillStyle = 'rgba(14,10,8,0.72)'; g.fillRect(Wd / 2 - tw / 2 - 10, y0, tw + 20, bh); g.fillStyle = q.bat < G.bat * 0.2 ? '#ff7a5c' : '#f3e6cf';
  g.textAlign = 'center'; g.fillText(txt, Wd / 2, y0 + bh * 0.7); g.textAlign = 'left';
  g.fillStyle = q.bat < G.bat * 0.2 ? '#ff7a5c' : '#8fd18a'; g.fillRect(Wd / 2 - tw / 2 - 10, y0 + bh - 3, (tw + 20) * Math.max(0, q.bat / G.bat), 3);
  if (q.k !== 'rc' && typeof drawWIcon === 'function') for (let i = 0; i < D.nades; i++) drawWIcon(g, 'grenade', Wd / 2 + (i - (D.nades - 1) / 2) * bh * 1.3, y0 - bh * 0.55,
    bh * 1.2, i < q.nades ? 1 : 0.25);   // Z357 (D523): the grenades left as icons over the bar (view_wicons.js)
}
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1700_gadgetsLow(R) { drawGadgetsLow(R); }   // Z189: RC cars (under the cars), the drone's shadow
function layer_3500_gadgetsHigh(R) { drawGadgetsHigh(R); }   // Z189: the drone over the roofs, its grenades falling, the pilot's bar
