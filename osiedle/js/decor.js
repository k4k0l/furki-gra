// @furki rank=1015 core
// @furki export=DECOR,DECORNA,DECORROWS,PPOZ,decorItems,decorOf,decorStats,decorAnchor
// furki — M4 „Wypełnienie” (docs/plan-mechaniki.md §3 M4, v256; gałąź zwyp2, D590–D594, OWN): things on the board from a recipe. The part built
// once: a decoration is a row of PROP (props.js) with `fiz: null` — no physics, nothing in W, nothing in the step, so no trace changes — and
// the row's fields: `rys` (its drawing as data; view_decor.js reads the primitives: tablica + napis, pudlo, krata, tag, worek), `gdzie` (where it
// may stand: a named rule of DECORNA — a wall facing a street, any open wall, a chimney, a roof vent, a manhole, the foot of a back wall — with
// its height, spacing and density per district), `noc` (it glows at night: colour, radius, flicker) and `emiter` (smoke or steam, drawn as a
// pure function of the time). Every place is drawn from its own stream RND.DECOR (h32 of the row, the building, the wall, the slot): the same
// on every machine and page, none of W.R, built once per board on first use (decorItems). `plansze` ('miejskie': every board with the town's
// districts — no board named here, Z233) and `dowod` say where a row must show and
// what is seen (mech_wypelnienie_test.js checks every row on every board it names; a new row needs no new test). Michał's words:
// - Z371 „neony świecące nocą”: neon boards on the walls that face a street, lit and some flickering at night (palette: amber and sodium
//   stay — the neons are night accents, plan §3 M4 „Ryzyka”);
// - Z372 „więcej wejść na dachy — schody przeciwpożarowe”: NO new table (the plan's critic) — ROOFNET rows (roofs.js): a block's roof and the
//   Z104 stairs by its side wall, walked with the arrows (stepStairs, autoLadder — the door key does not climb), drawn by drawLadder (Z209);
// - the 5.12 list („przystaję na listę twoich propozycji”): air conditioners, graffiti, chimney smoke (and the roof vents' steam),
//   steaming manholes, rubbish bags. Decision 5 (plan §10): on by default on the town boards, no switch.
// Nothing stands on a street or on the walkers' rings and pavement net (the walk graph is not touched: FIXED, LOTS and CITYNET as they were).
const DECOR = { on: !!MAPCAP.city, seed: 0xdec0, ray: 4, step: 0.1, back: 1.0, ring: 0.3, body: 0.12, gap: 0.08, items: null, gen: 0, ms: 0, why: {} };
Object.assign(RND, { DECOR: 76 });   // (rnd.js: each purpose its own stream)
const DECORNEON = [['BAR', '#ff3a6a'], ['HOTEL', '#4fe0ff'], ['PUB', '#ffd23a'], ['KEBAB', '#ff8a2a'], ['DISCO', '#c46bff'], ['NOCNY', '#5cff8a'],
  ['PIWO', '#ffc23a'], ['KASYNO', '#ff4a4a'], ['MOTEL', '#4a9dff'], ['DANCING', '#ff5ad2'], ['PIZZA', '#ff6a3a'], ['24h', '#7dff6a'], ['BILARD', '#4fe0ff'],
  ['LOMBARD', '#ffd23a'], ['KINO', '#ff3a6a'], ['KLUB', '#c46bff']];
const DECORTAG = [['ELO', '#e8463a'], ['FURKI', '#f0c23a'], ['KOCHAM CIĘ ASIU', '#e85aa0'], ['ZIOMKI', '#4ab0e8'], ['BLOK 13', '#7ad04a'], ['RAP', '#f08a2a'],
  ['KOX', '#b06ae8'], ['MIETEK BYŁ TU', '#e8e04a'], ['SZTOS', '#3ad0b0'], ['OSIEDLE', '#e8463a'], ['NIE MA', '#f0f0e8'], ['WOLNOŚĆ', '#4ab0e8']];
const DECORKLIMA = [['#d4d6d0', '#9a9c96'], ['#c8c4b8', '#8f8b80'], ['#e0e2de', '#a6a8a2']], DECORBAG = ['#1c1c1e', '#2b3a55', '#2e4a2e', '#3a3a3a', '#4a3a2a'];
const DTOWN = { srodmiescie: 1, stare: 1, centrum: 1, nadmorze: 1, port: 1, osiedle: 1, zaklady: 1, stocznia: 1 };   // (the town's districts)
Object.assign(PROP, {
  neon: { fiz: null, scena: 'wyp-neony', zg: 'Z371', warianty: DECORNEON, szer: [0.14, 0.085], wys: 0.26, gl: 0.04,
    rys: [{ tablica: { tlo: '#1a1016', ramka: 0.03 } }, { napis: 'v', rurka: 0.6 }],
    gdzie: { na: 'fasada_ulica', z: [1.05, 1.4], co: 4.2, gestosc: { srodmiescie: 0.42, stare: 0.38, centrum: 0.4, nadmorze: 0.45, port: 0.36, osiedle: 0.1,
      stocznia: 0.14, zaklady: 0.06 }, bez: ['garage', 'barn', 'chalupa', 'church'], ile: [12, 4000] },
    noc: { kol: 'v', r: 1.1, a: 0.62, ziemia: 1.4, migota: 0.16 }, plansze: 'miejskie',
    dowod: { noc: true, co: 'neon nad chodnikiem na ścianie od ulicy: napis w kolorze rurki, nocą świeci i rzuca kolorowe światło na chodnik, co któryś miga' } },
  klima: { fiz: null, scena: 'wyp-klima', zg: 'Z306', warianty: DECORKLIMA, szer: [0.26, 0], wys: 0.2, gl: 0.15,
    rys: [{ pudlo: { gl: 0.15 } }, { krata: { r: 0.07 } }],
    gdzie: { na: 'fasada', pietro: 0.32, co: 2.3, gestosc: { osiedle: 0.42, srodmiescie: 0.4, stare: 0.3, centrum: 0.42, nadmorze: 0.36, port: 0.22, zaklady: 0.16,
      stocznia: 0.16 }, bez: ['garage', 'barn', 'chalupa', 'church'], minH: 2, ile: [40, 8000] }, plansze: 'miejskie',
    dowod: { noc: false, co: 'skrzynki klimatyzatorów na ścianach bloków na piętrach, z kratką wentylatora' } },
  graffiti: { fiz: null, scena: 'wyp-graffiti', zg: 'Z306', warianty: DECORTAG, szer: [0.24, 0.24], wys: 0.4, gl: 0.005,
    rys: [{ tag: 'v', obrys: '#141210' }],
    gdzie: { na: 'fasada', z: [0.15, 0.4], co: 4.5, gestosc: { port: 0.5, zaklady: 0.5, stocznia: 0.5, osiedle: 0.34, stare: 0.24, srodmiescie: 0.14, centrum: 0.1,
      nadmorze: 0.14 }, bez: ['barn', 'chalupa', 'church', 'glass'], ile: [30, 6000] }, plansze: 'miejskie',
    dowod: { noc: false, co: 'kolorowe napisy sprayem na ścianach (garaże, hale, bloki), czytelne prosto: „ELO”, „KOCHAM CIĘ ASIU”, „FURKI”…' } },
  dym_komin: { fiz: null, scena: 'wyp-dym', zg: 'Z306', warianty: [['#4a4440']], emiter: { czastka: 'dym', n: 7, okres: 92, wznos: 1.5, r: [0.07, 0.42], a: 0.7, wiatr: 1 },
    gdzie: { na: 'komin', gestosc: { osiedle: 0.55, srodmiescie: 0.5, stare: 0.6, centrum: 0.45, nadmorze: 0.45, port: 0.55, zaklady: 0.7, stocznia: 0.7 },
      ile: [10, 3000] }, plansze: 'miejskie', dowod: { noc: false, co: 'dym z kominów na dachach, unoszony wiatrem' } },
  para_wywiew: { fiz: null, scena: 'wyp-dym', zg: 'Z306', warianty: [['#d8d4cc']], emiter: { czastka: 'para', n: 5, okres: 52, wznos: 0.75, r: [0.06, 0.32], a: 0.6, wiatr: 0.6 },
    gdzie: { na: 'wentylator', gestosc: { srodmiescie: 0.4, centrum: 0.4, osiedle: 0.3, stare: 0.3, nadmorze: 0.3, port: 0.35, zaklady: 0.45, stocznia: 0.45 },
      ile: [10, 3000] }, plansze: 'miejskie', dowod: { noc: false, co: 'para z wywietrzników na dachach' } },
  para_studzienka: { fiz: null, scena: 'wyp-studzienki', zg: 'Z306', warianty: [['#dcd8d0']], emiter: { czastka: 'para', n: 7, okres: 64, wznos: 1.0, r: [0.1, 0.45], a: 0.72, wiatr: 0.8 },   // (no cover of its own: view_sewer.js draws the manholes)
    gdzie: { na: 'studzienka', gestosc: { srodmiescie: 0.45, stare: 0.4, centrum: 0.45, nadmorze: 0.3, port: 0.4, osiedle: 0.3, zaklady: 0.35, stocznia: 0.35 },
      ile: [4, 2000] }, plansze: 'miejskie', dowod: { noc: false, co: 'para z zamkniętych studzienek na chodniku' } },
  worki: { fiz: null, scena: 'wyp-worki', zg: 'Z306', warianty: DECORBAG, r: 0.3,
    rys: [{ worek: { n: [2, 5], r: [0.08, 0.12], wiazanie: '#0e0e10' } }],
    gdzie: { na: 'pod_sciana', co: 5, gestosc: { osiedle: 0.3, srodmiescie: 0.32, stare: 0.36, centrum: 0.24, nadmorze: 0.16, port: 0.4, zaklady: 0.4, stocznia: 0.4 },
      bez: ['barn', 'chalupa', 'church'], ile: [20, 4000] }, plansze: 'miejskie',
    dowod: { noc: false, co: 'worki ze śmieciami pod tylnymi ścianami budynków, z dala od chodnika' } },
  schody_ppoz: { fiz: 'ROOFNET', scena: 'wyp-schody', zg: 'Z372', gdzie: { na: 'sciana_bloku', minH: 2, maxH: 4, gestosc: { srodmiescie: 0.3, stare: 0.36, centrum: 0.3, nadmorze: 0.25, port: 0.34,
    osiedle: 0.32, zaklady: 0.3, stocznia: 0.3 }, bez: ['garage', 'barn', 'chalupa', 'church', 'glass'], ile: [6, 400] }, plansze: 'miejskie',
    dowod: { noc: false, co: 'schody przeciwpożarowe przy bocznej ścianie bloku: strzałkami w górę biegami zygzakiem, przez attykę na dach, tak samo w dół' } } });
const DECORROWS = ['neon', 'klima', 'graffiti', 'dym_komin', 'para_wywiew', 'para_studzienka', 'worki', 'schody_ppoz'];
const decH = (...a) => u01(h32(RND.DECOR, DECOR.seed, ...a));
const decWall = (F, e) => (e % 2 ? [F.y0, F.y1] : [F.x0, F.x1]);   // e: 0 S, 1 E, 2 N, 3 W (view_build.js's walls); u along x (S, N) or y (E, W)
const decPt = (F, e, u, d) => (e === 0 ? [u, F.y0 - d] : e === 1 ? [F.x1 + d, u] : e === 2 ? [u, F.y1 + d] : [F.x0 - d, u]);   // d out from the wall
const decIn = (Q, x, y, m = 0) => x > Q.x0 - m && x < Q.x1 + m && y > Q.y0 - m && y < Q.y1 + m;
const decSolid = (F, x, y, m = 0) => fixedNear(x - m, y - m, x + m, y + m).some((Q) => Q !== F && Q.kind !== 'tree' && Q.kind !== 'post' && decIn(Q, x, y, m));
const decLot = (x, y) => LOTS.find((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1);
const decDist = (F) => F.district || (decLot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2) || {}).kind;
const decDens = (G, k) => (k && G.gestosc[k]) || 0;
function decBld(F, G) {   // a building whose walls take decorations (no house with its pitched roof, no silo, base, airfield, palm, planter, stop)
  return F.kind === 'building' && !F.house && !F.silo && !F.shop && !F.stop && F.bh == null && !F.air && !F.mil && !F.planter && !F.palm
    && !(G.bez || []).includes(F.facade) && (F.h || 1) >= (G.minH || 1) && (F.h || 1) <= (G.maxH || 99); }   // (maxH: a roof you stand on stays well under the eye)
function decStreet(F, e, u) {   // the way out from the wall at u reaches a street before a building, a wall or the water (view_doors.js doorStreet, simpler)
  for (let d = 0.05; d <= DECOR.ray; d += DECOR.step) { const [x, y] = decPt(F, e, u, d); if (x < 0 || y < 0 || x > WW || y > WH || inWater(x, y) || decSolid(F, x, y)) return false;
    if (!decLot(x, y)) return true; }
  return false; }
function decSetback(F, e) {   // how far the wall stands from its own lot's edge (the walkers' ring runs DECOR.ring inside it)
  const l = decLot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2); if (!l) return 0; return [F.y0 - l.y0, l.x1 - F.x1, l.y1 - F.y1, F.x0 - l.x0][e]; }
function decRingD(x, y) {   // the distance to the nearest walkers' ring (every lot's, world.js ringOf) — the walkers' path
  let b = Infinity; for (const l of LOTS) { if (x < l.x0 - 1 || x > l.x1 + 1 || y < l.y0 - 1 || y > l.y1 + 1) continue; const R = ringOf(l);
    for (let k = 0; k < 4; k++) { const [ax, ay] = R[k], [bx, by] = R[(k + 1) % 4], L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2)); b = Math.min(b, Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y)); } }
  return b; }
const decDecorHit = (x, y, m) => CITYDECOR.some((p) => p.x0 != null && decIn(p, x, y, m));   // (drives, paths, fences, hedges of the lots)
// ---- Z372: the fire escapes — ROOFNET rows (roofs.js), placed when the board loads (the roofs' and stairs' lists are read from then on)
const PPOZ = { rects: [], ladders: [], wall: 1.6, end: 0.75, box: 0.5, apart: 1.5 };
function ppozLadder(F, e, wy) {   // the Z104 stairs on F's side wall at wy — the same flights as roofs.js's (nodes zigzag ±0.28, base out, top over the parapet)
  const H = F.h || 1, wx = e === 1 ? F.x1 : F.x0, out = e === 1 ? 1 : -1, x = wx + out * 0.22, n = Math.max(1, Math.round(H));
  const L = { wall: { x: wx, y: wy, h: H }, ppoz: true, upMsg: 'jesteś na dachu — tymi samymi schodami zejdziesz z powrotem', downMsg: 'zeszłeś z dachu' };
  const nodes = Array.from({ length: n + 1 }, (_, k) => ({ x, y: wy + (k % 2 ? 0.28 : -0.28), z: H * k / n }));
  L.base = { x: x + out * 0.12, y: nodes[0].y }; L.top = { x: wx - out * 0.3, y: nodes[n].y }; L.path = [{ ...L.base, z: 0 }, ...nodes, { ...L.top, z: H }]; L.len = 0;
  for (let k = 1; k < L.path.length; k++) L.len += Math.hypot(L.path[k].x - L.path[k - 1].x, L.path[k].y - L.path[k - 1].y);
  return L; }
function ppozFree(F, e, wy) {   // room by the wall for the stairs: on F's own lot, off the street, the water, other solids, the lots' drives and fences
  const wx = e === 1 ? F.x1 : F.x0, out = e === 1 ? 1 : -1, l = decLot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2); if (!l || decSetback(F, e) < DECOR.back) return false;
  for (let a = 0.02; a <= PPOZ.box + 1e-9; a += 0.08) for (let b = -PPOZ.box; b <= PPOZ.box + 1e-9; b += 0.1) { const x = wx + out * a, y = wy + b;
    if (!decIn(l, x, y) || inWater(x, y) || decSolid(F, x, y, 0.02) || decDecorHit(x, y, 0.04)) return false; }
  return !ROOFNET.ladders.some((L) => Math.hypot(L.base.x - wx, L.base.y - wy) < PPOZ.apart * 2) && !ROOFNET.rects.some((R) => R.x0 < F.x1 && R.x1 > F.x0 && R.y0 < F.y1 && R.y1 > F.y0); }
function ppozBuild() {   // a fire escape on some blocks of 2 storeys or more, by the density of its district — one at most a block, on its E or W wall
  if (!DECOR.on) return; const row = PROP.schody_ppoz, G = row.gdzie;
  ROOFNET.rects = ROOFNET.rects.slice(); ROOFNET.ladders = ROOFNET.ladders.slice();   // (on a board without the bay they ARE the rail's plats and stairs — never into those)
  FIXED.forEach((F, fi) => { if (!decBld(F, G) || F.y1 - F.y0 < PPOZ.wall || decH(1, 8, fi) >= decDens(G, decDist(F))) return;
    const ends = [F.y0 + PPOZ.end, F.y1 - PPOZ.end], s = decH(2, 8, fi) < 0.5 ? 0 : 1, sides = decH(3, 8, fi) < 0.5 ? [1, 3] : [3, 1];
    for (const e of sides) for (const k of [s, 1 - s]) { const wy = ends[k]; if (!ppozFree(F, e, wy)) continue;
      const L = ppozLadder(F, e, wy), R = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, h: F.h || 1, name: 'dach', ppoz: true, fi };
      ROOFNET.rects.push(R); ROOFNET.ladders.push(L); PPOZ.rects.push(R); PPOZ.ladders.push(L); L.fi = fi; L.e = e; return; } }); }
ppozBuild();
// ---- the decorations (fiz: null) — built once per board on first use
const DECORNA = {   // gdzie.na → its places: each call pushes items { k, F?, e?, u?, x, y, z, w?, h?, d?, v }
  fasada_ulica: (k, ri, put) => decWalls(k, ri, put, true),
  fasada: (k, ri, put) => decWalls(k, ri, put, false),
  komin: (k, ri, put) => decRoofs(k, ri, put, 'chimney'),
  wentylator: (k, ri, put) => decRoofs(k, ri, put, 'hvac'),
  studzienka: (k, ri, put) => decManholes(k, ri, put),
  pod_sciana: (k, ri, put) => decBags(k, ri, put) };
const DECOCC = new Map();   // wall → the stretches taken [u0, u1, z0, z1] (the rows in order: a neon first, then the AC units, then the graffiti)
function decTaken(fi, e, u0, u1, z0, z1) { const L = DECOCC.get(fi * 4 + e) || [];
  return L.some((q) => u0 < q[1] + DECOR.gap && u1 > q[0] - DECOR.gap && z0 < q[3] + DECOR.gap && z1 > q[2] - DECOR.gap); }
function decTake(fi, e, q) { const K = fi * 4 + e; if (!DECOCC.has(K)) DECOCC.set(K, []); DECOCC.get(K).push(q); }
function decKeepOff(F, fi, e, u0, u1, z0) {   // not under a shop's awning or on a café's wall low down, not over a fire escape on this wall
  const fr = F.front, side = (o) => o && 'SENW'.indexOf(o.side) === e;
  if (side(fr) && z0 < 1.3) { const a0 = decWall(F, e)[0] + 0.25, a1 = Math.min(decWall(F, e)[1] - 0.25, a0 + 4); if (u0 < a1 + 0.1 && u1 > a0 - 0.1) return true; }
  if ((side(F.cafe) || side(F.pks)) && z0 < 1.3) return true;
  return PPOZ.ladders.some((L) => L.fi === fi && L.e === e && u0 < L.wall.y + 0.5 && u1 > L.wall.y - 0.5); }
function decWalls(k, ri, put, street) {   // slots along every open wall, co b apart (a hash's jitter), by the district's density
  const row = PROP[k], G = row.gdzie, V = row.warianty;
  FIXED.forEach((F, fi) => { if (!decBld(F, G)) return; const dens = decDens(G, decDist(F)); if (!(dens > 0)) return; const H = F.h || 1;
    for (let e = 0; e < 4; e++) { const [a0, a1] = decWall(F, e), n = Math.floor((a1 - a0 - 0.3) / G.co);
      for (let j = 0; j < n; j++) { if (decH(2, ri, fi, e, j) >= dens) continue; const v = Math.floor(decH(3, ri, fi, e, j) * V.length) % V.length;
        const w = row.szer[0] + row.szer[1] * (typeof V[v][0] === 'string' && row.szer[1] ? V[v][0].length : 0), h = row.wys;
        const u = a0 + 0.15 + G.co * (j + 0.5) + (decH(1, ri, fi, e, j) - 0.5) * G.co * 0.4, u0 = u - w / 2, u1 = u + w / 2;
        const z = G.pietro != null ? (H < 2 ? -1 : 1 + Math.floor(decH(4, ri, fi, e, j) * (H - 1)) + G.pietro) : G.z[0] + decH(4, ri, fi, e, j) * (G.z[1] - G.z[0]);
        if (z < 0 || z + h > H - 0.05 || u0 < a0 + 0.15 || u1 > a1 - 0.15 || decTaken(fi, e, u0, u1, z, z + h) || decKeepOff(F, fi, e, u0, u1, z)) continue;
        const pts = [u0, u, u1].map((t) => decPt(F, e, t, 0.05)), tip = decPt(F, e, u, row.gl + 0.03);
        if (pts.some(([x, y]) => decSolid(F, x, y) || inWater(x, y)) || !decLot(tip[0], tip[1]) || inWater(tip[0], tip[1])) continue;   // (open, over its own lot)
        if (street && !decStreet(F, e, u)) continue;
        const [x, y] = decPt(F, e, u, 0); decTake(fi, e, [u0, u1, z, z + h]); put({ k, F, fi, e, u, x, y, z, w, h, d: row.gl, v }); } } }); }
function decRoofs(k, ri, put, kind) {   // the chimneys (Z17, world.js F.roof) that smoke, the roof vents that steam
  const G = PROP[k].gdzie; FIXED.forEach((F, fi) => { if (F.kind !== 'building' || !F.roof || !F.roof.length) return; const dens = decDens(G, decDist(F)); if (!(dens > 0)) return;
    F.roof.forEach((q, j) => { if (q.kind !== kind || decH(2, ri, fi, j) >= dens) return;
      put({ k, F, fi, x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2, z: (F.h || 1) + q.dh, v: 0, ph: decH(5, ri, fi, j) }); }); }); }
function decManholes(k, ri, put) {   // the sewers' manholes (sewer.js: on the pavement beside its node) that steam while shut
  if (typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers) return; const G = PROP[k].gdzie;
  for (const M of sewNet().mh) { const l = decLot(M.x, M.y), dens = decDens(G, l && l.kind); if (!(dens > 0) || decH(2, ri, M.id) >= dens) continue;
    put({ k, mh: M.id, x: M.x, y: M.y, z: 0, v: 0, ph: decH(5, ri, M.id) }); } }
function decBags(k, ri, put) {   // rubbish bags at the foot of a back wall, by its ends — where the wall stands ≥ DECOR.back from its lot's edge (off the ring)
  const row = PROP[k], G = row.gdzie, r = row.r, pv = typeof paveNet === 'function' ? paveNet() : null;
  FIXED.forEach((F, fi) => { if (!decBld(F, G)) return; const dens = decDens(G, decDist(F)); if (!(dens > 0)) return;
    for (let e = 0; e < 4; e++) { if (decSetback(F, e) < DECOR.back) continue; const [a0, a1] = decWall(F, e), n = Math.max(1, Math.floor((a1 - a0) / G.co));
      for (let j = 0; j < n; j++) { if (decH(2, ri, fi, e, j) >= dens) continue; const end = decH(1, ri, fi, e, j) < 0.5, u = n === 1 ? (end ? a0 + 0.5 : a1 - 0.5)
        : a0 + (a1 - a0) * (j + (end ? 0.15 : 0.85)) / n; if (u < a0 + 0.4 || u > a1 - 0.4) continue;
        const [x, y] = decPt(F, e, u, 0.2), ok = [-r, 0, r].every((a) => [0.06, 0.2, 0.34].every((d) => { const [px, py] = decPt(F, e, u + a, d);
          return decLot(px, py) && !inWater(px, py) && !decSolid(F, px, py) && !decDecorHit(px, py, 0.05); }));   // (the heap: ±r along the wall, 0.06–0.34 b out)
        const why = !ok ? 'spot' : decRingD(x, y) < r + DECOR.body ? 'ring' : decTaken(fi, e, u - r, u + r, 0, 0.3) || decKeepOff(F, fi, e, u - r, u + r, 0) ? 'taken' : '';
        if (why) { DECOR.why[why] = (DECOR.why[why] || 0) + 1; continue; }
        if (pv && pv.edges.some((E) => decSegD(pv.nodes[E.a], pv.nodes[E.b], x, y) < r + DECOR.body)) continue;   // (the pavement net — the walk graph — as built)
        if (ROOFNET.ladders.some((L) => Math.hypot(L.base.x - x, L.base.y - y) < 1)) continue;
        decTake(fi, e, [u - r, u + r, 0, 0.3]); put({ k, F, fi, e, u, x, y, z: 0, v: Math.floor(decH(3, ri, fi, e, j) * 997), n: 2 + Math.floor(decH(4, ri, fi, e, j) * 4) }); } } }); }
function decSegD(A, B, x, y) { const dx = B.x - A.x, dy = B.y - A.y, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / L2));
  return Math.hypot(A.x + dx * t - x, A.y + dy * t - y); }
function decorItems() {   // every decoration of this board (cached): the rows in DECORROWS's order, ids in order — the same on every machine
  if (DECOR.items) return DECOR.items; DECOR.gen++; DECOR.items = []; DECOCC.clear();   // (a page is one board: built once — gen tells the view's caches)
  if (!DECOR.on) return DECOR.items; const t0 = typeof performance === 'object' ? performance.now() : 0, out = DECOR.items;
  DECORROWS.forEach((k, ri) => { const row = PROP[k]; if (row.fiz !== null) return; DECORNA[row.gdzie.na](k, ri, (q) => { q.i = out.length; out.push(q); }); });
  if (typeof latkaDecor === 'function') latkaDecor(out);   // Z368 (zedyt, D721): the editor's patch, only while one is loaded (latka_apply.js)
  DECOR.ms = (typeof performance === 'object' ? performance.now() : 0) - t0; return out; }
const DECOROF = new Map();
function decorOf(F) {   // a building's wall decorations (the view's hook after its walls, view_build.js)
  if (!DECOR.items || DECOROF.gen !== DECOR.gen) { DECOROF.clear(); for (const q of decorItems()) if (q.e != null && q.F && PROP[q.k].rys && q.k !== 'worki') {
    if (!DECOROF.has(q.F)) DECOROF.set(q.F, []); DECOROF.get(q.F).push(q); } DECOROF.gen = DECOR.gen; }
  return DECOROF.get(F) || null; }
function decorAnchor(q) {   // where an item meets the ground plane (tests: no lane, no ring): a wall item's tip over its lot, a roof's middle, the spot itself
  return q.e != null && q.k !== 'worki' ? decPt(q.F, q.e, q.u, PROP[q.k].gl + 0.03) : [q.x, q.y]; }
function decorStats() {   // per row: how many (the fire escapes: ROOFNET rows), the build's time
  const n = Object.fromEntries(DECORROWS.map((k) => [k, 0])); for (const q of decorItems()) n[q.k]++; n.schody_ppoz = PPOZ.ladders.length;
  return { n, ms: Math.round(DECOR.ms * 10) / 10 }; }
