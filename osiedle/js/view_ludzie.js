// @furki rank=1555 view
// furki — M7 „Ludzie” (ludzie.js POSTAWA, ZACH; Z365, Z380; D642, OWN, drawing): everyone on foot drawn as a figure on the puppet's skeleton
// (ragsim.js: the same seven points and two more joints — knees, elbows), SEEN FROM STRAIGHT ABOVE (Z425, D860): the skeleton's points laid on the
// ground by their place ahead and to the side, their height never drawn — the head over the shoulders, the arms and legs swinging ahead and behind
// in the pose's phase (Minecraft's swing: the left leg with the right arm — drawn wide, LUDV.mc, so a stride reads from above), the torso in the
// clothes' colour, the legs dark with the shoes ahead, the head a ball of hair with the face's skin ahead; a shadow at the feet. Its strokes are the
// puppet's (view_ragdoll.js FIGW — the dead, the knocked down, the crawling and the sunbathers drawn with the same widths): one size in every pose
// and at every zoom. The pose of each person: postawaOf (core) — standing, walking, running (a longer stride, bent arms, leaning), your sprint
// (Shift: the longest stride, leaning hard), sitting on a chair or a bench, sitting on a blanket leaning back on the hands, a cyclist standing on
// the pedals swaying left-right over his bike. The phase runs with the person's speed (cadence ∝ speed^0.7, Z169). At every level of the camera's
// zoom (LUDV.lod 6: up to Z LOTU PTAKA) the same figure — far out its small details (the hands, the face) left out under LUDV.fine px a block.
// The soldiers, road crews, SWAT, the busker, a fare hailing, an officer in a tackle and the swimmers are the same figure too, their kit drawn over
// it (Z425: one look in one frame); only the knocked down keep the rag doll (view_ragdoll.js — the same strokes).
// Also here: the parks' blankets (under the people), the bikes on the ground, the legend's line.
const LUDV = { lod: 6, fine: 70, hop: 2.9, sc0: 0, f: { x0: 0, y0: 0, sh: 0, ch: 1, S: 1 }, no: Object.freeze({}),
  mc: { chod: [2.4, 2.4], bieg: [1.7, 1.7], sprint: [1.5, 1.5], siedzi: [1.8, 1] }, shoe: 0.032, splay: 0.016, me: 0.17, swim: 0.35,
  umb: [], leg: '#2e2a26', skin: '#e2b48c', ph: new WeakMap(), pts: new Float64Array(33), sx: new Float64Array(11), sy: new Float64Array(11),
  gf: new Float64Array(11), gl: new Float64Array(11),
  bikes: ['#c0392b', '#2b6cb0', '#2f855a', '#d69e2e', '#6b46c1', '#1a202c'], koce: [['#c53030', '#f7fafc'], ['#2b6cb0', '#ebf8ff'], ['#d69e2e', '#744210'],
    ['#2f855a', '#f0fff4'], ['#b83280', '#fff5f7'], ['#4a5568', '#e2e8f0']], late: [],
  // Z434 (D863–D866): the weapon in the hands — [from, to ahead of the chest, to the right, width] (b), dark with a light rim; the fists' guard and
  // the punch; the stance of one standing; your ring's dark edge and its pointer; your own light at night (render.js glow: r b, a, its colour)
  gun: { col: '#0e1114', lit: '#f2ede2', rim: 3, px: 2.5, pistol: [0.075, 0.275, 0.032, 0.03], mg: [-0.03, 0.255, 0.012, 0.028], rocket: [-0.13, 0.23, 0.052, 0.05],
    flame: [0.0, 0.225, 0.04, 0.034], saw: [0.07, 0.29, 0.02, 0.05], ray: [0.06, 0.205, 0.03, 0.032], tesla: [0.085, 0.14, 0, 0.042] },
  guard: [[0.1, -0.03], [0.1, 0.03]], punch: [[0.07, -0.026], [0.125, 0.014]], bar: [[0.1, -0.055], [0.1, 0.055]], swing: [0.012, 0.026], nose: 0.32,
  // Z493 (v281d, D2462): a pose for each weapon — the fists a boxer's guard (the fists together before the chin, the elbows out: a diamond from above, not
  // two bars like a gun's), the pistol and the ray in one hand (the other arm swings), the launcher's tube on the right shoulder, the flamethrower at the
  // hip with its two tanks on the back, the chainsaw low in both hands with its motor, the Tesla bomb a ball in the hand; the elbows bent out (two bones)
  poza: { pistol: { jedna: true }, ray: { jedna: true }, rocket: { bark: [[0.035, 0.052], [0.1, 0.038]] }, flame: { butle: [[-0.085, -0.046], [-0.085, 0.046]], r: 0.032,
    col: '#7c8a4a' }, saw: { silnik: [0.07, 0.02, 0.05, 0.04], col: '#e0761a' }, tesla: { kula: [0.11, 0.05], r: 0.034, col: '#7fd8ff' } },
  stance: [[3, 0.05, -0.038], [4, 0.1, -0.05], [5, -0.046, 0.04], [6, -0.094, 0.05]], hang: [[0.003, 0.058], [0.01, 0.066]],
  edge: 'rgba(10,8,6,0.92)', ptr: [0.075, 0.05], ptrGun: 0.04, ptrS: 110, glow: { r: 0.62, a: 0.9, col: [255, 236, 205], o: 0.55 },
  // Z434 fix (D867, D868): the face's dark edge (b), a player's cap — his colour × capK, dark at the back as everyone's hair; the shoes' colour; the fists
  fe: 0.008, capK: 0.42, shade: new Map(), shoeC: '#8c735a', fist: 0.026, box: { f: -0.075, s: 0.12, col: '#f29a1d' } };
// Z425 (Michał 26.12 13:42, D860): v259 laid the body back in the view (Z365's „perspektywa”), v267 stood it up on the screen as a sprite seen from
// the front (Z397, D780: 1.2 × the body, 64 px tall) — both a camera the game has nowhere else, and each pose a different size (the standing sprite
// 1.4 × the puppet's head and strokes, the sitter half its height, the blanket's sitter turned side on, the far zoom a blob). Now one view, the
// game's own: from above, at the ground's scale, the puppet's strokes.
// LUDV.mc (the skeptics of 26.12: from straight above a man's legs hang under him — a walker read as a head on two shoulders, a blob again, a
// quarter of the puppet's length): each knee, foot, elbow and hand is drawn mc times as far ahead of or behind its hip / shoulder as the skeleton
// has it, never further than its limb is long (the swing drawn as Minecraft's, ±60–70°: [legs, arms] per pose — a walker's stride 0.3 b, the
// puppet's 0.4); the shoes LUDV.shoe ahead of the feet, the hands LUDV.splay out from the hips; never on a bike or a motorbike (the pedals, the pegs).
function ludLod() {   // the figure at this zoom: LUDZIE on and the camera within LUDV.lod levels of the ladder (all seven)
  return typeof LUDZ === 'object' && LUDZ.on && (typeof zoomLevel !== 'function' || zoomLevel() <= LUDV.lod); }
function ludPhase(key, id, v, c, alpha, k) {   // the pose's phase for this person at step c (+ alpha): it runs on with his speed
  const P = POSTAWA[id], w = !P.v0 ? 2 * Math.PI / P.okres : v < 0.004 ? 0 : 2 * Math.PI / P.okres * Math.pow(v / P.v0, 0.7);
  let s = LUDV.ph.get(key); if (!s) LUDV.ph.set(key, (s = { ph: 1.1 + (k || 0) * 2.39, c }));
  if (c !== s.c) { s.ph += w * Math.min(4, Math.max(0, c - s.c)); s.c = c; } return s.ph + w * (alpha || 0); }
function ludGround(Q, id, still, arms, scoot) {   // → LUDV.gf, LUDV.gl: each of the 11 points' place on the ground (ahead f, right l, b) — the skeleton's, its swing
  // drawn wide (LUDV.mc) and its hands out (LUDV.splay); still: as the skeleton has it (a rider); arms: ahead (ludArms — a gun, 'guard', 'punch',
  // 'bar' — a scooter's handlebar); scoot: on a scooter's deck (the feet together, no stance)
  const F = LUDV.gf, Lr = LUDV.gl, m = still ? null : LUDV.mc[id], cf = Q[3], cl = (v, r) => Math.max(-r, Math.min(r, v));
  for (let i = 0; i < 11; i++) { F[i] = Q[i * 3]; Lr[i] = Q[i * 3 + 1]; }
  if (m) { const L = LEN, leg = [L.thigh, L.thigh + L.shin], arm = [L.upper, L.upper + L.fore];
    for (const [k, j] of [[3, 0], [4, 1], [5, 0], [6, 1]]) F[k] = cl(F[k] * m[0], leg[j]);
    for (const [k, j] of [[7, 0], [8, 1], [9, 0], [10, 1]]) F[k] = cf + cl((F[k] - cf) * m[1] + (id === 'siedzi' ? 0 : LUDV.swing[j]), arm[j]); }   // (Z434: the swing a
  // little ahead — the hands reach further forward than back, the front told by the arms too)
  if (!still) for (const [k, s] of [[7, 0.5], [8, 1], [9, 0.5], [10, 1]]) Lr[k] += Math.sign(Lr[k]) * LUDV.splay * s;
  if (id === 'stoi' && !still && !scoot) { for (const [k, f, l] of LUDV.stance) { F[k] = f; Lr[k] = l; }   // Z434 (D865): standing at ease — the feet apart, one a little ahead
    for (const [s, e] of [[-1, 7], [1, 9]]) for (const [j, [f, l]] of LUDV.hang.entries()) { F[e + j] = cf + f; Lr[e + j] = s * l; } }   // (the arms hang a little out)
  if (arms) ludArms(F, Lr, cf, arms, still || id === 'stoi' ? null : LUDV.phNow);
  if (LUDV.blow && typeof bitPose === 'function') bitPose(F, Lr, Q, LUDV.blow); }   // Z518 (view_bitka.js): a blow, a kick, a reel laid on the points
function ludArms(F, Lr, cf, arms, ph) {   // Z434 (D863): both arms ahead — on the gun (its grip: the back hand by the trigger, the front one under the barrel), the fists'
  // guard, a punch; each hand within its arm's reach of its shoulder (ludzie.js LEN), the elbow bent out (Z493, D2462: two bones — the guard's elbows wide)
  const G = LUDV.gun[arms], Z = LUDV.poza[arms] || LUDV.no, reach = LEN.upper + LEN.fore - 0.004, sh = LEN.shoulder;
  let H = !G ? LUDV[arms] || LUDV.guard : Z.jedna ? [null, [G[0] + 0.02, G[2]]] : Z.bark ? Z.bark : Z.kula ? [null, Z.kula]
    : [[Math.min(0.105, G[0] + 0.62 * (G[1] - G[0])), G[2] - 0.014], [Math.max(0.035, G[0] + 0.3 * (G[1] - G[0])), G[2] + 0.014]];
  if (arms === 'guard' && ph != null) { const b = 0.006 * Math.sin(ph); H = [[H[0][0] + Math.max(0, b), H[0][1]], [H[1][0] + Math.max(0, -b), H[1][1]]]; }   // (walking: the fists bob in turn)
  for (const [s, i, h] of [[-1, 8, H[0]], [1, 10, H[1]]]) { if (!h) continue;   // (one hand on a pistol: the other arm swings as he walks)
    let df = h[0], dl = h[1] - s * sh; const d = Math.hypot(df, dl); if (d > reach) { df *= reach / d; dl *= reach / d; }
    const dd = Math.min(Math.hypot(df, dl), reach), k = Math.sqrt(Math.max(0, LEN.upper * LEN.upper - dd * dd / 4)) / (dd || 1);   // (the elbow off the line shoulder–hand)
    F[i] = cf + df; Lr[i] = s * sh + dl; F[i - 1] = cf + df * 0.5 - s * dl * k * 0.6; Lr[i - 1] = s * sh + dl * 0.5 + s * Math.abs(df) * k * 0.6 + s * 0.012; } }
function ludKitZ(g, k, cf, S, late) {   // Z493 (D2462): a weapon's own kit in the pose — the flamethrower's tanks on the back (under the body: late false), the chainsaw's motor
  // and the Tesla bomb in the hand (over it: late true)
  const Z = LUDV.poza[k]; if (!Z) return; g.lineWidth = Math.max(1, LUDV.fe * S * 2); g.strokeStyle = LUDV.edge;
  if (!late && Z.butle) { g.fillStyle = Z.col; g.beginPath(); for (const [f, l] of Z.butle) { const x = ludPx(cf + f, l), y = ludPy(cf + f, l), r = Math.max(2, Z.r * S); g.moveTo(x + r, y);
    g.arc(x, y, r, 0, Math.PI * 2); } g.fill(); g.stroke(); }
  if (late && Z.silnik) { const [f, l, a, b] = Z.silnik; g.fillStyle = Z.col; g.beginPath(); g.moveTo(ludPx(cf + f - a / 2, l - b / 2), ludPy(cf + f - a / 2, l - b / 2));
    for (const [u, v] of [[a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]) g.lineTo(ludPx(cf + f + u, l + v), ludPy(cf + f + u, l + v)); g.closePath(); g.fill(); g.stroke(); }
  if (late && Z.kula) { const x = ludPx(cf + Z.kula[0], Z.kula[1]), y = ludPy(cf + Z.kula[0], Z.kula[1]), r = Math.max(2.5, Z.r * S); g.fillStyle = Z.col; g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2); g.fill(); } }
function ludGun(g, k, cf, S) {   // Z434 (D863): the weapon in the hands, a dark line along the aim with a light rim (seen on any ground; a leg has none), ≥ LUDV.gun.px
  const G = LUDV.gun[k] || LUDV.gun.pistol, w = Math.max(LUDV.gun.px, G[3] * S), ax = ludPx(cf + G[0], G[2]), ay = ludPy(cf + G[0], G[2]);
  const bx = ludPx(cf + G[1], G[2]), by = ludPy(cf + G[1], G[2]); g.lineCap = 'butt';
  for (const [c, lw] of [[LUDV.gun.lit, w + LUDV.gun.rim], [LUDV.gun.col, w]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  g.lineCap = 'round'; }
function ludRing(g, S, col, ptr) {   // Z434 (D864): your ring at your feet — a dark edge under your colour (seen on sand and on asphalt), its pointer ahead (where you
  // face; ptr false — your weapon sticks out of the ring there instead, D868)
  const F = LUDV.f, r = LUDV.me * S, lw = Math.max(2, 0.02 * S), e = Math.max(2, 0.014 * S), [pf, pl] = LUDV.ptr, R0 = LUDV.me;
  const tri = () => { g.beginPath(); g.moveTo(ludPx(R0 + pf, 0), ludPy(R0 + pf, 0)); g.lineTo(ludPx(R0 - 0.01, -pl), ludPy(R0 - 0.01, -pl));
    g.lineTo(ludPx(R0 - 0.01, pl), ludPy(R0 - 0.01, pl)); g.closePath(); };
  g.lineJoin = 'round'; g.strokeStyle = LUDV.edge; g.lineWidth = lw + 2 * e; g.beginPath(); g.arc(F.x0, F.y0, r, 0, Math.PI * 2); g.stroke();
  if (ptr) { tri(); g.lineWidth = 2 * e; g.stroke(); }
  g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(F.x0, F.y0, r, 0, Math.PI * 2); g.stroke(); if (ptr) { g.fillStyle = col; tri(); g.fill(); } }
function ludShade(c) {   // a player's cap (Z434 fix, D867): his colour darkened (LUDV.capK) — dark at the back of the head as everyone's hair, still his
  let s = LUDV.shade.get(c); if (s) return s; const m = /^#([0-9a-f]{6})$/i.exec(c || ''), k = LUDV.capK;
  s = m ? '#' + [0, 2, 4].map((i) => Math.round(parseInt(m[1].slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('') : MAT.inkDark;
  LUDV.shade.set(c, s); return s; }
function ludFig(g, X, Y, sc, x, y, h, id, ph, col, o = LUDV.no) {   // the figure of pose id at (x, y), facing h (radians: ahead (sin h, cos h)); o.z — lifted (a hop), o.bike —
  // its colour, o.rider — on a motorbike's pegs, o.swim — in the water (the legs under it), o.me — you (a ring round your feet), o.hair; Z434: o.arms —
  // the arms ahead (a gun's key: held along the aim, LUDV.gun; 'guard', 'punch', 'bar'), o.cap — a player's cap, his colour darkened (ludShade),
  // o.scoot — on a scooter's deck; Z507 (D2560): o.kit — an outfit's row (view_stroje.js: the vest and its sleeves, the straps, the helmet or hat, a rake)
  // Z425 (D860): seen from above — a point's place ahead (f) and to the right (l) on the ground, at the frame's scale (LUDV.sc0 — not
  // the level's scale: the same size on a bridge or a roof); its height only orders the strokes (the legs under the arms, the arms under the torso, the head
  // on top). Lifted (a hop) a little bigger, as the old blob did.
  LUDV.tw = 0; LUDV.blow = o.blow || null;   // Z518: o.blow — { k: 'jab' | 'kick' | 'reel', u } (view_bitka.js), LUDV.tw its shoulders' turn (b)
  const Q = postawaPunkty(id, ph, LUDV.pts), sh = Math.sin(h), ch = Math.cos(h), S = (LUDV.sc0 || sc) * (1 + Math.max(0, o.z || 0) * LUDV.hop), SX = LUDV.sx, SY = LUDV.sy;
  const F = LUDV.f; F.x0 = X(x); F.y0 = Y(y); F.sh = sh; F.ch = ch; F.S = S; const x0 = F.x0, y0 = F.y0, fine = S >= LUDV.fine, Wd = FIGW;   // (the frame for ludPx,
  // ludPy: no closures made per figure — 300 people a frame)
  LUDV.phNow = ph; ludGround(Q, id, !!(o.bike || o.rider), o.arms, o.scoot); const GF = LUDV.gf, GL = LUDV.gl, gun = o.arms && LUDV.gun[o.arms] ? o.arms : null;
  for (let i = 0; i < 11; i++) { SX[i] = ludPx(GF[i], GL[i]); SY[i] = ludPy(GF[i], GL[i]); }
  if (o.me) ludRing(g, S, col, !gun || S < LUDV.ptrS || LUDV.gun[gun][1] < LUDV.me + LUDV.ptrGun);   // (far zooms: the ring's edge eats the weapon tip — the pointer stays, recheck Z434)
  if (!o.swim) { g.fillStyle = 'rgba(12,9,6,0.24)'; g.beginPath(); g.arc(x0 + 0.02 * S, y0 + 0.025 * S, 0.1 * S, 0, Math.PI * 2); g.fill(); }   // the shadow under him (as the cars')
  if (o.bike) ludBike(g, S, o.bike);
  if (gun && fine) ludKitZ(g, gun, Q[3], S, false);   // Z493 (D2462): the flamethrower's tanks on his back
  g.lineCap = 'round'; g.lineJoin = 'round'; const lw = Math.max(1, Wd.limb * S), shoe = o.bike || o.rider ? 0 : LUDV.shoe;
  g.strokeStyle = Wd.leg; g.lineWidth = lw; if (o.swim) g.globalAlpha = LUDV.swim; g.beginPath();   // (the legs: hip, knee, foot, the shoe's toe ahead)
  for (const s of [-1, 1]) { const kn = s < 0 ? 3 : 5; g.moveTo(ludPx(0, s * Wd.hip), ludPy(0, s * Wd.hip)); g.lineTo(SX[kn], SY[kn]); g.lineTo(SX[kn + 1], SY[kn + 1]); }
  g.stroke(); if (shoe) { g.strokeStyle = LUDV.shoeC; g.beginPath(); for (const kn of [4, 6]) { g.moveTo(SX[kn], SY[kn]);   // Z434 fix (D868): the shoes lighter —
      g.lineTo(ludPx(GF[kn] + shoe, GL[kn]), ludPy(GF[kn] + shoe, GL[kn])); } g.stroke(); }   // a leg ends in a foot, not like a gun
  const K = o.kit || null; g.globalAlpha = 1; g.strokeStyle = K ? K.arms : col; g.beginPath();
  const tw = LUDV.tw || 0;   // (Z518: the shoulders turned — the right one ahead by tw, the left behind)
  for (const s of [-1, 1]) { const e = s < 0 ? 7 : 9; g.moveTo(ludPx(Q[3] + s * tw, s * Wd.sh), ludPy(Q[3] + s * tw, s * Wd.sh)); g.lineTo(SX[e], SY[e]); g.lineTo(SX[e + 1], SY[e + 1]); } g.stroke();
  const hands = () => { if (!fine) return; g.fillStyle = LUDV.skin; const hr = (o.arms === 'guard' || o.arms === 'punch' ? LUDV.fist : 0.02) * S; g.beginPath();
    g.arc(SX[8], SY[8], hr, 0, Math.PI * 2); g.moveTo(SX[10] + hr, SY[10]); g.arc(SX[10], SY[10], hr, 0, Math.PI * 2); g.fill(); };   // (both hands one fill)
  if (!gun) hands();
  if (K) g.strokeStyle = K.torso; g.lineWidth = Math.max(2, Wd.torso * S); g.beginPath(); g.moveTo(SX[0], SY[0]); g.lineTo(SX[1], SY[1]);   // the torso, pelvis to chest, and the shoulders across
  g.moveTo(ludPx(Q[3] - tw, -Wd.sh), ludPy(Q[3] - tw, -Wd.sh)); g.lineTo(ludPx(Q[3] + tw, Wd.sh), ludPy(Q[3] + tw, Wd.sh)); g.stroke();
  const sf = (f, l) => Q[3] + f + tw * l / Wd.sh;   // (D2782: the vest's straps follow the turned shoulders)
  if (K && fine && (K.pasy || K.kolnierz)) strojPasy(g, K, (f, l) => ludPx(sf(f, l), l), (f, l) => ludPy(sf(f, l), l), Wd.sh);   // (Z507: the vest's straps over the shoulders)
  if (K && K.narzedzie && !gun) strojNarz(g, K, SX[10], SY[10], sh, -ch, S);   // (a rake in his right hand, ahead)
  if (gun) { if (!(LUDV.poza[gun] && LUDV.poza[gun].kula)) ludGun(g, gun, Q[3], S); hands(); ludKitZ(g, gun, Q[3], S, true); }   // Z434: the gun over the chest (a rifle's
  // butt at the shoulder), the hands on it; Z493: the chainsaw's motor, the Tesla bomb in the hand
  const r = Math.max(1.5, Wd.head * S), hx = SX[2], hy = SY[2], nr = Math.max(1, LUDV.nose * r); g.beginPath(); g.arc(hx, hy, r, 0, Math.PI * 2);
  g.moveTo(hx + sh * r + nr, hy - ch * r); g.arc(hx + sh * r, hy - ch * r, nr, 0, Math.PI * 2);   // (Z434: the face's nose past the head's edge, ahead)
  g.strokeStyle = LUDV.edge; g.lineWidth = 2 * Math.max(1, LUDV.fe * S); g.stroke(); g.fillStyle = LUDV.skin; g.fill();   // (D867: edged — seen on a body of its colour)
  const b = fine ? 0.4 * r : 0.15 * r; if (!(K && strojGlowa(g, K, hx, hy, r, hx - sh * b, hy + ch * b, fine))) { g.fillStyle = o.cap ? ludShade(o.cap) : o.hair || MAT.inkDark; g.beginPath();
  g.arc(hx - sh * b, hy + ch * b, r * (fine ? 0.8 : 0.9), 0, Math.PI * 2); g.fill(); }   // the hair (a player: his cap) — the top and back of the head, the face ahead (Z507: or his hat)
  if (o.blow && typeof bitTrail === 'function') bitTrail(g, o.blow, S);   // Z518: the streaks behind a fist or a shoe in flight
  g.lineCap = 'butt'; g.lineJoin = 'miter'; LUDV.blow = null; LUDV.tw = 0; }
function ludBike(g, S, col) {   // a bike under its rider, from above (Z425): two wheels edge on — dark strokes along it, the frame between, the handlebar across
  const P = (f, l) => [ludPx(f, l), ludPy(f, l)], rw = 0.055;
  g.lineCap = 'round'; g.strokeStyle = '#1b1714'; g.lineWidth = Math.max(1.5, 0.026 * S); g.beginPath();
  for (const c of [-0.105, 0.105]) { g.moveTo(...P(c - rw, 0)); g.lineTo(...P(c + rw, 0)); } g.stroke();
  g.strokeStyle = col; g.lineWidth = Math.max(1, 0.018 * S); g.beginPath(); g.moveTo(...P(-0.105, 0)); g.lineTo(...P(0.085, 0)); g.stroke();
  g.strokeStyle = '#1b1714'; g.lineWidth = Math.max(1, 0.016 * S); g.beginPath(); g.moveTo(...P(0.085, -0.05)); g.lineTo(...P(0.085, 0.05)); g.stroke(); }
const ludPx = (f, l) => { const F = LUDV.f; return F.x0 + (F.sh * f + F.ch * l) * F.S; };   // a body point's place across the screen (ludFig's frame: ahead f, right l)
const ludPy = (f, l) => { const F = LUDV.f; return F.y0 + (F.sh * l - F.ch * f) * F.S; };   // … and down it (Z425: the ground's own direction — north up)
function ludKitPose(p) {   // the pose of one in kit (Z425: drawn as the figure too): a tackle's dive or kneel, else by his speed
  const t = typeof tkOf === 'function' ? tkOf(p) : null; if (t) return t === 'lunge' ? 'sprint' : 'stoi';
  if (p.mode === 'swim') return 'chod'; return null; }
function ludKit(g, p, k, X, Y, sc, px, py, h, held) {   // over the figure, in his turned frame (ahead −y): the kit the old blob carried (view_actors.js drawPed);
  // held — the figure holds his rifle (Z434): not drawn again
  const tk = typeof tkOf === 'function' ? tkOf(p) : null; g.save(); g.translate(X(px), Y(py)); g.rotate(p.h * D2R);
  if (tk) { const pose = tk === 'lunge' ? -0.13 : -0.07; g.strokeStyle = MAT.ped[pedLook(p)] || '#888'; g.lineWidth = Math.max(1, FIGW.limb * sc); g.lineCap = 'round'; g.beginPath();
    for (const s of [-1, 1]) { g.moveTo(s * FIGW.sh * sc, -0.02 * sc); g.lineTo(s * 0.035 * sc, (pose - 0.09) * sc); } g.stroke(); g.lineCap = 'butt'; }   // (arms reaching ahead)
  if ((p.mil || /^mil/.test(p.col || '')) && typeof drawSoldierKit === 'function') drawSoldierKit(g, sc, p, held);   // Z193: a helmet and a rifle (view_base.js)
  if (p.mode === 'crewman' && typeof drawCrewKit === 'function' && !(typeof strojPed === 'function' && strojPed(p))) drawCrewKit(g, sc, p, 0);   // Z192: a vest, a paramedic's band
  // (view_crews.js; Z507: one in an outfit of view_stroje.js wears it in the figure — no blob kit over it)
  if (p.mode === 'crewman' && p.col === 'fare' && typeof drawHailArm === 'function') drawHailArm(g, sc, p, k);   // Z238: a fare hails (view_jobs.js)
  if (p.swat) { g.fillStyle = '#14171b'; if (!held) g.fillRect(0.035 * sc, -0.2 * sc, 0.026 * sc, 0.17 * sc); g.strokeStyle = '#4c5560'; g.lineWidth = Math.max(1, 0.018 * sc);
    g.beginPath(); g.arc(0, -0.01 * sc, 0.05 * sc, 0, Math.PI * 2); g.stroke(); }   // Z123: a trooper — the rifle ahead, the helmet's rim
  if (p.mode === 'busk') { g.fillStyle = '#d08a3c'; g.beginPath(); g.ellipse(0.04 * sc, 0.06 * sc, 0.075 * sc, 0.05 * sc, 0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a2614';
    g.beginPath(); g.arc(0.04 * sc, 0.06 * sc, 0.018 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a2614'; g.lineWidth = Math.max(1.5, 0.02 * sc); g.beginPath();
    g.moveTo(0.06 * sc, 0.07 * sc); g.lineTo(-0.15 * sc, -0.03 * sc); g.stroke(); }   // K16: a guitar
  g.restore(); }
const ludKitted = (p) => p.mode === 'crewman' || p.mode === 'busk' || p.mode === 'mil' || !!p.mil || !!p.swat || !!(p.col && /^mil/.test(p.col))
  || !!(typeof tkOf === 'function' && tkOf(p));
function ludPedFig(p, k, X, Y, sc, px, py) {   // view_actors.js drawPed: true — drawn here (the figure in its pose); false — the old drawing
  if (!ludLod()) return false; if (typeof bitReel === 'function' && bitReel(p, X, Y, sc, px, py)) return true;   // Z518: the blow's reel first
  const v = Math.min(0.25, Math.hypot(p.vx || 0, p.vy || 0)), kit = ludKitted(p), id = ludKitPose(p) || postawaOf(W, p, v); if (!id) return false;
  if (typeof ragAge === 'function') ragAge(W, p, false);
  const h = (p.h || 0) * D2R, ph = ludPhase(p, id, v, W.cycle, R0alpha(), k), bike = id === 'pedaly' ? LUDV.bikes[(p.bikeC ?? (p.nid || k)) % LUDV.bikes.length] : null;
  if (p.mode === 'sit' && typeof beachPose === 'function') { g.save(); g.translate(X(px), Y(py)); g.rotate(h); const lay = beachPose(g, sc, p); g.restore();   // (Z188: an
    if (lay) return true; }   // angler's rod on the pier, rings round one wading, a sunbather on his towel — view_coast.js; off the coast it draws nothing)
  if (id === 'siedzi' && !kit) { LUDV.late.push([p, h, ph, X, Y, sc, px, py]); return true; }   // (after the chairs and benches — view_actors.js draws them after the people)
  if (p.scoot) { g.save(); g.translate(X(px), Y(py)); g.rotate(h); g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.restore(); }   // K14's deck
  const T = ludAimAt(p), gun = !p.scoot && !bike && p.mode !== 'swim' ? ludPedGun(p, T) : null;   // (T: an officer's target, looked for once a frame)
  const hh = gun && T ? Math.atan2(T[0] - px, T[1] - py) : h;   // Z434: an officer's pistol at you — the body turned to the aim
  const sk = typeof strojPed === 'function' ? strojPed(p) : null;   // Z507 (D2560): his outfit (view_stroje.js) — the vest, the hat
  const o = gun ? { bike, arms: gun, kit: sk } : p.scoot ? { scoot: true, arms: 'bar', kit: sk } : { bike, swim: p.mode === 'swim', kit: sk };   // (on a scooter: the feet on its deck,
  if (typeof bitPed === 'function') bitPed(p, o);   // Z518 (view_bitka.js): one who hits back — the guard, his wind-up and blow
  ludFig(g, X, Y, sc, px, py, hh, p.scoot ? 'stoi' : id, ph, MAT.ped[pedLook(p)] || '#888', o);   // the hands on its bar)
  if (p.scoot && typeof ZAMET === 'object' && ZAMET.on) ludBox(g, LUDV.sc0 || sc);   // Z499 (v281d, D2465): a courier — his delivery box on his back
  if (kit) ludKit(g, p, k, X, Y, sc, px, py, h, !!gun); return true; }
function ludBox(g, S) {   // Z499 (v281d, D2465): a courier's box on his back, from above (ludFig's frame: just drawn) — an orange square with a dark edge and a white stripe
  const B = LUDV.box, P = (f, l) => [ludPx(f, l), ludPy(f, l)], h = B.s / 2; g.fillStyle = B.col; g.strokeStyle = LUDV.edge; g.lineWidth = Math.max(1, LUDV.fe * S * 2);
  g.beginPath(); g.moveTo(...P(B.f - h, -h)); g.lineTo(...P(B.f + h, -h)); g.lineTo(...P(B.f + h, h)); g.lineTo(...P(B.f - h, h)); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#fff6e0'; g.lineWidth = Math.max(1, 0.012 * S); g.beginPath(); g.moveTo(...P(B.f, -h)); g.lineTo(...P(B.f, h)); g.stroke(); }
function ludPedGun(p, T) {   // Z434 (D863): what an armed man holds — a trooper's and a soldier's rifle (not a recruit's, a corporal's, the drill's: on the shoulder,
  // view_base2.js), an officer's pistol out while he could fire at a wanted player (T: ludAimAt, as police.js copShoot) → LUDV.gun's key or null
  if (p.swat) return 'mg';
  if (p.mil || /^mil/.test(p.col || '')) { const r = p.mil ? p.mil.role : typeof colRole === 'function' ? colRole(p.col) : 'any';
    return r === 'drill' || r === 'rec' || r === 'corp' ? null : 'mg'; }
  return p.mode === 'cop' && !(typeof tkOf === 'function' && tkOf(p)) && T ? 'pistol' : null; }
function ludAimAt(p) {   // an officer's target: the nearest wanted player on foot he could fire at (police.js copShoot: his level, within COPGUN's range
  // and past its minimum, a clear line, the same level — Z434 fix: never through a wall; the full police) → [x, y] or null
  if (p.mode !== 'cop' || typeof COPGUN !== 'object' || !W || !W.players || (typeof polOf === 'function' && !polOf(W).gun)) return null;
  let best = null, bd = COPGUN.range;
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || P.cuff || (P.wanted || 0) < COPGUN.level) continue; const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d > bd || d < COPGUN.min || (typeof sameZ === 'function' && !sameZ(pedZ(p), footZ(f)))) continue;
    if (typeof clearLine === 'function' && !clearLine(p.x, p.y, f.x, f.y)) continue; bd = d; best = f; }
  return best ? [best.x, best.y] : null; }
function ludHeld(Q) {   // Z434: a player's weapon in his hands — his own (Q.weapon), or as the host tells a guest (bronnet.js bh: Q.held); a gadget is not held
  const k = Q.held !== undefined ? Q.held : Q.weapon; if (!k || typeof WEAPON !== 'object' || !WEAPON[k] || WEAPON[k].kind === 'gadget') return null;
  return LUDV.gun[k] ? k : 'pistol'; }
function ludUmbLater(R, x, y, v) {   // view_fill.js ctable: a market umbrella over a sitter waits till he is drawn (layer_2002) — true: kept for later
  for (const [p] of LUDV.late) if (Math.abs(p.x - x) < 0.6 && Math.abs(p.y - y) < 0.6) { LUDV.umb.push([R, x, y, v]); return true; }
  return false; }
const R0alpha = () => (typeof LUDV.alpha === 'number' ? LUDV.alpha : 0);
function ludWalkerFig(Q, X, Y, sc, ax, ay, ph, col, key) {   // view_actors.js drawWalker: you (and the other players) from above — standing, walking, sprinting, swimming
  const f = Q.foot; if (!ludLod() || !f || Q.dead || f.down > 0 || Q.form) return false;   // (a player in a form of OBJDEF: its own drawing, view_formy.js)
  if (typeof ragAge === 'function') ragAge(W, key, false);
  const id = f.swim ? 'chod' : f.sprinting && f.walking !== false ? 'sprint' : f.walking ? 'chod' : 'stoi', v = id === 'sprint' ? WALK * SPRINT.k : f.walking ? WALK : 0;
  const hop = f.hop ? (f.hop.lift || HOP.lift) * 0.35 * Math.sin(Math.PI * f.hop.t / f.hop.T) : 0, me = typeof VP === 'function' && Q === VP();
  if (f.scoot) { g.save(); g.translate(X(ax), Y(ay)); g.rotate(ph); g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.restore(); }   // Z58's deck
  const gun = f.swim || f.scoot ? null : ludHeld(Q), arms = f.swim ? null : f.scoot ? 'bar' : gun || (Q.punchT > 0 ? 'punch' : id === 'sprint' ? null : 'guard');   // Z434
  // (D863, fix D867): the arms ahead — on his gun, or the fists up walking and standing (a punch: one out), on a scooter's bar; sprinting they swing
  const o = { z: hop, hair: MAT.inkDark, swim: !!f.swim, me, arms, cap: col, scoot: !!f.scoot }, bl = !gun && !f.swim && !f.scoot && typeof bitOf === 'function' ? bitOf(Q) : null;
  if (bl) { o.blow = bl; o.arms = 'guard'; }   // Z518 (view_bitka.js): the jab or the kick on the figure — the other fist in the guard
  ludFig(g, X, Y, sc, ax, ay, ph, f.scoot ? 'stoi' : id, ludPhase(key, id, v, W.cycle, R0alpha(), 0), col, o);
  return true; }
// Z521 (Michał 31.12 16:56: „Ludek po wejściu na dach wygląda po staremu nie jak z czasów ragdolla!”; v286a, D3040–D3044, OWN, view only): one up
// there — a roof, a fire escape, a station's platform and stairs, the slide's stairs and chute — and one down in
// the sewer was still the old blob (an ellipse and a ball; the sewer a disc with a stroke). Now the street's figure: the same skeleton, pose, fists,
// gun, blows and ring (ludWalkerFig, ludPedFig, ludFig), at its place already on the screen (px, py: proj at its level) and at that level's scale
// (D3041: as the roof's things and the fall's puppet are drawn — no jump in size when he steps off the edge). LUDUP.on = 0 (?ludgora=0): the blobs.
const LUDUP = { on: typeof CITYSW === 'function' ? CITYSW('ludgora', true, 'view') : true, n: 0, zjazd: { schody: 'chod', dach: 'chod', jazda: 'siedzi', lot: 'siedzi' } };
function ludAt(px, py, s, fn) {   // a figure at a point already on the screen: fn(X, Y) with X, Y giving (px, py), the frame's scale s for the while → fn's answer
  const sc0 = LUDV.sc0; LUDV.sc0 = s; try { return fn(() => px, () => py); } finally { LUDV.sc0 = sc0; } }
function ludUpFig(Q, px, py, s, h, col) {   // view_hud.js drawUp (through view_zap.js drawZapUp, the body's look up there): a player up there in his pose (h radians: ahead (sin h, cos h)) → true: drawn
  if (!LUDUP.on || typeof W !== 'object' || !W) return false; const k = Q === W.players[0] ? W : Q;
  const ok = ludAt(px, py, s, (X, Y) => ludWalkerFig(Q, X, Y, s, px, py, h, col, k)); if (ok) LUDUP.n++; return ok; }
function ludUpPed(p, k, px, py, s) {   // view_zap.js, view_zjezdzalnia.js: one of the people up there (an officer on a station, a kid on the slide) — his pose
  if (!LUDUP.on || !ludLod()) return false; const id = p.mode === 'zjazd' ? LUDUP.zjazd[p.zj && p.zj.f] || 'chod' : null; LUDUP.n++;
  if (!id) return ludAt(px, py, s, (X, Y) => ludPedFig(p, k, X, Y, s, px, py));
  return ludAt(px, py, s, (X, Y) => { ludFig(g, X, Y, s, px, py, (p.h || 0) * D2R, id, ludPhase(p, id, id === 'siedzi' ? 0 : 0.06, W.cycle, R0alpha(), k),
    MAT.ped[pedLook(p)] || MAT.ped[p.col] || '#888'); return true; }); }
function layer_5650_ludGlow(R) {   // Z434 (D864): at night the players on foot carry a little light (render.js light pass: glow) — you brightest, found on any ground
  if (typeof glow !== 'function' || !R.LX || !W || !W.players) return; const G = LUDV.glow, me = typeof VP === 'function' ? VP() : W.players[0];
  for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || f.sewer || f.ride) continue; const mine = Q === me;
    const x = mine && R.bx != null ? R.bx : f.x, y = mine && R.by != null ? R.by : f.y; if (x < R.vx0 || x > R.vx1 || y < R.vy0 || y > R.vy1) continue;
    glow(R.LX(x), R.LY(y), G.r * R.sc * R.s2, G.col, mine ? G.a : G.o); } }
// ---- the parks' blankets, the bikes on the ground
function drawLudKoce(R) {   // under the people: a picnic blanket, two colours in stripes, a basket on every third
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, K = ludKoceNow(), w = LUDZ.koc.w, d = LUDZ.koc.d;
  for (const b of K) { if (b.x < vx0 - 1 || b.x > vx1 + 1 || b.y < vy0 - 1 || b.y > vy1 + 1) continue; const [c0, c1] = LUDV.koce[b.c % LUDV.koce.length];
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.h * D2R); g.fillStyle = c0; g.fillRect(-w / 2 * sc, -d / 2 * sc, w * sc, d * sc); g.fillStyle = c1;
    for (let k = 0; k < 4; k++) g.fillRect((-w / 2 + (k + 0.25) * w / 4) * sc, -d / 2 * sc, w / 8 * sc, d * sc);
    if (b.c % 3 === 0) { g.fillStyle = '#9c6b3a'; g.fillRect((w / 2 - 0.13) * sc, (-d / 2 - 0.05) * sc, 0.12 * sc, 0.09 * sc); }   // (a basket at its corner)
    g.restore(); } }
function drawLudRowery(R) {   // the bikes on the ground, lying on their side: two wheels flat, the frame between
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R;
  for (const b of W.ludBikes || []) { if (b.x < vx0 - 1 || b.x > vx1 + 1 || b.y < vy0 - 1 || b.y > vy1 + 1) continue;
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.h * D2R); g.strokeStyle = '#1b1714'; g.lineWidth = Math.max(1, 0.016 * sc);
    for (const c of [-0.105, 0.105]) { g.beginPath(); g.arc(0, c * sc, 0.055 * sc, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = LUDV.bikes[(b.c || 0) % LUDV.bikes.length]; g.lineWidth = Math.max(1.5, 0.024 * sc); g.beginPath(); g.moveTo(0, -0.105 * sc); g.lineTo(0.03 * sc, 0);
    g.lineTo(0, 0.105 * sc); g.moveTo(-0.05 * sc, -0.09 * sc); g.lineTo(0.05 * sc, -0.09 * sc); g.stroke(); g.restore(); } }
function jak_2396_ludzie() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof LUDZ !== 'object' || !LUDZ.on || !MAPCAP.city) return null;
  return { t: 'Ludzie', d: 'z góry, jak kukiełki: ruszają rękami i nogami — chód, bieg, Twój sprint (Shift); siedzą przy stolikach, na ławkach i na kocach '
    + '(plaża, parki); rowerzyści na ulicy, chodniku, tłumnie w parkach i lesie (scenki „lud-…”)' }; }
function jak_2407_strach() {   // v281d (Z492, Z493, Z499): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js) — fear and the scooters' mess
  if (!MAPCAP.city) return null; const a = [];
  if (typeof GROZA === 'object' && GROZA.on) a.push('broń w Twojej ręce straszy ludzi — z pistoletem odsuwają się najbliżsi, z karabinem więcej, z wyrzutnią czy miotaczem panika '
    + 'na pół ulicy (pięści nikogo nie płoszą); każda broń ma swoją pozę');
  if (typeof UC === 'object' && UC.on) a.push('spłoszony tłum ucieka zygzakiem, parami i łańcuchami jak klucz ptaków');
  if (typeof ZAMET === 'object' && ZAMET.on) a.push('kurierzy na hulajnogach lawirują między ludźmi, a ci odskakują i krzyczą „AJ!”');
  return a.length ? { t: 'Strach i zamęt', d: a.join('; ') + ' (scenki „bron-pozy”, „ucieczka-klucz”, „kurier-zamet”)' } : null; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)`, found by render.js in rank order
function layer_1480_ludKoce(R) { LUDV.alpha = R.alpha; LUDV.sc0 = R.sc; LUDV.late = []; LUDV.umb = []; if (typeof LUDZ === 'object' && LUDZ.on && MAPCAP.city) drawLudKoce(R); }   // M7: blankets
function layer_2002_ludSiedzacy(R) { const L = LUDV.late, U = LUDV.umb; LUDV.late = []; LUDV.umb = []; for (const [p, h, ph, X, Y, sc, px, py] of L) ludFig(g, X, Y, sc, px, py, h,
  'siedzi', ph, MAT.ped[pedLook(p)] || '#888');   // M7: the sitters over their chairs and benches (drawn by the actors' layer after the people)
  if (typeof fillUmbrella === 'function') for (const [Q, x, y, v] of U) fillUmbrella(Q, x, y, v); }   // then the market umbrellas over them (ludUmbLater)
function layer_1985_ludRowery(R) { if (W.ludBikes && W.ludBikes.length) drawLudRowery(R); }   // M7: the bikes on the ground, under the people
