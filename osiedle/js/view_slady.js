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
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1540_slady(R) { drawSlady(R); }   // Z453: over the airfield (1300), the ramps (1350), wet ground and snow (1500–1530); under the sky's shadows (1600)
