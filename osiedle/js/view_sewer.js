// @furki rank=1590 view
// furki sandbox — Z239 (D160–D163): the sewers' picture. On the street: every open manhole (sewer.js W.sewer.open — the host's, or the guest's
// copy) is a dark round hole on the pavement with its iron lid lifted aside and a faint light down it; a closed one is a small iron disc
// seen only close by. Underground (the viewer in the sewer) the street is not drawn at all: a dark picture with the corridors round you
// (sewNet's edges as brick tunnels with a channel of water down the middle), their junctions as round chambers, each manhole's shaft (an
// open one lit from above, with its ladder), you and any other player down there; a lamp round you, the rest fades into the dark. The bar
// at the bottom: what the keys do, how many manholes are open and the nearest one along the corridors (sewer.js sewHint), and an arrow at
// the screen's edge to it. View layer, not in the simulation core: nothing here is read by the step.
function drawManholes(R) {   // render.js after the ground: the manholes on the pavement round you (nothing underground — drawSewer covers the picture)
  if (typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers || !W.sewer || (VP().foot && VP().foot.sewer)) return;
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, G = sewNet(), me = posOf(W, VP()), open = new Set(W.sewer.open);
  for (const M of G.mh) { if (M.x < vx0 || M.x > vx1 || M.y < vy0 || M.y > vy1) continue; const r = 0.16 * sc, x = X(M.x), y = Y(M.y);
    if (open.has(M.id)) { g.fillStyle = '#050403'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#6a5a48'; g.lineWidth = Math.max(1.5, 0.03 * sc); g.stroke();
      g.fillStyle = '#4a4540'; g.beginPath(); g.ellipse(x + r * 1.5, y - r * 0.5, r * 0.95, r * 0.7, 0.4, 0, Math.PI * 2); g.fill();   // the lid lifted aside
      g.strokeStyle = '#2a2622'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + r * 1.5 - r * 0.6, y - r * 0.5 + k * r * 0.25);
        g.lineTo(x + r * 1.5 + r * 0.6, y - r * 0.5 + k * r * 0.25); g.stroke(); }
      if (Math.hypot(M.x - me.x, M.y - me.y) < 1.6 && VP().foot) { g.fillStyle = MAT.ink; g.font = `800 ${Math.max(10, Math.round(0.18 * sc))}px Inter, sans-serif`;
        g.textAlign = 'center'; g.fillText('E — do kanału', x, y - r - 6); g.textAlign = 'left'; } }
    else if (Math.hypot(M.x - me.x, M.y - me.y) < 9) { g.fillStyle = 'rgba(40,36,32,0.85)'; g.beginPath(); g.arc(x, y, r * 0.9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(90,80,70,0.8)'; g.lineWidth = 1; g.stroke(); } } }
const sewOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : Math.round(d) + ' bl');   // v275h (D1953): a distance in the player's words (view_msgs.js)
function drawSewer(R) {   // render.js before the overlays: the viewer underground — the corridors round him instead of the street
  const P = VP(); if (typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers || !P.foot || !P.foot.sewer) return;
  const { X, Y, sc, Wd, Hd, vx0, vx1, vy0, vy1 } = R, G = sewNet(), open = new Set((W.sewer && W.sewer.open) || []), me = P.foot;
  const wt = typeof sewWatched === 'function' ? sewWatched(W) : [], blink = Math.floor((W.cycle || 0) / 6) % 2;   // Z285: the manholes a police car watches
  g.fillStyle = '#07090a'; g.fillRect(0, 0, Wd, Hd);
  const vis = (e) => { const A = G.nodes[e.a], B = G.nodes[e.b]; return !(Math.max(A.x, B.x) < vx0 || Math.min(A.x, B.x) > vx1 || Math.max(A.y, B.y) < vy0 || Math.min(A.y, B.y) > vy1); };
  const E = G.edges.filter(vis), seg = (e, w, col) => { const A = G.nodes[e.a], B = G.nodes[e.b]; g.strokeStyle = col; g.lineWidth = w * sc; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(A.x), Y(A.y)); g.lineTo(X(B.x), Y(B.y)); g.stroke(); };
  for (const e of E) seg(e, 1.0, '#3a2e26'); for (const e of E) seg(e, 0.86, '#1c1814'); for (const e of E) seg(e, 0.3, '#16303a');   // walls, the floor, the channel
  const t = W.cycle || 0; g.setLineDash([0.08 * sc, 0.22 * sc]); g.lineDashOffset = -t * 0.6; for (const e of E) seg(e, 0.05, 'rgba(120,170,190,0.35)'); g.setLineDash([]);
  for (const n of G.nodes) { if (n.x < vx0 || n.x > vx1 || n.y < vy0 || n.y > vy1) continue;
    if (n.e.length >= 3) { g.fillStyle = '#211b16'; g.beginPath(); g.arc(X(n.x), Y(n.y), 0.62 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a2e26'; g.lineWidth = 0.08 * sc; g.stroke(); }
    if (n.mh < 0) continue; const M = G.mh[n.mh], lit = open.has(M.id);
    if (lit) { const gr = g.createRadialGradient(X(n.x), Y(n.y), 0, X(n.x), Y(n.y), 2.2 * sc); gr.addColorStop(0, 'rgba(255,214,140,0.55)'); gr.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = gr; g.fillRect(X(n.x) - 2.2 * sc, Y(n.y) - 2.2 * sc, 4.4 * sc, 4.4 * sc); }
    g.fillStyle = lit ? '#ffe2a8' : '#2c2824'; g.beginPath(); g.arc(X(n.x), Y(n.y), 0.22 * sc, 0, Math.PI * 2); g.fill();
    g.strokeStyle = lit ? '#8a6a3a' : '#4a4038'; g.lineWidth = 0.05 * sc; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(X(n.x + k * 0.09), Y(n.y - 0.18));
      g.lineTo(X(n.x + k * 0.09), Y(n.y + 0.18)); g.stroke(); }   // its ladder
    const psy = lit && wt.includes(M.id);   // (Z285: the light from above flashes blue and red — a police car stands by it)
    if (psy) { const gr = g.createRadialGradient(X(n.x), Y(n.y), 0, X(n.x), Y(n.y), 1.6 * sc); gr.addColorStop(0, blink ? 'rgba(80,140,255,0.6)' : 'rgba(255,60,60,0.6)');
      gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X(n.x) - 1.6 * sc, Y(n.y) - 1.6 * sc, 3.2 * sc, 3.2 * sc); }
    if (lit) { g.fillStyle = psy ? (blink ? '#8fb4ff' : '#ff7a7a') : '#ffd890'; g.font = `800 ${Math.max(10, Math.round(0.2 * sc))}px Inter, sans-serif`; g.textAlign = 'center';
      g.fillText(psy ? 'PSY PILNUJĄ' : 'WYJŚCIE', X(n.x), Y(n.y) - 0.36 * sc); g.textAlign = 'left'; } }
  for (const Q of W.players) { const f = Q.foot; if (!f || !f.sewer || Q.dead) continue; const mine = Q === P, a = f.heading * D2R, x = X(f.x), y = Y(f.y);
    if (typeof LUDUP === 'object' && LUDUP.on && typeof ludWalkerFig === 'function' && ludWalkerFig(Q, X, Y, sc, f.x, f.y, a, mine ? '#ffd08a' : Q.col || '#ffb070',
      Q === W.players[0] ? W : Q)) { LUDUP.n++; continue; }   // Z521 (D3044): down in the sewer the street's figure too (view_ludzie.js), not a disc
    g.fillStyle = mine ? '#ffd08a' : Q.col || '#ffb070'; g.beginPath(); g.arc(x, y, 0.15 * sc, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1a120c'; g.lineWidth = 0.04 * sc; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 0.22 * sc, y - Math.cos(a) * 0.22 * sc); g.stroke(); }
  const lamp = g.createRadialGradient(X(me.x), Y(me.y), 1.2 * sc, X(me.x), Y(me.y), 6.5 * sc); lamp.addColorStop(0, 'rgba(4,5,6,0)'); lamp.addColorStop(1, 'rgba(4,5,6,0.86)');
  g.fillStyle = lamp; g.fillRect(0, 0, Wd, Hd);   // (the lamp round you; the rest in the dark — the open shafts' light still reads through)
  if (typeof drawSewerChase === 'function') drawSewerChase(R);   // Z293 (v285e): the officers below with their flashlights, over the dark, under the bar
  const B = sewBox(R); if (!B) return;
  const S = me.sewer.e != null ? me.sewer : sewLocate(me.x, me.y), q = sewNearest(W, S, wt.length ? wt : null);   // (Z285: to the nearest one nobody watches)
  if (q && typeof edgeArrow === 'function') edgeArrow(g, Wd, Hd, X(q.M.x), Y(q.M.y), '#ffd890', `właz ${sewOdl(q.d)}`, typeof hudAvoid === 'function' ? hudAvoid(R) : undefined);
  g.font = B.font; g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(B.x, B.y, B.w, B.h); g.fillStyle = '#ffd890';
  B.lines.forEach((t, i) => g.fillText(t, B.x + 10, B.y + B.lh * (i + 0.7))); }
// Z264 (18.12, own — the night audit of v230, docs: ~/.cache/furki-wt/audit-v230.md): the bar ran under the corner map (the nearest open manhole's
// street cut off) and the arrow sat on the wanted heads. Now the bar wraps onto two lines, clear of the corner map (view_msgs.js hudLayout's R,
// the message strip goes above it), and the arrow keeps off the heads, the map and the bar (view_match.js edgeAt).
function sewBox(c) {   // the bar's box for this viewer underground ({ x, y, w, h, lines, lh, font }), null on the street — its bottom where the one line was
  const P = VP(), txt = typeof sewHint === 'function' ? sewHint(W, P) : null; return barBox(c, txt); }
function barBox(c, txt) {   // a bar of text in the bottom left ({ x, y, w, h, lines, lh, font }), null for no text — Z276: the base's bar too (view_base2.js)
  if (!txt) return null; const { Wd, Hd } = c, lh = Wd / 30;
  const font = `700 ${Math.max(13, Wd / 48)}px "Space Grotesk", Inter, sans-serif`, bottom = Hd - 20 - Wd / 15 - Wd / 26 + lh - (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0);
  const Rx = typeof hudLayout === 'function' ? hudLayout({ Wd, Hd, mini: typeof hudMini === 'function' ? hudMini(c) : null, lines: 0, lh: 0 }).R : Wd - 12;
  g.save(); g.font = font; const meas = (t) => g.measureText(t).width, maxW = Math.max(lh * 4, Rx - 12 - 20), by = [];   // (broken at its „ · ” first)
  for (const part of txt.split(' · ')) { const t = by.length ? by.at(-1) + ' · ' + part : part; if (by.length && meas(t) <= maxW) by[by.length - 1] = t; else by.push(part); }
  const lines = by.length <= 2 && by.every((t) => meas(t) <= maxW) ? by : typeof msgWrap === 'function' ? msgWrap(meas, txt, maxW, 2) : [txt];
  const w = Math.max(...lines.map(meas)) + 20; g.restore();
  return { x: 12, y: bottom - lines.length * lh, w, h: lines.length * lh, lines, lh, font }; }
function mapa_2389_sewer(M) {   // Z239 / Z285 (zkanal, D1452): the whole map (M) — every open manhole a small dark hole with a light ring; one a police
  // car watches, its ring blue and red (their legend rows: view_mapa_dane.js wlaz, wlazpsy). Called only while the whole map is drawn
  if (typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers || !W.sewer || typeof MAPAIK !== 'object') return; const G = sewNet(), wt = sewWatched(W), s = Math.max(4, M.r * 1.1);
  for (const m of W.sewer.open) { const q = G.mh[m]; if (!q) continue; const [x, y] = M.pt(q.x, q.y); (wt.includes(m) ? MAPAIK.wlazPsy : MAPAIK.wlaz)(g, x, y, s); } }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1400_sewerManholes(R) { drawManholes(R); }   // Z239: the open manholes on the pavement
function layer_7200_sewerView(R) { drawSewer(R); }   // Z239: the viewer in the sewer — its corridors instead of the street
