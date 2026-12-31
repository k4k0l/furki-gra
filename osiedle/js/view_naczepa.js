// @furki rank=1906 view
// furki — Z388 the tractor and its semi-trailer drawn (zsz1, D740; view only: reads W, never writes it). Two recipes of view_pojazdy.js's POJDECO
// (its body profile and painted parts, the sprite cache, the night's lamps, the brake lights, a wreck's colours, the bent zones — as any M8 row):
//   ciagnik — the cab in front (its windscreen, the roof's spoiler, two exhaust stacks behind it), the bare chassis behind with the fifth wheel;
//   naczepa — the long box (its paint per trailer: V.paint, naczepa.js NACZFARBY), the ribs of its roof, the kingpin's plate.
// What moves is drawn each frame (layer_2006_naczepa): the joint's air hoses from the cab to the trailer's nose, and the haulier's name on the roof
// along the box, turned to read from below whichever way the trailer points (review 26.12: in the sprite it stood upside down heading the other way).
// The legend's line with the whole map open (M): where the semis are and what they do.
Object.assign(MAT.car, { ciagnik: '#c8322a', naczepa: '#2f5d9a' });
Object.assign(POJDECO, {
  ciagnik: { farba: '#c8322a', body: { len: 1, wid: 1, ax: [0.16, 0.74], prof: [[0, 0.9], [0.015, 1], [0.44, 1], [0.46, 0.66], [1, 0.66]], ws: [0.03, 0.12, 0.9, 0.86],
    side: [[0.13, 0.3, 0.92, 1]], roof: [0.12, 0.43, 0.94, 0.94], head: ['r', 0.004, 0.022, 0.62, 0.9], tail: ['r', 0.975, 0.995, 0.44, 0.62], bump: ['#1d1b19', 0.02],
    mirror: 0.06, big: true, gaps: [[0.44, -0.9, 0.44, 0.9]] },
    rys: [['rect', 0.44, 1.0, -0.62, 0.62, '#26221f'], ['rect', 0.47, 0.98, -0.5, -0.36, '#4a4540'], ['rect', 0.47, 0.98, 0.36, 0.5, '#4a4540'],
      ['kolo', 0.72, 0, 0.14, '#3c3a38'], ['kolo', 0.72, 0, 0.09, '#6b6864'], ['linia', 0.72, 0, 0.86, 0, '#6b6864', 0.03],
      ['rect', 0.43, 0.47, -0.86, -0.7, '#c9cdd2'], ['rect', 0.43, 0.47, 0.7, 0.86, '#c9cdd2'], ['rect', 0.14, 0.42, -0.8, 0.8, '#a92a22'],
      ['rect', 0.47, 0.6, -0.95, -0.66, '#9aa0a6']] },   // (the chassis, its rails, the fifth wheel and its slot, two stacks, the roof's spoiler, the fuel tank)
  naczepa: { farba: '#2f5d9a', body: { len: 1, wid: 1, ax: [0.72, 0.8, 0.88], prof: [[0, 0.96], [0.01, 1], [0.995, 1], [1, 0.98]], ws: [0, 0.004, 0.96, 0.96],
    side: [], roof: [0.01, 0.99, 0.96, 0.96], head: ['o', 0.0, 0], tail: ['r', 0.988, 0.998, 0.6, 0.92], bump: ['#1d1b19', 0.012], mirror: 0.5, big: true,
    gaps: [[0.995, 0, 1, 0]] },
    rys: [['linia', 0.12, -0.96, 0.12, 0.96, 'rgba(0,0,0,0.18)', 0.02], ['linia', 0.3, -0.96, 0.3, 0.96, 'rgba(0,0,0,0.18)', 0.02],
      ['linia', 0.48, -0.96, 0.48, 0.96, 'rgba(0,0,0,0.18)', 0.02], ['linia', 0.66, -0.96, 0.66, 0.96, 'rgba(0,0,0,0.18)', 0.02],
      ['linia', 0.84, -0.96, 0.84, 0.96, 'rgba(0,0,0,0.18)', 0.02], ['rect', 0.02, 0.98, -0.97, -0.9, '#e8e2d4'], ['rect', 0.02, 0.98, 0.9, 0.97, '#e8e2d4'],
      ['rect', 0.04, 0.12, -0.2, 0.2, '#3a3632']] } });   // (the roof's ribs, two white stripes, the kingpin's plate; the name: layer_2006_naczepa, never upside down)
for (const k of ['ciagnik', 'naczepa']) CARBODY['poj_' + k] = { ...POJDECO[k].body, deco: k };
function layer_2006_naczepa(R) {   // the joint's air hoses (red and yellow) from the cab's back to the trailer's nose; a folded set's skid marks under it
  if (typeof NACZ !== 'object' || !NACZ.on || !MAPCAP.city || !W || !W.veh) return; const { proj, vx0, vx1, vy0, vy1 } = R;
  for (const T of W.veh) { if (!T.t.ciagnik || T.naczU == null || T.st.x < vx0 - 3 || T.st.x > vx1 + 3 || T.st.y < vy0 - 3 || T.st.y > vy1 + 3) continue;
    const N = typeof naczOf === 'function' ? naczOf(W, T) : null; if (!N) continue; const h = T.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [f[1], -f[0]];
    const hb = N.st.heading * D2R, fn = [Math.sin(hb), Math.cos(hb)], rn = [fn[1], -fn[0]], z = 0.18, cab = 0.06, nose = N.t.L / 2 - 0.02;
    g.lineWidth = Math.max(1, R.sc * 0.018);
    for (const [s, col] of [[-1, '#c8322a'], [1, '#e8c23a']]) { const a = proj(T.st.x + r[0] * s * 0.1 - f[0] * cab, T.st.y + r[1] * s * 0.1 - f[1] * cab, z),
      b = proj(N.st.x + fn[0] * nose + rn[0] * s * 0.12, N.st.y + fn[1] * nose + rn[1] * s * 0.12, z), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + R.sc * 0.03];
      g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.stroke(); } }
  for (const N of W.veh) if (N.t.nacz && N.state !== 'wreck' && R.sc > 24 && N.st.x > vx0 - 3 && N.st.x < vx1 + 3 && N.st.y > vy0 - 3 && N.st.y < vy1 + 3) naczNapis(R, N); }
const naczNapisKat = (dx, dy) => { let a = Math.atan2(dy, dx); if (a > Math.PI / 2) a -= Math.PI; else if (a <= -Math.PI / 2) a += Math.PI; return a; };   // pure: the screen's
// direction of the box (dx, dy px) → the text's angle, never upside down (−90°, 90°]
function naczNapis(R, N) {   // „ZATOKA TRANS” on the roof, along the box, readable
  const h = N.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], z = 0, a = R.proj(N.st.x - f[0] * 0.3, N.st.y - f[1] * 0.3, z), b = R.proj(N.st.x + f[0] * 0.3, N.st.y + f[1] * 0.3, z);
  g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.rotate(naczNapisKat(b[0] - a[0], b[1] - a[1])); g.font = `800 ${Math.max(6, Math.round(0.2 * R.sc))}px Inter, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f4efe2'; g.fillText('ZATOKA TRANS', 0, 0); g.restore(); }
function jak_2386_naczepa() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof NACZ !== 'object' || !NACZ.on || !MAPCAP.city) return null;
  return { t: 'Ciągniki z naczepą', d: 'w ruchu miasta i do wzięcia (E przy kabinie) — ostre hamowanie albo skręt przy prędkości składa naczepę w scyzoryk, '
    + 'w kraksie się urywa; cofnij siodłem pod sworzeń, żeby ją podpiąć (scenki „naczepa-…”)' }; }
