// @furki rank=1909 view
// furki — Z388 rest drawn (zpojazdy, D1380–D1384; view only: reads W, never writes it). Five recipes of view_pojazdy.js's POJDECO (a body profile
// and painted parts from straight above — the sprite cache, the night's lamps, the brake lights, a wreck's colours, the bent zones, as any M8 row):
//   quad — the lifeguard's: red with a yellow cross on the rear rack, a black seat, the handlebar across; golf — the park keepers' white cart under
//   a green canopy, two golf bags on its back; suka — the police's prisoner van: white, a blue band and POLICJA along the roof, the blue light bar,
//   bars over its back windows (not the armoured SWAT van: that one is dark and plated); dzwig — the yellow crane carrier: the cab, the turret, the
//   counterweight, the outrigger beams; kamper — cream with a brown band, the alcove over the cab, roof lights, a bike on the back.
// What moves is drawn each frame (layer_2011_pojazdy2), flat on the ground (no perspective — Michał 26.12: none on figures and props): the crane's
// boom — slewing slowly with a pallet of bricks on its hook while it stands at its post with its outriggers out, laid along the body when driven;
// the lifeguard's and the keeper's head on their seats while they ride their rounds; the van's back doors open while it takes people in; the camper's
// barbecue — the grill, its glow, its smoke and a folding chair. The whole map's (M) rows of the five places, and a line of JAK GRAĆ.
Object.assign(MAT.car, { quad: '#d23a2a', golf: '#f2f2ec', suka: '#eef1f4', dzwig: '#e8b828', kamper: '#efe8d8' });
Object.assign(POJDECO, {
  quad: { farba: '#d23a2a', body: { len: 0.84, wid: 0.78, ax: [0.16, 0.84], prof: [[0, 0.62], [0.08, 0.9], [0.3, 0.72], [0.7, 0.72], [0.92, 0.9], [1, 0.62]],
    ws: [0.1, 0.14, 0.4, 0.4], side: [], roof: [0.42, 0.78, 0.42, 0.42], head: ['r', 0.005, 0.03, 0.3, 0.62], tail: ['r', 0.975, 0.995, 0.35, 0.7], bump: null, mirror: 0.2 },
    rys: [['rect', 0.38, 0.8, -0.36, 0.36, '#1d1b19'], ['linia', 0.3, -1.25, 0.3, 1.25, '#2a2622', 0.035], ['rect', 0.02, 0.16, -0.7, 0.7, '#4a4540'],
      ['rect', 0.84, 0.99, -0.72, 0.72, '#4a4540'], ['rect', 0.88, 0.95, -0.12, 0.12, '#f2d02a'], ['rect', 0.865, 0.965, -0.04, 0.04, '#f2d02a']] },   // (seat, handlebar,
  // the racks, the lifeguard's yellow cross)
  golf: { farba: '#f2f2ec', body: { len: 1, wid: 0.92, ax: [0.2, 0.8], prof: [[0, 0.8], [0.04, 1], [0.97, 1], [1, 0.9]], ws: [0.06, 0.12, 0.9, 0.86], side: [],
    roof: [0.12, 0.7, 0.96, 0.96], head: ['o', 0.02, 0.6], tail: ['r', 0.98, 0.996, 0.5, 0.8], bump: ['#5d5f66', 0.02], mirror: 0.2 },
    rys: [['rect', 0.1, 0.7, -0.96, 0.96, '#2f7a3a'], ['linia', 0.1, -0.96, 0.1, 0.96, '#1f5a28', 0.02], ['kolo', 0.84, -0.42, 0.07, '#3a3a40'],
      ['kolo', 0.84, 0.42, 0.07, '#b02a2a'], ['linia', 0.84, -0.42, 0.78, -0.55, '#c9cdd2', 0.015], ['linia', 0.84, 0.42, 0.78, 0.55, '#c9cdd2', 0.015]] },   // (the canopy,
  // two golf bags with a club each)
  suka: { farba: '#eef1f4', body: { len: 1, wid: 1, ax: [0.2, 0.82], prof: [[0, 0.92], [0.015, 1], [0.99, 1], [1, 0.96]], ws: [0.03, 0.15, 0.9, 0.84],
    side: [[0.05, 0.17, 0.8, 0.94]], roof: [0.15, 0.99, 0.92, 0.92], head: ['r', 0.004, 0.026, 0.6, 0.86], tail: ['r', 0.985, 0.997, 0.7, 0.9], bump: ['#1d1b19', 0.02],
    mirror: 0.06, big: true, gaps: [[0.9, 0, 1, 0]] },
    rys: [['rect', 0.16, 0.98, -0.94, -0.76, '#1f3f8f'], ['rect', 0.16, 0.98, 0.76, 0.94, '#1f3f8f'], ['rect', 0.17, 0.23, -0.62, 0.62, '#2a62d8'],
      ['rect', 0.17, 0.23, -0.1, 0.1, '#c8d8f8'], ['napis', 0.55, 'POLICJA', '#1f3f8f', 0.13], ['linia', 0.9, -0.5, 0.98, -0.5, '#3a4048', 0.02],
      ['linia', 0.9, -0.2, 0.98, -0.2, '#3a4048', 0.02], ['linia', 0.9, 0.2, 0.98, 0.2, '#3a4048', 0.02], ['linia', 0.9, 0.5, 0.98, 0.5, '#3a4048', 0.02]] },   // (the bars)
  dzwig: { farba: '#e8b828', body: { len: 1, wid: 1, ax: [0.14, 0.34, 0.74, 0.9], prof: [[0, 0.88], [0.02, 1], [0.99, 1], [1, 0.95]], ws: [0.02, 0.07, 0.86, 0.82],
    side: [], roof: [0.07, 0.2, 0.86, 0.86], head: ['r', 0.004, 0.02, 0.6, 0.86], tail: ['r', 0.985, 0.997, 0.6, 0.9], bump: ['#1d1b19', 0.02], mirror: 0.05, big: true,
    gaps: [[0.2, -0.9, 0.2, 0.9]] },
    rys: [['rect', 0.2, 1.0, -0.86, 0.86, '#5a5450'], ['rect', 0.22, 0.27, -1, 1, '#2a2622'], ['rect', 0.88, 0.93, -1, 1, '#2a2622'], ['kolo', 0.6, 0, 0.17, '#c89a18'],
      ['kolo', 0.6, 0, 0.1, '#7a6a2a'], ['rect', 0.8, 0.98, -0.72, 0.72, '#3a3632'], ['linia', 0.3, -0.3, 0.8, -0.3, '#c8322a', 0.02], ['linia', 0.3, 0.3, 0.8, 0.3, '#c8322a', 0.02]] },
  // (the carrier's deck, two outrigger beams, the turret, the counterweight, red warning lines)
  kamper: { farba: '#efe8d8', body: { len: 1, wid: 1, ax: [0.2, 0.74], prof: [[0, 0.86], [0.02, 0.96], [0.1, 1], [0.99, 1], [1, 0.97]], ws: [0.03, 0.1, 0.86, 0.8],
    side: [[0.3, 0.42, 0.94, 1], [0.6, 0.72, 0.94, 1]], roof: [0.1, 0.99, 0.94, 0.94], head: ['r', 0.004, 0.024, 0.58, 0.84], tail: ['r', 0.985, 0.997, 0.6, 0.9],
    bump: ['#5d5f66', 0.02], mirror: 0.07, big: true, gaps: [[0.1, -0.94, 0.1, 0.94]] },
    rys: [['rect', 0.1, 0.99, -0.98, -0.84, '#8a5a2a'], ['rect', 0.1, 0.99, 0.84, 0.98, '#8a5a2a'], ['rect', 0.3, 0.4, -0.3, 0.3, '#b8c0c8'], ['rect', 0.62, 0.7, -0.25, 0.25, '#b8c0c8'],
      ['kolo', 0.85, 0.5, 0.05, '#5d5f66'], ['linia', 0.96, -0.7, 0.96, 0.7, '#2a2622', 0.03], ['kolo', 0.97, -0.45, 0.07, '#2a2622'], ['kolo', 0.97, 0.45, 0.07, '#2a2622']] } });
  // (the brown band, two roof lights, the roof's vent, a bike on the back)
for (const k of ['quad', 'golf', 'suka', 'dzwig', 'kamper']) CARBODY['poj_' + k] = { ...POJDECO[k].body, deco: k };
const POJ2V = { boom: [1.6, 2.7], slew: 60, smoke: 5 };   // (boom: b stowed / at work; slew: ° either side of its middle)
function poj2Pt(V, along, across) { const h = V.st.heading * D2R; return [V.st.x + Math.sin(h) * along + Math.cos(h) * across, V.st.y + Math.cos(h) * along - Math.sin(h) * across]; }
function poj2AtWork(V) { return !!(V.t.dzwig && V.state !== 'wreck' && Math.abs(V.st.v) < 1e-3 && (!V.poj2 || !V.poj2.wolny) && !W.players.some((Q) => Q.car === V)); }
function poj2Boom(R, V) {   // the crane's boom from its turret: slewing over the counterweight's side with a pallet at work, along the body when driven
  const { proj, sc } = R, work = poj2AtWork(V), [tx, ty] = poj2Pt(V, V.t.L * (0.5 - 0.6), 0), uid = (V.uid || 0) % 97;
  const a = (V.st.heading + (work ? 180 + POJ2V.slew * Math.sin(W.cycle * 0.012 + uid) : 0)) * D2R, len = POJ2V.boom[work ? 1 : 0];
  const ex = tx + Math.sin(a) * len, ey = ty + Math.cos(a) * len, A = proj(tx, ty, 0), B = proj(ex, ey, 0); g.lineCap = 'butt';
  g.strokeStyle = '#2a2622'; g.lineWidth = Math.max(3, sc * 0.16); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
  g.strokeStyle = '#e8b828'; g.lineWidth = Math.max(2, sc * 0.11); g.stroke();
  if (work) { for (const s of [-1, 1]) for (const k of [0.27, 0.9]) { const [ox, oy] = poj2Pt(V, V.t.L * (0.5 - k), s * (V.t.W / 2 + 0.28)), P = proj(ox, oy, 0);   // the pads
      g.fillStyle = '#3a3632'; g.fillRect(P[0] - sc * 0.08, P[1] - sc * 0.08, sc * 0.16, sc * 0.16); }
    const s = sc * 0.28, P = proj(ex, ey, 0); g.fillStyle = '#7a5a2a'; g.fillRect(P[0] - s / 2, P[1] - s / 2, s, s);   // the pallet of bricks on the hook
    g.fillStyle = '#b5462e'; for (let i = 0; i < 4; i++) g.fillRect(P[0] - s / 2 + (i % 2) * s / 2 + 1, P[1] - s / 2 + (i >> 1) * s / 2 + 1, s / 2 - 2, s / 2 - 2); } }
function poj2Rider(R, V) {   // the lifeguard's / the keeper's head on the seat (a cap from above)
  const [x, y] = poj2Pt(V, V.t.golf ? V.t.L * 0.05 : -V.t.L * 0.08, V.t.golf ? V.t.W * 0.22 : 0), P = R.proj(x, y, 0), r = Math.max(2, R.sc * 0.085);
  g.fillStyle = V.t.quad ? '#d23a2a' : '#2f7a3a'; g.beginPath(); g.arc(P[0], P[1], r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e0b090'; g.beginPath(); g.arc(P[0], P[1], r * 0.45, 0, Math.PI * 2); g.fill(); }
function poj2Doors(R, V) {   // the van's two back doors swung open
  g.strokeStyle = '#eef1f4'; g.lineWidth = Math.max(2, R.sc * 0.05);
  for (const s of [-1, 1]) { const A = R.proj(...poj2Pt(V, -V.t.L / 2, s * V.t.W * 0.48), 0), B = R.proj(...poj2Pt(V, -V.t.L / 2 - 0.1, s * V.t.W * 0.95), 0);
    g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } }
function poj2Grill(R, p) {   // the camper's barbecue: the grill, its embers, its smoke drifting off, a folding chair
  const o = p.poj2, P = R.proj(o.gx, o.gy, 0), s = R.sc; g.fillStyle = '#1d1b19'; g.fillRect(P[0] - s * 0.16, P[1] - s * 0.1, s * 0.32, s * 0.2);
  g.fillStyle = W.cycle % 6 < 3 ? '#ff7a2a' : '#e8481a'; for (let i = 0; i < 3; i++) g.fillRect(P[0] - s * 0.11 + i * s * 0.08, P[1] - s * 0.03, s * 0.05, s * 0.05);
  for (let i = 0; i < POJ2V.smoke; i++) { const t = ((W.cycle * 0.02 + i / POJ2V.smoke) % 1), r = s * (0.06 + 0.12 * t);
    g.fillStyle = `rgba(220,220,215,${(0.5 * (1 - t)).toFixed(2)})`; g.beginPath(); g.arc(P[0] + t * s * 0.5, P[1] - t * s * 0.6, r, 0, Math.PI * 2); g.fill(); }
  const C = R.proj(o.gx + 0.55, o.gy + 0.2, 0); g.fillStyle = '#2f5d9a'; g.fillRect(C[0] - s * 0.1, C[1] - s * 0.1, s * 0.2, s * 0.2); }
function layer_2011_pojazdy2(R) {   // what moves on the five rows (see the header)
  if (typeof POJ2 !== 'object' || !POJ2.on || !MAPCAP.city || !W || !W.veh) return; const { vx0, vx1, vy0, vy1 } = R, inV = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  for (const V of W.veh) { if (!V.t || !inV(V.st.x, V.st.y, 4)) continue; if (V.t.dzwig) poj2Boom(R, V);
    else if ((V.t.golf || V.t.quad) && V.poj2 && V.poj2.kier) poj2Rider(R, V); else if (V.t.suka && V.poj2Praca != null && W.cycle - V.poj2Praca < 3) poj2Doors(R, V); }
  for (const p of W.peds) if (p.poj2 && p.poj2.k === 'grill' && p.mode === 'poj2' && inV(p.x, p.y, 2)) poj2Grill(R, p); }
if (typeof MAPAKIND === 'object') Object.assign(MAPAKIND, {   // the whole map's rows of the five places (view_mapa_dane.js; their places: pojazdy2.js poj2Mapa)
  poj2_quad: { nazwa: 'quad ratownika', ik: MAPAIK.disc('#d23a2a'), tab: true, co: 'Ratownik objeżdża plażę quadem (na wsi — pole), tam i z powrotem.',
    jak: 'Stań mu na drodze — czeka; E przy quadzie: ratownik wylatuje z siodełka i goni Cię, a Ty masz 4×4 na piasek (scenka „poj2-quad”).' },
  poj2_golf: { nazwa: 'wózek golfowy', ik: MAPAIK.disc('#2f7a3a'), tab: true, co: 'Ogrodnik z Zieleni Miejskiej jeździ wózkiem golfowym po największym parku.',
    jak: 'E przy wózku — ogrodnik ucieka z krzykiem; wózek jest cichy i wolny, ale skręca w miejscu (scenka „poj2-golf”).' },
  poj2_suka: { nazwa: '„suka” — więźniarka', ik: MAPAIK.disc('#1f3f8f', '#eef1f4'), tab: true, co: 'Policyjna więźniarka stoi pod komisariatem; inna jeździ po zatrzymanych.',
    jak: 'Gdy patrol zakuje kogoś na ulicy, przyjeżdża „suka”, zabiera go i wiezie na komisariat. Wsiądź i wciśnij K — wozisz zatrzymanych sam (scenka „poj2-suka”).' },
  poj2_dzwig: { nazwa: 'dźwig samojezdny', ik: MAPAIK.disc('#e8b828', '#2a2622'), tab: true,
    co: 'Dźwig samojezdny w cementowni (na wsi — przy remoncie kościoła): podpory rozłożone, wysięgnik obraca się z paletą cegieł.',
    jak: 'E przy kabinie — operator wyskakuje i goni Cię; dźwig jest ciężki i powolny, ale co mu staniesz na drodze, to przesunie (scenka „poj2-dzwig”).' },
  poj2_kamper: { nazwa: 'kamper', ik: MAPAIK.disc('#efe8d8', '#8a5a2a'), tab: true, co: 'Kamper na plaży (na wsi — nad stawem), obok właściciel przy grillu.',
    jak: 'E przy kamperze — właściciel rzuca kiełbaski i biegnie za Tobą z widelcem (scenka „poj2-kamper”).' } });
function jak_2404_pojazdy2() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof POJ2 !== 'object' || !POJ2.on || !MAPCAP.city) return null;
  return { t: 'Quad, wózek golfowy, „suka”, dźwig, kamper', d: 'każdy na swoim miejscu (mapa M): quad ratownika na plaży, wózek ogrodnika w parku, więźniarka pod komisariatem '
    + '(przyjeżdża po zatrzymanych; w niej K), dźwig w cementowni, kamper z grillem na plaży — E, żeby wsiąść (scenki „poj2-…”)' }; }
