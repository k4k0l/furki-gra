// @furki rank=1556 view
// furki — Z518 (Michał 31.12 02:30: „Animacja kop/pięść pochodzi z czasów sprzed ragdoll! Trzeba ją uwspółcześnić.”; v281o, D2674–D2676, OWN,
// view only — reads W, never writes it). The blows on the figure of view_ludzie.js (the puppet's skeleton from above, ludFig) instead of the old
// arm-and-shoe stroke over it (view_crane.js drawPunch, Z85 — kept for the zooms with no figure and for BITV off):
//   a jab — the right fist cocked back to the chest, the shoulder turned away (wind-up), then shot out straight to the arm's reach with the
//     shoulder turned in and the chest leaning after it (the blow), then back to the guard; a kick — the right knee pulled up, the foot
//     chambered, then the leg thrown out straight ahead, the chest leaning back, then the foot down again; streaks behind the fist or the shoe;
//   one who hits back (zadyma.js, mode 'brawl') — the same figure in the guard, his wind-up as long as his own (ZADYMA.wind steps: p.swingC, the
//     network's „bj”) — a clear tell before the blow lands — and the blow from his last blow's step (p.hitC); every third a kick (p.swingK);
//   the one hit — BITV.lag steps standing (the blow's wind-up on the screen), then BITV.reel steps of the reel before the rag doll (view_ragdoll.js) takes him: turned to the blow, the head and the
//     chest thrown back, the arms flung out; then he falls as before; the killing blow throws the puppet (zadyma.js zadFling, core).
// The phase u of a blow runs 0 → 1: [0, w) the wind-up, [w, h) the blow, [h, 1] back to the guard. A player's blow lands the step he presses
// (weapons.js punch) — its wind-up is short (BITV.pw); a brawler's lands after his wind-up (the core's own).
// BITV.on false (?cios=0): the old stroke over the figure, its fists in the static 'punch' pose; no reel (straight to the rag doll).
const BITV = { on: typeof CITYSW === 'function' ? CITYSW('cios', true, 'view') : true, pw: 0.2, w: 0.3, h: 0.56, steps: 5, back: 4, reel: 4,
  tw: 0.03, lean: 0.03, leanK: -0.035, cock: [0.02, 0.075], knee: [[0.07, 0.04], [0.095, 0.035]], foot: [[0.015, 0.05], [0.16, 0.03]],
  stance: [-0.03, -0.045], reelBack: 0.075, reelArms: [0.06, 0.11], lag: 1.8, streak: 'rgba(255,240,215,', streakN: 3, fistR: 0.036, shoeR: 0.034, seen: new WeakMap() };
const bitE = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));   // (smoothstep: eased in and out)
const bitL = (a, b, s) => a + (b - a) * s;
function bitOf(Q) {   // a player's blow now → { k: 'jab' | 'kick', u, w } or null (his punch timer: weapons.js punch sets 5, the step's end takes 1)
  if (!BITV.on || !(Q.punchT > 0)) return null; const a = typeof R0alpha === 'function' ? R0alpha() : 0, u = Math.max(0, Math.min(1, (BITV.steps - Q.punchT + a) / BITV.steps));
  return { k: (Q.punchN || 0) % 2 === 0 ? 'kick' : 'jab', u, w: BITV.pw }; }
function bitPedOf(p) {   // a brawler's blow now (zadyma.js / brawl.js): winding up (p.swingC), the blow and back (p.hitC) → as bitOf, or null
  if (!BITV.on || p.mode !== 'brawl' || typeof W !== 'object' || !W) return null; const a = typeof R0alpha === 'function' ? R0alpha() : 0, k = p.swingK ? 'kick' : 'jab';
  const wind = typeof ZADYMA === 'object' ? ZADYMA.wind : 6;
  if (p.swingC != null && W.cycle >= p.swingC) return { k, u: BITV.w * Math.min(1, (W.cycle - p.swingC + a) / wind), w: BITV.w };
  if (p.hitC != null) { const age = W.cycle - p.hitC + a; if (age >= 0 && age < BITV.back) return { k, u: BITV.w + (1 - BITV.w) * age / BITV.back, w: BITV.w }; }
  return { k: 'guard', u: 0, w: BITV.w }; }
function bitPed(p, o) {   // view_ludzie.js ludPedFig: one who hits back stands in the guard, his blow on the figure (not with a gun in his hands)
  if (!BITV.on || p.mode !== 'brawl' || o.arms) return; o.arms = 'guard'; const b = bitPedOf(p); if (b && b.k !== 'guard') o.blow = b; }
function bitPose(F, Lr, Q, b) {   // view_ludzie.js ludGround: the blow laid on the figure's points (F ahead, Lr right, b), the chest Q[3] leaning, LUDV.tw the turn
  const L = LEN, reach = L.upper + L.fore - 0.004, leg = L.thigh + L.shin - 0.004, sh = L.shoulder, w = b.w ?? BITV.w, h = BITV.h, u = b.u;
  if (b.k === 'reel') { const s = bitE(u), back = -BITV.reelBack * s;   // (the one hit: the head and chest thrown back, the arms out)
    Q[3] += back * 0.6; F[1] += back * 0.6; F[2] += back; LUDV.tw = 0;
    for (const [sd, e] of [[-1, 7], [1, 9]]) { const [hf, hl] = BITV.reelArms; F[e + 1] = Q[3] + hf * s; Lr[e + 1] = sd * (sh + hl * s); F[e] = Q[3] + hf * s * 0.5; Lr[e] = sd * (sh + hl * s * 0.55); }
    return; }
  const ph = u < w ? 0 : u < h ? 1 : 2, s = bitE(ph === 0 ? u / w : ph === 1 ? (u - w) / (h - w) : (u - h) / (1 - h));
  const guard = [F[10] - Q[3], Lr[10] - sh];   // v283 (D2840): the right fist's guard as ludArms just laid it (v281d's boxer guard, its bob) — the jab starts and ends there
  if (b.k === 'jab') { const tw = ph === 0 ? -BITV.tw * 0.8 * s : ph === 1 ? bitL(-BITV.tw * 0.8, BITV.tw, s) : BITV.tw * (1 - s);
    const lean = ph === 0 ? 0 : ph === 1 ? BITV.lean * s : BITV.lean * (1 - s); Q[3] += lean; F[1] += lean; F[2] += lean * 1.2; LUDV.tw = tw;
    const cf = Q[3], strike = [reach, 0.012 - sh], cock = [BITV.cock[0], BITV.cock[1] - sh];
    const A = ph === 0 ? guard : ph === 1 ? cock : strike, B = ph === 0 ? cock : ph === 1 ? strike : guard; let df = bitL(A[0], B[0], s), dl = bitL(A[1], B[1], s);
    const d = Math.hypot(df, dl); if (d > reach) { df *= reach / d; dl *= reach / d; }
    const dd = Math.min(Math.hypot(df, dl), reach), k = Math.sqrt(Math.max(0, L.upper * L.upper - dd * dd / 4)) / (dd || 1);   // (the elbow as ludArms bends it: no jump
    // into the blow or back out of it; straight at the arm's reach)
    const of = cf + tw; F[10] = of + df; Lr[10] = sh + dl; F[9] = of + df * 0.5 - dl * k * 0.6; Lr[9] = sh + dl * 0.5 + Math.abs(df) * k * 0.6 + 0.012; return; }
  if (b.k === 'kick') { const lean = ph === 0 ? BITV.leanK * 0.5 * s : ph === 1 ? bitL(BITV.leanK * 0.5, BITV.leanK, s) : BITV.leanK * (1 - s);
    Q[3] += lean; F[1] += lean; F[2] += lean * 1.3; LUDV.tw = -BITV.tw * 0.5 * (ph === 2 ? 1 - s : 1);
    const st = [F[6], Lr[6]], K = BITV.knee, P = BITV.foot, A = ph === 0 ? [[F[5], Lr[5]], st] : ph === 1 ? [K[0], P[0]] : [K[1], P[1]];
    const B = ph === 0 ? [K[0], P[0]] : ph === 1 ? [K[1], P[1]] : [[F[5], Lr[5]], st];
    let ff = bitL(A[1][0], B[1][0], s), fl = bitL(A[1][1], B[1][1], s); const d = Math.hypot(ff, fl - L.hip); if (d > leg) { ff *= leg / d; fl = L.hip + (fl - L.hip) * leg / d; }
    F[5] = bitL(A[0][0], B[0][0], s); Lr[5] = bitL(A[0][1], B[0][1], s); F[6] = ff; Lr[6] = fl; F[3] = BITV.stance[0] * 0.5; Lr[3] = BITV.stance[1] * 0.7;
    F[4] = BITV.stance[0]; Lr[4] = BITV.stance[1]; } }   // (the other foot planted, a little behind)
function bitTrail(g, b, S) {   // view_ludzie.js ludFig, after the figure: streaks behind the fist or the shoe while the blow flies (LUDV.sx/sy: the points on the screen)
  const w = b.w ?? BITV.w, u = b.u; if (b.k === 'reel' || u < w || u > BITV.h + 0.12) return; const i = b.k === 'kick' ? 6 : 10, X = LUDV.sx, Y = LUDV.sy, F = LUDV.f;
  const a = Math.max(0, 1 - Math.abs(u - (w + BITV.h) / 2) / (BITV.h - w + 0.12)), dx = -F.sh, dy = F.ch;   // (backwards along his facing, on the screen)
  g.strokeStyle = `${BITV.streak}${(0.75 * a).toFixed(2)})`; g.lineWidth = Math.max(1, 0.01 * S); g.lineCap = 'round'; g.beginPath();
  for (let k = 0; k < BITV.streakN; k++) { const o = (k - (BITV.streakN - 1) / 2) * 0.03 * S, nx = F.ch * o, ny = F.sh * o, l0 = 0.04 * S, l1 = (0.1 + 0.03 * (k % 2)) * S;
    g.moveTo(X[i] + nx + dx * l0, Y[i] + ny + dy * l0); g.lineTo(X[i] + nx + dx * l1, Y[i] + ny + dy * l1); }
  g.stroke(); g.lineCap = 'butt';
  const r = Math.max(2, (b.k === 'kick' ? BITV.shoeR : BITV.fistR) * (0.7 + 0.3 * a) * S);   // the fist or the shoe that hits, bigger and edged (read at the game's zoom)
  g.fillStyle = b.k === 'kick' ? LUDV.shoeC : LUDV.skin; g.strokeStyle = LUDV.edge; g.lineWidth = Math.max(1, 0.008 * S); g.beginPath();
  g.arc(X[i] + (b.k === 'kick' ? F.sh * 0.03 * S : 0), Y[i] - (b.k === 'kick' ? F.ch * 0.03 * S : 0), r, 0, Math.PI * 2); g.fill(); g.stroke(); }
function bitReel(p, X, Y, sc, px, py) {   // view_ludzie.js ludPedFig: a passer-by just knocked down — BITV.reel steps standing in the blow's reel, then the rag doll
  if (!BITV.on || typeof W !== 'object' || !W) return false; if (p.mode !== 'down') { BITV.seen.set(p, W.cycle); return false; }   // (on his feet: remembered)
  const up = BITV.seen.get(p), stood = p.blowUp != null ? p.blowUp === 1 : up != null && up >= p.blowC - 1;   // (the host's word, a guest's own sight)
  if (p.blowC == null || !stood) return false;   // (already lying when hit: the rag doll)
  const a = typeof R0alpha === 'function' ? R0alpha() : 0, age = W.cycle - p.blowC + a;
  if (age < 0 || age >= BITV.lag + BITV.reel) return false; const h = ((p.blowA ?? p.h ?? 0) + 180) * D2R, r = Math.max(0, age - BITV.lag);   // (he faces the one who hit him;
  // standing BITV.lag steps — till the fist's wind-up and blow reach him on the screen — then the reel)
  ludFig(g, X, Y, sc, px, py, h, 'stoi', 0, MAT.ped[pedLook(p)] || '#888', { blow: { k: 'reel', u: Math.min(1, r / (BITV.reel * 0.6)) } }); return true; }
const bitOwn = (Q) => BITV.on && typeof ludLod === 'function' && ludLod() && !!Q.foot && !(Q.foot.down > 0) && !Q.dead && !Q.form && !Q.foot.swim && !Q.foot.scoot;   // view_crane.js: no stroke
function jak_2418_cios() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the row of the fists
  if (!BITV.on) return null;
  return { t: 'Pięści', d: 'bez broni F to cios — na zmianę pięść i kopniak; trzy ciosy zabijają przechodnia. Uważaj: część ludzi oddaje (zamach widać — odskocz), '
    + 'inni wołają kumpli; wyciągnięta broń ich odstrasza (scenki „bitka-…”)' }; }
