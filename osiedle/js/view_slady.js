// @furki rank=1586 view
// furki — Z453 (Michał 27.12 after the LAN game: „nie ma teraz śladów hamowania i opon po paleniu gumy”; D902, zv269 fix round, OWN — to his veto):
// the tyre marks (W.skids: slady.js on the host and in the sandbox, the frame's verdict on the guest) drawn in their own layer over every painted
// ground — the old airfield's concrete and runway (view_airfield.js, layer 1300), the ramps (view_zport.js, 1350), wet ground and snow (1500–1520)
// — where view_ground.js (layer 1000) drew them first and the concrete covered them: on the runway, where people burn rubber and drift, nothing
// showed (the review of 27.12: 38 points by the car, none on screen). Darker and wider than v268's (rgba(20,14,10,0.55), 0.07 b): near-black
// rubber, 0.085 b wide (a tyre of a 0.45 b wide car; v268 0.07), a touch denser at night (the light's dk) so they still read under the dusk.
function drawSlady(R) {   // the marks in view, one path: a piece for every two points of one car's stroke and side (slady.js sladyOdcinki)
  const { X, Y, sc, vx0, vx1, vy0, vy1, dk } = R, S = W.skids, box = document.getElementById('opt-skid');
  if (!S || !S.length || (box && !box.checked)) return;
  g.strokeStyle = `rgba(8,6,5,${(0.8 + 0.14 * Math.min(1, dk || 0)).toFixed(2)})`; g.lineWidth = Math.max(2, sc * 0.085); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); sladyOdcinki(S, [vx0 - 1, vx1 + 1, vy0 - 1, vy1 + 1], (x0, y0, x1, y1) => { g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); }); g.stroke(); }
// Z506 (D2550): the tracks on soft ground (slady.js sladZiem, W.tracks) — each kind its look, fading with its points' age (four steps of alpha a
// kind: at most twelve paths a frame). piasek: a groove darker than the sand with a faint light rim beside it; trawa: the grass pressed darker
// green, the earth torn up brown down the middle; ziemia: a brown rut. A stroke's piece takes its younger point's age.
const SLADZV = { piasek: [['rgba(138,108,66,A)', 0.13, 0.75], ['rgba(236,218,170,A)', 0.03, 0.4, 0.075]], trawa: [['rgba(46,74,28,A)', 0.14, 0.7],
  ['rgba(104,72,40,A)', 0.06, 0.8]], ziemia: [['rgba(70,48,28,A)', 0.12, 0.75]], cnt: 0 };
function drawSladZiem(R) {
  const T = W.tracks, box = document.getElementById('opt-skid'); SLADZV.cnt = 0; if (!T || !T.length || (box && !box.checked) || typeof SLADZIEM !== 'object') return;
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, c = W.cycle | 0, B = [vx0 - 1, vx1 + 1, vy0 - 1, vy1 + 1], Tv = T.filter((q) => q[0] > B[0] && q[0] < B[1] && q[1] > B[2] && q[1] < B[3]);
  SLADZIEM.kinds.forEach((kind, ki) => { const life = SLADZIEM.zyje[kind], L = SLADZV[kind]; if (!L) return;
    for (const [col, wd, a0, off] of L) for (let b = 0; b < 4; b++) {   // (bucket b: the pieces whose younger point is b quarters of its life old)
      const pts = Tv.filter((q) => q[4] === ki && Math.min(3, Math.floor(4 * (c - q[5]) / life)) === b && c - q[5] < life); if (pts.length < 2) continue;
      g.strokeStyle = col.replace('A', (a0 * (1 - b / 4)).toFixed(3)); g.lineWidth = Math.max(1, sc * wd); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      SLADZV.cnt += sladyOdcinki(pts, B, (x0, y0, x1, y1) => { const o = off ? off : 0, n = Math.hypot(x1 - x0, y1 - y0) || 1, ox = o * (y1 - y0) / n, oy = -o * (x1 - x0) / n;
        g.moveTo(X(x0 + ox), Y(y0 + oy)); g.lineTo(X(x1 + ox), Y(y1 + oy)); }); g.stroke(); } }); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1535_sladZiem(R) { drawSladZiem(R); }   // Z506: on the sand (view_coast.js), the grass, the fields; under the tyre marks
function layer_1540_slady(R) { drawSlady(R); }   // Z453: over the airfield (1300), the ramps (1350), wet ground and snow (1500–1530); under the sky's shadows (1600)
