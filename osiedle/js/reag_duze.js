// @furki rank=906 core
// @furki export=DUZE,DUZEROWS,DUZESK,DUZENA,duzeFix,duzeStan,duzeStoi,stepDuze,duzeShot,duzeBlast,duzePunch,duzeHook,duzeMapa
// @furki switch=REAGD url=reagd default=on z=Z374,Z375,Z376 d=D1310 v=v271 — REAGD=0: no bazaar on the market (stalls, kiosks, their sellers), no building site at
// @furki switch=REAGD — the cement works (scaffolding over the pavement, the tower crane and its load), no petrol pumps by the car wash; the board as v270
// furki — M5 „Rzeczy reagujące”, the big ones (Michał 22.12 01:17: „Przyjmuję też wszystkie twoje pomysły!” — docs/plan-2212.md, rows Z374 „bazar:
// kioski i szczęki — przewróć, łup, awantura”, Z375 „plac budowy: zawalenie rusztowania, zrzut ładunku z dźwigu”, Z376 „stacja benzynowa z
// dystrybutorem, który wybucha (myjnia już jest)”; zreag v271, D1310–D1314, OWN). A big reacting thing is ONE ROW of DUZE (DUZE.def), the
// sister table of reakcja.js's REAG (the same stimuli's names; REAG's rows stay as mech_rzeczy_test knows them — D1310):
//   ksztalt  — its footprint: [half length, half depth] along its heading h (a box; cars meet it as a row of circles along its length);
//   gdzie    — the name of its placing rule (DUZENA: bazar — the market square's north and south strips; budowa — the cement works' yard by the
//              works street; stacja — the car wash's lot), its numbers (ile);
//   reakcja  — stimulus → effects (DUZESK): uderzenie (a car's blow over `prog`), cios (fists: `ile` blows), strzal (`ile` bullets), wybuch (a blast
//              in reach), ogien (fire next to it: a burning car, a burning person, a burning pool), czas (the crane: its load slips every `co` steps
//              while somebody is near and the hook is over the ground); the effects: przewroc (it goes over, the way of the blow), lup (its till
//              and its goods spill: coins you pick up and people run for, sometimes a weapon), awantura (its seller jumps out — fists at you, or the
//              phone to the police), zawal (the scaffolding falls across the pavement and the street: whoever is under it, planks and poles),
//              zrzuc (the crane's load falls: whatever is under it crushed, bricks), wybuch (a fireball — weapons.js blast, the car at the pump with
//              it — a burning pool, the next pump's fuse, the attendant runs);
//   dowod    — what each stimulus must give (mech_duze_test.js asks every row for every stimulus it names), scena, zg.
// The sellers and the attendant are drawn from the thing's state (view_reag_duze.js) — made people (reakcja.js reagPed) only when they jump out.
// State: W.duze (made by the first reaction — none: no field, the golden traces) { st: { i → { s, t, a, n, f, x, y } }, ogien: [[x, y, r, t0]] };
// s — 'lez' (over), 'zaw' (fallen), 'zrz' (the load down), 'bum' (blown up); n — blows or bullets so far; f — a fuse's step. Draws: h32(RND.DUZE)
// only. The network: one shared entry (NETF 'rd') — what is over, fallen, dropped, blown, the fuses, the pools; the coins, crates, people and
// blasts go by their own entries.
const DUZE = { on: typeof REAG === 'object' && REAG.on && !!MAPCAP.city && CITYSW('reagd', typeof FURKI_REAGD !== 'undefined' ? FURKI_REAGD : true), rows: {}, near: 30,
  refill: 120 * 23, ttl: 90 * 23, fall: 10, pool: { r: 0.9, life: 25 * 23, hurt: 10 }, bum: { r: 1.0, fuse: 11, chain: 6 }, hook: { R: 5.5, A: 70, T: 23 * 40, fall: 12 },
  BODZCE: ['uderzenie', 'cios', 'strzal', 'wybuch', 'ogien', 'czas'],
  def(id, d) {   // a row → d (checked: its stimuli and effects known, its rule named)
    if (!/^[a-z_]{2,20}$/.test(id) || this.rows[id]) throw new Error(`DUZE.def: ${id}`);
    if (!d.ksztalt || typeof d.rys !== 'string' || !d.gdzie || !d.reakcja || !d.dowod || !d.scena || !d.zg || !DUZENA[d.gdzie.na]) throw new Error(`DUZE.def ${id}: fields`);
    for (const [b, s] of Object.entries(d.reakcja)) { if (!this.BODZCE.includes(b)) throw new Error(`DUZE.def ${id}: stimulus ${b}`);
      for (const q of [].concat(s.skutek || s)) if (!DUZESK[q]) throw new Error(`DUZE.def ${id}: effect ${q} of ${b}`); }
    this.rows[id] = d; DUZEROWS.push(id); return d; } };
const DUZEROWS = [];
Object.assign(RND, { DUZE: 121 });   // (rnd.js: each purpose its own stream)
const duzeR = (W, ...k) => u01(h32(RND.DUZE, (W.seed ?? 7) | 0, ...k.map((v) => Math.round(v * 64))));
const duzeH = (x, y, k) => u01(h32(RND.DUZE, Math.round(x * 16), Math.round(y * 16), k));   // (the places: no world's seed — one board, one layout)
function duzeSt(W) { return W.duze || (W.duze = { st: {}, ogien: [] }); }
function duzeStan(W, S) { return (W.duze && W.duze.st[S.i]) || null; }   // (null: standing, whole)
const duzeStoi = (W, S) => { const s = duzeStan(W, S); return !s || !s.s || s.s === 'lup'; };   // (looted, shot through: it still stands)
function duzeSet(W, S, o) { const T = duzeSt(W).st; return (T[S.i] = { ...(T[S.i] || { s: '', t: W.cycle, a: 0, n: 0, f: 0 }), ...o }); }
const duzeWho = (W, V) => (V ? W.players.find((Q) => Q.car === V) || null : null);
// ---- the placing rules: name → [[x, y, h, extra], …] (h: the way it faces — its front, where its seller stands and where it falls)
const DUZENA = {
  bazar: (k) => { if (!CITY.market) return []; const l = zpLot(CITY.market.x, CITY.market.y); if (!l) return []; const mx = (l.x0 + l.x1) / 2, out = [];
    for (const [y, h] of [[l.y0 + PAVE + 0.45, 0], [l.y1 - PAVE - 0.45, 180]]) for (let j = 0; j < 10; j++) { const x = mx + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.95;
      if (x > l.x0 + PAVE + 0.8 && x < l.x1 - PAVE - 0.8) out.push([x, y, h, { pas: h ? 'S' : 'N', j }]); }
    return out.filter((q) => (k === 'kiosk' ? q[3].pas === 'N' && q[3].j >= 3 && q[3].j <= 4 : !(q[3].pas === 'N' && q[3].j >= 3 && q[3].j <= 4))); },
  budowa: (k) => { const Y = typeof CITYWORKS !== 'undefined' && CITYWORKS && CITYWORKS.yards.find((q) => q.kind === 'cement'); if (!Y || !CITY.works) return [];
    const I = Y.in, st = CITY.works.street, north = Math.abs(I.y0 - st) < Math.abs(I.y1 - st), yF = north ? I.y0 : I.y1, s = north ? -1 : 1;   // (the fence on the street)
    const L = Math.min(2.2, (Y.gate[0] - I.x0 - 1) / 2), x = Y.gate[0] - 0.4 - L;   // (the scaffolding: along the fence by the gate, over the pavement)
    if (k === 'rusztowanie') return [[x, yF + s * 0.25, north ? 180 : 0, { L }]];
    return [[x, yF - s * 5, north ? 180 : 0, { s }]]; },   // (the crane: its mast in the yard behind it, the jib swinging over the yard, the fence, the scaffolding)
  stacja: () => { const S = typeof KIT === 'object' && KIT && KIT.wash; if (!S) return []; const x = S.hallX1 + 1.3;
    return [[x, S.y0 - 1.8, 90, { n: 0 }], [x, S.y1 + 1.8, 90, { n: 1 }]]; } };
let DUZEFIX = null;   // the things, once: { i, k, x, y, h, hl, hw, o } (o: the rule's extra)
function duzeFix() {
  if (DUZEFIX) return DUZEFIX; DUZEFIX = []; if (!DUZE.on) return DUZEFIX;
  const near = (typeof PROPS2 === 'object' && PROPS2.on && typeof d2Build === 'function' ? d2Build() : []).map((q) => [q.x, q.y, PROP[q.k].r + 0.1]);
  if (typeof ZPSPOTS !== 'undefined' && ZPSPOTS) for (const [x, y] of [...ZPSPOTS.groups.flatMap((G) => G.pts), ...ZPSPOTS.bins, ...ZPSPOTS.hydrants]) near.push([x, y, 0.3]);
  if (typeof reagFix === 'function') for (const S of reagFix()) near.push([S.x, S.y, S.r + 0.2]);
  for (const id of DUZEROWS) { const R = DUZE.rows[id], [hl, hw] = R.ksztalt; let n = 0;
    for (const [x, y, h, o] of DUZENA[R.gdzie.na](id, R)) { if (n >= R.gdzie.ile[1]) break; const L = (o && o.L) || hl;
      if (!R.gdzie.chodnik && !duzeRoom(x, y, h, L, hw, near)) continue;
      DUZEFIX.push({ i: DUZEFIX.length, k: id, x, y, h, hl: L, hw, o: o || {} }); near.push([x, y, Math.max(L, hw) + 0.15]); n++; } }
  return DUZEFIX; }
function duzeRoom(x, y, h, hl, hw, near) {   // a box of half sizes hl × hw at (x, y) turned h: its corners and middle on the lot, off the pavement, clear
  const a = h * D2R, c = Math.cos(a), s = Math.sin(a), pts = [[0, 0], [hl, hw], [-hl, hw], [hl, -hw], [-hl, -hw]].map(([u, w]) => [x + u * c + w * s, y - u * s + w * c]);
  if (pts.some(([px, py]) => !d2OK(px, py, 0.05, [], {}))) return false;
  return !near.some(([qx, qy, r]) => Math.hypot(qx - x, qy - y) < r + Math.max(hl, hw)); }
function duzeCircles(S) {   // the box as circles along its length (the cars' contact)
  const n = Math.max(1, Math.round(S.hl / S.hw)), a = S.h * D2R, ux = Math.cos(a), uy = -Math.sin(a), out = [];
  for (let k = 0; k < n; k++) { const u = n === 1 ? 0 : -S.hl + S.hw + (2 * (S.hl - S.hw)) * k / (n - 1); out.push([S.x + ux * u, S.y + uy * u]); }
  return out; }
const duzeIn = (S, x, y, m = 0) => { const a = S.h * D2R, dx = x - S.x, dy = y - S.y, u = dx * Math.cos(a) - dy * Math.sin(a), w = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(u) < S.hl + m && Math.abs(w) < S.hw + m; };
const duzeFront = (S) => [Math.sin(S.h * D2R), Math.cos(S.h * D2R)];   // (its front: h, as a car's heading)
// ---- the effects: (W, S — the thing, o — { ix, iy, P (the culprit or null), why, u }) — each a few lines, the rows name them
function duzeLoot(W, S, o) {   // the till and the goods: coins (the busker's coins: picked up by walking over them, people run for them), a crate's weapon
  const R = DUZE.rows[S.k], L = R.lup, d = Math.hypot(o.ix || 0, o.iy || 0) || 1, [fx, fy] = o.ix || o.iy ? [o.ix / d, o.iy / d] : duzeFront(S);
  for (let k = 0; k < L.monety; k++) { const a = Math.atan2(fx, fy) + (duzeR(W, S.i, k, 1) - 0.5) * 2.4, sp = 0.03 + duzeR(W, S.i, k, 2) * 0.05;
    const q = addProp(W, 'coin', S.x + fx * 0.3, S.y + fy * 0.3); q.vx = Math.sin(a) * sp; q.vy = Math.cos(a) * sp; q.lup = L.wart; q.t0 = W.cycle; }
  for (const [kind, n] of L.towar || []) for (let k = 0; k < n; k++) { const a = duzeR(W, S.i, k, 3) * 6.283, q = addProp(W, kind, S.x + Math.sin(a) * 0.2, S.y + Math.cos(a) * 0.2);
    q.vx = fx * 0.04 + Math.sin(a) * 0.03; q.vy = fy * 0.04 + Math.cos(a) * 0.03; q.t0 = W.cycle; q.lup = 0; }
  if (duzeR(W, S.i, W.cycle, 4) < L.bron) W.crates.push({ x: S.x + fx * 0.5, y: S.y + fy * 0.5, type: typeof crateDraw === 'function' ? crateDraw(duzeR(W, S.i, 5)) : 'pistol', st: 'item', t: 0 });
  let g = 0; for (const p of W.peds) if (g < 6 && ['walk', 'idle', 'chat', 'gawk', 'cross', 'sit'].includes(p.mode) && !p.cop && !p.role && Math.hypot(p.x - S.x, p.y - S.y) < 7
    && duzeR(W, p.pid ?? 0, S.i, 6) < 0.6) { request(W, p, 'grab'); p.coin = null; g++; }
  W.sfx.push({ type: 'coin', vol: 1, pan: 0 }); event(W, 'hit', `${R.nazwa}: kasa i towar na bruku${g ? ` — ${g} ${g > 1 ? 'ludzi rzuca się' : 'ktoś rzuca się'} plądrować` : ''}!`); }
function duzeRow(W, S, o) {   // the seller jumps out: his fists at the culprit, or the phone — the police (a crushed kiosk: he is dead in it)
  const R = DUZE.rows[S.k], [fx, fy] = duzeFront(S), p = reagPed(W, S.x + fx * (S.hw + 0.25), S.y + fy * (S.hw + 0.25), S.i); duzeSet(W, S, { sp: 1 });
  if (o.u > R.zgniot) { kill(W, p, null, `${R.sprzedawca} zgnieciony w budzie`, { burst: [S.x, S.y] }, o.P || false); return; }
  const fight = o.P && duzeR(W, S.i, W.cycle, 7) < R.bije;
  if (fight) { startBrawl(W, p, o.P); event(W, 'hit', `${R.sprzedawca}: „${R.krzyk[0]}” — rzuca się na Ciebie z pięściami!`, o.P.id); }
  else { request(W, p, 'panic'); p.timer = 120; p.from = [S.x, S.y]; W.sfx.push({ type: 'scream', x: p.x, y: p.y });
    if (o.P) { crimeUp(W, o.P, 'awantura na bazarze', `${R.sprzedawca} dzwoni na policję`, false); event(W, 'hit', `${R.sprzedawca}: „${R.krzyk[1]}” — dzwoni po policję`, o.P.id); }
    else event(W, 'hit', `${R.sprzedawca} ucieka z wrzaskiem`); } }
function duzeHurt(W, inF, P, how, kill0) {   // everyone inF(x, y, margin): people killed (kill0, else half of them) or knocked down, players on foot hurt, cars dented once
  for (const p of W.peds) { if (['dead', 'gone', 'carried'].includes(p.mode) || !inF(p.x, p.y, 0.06)) continue;
    if (kill0 || duzeR(W, p.pid ?? 0, W.cycle, 12) < 0.5) kill(W, p, null, how, { burst: [p.x, p.y] }, P || false); else { request(W, p, 'down'); p.timer = 60; p.walking = false; } }
  for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || !inF(f.x, f.y, 0.06)) continue; Q.hp = Math.max(0, (Q.hp ?? 100) - (kill0 ? 100 : 40));
    f.down = 50; f.walking = false; if (Q.hp <= 0) playerDies(W, how, Q); else event(W, 'knock', `${how} — ledwo żyjesz`, Q.id); }
  for (const V of W.veh) if (V.state !== 'wreck' && !V.air && inF(V.st.x, V.st.y, V.t.L / 2)) { V.dmg = Math.min(1, (V.dmg || 0) + (kill0 ? 0.7 : 0.35)); alarm(W, V);
    if (V.dmg >= 1) explode(W, V, 'crash', P || false); else V.st.v *= 0.4; } }
function duzeBits(W, kind, n, x0, y0, x1, y1, k) {   // planks, poles, bricks strewn over a stretch (from x0, y0 towards x1, y1)
  for (let j = 0; j < n; j++) { const t = duzeR(W, k, j, 8), s = (duzeR(W, k, j, 9) - 0.5) * 0.8, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    const q = addProp(W, kind, x0 + dx * t - dy / d * s, y0 + dy * t + dx / d * s, duzeR(W, k, j, 10) * 360); q.vx = dx / d * 0.02; q.vy = dy / d * 0.02; q.t0 = W.cycle; } }
const DUZESK = {
  przewroc: (W, S, o) => { const d = Math.hypot(o.ix || 0, o.iy || 0); duzeSet(W, S, { s: 'lez', t: W.cycle, a: d > 1e-6 ? Math.atan2(o.ix, o.iy) / D2R : S.h + 180 });
    W.sfx.push({ type: 'knock', x: S.x, y: S.y }); W.shake = Math.max(W.shake || 0, 4); wstrzas(W, 4, S); },
  lup: (W, S, o) => { if (duzeStan(W, S) && duzeStan(W, S).lup) return; duzeSet(W, S, { lup: 1, s: (duzeStan(W, S) || {}).s || 'lup', t: W.cycle }); duzeLoot(W, S, o); },
  awantura: (W, S, o) => { if (!(duzeStan(W, S) && duzeStan(W, S).sp)) duzeRow(W, S, o); },
  zawal: (W, S, o) => { duzeSet(W, S, { s: 'zaw', t: W.cycle, a: S.h, P: o.P ? o.P.id : null });
    W.sfx.push({ type: 'boom', x: S.x, y: S.y }); event(W, 'hit', 'rusztowanie się wali na chodnik i jezdnię!'); },
  zrzuc: (W, S, o) => { const [x, y] = duzeHook(W, S); duzeSet(W, S, { s: 'zrz', t: W.cycle, x, y, P: o.P ? o.P.id : null }); W.sfx.push({ type: 'knock', x, y });
    event(W, 'hit', o.why === 'czas' ? 'na budowie pęka lina dźwigu — ładunek spada!' : 'ładunek z dźwigu leci w dół!'); },
  wybuch: (W, S, o) => { const s = duzeStan(W, S); if (s && s.s === 'bum') return;
    if (!o.teraz) { if (!(s && s.f)) duzeSet(W, S, { f: W.cycle + (o.why === 'wybuch' ? DUZE.bum.fuse : o.why === 'ogien' ? 23 : 1), P: o.P ? o.P.id : null });   // (a fuse: next step,
      if (o.why === 'ogien') W.sfx.push({ type: 'hiss', x: S.x, y: S.y }); return; }   // the chain's 11 steps, fire's hissing second)
    duzeSet(W, S, { s: 'bum', t: W.cycle, f: 0 }); const T = duzeSt(W); T.ogien.push([S.x, S.y, DUZE.pool.r, W.cycle]); while (T.ogien.length > 6) T.ogien.shift();
    W.flashes.push({ x: S.x, y: S.y, r: 4.2, a: 1, t: 22 }); const P = o.P || false; blast(W, S.x, S.y, DUZE.bum.r, P);
    for (const V of W.veh) if (V.state !== 'wreck' && Math.hypot(V.st.x - S.x, V.st.y - S.y) < 2.4) igniteCar(W, V, P);
    event(W, 'kill', 'dystrybutor wybucha — kula ognia nad stacją!');
    for (const U of duzeFix()) if (U.k === S.k && U !== S && Math.hypot(U.x - S.x, U.y - S.y) < DUZE.bum.chain && duzeStoi(W, U)) DUZESK.wybuch(W, U, { why: 'wybuch', P: P || null });
    if (!T.prac) duzeAttendant(W, S); } };
function duzeAttendant(W, S) {   // the station's attendant (drawn by its first pump) runs, screaming — on fire when the ball reached him
  const T = duzeSt(W), A = duzeAttAt(S); T.prac = W.cycle; const p = reagPed(W, A[0], A[1], S.i + 50); if (!p) return;
  if (duzeR(W, S.i, W.cycle, 11) < 0.5 && typeof SKUTEK === 'object' && SKUTEK.pal) SKUTEK.pal.na(W, p, {}); else { request(W, p, 'panic'); p.timer = 200; p.from = [S.x, S.y]; }
  event(W, 'hit', 'pracownik stacji ucieka z krzykiem: „Wszystko wyleci w powietrze!”'); }
function duzeAttAt(S) {   // where the attendant stands: by the first pump, towards the hall (view_reag_duze.js draws him there)
  const U = duzeFix().find((q) => q.k === 'dystrybutor' && q.o.n === 0) || S; return [U.x - 0.85, U.y - 0.55]; }
function duzeHook(W, S) {   // the crane's hook over the ground now: its jib swings ±A° round the street's way, a pure function of the step
  const t = W.cycle || 0, a = (S.h + DUZE.hook.A * Math.sin(6.283 * ((t + S.i * 97) % DUZE.hook.T) / DUZE.hook.T)) * D2R;
  return [S.x + Math.sin(a) * DUZE.hook.R, S.y + Math.cos(a) * DUZE.hook.R]; }
function duzeDo(W, S, b, o) {   // a stimulus on a thing: its row's effects (a count first, for fists and bullets)
  const R = DUZE.rows[S.k], L = R.reakcja[b]; if (!L || !DUZE.on) return false; const s = duzeStan(W, S);
  if (!duzeStoi(W, S)) return false;   // (over, fallen, dropped, blown: nothing more till it is back)
  if (L.ile) { const n = ((s && s.n) || 0) + 1; duzeSet(W, S, { n }); if (n < L.ile) { W.sfx.push({ type: 'knock', x: S.x, y: S.y }); return true; } }
  if (L.prog != null && (o.u || 0) <= L.prog) return false;
  for (const k of [].concat(L.skutek || L)) DUZESK[k](W, S, { ...o, why: b }); return true; }
// ---- the stimuli's ways in: cars (here, each step), fists (weapons.js punch), bullets (reakcja.js reagShot), blasts (reakcja.js reagBlast), fire, time
function duzeCars(W, S) {   // a car into a thing: over its row's threshold — its effects; under it the car is held off (a standing box)
  for (const V of W.veh) { if (V.air || V.sinkT != null || V.t.boat || Math.abs(V.st.x - S.x) > S.hl + V.t.L || Math.abs(V.st.y - S.y) > S.hl + V.t.L) continue;
    const ob = obb(V); for (const [cx, cy] of duzeCircles(S)) { const c = pedContact(W, V, ob, { x: cx, y: cy, rad: S.hw, vx: 0, vy: 0 }); if (!c) continue;
      const [vx, vy] = velOf(V.st), P = duzeWho(W, V);
      if (c.u > 0.005 && duzeDo(W, S, 'uderzenie', { ix: vx, iy: vy, u: c.u, P, V })) { setVel(V.st, vx * 0.6, vy * 0.6); return true; }
      if (!duzeStoi(W, S)) return false;
      V.st.x -= c.n[0] * c.depth; V.st.y -= c.n[1] * c.depth; if (c.u > 0) setVel(V.st, vx - c.n[0] * c.u * 1.3, vy - c.n[1] * c.u * 1.3); return false; } }
  return false; }
function duzePunch(W, f, P) {   // weapons.js punch: a fist or a shoe on a thing in reach
  if (!DUZE.on) return; const x = P.foot.x + f[0] * 0.25, y = P.foot.y + f[1] * 0.25;
  for (const S of duzeFix()) if (duzeIn(S, x, y, 0.12)) { duzeDo(W, S, 'cios', { ix: f[0] * 0.03, iy: f[1] * 0.03, u: 0.03, P }); return; } }
function duzeShot(W, s) {   // reakcja.js reagShot: a bullet into a thing stops in it (true)
  if (!DUZE.on) return false;
  for (const S of duzeFix()) { if (!duzeIn(S, s.x, s.y, S.k === 'dzwig' ? 0.05 : 0) || !sameZ(s.z, groundZ(S.x, S.y))) continue; const P = W.players.find((Q) => Q.id === s.pid) || null;
    duzeDo(W, S, 'strzal', { ix: s.vx, iy: s.vy, u: 0.03, P }); W.sparks.push({ x: s.x, y: s.y, vx: 0, vy: 0, t: 0 }); return true; }
  return false; }
function duzeBlast(W, x, y, r, P) {   // reakcja.js reagBlast: the things in reach (the box's nearest point)
  if (!DUZE.on) return; for (const S of duzeFix()) { const [cx, cy] = duzeCircles(S).reduce((b, q) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? q : b));
    const d = Math.hypot(cx - x, cy - y); if (d < 2.5 * r + S.hw) duzeDo(W, S, 'wybuch', { ix: (cx - x) / (d || 1) * 0.1, iy: (cy - y) / (d || 1) * 0.1, u: 0.1, P: P || null }); } }
function duzeAnyFire(W) {   // v285a (D2917, zport_cost at the start): a burning pool, car or person anywhere — none: duzeFireNear is false for every thing
  const T = W.duze; return !!(T && T.ogien.length) || W.veh.some((V) => V.onFire > 0 || V.flameT > 0 || V.burnT > 0) || W.peds.some((p) => p.mode === 'burning'); }
function duzeFireNear(W, S) {   // a burning car, a burning person, a burning pool next to it
  const T = W.duze; if (T && T.ogien.some(([x, y, r, t0]) => W.cycle - t0 < DUZE.pool.life && Math.hypot(x - S.x, y - S.y) < r + 0.6 && Math.hypot(x - S.x, y - S.y) > 0.05)) return true;
  if (W.veh.some((V) => (V.onFire > 0 || V.flameT > 0 || V.burnT > 0) && Math.hypot(V.st.x - S.x, V.st.y - S.y) < 0.6 + V.t.L / 2)) return true;
  return W.peds.some((p) => p.mode === 'burning' && Math.hypot(p.x - S.x, p.y - S.y) < 0.5); }
function stepPools(W) {   // the burning pools: people in them burn, cars catch fire, a player on foot is scorched
  const T = W.duze; if (!T || !T.ogien.length) return; T.ogien = T.ogien.filter(([, , , t0]) => W.cycle - t0 < DUZE.pool.life);
  for (const [x, y, r, t0] of T.ogien) { if (W.cycle - t0 < 3) continue;
    for (const p of W.peds) if (!['dead', 'gone', 'carried', 'burning'].includes(p.mode) && Math.hypot(p.x - x, p.y - y) < r) { if (typeof SKUTEK === 'object' && SKUTEK.pal) SKUTEK.pal.na(W, p, {});
      else { request(W, p, 'burning'); p.timer = 60; } }
    for (const V of W.veh) if (V.state !== 'wreck' && !(V.onFire > 0) && Math.hypot(V.st.x - x, V.st.y - y) < r + V.t.W / 2) igniteCar(W, V, null);
    if ((W.cycle - t0) % 10) continue;
    for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || Math.hypot(f.x - x, f.y - y) >= r) continue; Q.hp = Math.max(0, (Q.hp ?? 100) - DUZE.pool.hurt);
      if (Q.hp <= 0) playerDies(W, 'spłonąłeś w płonącej benzynie', Q); else event(W, 'knock', 'parzy! wyjdź z płonącej benzyny', Q.id); } } }
function stepFalls(W, S, s) {   // a scaffold falling, a load falling: its blow when it lands, its bits; whole again after DUZE.refill, out of sight
  const age = W.cycle - s.t, P = s.P != null ? W.players.find((Q) => Q.id === s.P) || null : null;
  if (s.s === 'zaw' && age === DUZE.fall) { const [fx, fy] = duzeFront(S), a = S.h * D2R, ux = Math.cos(a), uy = -Math.sin(a), H = DUZE.rows.rusztowanie.wys;
    const inF = (x, y, m) => { const dx = x - S.x, dy = y - S.y, u = dx * ux + dy * uy, v = dx * fx + dy * fy; return Math.abs(u) < S.hl + m && v > -S.hw - m && v < H + m; };
    duzeHurt(W, inF, P, 'przygniotło rusztowanie', false);
    duzeBits(W, 'deska', 10, S.x - ux * S.hl + fx * 0.3, S.y - uy * S.hl + fy * 0.3, S.x + ux * S.hl + fx * H, S.y + uy * S.hl + fy * H, S.i);
    duzeBits(W, 'rura', 6, S.x + ux * S.hl + fx * 0.3, S.y + uy * S.hl + fy * 0.3, S.x - ux * S.hl + fx * H, S.y - uy * S.hl + fy * H, S.i + 1); W.shake = Math.max(W.shake || 0, 8); wstrzas(W, 8, S); }
  if (s.s === 'zrz' && age === DUZE.hook.fall) { duzeHurt(W, (x, y, m) => Math.hypot(x - s.x, y - s.y) < 0.6 + m, P, 'zmiażdżył cię ładunek z dźwigu', true);
    duzeBits(W, 'cegla', 9, s.x - 0.4, s.y - 0.3, s.x + 0.4, s.y + 0.3, S.i); W.blasts.push({ x: s.x, y: s.y, t: 8 }); W.shake = Math.max(W.shake || 0, 9); wstrzas(W, 9, s);
    W.sfx.push({ type: 'boom', x: s.x, y: s.y });
    for (const U of duzeFix()) if (U.k === 'rusztowanie' && duzeStoi(W, U) && duzeIn(U, s.x, s.y, 0.7)) DUZESK.zawal(W, U, { P }); }   // (the load on the scaffolding: it goes too)
  if (age > DUZE.refill && NEAR.out(W, S.x, S.y, 3)) { delete W.duze.st[S.i]; if (S.k === 'dystrybutor') W.duze.prac = 0; } }
function stepDuze(W, ps) {   // reakcja.js stepReag: the things near a player — the cars' blows, fire by the pumps, the crane's time, the falls, the pools, the coins
  if (!DUZE.on) return; const T = W.duze; let fire = null;   // v285a (D2917): is anything burning at all — asked at the first thing that could catch, asked
  // again after any thing's own effect (a blast, a fall, a blow, its fire) — the same answers as asking every thing
  for (const S of duzeFix()) { if (!ps.some((p) => Math.abs(p.x - S.x) < DUZE.near && Math.abs(p.y - S.y) < DUZE.near)) continue; const R = DUZE.rows[S.k], s = duzeStan(W, S);
    if (s && s.f && W.cycle >= s.f && s.s !== 'bum') { DUZESK.wybuch(W, S, { teraz: true, P: s.P != null ? W.players.find((Q) => Q.id === s.P) || null : null }); fire = null; }
    if (s && s.s) { stepFalls(W, S, s); fire = null; if (s.s !== 'lup') continue; }
    if (duzeCars(W, S)) fire = null;
    if (R.reakcja.ogien && !(s && s.f) && (fire != null ? fire : (fire = duzeAnyFire(W))) && duzeFireNear(W, S)) { duzeDo(W, S, 'ogien', { P: null }); fire = null; }
    if (R.reakcja.czas && (W.cycle + S.i * 131) % R.reakcja.czas.co === 0 && ps.some((p) => Math.hypot(p.x - S.x, p.y - S.y) < 16)) { const [hx, hy] = duzeHook(W, S);
      if (!fixedNear(hx - 0.3, hy - 0.3, hx + 0.3, hy + 0.3).some((F) => F.kind === 'building' && hx > F.x0 && hx < F.x1 && hy > F.y0 && hy < F.y1)) { duzeDo(W, S, 'czas', { P: null }); fire = null; } } }
  stepPools(W);
  if (T) for (const P of W.players) if (P.foot && !P.dead) for (const q of W.props) if (q.kind === 'coin' && q.lup && !q.gone && Math.hypot(q.x - P.foot.x, q.y - P.foot.y) < 0.16) {
    q.gone = true; P.money = (P.money || 0) + q.lup; W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id }); event(W, 'door', `łup z bazaru · masz ${P.money} zł`, P.id); }
  if (T) for (const q of W.props) if ((q.kind === 'deska' || q.kind === 'rura' || q.kind === 'cegla' || (q.kind === 'coin' && q.lup)) && !q.gone && W.cycle - (q.t0 || 0) > DUZE.ttl
    && NEAR.out(W, q.x, q.y)) q.gone = true; }
Object.assign(PROP, { deska: { r: 0.14, m: 0.08, fr: 0.86, e: 0.2, col: '#b8925a', rg: 1 }, rura: { r: 0.12, m: 0.1, fr: 0.9, e: 0.3, col: '#9aa3aa', rg: 1 },
  cegla: { r: 0.05, m: 0.04, fr: 0.84, e: 0.2, col: '#a84a32', rg: 1 } });
// ---- the rows (Z374, Z375, Z376)
DUZE.def('szczeka', { ksztalt: [0.34, 0.22], rys: 'szczeka', gdzie: { na: 'bazar', ile: [3, 20] }, zg: 'Z374', scena: 'reag-bazar', nazwa: 'szczęka',
  sprzedawca: 'handlarz ze szczęk', krzyk: ['Ty bandyto, a kto mi za to zapłaci?!', 'Panie władzo, demolują bazar!'], bije: 0.6, zgniot: 0.2,
  lup: { monety: 6, wart: 2, towar: [['melon', 2], ['trash', 3]], bron: 0.15 },
  reakcja: { uderzenie: { prog: 0.03, skutek: ['przewroc', 'lup', 'awantura'] }, cios: { ile: 3, skutek: ['przewroc', 'lup', 'awantura'] }, strzal: { ile: 4, skutek: ['lup', 'awantura'] },
    wybuch: ['przewroc', 'lup', 'awantura'] },
  dowod: { uderzenie: 'lezy+lup+sprzedawca', cios: 'lezy+lup+sprzedawca', strzal: 'lup+sprzedawca', wybuch: 'lezy+lup+sprzedawca' } });
DUZE.def('kiosk', { ksztalt: [0.36, 0.3], rys: 'kiosk', gdzie: { na: 'bazar', ile: [1, 2] }, zg: 'Z374', scena: 'reag-kiosk', nazwa: 'kiosk',
  sprzedawca: 'kioskarka', krzyk: ['Chuliganie jeden, ja ci dam!', 'Halo, policja? Kiosk mi przewrócili!'], bije: 0.5, zgniot: 0.22,
  lup: { monety: 12, wart: 5, towar: [['trash', 6]], bron: 0.5 },
  reakcja: { uderzenie: { prog: 0.07, skutek: ['przewroc', 'lup', 'awantura'] }, cios: { ile: 6, skutek: ['przewroc', 'lup', 'awantura'] }, strzal: { ile: 6, skutek: ['lup', 'awantura'] },
    wybuch: ['przewroc', 'lup', 'awantura'] },
  dowod: { uderzenie: 'lezy+lup+sprzedawca', cios: 'lezy+lup+sprzedawca', strzal: 'lup+sprzedawca', wybuch: 'lezy+lup+sprzedawca' } });
DUZE.def('rusztowanie', { ksztalt: [4, 0.25], rys: 'rusztowanie', gdzie: { na: 'budowa', ile: [1, 1], chodnik: true }, zg: 'Z375', scena: 'reag-rusztowanie', nazwa: 'rusztowanie',
  wys: 1.6, reakcja: { uderzenie: { prog: 0.045, skutek: 'zawal' }, cios: { ile: 8, skutek: 'zawal' }, wybuch: 'zawal' },
  dowod: { uderzenie: 'zawal+ranni+deski', cios: 'zawal+ranni+deski', wybuch: 'zawal+ranni+deski' } });
DUZE.def('dzwig', { ksztalt: [0.22, 0.22], rys: 'dzwig', gdzie: { na: 'budowa', ile: [1, 1] }, zg: 'Z375', scena: 'reag-dzwig', nazwa: 'dźwig',
  reakcja: { uderzenie: { prog: 0.06, skutek: 'zrzuc' }, strzal: { ile: 3, skutek: 'zrzuc' }, wybuch: 'zrzuc', czas: { co: 23 * 75, skutek: 'zrzuc' } },
  dowod: { uderzenie: 'ladunek+zmiazdzony', strzal: 'ladunek+zmiazdzony', wybuch: 'ladunek+zmiazdzony', czas: 'ladunek+zmiazdzony' } });
DUZE.def('dystrybutor', { ksztalt: [0.12, 0.08], rys: 'dystrybutor', gdzie: { na: 'stacja', ile: [2, 2] }, zg: 'Z376', scena: 'reag-stacja', nazwa: 'dystrybutor',
  reakcja: { uderzenie: { prog: 0.035, skutek: 'wybuch' }, strzal: { ile: 3, skutek: 'wybuch' }, wybuch: 'wybuch', ogien: 'wybuch' },
  dowod: { uderzenie: 'wybuch+auto+plama', strzal: 'wybuch+auto+plama', wybuch: 'wybuch+lancuch', ogien: 'wybuch' } });
function duzeMapa() {   // view_mapa_dane.js mapaFixed: the bazaar, the building site, the petrol station — one mark each
  if (!DUZE.on) return []; const F = duzeFix(), out = [], at = (k) => F.filter((S) => S.k === k), mid = (L) => [L.reduce((s, S) => s + S.x, 0) / L.length, L.reduce((s, S) => s + S.y, 0) / L.length];
  const B = [...at('szczeka'), ...at('kiosk')], Bu = [...at('rusztowanie'), ...at('dzwig')], St = at('dystrybutor');
  if (B.length) out.push(['bazar', 'bazar', ...mid(B)]); if (Bu.length) out.push(['budowa', 'plac budowy', ...mid(Bu)]); if (St.length) out.push(['stacja_paliw', 'stacja benzynowa', ...mid(St)]);
  return out; }
NETF.add({ key: 'rd', at: 'shared', on: (W) => !!W.duze,   // D1314: what the big things are now — over, fallen, dropped, blown, fuses, sellers out; the burning pools
  of: (W) => { const T = W.duze, r2 = (v) => Math.round(v * 100) / 100;
    return [Object.entries(T.st).map(([i, s]) => [+i, s.s, s.t, Math.round(s.a || 0), s.n | 0, s.f | 0, r2(s.x || 0), r2(s.y || 0), s.lup | 0, s.sp | 0]),
      T.ogien.map(([x, y, r, t0]) => [r2(x), r2(y), r2(r), t0]), T.prac | 0]; },
  apply: (W, d) => { if (!Array.isArray(d) || d.length < 2) return; const T = duzeSt(W), ok = (L) => (Array.isArray(L) ? L.filter(Array.isArray) : []);
    T.st = Object.fromEntries(ok(d[0]).map(([i, s, t, a, n, f, x, y, lup, sp]) => [i, { s: s || '', t: t | 0, a: +a || 0, n: n | 0, f: f | 0, x: +x || 0, y: +y || 0, lup, sp }]));
    T.ogien = ok(d[1]).map(([x, y, r, t0]) => [+x, +y, +r, t0 | 0]); T.prac = d[2] | 0; } });
