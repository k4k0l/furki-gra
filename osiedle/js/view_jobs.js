// @furki rank=1570 view
// furki sandbox — Z238 (D159): the jobs' picture. The pizza car: a maluch (view_cars.js) in red with a white box on its roof, a red band
// across it; the bar under the picture with your order or the offer (jobs.js jobHint — in a pizza car „Dostawa pizzy — przyjmij zlecenie:
// K”); the ring at the pizzeria's or the customer's kerb with its label and the arrow at the screen's edge to it (view_match.js edgeArrow).
// View layer, not in the simulation core: nothing here is read by the step (a network guest draws the same from his copy, jobs.js jobApply).
if (typeof MAT === 'object' && MAT.car && !MAT.car.pizza) MAT.car.pizza = '#c8402e';
if (typeof CARTYPES === 'object' && !CARTYPES.PIZZA) CARTYPES.PIZZA = ['maluch'];
// Z238 taxi (D194, taxi.js): the taxi — a saloon in yellow with the roof sign (view_cars.js carLook: V.t.taxi), a fare in the passengers' beige
// coat with no crew kit (view_crews.js EVLOOK), his arm up while he hails; the rings PASAŻER and CEL
if (typeof MAT === 'object' && MAT.car && !MAT.car.taxi) MAT.car.taxi = '#f4c20d';
if (typeof CARTYPES === 'object' && !CARTYPES.TAXI) CARTYPES.TAXI = ['saloon'];
if (typeof MAT === 'object' && MAT.ped && !MAT.ped.fare) MAT.ped.fare = '#c4ad84';
if (typeof EVLOOK === 'object' && !('fare' in EVLOOK)) EVLOOK.fare = 0;
function drawTaxiSign(g, V, Wv, L, sc) {   // view_actors.js, in the car's own frame: the lit TAXI box across its roof (a cab of the traffic too)
  if (V.state === 'wreck') return; const w = Wv * 0.7, h = L * 0.14, y = L * 0.02;
  g.fillStyle = 'rgba(8,5,3,0.4)'; g.fillRect((-w / 2 + 0.025) * sc, (y - h / 2 + 0.025) * sc, w * sc, h * sc); g.fillStyle = '#fff3b0'; g.fillRect(-w / 2 * sc, (y - h / 2) * sc, w * sc, h * sc);
  g.strokeStyle = '#1b1714'; g.lineWidth = Math.max(1, 0.012 * sc); g.strokeRect(-w / 2 * sc, (y - h / 2) * sc, w * sc, h * sc);
  if (h * sc < 7) return; g.fillStyle = '#1b1714'; g.font = `900 ${Math.round(h * sc * 0.8)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('TAXI', 0, y * sc); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function drawHailArm(g, sc, p, k) {   // view_actors.js drawPed, in his own turned frame (ahead: −y): the right arm up and out to the road, the hand waving
  const wv = Math.sin((W.cycle + k * 7) / 5) * 0.02, x1 = 0.12 + wv, y1 = -0.15;
  g.strokeStyle = MAT.ped.fare; g.lineWidth = Math.max(1.5, 0.03 * sc); g.lineCap = 'round'; g.beginPath(); g.moveTo(0.06 * sc, -0.01 * sc); g.lineTo(x1 * sc, y1 * sc); g.stroke();
  g.fillStyle = '#e9c9a4'; g.beginPath(); g.arc(x1 * sc, y1 * sc, Math.max(1.5, 0.024 * sc), 0, Math.PI * 2); g.fill(); }
function drawPizzaBox(g, V, Wv, L, sc) {   // view_actors.js, in the car's own frame: the box on its roof (none on a wreck)
  if (!V.t.pizza || V.state === 'wreck') return; const w = Wv * 0.62, h = L * 0.3, y = L * 0.04;
  g.fillStyle = 'rgba(8,5,3,0.35)'; g.fillRect((-w / 2 + 0.03) * sc, (y - h / 2 + 0.03) * sc, w * sc, h * sc);
  g.fillStyle = '#f2ead6'; g.fillRect(-w / 2 * sc, (y - h / 2) * sc, w * sc, h * sc);
  g.fillStyle = '#c8402e'; g.fillRect(-w / 2 * sc, (y - h * 0.12) * sc, w * sc, h * 0.24 * sc); }
function drawJobs(c) {   // view_hud.js drawOverlays: the order's kerb and its arrow, the bar
  const { Wd, Hd, X, Y, sc } = c, P = VP(), txt = typeof jobHint === 'function' ? jobHint(W, P) : null; if (!txt) return;
  const o = W.jobs && W.jobs.list.find((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit'));
  // (M3, zawody.js: on duty with no call yet — no ring, no arrow)
  if (o && !o.czeka && o.from.name !== 'dyspozytor') {
    const L = o.st === 'taken' ? o.from : o.to, me = posOf(W, P), R = jobDef(o).txt.ring, lab = o.st === 'taken' ? R[0] : R[1], col = o.st === 'taken' ? '#ffb347' : '#9fe0a0';
    const r = (0.6 + 0.12 * Math.sin(W.cycle / 6)) * sc; g.strokeStyle = col; g.lineWidth = Math.max(2, 0.06 * sc); g.beginPath(); g.arc(X(L.x), Y(L.y), r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = col; g.font = `800 ${Math.max(10, Math.round(0.22 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText(lab, X(L.x), Y(L.y) - r - 4); g.textAlign = 'left';
    const avoid = typeof NAV === 'object' && typeof hudAvoid === 'function' ? hudAvoid(c) : undefined;   // Z298: off the wanted heads and the map
    const gps = typeof navTarget === 'function' && !!navTarget(W, P);   // review fix (v255, „złomowisko 128 bl” twice): the GPS arrow round you (view_gps.js) says it —
    if (!gps && typeof edgeArrow === 'function') edgeArrow(g, Wd, Hd, X(L.x), Y(L.y), col, `${lab.toLowerCase()} ${Math.round(Math.hypot(L.x - me.x, L.y - me.y))} bl`, avoid); }   // the edge's only without it
  g.font = `700 ${Math.max(13, Wd / 48)}px "Space Grotesk", Inter, sans-serif`; const tw = g.measureText(txt).width, hy = Hd - 20 - Wd / 15 - Wd / 26;
  g.fillStyle = 'rgba(14,10,8,0.72)'; g.fillRect(12, hy, tw + 20, Wd / 30); g.fillStyle = o ? (o.scared ? '#ff6a4a' : '#ffd24a') : MAT.ink; g.fillText(txt, 22, hy + Wd / 30 * 0.7); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_0300_jobs(c) { drawJobs(c); }   // Z238: your order's kerb, its arrow and the bar
