// @furki rank=903 core
// @furki export=PTAKI,ptakiList,stepPtaki,ptakPercept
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
const PTAKI = { near: 26, land: 60, every: 2, roofD: ['stare', 'srodmiescie', 'port', 'nadmorze', 'stocznia'], roofP: 0.07, roofMax: 26, sea: ['port', 'nadmorze', 'stocznia'] };
let PTAKILIST = null;
function ptakiList() {   // the flocks, once: { i, x, y, z, n, gat ('golab' | 'mewa'), roof (its building's box, or null), r }
  if (PTAKILIST) return PTAKILIST; PTAKILIST = []; if (!REAG.on) return PTAKILIST; const L = PTAKILIST, R = REAG.rows.ptaki;
  const add = (x, y, z, gat, roof, k) => { if (L.some((q) => Math.hypot(q.x - x, q.y - y) < 3)) return; const l = !roof && zpLot(x, y);   // (a ground flock: inside its lot,
    if (!roof && (!l || inWater(x, y) || (!l.rural && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + 0.55))) return; L.push({ i: L.length, x, y, z, n: R.n[0] + Math.floor(reagH(x, y, 20 + k) * (R.n[1] - R.n[0] + 1)),
    gat, roof, r: roof ? Math.min(0.9, (roof.x1 - roof.x0) / 3, (roof.y1 - roof.y0) / 3) : 0.55 }); };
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
  if (typeof latkaPtaki === 'function') latkaPtaki(L);   // Z368 (zedyt, D721): the editor's patch, only while one is loaded (latka_apply.js)
  return L; }
function ptakPercept(W, F, ps) {   // what the flock has: the nearest walker (on its level), the nearest moving car (a ground flock), what it hears, its flight's age
  const q = NEAR.foot(W, F.x, F.y, (f) => !!F.roof === !!(f.roof || (f.stair && f.z > 0.3)));   // (near.js: the nearest walker on its level)
  let d = q.d, zr = q.f ? [q.f.x - F.x, q.f.y - F.y] : null, dc = Infinity;
  if (!F.roof) for (const V of W.veh) { if (Math.abs(V.st.x - F.x) > 6 || Math.abs(V.st.y - F.y) > 6 || Math.abs(V.st.v) < 0.03) continue;
    const e = Math.hypot(V.st.x - F.x, V.st.y - F.y); if (e < dc) { dc = e; if (e < d) zr = [V.st.x - F.x, V.st.y - F.y]; } }
  const H = typeof hear === 'function' ? hear(W, F.x, F.y) : [], s = W.reag && W.reag.ptaki[F.i];
  if (!zr && H.length) zr = [H[0].x - F.x, H[0].y - F.y];
  if (!zr && ps.length) zr = [ps[0].x - F.x, ps[0].y - F.y];   // (a shot heard from nowhere near: away from the nearest player)
  return { d, dc, zr: zr || [0, 1], heard: H.map((q) => q.k), lot: s ? W.cycle - s.t0 : -1, laduje: !!(s && s.l0) }; }
function stepPtaki(W, ps) {   // reakcja.js stepReag: the flocks near a player think (every other step)
  if (W.cycle % PTAKI.every || !ps.length) return;
  for (const F of ptakiList()) { if (!ps.some((p) => Math.abs(p.x - F.x) < PTAKI.near && Math.abs(p.y - F.y) < PTAKI.near)) continue;
    const s = W.reag && W.reag.ptaki[F.i]; if (s && s.l0 && W.cycle - s.l0 > PTAKI.land) { delete W.reag.ptaki[F.i]; continue; }   // (down, sitting again)
    const v = OBRAIN.od_dzwieku.think(ptakPercept(W, F, ps), null);
    if (v.k === 'lec' && (!s || s.l0)) { reagSt(W).ptaki[F.i] = { t0: W.cycle, ux: v.ux, uy: v.uy, l0: 0 }; if (!s) W.sfx.push({ type: 'flap', x: F.x, y: F.y }); }
    else if (v.k === 'laduj' && s && !s.l0) s.l0 = W.cycle; } }
REAGNA.stada = () => ptakiList().map((F) => [F.x, F.y, 0]);   // (the placing rule's name for the row: the flocks' places)
Object.assign(OBRAIN, {   // D604: the birds' brain — a row of obrain.js; the geese's za_dzwiekiem untouched
  od_dzwieku: { obj: false, bodziec: ['shot', 'boom', 'crash', 'horn', 'siren'], znak: -1, blisko: 2.4, auto: 3.2, wraca: 300,
    think(per) {   // per: { d, dc, zr: [dx, dy] — the threat from the flock, heard: [kind…], lot: steps up (−1: sitting), laduje } → { k: 'siedz' | 'lec', ux, uy | 'laduj' }
      const B = OBRAIN.od_dzwieku, scared = per.heard.some((k) => B.bodziec.includes(k)) || per.d < B.blisko || per.dc < B.auto;
      const e = Math.hypot(per.zr[0], per.zr[1]) || 1, away = { k: 'lec', ux: B.znak * per.zr[0] / e, uy: B.znak * per.zr[1] / e };   // (the geese's sign reversed)
      if (per.lot < 0 || per.laduje) return scared ? away : per.lot < 0 ? { k: 'siedz' } : { k: 'laduj' };
      return per.lot >= B.wraca && !scared && per.d > B.blisko * 2 ? { k: 'laduj' } : { k: 'lec', ux: 0, uy: 0 }; } } });
REAG.def('ptaki', { fiz: 'stado', rys: 'ptaki', n: [5, 11], gdzie: { na: 'stada', ile: [8, 80] }, zg: 'Z377', scena: 'reag-ptaki', nazwa: 'gołębie i mewy',
  reakcja: { blisko: 'ploszy', auto: 'ploszy', halas: 'ploszy', strzal: 'ploszy', wybuch: 'ploszy' },
  dowod: { blisko: 'w_locie', auto: 'w_locie', halas: 'w_locie', strzal: 'w_locie', wybuch: 'w_locie' } });
