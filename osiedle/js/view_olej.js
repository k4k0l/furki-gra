// @furki rank=1616 view
// furki — v275s (D2022, OWN; view only — reads W, never writes it): the uncle's oil on the carriageway (mg_olej.js) — the host's W.olej, a guest's
// W.netOlej. A black glossy pool the shape of its grip (the ellipse along the street) with a few smaller splashes inside it and the rainbow
// sheen of oil on wet asphalt, slowly turning; over the wet ground and the snow (1500–1520), under the skid marks (1540) and the cars.
const OLEJV = { blobs: 5, rim: 7, sheen: 3 };
function drawOlej(R) {
  const L = W.olej ? W.olej.list : W.netOlej; if (!L || !L.length) return; const sc = R.sc, c = W.cycle || 0, TAU = Math.PI * 2; g.save();
  for (const q of L) { const left = q.t1 != null ? q.t1 - c : 1e9, a = Math.max(0.25, Math.min(1, left / (8 * 23))), x = R.X(q.x), y = R.Y(q.y), id = q.id | 0;
    const rx = q.rx * sc, ry = q.ry * sc, m = Math.min(rx, ry), u = (k, i) => u01(h32(id, k, i));
    const pal = (OLEJV.pal && OLEJV.pal[q.mat]) || ['#0d0b09', '#1d1813', 1];   // (v285g: mud, ice, foam — view_scen5.js OLEJV.pal; oil as before)
    g.globalAlpha = 0.84 * a; g.fillStyle = pal[0]; g.beginPath(); g.ellipse(x, y, rx * 0.9, ry * 0.9, 0, 0, TAU); g.fill();
    for (let k = 0; k < OLEJV.rim; k++) { const t = (k + u(k, 4) * 0.6) / OLEJV.rim * TAU, r = m * (0.18 + 0.16 * u(k, 5));   // (a ragged edge: splashes on its rim)
      g.beginPath(); g.ellipse(x + Math.cos(t) * (rx - r * 1.1), y + Math.sin(t) * (ry - r * 1.1), r * 1.2, r, t, 0, TAU); g.fill(); }
    g.fillStyle = pal[1]; for (let k = 0; k < OLEJV.blobs; k++) { const ox = (u(k, 1) * 2 - 1) * 0.5, oy = (u(k, 2) * 2 - 1) * 0.5, r = m * (0.12 + 0.16 * u(k, 3));
      g.beginPath(); g.ellipse(x + ox * rx, y + oy * ry, r, r * 0.7, ox * 3, 0, TAU); g.fill(); }
    g.lineWidth = Math.max(1, 0.03 * sc);
    for (let k = 0; k < (pal[2] ? OLEJV.sheen : 0); k++) { const h = (c * 0.8 + k * 110 + id * 47) % 360, s = 0.22 + 0.14 * k, ox = (u(k, 6) * 2 - 1) * 0.3, oy = (u(k, 7) * 2 - 1) * 0.3;
      g.globalAlpha = 0.2 * a; g.strokeStyle = `hsl(${h.toFixed(0)},65%,55%)`; g.beginPath();
      g.ellipse(x + ox * rx, y + oy * ry, rx * s, ry * s * 0.7, u(k, 8) * 3, 0.4, 0.4 + 2.2 * (0.5 + u(k, 9) * 0.5)); g.stroke(); } }
  g.restore(); }
function layer_1525_olej(R) { if (typeof OLEJ === 'object' && OLEJ.on && (W.olej || W.netOlej)) drawOlej(R); }   // v275s: the uncle's oil on the road
