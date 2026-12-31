// @furki rank=901 core
// @furki export=REAG,REAGROWS,REAGSK,REAGNA,reagHit,reagShot,reagBlast,stepReag,reagBuild,reagFix,reagSt,reagFling,reagTorn,reagSpilled,reagLive,reagBouncers,reagStation,reagBezRings
// @furki switch=REAG url=reag default=on z=Z385,Z366,Z377 d=D602 v=v257 — REAG=0: none of M5's reacting things — no trolleys at the mall, hot-dog stands,
// @furki switch=REAG — trampolines, bouncy castles nor birds; a café table's umbrella stays on it; the board as v256 (the mall stands: MIEJSCE)
// @furki phase=stepReag | F5 zderzenia, rzeczy, woda | miasto | M5 (Z385, Z366, Z377; D602–D606): wózki ze spadu i w auta, odfruwające parasole, kiełbaski, trampoliny i zamki (wejście → wyrzut), ptaki
// furki — M5 „Rzeczy reagujące” (docs/plan-mechaniki.md §3 M5; Michał 22.12, docs/plan-2212.md: Z385 „budki z hot-dogami i parasole kawiarniane
// (wyrywane, parasole odfruwają) … wózki toczące się po zderzeniu na parkingu, trampoliny w ogródkach i dmuchany zamek na festynie (ludziki
// wylatują jak kukiełki) … fontanna na rynku z gołębiami”, Z366 „wózek sklepowy jako obiekt z części, jak wózek inwalidzki”, Z377 „mewy i
// gołębie zrywające się przy hałasie, bezdomny z wózkiem sklepowym”; D602–D606, OWN). A reacting thing is ONE ROW of REAG (REAG.def):
//   fiz      — 'luz' (a loose thing: a household thing of props2.js — asleep in DECO2 until a car, a walker, a bullet or a blast touches it, then a
//              prop of props.js; its `prop` row goes into PROP), 'stala' (a fixed station: stands, never moves — REAGFIX), 'stado' (a flock: ptaki.js);
//   rys      — the name of its drawing (view_reakcja.js REAGRYS; ptaki.js's own), gdzie — the name of its placing rule (REAGNA) and its numbers;
//   reakcja  — stimulus → effect: pchniecie (walked into), uderzenie (a blow — of a car, of another thing — over `prog`), auto (it, moving, into a
//              car), spad (a slope under it: miejsce.js), strzal, wybuch, wejscie (someone or a car on it), blisko (someone near), halas (heard —
//              stim.js's bus as the ears); the effect a name of REAGSK (toczy, przewroc, odbij, zgrzyt, rozsyp, odfrun, rozgniec, wyrzut, pek, przebij,
//              ploszy) or a list of { prog, skutek } — every one whose threshold the blow passes;
//   dowod    — what each stimulus must give (mech_rzeczy_test.js asks every row for every stimulus it names), scena, zg, plansze.
// The café tables' umbrellas (fill.js ctable, every other table) are the row `parasol` too: torn off the table they fly (REAG `fly`: a flight in
// the air over everything, then a parasol lying where it lands); the table goes over as before (props2.js d2Hit). The flung people are the hose's
// puppets (hose.js stepHoseDolls carries them: the person follows the pelvis, gets up when still) — launched up here; the bouncers on a station
// (a castle's children, one on some trampolines) are drawn from time (view_reakcja.js) — only their number is state, made people when they fly.
// State: W.reag (made by the first reaction — none: no field, the golden traces) { torn, spill, fly, st, ptaki, n }. Draws: h32(RND.REAG) only —
// never W.R / W.pR / W.xR. The network: one shared entry (NETF 'rq') — what is torn, spilled, flying, burst, how many bounce, the flocks up.
const REAG = { on: !!MAPCAP.city && CITYSW('reag', typeof FURKI_REAG !== 'undefined' ? FURKI_REAG : true), rows: {}, near: 30, ttl: 60 * 23, g: 0.011,
  refill: 120 * 23, bez: { ttl: 600 * 23, lap: 4 }, pid0: 5e6, hop: { T: 26, lift: 1.25 }, sausages: 7,
  BODZCE: ['pchniecie', 'uderzenie', 'auto', 'spad', 'strzal', 'wybuch', 'wejscie', 'blisko', 'halas'], FIZ: ['luz', 'stala', 'stado'],
  def(id, d) {   // a row → d (checked: its stimuli and effects known, its rule named; a loose one's prop row into PROP)
    if (!/^[a-z_]{2,20}$/.test(id) || this.rows[id]) throw new Error(`REAG.def: ${id}`);
    if (!this.FIZ.includes(d.fiz) || typeof d.rys !== 'string' || !d.gdzie || !d.reakcja || !d.dowod || !d.scena || !d.zg) throw new Error(`REAG.def ${id}: fields`);
    for (const [b, s] of Object.entries(d.reakcja)) { if (!this.BODZCE.includes(b)) throw new Error(`REAG.def ${id}: stimulus ${b}`);
      for (const q of [].concat(s)) if (!REAGSK[typeof q === 'string' ? q : q.skutek]) throw new Error(`REAG.def ${id}: effect of ${b}`); }
    if (d.fiz === 'luz') PROP[id] = { ...d.prop, rg: 1 }; this.rows[id] = d; REAGROWS.push(id); return d; } };
const REAGROWS = [];
Object.assign(RND, { REAG: 77 });   // (rnd.js: each purpose its own stream)
const reagR = (W, ...k) => u01(h32(RND.REAG, (W.seed ?? 7) | 0, ...k.map((v) => Math.round(v * 64))));
function reagSt(W) { return W.reag || (W.reag = { torn: {}, spill: {}, fly: [], st: {}, ptaki: {}, n: 0 }); }   // (made by the first reaction)
const reagTorn = (W, i) => !!(W.reag && W.reag.torn[i]);   // view_props2.js: a café table whose umbrella flew off
const reagSpilled = (W, i) => !!(W.reag && W.reag.spill[i]);   // view_reakcja.js: a hot-dog stand that lost its sausages
function reagParasol(W, p) {   // does this thing (still) carry a parasol: a café table under an umbrella (even v, fill.js), a hot-dog stand
  if (p.d2 == null || reagTorn(W, p.d2)) return false; return p.kind === 'budka_hotdog' || (p.kind === 'ctable' && !(p.v % 2)); }
function reagFling(W, p, vz, vx, vy) {   // a person thrown up like a puppet (hose.js's: the person follows it, gets up when still) → true; false: knocked down
  if (!p || p.hoseR || ['dead', 'carried', 'gone', 'swim', 'obj', 'ferry', 'board'].includes(p.mode) || p.cop || p.scoot) return false;
  if (W.netRoom || !RAGSIM.on || !HOSE.doll) { request(W, p, 'down'); p.timer = Math.max(p.timer || 0, HOSE.up); p.walking = false; return false; }   // (D527: no puppet in a room)
  const R = ragNew(W, { k: 'ped', s: 1, m: 1, col: p.col, p, x: p.x, y: p.y, h: Math.atan2(vx || 0.01, vy || 0.01) / D2R + 180 }); R.live = true; p.hoseR = R;
  request(W, p, 'down'); p.timer = HOSE.up; p.walking = false;
  for (let i = 0; i < 7; i++) { const k = 0.85 + 0.3 * ragR(W, R, W.cycle, i, 31); ragPush(R, i, (vx || 0) * k, (vy || 0) * k, vz * k * (i === 1 || i === 2 ? 1.05 : 1)); }
  W.sfx.push({ type: 'scream', x: p.x, y: p.y }); return true; }
function reagPed(W, x, y, k) {   // a bouncer made a person to fly: his own number past the traffic's, his colour from the stream of the reactions
  const S = reagSt(W), l = zpLot(x, y) || LOTS[0], pid = REAG.pid0 + (S.n = S.n + 1);
  const p = paceBorn(W, { x, y, h: 0, spd: 0.06, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(reagR(W, x, y, k, W.cycle) * 6)], mode: 'walk', lot: l, dir: 1, ci: 0,
    tx: x, ty: y, timer: 0, cool: 0, pid }); W.peds.push(p); return p; }
const REAGSK = {   // the effects: (W, p — the thing or the station, o — { ix, iy, u, how, V, R, k }) — each a few lines, the rows name them
  toczy: (W, p, o) => { p.w += (p.d2 % 2 ? 1 : -1) * Math.min(30, (o.u || 0.02) * 250); },   // rolls away, spinning (its push is the blow's)
  przewroc: (W, p, o) => { if (p.d2 != null && PROP[p.kind].tip) d2Hit(W, p, o.ix || 0, o.iy || 0.01, o.u || 0, o.how); },   // (its blow as it is: d2Hit's PROPS2.fall for a bare one)
  odbij: (W, p) => { W.sfx.push({ type: 'knock', x: p.x, y: p.y }); p.w += (p.d2 % 2 ? 1 : -1) * 18; },   // a bullet's ping, a jolt
  zgrzyt: (W, p, o) => { alarm(W, o.V); W.sfx.push({ type: 'knock', x: p.x, y: p.y }); for (let k = 0; k < 4; k++) { const a = reagR(W, p.x, p.y, k, W.cycle) * 6.283;
    W.sparks.push({ x: p.x, y: p.y, vx: Math.sin(a) * 0.05, vy: Math.cos(a) * 0.05, t: 0 }); } if (!o.V.ai && !o.V.dmg) o.V.dmg = 0.02; },   // (a scratch: K23's alarm)
  rozsyp: (W, p, o) => { const S = reagSt(W); if (p.d2 == null || S.spill[p.d2]) return; S.spill[p.d2] = 1;
    for (let k = 0; k < REAG.sausages; k++) { const a = reagR(W, p.d2, k, 1) * 6.283, s = 0.02 + reagR(W, p.d2, k, 2) * 0.05, q = addProp(W, 'kielbaska', p.x, p.y, a / D2R);
      q.vx = (o.ix || 0) * 0.5 + Math.sin(a) * s; q.vy = (o.iy || 0) * 0.5 + Math.cos(a) * s; q.t0 = W.cycle; } },
  odfrun: (W, p, o) => { if (!reagParasol(W, p)) return; const S = reagSt(W); S.torn[p.d2] = 1; const u = Math.max(0.04, o.u || 0), d = Math.hypot(o.ix || 0, o.iy || 0) || 1;
    S.fly.push({ x: p.x, y: p.y, z: 0.62, vx: (o.ix || 0) / d * Math.min(0.12, u * 0.8), vy: (o.iy || 0) / d * Math.min(0.12, u * 0.8), vz: o.how === 'blast' ? 0.2 : 0.1 + Math.min(0.08, u),
      h: 0, w: (p.d2 % 2 ? 1 : -1) * 14, v: p.kind === 'ctable' ? p.v : -1, t0: W.cycle }); W.sfx.push({ type: 'knock', x: p.x, y: p.y }); },
  rozgniec: (W, p) => { p.gone = true; W.splats.push({ x: p.x, y: p.y, r: 0.07, col: '#d8a820' }); if (W.splats.length > 60) W.splats.shift(); },   // ketchup and mustard
  wyrzut: () => {}, pek: () => {}, przebij: () => {}, ploszy: () => {} };   // (the stations' and the flocks' — carried out where they are met: stepReag, ptaki.js)
function reagHit(W, p, ix, iy, u, how) {   // props.js hitProp: a blow on a reacting thing → the row's effects (every one whose threshold it passes)
  const id = p.kind === 'ctable' ? 'parasol' : p.kind, R = REAG.on && REAG.rows[id]; if (!R) { if (p.d2 != null) d2Hit(W, p, ix, iy, u, how); return; }
  if (p.t0 === W.cycle && p.d2 == null) return;   // (born this step — a sausage off a stand the same blast threw over: it is not pulped at birth)
  const L = R.reakcja[how === 'shot' ? 'strzal' : how === 'blast' ? 'wybuch' : 'uderzenie'];
  if (!L) { if (p.kind === 'ctable') d2Hit(W, p, ix, iy, u, how); return; }
  for (const q of [].concat(L)) { const s = typeof q === 'string' ? { skutek: q, prog: 0 } : q; if (!how && u <= (s.prog || 0)) continue; REAGSK[s.skutek](W, p, { ix, iy, u, how, R }); } }
// ---- the placing rules: name → (put, near) — put(k, x, y, h, o) is props2.js d2Build's (a loose thing); a station: REAGNA.stala(k) → [[x, y, h], …]
const REAGNA = {
  miejsce: (k) => MIEJSCA.flatMap((M) => M.spots[k] || []),   // a big place's spots (miejsce.js: the corral, the doors)
  rynek: () => (MAPCAP.city && CITY.market ? ((m) => { const l = zpLot(m.x, m.y); return l ? [[l.x0 + PAVE + 0.7, l.y0 + PAVE + 0.7, 0], [l.x1 - PAVE - 0.7, l.y1 - PAVE - 0.7, 180]] : []; })(CITY.market) : []),
  ogrodki: () => (typeof FILLG !== 'undefined' ? FILLG.map((G) => [G.x, G.y - 1.9, 0]) : []),   // (by a café garden's south edge)
  park: (k, R) => LOTS.filter((l) => l.park && l.kind !== 'las' && l.x1 - l.x0 >= 7 && l.y1 - l.y0 >= 7).map((l) => { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2;
    return [mx + (l.x1 - l.x0) / 4, my - (l.y1 - l.y0) / 4, 0, l]; }).sort((a, b) => reagH(a[0], a[1], 3) - reagH(b[0], b[1], 3)).slice(0, R.gdzie.ile[1]),   // (a lawn quarter)
  park_budka: () => REAGNA.park('zamek_dmuchany', REAG.rows.zamek_dmuchany).map(([x, y, h]) => [x - 1.5, y + 0.2, 90]),   // (a stand by the castle)
  ogrodek: (k, R) => FIXED.filter((H) => H.house && !H.wing && !H.garage).flatMap((H) => { const cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, l = zpLot(cx, cy); if (!l) return [];
    if (reagH(cx, cy, 5) > R.gdzie.gestosc) return []; const d = [H.y0 - l.y0, l.x1 - H.x1, l.y1 - H.y1, H.x0 - l.x0], f = d.indexOf(Math.min(...d)), b = (f + 2) % 4;   // (behind it)
    const n = [[0, -1], [1, 0], [0, 1], [-1, 0]][b], hn = b % 2 ? (H.x1 - H.x0) / 2 : (H.y1 - H.y0) / 2, back = d[b];
    if (back < 1.4) return []; const v = hn + Math.min(back - 0.75, 1.0); return [[cx + n[0] * v + (reagH(cx, cy, 6) - 0.5) * 0.6, cy + n[1] * v, 0, l]]; }) };
const reagH = (x, y, k) => u01(h32(RND.REAG, Math.round(x * 16), Math.round(y * 16), k));   // (the places: no world's seed — one board, one layout)
function reagBuild(put, near) {   // props2.js d2Build, after fill.js: the loose rows' things (asleep, ids after every v256 thing — theirs unchanged)
  if (!REAG.on) return; for (const id of REAGROWS) { const R = REAG.rows[id]; if (R.fiz !== 'luz' || !R.gdzie.na) continue; let n = 0;
    for (const na of [].concat(R.gdzie.na)) for (const [x, y, h] of REAGNA[na](id, R)) if (put(id, x, y, h, { v: (n % 4) * 2 })) n++; } }   // (v even: a look, odd — torn off)
let REAGFIX = null;   // the stations, once: { i, k, x, y, h, r, n0 } (n0: bouncers on it when full)
function reagFix() {
  if (REAGFIX) return REAGFIX; REAGFIX = []; if (!REAG.on) return REAGFIX; const near = (typeof DECO2 !== 'undefined' && DECO2 ? DECO2 : []).map((q) => [q.x, q.y, PROP[q.k].r + 0.1]);
  for (const id of REAGROWS) { const R = REAG.rows[id]; if (R.fiz !== 'stala') continue;
    for (const [x, y, h] of [].concat(R.gdzie.na).flatMap((na) => REAGNA[na](id, R))) { const r = R.r;
      if (typeof d2OK === 'function' && !d2OK(x, y, r * 1.15, near, {})) continue; near.push([x, y, r * 1.15 + 0.2]);
      const [p, a, b] = R.skoczkowie || [0, 0, 0], n0 = reagH(x, y, 9) < p ? a + Math.floor(reagH(x, y, 10) * (b - a + 1)) : 0;
      REAGFIX.push({ i: REAGFIX.length, k: id, x, y, h, r, n0 }); } }
  if (typeof latkaFix === 'function') latkaFix(REAGFIX);   // Z368 (zedyt, D721): the editor's patch, only while one is loaded (latka_apply.js)
  return REAGFIX; }
const reagIn = (S, x, y, m = 0) => (REAG.rows[S.k].ksztalt === 'kwadrat' ? Math.abs(x - S.x) < S.r + m && Math.abs(y - S.y) < S.r + m : Math.hypot(x - S.x, y - S.y) < S.r + m);
function reagStation(W, S) { const st = W.reag && W.reag.st[S.i]; return st || { n: S.n0, pek: 0, dziura: 0, t: 0 }; }   // (no entry: full, whole)
const reagLive = (W, S) => { const st = reagStation(W, S); return !st.pek && !st.dziura; };
const reagBouncers = (W, S) => reagStation(W, S).n;
function reagSet(W, S, o) { const T = reagSt(W).st, st = { ...reagStation(W, S), ...o }; T[S.i] = st; return st; }
function reagLaunch(W, S, why) {   // a station's bouncers fly off it like puppets (a car in, a shot, a blast) — they become people for it
  const n = reagBouncers(W, S); if (!n) return 0; const R = REAG.rows[S.k];
  for (let k = 0; k < n; k++) { const a = (k / n + reagH(S.x, S.y, 11)) * 6.283, x = S.x + Math.sin(a) * S.r * 0.4, y = S.y + Math.cos(a) * S.r * 0.4, p = reagPed(W, x, y, k);
    reagFling(W, p, R.sila * (0.8 + 0.3 * reagR(W, S.i, k, W.cycle)), Math.sin(a) * 0.07, Math.cos(a) * 0.07); }
  reagSet(W, S, { n: 0, t: W.cycle }); event(W, 'hit', `${why}: ${n > 1 ? 'dzieciaki wylatują' : 'dzieciak wylatuje'} jak kukiełki!`); return n; }
function reagStrike(W, S, trig) {   // a shot or a blast at a station: its row's effect (pek: the castle bursts; przebij: the mat torn)
  const R = REAG.rows[S.k], sk = R.reakcja[trig]; if (!sk || !reagLive(W, S)) return false;
  reagLaunch(W, S, trig === 'strzal' ? 'strzał' : 'wybuch');
  if (sk === 'pek') { reagSet(W, S, { pek: W.cycle + 1, t: W.cycle }); W.sfx.push({ type: 'hiss', x: S.x, y: S.y }); event(W, 'hit', 'dmuchany zamek pęka i flaczeje'); }
  if (sk === 'przebij') reagSet(W, S, { dziura: W.cycle + 1, t: W.cycle }); return true; }   // (+1: never 0, the first step's too)
function reagShot(W, s, w) {   // weapons.js stepShots: a bullet at a station stops in it (true)
  if (!REAG.on) return false; if (typeof duzeShot === 'function' && duzeShot(W, s, w)) return true;   // Z374–Z376 (D1310): a stall, a kiosk, the crane, a pump
  if (!reagFix().length) return false;
  for (const S of REAGFIX) if (reagIn(S, s.x, s.y) && reagLive(W, S) && sameZ(s.z, groundZ(S.x, S.y))) { reagStrike(W, S, 'strzal'); return true; }
  return false; }
function reagBlast(W, x, y, r, P) {   // weapons.js blast: the stations in reach (the loose things get their push from blast itself)
  if (!REAG.on) return; if (typeof duzeBlast === 'function') duzeBlast(W, x, y, r, P);   // Z374–Z376 (D1310): the big things in reach (reag_duze.js)
  for (const S of reagFix()) if (Math.hypot(S.x - x, S.y - y) < 2.5 * r + S.r) reagStrike(W, S, 'wybuch'); }
function reagBounce(W, S, Q) {   // a player on foot on a station: thrown up high (a long hop, drawn bigger — view_actors.js), on and on while he lands on it
  const f = Q.foot, R = REAG.rows[S.k]; f.hop = { t: 0, T: Math.round(REAG.hop.T * R.sila / 0.16), v: WALK * 0.55, lift: REAG.hop.lift * R.sila / 0.16 };
  W.sfx.push({ type: 'hop', to: Q.id }); }
function reagCarIn(W, S, V) {   // a car onto a station: a jump (jump.js takeOff — its flight, landing, damage), the bouncers fly
  const [vx, vy] = velOf(V.st), sp = Math.max(0.12, Math.hypot(vx, vy)); takeOff(W, V, sp, REAG.rows[S.k].sila / sp * 1.2, 0, REAG.rows[S.k].nazwa);
  reagLaunch(W, S, 'auto na ' + REAG.rows[S.k].nazwa); }
function stepStations(W, ps) {   // the stations near a player: who is on them, the burst castle's refill when nobody sees it
  for (const S of reagFix()) { if (!ps.some((p) => Math.abs(p.x - S.x) < REAG.near && Math.abs(p.y - S.y) < REAG.near)) continue;
    const st = W.reag && W.reag.st[S.i];
    if (st && W.cycle - st.t > REAG.refill && NEAR.out(W, S.x, S.y, 2)) { delete W.reag.st[S.i]; continue; }   // (whole again, its children back — out of sight)
    if (!reagLive(W, S)) continue;
    for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || f.hop || f.roof || f.swim || f.climb || f.stair || f.fall || f.sewer || f.ride) continue;
      if (reagIn(S, f.x, f.y)) reagBounce(W, S, Q); }
    for (const V of W.veh) if (!V.air && V.sinkT == null && !V.t.boat && Math.abs(V.st.v) > 0.01 && reagIn(S, V.st.x, V.st.y, 0.1)) reagCarIn(W, S, V);
    for (const p of W.peds) if (!p.hoseR && p.mode !== 'down' && p.mode !== 'dead' && reagIn(S, p.x, p.y)) reagFling(W, p, REAG.rows[S.k].sila, 0, 0); } }
function stepLoose(W) {   // the awake reacting things: the slope pulls what rolls (its brain toczy_sie), a fast trolley into a car, pushed on foot, sausages' time
  for (const p of W.props) { if (!p.rg || p.gone || p.lifted) continue; const R = REAG.rows[p.kind]; if (!R) continue;
    if (R.reakcja.spad) { const a = OBRAIN.toczy_sie.think({ v: Math.hypot(p.vx, p.vy), spad: miejsceSpad(p.x, p.y), down: !!p.down || p.tw > 0 });
      if (a.k === 'tocz') { p.vx += a.ax; p.vy += a.ay; } }
    if (R.reakcja.auto) { const A = R.reakcja.auto, v0 = p.rgv || [0, 0], dv = Math.hypot(p.vx - v0[0], p.vy - v0[1]);   // (a blow against a car this step: its speed changed
      // by more than the threshold — the props' step pushed it back off the car — and a car touches it)
      if (dv > A.prog && Math.hypot(v0[0], v0[1]) > A.prog && !(p.hitT > W.cycle)) for (const V of W.veh) { if (Math.abs(V.st.x - p.x) > 1 || Math.abs(V.st.y - p.y) > 1 || V.air) continue;
        if (pedContact(W, V, obb(V), { x: p.x, y: p.y, rad: p.r + 0.06, vx: 0, vy: 0 })) { REAGSK[A.skutek](W, p, { V, u: dv }); p.hitT = W.cycle + 23; break; } }
      p.rgv = [p.vx, p.vy]; }
    if (R.reakcja.pchniecie) for (const Q of W.players) { const f = Q.foot; if (!f || !f.walking || f.hop || Q.dead) continue; const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy);
      const a = f.heading * D2R, ah = dx * Math.sin(a) + dy * Math.cos(a); if (d < p.r + 0.16 && ah > 0) { p.vx = Math.sin(a) * WALK * 1.15; p.vy = Math.cos(a) * WALK * 1.15; } } }
  if (W.d2) for (const Q of W.players) { const f = Q.foot; if (!f || !f.walking || f.hop || Q.dead) continue; const s = Math.sin(f.heading * D2R), c = Math.cos(f.heading * D2R);
    d2Touch(W, f.x + s * 0.12, f.y + c * 0.12, 0.2, (q) => { const R = REAG.rows[q.k]; if (!R || !R.reakcja.pchniecie) return; const p = d2Wake(W, q);   // (one asleep ahead of a walker:
      if (p) { p.vx = s * WALK * 1.15; p.vy = c * WALK * 1.15; } }); }   // pushed it rolls — props.js only shoves it by the overlap, and still it would sleep again)
  for (const q of W.props) if (q.kind === 'kielbaska' && !q.gone && W.cycle - (q.t0 || 0) > REAG.ttl && NEAR.out(W, q.x, q.y)) q.gone = true;
  for (const q of W.props) if (q.kind === 'parasol' && !q.gone && W.cycle - (q.t0 || 0) > REAG.ttl * 3 && NEAR.out(W, q.x, q.y)) q.gone = true; }
function stepFly(W) {   // a torn parasol's flight: over everything, tumbling, the wind's drift; down — a parasol lying there (in water: gone)
  const S = W.reag; if (!S || !S.fly.length) return;
  S.fly = S.fly.filter((f) => { f.x += f.vx; f.y += f.vy; f.z += f.vz; f.vz -= REAG.g * 0.45; f.vx = f.vx * 0.985 + 0.0012; f.vy *= 0.985; f.h += f.w; f.w *= 0.99;
    if (f.z > 0) return true; if (inWater(f.x, f.y) || drawWater(W, f.x, f.y)) return false;
    const [x, y] = pushOutFixed(f.x, f.y, PROP.parasol.r), q = addProp(W, 'parasol', x, y, f.h); q.down = true; q.t0 = W.cycle; q.v = f.v; q.vx = f.vx * 0.3; q.vy = f.vy * 0.3;
    W.sfx.push({ type: 'knock', x, y }); return false; }); }
// ---- Z377 (the review of zreag): the homeless man with his trolley in normal play, not only from the GM's tape — one walks round the big place's lot
// (the mall, past its trolleys' corral) and one round the market square, on the pavement's middle line (PVN.off in from the lot's edge: the walkers'
// way, never a street), pushing his trolley — objstep.js's column of the definition `bezdomny` (kola_wolne, the brain kolumna: the wheelchairs' frame).
// He is one of the people round you: born where the town's walkers are (out of view, CITYPEDS.near–far from a player) when one comes within
// REAG.near of the lot, taken like them out of view past CITYPEDS.gone (sim.js cityPeds) — then his column is dropped and the next comes when you
// do; killed, his trolley rolls on (objFall) and the next one waits REAG.refill (or till you come back from afar). His way: the ring twice from where
// he is born, set back a lap (wp − REAG.bez.lap) on the second — he never reaches its end.
let REAGBEZ = null;
function reagBezRings() {   // the rings, once: { i, l — the lot, c — its four corners on the pavement's middle line }
  if (REAGBEZ) return REAGBEZ; REAGBEZ = []; if (!REAG.on || !MAPCAP.city || !OBJDEF.CAT.bezdomny) return REAGBEZ; const o = PVN.off;
  for (const l of [...MIEJSCA.map((Mi) => zpLot(Mi.mid[0], Mi.mid[1])), CITY.market ? zpLot(CITY.market.x, CITY.market.y) : null]) {
    if (!l || REAGBEZ.some((B) => B.l === l)) continue;
    REAGBEZ.push({ i: REAGBEZ.length, l, c: [[l.x0 + o, l.y0 + o], [l.x1 - o, l.y0 + o], [l.x1 - o, l.y1 - o], [l.x0 + o, l.y1 - o]] }); }
  return REAGBEZ; }
const reagBezD = (B, q) => Math.max(B.l.x0 - q.x, q.x - B.l.x1, B.l.y0 - q.y, q.y - B.l.y1, 0);   // a player off the lot (by the larger side)
function reagBezBorn(W, B) {   // the first point of the ring (every 2 b along it) out of view where a walker would be born: his column from there → it | null
  for (let s = 0; s < 4; s++) { const a = B.c[s], b = B.c[(s + 1) % 4], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
    for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, d = NEAR.of(W, x, y).d;
      if (d < CITYPEDS.near || d > CITYPEDS.far || !NEAR.out(W, x, y, 1)) continue;
      const L = [0, 1, 2, 3].map((j) => B.c[(s + 1 + j) % 4]), id = objColumn(W, OBJDEF.CAT.bezdomny, [[x, y], ...L, ...L, [x, y]], 1, REAG.bez.ttl, 'reag');
      if (typeof id !== 'number') return null; const C = W.objs.cols.find((q) => q.id === id); C.rez = B.i + 1; return C; } }
  return null; }
function stepBez(W, ps) {   // stepReag: each ring — its man kept walking, a new one when none (none there: taken away, or killed a while ago)
  for (const B of reagBezRings()) { const d = Math.min(Infinity, ...ps.map((q) => reagBezD(B, q))), S = W.objs, C = S && S.cols.find((q) => q.rez === B.i + 1);
    const p = C && W.peds.find((q) => q.oc === C.id && q.def);   // (alive: only death takes the definition — knocked down he keeps it)
    if (p) { if (p.wp >= 2 + REAG.bez.lap) p.wp -= REAG.bez.lap; C.end = W.cycle + REAG.bez.ttl; continue; }
    if (C && !C.lost && W.peds.some((q) => q.oc === C.id && q.mode === 'dead')) C.lost = W.cycle;
    if (C && C.lost && d <= 2 * REAG.near && W.cycle - C.lost < REAG.refill) continue;   // (killed: not again at once)
    if (C) S.cols = S.cols.filter((q) => q !== C); if (d <= REAG.near) reagBezBorn(W, B); } }
function stepReag(W) {   // sim.js tick, after the jumps: the loose things awake, the flights, the stations and the flocks near a player
  if (!REAG.on || !W.players.length) return; const ps = playersPos(W).filter(Boolean);
  stepLoose(W); stepFly(W); stepStations(W, ps); stepBez(W, ps); if (typeof stepPtaki === 'function') stepPtaki(W, ps);
  if (typeof stepDuze === 'function') stepDuze(W, ps); if (typeof stepProtest === 'function') stepProtest(W, ps); }   // Z374–Z376, Z369 (zreag v271, D1310, D1315): the bazaar, the site, the pumps (reag_duze.js), the protests (protest.js)
Object.assign(OBRAIN, {   // M5 (D603): the brains as rows (obrain.js) — za_dzwiekiem (the geese) untouched
  toczy_sie: { obj: false,   // a trolley nobody pushes: set rolling on a slope it runs down, faster and faster (standing still: its brakes; lying: not)
    think(per) { return per.spad && !per.down && per.v > 0.002 ? { k: 'tocz', ax: per.spad[0], ay: per.spad[1] } : { k: 'stoj' }; } } });   // (once moving: still, it stays)
REAG.def('wozek_sklepowy', { fiz: 'luz', prop: { ...PROP.cart, fr: 0.985, tip: 1 }, rys: 'wozek_sklepowy', gdzie: { na: 'miejsce', ile: [10, 40] }, plansze: 'miejsca', zg: 'Z366', scena: 'reag-wozki',
  reakcja: { pchniecie: 'toczy', uderzenie: [{ prog: 0.015, skutek: 'toczy' }, { prog: 0.16, skutek: 'przewroc' }], spad: 'toczy', auto: { prog: 0.03, skutek: 'zgrzyt' },
    strzal: 'odbij', wybuch: 'przewroc' }, nazwa: 'wózek sklepowy',
  dowod: { pchniecie: 'jedzie', uderzenie: 'jedzie', spad: 'jedzie', auto: 'alarm', strzal: 'jedzie', wybuch: 'lezy' } });
REAG.def('budka_hotdog', { fiz: 'luz', prop: { r: 0.24, m: 0.7, fr: 0.86, e: 0.2, col: '#c83a2a', tip: 1 }, rys: 'budka_hotdog', zg: 'Z385', scena: 'reag-hotdog',
  gdzie: { na: ['miejsce', 'rynek', 'ogrodki', 'park_budka'], ile: [3, 16] }, nazwa: 'budka z hot-dogami',
  reakcja: { uderzenie: [{ prog: 0.04, skutek: 'przewroc' }, { prog: 0.04, skutek: 'rozsyp' }, { prog: 0.04, skutek: 'odfrun' }], strzal: 'rozsyp',
    wybuch: ['przewroc', 'rozsyp', 'odfrun'] },
  dowod: { uderzenie: 'lezy+kielbaski+parasol', strzal: 'kielbaski', wybuch: 'lezy+kielbaski+parasol' } });
REAG.def('parasol', { fiz: 'luz', prop: { r: 0.12, m: 0.03, fr: 0.9, e: 0.3, col: '#d8d2c4' }, rys: 'parasol', gdzie: { na: null, na_czym: ['ctable', 'budka_hotdog'] },
  reakcja: { uderzenie: [{ prog: 0.03, skutek: 'odfrun' }, { prog: PROPS2.fall, skutek: 'przewroc' }], wybuch: ['odfrun', 'przewroc'] }, zg: 'Z385', scena: 'reag-parasole',   // (fall: v249's)
  nazwa: 'parasol kawiarniany', dowod: { uderzenie: 'leci', wybuch: 'leci' } });
REAG.def('kielbaska', { fiz: 'luz', prop: { r: 0.035, m: 0.01, fr: 0.95, e: 0.4, col: '#b8562a' }, rys: 'kielbaska', gdzie: { na: null, z: 'budka_hotdog' },
  reakcja: { uderzenie: { prog: 0.15, skutek: 'rozgniec' }, strzal: 'rozgniec', wybuch: 'rozgniec' }, zg: 'Z385', scena: 'reag-hotdog', nazwa: 'kiełbaska',
  dowod: { uderzenie: 'plama', strzal: 'plama', wybuch: 'plama' } });
REAG.def('trampolina', { fiz: 'stala', r: 0.38, sila: 0.16, rys: 'trampolina', gdzie: { na: 'ogrodek', gestosc: 0.16, ile: [3, 60] }, skoczkowie: [0.35, 1, 1],
  reakcja: { wejscie: 'wyrzut', auto: 'wyrzut', strzal: 'przebij', wybuch: 'przebij' }, zg: 'Z385', scena: 'reag-trampolina', nazwa: 'trampolina',
  dowod: { wejscie: 'w_gore', auto: 'skok', strzal: 'dziura', wybuch: 'dziura' } });
REAG.def('zamek_dmuchany', { fiz: 'stala', r: 0.85, ksztalt: 'kwadrat', sila: 0.2, rys: 'zamek_dmuchany', gdzie: { na: 'park', ile: [1, 2] }, skoczkowie: [1, 3, 4],
  reakcja: { wejscie: 'wyrzut', auto: 'wyrzut', strzal: 'pek', wybuch: 'pek' }, zg: 'Z385', scena: 'reag-zamek', nazwa: 'dmuchany zamek',
  dowod: { wejscie: 'w_gore', auto: 'skok', strzal: 'pek', wybuch: 'pek' } });
if (REAG.on) { Object.assign(PROP.footPush, { wozek_sklepowy: 0.8, budka_hotdog: 0.08, parasol: 0.6 }); PROP.kicked.push('kielbaska'); PROP.ctable.rg = 1; }
NETF.add({ key: 'rq', at: 'shared', on: (W) => !!W.reag,   // D606: what the reactions changed — torn, spilled, flying (in his view), stations not as built, flocks up
  of: (W, id, c) => { const S = W.reag, r2 = (v) => Math.round(v * 100) / 100;
    return [Object.keys(S.torn).map(Number), Object.keys(S.spill).map(Number), S.fly.filter((f) => c.near(f.x, f.y)).map((f) => [r2(f.x), r2(f.y), r2(f.z), Math.round(f.h), f.v]),
      Object.entries(S.st).map(([i, s]) => [+i, s.n, s.pek, s.dziura]), Object.entries(S.ptaki).map(([i, s]) => [+i, s.t0, r2(s.ux), r2(s.uy), s.l0 || 0, ...(s.ox || s.oy || s.lx || s.ly || s.samo ? [s.ox || 0, s.oy || 0, s.lx || 0, s.ly || 0, s.samo || 0] : [])])]; },
  apply: (W, d) => { if (!Array.isArray(d) || d.length < 5) return; const S = reagSt(W), ok = (L) => (Array.isArray(L) ? L : []);
    S.torn = Object.fromEntries(ok(d[0]).map((i) => [i, 1])); S.spill = Object.fromEntries(ok(d[1]).map((i) => [i, 1]));
    S.fly = ok(d[2]).filter(Array.isArray).map(([x, y, z, h, v]) => ({ x, y, z, h, v, vx: 0, vy: 0, vz: 0, w: 0, t0: W.cycle }));
    S.st = Object.fromEntries(ok(d[3]).filter(Array.isArray).map(([i, n, pek, dz]) => [i, { n: n | 0, pek: pek | 0, dziura: dz | 0, t: W.cycle }]));
    S.ptaki = Object.fromEntries(ok(d[4]).filter(Array.isArray).map(([i, t0, ux, uy, l0, ox, oy, lx, ly, samo]) => [i, { t0, ux, uy, l0, ...(ox != null ? { ox, oy, lx, ly, samo } : {}) }])); } });   // (Z520: where from, where to)
// Z366 / Z377 (D605): the trolley as a part of an object definition — „jak wózek inwalidzki”: objdef.js's rekwizyt gets `wozek_sklepowy` (a person
// pushing a trolley ahead of him — view_reakcja.js), its catalogue a homeless man with his trolley (from the tape: the GM's obj.spawn); killed,
// he falls and the trolley rolls on (objstep.js objFall through OBJREK — a reacting thing of this table)
if (REAG.on) { OBJDEF.S.wyglad.rekwizyt[1].push('wozek_sklepowy'); OBJREK.wozek_sklepowy = 'wozek_sklepowy';
  const D = odefMake({ id: 'bezdomny', nazwa: 'bezdomny z wózkiem', wyglad: { baza: 'pieszy', postawa: 'stoi', rekwizyt: 'wozek_sklepowy', kolory: ['#c9d2d8', '#5a4a3a'], skala: 1 },
    ruch: { rodzaj: 'kola_wolne', vmax: 0.03, przysp: 0.0015, skret: 8, kraweznik: 'obnizenia' }, zachowanie: { mozg: 'kolumna', siec: 'chodnik', odstep: 0.8 },
    cechy: { panika: 0.2 }, cialo: { hp: 1, masa: 0.25, po_smierci: 'rekwizyt' } }).def;
  OBJDEF.CAT.bezdomny = D; OBJDEF.byDig[D.dig] = D; }
