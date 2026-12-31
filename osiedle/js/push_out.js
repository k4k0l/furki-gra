// @furki rank=1042 core
// furki sandbox — pushOutList, a point pushed out of a list of boxes (moved word for word out of sim.js in v281, D2770: sim.js back under 64 KB; no
// behaviour change — a classic script's function, read at run time by sim.js, ragsim.js and base_heli.js). No DOM.
function pushOutList(L, x, y, r, M) {   // Z35: a centre inside a box leaves by the nearest face (it used to jump to the top face: 3 b past the map edge)
  const sx = x, sy = y;   // AI-F1: M > 0 — over the boxes near (grid.js); null once a push carried the point M b off, past their reach
  const e = r + 1e-6;   // zwyd: a box farther than r (+ a hair over any rounding) on an axis is passed by — its distance is ≥ r, as below
  for (const F of L) {
    if (x < F.x0 - e || x > F.x1 + e || y < F.y0 - e || y > F.y1 + e) continue;
    const cx = clamp(x, F.x0, F.x1), cy = clamp(y, F.y0, F.y1), d = Math.hypot(x - cx, y - cy);
    if (d >= r) continue;
    if (d > 1e-6) { x = cx + (x - cx) / d * r; y = cy + (y - cy) / d * r; } else { const m = [x - F.x0, F.x1 - x, y - F.y0, F.y1 - y], k = m.indexOf(Math.min(...m));
      if (k === 0) x = F.x0 - r; else if (k === 1) x = F.x1 + r; else if (k === 2) y = F.y0 - r; else y = F.y1 + r; }
    if (M && (Math.abs(x - sx) > M || Math.abs(y - sy) > M)) return null;
  }
  return [x, y];
}
