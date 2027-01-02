// @furki rank=1450 view
// furki sandbox — v64, drawing the big town (?map=miasto): the water a level down in each of its rectangles (clipped to the opening,
// like the estate's river), quay walls where the water meets land and the eye sees them, the bridge decks at street level over it,
// amber dashes along each street run with gaps at the junctions. The estate keeps its own drawing (render.js, view_levels.js).
const CITYQ = MAPCAP.city ? (() => {   // the quay edges: the parts of each water rectangle's sides with land (not more water) beyond
  const out = [], wetAt = (x, y) => wetRaw(x, y) || offWorld(x, y);   // (Z190: the sea goes on past the world's edge)
  for (const Q of CITYW.water) for (const [hz, e, a0, a1, s] of [[true, Q.y0, Q.x0, Q.x1, 1], [true, Q.y1, Q.x0, Q.x1, -1], [false, Q.x0, Q.y0, Q.y1, 1], [false, Q.x1, Q.y0, Q.y1, -1]]) {
    let st = null;   // s: the water lies on the +s side of the edge line e
    for (let t = a0; t <= a1 + 1e-9; t += 0.25) { const ok = t < a1 - 1e-9 && !(hz ? wetAt(t + 0.125, e - s * 0.05) : wetAt(e - s * 0.05, t + 0.125))
        && !coastShore(hz, e, s, t + 0.125);   // (Z188: no wall where the beach runs into the sea)
      if (ok && st == null) st = t; if (!ok && st != null) { out.push({ hz, e, a0: st, a1: Math.min(t, a1), s }); st = null; } } }
  return out; })() : [];
// Z135 (Michał 3.12: „potrzebujemy proceduralny »fal«”, OWN): crests across the flow drifting downstream with the current of
// water_city.js (an arm flows along its long side, a dock does not), each a short bent stroke that swells and fades on its own beat;
// a dock gets small scattered ripples. Deterministic from the step (the same for every player).
const WAVE = { cell: 0.95, len: [0.4, 0.85], drift: 0.012, bend: 0.14 };
const wHash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
function drawWaves(g, W, Q, XW, YW, sc, cx, cy) {   // a crest per cell of a grid that drifts with the current; only the cells in view
  const w = Q.x1 - Q.x0, h = Q.y1 - Q.y0, arm = !cityStill(Q.x0, Q.x1, Q.y0, Q.y1), along = h > w, t = W.cycle, dir = along ? -1 : 1, C = WAVE.cell;   // (Z117: the canal still)
  const hw = g.canvas.width / sc / 2 + 1, hh = g.canvas.height / sc / 2 + 1, x0 = Math.max(Q.x0, cx - hw), x1 = Math.min(Q.x1, cx + hw), y0 = Math.max(Q.y0, cy - hh), y1 = Math.min(Q.y1, cy + hh);
  if (x0 >= x1 || y0 >= y1) return; const sh = arm ? dir * t * WAVE.drift : 0;   // (u along the flow, q across it; the grid moves by sh along u)
  const [u0, u1, q0, q1, ub] = along ? [y0, y1, x0, x1, Q.y0] : [x0, x1, y0, y1, Q.x0], qb = along ? Q.x0 : Q.y0; g.lineCap = 'round';
  for (let iu = Math.floor((u0 - ub - sh) / C) - 1; iu <= Math.ceil((u1 - ub - sh) / C); iu++) for (let iq = Math.floor((q0 - qb) / C); iq <= Math.ceil((q1 - qb) / C); iq++) {
    const r1 = wHash(iu, iq, 1), r2 = wHash(iu, iq, 2), r3 = wHash(iu, iq, 3), a = 0.5 + 0.5 * Math.sin(t * 0.04 * (0.6 + r3) + r1 * 6.283);
    if (a < 0.2 || r3 < 0.1) continue; const u = ub + (iu + r1) * C + sh, q = qb + (iq + r2) * C; if (q < qb + 0.2 || q > qb + (along ? w : h) - 0.2) continue;
    const len = (WAVE.len[0] + (WAVE.len[1] - WAVE.len[0]) * r2) * (arm ? 1 : 0.55), bend = WAVE.bend * (arm ? 1 : 0.5);
    const P = (du, dq) => (along ? [XW(q + dq), YW(u + du)] : [XW(u + du), YW(q + dq)]), [ax, ay] = P(0, -len / 2), [mx, my] = P(dir * bend, 0), [bx, by] = P(0, len / 2);
    g.strokeStyle = `rgba(165,215,220,${(0.22 + 0.4 * a).toFixed(3)})`; g.lineWidth = Math.max(1.2, sc * (0.028 + 0.03 * a));
    g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my, bx, by); g.stroke(); }
  g.lineCap = 'butt';
}
// Z185 (Michał 5.12: „W miejscu, gdzie łączą się akweny wody, prześwituje asfalt… widać go więcej lub mniej w zależności od perspektywy”): each water
// is clipped to its rectangle at the street's level, its surface drawn a level lower — in perspective the surface's edge pulls in from the clip
// where the eye looks past it. A quay's wall face covers that strip; where two waters join there is no wall, so the street under showed. Now a
// side with water just beyond it is drawn 3 b further (still inside the clip): the surface runs on to the next water.
const WREACH = new Map(), waterReach = (Q) => { let E = WREACH.get(Q); if (E) return E; const wetAt = (x, y) => (!Q.out && offWorld(x, y))
  || CITYW.water.some((R) => R !== Q && x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1);   // (Z190: the sea past the world's edge joins too)
  const side = (f) => [0.1, 0.3, 0.5, 0.7, 0.9].some(f), m = 0.05, X = (t) => Q.x0 + t * (Q.x1 - Q.x0), Y = (t) => Q.y0 + t * (Q.y1 - Q.y0);
  E = { x0: side((t) => wetAt(Q.x0 - m, Y(t))) ? Q.x0 - 3 : Q.x0, x1: side((t) => wetAt(Q.x1 + m, Y(t))) ? Q.x1 + 3 : Q.x1,
    y0: side((t) => wetAt(X(t), Q.y0 - m)) ? Q.y0 - 3 : Q.y0, y1: side((t) => wetAt(X(t), Q.y1 + m)) ? Q.y1 + 3 : Q.y1 }; WREACH.set(Q, E); return E; };
function drawCityWater(g, W, at, proj, cx, cy, sc, vis, asphalt, alpha = 1) {
  const D = LEVEL.water, [XW, YW, scD] = at(D); if (MAPCAP.waterShapes) drawPolyWater(g, W, at, proj, cx, cy, sc, vis);   // Z228: the shapes' water (view_wpoly.js)
  const WS = typeof COASTOUT !== 'undefined' && COASTOUT.length ? CITYW.water.concat(COASTOUT) : CITYW.water;
  for (const Q of WS) { if (!vis(Q)) continue; const a = proj(Q.x0, Q.y1, 0), b = proj(Q.x1, Q.y0, 0);   // (Z190:
    // and the sea round the island past the world's edge, view_coast.js)
    g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip();
    const E = waterReach(Q);   // Z185: on a side where another water joins, the surface reaches on under the clip (no street showing through)
    const fl = Q.out ? [WATERNOISE.drift * 0.15, WATERNOISE.drift * 0.1] : waterFlow(Q);   // (Z190: the sea past the edge still, as the sea's rectangles)
    const nz = WATERNOISE.on && drawWaterNoise(g, XW, YW, scD, E, fl, (W.cycle || 0) - 1 + alpha, typeof LIGHT === 'object' ? LIGHT : null);   // Z187 (view_perlin.js)
    if (!nz) { g.fillStyle = MAT.water; g.beginPath(); for (const [x, y] of [[E.x0, E.y0], [E.x1, E.y0], [E.x1, E.y1], [E.x0, E.y1]]) g.lineTo(...proj(x, y, D)); g.fill(); }
    if (!nz) drawWaves(g, W, Q, XW, YW, sc, cx, cy);   // Z135: procedural waves flowing with the current (Z134: along the arm, not across it)
    g.restore(); }
  for (const E of CITYQ) {   // a wall face from the street (0) down to the water (−1), where the eye looks into the water past it
    const R = E.hz ? { x0: E.a0, x1: E.a1, y0: E.e - 1, y1: E.e + 1 } : { x0: E.e - 1, x1: E.e + 1, y0: E.a0, y1: E.a1 }; if (!vis(R)) continue;
    if (E.hz ? (cy - E.e) * E.s <= 0 : (cx - E.e) * E.s <= 0) continue;
    const P = E.hz ? [[E.a0, E.e], [E.a1, E.e]] : [[E.e, E.a0], [E.e, E.a1]], quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.fill(); };
    const off = E.hz ? [0, E.s * 0.45] : [E.s * 0.45, 0], sh = g.createLinearGradient(...proj(P[0][0], P[0][1], D), ...proj(P[0][0] + off[0], P[0][1] + off[1], D));
    sh.addColorStop(0, 'rgba(4,10,12,0.55)'); sh.addColorStop(1, 'rgba(4,10,12,0)'); g.fillStyle = sh;
    quad([[P[0][0], P[0][1], D], [P[1][0], P[1][1], D], [P[1][0] + off[0], P[1][1] + off[1], D], [P[0][0] + off[0], P[0][1] + off[1], D]]);
    g.fillStyle = '#5c5246'; quad([[P[0][0], P[0][1], 0], [P[1][0], P[1][1], 0], [P[1][0], P[1][1], D], [P[0][0], P[0][1], D]]); }
  if (typeof drawCoastDecks === 'function') drawCoastDecks(g, W, at, proj, cx, cy, sc, vis);   // Z188/Z195: the beach's shore face, the pier and the jetties (view_coast.js)
  if (MAPCAP.bay) drawBayGround({ X: at(0)[0], Y: at(0)[1], sc, vis });   // Z3 (zatoka): the beach's towels and blankets (view_bay.js)
  if (LADDERS.on) for (const l of cityLadders()) if (!l.beach && vis({ x0: l.x - 1, x1: l.x + 1, y0: l.y - 1, y1: l.y + 1 })) drawQuayLadder(g, proj, l.x, l.y, l.hz, l.s, cx, cy, sc);   // Z210
  if (PORTON) for (const Q of CITYW.decks) { if (vis(Q) && Q.kind !== 'pier') drawPortDeck(g, W, Q, at, sc, asphalt); }   // Z117 port: only over its water
  else for (const Q of CITYW.decks) { if (!vis(Q) || Q.kind === 'pier') continue; let wet = false;   // the bridge decks over the water, at street level
    for (let t = 0; t <= 1 && !wet; t += 0.05) wet = Q.hz ? wetRaw(Q.x0 + t * (Q.x1 - Q.x0), (Q.y0 + Q.y1) / 2) : wetRaw((Q.x0 + Q.x1) / 2, Q.y0 + t * (Q.y1 - Q.y0));
    if (!wet) continue; const [X, Y] = at(0); g.fillStyle = 'rgba(6,12,14,0.5)'; const [XS, YS] = at(D);   // its shadow on the water, then the deck
    g.fillRect(XS(Q.x0 + 0.3), YS(Q.y1 - 0.3), (Q.x1 - Q.x0) * sc * 0.94, (Q.y1 - Q.y0) * sc * 0.94);
    const up = Q.kind === 'draw' && W.draw && W.draw.a > 0 && CITY.draw, parts = up ? [[Q.x0, CITY.draw.q0], [CITY.draw.q1, Q.x1]] : [[Q.x0, Q.x1]];   // v66: raised, the
    // leaves are the deck over the span (drawCityDraw)
    g.fillStyle = asphalt; for (const [a, b] of parts) g.fillRect(X(a), Y(Q.y1), (b - a) * sc, (Q.y1 - Q.y0) * sc);
    if (Q.kind === 'draw') { g.fillStyle = 'rgba(201,120,60,0.35)'; for (const [a, b] of parts) g.fillRect(X(a), Y(Q.y1), (b - a) * sc, (Q.y1 - Q.y0) * sc); } }
  if (W.draw && CITY.draw) drawCityDraw(g, W, at, proj, sc);
  for (const b of cityBuoys()) { if (!vis({ x0: b.x - 0.4, x1: b.x + 0.4, y0: b.y - 0.4, y1: b.y + 0.4 })) continue;   // Z117 slice 7: the buoys, bobbing
    const bob = Math.sin(W.cycle * 0.07 + b.x * 1.3) * 0.025, [wx, wy] = proj(b.x, b.y, 0), [px, py] = proj(b.x, b.y + bob, 0.2), r = 0.12 * sc;
    g.strokeStyle = 'rgba(230,240,245,0.35)'; g.lineWidth = Math.max(1, sc * 0.015); g.beginPath(); g.arc(wx, wy, r * 1.6, 0, Math.PI * 2); g.stroke();
    g.fillStyle = b.red ? '#c8382a' : '#2f8a4e'; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(px, py, r * 0.38, 0, Math.PI * 2); g.fill(); }
  (W.buoys || []).forEach((b, k) => { if (!vis({ x0: b.x - 0.5, x1: b.x + 0.5, y0: b.y - 0.5, y1: b.y + 0.5 })) return;   // Z117 port: the mouths' buoys, red
    // and green in pairs, leaning the way a boat shoved them and drifting back to the anchor (water_city.js stepBuoys), a ring on the water at its foot
    const [lx, ly] = buoyLean(b), bob = Math.sin(W.cycle * 0.07 + b.ax * 1.3) * 0.025, [wx, wy] = proj(b.x, b.y, 0), [px, py] = proj(b.x + lx, b.y + ly + bob, 0.24), r = 0.12 * sc;
    g.strokeStyle = 'rgba(230,240,245,0.35)'; g.lineWidth = Math.max(1, sc * 0.015); g.beginPath(); g.arc(wx, wy, r * 1.6, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#3a3630'; g.lineWidth = Math.max(1, sc * 0.03); g.beginPath(); g.moveTo(wx, wy); g.lineTo(px, py); g.stroke();
    g.fillStyle = k % 2 ? '#2f8a4e' : '#c8382a'; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8c547'; g.beginPath(); g.arc(px, py, r * 0.42, 0, Math.PI * 2); g.fill(); });
}
// Z117 port (OWN): a whole street can be a bridge now (the port street and the avenue over the canal) — a deck is drawn only where its
// line is over water, 0.3 b onto each quay, with its shadow on the water; the raised drawbridge's span is left to its leaves (drawCityDraw).
// (v164's sampling, every 1/20 of the run, missed a 6 b canal under a 240 b street.)
function deckWet(Q) {   // [from, to] along the deck where its middle line is over water, merged
  const c = Q.hz ? (Q.y0 + Q.y1) / 2 : (Q.x0 + Q.x1) / 2, a0 = Q.hz ? Q.x0 : Q.y0, a1 = Q.hz ? Q.x1 : Q.y1, out = [], m = [];
  if (MAPCAP.waterShapes) { let s = null; for (let t = a0; t <= a1 + 0.125; t += 0.25) { const w = t <= a1 && (Q.hz ? wetRaw(t, c) : wetRaw(c, t));   // Z3: the shapes' water (raster)
    if (w && s == null) s = t; if (!w && s != null) { out.push([Math.max(a0, s - 0.3), Math.min(a1, t + 0.05)]); s = null; } } }
  for (const R of CITYW.water) { const [lo, hi, q0, q1] = Q.hz ? [R.x0, R.x1, R.y0, R.y1] : [R.y0, R.y1, R.x0, R.x1]; if (c <= q0 || c >= q1) continue;
    const s = Math.max(a0, lo - 0.3), e = Math.min(a1, hi + 0.3); if (s < e) out.push([s, e]); }
  for (const p of out.sort((p, q) => p[0] - q[0])) { const L = m[m.length - 1]; if (L && p[0] <= L[1]) L[1] = Math.max(L[1], p[1]); else m.push([...p]); }
  return m; }
function drawPortDeck(g, W, Q, at, sc, asphalt) {
  const [X, Y] = at(0), [XS, YS] = at(LEVEL.water), up = Q.kind === 'draw' && W.draw && W.draw.a > 0 && CITY.draw;
  const box = (a, b) => (Q.hz ? { x0: a, x1: b, y0: Q.y0, y1: Q.y1 } : { x0: Q.x0, x1: Q.x1, y0: a, y1: b });
  for (const [s, e] of deckWet(Q)) { const S = box(s, e), parts = up ? [[s, CITY.draw.q0], [CITY.draw.q1, e]].filter(([a, b]) => b > a) : [[s, e]];
    const O = Q.hz ? { x0: s + 0.3, x1: e - 0.3, y0: Q.y0 - 2, y1: Q.y1 + 2 } : { x0: Q.x0 - 2, x1: Q.x1 + 2, y0: s + 0.3, y1: e - 0.3 };   // the water's opening
    g.save(); g.beginPath(); g.rect(X(O.x0), Y(O.y1), (O.x1 - O.x0) * sc, (O.y1 - O.y0) * sc); g.clip();   // (its shadow on the water only, never past the quay)
    g.fillStyle = 'rgba(6,12,14,0.5)'; g.fillRect(XS(S.x0 + 0.3), YS(S.y1 - 0.3), (S.x1 - S.x0) * sc * 0.94, (S.y1 - S.y0) * sc * 0.94); g.restore();
    for (const [a, b] of parts) { const T = box(a, b); g.fillStyle = asphalt; g.fillRect(X(T.x0), Y(T.y1), (T.x1 - T.x0) * sc, (T.y1 - T.y0) * sc);
      if (Q.kind === 'draw') { g.fillStyle = 'rgba(201,120,60,0.35)'; g.fillRect(X(T.x0), Y(T.y1), (T.x1 - T.x0) * sc, (T.y1 - T.y0) * sc); } } }
}
function drawCityDraw(g, W, at, proj, sc) {   // v66: the town's drawbridge — the open gap (water), two leaves rising from the quays, the gates
  const D = CITY.draw, r = ROAD / 2, y0 = D.at - r, y1 = D.at + r, mid = (D.q0 + D.q1) / 2, gap = drawGap(W), th = W.draw.a * Math.PI / 2;
  const quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.closePath(); g.fill(); };
  if (gap > 0) { g.fillStyle = MAT.water; quad([[mid - gap, y0, LEVEL.water], [mid + gap, y0, LEVEL.water], [mid + gap, y1, LEVEL.water], [mid - gap, y1, LEVEL.water]]); }
  if (W.draw.a > 0) for (const s of [-1, 1]) { const hx = s < 0 ? D.q0 : D.q1, tip = hx - s * LEAF * Math.cos(th), H = LEAF * Math.sin(th);
    g.fillStyle = '#5a5246'; quad([[hx, y0, 0], [tip, y0, H], [tip, y1, H], [hx, y1, 0]]); g.fillStyle = 'rgba(201,120,60,0.45)'; quad([[hx, y0, 0], [tip, y0, H], [tip, y1, H], [hx, y1, 0]]); }
  if (gatesDown(W)) { const blink = Math.floor(W.cycle / 8) % 2; for (const gx of [D.q0 - DRAW.gate, D.q1 + DRAW.gate]) {
    g.fillStyle = blink ? '#d8352a' : '#f2efe6'; quad([[gx - 0.06, y0 + 0.1, 0.35], [gx + 0.06, y0 + 0.1, 0.35], [gx + 0.06, y1 - 0.1, 0.35], [gx - 0.06, y1 - 0.1, 0.35]]); } }
}
function drawBridgeWalks(R) {   // Z249 (v22x; world_city.js bridgeWalks): a bridge's pavements over the water, a parapet on their outer edge;
  // over a raised drawbridge's span none (its leaves are up)
  const { vis, rect, anchor } = R, up = W.draw && W.draw.a > 0 && CITY.draw, pave = anchor(PAT.pave, 64);
  for (const Q of bridgeWalks()) { if (!vis(Q)) continue; const a0 = Q.hz ? Q.x0 : Q.y0, a1 = Q.hz ? Q.x1 : Q.y1;
    const parts = up && Q.kind === 'draw' ? [[a0, CITY.draw.q0], [CITY.draw.q1, a1]].filter(([a, b]) => b > a) : [[a0, a1]];
    for (const [a, b] of parts) { const T = Q.hz ? { ...Q, x0: a, x1: b } : { ...Q, y0: a, y1: b }; g.fillStyle = pave; rect(T); g.fillStyle = MAT.kerb;
      const e = Q.sg > 0 ? (Q.hz ? T.y1 : T.x1) : (Q.hz ? T.y0 : T.x0), d = 0.1 * Q.sg;   // (the parapet: 0.1 b on the outer edge)
      rect(Q.hz ? { x0: a, x1: b, y0: Math.min(e, e - d), y1: Math.max(e, e - d) } : { x0: Math.min(e, e - d), x1: Math.max(e, e - d), y0: a, y1: b }); } } }
function drawCityDashes(g, X, Y, sc, vx0, vx1, vy0, vy1) {   // the marks along every run by its class (Z127), none in the junction squares
  const dw = Math.max(1, sc * 0.06), raised = (R, t) => R.hz && CITY.draw && W.draw && W.draw.a > 0 && Math.abs(R.c - CITY.draw.at) < 0.01 && t + 0.5 > CITY.draw.q0 && t < CITY.draw.q1;
  const bar = (R, t0, len, off, w) => { if (R.hz) g.fillRect(X(t0), Y(R.c + off) - w / 2, len * sc, w); else g.fillRect(X(R.c + off) - w / 2, Y(t0 + len), w, len * sc); };
  for (const R of CITYRUNS) { if (R.o.slip) continue; if (R.hz ? R.c < vy0 - 4 || R.c > vy1 + 4 : R.c < vx0 - 4 || R.c > vx1 + 4) continue;
    const cls = R.o.cls || 'two', r = R.w / 2, cross = CITYRUNS.filter((S) => S.hz !== R.hz && S.a - S.w / 2 <= R.c && S.b + S.w / 2 >= R.c && !(S.o.fly && flyAt(...(R.hz ? [S.c, R.c] : [R.c, S.c]))))
      .map((S) => [S.c, S.w / 2]);   // (v116: a flyover over the street is no junction — its marks go on under it)
    const up = (R.o.fly || []).map(([a, b]) => [a - (R.o.ramp ?? 2.2), b + (R.o.ramp ?? 2.2)]);   // v116: the raised part draws its own marks (view_levels.js)
    for (let t = Math.ceil(R.a + r); t + 0.5 <= R.b - r; t++) { if (cross.some(([q, h]) => t + 1 > q - h - 0.2 && t < q + h + 0.2) || up.some(([a, b]) => t + 1 > a && t < b)) continue;
      if (R.hz ? t < vx0 || t > vx1 : t < vy0 || t > vy1) continue; if (raised(R, t)) continue;
      if (CITYNET.bends.length && bendNear(R.hz ? t + 0.5 : R.c, R.hz ? R.c : t + 0.5)) continue;   // Z225: a curve draws its own (view_median.js)
      if (DGON && diagIn(R.hz ? t + 0.5 : R.c, R.hz ? R.c : t + 0.5, 0.5)) continue;   // Z225: nor in the diagonal avenue's mouth (view_diag.js)
      if (cls === 'two') { g.fillStyle = MAT.dash || '#d89a3a'; bar(R, t, 0.5, 0, dw); }
      else if (cls === 'wiejska') continue;   // Z268: a country road — no marks (its patches and shoulders: view_wies.js drawRural)
      else if (cls === 'ave') { const m = (R.o.med || 0) / 2; if (!m) { g.fillStyle = '#e0a03c'; bar(R, t, 1, -0.09, dw); bar(R, t, 1, 0.09, dw); }   // a double solid line
        g.fillStyle = 'rgba(236,228,210,0.8)'; if (t % 2 === 0) for (const k of [-1.35 - m, 1.35 + m]) bar(R, t, 0.6, k, dw); }   // (Z226: the median between), dashed lanes
      else if (cls === 'ring' || cls === 'fast') { g.fillStyle = '#8e8a80'; bar(R, t, 1, 0, Math.max(2, sc * 0.3)); g.fillStyle = '#c9c4b8'; bar(R, t, 1, 0, Math.max(1, sc * 0.08));   // the barrier
        g.fillStyle = 'rgba(236,228,210,0.8)'; if (t % 2 === 0) for (const k of cls === 'fast' ? [-1.35, 1.35] : [-1.58, 1.58]) bar(R, t, 0.6, k, dw); }   // (v116: the fast road)
      else if (cls === 'one' && t % 6 === 0) { const d = R.o.dir, s = d === 'E' || d === 'N' ? 1 : -1, a = R.hz ? [t + 0.5, R.c] : [R.c, t + 0.5];   // arrows the street's way
        const f = R.hz ? [s, 0] : [0, s], q = [f[1], -f[0]], P = (u, v) => [X(a[0] + f[0] * u + q[0] * v), Y(a[1] + f[1] * u + q[1] * v)];
        g.fillStyle = 'rgba(236,228,210,0.85)'; g.beginPath(); g.moveTo(...P(0.45, 0)); g.lineTo(...P(0, -0.28)); g.lineTo(...P(0.1, -0.08)); g.lineTo(...P(-0.45, -0.08));
        g.lineTo(...P(-0.45, 0.08)); g.lineTo(...P(0.1, 0.08)); g.lineTo(...P(0, 0.28)); g.closePath(); g.fill(); } } }
}
// Z136: the gardens of Ogrody (world_city.js CITYDECOR) — drives and paths on the ground, hedges and picket fences a little up; drawn only
function drawGardens(g, proj, sc, vis) {
  const flat = (q, z) => [[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]].map(([x, y]) => proj(x, y, z));
  const poly = (P, col) => { g.fillStyle = col; g.beginPath(); for (const p of P) g.lineTo(...p); g.closePath(); g.fill(); };
  const seen = CITYDECOR.filter((q) => vis(q));
  for (const q of seen) if (q.k === 'drive') poly(flat(q, 0), '#b7b0a2'); else if (q.k === 'path') poly(flat(q, 0), '#cdbfa6');
  const box = (q) => { const b = flat(q, 0), t = flat(q, 0.45); for (let i = 0; i < 4; i++) poly([b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i]], '#2e5530'); poly(t, '#466f3c'); };
  for (const q of seen) { if (q.k === 'hedge') { const H = hedgeState(q); if (!H) { box(q); continue; }   // Z227: torn through by a car (breakable.js)
      for (const h of H.list) if (H.down[h.hid] == null) box(h); else hedgeGap(g, proj, sc, h, H.down[h.hid], poly, flat); }
    else if (q.k === 'fence') { const L = Math.hypot(q.x1 - q.x0, q.y1 - q.y0), n = Math.max(1, Math.round(L / 0.28)), F = fenceState(q);
      if (F && F.down) { fenceFlat(g, proj, sc, q, n, F.down); continue; }   // Z191: knocked flat by a car (breakable.js)
      const lx = F ? F.lx : 0, ly = F ? F.ly : 0; g.strokeStyle = q.wood ? '#8a6a46' : '#e9e2d2';   // (lx, ly: a car pushing it — its top leans that way; Z268: wood)
      g.lineWidth = Math.max(1, sc * 0.022); g.beginPath(); g.moveTo(...proj(q.x0 + lx, q.y0 + ly, 0.4)); g.lineTo(...proj(q.x1 + lx, q.y1 + ly, 0.4));
      for (let i = 0; i <= n; i++) { const x = q.x0 + (q.x1 - q.x0) * i / n, y = q.y0 + (q.y1 - q.y0) * i / n; g.moveTo(...proj(x, y, 0)); g.lineTo(...proj(x + lx, y + ly, 0.46)); }
      g.stroke(); } }
}
function hedgeState(q) {   // Z227: the hedge's pieces when one of them is torn out; null — whole, drawn as before
  if (typeof HEDGE === 'undefined' || !W || !W.hedgeDown) return null; const G = hedgeGrid(); if (!q.hids || !q.hids.some((i) => W.hedgeDown[i] != null)) return null;
  hedgeLeaves(W); return { list: q.hids.map((i) => G.list[i]), down: W.hedgeDown }; }
const HLEAF = { W: null, at: {}, n: 12, life: 40 };   // Z227: when the page first saw each gap (W.cycle) — the leaves and twigs fly for HLEAF.life steps
function hedgeLeaves(W) { if (HLEAF.W !== W) { HLEAF.W = W; HLEAF.at = {}; } for (const k of Object.keys(W.hedgeDown)) if (HLEAF.at[k] == null) HLEAF.at[k] = W.cycle; }
function hedgeGap(g, proj, sc, h, side, poly, flat) {   // Z227: a torn-out piece — stubble and earth, broken branches lying the way the car went, leaves in the air
  const hz = h.y1 - h.y0 < h.x1 - h.x0, nx = hz ? 0 : side, ny = hz ? side : 0, cx = (h.x0 + h.x1) / 2, cy = (h.y0 + h.y1) / 2, L = hz ? h.x1 - h.x0 : h.y1 - h.y0;
  const hs = (k) => { const v = Math.sin((h.hid + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };   // (a fixed jitter per piece)
  poly(flat(h, 0.01), '#5a4a32'); g.strokeStyle = '#3f5a2c'; g.lineWidth = Math.max(1, sc * 0.03); g.beginPath();
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 - 0.5, x = cx + (hz ? u * L : 0), y = cy + (hz ? 0 : u * L); g.moveTo(...proj(x, y, 0.01)); g.lineTo(...proj(x, y, 0.09)); }
  g.stroke(); g.strokeStyle = '#6b4a2b'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();
  for (let i = 0; i < 4; i++) { const u = (hs(i) - 0.5) * L, x = cx + (hz ? u : 0), y = cy + (hz ? 0 : u), d = 0.2 + hs(i + 4) * 0.35, j = (hs(i + 8) - 0.5) * 0.3;
    g.moveTo(...proj(x, y, 0.03)); g.lineTo(...proj(x + nx * d + (hz ? j : 0), y + ny * d + (hz ? 0 : j), 0.02)); }
  g.stroke(); const a = W.cycle - (HLEAF.at[h.hid] ?? -1e9); if (a < 0 || a >= HLEAF.life || (typeof SURFX !== 'undefined' && SURFX.on)) return;   // (Z309: its pixels)
  for (let i = 0; i < HLEAF.n; i++) { const u = (hs(i + 20) - 0.5) * L, s = 0.02 + hs(i + 40) * 0.03, t = Math.min(a, 25), z = Math.max(0.01, 0.3 + hs(i + 60) * 0.1 + 0.03 * a - 0.0012 * a * a);
    const x = cx + (hz ? u + (hs(i + 80) - 0.5) * 0.02 * t : nx * s * t), y = cy + (hz ? ny * s * t : u + (hs(i + 80) - 0.5) * 0.02 * t);
    g.fillStyle = i % 4 ? '#5d8a43' : '#7a5a34'; const [X, Y] = proj(x, y, z), r = Math.max(1, sc * (i % 4 ? 0.025 : 0.018)); g.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
function fenceState(q) {   // Z191: a section knocked down (its side ±1 across the run) or leaning under a car's push; null — standing, as before
  if (typeof FENCE === 'undefined' || !FENCE.on || !W || q.fid == null) return null; const d = W.fenceDown && W.fenceDown[q.fid];
  if (d) return { down: d }; const l = W.fenceLean && W.fenceLean[q.fid], hz = q.y1 - q.y0 < q.x1 - q.x0; if (!l) return null;
  const k = Math.min(1, Math.abs(l) / FENCE.give) * 0.12 * Math.sign(l); return { lx: hz ? 0 : k, ly: hz ? k : 0 }; }
function fenceFlat(g, proj, sc, q, n, side) {   // Z191: the section lying on the ground on the side it fell to — its rail and pickets, a little askew
  const hz = q.y1 - q.y0 < q.x1 - q.x0, nx = hz ? 0 : side, ny = hz ? side : 0; g.strokeStyle = '#c9bfab'; g.lineWidth = Math.max(1, sc * 0.022); g.beginPath();
  g.moveTo(...proj(q.x0 + nx * 0.4, q.y0 + ny * 0.4, 0.02)); g.lineTo(...proj(q.x1 + nx * 0.4, q.y1 + ny * 0.4, 0.02));
  for (let i = 0; i <= n; i++) { const x = q.x0 + (q.x1 - q.x0) * i / n, y = q.y0 + (q.y1 - q.y0) * i / n, j = ((i * 7 + (q.fid || 0) * 3) % 5 - 2) * 0.025;
    g.moveTo(...proj(x, y, 0.02)); g.lineTo(...proj(x + nx * 0.46 + (hz ? j : 0), y + ny * 0.46 + (hz ? 0 : j), 0.02)); } g.stroke(); }
function drawSquares(R) {   // Z117 slice 11 (squares.js): the passage through the quarter paved in slabs over both halves' kerbs, mouth to mouth;
  // the ferry's waiting square paved over its strip's pavement
  const S = CITYSQ.pass, T = CITYSQ.wait, Q = S && S.w != null && { x0: S.x0 + 0.03, x1: S.x1 - 0.03, y0: S.y - S.w / 2, y1: S.y + S.w / 2 };
  if (Q && R.vis(Q)) { g.fillStyle = R.anchor(PAT.plaza, 64); R.rect(Q); }
  if (T && R.vis(T)) { g.fillStyle = R.anchor(PAT.plaza, 64); R.rect({ x0: T.x0 + 0.03, x1: T.x1 - 0.03, y0: T.y0 + 0.03, y1: T.y1 }); }
  const U = CITYSQ.station; if (U && U.lot && R.vis(U)) { g.fillStyle = R.anchor(PAT.plaza, 64); R.rect(U); } }   // Z6: a station's square on a strip of its lot
function drawFore(R) {   // Z117 slice 12 (squares.js): Śródmieście's squares in front of the towers on the avenue, paved in slabs up to the tower
  for (const Q of CITYFORE) if (R.vis(Q)) { g.fillStyle = R.anchor(PAT.plaza, 64); R.rect(Q); } }
