// @furki rank=1390 view
// furki — Z306 (D261–D262, OWN): the household things drawn (props2.js: where they are, what knocks them). Standing ones go up in
// perspective (proj: the bench, a square bin, the rotary dryer with laundry flapping in the wind, a gas bottle); low ones are drawn flat
// at their height; one going head over heels is squashed along its fall and hops; one lying is drawn on its side. The sleeping ones in view
// come from the grid (drawDeco2Rest, before the props), the awake ones are props (view_actors.js). A network guest draws them where the host
// said (W.d2net). View only — nothing in W is written.
const D2V = { laundry: ['#e8e4da', '#c0392b', '#2e6fb0', '#e6c84a', '#7fb2d8', '#f0a0b0', '#4f8a4a', '#ffffff'], wind: 0.13, bale: ['#c9a24e', '#b08a3e', '#ddbb6a'],
  gnome: ['#3a5fa8', '#3f7a3a', '#8a4fa0'], pram: ['#2e4a7a', '#7a2e4a', '#4a5a3a'], bike: ['#b0302a', '#2a6aa8', '#2a2a2a', '#d8b02a'] };
const D2DRAW = {};   // zwyp (D476): kinds drawn by other modules — { up(R, at, x, y, h, v) → true, flat(q, o, ln, v, s, p) } (view_fill.js)
function d2Poly(pts, col) { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fill(); }
function d2Box(at, hu, hv, z0, z1, side, top) {   // a box ±hu × ±hv from z0 to z1 (at: its frame), the sides darker, the top over them
  const c = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]];
  for (let k = 0; k < 4; k++) { const [a, b] = [c[k], c[(k + 1) % 4]]; d2Poly([at(a[0], a[1], z0), at(b[0], b[1], z0), at(b[0], b[1], z1), at(a[0], a[1], z1)], side); }
  d2Poly(c.map(([u, v]) => at(u, v, z1)), top); }
function d2Up(R, k, x, y, h, v) {   // a standing thing in perspective (true), or false — drawn flat (d2Flat)
  const { proj, sc } = R, a = h * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], at = (u, w, z) => proj(x + r[0] * u + f[0] * w, y + r[1] * u + f[1] * w, z);
  if (D2DRAW[k]) return D2DRAW[k].up(R, at, x, y, h, v);
  if (k === 'bench') { d2Poly([at(-0.2, -0.08, 0.2), at(0.2, -0.08, 0.2), at(0.2, 0.1, 0.2), at(-0.2, 0.1, 0.2)], '#7a5634');   // as view_courts.js drew it
    d2Poly([at(-0.2, -0.12, 0.2), at(0.2, -0.12, 0.2), at(0.2, -0.16, 0.42), at(-0.2, -0.16, 0.42)], '#5e4128'); return true; }
  if (k === 'hbin') { const c = PROPS2.cols[v % 5]; d2Box(at, 0.055, 0.06, 0, 0.19, 'rgba(20,18,16,0.55)', c); d2Box(at, 0.06, 0.065, 0.19, 0.21, c, 'rgba(255,255,255,0.12)');
    g.fillStyle = '#1a1816'; const [hx, hy] = at(0, -0.06, 0.21); g.fillRect(hx - 0.02 * sc, hy - 0.005 * sc, 0.04 * sc, Math.max(1, 0.01 * sc)); return true; }
  if (k === 'sbale') { d2Box(at, 0.11, 0.06, 0, 0.1, '#a8893e', '#d6b660'); g.strokeStyle = '#8a6a2a'; g.lineWidth = Math.max(1, 0.012 * sc);
    for (const u of [-0.05, 0.05]) { g.beginPath(); g.moveTo(...at(u, -0.06, 0.1)); g.lineTo(...at(u, 0.06, 0.1)); g.stroke(); } return true; }
  if (k === 'gas') { g.strokeStyle = '#a8461e'; g.lineWidth = 0.1 * sc; g.lineCap = 'round'; g.beginPath(); g.moveTo(...proj(x, y, 0.02)); g.lineTo(...proj(x, y, 0.14)); g.stroke();
    g.lineCap = 'butt'; const [px, py] = proj(x, y, 0.15); g.fillStyle = '#d0612a'; g.beginPath(); g.arc(px, py, 0.05 * sc, 0, 6.283); g.fill();
    g.fillStyle = '#9a9a96'; g.beginPath(); g.arc(px, py, 0.018 * sc, 0, 6.283); g.fill(); return true; }
  if (k === 'dryer') { drawDryer(R, at, v); return true; }
  return false; }
function drawDryer(R, at, v) {   // the rotary dryer: a pole, four arms, two rings of lines, laundry hanging and flapping in the wind (the umbrella's way)
  const { sc } = R, t = (W.cycle || 0) * 0.15 + v * 1.7, z = 0.38, P = D2V.laundry;
  g.strokeStyle = '#c8ccc8'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); g.moveTo(...at(0, 0, 0)); g.lineTo(...at(0, 0, z));
  for (const [u, w] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { g.moveTo(...at(0, 0, z)); g.lineTo(...at(u, w, z - 0.03)); } g.stroke();
  g.strokeStyle = 'rgba(230,230,225,0.7)'; g.lineWidth = 1; for (const q of [0.16, 0.27]) { g.beginPath(); g.moveTo(...at(q, 0, z - 0.02));
    for (const [u, w] of [[0, q], [-q, 0], [0, -q], [q, 0]]) g.lineTo(...at(u, w, z - 0.02)); g.stroke(); }
  for (let i = 0; i < 12; i++) { if (((v * 7 + i * 5) % 9) > 6) continue; const s = i % 4, q = i < 8 ? 0.27 : 0.16, e = [[q, 0], [0, q], [-q, 0], [0, -q]], A = e[s], B = e[(s + 1) % 4];
    const m0 = (i < 4 ? 0.06 : 0.52) + 0.06 * ((i * 5 + v) % 3), m1 = m0 + 0.38, at2 = (m) => [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m], p0 = at2(m0), p1 = at2(m1);
    const sw = D2V.wind * (0.75 + 0.25 * Math.sin(t + i * 1.3)), dr = 0.13 + 0.04 * ((i + v) % 2);   // (it swings out with the wind, its foot higher)
    d2Poly([at(p0[0], p0[1], z - 0.02), at(p1[0], p1[1], z - 0.02), at(p1[0] + sw, p1[1] + sw * 0.6, z - 0.02 - dr + sw * 0.6), at(p0[0] + sw, p0[1] + sw * 0.6, z - 0.02 - dr + sw * 0.6)],
      P[(v + i * 3) % P.length]); } }
function d2Flat(R, k, v, s, p) {   // a thing in its own frame (s: px a b): standing low ones, and anything lying on its side
  const down = !!(p && p.down), q = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * s, y * s, w * s, h * s); }, o = (x, y, r, c) => { g.fillStyle = c; g.beginPath();
    g.arc(x * s, y * s, Math.max(1, r * s), 0, 6.283); g.fill(); }, ln = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = Math.max(1, w * s); g.beginPath();
    g.moveTo(pts[0] * s, pts[1] * s); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] * s, pts[i + 1] * s); g.stroke(); };
  if (D2DRAW[k]) { D2DRAW[k].flat(q, o, ln, v, s, p); return; }
  if (k === 'bale') { const C = D2V.bale, ph = ((p && p.roll) || 0) / 6.283 % 1;   // a round bale lying: a cylinder — dark flanks, a lit back, the stripes roll
    q(-0.12, -0.15, 0.24, 0.3, C[1]); q(-0.12, -0.11, 0.24, 0.22, C[0]); q(-0.12, -0.05, 0.24, 0.08, C[2]);
    for (let i = 0; i < 5; i++) { const y = -0.15 + (((i / 5 + ph) % 1) * 0.3); q(-0.12, y, 0.24, 0.012, 'rgba(120,90,40,0.55)'); }
    for (const e of [-0.12, 0.12]) { g.fillStyle = C[2]; g.beginPath(); g.ellipse(e * s, 0, 0.035 * s, 0.15 * s, 0, 0, 6.283); g.fill(); g.strokeStyle = C[1];
      g.lineWidth = Math.max(1, 0.008 * s); for (const f of [0.05, 0.1]) { g.beginPath(); g.ellipse(e * s, 0, 0.012 * s * f / 0.05, f * s, 0, 0, 6.283); g.stroke(); } } return; }
  if (k === 'gnome') { o(0, 0.01, 0.035, D2V.gnome[v % 3]); o(0, -0.012, 0.022, '#f2efe6'); o(0, 0.012, 0.02, '#c8322a'); o(0, 0.016, 0.008, '#e04a3a'); return; }
  if (k === 'pot') { o(0, 0, 0.05, '#b5643a'); o(0, 0, 0.04, '#4f7a34'); for (let i = 0; i < 3; i++) o(Math.cos(i * 2.1 + v) * 0.02, Math.sin(i * 2.1 + v) * 0.02, 0.01,
    ['#d8333a', '#e6c84a', '#f0a0d0'][v % 3]); return; }
  if (k === 'barrow') { q(-0.07, -0.09, 0.14, 0.15, '#3d6e8a'); q(-0.05, -0.07, 0.1, 0.11, '#2a3e4a'); o(0, -0.11, 0.025, '#1a1816');
    ln([-0.05, 0.06, -0.06, 0.16], '#6a4a2e', 0.015); ln([0.05, 0.06, 0.06, 0.16], '#6a4a2e', 0.015); return; }
  if (k === 'pram') { const c = D2V.pram[v % 3]; for (const [x, y] of [[-0.06, -0.07], [0.06, -0.07], [-0.06, 0.07], [0.06, 0.07]]) o(x, y, 0.02, '#141210');
    q(-0.055, -0.08, 0.11, 0.16, c); q(-0.055, 0.01, 0.11, 0.07, 'rgba(10,10,10,0.35)'); ln([-0.04, 0.09, 0.04, 0.09], '#cfcfc8', 0.012); return; }
  if (k === 'bike') { const c = D2V.bike[v % 4]; ln([0, -0.17, 0, -0.07], '#141210', 0.025); ln([0, 0.07, 0, 0.17], '#141210', 0.025); ln([0, -0.12, 0, 0.11], c, 0.018);
    ln([-0.05, -0.11, 0.05, -0.11], '#bfbfb8', 0.012); q(-0.015, 0.03, 0.03, 0.04, '#1a1816');
    if (down) for (const y of [-0.12, 0.12]) { g.strokeStyle = '#141210'; g.lineWidth = Math.max(1, 0.012 * s); g.beginPath(); g.arc(0, y * s, 0.05 * s, 0, 6.283); g.stroke(); } return; }
  if (k === 'can') { q(-0.04, -0.055, 0.08, 0.11, '#b8322a'); q(-0.02, -0.055, 0.04, 0.02, '#2a2220'); return; }
  if (k === 'bench') { q(-0.2, -0.09, 0.4, 0.12, '#7a5634'); q(-0.2, 0.04, 0.4, 0.07, '#5e4128'); for (const x of [-0.17, 0.15]) q(x, -0.12, 0.02, 0.24, '#3a2a1c'); return; }
  if (k === 'hbin') { q(-0.1, -0.06, 0.2, 0.12, PROPS2.cols[v % 5]); q(0.09, -0.07, 0.03, 0.14, '#1a1816'); o(-0.1, -0.05, 0.015, '#141210'); return; }
  if (k === 'sbale') { q(-0.11, -0.06, 0.22, 0.12, '#d6b660'); q(-0.06, -0.06, 0.01, 0.12, '#8a6a2a'); q(0.05, -0.06, 0.01, 0.12, '#8a6a2a'); return; }
  if (k === 'gas') { q(-0.11, -0.05, 0.22, 0.1, '#d0612a'); o(0.11, 0, 0.02, '#9a9a96'); return; }
  if (k === 'dryer') { ln([-0.38, 0, 0.02, 0], '#c8ccc8', 0.02); for (const [x, y] of [[0.22, 0.2], [0.22, -0.2], [0.3, 0.05]]) ln([0.02, 0, x, y], '#c8ccc8', 0.012);
    for (let i = 0; i < 4; i++) q(0.06 + (i % 2) * 0.12, -0.16 + i * 0.08, 0.1, 0.06, D2V.laundry[(v + i * 3) % D2V.laundry.length]); } }
const D2LOW = { bale: 0.15, gnome: 0.05, pot: 0.06, barrow: 0.08, pram: 0.12, bike: 0.06, can: 0.08, bench: 0.1, hbin: 0.06, sbale: 0.06, gas: 0.05, dryer: 0.04 };
function drawD2(R, k, x, y, h, v, p) {   // one thing where it is (p: its prop or its state { down, ta, td, tw })
  const { X, Y, sc, proj } = R, r = PROP[k].r, tw = p && p.tw > 0, down = !!(p && p.down);
  g.fillStyle = 'rgba(8,5,3,0.3)'; g.beginPath(); g.ellipse(X(x + 0.03), Y(y - 0.03), r * 1.25 * sc, r * sc, 0, 0, 6.283); g.fill();   // its shadow
  if (!down && !tw && d2Up(R, k, x, y, h, v)) return;
  const ta = (p && p.ta) || 0, lift = tw ? 0.12 * Math.abs(Math.sin(ta)) : 0, z = (D2LOW[k] || 0.05) * (down && !tw ? 0.5 : 1) + lift, [px, py] = proj(x, y, z);
  g.save(); g.translate(px, py);
  if (tw || down) { const d = ((p && p.td) || 0) * D2R; g.rotate(d); g.scale(1, tw ? Math.max(0.4, Math.abs(Math.cos(ta))) : 1); g.rotate(-d); }   // (squashed along its fall)
  g.rotate(((k === 'bale' || k === 'pram' || k === 'gas') && p && p.rh != null ? p.rh : h) * D2R); d2Flat(R, k, v, sc * persS(PERSP.E, z), p); g.restore(); }
function drawDeco2Rest(R) {   // view_actors.js, before the props: the sleeping things in view (a network guest: where the host said)
  if (typeof PROPS2 === 'undefined' || !PROPS2.on || !W.d2) return; const N = W.d2net;   // (looked up in the cell each one lies in — the host's or the guest's)
  d2Cells(R.vx0 - 0.3, R.vy0 - 0.3, R.vx1 + 0.3, R.vy1 + 0.3, (q) => { if (W.d2.up[q.i]) return; const a = W.d2.at[q.i] || (N && N[q.i]); if (a && a[6]) return;
    drawD2(R, q.k, a ? a[0] : q.x, a ? a[1] : q.y, a ? a[2] : q.h, q.v | (W.reag && W.reag.torn[q.i] ? 1 : 0), a ? { down: !!a[3], ta: a[4], td: a[5], tw: 0 } : null); },   // (zreag: an umbrella torn off — an odd look has none)
    N ? W.d2ng : W.d2.mv); }
function drawDeco2(R, p) { drawD2(R, p.kind, p.x, p.y, p.h, (p.v | 0) | (W.reag && W.reag.torn[p.d2] ? 1 : 0), p); }   // view_actors.js: an awake one (a prop)
