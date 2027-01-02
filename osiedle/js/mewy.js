// @furki rank=1115 core
// @furki export=MEWY,mewyDodaj,mewyStada,mewyNalot,mewyStep,mewyAuto,mewyPub,mewyApply
// @furki switch=MEWY url=mewy default=on z=Z514 d=D2618 v=v281 — MEWY=0: the gulls only fly up from noise as in v280 — no raid on the one who drove
// @furki switch=MEWY — through their flock or shot by it, none on a walker by the beach (no W.mewy, no op mewy.nalot)
// furki — Z514 part 4 (Michał 31.12 02:18 „Zgadzam się na twoje mechaniki”, and „niech rzeczy dzieją się same”; v281l, D2618–D2620, OWN): the
// gulls' raid on the promenade and the beach. The flocks are ptaki.js's (M5's row `ptaki`, its gull flocks on the ground by the sea — read
// only, nothing of theirs changed: they still fly up from the same noise); this module adds what they do when wronged. A human player's car
// through a ground gull flock at speed (one of them under the wheels: feathers, a body) or his shot within MEWY.strzal b of one — the whole
// flock goes for HIM: MEWY.n gulls circle over him and dive in turns, every MEWY.dziob steps a peck (on foot: MEWY.hp of health, never below
// MEWY.min — they peck, they do not kill; in a car: on the roof, the noise only), screaming. It ends after MEWY.czas s, or when he is MEWY.daleko
// b from their flock (they let him go), or dead. On its own (the uncle's event): the automat (mgAutoStep → MGRZADKIE) looks every MEWY.co s,
// one draw a window (its own stream, no W.R), and sends a ground gull flock near a player at a walker by it in his frame — a gull after his
// kebab: the walker runs, screaming, the birds over him; the uncle says his word (mg_reakcje.js row reak_mewy). One raid at a time. Network:
// the frame's 'mq' (where, till when) — the guest draws the birds. Drawn by view_mewy.js. Scenes: ?scena=mewy-nalot, ?scena=mewy-zemsta.
const MEWY = { on: CITYSW('mewy', typeof FURKI_MEWY !== 'undefined' ? FURKI_MEWY : true), cps: 23, n: 7, czas: 12, dziob: 28, hp: 6, min: 10,
  v: 0.05, strzal: 4, daleko: 16, krzyk: 37, co: 110, p: 0.5, start: 60, blisko: 5, zasieg: 10, plaza: [0.2, 0.5, 0.8], szukaj: 8 };   // (czas, co, start: s; dziob, krzyk: steps; b)
Object.assign(RND, { MEWY: 263 });   // (rnd.js: each purpose its own stream)
function mewyDodaj(L) {   // ptaki.js PTAKI.dodaj: gull flocks of the board's own data — on its beach's sand (CITY.beach: the shore and the land side
  // back, the middles of their pairs), by its promenade (CITY.deptak) — each where ptaki.js puts a ground flock (inside a lot, off its pavement ring,
  // dry; mech_rzeczy_test's rule), clear of anything built, 3 b from any other: the nearest such spot within MEWY.szukaj b of the data’s point
  if (!MEWY.on || !REAG.on) return; const R = REAG.rows.ptaki;
  const ok = (x, y) => { const l = zpLot(x, y); return !!l && !inWater(x, y) && (l.rural || Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) >= PAVE + 0.55)
    && !L.some((q) => Math.hypot(q.x - x, q.y - y) < 3) && !fixedNear(x - 0.6, y - 0.6, x + 0.6, y + 0.6).some((F) => x > F.x0 - 0.6 && x < F.x1 + 0.6 && y > F.y0 - 0.6 && y < F.y1 + 0.6); };
  const put = (x0, y0, k) => { for (let r = 0; r <= MEWY.szukaj; r += 0.5) for (let j = 0; j < (r ? 12 : 1); j++) { const x = x0 + Math.cos(j * Math.PI / 6) * r, y = y0 + Math.sin(j * Math.PI / 6) * r;
    if (!ok(x, y)) continue; L.push({ i: L.length, x, y, z: 0, n: R.n[0] + Math.floor(reagH(x, y, 30 + k) * (R.n[1] - R.n[0] + 1)), gat: 'mewa', roof: null, r: 0.55, mewy: k }); return true; }
    return false; };
  const B = Array.isArray(CITY.beach) ? CITY.beach : [], h = Math.floor(B.length / 2);
  for (const j of MEWY.plaza) { const i = Math.floor(h * j); if (i >= h) continue; const a = B[i], b = B[B.length - 1 - i]; put((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1); }
  const D = CITY.deptak; if (D && Number.isFinite(D.x) && Number.isFinite(D.y0)) for (const j of [0.5, 0.35, 0.65, 0.2, 0.8]) if (put(D.x, D.y0 + (D.y1 - D.y0) * j, 2)) break; }
PTAKI.dodaj.push(mewyDodaj);
let MEWYST = null;
function mewyStada() {   // ptaki.js's gull flocks on the ground — once a map (read only)
  if (MEWYST && MEWYST.city === CITY.id) return MEWYST.list;
  MEWYST = { city: CITY.id, list: typeof ptakiList === 'function' ? ptakiList().filter((F) => F.gat === 'mewa' && !F.roof) : [] }; return MEWYST.list; }
const mewOf = (W) => W.mewy || (W.mewy = { cur: null, n: 0, log: [] });
const mewLive = (W) => (W.mewy && W.mewy.cur && W.mewy.cur.st === 'on' ? W.mewy.cur : null);
function mewyNalot(W, f, kto, why) {   // flock f (its index in mewyStada) goes for kto ({ p: a player's id } | { ped: a person's pid }) → null or why
  if (!MEWY.on) return 'mewy wyłączone'; if (mewLive(W)) return 'już trwa nalot'; const F = mewyStada()[f]; if (!F) return 'nie ma takiego stada';
  const S = mewOf(W), n = ++S.n, q = kto.p != null ? playerById(W, kto.p) : null, t = q ? posOf(W, q) : (W.peds.find((p) => p.pid === kto.ped) || null);
  if (!t) return 'nie ma kogo dziobać';
  S.cur = { n, st: 'on', f, ...(kto.p != null ? { p: kto.p } : { ped: kto.ped }), c0: W.cycle, c1: W.cycle + MEWY.czas * MEWY.cps, x: t.x, y: t.y, dz: 0, why: null, cE: null, co: why };
  S.log.push({ k: 'nalot', n, c: W.cycle, f, co: why, ...(kto.p != null ? { p: kto.p } : { ped: kto.ped }) }); if (S.log.length > 16) S.log.shift();
  if (q) event(W, 'hit', why === 'rozjechal' ? 'Rozjechałeś mewę — całe stado rzuca się na Ciebie! Uciekaj albo dziobią do krwi.'
    : 'Strzelałeś przy mewach — stado rzuca się na Ciebie! Uciekaj, dziobią.', q.id);
  W.sfx.push({ type: 'mewa', x: t.x, y: t.y }); return null; }
function mewEnd(W, L, why) { L.st = 'koniec'; L.why = why; L.cE = W.cycle; W.mewy.log.push({ k: 'koniec', n: L.n, c: W.cycle, jak: why }); if (W.mewy.log.length > 16) W.mewy.log.shift();
  const P = L.p != null ? playerById(W, L.p) : null; if (P && why === 'uciekl') event(W, 'door', 'Mewy odpuściły — wracają na plażę po frytki.', P.id); }
function mewyTrig(W) {   // a human player's car through a gull flock at speed, or his shot by one → the raid on him
  const L = mewyStada(); if (!L.length) return;
  for (const P of W.players) { if (P.bot || P.dead > 0) continue; const V = !P.foot && P.car; const q = posOf(W, P);
    for (let f = 0; f < L.length; f++) { const F = L[f]; if (Math.abs(q.x - F.x) > PTAKI.near || Math.abs(q.y - F.y) > PTAKI.near) continue;
      if (V && Math.abs(V.st.v) > MEWY.v && Math.hypot(V.st.x - F.x, V.st.y - F.y) < F.r + V.t.L / 2) {
        W.bodies.push({ x: F.x + (V.st.x - F.x) * 0.3, y: F.y + (V.st.y - F.y) * 0.3, h: (V.st.heading | 0) % 360, col: '#f6f6f2', kind: 'bit', t0: W.cycle });   // (one under the wheels)
        if (!mewyNalot(W, f, { p: P.id }, 'rozjechal')) return; } } }
  for (const s of W.stim || []) { if (s.k !== 'shot' || W.cycle - s.c > 1 || s.src == null) continue; const P = playerById(W, s.src); if (!P || P.bot) continue; const ps = posOf(W, P); if (Math.hypot(ps.x - s.x, ps.y - s.y) > 1.5) continue;   // (src: a player's id — a person's pid may be the same number: the shooter stands where the shot was)
    for (let f = 0; f < L.length; f++) if (Math.hypot(s.x - L[f].x, s.y - L[f].y) < MEWY.strzal) { if (!mewyNalot(W, f, { p: P.id }, 'strzal')) return; } } }
function mewyStep(W) {   // sim.js tick (RZADKIESTEP, after the police): a raid's pecks and its end; none on — the triggers
  if (!MEWY.on || !REAG.on) return; const L = mewLive(W); if (!L) { mewyTrig(W); return; }
  const P = L.p != null ? playerById(W, L.p) : null, p = L.ped != null ? W.peds.find((o) => o.pid === L.ped) : null, F = mewyStada()[L.f];
  if (L.p != null && (!P || P.dead > 0)) return mewEnd(W, L, 'koniec'); if (L.ped != null && (!p || p.mode === 'dead' || p.mode === 'gone')) return mewEnd(W, L, 'koniec');
  const t = P ? posOf(W, P) : p; L.x = t.x; L.y = t.y;
  if (W.cycle >= L.c1) return mewEnd(W, L, 'czas'); if (F && Math.hypot(t.x - F.x, t.y - F.y) > MEWY.daleko) return mewEnd(W, L, 'uciekl');
  const k = W.cycle - L.c0; if (k % MEWY.krzyk === 0) W.sfx.push({ type: 'mewa', x: t.x, y: t.y });
  if (k === 0 || k % MEWY.dziob) return; L.dz++;   // (a dive lands)
  if (P && P.foot) { P.hp = Math.max(Math.min(P.hp, MEWY.min), P.hp - MEWY.hp); if (L.dz === 1) event(W, 'hit', 'Mewy dziobią Cię po głowie! Uciekaj od plaży.', P.id); }
  if (p) { if (p.mode !== 'panic' && typeof request === 'function') { modeKeep(W, p); request(W, p, 'panic'); p.timer = 40; p.mate = null; p.look = null; }
    if (p.mode === 'panic') p.from = [p.x - Math.sin(k) * 0.6, p.y - Math.cos(k) * 0.6]; if (L.dz % 2) W.sfx.push({ type: 'scream', x: p.x, y: p.y }); } }
RZADKIESTEP.push((W) => { if (MEWY.on) mewyStep(W); });
function mewyAuto(W, A, play) {   // mg_auto.js mgAutoStep → MGRZADKIE: on its own, a window every MEWY.co s, one draw; the uncle's word when one starts
  if (!MEWY.on || !REAG.on || !MAPCAP.city) return; const s = MEWY.cps, M = A.mew || (A.mew = { k: -1 });
  if (W.cycle < MEWY.start * s || mewLive(W) || !mewyStada().length) return; const k = Math.floor(W.cycle / (MEWY.co * s)); if (k === M.k) return;
  const people = W.players.filter((Q) => !Q.bot && !(Q.dead > 0)), P = people.find((Q) => { const q = posOf(W, Q); return mewyStada().some((F) => Math.hypot(F.x - q.x, F.y - q.y) < MEWY.zasieg); });
  if (!P) return; M.k = k; if (u01(h32(RND.MEWY, W.seed | 0, k, 9)) >= MEWY.p) return; play('mewy.nalot', { dla: P.id }); }
MGRZADKIE.push(mewyAuto);
function mewySam(W, pid) {   // the op mewy.nalot: a gull flock near player pid at a walker by it in a frame → null or why
  const P = playerById(W, pid); if (!P) return 'nie ma takiego gracza'; const q = posOf(W, P), L = mewyStada(); let best = null;
  for (let f = 0; f < L.length; f++) { const F = L[f]; if (Math.hypot(F.x - q.x, F.y - q.y) > MEWY.zasieg) continue;
    for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone' || p.mode === 'panic' || p.scoot || p.cop) continue; const d = Math.hypot(p.x - F.x, p.y - F.y);
      if (d < MEWY.blisko && !NEAR.out(W, p.x, p.y, -0.6) && (!best || d < best.d || (d === best.d && p.pid < best.p.pid))) best = { f, p, d }; } }
  return best ? mewyNalot(W, best.f, { ped: best.p.pid }, 'samo') : 'nikogo przy mewach'; }
const mewyPub = (W) => { const L = W.mewy && W.mewy.cur; return L && L.st === 'on' ? [L.n, Math.round(L.x * 100) / 100, Math.round(L.y * 100) / 100, L.c0, L.c1, L.p != null ? 1 : 0] : null; };
function mewyApply(W, d) { if (!Array.isArray(d) || !d[0]) { if (W.mewy && W.mewy.guest) W.mewy = null; return; }
  W.mewy = { guest: true, n: d[0], log: [], cur: { n: d[0], st: 'on', x: +d[1] || 0, y: +d[2] || 0, c0: d[3] | 0, c1: d[4] | 0, ...(d[5] ? { p: -1 } : { ped: -1 }) } }; }
NETF.add({ key: 'mq', of: (W) => mewyPub(W), sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || [0], apply: mewyApply });
Object.assign(OPS, {
  'mewy.nalot': { args: { dla: ['player', false] }, role: MG.who, cost: 0, cool: 23, show: (W, a) => 'nalot mew',
    check: (W, a) => (!MEWY.on ? 'mewy wyłączone' : mewLive(W) ? 'już trwa nalot' : null), run: (W, a) => mewySam(W, a.dla) } });
REAKROWS.mewy = { pri: 5, look: (W, M) => {   // mg_reakcje.js reakLook (a fresh one even at his first look — a scene starts with it): a raid started — his word to the one pecked, else the nearest player
  const L = W.mewy && W.mewy.cur, n = L && L.st === 'on' ? L.n : 0; if (n && n !== M.mewy && W.cycle - L.c0 <= REAK.swiezy * REAK.cps) { const Q = L.p != null ? playerById(W, L.p) : reakNear(W, L.x, L.y, 30); if (Q) M.pend.push({ k: 'mewy', dla: Q.id, c: W.cycle }); }
  M.mewy = n || M.mewy || 0; } }; if (!MG.kinds.includes('reak_mewy')) MG.kinds.push('reak_mewy');   // (mg.js mg.say: appended — a recorded tape plays as before)
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  reak_mewy: ['Mewy atakują, {nick}! To nie są ptaki, to są latające dresy z dziobami.',
    'Nalot mew, {nick}! Na plaży mewa ukradła wujkowi całą kiełbasę z grilla, razem z rusztem.',
    '{nick}, mewy się wściekły. Nad morzem mewa to mafia — frytki albo życie.',
    'Patrz, {nick}, mewy gonią człowieka. Hitchcock by się nie powstydził, a to tylko Zatoka.'] });
