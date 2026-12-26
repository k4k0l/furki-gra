// @furki rank=1555 view
// furki — M7 „Ludzie” (ludzie.js POSTAWA, ZACH; Z365, Z380; D642, OWN, drawing): everyone on foot drawn as an upright figure on the puppet's skeleton
// (ragsim.js: the same seven points and two more joints — knees, elbows) — the body stands up out of the ground, the height drawn up the screen
// (as the puppets: view_ragsim.js), legs and arms swinging in the pose's phase (Minecraft's swing: the left leg with the right arm), the torso
// in the clothes' colour, the legs dark, the head a ball of hair; a shadow at the feet. The pose of each person: postawaOf (core) — standing,
// walking, running (a longer stride, bent arms, leaning), your sprint (Shift: the longest stride, leaning hard), sitting on a chair or a bench,
// sitting on a blanket leaning back on the hands, a cyclist standing on the pedals swaying left-right over his bike. The phase runs with the
// person's speed (cadence ∝ speed^0.7, Z169). LOD: at the camera's first five levels (JAK ORYGINAŁ, TROCHĘ DALEJ, DALEJ — the game's default
// is DALEJ, view_zoomout.js — JESZCZE DALEJ, DALEKO; D640: 300 in view measured) every person in view gets the figure; further out the old
// blob. Who keeps the old drawing at every level: soldiers, road crews, SWAT, the busker, an officer in a tackle (their kit is drawn on the blob), swimmers, the down.
// Also here: the parks' blankets (under the people), the bikes on the ground, the legend's line.
const LUDV = { lod: 4, k: 1.2, sw: 0.35, sc0: 0, f: { x0: 0, y0: 0, sh: 0, ch: 1, S: 1, z0: 0 }, no: Object.freeze({}),
  umb: [], leg: '#2e2a26', skin: '#e2b48c', ph: new WeakMap(), pts: new Float64Array(33), sx: new Float64Array(11), sy: new Float64Array(11),
  bikes: ['#c0392b', '#2b6cb0', '#2f855a', '#d69e2e', '#6b46c1', '#1a202c'], koce: [['#c53030', '#f7fafc'], ['#2b6cb0', '#ebf8ff'], ['#d69e2e', '#744210'],
    ['#2f855a', '#f0fff4'], ['#b83280', '#fff5f7'], ['#4a5568', '#e2e8f0']], kit: new Set(['crewman', 'busk', 'mil']), late: [] };
// LUDV.sw (zpion fix, the review of 26.12): walking straight up or down the screen the legs and arms swing ahead and behind — along the line of sight,
// so drawn from the front they only lifted their feet and the walker read as standing; each knee, foot, elbow and hand is now moved across the screen
// by sw × its place ahead of the hip (legs) or the chest (arms), times cos h (none walking sideways, where the swing shows anyway): the legs scissor
// a few pixels, as if seen a little from the side. Heights untouched (the head stays over the feet); never under a bike (the pedals on its frame).
function ludLod() {   // the figure at this zoom: LUDZIE on and the camera within the first five levels of the ladder (to DALEKO)
  return typeof LUDZ === 'object' && LUDZ.on && (typeof zoomLevel !== 'function' || zoomLevel() <= LUDV.lod); }
function ludPhase(key, id, v, c, alpha, k) {   // the pose's phase for this person at step c (+ alpha): it runs on with his speed
  const P = POSTAWA[id], w = !P.v0 ? 2 * Math.PI / P.okres : v < 0.004 ? 0 : 2 * Math.PI / P.okres * Math.pow(v / P.v0, 0.7);
  let s = LUDV.ph.get(key); if (!s) LUDV.ph.set(key, (s = { ph: 1.1 + (k || 0) * 2.39, c }));
  if (c !== s.c) { s.ph += w * Math.min(4, Math.max(0, c - s.c)); s.c = c; } return s.ph + w * (alpha || 0); }
function ludFig(g, X, Y, sc, x, y, h, id, ph, col, o = LUDV.no) {   // the figure of pose id at (x, y), facing h (radians: ahead (sin h, cos h)); o.z — lifted, o.bike — its colour
  // Z397 (D780): stood up on the SCREEN — the body seen straight from the front, as a sprite: a point's height goes up the screen and nothing else does
  // (its place ahead or behind never moves it up or down: no camera perspective, no foreshortening), its side-to-side place across; the head over
  // the feet at every heading and anywhere on the screen, the same size everywhere (the frame's scale, LUDV.sc0 — not the level's at(z)), LUDV.k
  // times the body (readable at the default zoom). Before (v259) the body's ahead/behind went up/down the screen: a figure lying back in the view.
  const Q = postawaPunkty(id, ph, LUDV.pts), sh = Math.sin(h), ch = Math.cos(h), S = (LUDV.sc0 || sc) * LUDV.k, z0 = o.z || 0, SX = LUDV.sx, SY = LUDV.sy;
  const F = LUDV.f; F.x0 = X(x); F.y0 = Y(y); F.sh = sh; F.ch = ch; F.S = S; F.z0 = z0; const x0 = F.x0, y0 = F.y0;   // (the frame for ludPx, ludPz:
  // no closures made per figure — 300 people a frame)
  const q = o.bike ? 0 : LUDV.sw * ch * S;   // (the limbs' swing a little across the screen when facing up or down it — see LUDV.sw)
  for (let i = 0; i < 11; i++) { SX[i] = ludPx(Q[i * 3], Q[i * 3 + 1]) + (i < 3 ? 0 : q * (Q[i * 3] - (i < 7 ? 0 : Q[3]))); SY[i] = ludPz(Q[i * 3 + 2]); }
  g.fillStyle = 'rgba(12,9,6,0.28)'; g.beginPath(); g.ellipse(x0, y0, 0.1 * S, 0.035 * S, 0, 0, Math.PI * 2); g.fill();   // the shadow at his feet (flat on the screen)
  if (o.bike) ludBike(g, S, sh, o.bike);
  g.lineCap = 'round'; g.lineJoin = 'round'; const back = sh > 0 ? -1 : 1;   // (the side further north is behind: drawn first)
  g.strokeStyle = LUDV.leg; g.lineWidth = Math.max(2, 0.052 * S); g.beginPath();
  for (let j = 0; j < 2; j++) { const s = j ? -back : back, kn = s < 0 ? 3 : 5; g.moveTo(ludPx(0, s * 0.03), ludPz(Q[2])); g.lineTo(SX[kn], SY[kn]); g.lineTo(SX[kn + 1], SY[kn + 1]); } g.stroke();
  const arm = (s) => { const e = s < 0 ? 7 : 9; g.beginPath(); g.moveTo(ludPx(Q[3], s * 0.045), ludPz(Q[5])); g.lineTo(SX[e], SY[e]); g.lineTo(SX[e + 1], SY[e + 1]); g.stroke(); };
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, 0.045 * S); arm(back);
  g.lineWidth = Math.max(3, 0.115 * S); g.beginPath(); g.moveTo(SX[0], SY[0]); g.lineTo(SX[1], SY[1]); g.stroke();   // the torso
  g.lineWidth = Math.max(1.5, 0.045 * S); arm(-back);
  g.fillStyle = LUDV.skin; const hr = Math.max(1, 0.024 * S); g.beginPath(); g.arc(SX[8], SY[8], hr, 0, Math.PI * 2); g.moveTo(SX[10] + hr, SY[10]);
  g.arc(SX[10], SY[10], hr, 0, Math.PI * 2); g.fill();   // (both hands one fill)
  const r = Math.max(2, 0.058 * S); g.beginPath(); g.arc(SX[2], SY[2], r, 0, Math.PI * 2); g.fill();
  g.fillStyle = o.hair || MAT.inkDark; g.beginPath();   // the hair: all of the head seen from behind (walking up the screen), a cap over the face otherwise
  if (ch > 0.4) g.arc(SX[2], SY[2], r * 1.02, 0, Math.PI * 2); else g.arc(SX[2] - sh * r * 0.22, SY[2] - 0.012 * S, r * 0.82, Math.PI, Math.PI * 2);
  g.fill(); g.lineCap = 'butt'; g.lineJoin = 'miter'; }
function ludBike(g, S, sh, col) {   // a bike under its rider, upright on the screen as he is (Z397): two wheels, the frame, the handlebar
  const P = (f, l, z) => [ludPx(f, l), ludPz(z)], rw = 0.055, wx = Math.max(0.28, Math.abs(sh)) * rw * S;   // (a wheel seen edge on keeps a little width: readable)
  g.strokeStyle = '#1b1714'; g.lineWidth = Math.max(1, 0.014 * S); g.beginPath();
  for (const c of [-0.105, 0.105]) { const [cx, cy] = P(c, 0, rw); g.moveTo(cx + wx, cy); g.ellipse(cx, cy, wx, rw * S, 0, 0, Math.PI * 2); } g.stroke();
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, 0.022 * S); g.beginPath(); const a = P(-0.105, 0, rw), b = P(0.01, 0, 0.055), s = P(-0.03, 0, 0.13), hb = P(0.085, 0, 0.155), f = P(0.105, 0, rw);
  g.moveTo(...a); g.lineTo(...b); g.lineTo(...s); g.lineTo(...a); g.moveTo(...b); g.lineTo(...hb); g.lineTo(...f); g.moveTo(...s); g.lineTo(...hb); g.stroke();
  g.strokeStyle = '#1b1714'; g.beginPath(); g.moveTo(...P(0.085, -0.05, 0.16)); g.lineTo(...P(0.085, 0.05, 0.16)); g.stroke(); }
const ludPx = (f, l) => { const F = LUDV.f; return F.x0 + (F.sh * f + F.ch * l) * F.S; };   // a body point's place across the screen (ludFig's frame)
const ludPz = (z) => { const F = LUDV.f; return F.y0 - (z + F.z0) * F.S; };   // … and up it: its height only (Z397)
function ludPedFig(p, k, X, Y, sc, px, py) {   // view_actors.js drawPed: true — drawn here (the figure in its pose); false — the old drawing
  if (!ludLod() || LUDV.kit.has(p.mode) || p.mil || p.swat || (p.col && /^mil/.test(p.col)) || (typeof tkOf === 'function' && tkOf(p))) return false;
  const v = Math.min(0.25, Math.hypot(p.vx || 0, p.vy || 0)), id = postawaOf(W, p, v); if (!id) return false;
  if (typeof ragAge === 'function') ragAge(W, p, false);
  const h = (p.h || 0) * D2R, ph = ludPhase(p, id, v, W.cycle, R0alpha(), k), bike = id === 'pedaly' ? LUDV.bikes[(p.bikeC ?? (p.nid || k)) % LUDV.bikes.length] : null;
  if (p.mode === 'sit' && typeof beachPose === 'function') { g.save(); g.translate(X(px), Y(py)); g.rotate(h); beachPose(g, sc, p); g.restore(); }   // (Z188: an angler's
  // rod on the pier, rings round one wading — view_coast.js; off the coast it draws nothing)
  if (id === 'siedzi') { LUDV.late.push([p, h, ph, X, Y, sc, px, py]); return true; }   // (after the chairs and benches — view_actors.js draws them after the people)
  if (id === 'koc') { ludFig(g, X, Y, sc, px, py, ludSide(h), id, ph, MAT.ped[p.col] || '#888'); return true; }   // (side on: the legs out along the ground)
  if (p.scoot) { g.save(); g.translate(X(px), Y(py)); g.rotate(h); g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.restore(); }   // K14's deck
  ludFig(g, X, Y, sc, px, py, h, p.scoot ? 'stoi' : id, ph, MAT.ped[p.col] || '#888', { bike, z: p.scoot ? 0.02 : 0 }); return true; }
const ludSide = (h) => (Math.sin(h) >= 0 ? Math.PI / 2 : -Math.PI / 2);   // a blanket's sitter seen from above: facing east or west, his legs out
// sideways along the ground and his back up the screen (facing south his legs ran down the screen as a standing man's — the skeptic, 24.12)
function ludUmbLater(R, x, y, v) {   // view_fill.js ctable: a market umbrella over a sitter waits till he is drawn (layer_2002) — true: kept for later
  for (const [p] of LUDV.late) if (Math.abs(p.x - x) < 0.6 && Math.abs(p.y - y) < 0.6) { LUDV.umb.push([R, x, y, v]); return true; }
  return false; }
const R0alpha = () => (typeof LUDV.alpha === 'number' ? LUDV.alpha : 0);
function ludWalkerFig(Q, X, Y, sc, ax, ay, ph, col, key) {   // view_actors.js drawWalker: you (and the other players) upright — standing, walking, sprinting
  const f = Q.foot; if (!ludLod() || !f || f.swim || Q.dead || f.down > 0 || Q.form) return false;   // (a player in a form of OBJDEF: its own drawing, view_formy.js)
  if (typeof ragAge === 'function') ragAge(W, key, false);
  const id = f.sprinting && f.walking !== false ? 'sprint' : f.walking ? 'chod' : 'stoi', v = id === 'sprint' ? WALK * SPRINT.k : id === 'chod' ? WALK : 0;
  const hop = f.hop ? (f.hop.lift || HOP.lift) * 0.35 * Math.sin(Math.PI * f.hop.t / f.hop.T) : 0;
  if (f.scoot) { g.save(); g.translate(X(ax), Y(ay)); g.rotate(ph); g.fillStyle = '#3fe0b8'; g.fillRect(-0.05 * sc, -0.24 * sc, 0.1 * sc, 0.46 * sc); g.restore(); }   // Z58's deck
  ludFig(g, X, Y, sc, ax, ay, ph, f.scoot ? 'stoi' : id, ludPhase(key, id, v, W.cycle, R0alpha(), 0), col, { z: hop + (f.scoot ? 0.02 : 0), hair: MAT.inkDark }); return true; }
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
function hud_2396_ludzie(c) {   // the legend's line with the whole map open (M): the people's poses and the cyclists, where to see them
  if (typeof LUDZ !== 'object' || !LUDZ.on || typeof miniMode !== 'function' || miniMode() !== 'big' || !MAPCAP.city) return;
  const t = 'Ludzie: każdy stoi pionowo i rusza rękami i nogami — chód, bieg, Twój sprint (Shift); siedzą przy stolikach, na ławkach i na kocach (plaża, parki); '
    + 'rowerzyści na ulicy, chodniku, tłumnie w parkach i lesie (scenki „lud-…”)';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (the legend's next line, view_minimap.js)
  g.save(); g.font = `600 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#e8c27a';
  g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)`, found by render.js in rank order
function layer_1480_ludKoce(R) { LUDV.alpha = R.alpha; LUDV.sc0 = R.sc; LUDV.late = []; LUDV.umb = []; if (typeof LUDZ === 'object' && LUDZ.on && MAPCAP.city) drawLudKoce(R); }   // M7: blankets
function layer_2002_ludSiedzacy(R) { const L = LUDV.late, U = LUDV.umb; LUDV.late = []; LUDV.umb = []; for (const [p, h, ph, X, Y, sc, px, py] of L) ludFig(g, X, Y, sc, px, py, h,
  'siedzi', ph, MAT.ped[p.col] || '#888');   // M7: the sitters over their chairs and benches (drawn by the actors' layer after the people)
  if (typeof fillUmbrella === 'function') for (const [Q, x, y, v] of U) fillUmbrella(Q, x, y, v); }   // then the market umbrellas over them (ludUmbLater)
function layer_1985_ludRowery(R) { if (W.ludBikes && W.ludBikes.length) drawLudRowery(R); }   // M7: the bikes on the ground, under the people
