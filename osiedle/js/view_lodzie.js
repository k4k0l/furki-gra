// @furki rank=1375 view
// furki — Z503 (v281g, D2530–D2531): the boats sailing the bay (lodzie.js) drawn on the water — a motorboat as the marina's fast one (view_water.js
// drawBoat, its red stripe, the wake), a fishing cutter (a long dark hull, the wheelhouse aft, the derrick and its nets, a wide slow wake), a
// sailboat (a small white hull, the mast, the mainsail on its boom out to leeward of the wind of the windsock — airfield.js windOf — and a
// jib; a narrow wake); JAK GRAĆ's row for the water (with view_ryby.js's fish).
const LODZV = { sails: ['#f4f1e8', '#f4f1e8', '#e9d36a', '#f4f1e8', '#d9785a'], hull: ['#2c4a6e', '#7a2e26', '#2f5a3a'] };
const lodzWind = () => (typeof windOf === 'function' ? windOf(typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed | 0, W.cycle || 0) : { a: 270, s: 0.5 });
function layer_1987_lodzie(R) {   // under the actors: the bay's boats in view
  if (typeof LODZ !== 'object' || !LODZ.on || !W) return; const { X, Y, sc } = R, c = W.cycle || 0, wind = lodzWind();
  for (const b of lodzAll(c)) { if (b.x < R.vx0 - 3 || b.x > R.vx1 + 3 || b.y < R.vy0 - 3 || b.y > R.vy1 + 3) continue;
    const fake = { t: { L: b.L, W: b.W, fast: b.k === 'motorowka' }, st: { v: b.k === 'motorowka' ? b.v : b.k === 'lodz' ? b.v * 1.2 : b.v * 0.8 }, state: 'ok' };
    if (typeof drawWake === 'function') drawWake(g, fake, b.x, b.y, b.h, sc, X, Y, c);
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.h * D2R);
    if (b.k === 'motorowka' && typeof drawBoat === 'function') drawBoat(g, fake, sc); else if (b.k === 'lodz') drawKuter(g, b, sc, c); else drawZagl(g, b, sc, wind);
    g.restore(); } }
function drawKuter(g, b, sc, c) {   // a fishing cutter in its frame (bow −y): hull, deck, wheelhouse, the derrick and its nets
  const L = b.L * sc, Wd = b.W * sc, col = LODZV.hull[b.i % LODZV.hull.length];
  g.fillStyle = 'rgba(8,5,3,0.32)'; g.beginPath(); g.ellipse(0.05 * sc, 0.06 * sc, Wd * 0.56, L * 0.52, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(0, -L / 2); g.quadraticCurveTo(Wd / 2, -L * 0.2, Wd / 2, L * 0.36); g.lineTo(Wd * 0.4, L / 2); g.lineTo(-Wd * 0.4, L / 2);
  g.lineTo(-Wd / 2, L * 0.36); g.quadraticCurveTo(-Wd / 2, -L * 0.2, 0, -L / 2); g.closePath(); g.fill();
  g.fillStyle = '#8c7a5e'; g.beginPath(); g.moveTo(0, -L * 0.4); g.quadraticCurveTo(Wd * 0.38, -L * 0.15, Wd * 0.38, L * 0.34); g.lineTo(-Wd * 0.38, L * 0.34);
  g.quadraticCurveTo(-Wd * 0.38, -L * 0.15, 0, -L * 0.4); g.closePath(); g.fill();   // the deck's worn planks
  g.fillStyle = '#e8e2d2'; g.fillRect(-Wd * 0.26, L * 0.08, Wd * 0.52, L * 0.22); g.fillStyle = '#2a3a44'; g.fillRect(-Wd * 0.22, L * 0.09, Wd * 0.44, L * 0.05);   // the wheelhouse
  g.fillStyle = '#c84a2a'; g.fillRect(-Wd * 0.06, L * 0.18, Wd * 0.12, L * 0.06);   // its stack
  g.strokeStyle = '#3a342c'; g.lineWidth = Math.max(1.5, 0.04 * sc); g.beginPath(); g.moveTo(0, -L * 0.12); g.lineTo(Wd * 0.62, -L * 0.3); g.stroke();   // the derrick
  g.fillStyle = 'rgba(70,90,80,0.75)'; g.beginPath(); g.ellipse(-Wd * 0.12, -L * 0.22, Wd * 0.18, L * 0.1, 0.4, 0, Math.PI * 2); g.fill();   // the heaped net
  g.fillStyle = '#f08a2a'; for (const q of [-0.3, 0.3]) { g.beginPath(); g.arc(Wd * q, -L * 0.02, Math.max(1.5, 0.05 * sc), 0, Math.PI * 2); g.fill(); }   // floats
  if ((c >> 4) % 3 === 0) { g.fillStyle = 'rgba(120,120,115,0.35)'; g.beginPath(); g.arc(Wd * 0.05, L * 0.3, 0.12 * sc, 0, Math.PI * 2); g.fill(); } }
function drawZagl(g, b, sc, wind) {   // a sailboat (bow −y): hull, deck, the mast, the mainsail out to leeward, the jib
  const L = b.L * sc, Wd = b.W * sc, rel = ((wind.a - b.h + 540) % 360) - 180, side = rel > 0 ? -1 : 1;   // (rel: where the wind comes from, off the bow; the sail goes the other side)
  const boom = Math.max(12, Math.min(80, Math.abs(rel) / 2)) * D2R, sail = LODZV.sails[b.i % LODZV.sails.length], bulge = 0.22 + 0.3 * wind.s;
  g.fillStyle = 'rgba(8,5,3,0.3)'; g.beginPath(); g.ellipse(0.04 * sc, 0.05 * sc, Wd * 0.55, L * 0.52, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f2f0ea'; g.beginPath(); g.moveTo(0, -L / 2); g.quadraticCurveTo(Wd / 2, -L * 0.15, Wd * 0.45, L * 0.42); g.lineTo(-Wd * 0.45, L * 0.42);
  g.quadraticCurveTo(-Wd / 2, -L * 0.15, 0, -L / 2); g.closePath(); g.fill(); g.strokeStyle = '#1d2f52'; g.lineWidth = Math.max(1.2, 0.035 * sc); g.stroke();
  g.fillStyle = '#b89a6a'; g.fillRect(-Wd * 0.22, L * 0.12, Wd * 0.44, L * 0.24);   // the cockpit
  const mx = 0, my = -L * 0.12, bl = L * 0.5, ex = mx + side * Math.sin(boom) * bl, ey = my + Math.cos(boom) * bl;   // the boom's end
  g.fillStyle = sail; g.strokeStyle = 'rgba(60,60,60,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, my);
  g.quadraticCurveTo((mx + ex) / 2 + side * Math.cos(boom) * bl * bulge, (my + ey) / 2 - Math.sin(boom) * bl * bulge, ex, ey); g.lineTo(mx, my); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(244,241,232,0.9)'; g.beginPath(); g.moveTo(0, -L * 0.48); g.lineTo(mx, my); g.lineTo(side * Wd * 0.45, -L * 0.2); g.closePath(); g.fill();   // the jib
  g.fillStyle = '#3a342c'; g.beginPath(); g.arc(mx, my, Math.max(1.5, 0.05 * sc), 0, Math.PI * 2); g.fill(); }   // the mast seen from above
function jak_2414_woda() {   // JAK GRAĆ → CO JEST W GRZE: the bay's boats and what swims under the water
  const L = typeof LODZ === 'object' && LODZ.on, F = typeof RYBY === 'object' && RYBY.on; if (!L && !F) return null;
  return { t: 'Woda żyje', d: (L ? 'wokół wyspy Mewia i wzdłuż starego portu pływają łodzie: motorówki najszybsze, kutry rybackie wolniej, żaglówki najwolniej '
    + '(żagiel z wiatrem, jak rękaw na lotnisku) — wpłyń w którąś, a odbijesz się od burty (scenka „lodzie-trzy”). ' : '')
    + (F ? 'Czasem pod powierzchnią przepływa ławica ryb klinem jak gęsi albo stado delfinów, które wynurzają się po kolei; płyń szybko łodzią obok '
    + 'delfinów, a przez chwilę popłyną z Tobą (scenki „ryby-lawica”, „ryby-delfiny”).' : '') }; }
