// @furki rank=1371 core
// @furki export=SMIERC,SMROWS,SMSTYL,smiercRow,smiercHow,smiercPo,smiercPas,stepWir,smiercHose
// @furki switch=SMIERCI url=smierci default=on z=Z489 d=D2440 v=v281c — SMIERCI=0: every vehicle kills as v280 — the combine and the sweeper with their bodies only,
// @furki switch=SMIERCI — the fire engine's water flings and lays people down, the tank, the bus and the ice-cream van run over as any car; the traces are v280's
// furki — Z489 (Michał 31.12 01:49–02:11: „Potrzebujemy więcej sposobów śmierci dla NPC! … jak charakterystycznie będzie go rozjechać? … kombajnem nieźle i
// szeroko kosić całe defilady NPC … zamiatarka kręci NPC coraz szybciej, aż ten rozleci się na wszystkie strony w krwawych kawałkach … więcej pikselowej krwi
// tryskającej prawie jak z kałuży … sikawką przyszpilać NPC do ściany, dopóki ten nie eksploduje pod naporem wody”; D2440–D2446, OWN; the revision for every
// vehicle: docs/smierci-pojazdow.md). A vehicle's death signature is a ROW of data (SMROWS, by its VT id) naming a verb (styl) of SMSTYL — one mechanism
// each, shared by every row that names it — and the verb's numbers. When a verb acts:
//   pas — every step a moving vehicle's working bar (a band before its nose, wider than its body: bar.a0 … bar.a1 b along from the nose, bar.hw b beyond
//     each side) takes everybody standing in it, whatever the speed — collide.js vehicleVsPeds asks smiercPas first; only under a player's (or a bot's)
//     driver (D2442: the town's sweeper on its round and the farm's combine on its strip as v280): kosi — killed at once, shredded, every link torn;
//     wir — caught by the brushes, spun faster and faster (the mode 'wir', stepWir from sim.js stepSpecial), then burst into pieces flying every way;
//   rozjazd — a run-over's kill (collide.js kill with {run: V}, any driver) gets the row's after-effect: miel — two long smears where the tracks went,
//     every link torn; plama — a big wet stain, the body splashed flat, limbs torn; wystrzal — flung sky-high (the puppet's points up), a popup;
//   woda — the vehicle's water jet (fields.js JET from it): przyszpil — a person the water drives against a solid wall (a fixed box the water stops at;
//     not a garden fence nor a hedge — they give way, z384) is held there, the pressure counted (one a step, falling 2 a step off the wall), till he
//     bursts (hose.js stepHoseDolls asks smiercHose). A network room keeps D527's slide — no puppet of the living there, so no pinning either.
// Every signature death: kill() as any (score, crime, paramedics, the puppet of ragsim.js); its body's entry tagged `sig`; a line in W.smierci (the last
// SMIERC.log: { x, y, h, styl, t0, id }) — the view's spray reads it (view_smierci.js, pixels only). Blood on the ground: W.splats (≤ SMIERC.splat, as
// zgniot.js), W.smears (≤ GORE.smears). Draws: h32(RND.SMIERC) only — never W.R / W.pR / W.xR (kill's gore draws its xR as for any death).
const SMIERC = { on: CITYSW('smierci', typeof FURKI_SMIERCI !== 'undefined' ? FURKI_SMIERCI : true), log: 12, splat: 60, col: 'rgba(150,18,16,0.85)' };
Object.assign(RND, { SMIERC: 174 });   // (rnd.js: each purpose its own stream)
const smR = (W, ...k) => u01(h32(RND.SMIERC, W.seed | 0, ...k));
const SMROWS = {   // by the VT id: the verb and its numbers (the rest of the vehicles: docs/smierci-pojazdow.md, „później”)
  COMBINE: { styl: 'kosi', bar: { a0: -0.02, a1: 0.28, hw: 0.33 }, v: 0.006, rwie: 1, wyrzut: 0.07,   // (the bar as view_wies.js drawCombine draws it:
    how: 'pieszy skoszony kombajnem — heder zmielił go na krwawą sieczkę' },   // 0.85 W wide each side, 0.28 b past the nose)
  SWEEP: { styl: 'wir', bar: { a0: -0.25, a1: 0.45, hw: 0.35 }, v: 0.005, T: 44, spin: [14, 120], at: 0.24, rwie: 1, v0: 0.11,   // (the brushes' reach: sweeper.js SWEEP)
    how: 'pieszy wkręcony w szczotki zamiatarki — rozleciał się na krwawe kawałki' },
  FIRE: { styl: 'przyszpil', T: 64, gap: 0.45, rwie: 1, how: 'pieszy przyszpilony sikawką do ściany — rozsadziło go ciśnienie wody' },
  TANK: { styl: 'miel', smuga: 1.5, tor: 0.3, rwie: 1, how: 'pieszy zmielony gąsienicami czołgu — zostały dwa krwawe pasy' },
  BUS: { styl: 'plama', r: 0.34, smugi: 6, rwie: 0.6, how: 'pieszy rozpłaszczony autobusem — została wielka mokra plama' },
  ICE: { styl: 'wystrzal', gora: 0.17, przod: 0.06, napis: 'TRUSKAWKOWY!', how: 'pieszy wystrzelony lodziarką w niebo — spadł jak gałka truskawkowego' } };
let SMID = null;   // a VT row → its signature (built at the first ask: VT's rows come from many modules)
function smiercRow(V) {   // the signature of vehicle V, or null
  if (!V || !V.t) return null;
  if (!SMID) { SMID = new Map(); for (const id of Object.keys(SMROWS)) if (VT[id]) SMID.set(VT[id], SMROWS[id]); }
  return SMID.get(V.t) || (V.t.base && SMID.get(V.t.base)) || null; }
const smiercHow = (V, how) => { const S = smiercRow(V); return S && SMSTYL[S.styl].rozjazd ? S.how : how; };   // collide.js kill: a run-over's words
function smSplat(W, x, y, r) { W.splats.push({ x, y, r, col: SMIERC.col }); while (W.splats.length > SMIERC.splat) W.splats.shift(); }
function smSmear(W, x0, y0, x1, y1, w) { W.smears.push({ x0, y0, x1, y1, w }); if (W.smears.length > GORE.smears) W.smears.shift(); }
function smTear(W, R, p, why, k) {   // a puppet's links torn, each with chance p (1: all) — ragsim.js ragTear: the pieces get their entries
  if (!R) return; for (let l = 0; l < 6; l++) if (R.mask >> l & 1 && (p >= 1 || smR(W, R.id, k || 0, l, 7) < p)) ragTear(W, R, l, why); }
function smLog(W, styl, x, y, h, V, e) {   // the death's line for the view (W.smierci) and its count; e: the body's entry, tagged
  (W.smierci || (W.smierci = [])).push({ x, y, h, styl, t0: W.cycle, id: (W.smiercN = (W.smiercN || 0) + 1) }); while (W.smierci.length > SMIERC.log) W.smierci.shift();
  if (e) e.sig = styl; if (V) V.blood = 1; }
const smPup = (W, p) => { const L = W.rags; if (!L) return null; for (let k = L.length - 1; k >= 0 && k >= L.length - 4; k--) if (L[k].p === p && !L[k].live) return L[k]; return null; };
const smBody = (W, R) => (R ? R.b : W.bodies[W.bodies.length - 1]) || null;
const smDriven = (W, V) => W.players.some((Q) => !Q.foot && Q.car === V);
const SMSTYL = {
  kosi: { opis: 'pas roboczy szerszy niż pojazd zabija od razu i mieli na kawałki',
    pas(W, V, p, S, o) {   // the combine's header: shredded at once, the pieces thrown back and out of the spout's side
      const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], x = p.x, y = p.y;
      kill(W, p, V, S.how, { burst: [x + f[0] * 0.3, y + f[1] * 0.3], tear: S.rwie, sig: 'kosi', why: 'skoszona' });
      const R = smPup(W, p); smTear(W, R, S.rwie, 'skoszona', 1);
      if (R) for (let i = 0; i < 7; i++) { const u = smR(W, R.id, i, 2), s = S.wyrzut * (0.6 + 0.8 * u);
        ragPush(R, i, -f[0] * s * 0.6 + r[0] * s, -f[1] * s * 0.6 + r[1] * s, 0.04 + 0.05 * smR(W, R.id, i, 3)); }
      smSplat(W, x, y, 0.14); smSmear(W, x, y, x - f[0] * 0.5 + r[0] * 0.3, y - f[1] * 0.5 + r[1] * 0.3, 0.08);
      smLog(W, 'kosi', x, y, V.st.heading, V, smBody(W, R)); W.sfx.push({ type: 'crush', u: 1 });
      if (W.players.some((Q) => Q.car === V && !Q.foot && Q === W.players[0])) W.shake = Math.max(W.shake || 0, 3); wstrzas(W, 3, V); return true; } },
  wir: { opis: 'szczotki łapią i kręcą coraz szybciej, aż ciało rozleci się na wszystkie strony',
    pas(W, V, p, S, o) {   // the sweeper's brushes: caught — stepWir spins him
      if (p.mode === 'wir' || !request(W, p, 'wir')) return false;
      p.wir = { V, t: 0, T: S.T, lr: Math.max(-V.t.W / 2, Math.min(V.t.W / 2, o.lt)) * 0.8 }; p.walking = false; p.after = null; p.stack = null; p.reactAt = null; p.timer = S.T;
      W.sfx.push({ type: 'scream' }); const Q = carOf(W, V); if (Q) event(W, 'kill', 'pieszy wciągnięty w szczotki zamiatarki — kręci się coraz szybciej', Q.id); return true; } },
  przyszpil: { opis: 'strumień wody przyszpila do ściany, aż ciało pęknie pod ciśnieniem' },
  miel: { opis: 'gąsienice: dwa długie krwawe pasy, ciało na kawałki',
    rozjazd(W, p, V, S, R) { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)];
      for (const s of [-1, 1]) { const ox = r[0] * s * S.tor, oy = r[1] * s * S.tor; smSmear(W, p.x + ox - f[0] * 0.1, p.y + oy - f[1] * 0.1, p.x + ox + f[0] * S.smuga, p.y + oy + f[1] * S.smuga, 0.1); }
      smTear(W, R, S.rwie, 'zmielona gąsienicą', 2); if (R) for (let i = 0; i < 7; i++) { R.z[i] = R.pz[i] = 0; ragPush(R, i, f[0] * 0.03, f[1] * 0.03, 0); }
      smSplat(W, p.x, p.y, 0.16); } },
  plama: { opis: 'wielka mokra plama, ciało rozpłaszczone na boki',
    rozjazd(W, p, V, S, R) { smSplat(W, p.x, p.y, S.r);
      for (let k = 0; k < S.smugi; k++) { const an = (k + smR(W, W.cycle, k, 4)) * 2 * Math.PI / S.smugi, L = 0.3 + 0.35 * smR(W, W.cycle, k, 5);
        smSmear(W, p.x, p.y, p.x + Math.sin(an) * L, p.y + Math.cos(an) * L, 0.05); }
      if (!R) return; let cx = 0, cy = 0; for (let i = 0; i < 7; i++) { cx += R.x[i] / 7; cy += R.y[i] / 7; }
      for (let i = 0; i < 7; i++) { R.z[i] = R.pz[i] = 0; const dx = R.x[i] - cx, dy = R.y[i] - cy, d = Math.hypot(dx, dy) || 1; ragPush(R, i, dx / d * 0.05, dy / d * 0.05, 0); }
      smTear(W, R, S.rwie, 'rozpłaszczona', 3); } },
  wystrzal: { opis: 'wystrzelony wysoko w powietrze, spada daleko',
    rozjazd(W, p, V, S, R) { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)];
      W.popups.push({ x: p.x, y: p.y, txt: S.napis, t: 40 }); W.sfx.push({ type: 'scream' });
      if (R) for (let i = 0; i < 7; i++) ragPush(R, i, f[0] * S.przod * (0.8 + 0.4 * smR(W, R.id, i, 6)), f[1] * S.przod * (0.8 + 0.4 * smR(W, R.id, i, 7)), S.gora * (0.9 + 0.2 * smR(W, R.id, i, 8))); } } };
function smiercPo(W, p, V, style, R) {   // collide.js kill, after gore and the puppet: a run-over by V (style.run === V) — its row's after-effect
  const S = smiercRow(V), Y = S && SMSTYL[S.styl]; if (!Y || !Y.rozjazd) return false;
  Y.rozjazd(W, p, V, S, R); smLog(W, S.styl, p.x, p.y, V.st.heading, V, smBody(W, R)); return true; }
function smiercPas(W, V) {   // collide.js vehicleVsPeds, first: a moving vehicle's working bar takes everybody standing in it (rows with a bar)
  const S = smiercRow(V); if (!S || !S.bar || V.sinkT != null || V.state === 'wreck' || V.air) return 0; const st = V.st, sv = signedV(st);
  if (sv < S.v || !smDriven(W, V)) return 0;   // D2442: a player's (or a bot's) driver only
  const Y = SMSTYL[S.styl], a = st.heading * D2R, f0 = Math.sin(a), f1 = Math.cos(a), r0 = Math.cos(a), r1 = -Math.sin(a), b = S.bar;
  const A0 = V.t.L / 2 + b.a0, A1 = V.t.L / 2 + b.a1, hw = V.t.W / 2 + b.hw, m = Math.hypot(A1, hw) + 0.1, PL = W.peds; let n = 0;
  for (let i = 0; i < PL.length; i++) { const p = PL[i], dx = p.x - st.x, dy = p.y - st.y; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
    if (p.mode === 'dead' || p.mode === 'carried' || p.mode === 'gone' || p.mode === 'swim' || p.mode === 'wir' || p.pp || atWater(p)) continue;
    const al = dx * f0 + dy * f1, lt = dx * r0 + dy * r1; if (al < A0 || al > A1 || Math.abs(lt) > hw) continue;
    if (MAPCAP.city && apartAt(V, p.x, p.y, 0)) continue;   // (Z107: one up on a flyover is not over those below)
    if (Y.pas(W, V, p, S, { lt, al })) n++; }
  return n; }
function stepWir(W, p) {   // sim.js stepSpecial, the mode 'wir': held in the brushes before the sweeper's nose, spun faster and faster, then burst
  const w = p.wir, V = w && w.V, S = V && smiercRow(V);
  if (!w || !S || !W.veh.includes(V) || V.state === 'wreck' || V.sinkT != null) { p.wir = null; modeEnd(W, p, 'down'); p.timer = 45; p.walking = false; return true; }   // (let go: lies a while)
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], k = ++w.t / w.T;
  p.h = wrap((p.h || 0) + S.spin[0] + (S.spin[1] - S.spin[0]) * k * k); p.walking = false; p.timer = Math.max(1, w.T - w.t);
  p.x = V.st.x + f[0] * (V.t.L / 2 + S.at) + r[0] * w.lr; p.y = V.st.y + f[1] * (V.t.L / 2 + S.at) + r[1] * w.lr;
  if (w.t % 7 === 0) smSplat(W, p.x + r[0] * (smR(W, w.t, 1) - 0.5) * 0.3, p.y + r[1] * (smR(W, w.t, 2) - 0.5) * 0.3, 0.04 + 0.06 * k);
  if (w.t % 11 === 0) W.sfx.push({ type: w.t > w.T * 0.6 ? 'crush' : 'scream', u: k });
  if (w.t < w.T) return true;
  p.wir = null; const x = p.x, y = p.y, h = p.h;
  kill(W, p, V, S.how, { burst: [x - f[0] * 0.05, y - f[1] * 0.05], tear: S.rwie, sig: 'wir', why: 'urwana szczotką' });
  const R = smPup(W, p); smTear(W, R, S.rwie, 'urwana szczotką', 4);
  if (R) { const a0 = smR(W, R.id, 8) * 2 * Math.PI;   // every way: the seven pieces round the circle, flung off the spin
    for (let i = 0; i < 7; i++) { const an = a0 + (i + (smR(W, R.id, i, 9) - 0.5) * 0.6) * 2 * Math.PI / 7, s = S.v0 * (0.7 + 0.6 * smR(W, R.id, i, 10));
      ragPush(R, i, Math.sin(an) * s, Math.cos(an) * s, 0.05 + 0.05 * smR(W, R.id, i, 11)); } }
  for (let k2 = 0; k2 < 6; k2++) { const an = (k2 + smR(W, W.cycle, k2, 11)) * Math.PI / 3, L = 0.25 + 0.3 * smR(W, W.cycle, k2, 12);
    smSmear(W, x, y, x + Math.sin(an) * L, y + Math.cos(an) * L, 0.05); }
  smSplat(W, x, y, 0.18); smLog(W, 'wir', x, y, h, V, smBody(W, R)); W.sfx.push({ type: 'crush', u: 1 }); return true; }
function smWall(W, J) {   // whether jet J ends at a solid wall (a fixed box the water stops at — hose.js hoseReach's boxes), once a step
  if (J.smC === W.cycle) return J.smW; J.smC = W.cycle; const L = (J.len || JET.len) + 0.05, x1 = J.x + J.dx * L, y1 = J.y + J.dy * L; let t = Infinity;
  for (const F of fixedNear(Math.min(J.x, x1), Math.min(J.y, y1), Math.max(J.x, x1), Math.max(J.y, y1))) { if (HOSE.pass[F.kind]) continue; const u = rayBox(J.x, J.y, J.dx, J.dy, F, L); if (u < t) t = u; }
  return (J.smW = t <= (J.len || JET.len) + 0.02); }
function smiercHose(W, J, R, p) {   // hose.js stepHoseDolls: person p flung (puppet R) in jet J → true: he burst (killed here, his water puppet goes)
  const S = J.from && smiercRow(J.from); if (!S || S.styl !== 'przyszpil') return false;
  const al = (R.x[0] - J.x) * J.dx + (R.y[0] - J.y) * J.dy;
  if (!smWall(W, J) || al < (J.len || JET.len) - S.gap) { if (p.smPres) p.smPres = Math.max(0, p.smPres - 2); return false; }
  const n = p.smPres = (p.smPres || 0) + 1, k = n / S.T;
  if (n === 1) { const Q = carOf(W, J.from); if (Q) event(W, 'kill', 'woda przyszpiliła pieszego do ściany — trzymaj strumień, aż pęknie', Q.id); }
  if (n % 8 === 0) smSplat(W, p.x + (smR(W, n, 1) - 0.5) * 0.2, p.y + (smR(W, n, 2) - 0.5) * 0.2, 0.04 + 0.08 * k);
  if (n % 13 === 1) W.sfx.push({ type: 'scream' });
  if (n < S.T) return false;
  p.smPres = 0; const Q = carOf(W, J.from), x = p.x, y = p.y;
  kill(W, p, null, S.how, { burst: [x + J.dx * 0.3, y + J.dy * 0.3], tear: S.rwie, sig: 'przyszpil', why: 'rozsadzona wodą' }, Q || false);
  const R2 = smPup(W, p); smTear(W, R2, S.rwie, 'rozsadzona wodą', 5);
  smSplat(W, x, y, 0.22); for (let k2 = 0; k2 < 5; k2++) { const an = Math.atan2(-J.dx, -J.dy) + (smR(W, W.cycle, k2, 13) - 0.5) * 2.6, L = 0.3 + 0.4 * smR(W, W.cycle, k2, 14);
    smSmear(W, x, y, x + Math.sin(an) * L, y + Math.cos(an) * L, 0.05); }
  smLog(W, 'przyszpil', x, y, Math.atan2(J.dx, J.dy) / D2R, J.from, smBody(W, R2)); W.flashes.push({ x, y, r: 0.4, a: 0.5, t: 4 }); W.sfx.push({ type: 'crush', u: 1 }); return true; }
if (SMIERC.on) MODECLASS.wir = 4;   // (modes.js: the body's class — a blast's fright, a gawk do not pull him out of the brushes)
