// @furki rank=1974 view
// furki — Z315 (zd, D385; docs/AGENTOWE-FURKI.md §7 „Wykonanie z minimapą”: „Znacznik pojawia się na minimapie w rogu, na mapie dużej i, jeśli gracz
// chce, jako cel strzałki GPS … więc „pędzą tam””): the marks of the live places of the frame of places (venue.js W.venues — the host's and a
// guest's copy from the frame, NETF 'vn'). A place's `show`: znak — its badge on the corner map and the whole board (with the town's events,
// view_events.js miniEvPlaces: held at the corner's edge when off it, a slow pulse on the whole board) and its name in the board's legend line
// („teraz w mieście: Żniwa u Kowalskiego”); gps — the GPS arrow and thread to it (view_gps.js NAVSRC, after the missions: an order or the bag
// first); the ground — a dashed ring of its radius pulsing in its colour, the race's finish a chequered line. Drawing only: nothing read by the step.
const VENV = { dash: [0.35, 0.25], drawn: 0 };
function venueMarks() {   // view_events.js miniEvPlaces: [{ kind, x, y }] of the live places with a mark (and the race's finish)
  const S = typeof W === 'object' && W && W.venues, out = []; if (!S || !S.list) return out;
  for (const I of S.list) { const d = VENUE.defs[I.def]; if (I.st !== 'on' || !d || !d.show || !d.show.znak) continue; out.push({ kind: I.def, x: I.x, y: I.y });
    if (I.fin) out.push({ kind: 'meta', x: I.fin[0], y: I.fin[1] }); }
  return out; }
if (typeof MINIEV === 'object') {   // the badges: a potato, a wheel, a chequered flag, a fist — in the place's colour
  for (const id of SCEN.ids) MINIEV.kinds[id] = [VENUE.defs[id].show.kol || '#ffffff', VENUE.defs[id].show.legenda];
  MINIEV.kinds.meta = ['#ff7ae0', 'meta wyścigu'];
  const flag = (c, x, y, s) => { c.fillStyle = '#f2ede0'; c.fillRect(x - s * 0.45, y - s * 0.45, s * 0.9, s * 0.6); c.fillStyle = '#1a1208';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(x - s * 0.45 + i * s * 0.3, y - s * 0.45 + j * s * 0.3, s * 0.3, s * 0.3);
    c.fillRect(x - s * 0.5, y - s * 0.5, s * 0.08, s * 1.05); };
  Object.assign(MINIEV.icons, {
    zniwa: (c, x, y, s) => { c.fillStyle = '#b8863a'; c.beginPath(); c.ellipse(x, y, s * 0.55, s * 0.38, 0.4, 0, Math.PI * 2); c.fill();   // a potato
      c.fillStyle = '#5a3a14'; for (const [a, b] of [[-0.2, -0.1], [0.15, 0.08], [0.05, -0.2]]) c.fillRect(x + a * s, y + b * s, s * 0.09, s * 0.09); },
    parada: (c, x, y, s) => { c.lineWidth = Math.max(1.2, s * 0.14); c.beginPath(); c.arc(x, y, s * 0.5, 0, Math.PI * 2); c.stroke();   // a wheel
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4, u = Math.cos(a) * s * 0.5, v = Math.sin(a) * s * 0.5; c.beginPath(); c.moveTo(x - u, y - v); c.lineTo(x + u, y + v); c.stroke(); } },
    wyscig: flag, meta: flag,
    awantura: (c, x, y, s) => { c.fillRect(x - s * 0.42, y - s * 0.2, s * 0.84, s * 0.55); for (let k = 0; k < 4; k++) c.fillRect(x - s * 0.42 + k * s * 0.21, y - s * 0.42, s * 0.18, s * 0.3);
      c.fillRect(x - s * 0.62, y - s * 0.05, s * 0.24, s * 0.3); } }); }   // (a fist)
if (typeof NAVSRC === 'object') NAVSRC.push((Wd, P) => {   // GPS: the nearest live place with gps — on foot its middle, the race's finish once you sit in a car
  const S = Wd && Wd.venues; if (!S || !S.list) return null; const me = posOf(Wd, P); let best = null, bd = 1e9;
  for (const I of S.list) { const d = VENUE.defs[I.def]; if (I.st !== 'on' || !d || !d.show || !d.show.gps) continue;
    const dd = Math.hypot(I.x - me.x, I.y - me.y); if (dd < bd) { bd = dd; best = I; } }
  if (!best) return null; const d = VENUE.defs[best.def], fin = best.fin && !P.foot && P.car;
  return { x: fin ? best.fin[0] : best.x, y: fin ? best.fin[1] : best.y, col: d.show.kol || '#ffb347', lab: (fin ? 'meta' : d.show.legenda).toLowerCase(), key: `ven${best.n}:${fin ? 1 : 0}` }; });
function drawVenueRings(R) {   // the ground: each live place's dashed ring, pulsing; the race's finish a chequered band across its street
  const S = W.venues; VENV.drawn = 0; if (!S || !S.list) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, t = W.cycle || 0;
  for (const I of S.list) { const d = VENUE.defs[I.def]; if (I.st !== 'on' || !d || !d.show) continue;
    if (I.x + I.r >= vx0 && I.x - I.r <= vx1 && I.y + I.r >= vy0 && I.y - I.r <= vy1) { VENV.drawn++; g.save(); g.globalAlpha = 0.45 + 0.25 * Math.sin(t * 0.12);
      g.strokeStyle = d.show.kol || '#ffb347'; g.lineWidth = Math.max(2, 0.08 * sc); g.setLineDash(VENV.dash.map((v) => v * sc)); g.beginPath();
      g.arc(X(I.x), Y(I.y), I.r * sc, 0, Math.PI * 2); g.stroke(); g.restore(); }
    if (I.fin && I.fin[0] >= vx0 - 2 && I.fin[0] <= vx1 + 2 && I.fin[1] >= vy0 - 2 && I.fin[1] <= vy1 + 2) { const q = 0.25 * sc, x = X(I.fin[0]), y = Y(I.fin[1]);
      for (let i = -4; i < 4; i++) for (let j = -1; j < 1; j++) { g.fillStyle = (i + j) % 2 ? '#f2ede0' : '#1a1208'; g.fillRect(x + i * q, y + j * q, q, q); } } } }
function layer_1050_venueRings(R) { if (W.venues) drawVenueRings(R); }   // zd (Z315): the places' rings on the ground, under the actors
