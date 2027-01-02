// @furki rank=903 core
// @furki export=PTAKI,GOLEB,ptakiList,stepPtaki,ptakPercept,ptakBaza,ptakCel
// @furki switch=GOLEBIE url=golebie default=on z=Z520 d=D2720 v=v281 — GOLEBIE=0: the flocks as v281 — no pigeons on the roofs a fire escape reaches nor in every park,
// @furki switch=GOLEBIE — a flock scared comes back to its own spot, never takes off by itself, the same few birds (5–11) and no cloud of feathers
// furki — Z377 (Michał 22.12, docs/plan-2212.md: „mewy i gołębie zrywające się przy hałasie”), Z385 („fontanna na rynku z gołębiami” — the
// pigeons on the market square now, the fountain in v258); M5's row `ptaki` (reakcja.js REAG, fiz 'stado'; D604, OWN). Flocks sit on roofs
// (the old town's, the centre's, the port's, the seaside's, the mall's) and on the ground (the market square, the squares, the parks' crossings,
// the beach, the mall's car park) — gulls by the sea and in the port, pigeons inland. A flock is its place and its number of birds (the birds'
// own spots are the drawing's: view_reakcja.js, from the flock's hash); its brain OBRAIN.od_dzwieku (a row of obrain.js, as the geese's
// za_dzwiekiem — the same stimulus bus, stim.js, the opposite sign: the geese go to the tune, the birds away from the noise) gets a percept of
// plain numbers — the nearest walker (on its roof, for a roof's flock), the nearest moving car (a ground flock), what it hears, how long it has
// flown — and says sit, fly (away from the threat) or land. Up, the flock is one entry of W.reag.ptaki { t0, ux, uy, l0 } (the network's 'rq'),
// its birds' flight a pure function of it and the time (rise, away, circle, back after `wraca` steps when nothing scares it). Only flocks within
// PTAKI.near b of a player think, every other step. Nothing draws a random number: the places from h32(RND.REAG).
// Z520 (Michał 31.12 02:33: „Na dachach mogłyby siedzieć gołębie, które straszymy, przybiegając. O! Gołębie dodajmy do parków i placów w mieście —
// najechanie, a one wzbijają się tumanem w powietrze!”, „stojąc w miejscu ma się mieć wrażenie żyjącego miasta”; v281q, D2720–D2729, OWN). The same
// flocks, more of them and fuller (GOLEB): D2721 pigeons on a share of the roofs a fire escape reaches (dachy.js dachDachy — you run up and they go),
// in every park (not half of them) and a second flock on a big square; a pigeon flock GOLEB.n times the birds. D2722: scared, it settles further
// away while the one who scared it is still about (a walker on its level or a moving car within GOLEB.strach b of its place; gone — home as before)
// — the landing spot is the state's (ox, oy: where it took off, lx, ly: where it lands, offsets from its place; ptakCel picks it: along its
// flight GOLEB.dalej b on open ground, or the far side of its roof), and from there it goes home when scared again or after GOLEB.dom steps of
// quiet. D2723: now and then a flock takes off by itself (GOLEB.samo a thought — a hash of the world's seed, the flock and the step: every
// machine the same), a short round and back (OBRAIN wracaSamo). All of it in the state W.reag.ptaki (the network's 'rq' carries the new fields);
// the birds' burst — the cloud („tuman”), feathers — is view_reakcja.js's, a pure function of it. Not v281d's crowd (its „klucz ptaków” is people
// fleeing side by side, ucieczka.js): birds keep this one frame.
const GOLEB = { on: CITYSW('golebie', typeof FURKI_GOLEBIE !== 'undefined' ? FURKI_GOLEBIE : true), dach: 0.45, n: 1.7, dalej: [3.5, 6.5], dom: 1100, samo: 0.0016,
  strach: 8, plac: 14 };   // (dach: the share of the reachable roofs; samo: a chance a thought (every 2nd step) ≈ once a minute a flock; plac: a square this wide gets two)
Object.assign(RND, { GOLEB: 2712 });   // (rnd.js: each purpose its own stream)
const PTAKI = { near: 26, land: 60, every: 2, roofD: ['stare', 'srodmiescie', 'port', 'nadmorze', 'stocznia'], roofP: 0.07, roofMax: 26, sea: ['port', 'nadmorze', 'stocznia'] };
PTAKI.dodaj = [];   // v281l (Z514, D2618): other modules' flocks — f(L) appends its own rows to the list as it is built (mewy.js: gulls on the beach, the promenade)
let PTAKILIST = null;
function ptakiList() {   // the flocks, once: { i, x, y, z, n, gat ('golab' | 'mewa'), roof (its building's box, or null), r }
  if (PTAKILIST) return PTAKILIST; PTAKILIST = []; if (!REAG.on) return PTAKILIST; const L = PTAKILIST, R = REAG.rows.ptaki;
  const add = (x, y, z, gat, roof, k) => { if (L.some((q) => Math.hypot(q.x - x, q.y - y) < 3)) return; const l = !roof && zpLot(x, y);   // (a ground flock: inside its lot,
    if (!roof && (!l || inWater(x, y) || (!l.rural && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + 0.55))) return; L.push({ i: L.length, x, y, z, n: R.n[0] + Math.floor(reagH(x, y, 20 + k) * (R.n[1] - R.n[0] + 1)),
    gat, roof, r: roof ? Math.min(0.9, (roof.x1 - roof.x0) / 3, (roof.y1 - roof.y0) / 3) : 0.55 });
    if (GOLEB.on && gat === 'golab') { const q = L[L.length - 1]; q.n = Math.round(q.n * GOLEB.n); q.r *= 1.25; } };   // (D2721: a pigeon flock fuller, spread wider)
  for (const M of MIEJSCA) { const F = FIXED.find((B) => B.miejsce === M.id); if (F) add(M.mid[0] + 2, M.mid[1], F.h || F.hFix, 'mewa', F, 1);
    add((M.parking[0] + M.parking[1]) / 2, M.parking[3] - 0.9, 0, 'mewa', null, 2); }
  if (CITY.market) { add(CITY.market.x - 2, CITY.market.y, 0, 'golab', null, 3); add(CITY.market.x + 2.5, CITY.market.y + 1.5, 0, 'golab', null, 4); }
  for (const l of LOTS) { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2;
    if (l.plaza && !l.market && l.x1 - l.x0 > 4 && l.y1 - l.y0 > 4) add(mx, my, 0, PTAKI.sea.includes(l.kind) ? 'mewa' : 'golab', null, 5);
    else if (l.park && l.kind !== 'las' && l.x1 - l.x0 >= 6 && l.y1 - l.y0 >= 6 && reagH(mx, my, 21) < 0.5) add(mx + 0.9, my + 0.9, 0, 'golab', null, 6); }
  const Z = typeof ZPSPOTS !== 'undefined' && ZPSPOTS; if (Z && Z.beach.length) for (const k of [0, Math.floor(Z.beach.length / 2)]) { const [x, y] = Z.beach[k]; add(x + 1.2, y - 1.2, 0, 'mewa', null, 7); }
  let n = 0; for (const F of FIXED) { if (n >= PTAKI.roofMax) break; if (F.kind !== 'building' || F.house || F.miejsce || !PTAKI.roofD.includes(F.district)) continue;
    if ((F.x1 - F.x0) * (F.y1 - F.y0) < 8 || reagH(F.x0, F.y0, 22) > PTAKI.roofP) continue;
    add((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, F.h || F.hFix || 2, PTAKI.sea.includes(F.district) ? 'mewa' : 'golab', F, 8); n++; }
  if (GOLEB.on) golebieWiecej(add);   // Z520 (D2721): the roofs you can climb, every park, the big squares — after the rest (their numbers stay)
  for (const f of PTAKI.dodaj) f(L);   // (v281l: the gulls by the board's beach and promenade — mewy.js; v282: after v281's pigeons)
  if (typeof latkaPtaki === 'function') latkaPtaki(L);   // Z368 (zedyt, D721): the editor's patch, only while one is loaded (latka_apply.js)
  return L; }
function golebieWiecej(add) {   // D2721: more pigeons — on the roofs a fire escape reaches, in the parks the first pass skipped, a second flock on a big square
  const R = typeof PPOZ === 'object' && PPOZ ? PPOZ.rects : [];   // (decor.js: the fire escapes' roofs — dachy.js's second roll adds to the same list)
  for (const Q of R) { const F = footAt((Q.x0 + Q.x1) / 2, (Q.y0 + Q.y1) / 2); if (!F || F.house || (F.x1 - F.x0) * (F.y1 - F.y0) < 5 || reagH(F.x0, F.y1, 23) > GOLEB.dach) continue;
    add(F.x0 + (F.x1 - F.x0) * (0.3 + 0.4 * reagH(F.x1, F.y0, 24)), F.y0 + (F.y1 - F.y0) * (0.3 + 0.4 * reagH(F.x1, F.y1, 25)), F.h || F.hFix || 2,
      PTAKI.sea.includes(F.district) ? 'mewa' : 'golab', F, 9); }
  for (const l of LOTS) { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2;
    if (l.park && l.kind !== 'las' && l.x1 - l.x0 >= 6 && l.y1 - l.y0 >= 6) add(mx - 0.9, my - 0.9, 0, 'golab', null, 10);
    if (l.plaza && !l.market && l.x1 - l.x0 > GOLEB.plac && l.y1 - l.y0 > 4) add(l.x0 + (l.x1 - l.x0) * 0.22, my, 0, PTAKI.sea.includes(l.kind) ? 'mewa' : 'golab', null, 11); } }
const ptakBaza = (F, s, c) => (!s || !GOLEB.on ? [F.x, F.y] : s.l0 && c - s.l0 >= PTAKI.land ? [F.x + (s.lx || 0), F.y + (s.ly || 0)] : [F.x + (s.ox || 0), F.y + (s.oy || 0)]);   // (where it is now)
function ptakCel(W, F, s) {   // D2722: where a flock up in the air lands — further on along its flight while its scarer is about, else home
  const ox = s.ox || 0, oy = s.oy || 0, r2 = (v) => Math.round(v * 100) / 100; if (s.samo && !ox && !oy) return [0, 0];   // (a round of its own from home: back home)
  const near = (x, y, r = GOLEB.strach) => NEAR.foot(W, x, y, (f) => !!F.roof === !!(f.roof || (f.stair && f.z > 0.3))).d < r
    || (!F.roof && W.veh.some((V) => Math.abs(V.st.v) > 0.03 && Math.hypot(V.st.x - x, V.st.y - y) < r));   // (the one who scared them still about)
  const calm = (x, y) => !near(x, y, OBRAIN.od_dzwieku.blisko * 2);   // (never down right by him)
  if (!near(F.x, F.y)) return [0, 0];   // (gone: home again, as before)
  const h = u01(h32(RND.GOLEB, W.seed | 0, F.i, s.t0)), D = GOLEB.dalej[0] + h * (GOLEB.dalej[1] - GOLEB.dalej[0]), B = F.roof;
  if (B) { const m = 0.4, x = clamp(F.x + ox + s.ux * D, B.x0 + m, B.x1 - m), y = clamp(F.y + oy + s.uy * D, B.y0 + m, B.y1 - m);   // (a roof's flock: the far side of its roof)
    return Math.hypot(x - F.x - ox, y - F.y - oy) > 1 && calm(x, y) ? [r2(x - F.x), r2(y - F.y)] : [0, 0]; }
  for (const k of [0, 0.5, -0.5, 1, -1]) { const a = Math.atan2(s.ux, s.uy) + k, x = F.x + ox + Math.sin(a) * D, y = F.y + oy + Math.cos(a) * D, l = zpLot(x, y);
    if (!l || inWater(x, y) || (!l.rural && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + 0.55) || footAt(x, y)
      || FIXED.some((Q) => Q.kind !== 'tree' && x > Q.x0 - 0.3 && x < Q.x1 + 0.3 && y > Q.y0 - 0.3 && y < Q.y1 + 0.3) || !calm(x, y)) continue;
    return [r2(x - F.x), r2(y - F.y)]; }
  return [0, 0]; }
function ptakPercept(W, F, ps) {   // what the flock has: the nearest walker (on its level), the nearest moving car (a ground flock), what it hears, its flight's age
  const s = W.reag && W.reag.ptaki[F.i], [X, Y] = ptakBaza(F, s, W.cycle);   // (Z520: where it sits now — home or further on)
  const q = NEAR.foot(W, X, Y, (f) => !!F.roof === !!(f.roof || (f.stair && f.z > 0.3)));   // (near.js: the nearest walker on its level)
  let d = q.d, zr = q.f ? [q.f.x - X, q.f.y - Y] : null, dc = Infinity;
  if (!F.roof) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (Math.abs(V.st.x - X) > 6 || Math.abs(V.st.y - Y) > 6 || Math.abs(V.st.v) < 0.03) continue;
    const e = Math.hypot(V.st.x - X, V.st.y - Y); if (e < dc) { dc = e; if (e < d) zr = [V.st.x - X, V.st.y - Y]; } }
  const H = typeof hear === 'function' ? hear(W, X, Y) : [];
  if (!zr && H.length) zr = [H[0].x - X, H[0].y - Y];
  if (!zr && ps.length) zr = [ps[0].x - X, ps[0].y - Y];   // (a shot heard from nowhere near: away from the nearest player)
  const away = GOLEB.on && !!s && !!s.l0 && W.cycle - s.l0 >= PTAKI.land;   // (sitting further on: as one sitting)
  return { d, dc, zr: zr || [0, 1], heard: H.map((q) => q.k), lot: s && !away ? W.cycle - s.t0 : -1, laduje: !!(s && s.l0) && !away, samo: !!(s && s.samo) }; }
function stepPtaki(W, ps) {   // reakcja.js stepReag: the flocks near a player think (every other step)
  if (W.cycle % PTAKI.every || !ps.length) return;
  for (const F of ptakiList()) { if (!ps.some((p) => Math.abs(p.x - F.x) < PTAKI.near && Math.abs(p.y - F.y) < PTAKI.near)) continue;
    const s = W.reag && W.reag.ptaki[F.i]; if (s && s.l0 && W.cycle - s.l0 > PTAKI.land && (!GOLEB.on || (!s.lx && !s.ly))) { delete W.reag.ptaki[F.i]; continue; }   // (down,
    // sitting again — Z520: at home; further on the entry stays, it sits there)
    if (GOLEB.on && golebSamo(W, F, s)) continue;
    const v = OBRAIN.od_dzwieku.think(ptakPercept(W, F, ps), null), away = GOLEB.on && !!s && !!s.l0 && W.cycle - s.l0 >= PTAKI.land;
    if (v.k === 'lec' && (!s || s.l0)) { const o = away ? { ox: s.lx, oy: s.ly } : s && GOLEB.on ? { ox: s.ox || 0, oy: s.oy || 0 } : {};   // (Z520: off from where it sits)
      const [bx, by] = ptakBaza(F, s, W.cycle); reagSt(W).ptaki[F.i] = { t0: W.cycle, ux: v.ux, uy: v.uy, l0: 0, ...o }; if (!s || away) W.sfx.push({ type: 'flap', x: bx, y: by }); }
    else if (v.k === 'laduj' && s && !s.l0) { s.l0 = W.cycle; if (GOLEB.on) { const [lx, ly] = ptakCel(W, F, s); s.lx = lx; s.ly = ly; } } } }
function golebSamo(W, F, s) {   // D2723: a flock sitting quietly takes off by itself now and then (a hash: the same everywhere); further on, after GOLEB.dom steps — home
  const away = !!s && !!s.l0 && W.cycle - s.l0 >= PTAKI.land; if (s && !away) return false;
  const tired = away && W.cycle - s.l0 >= GOLEB.dom, h = h32(RND.GOLEB, W.seed | 0, F.i, W.cycle);
  if (!tired && u01(h) >= GOLEB.samo) return false; const a = u01(h32(h, 1)) * 6.283;
  reagSt(W).ptaki[F.i] = { t0: W.cycle, ux: Math.round(Math.sin(a) * 100) / 100, uy: Math.round(Math.cos(a) * 100) / 100, l0: 0, ox: away ? s.lx : 0, oy: away ? s.ly : 0, samo: 1 };
  return true; }
REAGNA.stada = () => ptakiList().map((F) => [F.x, F.y, 0]);   // (the placing rule's name for the row: the flocks' places)
Object.assign(OBRAIN, {   // D604: the birds' brain — a row of obrain.js; the geese's za_dzwiekiem untouched
  od_dzwieku: { obj: false, bodziec: ['shot', 'boom', 'crash', 'horn', 'siren'], znak: -1, blisko: 2.4, auto: 3.2, wraca: 300,
    think(per) {   // per: { d, dc, zr: [dx, dy] — the threat from the flock, heard: [kind…], lot: steps up (−1: sitting), laduje } → { k: 'siedz' | 'lec', ux, uy | 'laduj' }
      const B = OBRAIN.od_dzwieku, scared = per.heard.some((k) => B.bodziec.includes(k)) || per.d < B.blisko || per.dc < B.auto;
      const e = Math.hypot(per.zr[0], per.zr[1]) || 1, away = { k: 'lec', ux: B.znak * per.zr[0] / e, uy: B.znak * per.zr[1] / e };   // (the geese's sign reversed)
      if (per.lot < 0 || per.laduje) return scared ? away : per.lot < 0 ? { k: 'siedz' } : { k: 'laduj' };
      return per.lot >= (per.samo ? B.wracaSamo : B.wraca) && !scared && per.d > B.blisko * 2 ? { k: 'laduj' } : { k: 'lec', ux: 0, uy: 0 }; } } });
OBRAIN.od_dzwieku.wracaSamo = 120;   // Z520 (D2723): a round taken by itself is short
REAG.def('ptaki', { fiz: 'stado', rys: 'ptaki', n: [5, 11], gdzie: { na: 'stada', ile: [8, 80] }, zg: 'Z377', scena: 'reag-ptaki', nazwa: 'gołębie i mewy',
  reakcja: { blisko: 'ploszy', auto: 'ploszy', halas: 'ploszy', strzal: 'ploszy', wybuch: 'ploszy' },
  dowod: { blisko: 'w_locie', auto: 'w_locie', halas: 'w_locie', strzal: 'w_locie', wybuch: 'w_locie' } });
