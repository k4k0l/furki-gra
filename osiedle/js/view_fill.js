// @furki rank=1395 view
// furki — Z306 / Z190 (zwyp, D476–D478, OWN): the board's fill drawn (fill.js: where the things are, what knocks them). Through
// view_props2.js's hooks (D2DRAW, D2LOW): a square dumpster on wheels with its lid, a café table (cream top) — every other one under a
// market umbrella in its garden's colours, a cup of coffee in front of each guest — and a café chair (seat and back). Lying ones (knocked
// over) flat on their side. view_tufts.js's grid: bushes along the edges of the lawns and parks of the districts the board names
// (CITY.fill.bushes). The minimap's whole board: DEPTAK and OGRÓDKI by name. View only — nothing in W is written.
const FILLV = { dump: ['#3d6a3e', '#4a4d4f', '#2f5d9a'], umb: [['#b8322a', '#f2ead8'], ['#2f6a3e', '#f0e6c8'], ['#2f5d9a', '#f2ead8']], sit: null, at: -1 };
function fillSitters() {   // the sitters' spots this frame (a cup in front of each — fill.js chairs are seats, deptak.js stepSit puts him on it)
  if (FILLV.at === W.cycle && FILLV.sit) return FILLV.sit; const S = new Set();
  for (const p of W.peds) if (p.mode === 'sit') S.add(Math.round(p.x * 50) * 65536 + Math.round(p.y * 50)); FILLV.sit = S; FILLV.at = W.cycle; return S; }
function fillUmbrella(R, x, y, v) {   // a market umbrella: a pole, an octagon of stripes in the garden's two colours
  const { proj, sc } = R, C = FILLV.umb[(v >> 1) % FILLV.umb.length], z = 0.62, r = 0.3;
  g.strokeStyle = '#d8d2c4'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(...proj(x, y, 0.3)); g.lineTo(...proj(x, y, z)); g.stroke();
  for (let i = 0; i < 8; i++) { const a0 = i * Math.PI / 4, a1 = a0 + Math.PI / 4; g.fillStyle = C[i % 2]; g.beginPath(); g.moveTo(...proj(x, y, z + 0.04));
    g.lineTo(...proj(x + Math.sin(a0) * r, y + Math.cos(a0) * r, z)); g.lineTo(...proj(x + Math.sin(a1) * r, y + Math.cos(a1) * r, z)); g.closePath(); g.fill(); } }
const FILLDRAW = {
  dump: { up(R, at, x, y, h, v) { const c = FILLV.dump[v % 3]; d2Box(at, 0.13, 0.1, 0, 0.24, 'rgba(20,18,16,0.55)', c);
    d2Box(at, 0.14, 0.11, 0.24, 0.26, c, 'rgba(255,255,255,0.10)'); g.fillStyle = '#1a1816'; const [hx, hy] = at(0, -0.11, 0.2), s = R.sc;
    g.fillRect(hx - 0.06 * s, hy - 0.006 * s, 0.12 * s, Math.max(1, 0.012 * s)); return true; },
    flat(q, o, ln, v) { q(-0.13, -0.12, 0.26, 0.24, FILLV.dump[v % 3]); q(0.12, -0.13, 0.03, 0.26, '#1a1816');
      for (const y of [-0.09, 0.09]) o(-0.12, y, 0.02, '#141210'); } },
  ctable: { up(R, at, x, y, h, v) { const { proj, sc } = R; g.fillStyle = '#4a4440'; const [bx, by] = proj(x, y, 0.15); g.fillRect(bx - 0.012 * sc, by - 0.012 * sc, 0.024 * sc, 0.024 * sc);
    const [tx, ty] = proj(x, y, 0.3); g.fillStyle = '#ece6d8'; g.beginPath(); g.arc(tx, ty, 0.15 * sc, 0, 6.283); g.fill(); g.strokeStyle = '#9a8f7a'; g.lineWidth = 1; g.stroke();
    const S = fillSitters(), k = (a, b) => Math.round(a * 50) * 65536 + Math.round(b * 50);
    const cy0 = typeof DPT !== 'undefined' ? DPT.chair : 0.32;   // (Z350: the promenade's cafés seat them north and south of the table — courts.js)
    for (const s of [-1, 1]) for (const [ox, oy, ux, uy] of [[s * FILL.chair, 0, s * 0.07, 0.03], [0, s * cy0, 0.03, s * 0.07]]) if (S.has(k(x + ox, y + oy))) {
      const [cx, cy] = proj(x + ux, y + uy, 0.32);   // his cup, by his side of the table
      for (const [rr, c] of [[0.06, '#8a8070'], [0.042, '#fbf8f0'], [0.028, '#4a2c18']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, rr * sc, 0, 6.283); g.fill(); } }
    if (!(v % 2) && !(typeof ludUmbLater === 'function' && ludUmbLater(R, x, y, v))) fillUmbrella(R, x, y, v); return true; },   // (M7: over a sitter — after him)
    flat(q, o, ln, v) { o(0, 0, 0.15, '#ece6d8'); ln([0, 0, 0, 0.3], '#d8d2c4', 0.025); const C = FILLV.umb[(v >> 1) % FILLV.umb.length];
      if (!(v % 2)) for (let i = 0; i < 4; i++) q(-0.05, 0.12 + i * 0.05, 0.1, 0.05, C[i % 2]); } },
  chair: { up(R, at) { d2Poly([at(-0.07, -0.06, 0.17), at(0.07, -0.06, 0.17), at(0.07, 0.07, 0.17), at(-0.07, 0.07, 0.17)], '#6b4a30');
    d2Poly([at(-0.07, -0.07, 0.17), at(0.07, -0.07, 0.17), at(0.07, -0.08, 0.34), at(-0.07, -0.08, 0.34)], '#55391f'); return true; },
    flat(q) { q(-0.07, -0.07, 0.14, 0.14, '#6b4a30'); q(-0.07, -0.1, 0.14, 0.03, '#55391f'); } } };
if (typeof D2DRAW !== 'undefined') Object.assign(D2DRAW, FILLDRAW);
if (typeof D2LOW !== 'undefined') Object.assign(D2LOW, { dump: 0.12, ctable: 0.16, chair: 0.08 });
function fillTufts(fill) {   // view_tufts.js tuftGrid, after the lawns: a band of bushes (3: the bushy edge) inside the kerb of the named districts' lawns and parks
  const B = MAPCAP.fill ? CITY.fill.bushes : null; if (!B || (typeof FILL !== 'undefined' && !FILL.on)) return;
  for (const l of LOTS) { if (!(l.lawn || l.park) || !B.includes(l.kind)) continue; const a = PAVE + 0.05, b = PAVE + 0.55;
    fill(l.x0 + a, l.x1 - a, l.y0 + a, l.y0 + b, 3); fill(l.x0 + a, l.x1 - a, l.y1 - b, l.y1 - a, 3); fill(l.x0 + a, l.x0 + b, l.y0 + a, l.y1 - a, 3);
    fill(l.x1 - b, l.x1 - a, l.y0 + a, l.y1 - a, 3); } }
function miniFill(S) {   // view_minimap.js miniStatic: the promenade and the café gardens by name on the whole board (findable — Z190)
  const C = typeof CITYCT !== 'undefined' ? CITYCT : null, P = C && C.dpt; if (!MAPCAP.city) return;
  if (P) S.places.push({ name: 'DEPTAK', x: P.x, y: (P.y0 + P.y1) / 2, col: '#e8c27a' });
  const G = typeof FILLG !== 'undefined' ? FILLG : []; if (G.length) S.places.push({ name: 'OGRÓDKI', x: G.reduce((a, q) => a + q.x, 0) / G.length,
    y: G.reduce((a, q) => a + q.y, 0) / G.length + 3, col: '#e8c27a' }); }
