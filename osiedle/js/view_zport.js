// @furki rank=1585 view
// furki — Z379 / Z386 (zport, D517, OWN): the drawing of the estate's kit on a town board and of the jumps. The ramps of the board's data (jump.js
// RAMPS): a concrete wedge, lighter towards its lip, yellow-black chevrons pointing the way you take off; a flying vehicle's shadow on the
// ground, thrown aside and shrinking with its height (the car itself grows — view_actors.js; spins and rolls by its flight). The whole board
// (M → cała): a badge for each of the kit's places (the ice-cream and melon vans where they are now) and one legend line under the map —
// findable without the scenes. Drawing only: nothing here is read by the step.
const ZPV = { kinds: { zp_wash: ['#6fb8e8', 'myjnia', 'M'], zp_ice: ['#f4a6c8', 'lodziarz', 'L'], zp_busk: ['#e8c36a', 'grajek', 'G'], zp_melon: ['#78c25a', 'arbuzy', 'A'],
  zp_yard: ['#c0a080', 'złom i magnes', 'Z'], zp_ramp: ['#ffd24a', 'skocznia', 'S'], zp_tow: ['#e08a3a', 'laweta', 'W'], zp_roll: ['#a0a0a0', 'walec', 'R'],
  zp_mix: ['#d0d0c0', 'betoniarka', 'B'], zp_stop: ['#8fd0ff', 'przystanek', 'P'], zp_kurier: ['#ffb347', 'kurier z kasą', 'K'] }, dol: true };   // (zp_kurier: Z379 zkurier, D1153)
if (typeof MINIEV === 'object') for (const [k, [col, name, ch]] of Object.entries(ZPV.kinds)) { MINIEV.kinds[k] = [col, name];
  MINIEV.icons[k] = (c, x, y, s) => { const big = typeof miniBig === 'function' && miniBig();   // (zmapa: 12 px at least on the whole map and its legend only)
    c.font = `800 ${Math.max(big ? 12 : 0, Math.round(s * 1.15))}px Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y + s * 0.05);
    c.textBaseline = 'alphabetic'; }; }
function kitVeh(id) { return (W.veh.find((V) => V.id === id && V.kit) || (W.kitDorm || []).find((V) => V.id === id)) || null; }
function kitMarks() {   // view_events.js miniEvents, the whole board: [{ kind, x, y }] of the kit's places
  const K = typeof KIT === 'object' && KIT, out = []; if (!K || typeof W !== 'object' || !W) return out; const add = (kind, x, y) => { if (Number.isFinite(x) && Number.isFinite(y)) out.push({ kind, x, y }); };
  if (K.wash) add('zp_wash', (K.wash.x0 + K.wash.x1) / 2, K.wash.lineY);
  { const V = kitVeh('ICE'); if (V) add('zp_ice', V.st.x, V.st.y); }
  if (W.busker && W.busker.p) add('zp_busk', W.busker.p.x, W.busker.p.y);
  { const V = kitVeh('VAN') || W.veh.find((U) => U.t && U.t.van); if (V) add('zp_melon', V.st.x, V.st.y); }
  if (K.magnet) add('zp_yard', (K.magnet.yard[0] + K.magnet.yard[1]) / 2, (K.magnet.yard[2] + K.magnet.yard[3]) / 2);
  for (const R of K.ramps || []) add('zp_ramp', R.at[0], R.at[1]);
  for (const T of (K.tow && K.tow.parked) || []) if (T.ramp) add('zp_tow', T.at[0], T.at[1]);
  if (K.surface) add('zp_roll', (K.surface.x0 + K.surface.x1) / 2, K.surface.street);
  if (K.cement) add('zp_mix', K.cement.mixer[0], K.cement.mixer[1]);
  for (const s of (W.stops || []).slice(1)) add('zp_stop', s.px, s.py);
  if (K.courier && typeof courierBoothAt === 'function') { const b = courierBoothAt(); add('zp_kurier', b.x, b.y); }   // Z379 (zkurier, D1153): the courier's booth
  return out;
}
function kitLegend(cx, y, fs) {   // view_minimap.js, the whole board: the kit's line under the map
  if (typeof KIT !== 'object' || !KIT) return; const s = Object.values(ZPV.kinds).map(([, name, ch]) => `${ch} ${name}`).join(' · ');
  g.fillText(`ze starego osiedla: ${s}`, cx, typeof miniLegNext === 'function' ? miniLegNext() : y, 2 * cx - 8); }   // (zwyp2: the legend's next line)
function zpOnDol(c, r) {   // v275h (D1952; D1920 item 10, kb3/26: „KURIER Z KASĄ · E” lay on the bottom bar): the sign's box cuts the bar → true (the booth
  // under the bar is hidden by it anyway — its sign goes with it). ZPV.dol false: as v275
  const b = typeof dolBox === 'function' ? dolBox(c, 'bar') : null; return !!b && r.x < b.x + b.w && b.x < r.x + r.w && r.y < b.y + b.h && b.y < r.y + r.h; }
function hud_0810_kurier(c) {   // Z379 (zkurier, D1153): the courier's booth by your start — its sign over it, what E does there
  if (typeof KIT !== 'object' || !KIT || !KIT.courier || typeof courierBoothAt !== 'function') return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = c, b = courierBoothAt();
  if (b.x < vx0 - 1 || b.x > vx1 + 1 || b.y < vy0 - 1 || b.y > vy1 + 1) return; const mob = typeof ukladMob === 'function' && ukladMob();
  const t = W.game ? `KURIER · ${mob ? 'WSIADAJ' : 'E'}: koniec gry` : `KURIER Z KASĄ · ${mob ? 'WSIADAJ' : 'E'}`;   // v274j (D1830): a phone's button, its 13 px
  const hp = typeof ukladPx === 'function' ? ukladPx : Number, fs = hp(Math.max(10, Math.round(sc * 0.2))), y = Y(b.y) - 0.42 * sc;
  g.font = `800 ${fs}px Inter, sans-serif`; const tw = g.measureText(t).width, m = tw / 2 + fs * 0.35 + 4;
  const x = mob ? Math.max(m, Math.min(c.Wd - m, X(b.x))) : X(b.x);   // (v274j: a phone's sign inside the screen — its 13 px ran past the edge)
  if (ZPV.dol && zpOnDol(c, { x: x - tw / 2 - fs * 0.35, y: y - fs * 0.9, w: tw + fs * 0.7, h: fs * 1.25 })) return;   // v275h (D1952): not on the bottom bar
  g.fillStyle = 'rgba(40,24,8,0.85)'; g.fillRect(x - tw / 2 - fs * 0.35, y - fs * 0.9, tw + fs * 0.7, fs * 1.25); g.fillStyle = '#ffb347'; g.textAlign = 'center';
  g.fillText(t, x, y); g.textAlign = 'left'; }
function layer_1350_ramps(R) { if (MAPCAP.ramps || W.veh.some((V) => V.air)) drawRamps(R); }   // Z386: the ramps under the actors, the flights' shadows
function drawRamps(R) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R;
  for (const Q of RAMPS) { if (Q.x < vx0 - 2 || Q.x > vx1 + 2 || Q.y < vy0 - 2 || Q.y > vy1 + 2) continue;
    g.save(); g.translate(X(Q.x), Y(Q.y)); g.rotate(Q.h * D2R); const w = Q.w * sc, l = Q.len * sc;   // (local −y: the way it faces, its lip)
    const gr = g.createLinearGradient(0, l / 2, 0, -l / 2); gr.addColorStop(0, '#5a544c'); gr.addColorStop(1, '#b8b0a2'); g.fillStyle = 'rgba(10,8,6,0.45)';
    g.fillRect(-w / 2 + 0.06 * sc, -l / 2 + 0.08 * sc, w, l); g.fillStyle = gr; g.fillRect(-w / 2, -l / 2, w, l);
    g.strokeStyle = '#2a2622'; g.lineWidth = Math.max(1, 0.03 * sc); g.strokeRect(-w / 2, -l / 2, w, l);
    for (let k = 0; k < 3; k++) { const yy = l / 2 - (k + 0.7) * l / 3.4; g.strokeStyle = k % 2 ? '#1a1612' : '#f2c230'; g.lineWidth = Math.max(2, 0.08 * sc);
      g.beginPath(); g.moveTo(-w * 0.32, yy + 0.12 * sc); g.lineTo(0, yy - 0.06 * sc); g.lineTo(w * 0.32, yy + 0.12 * sc); g.stroke(); }
    g.fillStyle = '#f2c230'; g.fillRect(-w / 2, -l / 2, w, Math.max(2, 0.06 * sc)); g.restore(); }   // (the lip: a yellow edge)
  for (const V of W.veh) { const A = V.air; if (!A || A.water || A.T >= 1e8 || V.st.x < vx0 - 2 || V.st.x > vx1 + 2 || V.st.y < vy0 - 2 || V.st.y > vy1 + 2) continue;
    const q = A.t / A.T, z = Math.sin(Math.PI * q) * (A.k || 0.4), d = 0.6 * z * sc, k = 1 - 0.35 * z;   // the shadow: aside by the height, smaller
    g.save(); g.translate(X(V.st.x) + d, Y(V.st.y) + d); g.rotate(V.st.heading * D2R); g.fillStyle = `rgba(8,6,4,${(0.45 - 0.2 * z).toFixed(3)})`;
    g.fillRect(-V.t.W / 2 * sc * k, -V.t.L / 2 * sc * k, V.t.W * sc * k, V.t.L * sc * k); g.restore(); }
}
