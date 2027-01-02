// @furki rank=625 core
// @furki export=ZYCIE,ZYCIEROWS,ZYKIND,ZYZACH,ZYZK,FEEDLOK,zyPora,zyRowAt,zyK,zyAuto,zyKinds,zyCol,pedLook,zyStep,zyLawka,zyNetRows,feedSkip,eventNear
// @furki switch=ZYCIE url=zycie default=on z=Z336 d=D1465 v=v271 — ZYCIE=0: every district alike and the night as busy as the day — the town's
// @furki switch=ZYCIE — cars, people, their kinds, colours and pauses as v271 (zycie.js; the traces are v271's)
// @furki switch=FEEDLOK url=feedlok default=on z=Z336 d=D1466 v=v271 — FEEDLOK=0: the booth's, the drawbridge's and the services' lines told to
// @furki switch=FEEDLOK — everybody on the board, a system line repeated as often as it happens (as v271)
// furki — Z336 (zzycie, D1465–D1469, OWN; docs/obserwacja-2912.md — 40 runs of ten minutes by a junction with an idle player): the city
// looked the same everywhere and at every hour — the same B, C, D, bus and police car in the same shares, the same p1–p6 walkers at the same
// pace, as many of them at 3 a.m. as at noon — and its feed said the same line again and again to everybody (the booth 11 times in 10
// minutes, the drawbridge 9 times on every junction of the board). Two parts, both data rows:
// 1. ZYCIEROWS — a row per district kind (CITY.areas kind; the countryside's areas share the row `wies`) and per time of day (zyPora: dzien
//    5–18, wieczor 18–22, noc 22–5 — the world's clock with the uncle's jump, W.dayOff):
//      gestosc [cars, people] — × the town's number of cars and walkers round a player standing there (world_city.js cityTrafficNeed,
//        cityFloorNeed, spawn_rush.js, peds_fair.js — the same hook as the countryside's ruralK: zyK);
//      auta — of an ordinary car the traffic was born with (B, C, D after M8's mix) the share that becomes: a VT row (TRACTOR, TVVAN,
//        KEBAB, RARE, POLICE — an upper-case key) or the same car with a body of view_cars.js (taxi, maluch, fastback — our Polonez, kombi,
//        saloon, pickup, van — a lower-case key: V.look, the host's; a guest gets it in the look code); policja — the share of the traffic's
//        police cars kept there (the rest are plain B);
//      ludzie — the shares of the walkers' kinds (peds_pace.js PACE.kinds and ZYKIND's: doker, turysta, student, pijany, impreza), their pace
//        by the kind; kolory — a kind's clothes there (MAT.ped keys, view_zycie.js); zach — its ambient behaviours (ZYZACH).
//    Every choice is a hash of the world's seed and the car's uid or the walker's number (rnd.js h32) — never a draw: the town's streams stay
//    where they were, only what is born differs. ZYCIE.on false: as v271 to the bit (the traces).
// 2. FEEDLOK — the feed's lines: a system line said to everybody (kinds of FEEDLOK.cd) is not said again within its cooldown; a line about a
//    place (the ringing booth, the drawbridge, a service's call) goes only to the players within its reach of it (eventNear), each of them
//    at most once a cooldown (the booth: once in 5 minutes). The lines carry no state of the game: the traces are the same with it on or off.
const ZYCIE = { on: CITYSW('zycie', typeof FURKI_ZYCIE !== 'undefined' ? FURKI_ZYCIE : true), every: 10, gap: 300, slowCap: 0.45,   // (every: the behaviours' look,
  // steps; gap: after one, his own pause; slowCap: D1880, the slow kinds' pull at most in a day row)
  lawka: { r: 8, t: [700, 1600], go: 300, every: 30, pid0: 8e6 } };   // (D1750: a bench in r b, his way there clear and off the road; t: how long he sits,
  // steps; go: deptak.js SIT.go; every: the benches' pensioners looked at, steps; pid0: their numbers, as ludzie.js LUDZ.pid0)
const ZYLAWKI = LIFE.pool({ id: 'lawki', ring: [24, 34], born: [9, 24], budget: { per: 2 }, z: 'Z336', step: 'zycie.js: zyLawkiBorn' });   // D1750
Object.assign(RND, { ZYCIE: 120, ZYZACH: 121, ZYKOL: 122 });   // (rnd.js: the car's swap, the walker's pause, his clothes)
const ZYPORY = [['noc', 22, 5], ['wieczor', 18, 22], ['dzien', 5, 18]];   // [name, from, to] hours
// the new walkers' kinds: [walk × the median, ± spread by the pace trait, run × PACE.run] (as PACE.kinds without the share — the share is the district's)
const ZYKIND = { doker: [1.02, 0.06, 1.02], turysta: [0.88, 0.06, 0.92], student: [1.1, 0.08, 1.06], pijany: [0.62, 0.12, 0.75], impreza: [0.94, 0.1, 1] };
// (by day a district's walkers keep the town's median pace — z169_pace_test pins the original's 0.065: the slow kinds (senior, kid, turysta)
// at most 0.45 and the plain walkers ≥ 0.25 of a row, so the median falls among them, not on a kinds' boundary; Śródmieście a little faster;
// v274q D1880: the cap is the code's, zyCapSlow and ZYCIE.slowCap, counting every slow kind of the row)
// the ambient behaviours: who (kinds), when (pory; none — always), the chance at each look (ZYCIE.every steps), how long he stands (steps), what
// is drawn over him (view_zycie.js) — he stops on the pavement ('idle', sim.js stepPed) and walks on after it; lawka (D1750): said only sitting
// on a bench (zyLawka; deptak.js stepSit), the benches' pensioners born there too (zyLawkiBorn)
const ZYZACH = {
  hik: { kto: ['pijany'], pory: ['wieczor', 'noc'], co: 0.03, czas: 80, napis: 'hik!' },
  fajka: { kto: ['doker'], co: 0.014, czas: 170, napis: 'fajka…' },
  dzwig: { kto: ['doker'], pory: ['dzien'], co: 0.008, czas: 60, napis: 'opuszczaj, kurwa!' },
  foto: { kto: ['turysta'], co: 0.025, czas: 60, napis: 'pstryk!' },
  telefon: { kto: ['brisk'], pory: ['dzien', 'wieczor'], co: 0.015, czas: 90, napis: '…sprzedawaj!' },
  gierek: { kto: ['senior'], pory: ['dzien'], co: 0.01, czas: 300, napis: 'za Gierka było lepiej', lawka: true },   // (lawka: said sitting on a free bench in reach)
  szlug: { kto: ['sporty'], pory: ['wieczor', 'noc'], co: 0.012, czas: 130, napis: 'masz szluga?' },
  berek: { kto: ['kid'], pory: ['dzien'], co: 0.015, czas: 40, napis: 'berek!' },
  impreza: { kto: ['impreza'], pory: ['wieczor', 'noc'], co: 0.02, czas: 90, napis: 'łuuu!' },
  bozia: { kto: ['senior'], co: 0.012, czas: 120, napis: 'szczęść Boże' } };
const zyG = (a, p) => [a, p];   // (gestosc: [cars, people])
const ZYCIEROWS = {
  srodmiescie: { opis: 'biura i taksówki za dnia, puste nocą',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.85, 0.7), noc: zyG(0.5, 0.3) },
    auta: { dzien: { taxi: 0.22, saloon: 0.2, kombi: 0.15, TVVAN: 0.02 }, wieczor: { taxi: 0.35, saloon: 0.15 }, noc: { taxi: 0.5, POLICE: 0.08 } },
    ludzie: { dzien: { brisk: 0.3, plain: 0.38, student: 0.1, senior: 0.1, kid: 0.04, sporty: 0.08 },
      wieczor: { plain: 0.35, brisk: 0.2, impreza: 0.2, student: 0.1, pijany: 0.05, sporty: 0.1 }, noc: { plain: 0.25, impreza: 0.25, pijany: 0.3, brisk: 0.1, sporty: 0.1 } },
    kolory: { brisk: ['garnitur', 'garnitur2'] }, zach: ['telefon', 'impreza', 'hik'] },
  stare: { opis: 'turyści za dnia, knajpy nocą',   // v283 (D3099): by day more old cars for show (RARE 0.15 → 0.2) and fewer of the estate's own
  // maluchy and fastbacks (0.15 / 0.12 → 0.08 / 0.07) — the Starówka's cars apart from the Blokowisko's (zzycie: osiedle–stare 0.25 ≥ 0.25 at the edge)
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(1, 1), noc: zyG(0.8, 0.9) },
    auta: { dzien: { RARE: 0.2, maluch: 0.08, fastback: 0.07, taxi: 0.08 }, wieczor: { taxi: 0.3, maluch: 0.15, RARE: 0.05 }, noc: { taxi: 0.45, POLICE: 0.06 } },
    ludzie: { dzien: { turysta: 0.35, plain: 0.25, senior: 0.05, kid: 0.05, brisk: 0.15, sporty: 0.15 },
      wieczor: { turysta: 0.3, impreza: 0.3, plain: 0.2, pijany: 0.1, senior: 0.1 }, noc: { impreza: 0.4, pijany: 0.3, turysta: 0.15, plain: 0.15 } },
    zach: ['foto', 'impreza', 'hik'] },
  osiedle: { opis: 'emeryci i dzieciaki za dnia, dresy i menele nocą',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.9, 0.8), noc: zyG(0.6, 0.35) },
    auta: { dzien: { maluch: 0.25, fastback: 0.25, kombi: 0.1 }, wieczor: { fastback: 0.3, maluch: 0.2 }, noc: { fastback: 0.3, maluch: 0.15, POLICE: 0.05 } },
    ludzie: { dzien: { senior: 0.3, kid: 0.15, plain: 0.3, sporty: 0.15, brisk: 0.1 }, wieczor: { sporty: 0.3, plain: 0.3, senior: 0.15, pijany: 0.15, kid: 0.1 },
      noc: { sporty: 0.3, pijany: 0.4, plain: 0.3 } },
    kolory: { sporty: ['dres', 'dres2'], senior: ['emeryt', 'emeryt2'] }, zach: ['gierek', 'szlug', 'hik'] },
  ogrody: { opis: 'działkowicze i emeryci, mało policji, nocą prawie nikt',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.7, 0.6), noc: zyG(0.4, 0.2) }, policja: 0.3,
    auta: { dzien: { maluch: 0.3, kombi: 0.15, RARE: 0.03 }, wieczor: { maluch: 0.25 }, noc: { maluch: 0.2 } },
    ludzie: { dzien: { senior: 0.3, kid: 0.1, plain: 0.3, sporty: 0.2, brisk: 0.1 }, wieczor: { senior: 0.25, plain: 0.4, sporty: 0.2, kid: 0.15 },
      noc: { plain: 0.5, pijany: 0.3, sporty: 0.2 } },
    kolory: { senior: ['emeryt', 'emeryt2'] }, zach: ['gierek', 'berek', 'hik'] },
  port: { opis: 'dokerzy i dostawczaki, nocą pusto i pijacko',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.7, 0.6), noc: zyG(0.5, 0.4) },
    auta: { dzien: { van: 0.3, pickup: 0.2, kombi: 0.1 }, wieczor: { van: 0.2, pickup: 0.15 }, noc: { van: 0.12, POLICE: 0.06 } },
    ludzie: { dzien: { doker: 0.45, plain: 0.3, brisk: 0.1, senior: 0.1, sporty: 0.05 }, wieczor: { doker: 0.35, plain: 0.3, pijany: 0.2, impreza: 0.15 },
      noc: { doker: 0.3, pijany: 0.4, plain: 0.3 } },
    zach: ['fajka', 'dzwig', 'hik'] },
  nadmorze: { opis: 'plażowicze za dnia, imprezy nocą',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(1, 1), noc: zyG(0.75, 0.8) },
    auta: { dzien: { kombi: 0.2, taxi: 0.08, KEBAB: 0.03 }, wieczor: { taxi: 0.2, KEBAB: 0.04 }, noc: { taxi: 0.3, KEBAB: 0.05 } },
    ludzie: { dzien: { turysta: 0.15, sporty: 0.25, plain: 0.34, kid: 0.08, senior: 0.1, brisk: 0.08 }, wieczor: { impreza: 0.3, turysta: 0.25, plain: 0.25, pijany: 0.1, sporty: 0.1 },
      noc: { impreza: 0.45, pijany: 0.3, plain: 0.25 } },
    zach: ['foto', 'impreza', 'hik'] },
  zaklady: { opis: 'robotnicy i dostawczaki',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.7, 0.5), noc: zyG(0.4, 0.25) },
    auta: { dzien: { van: 0.35, pickup: 0.25 }, wieczor: { van: 0.2 }, noc: { van: 0.1 } },
    ludzie: { dzien: { doker: 0.5, plain: 0.35, brisk: 0.15 }, wieczor: { doker: 0.4, plain: 0.3, pijany: 0.3 }, noc: { doker: 0.4, pijany: 0.3, plain: 0.3 } },
    zach: ['fajka', 'hik'] },
  wies: { opis: 'stare polonezy, maluchy i traktory; nocą cisza',
    gestosc: { dzien: zyG(1, 1), wieczor: zyG(0.8, 0.7), noc: zyG(0.5, 0.3) },
    auta: { dzien: { TRACTOR: 0.12, fastback: 0.3, maluch: 0.25 }, wieczor: { fastback: 0.3, maluch: 0.2, TRACTOR: 0.05 }, noc: { fastback: 0.3, maluch: 0.2 } },
    ludzie: { dzien: { senior: 0.3, kid: 0.1, plain: 0.3, sporty: 0.2, brisk: 0.1 }, wieczor: { senior: 0.3, plain: 0.4, pijany: 0.15, sporty: 0.15 }, noc: { plain: 0.5, pijany: 0.5 } },
    kolory: { senior: ['emeryt', 'emeryt2'] }, zach: ['bozia', 'hik'] } };
ZYCIEROWS.stocznia = { ...ZYCIEROWS.zaklady, opis: 'stoczniowcy i dostawczaki' };
const ZYRURAL = new Set(['ogrody', 'centrum', 'pole', 'gospodarstwo', 'las']);   // (a countryside area of these kinds: the row `wies`)
const ZYKOLORY = { doker: ['doker', 'doker2'], turysta: ['turysta', 'turysta2', 'turysta3'], student: ['student', 'student2'], pijany: ['menel', 'menel2'],
  impreza: ['impreza', 'impreza2', 'impreza3'] };   // a new kind's clothes anywhere (a district's kolory first)
// v274q (D1880): the slow kinds' cap by day (≤ 0.45 of a row, the rule of 3ebebcd4 above) is the code's now and counts every slow kind of the
// row — the hand-tuned rows counted only the town's own kinds; Nadmorze's tourists on top of its pensioners and children made 0.48: the seaside
// walked at its own median 0.0605, and z169_pace_test's town crowd (seed 7, ~60 % born at the seaside) sat at 0.0615 as soon as v274f's
// behaviours moved who is born where. A kind counts by its pull on the median: 2 × its part walking below the town's median − 1, by its walk ×,
// its spread and the pace trait's triangular draw (traits.js traitDraw) — a pensioner, a child, a tourist, a drunk 1, a partygoer 0.87, the
// plain walkers 0, the fast ones below 0 (not counted). A row over the cap: its slow kinds' shares scaled down together (the district keeps
// its own mix among them), the rest to the plain walkers. Nadmorze's row is written within it (its own median 0.065).
function zyBelow(m, s) {   // of a kind walking × m ± s the part below the town's median (PACE.mid): the pace trait t ≤ x0, t triangular on 0–1
  const x0 = s > 0 ? (1 / m - 1 + s) / (2 * s) : m < 1 ? 1 : m > 1 ? 0 : 0.5; if (x0 <= 0) return 0; if (x0 >= 1) return 1;
  return x0 <= 0.5 ? 2 * x0 * x0 : 1 - 2 * (1 - x0) * (1 - x0); }
function zyCapSlow(KL, cap) {   // KL: a row's PACE.kinds list (shares summing to 1), changed in place; → true if it was over the cap
  const pull = (q) => 2 * zyBelow(q[2], q[3]) - 1; let sp = 0; for (const q of KL) if (pull(q) > 0) sp += q[1] * pull(q);
  if (sp <= cap + 1e-6) return false; const f = cap / sp; let P = KL.find((q) => q[0] === 'plain');
  if (!P) { const b0 = PACE.kinds.find((q) => q[0] === 'plain'); KL.push(P = ['plain', 0, b0[2], b0[3], b0[4]]); }
  for (const q of KL) if (pull(q) > 0) { P[1] += q[1] * (1 - f); q[1] *= f; } return true; }
// the rows' kinds as PACE.kinds lists, per row and time (built once): [kind, share, walk ×, spread, run ×]
const ZYKLIST = {};
for (const [d, R] of Object.entries(ZYCIEROWS)) { ZYKLIST[d] = {};
  for (const [pora, sh] of Object.entries(R.ludzie || {})) { const tot = Object.values(sh).reduce((a, b) => a + b, 0) || 1;
    ZYKLIST[d][pora] = Object.entries(sh).map(([k, s]) => { const base = PACE.kinds.find((q) => q[0] === k), z = ZYKIND[k];
      return base ? [k, s / tot, base[2], base[3], base[4]] : [k, s / tot, z[0], z[1], z[2]]; });
    if (pora === 'dzien') zyCapSlow(ZYKLIST[d][pora], ZYCIE.slowCap); } }   // (D1880: the day rows' cap)
// the countryside's data: the VT rows its row may swap in are its country models too (wies.js RURAL is built before: its draw is unchanged)
if (ZYCIE.on && MAPCAP.rural && Array.isArray(CITY.rural.models)) for (const k of Object.keys(ZYCIEROWS.wies.auta.dzien)) if (/^[A-Z]/.test(k) && VT[k]
  && !CITY.rural.models.includes(k)) CITY.rural.models.push(k);
function zyPora(W) { const h = hourOf(Math.max(0, (W && W.cycle) || 0) + ((W && W.dayOff) || 0));   // the time of day the world shows (dayclock.js; the uncle's jump)
  for (const [n, a, b] of ZYPORY) if (a < b ? h >= a && h < b : h >= a || h < b) return n; return 'dzien'; }
function zyRowAt(x, y) {   // the district row at (x, y), or null (a district with none, the estate's board)
  if (!MAPCAP.city || !CITY.areas) return null; const L = CITY.areas; let A = null;   // (the first area round (x, y) — v283perfC: a loop, no closure a call)
  for (let i = 0; i < L.length; i++) { const Q = L[i]; if (x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) { A = Q; break; } } if (!A) return null;
  return (A.rural && ZYRURAL.has(A.kind) ? ZYCIEROWS.wies : ZYCIEROWS[A.kind]) || null; }
const zyOn = () => ZYCIE.on && MAPCAP.city;   // (MAPCAP.city: a town board, CITY there — Z233, D1873: no CITY? test)
function zyK(k, q, W) {   // the town's number of cars (k 'cars') or walkers ('peds') round a player at q × the district's at this hour (1: no row)
  if (!zyOn() || !q) return 1; const R = zyRowAt(q.x, q.y), g = R && R.gestosc && R.gestosc[zyPora(W)]; return g ? g[k === 'cars' ? 0 : 1] : 1; }
const lifeK = (k, q, W) => ruralK(k, q) * zyK(k, q, W);   // (the countryside's share and the district's hour together — the callers' one factor)
function zyAuto(W, m, uid, x, y) {   // traffic_spawn.js: the model the traffic picked → [model, look] of the district's row (look null: the type's own)
  if (!zyOn()) return [m, null]; const R = zyRowAt(x, y); if (!R) return [m, null]; const pora = zyPora(W), u = u01(h32(RND.ZYCIE, W.seed | 0, uid | 0));
  if (m === 'POLICE') return R.policja != null && u >= R.policja ? ['B', null] : [m, null];   // (fewer patrols where the row says so: a plain car)
  if (!['B', 'C', 'D'].includes(m)) return [m, null]; const mix = R.auta && R.auta[pora]; if (!mix) return [m, null]; let a = 0;
  for (const [k, w] of Object.entries(mix)) { a += w; if (u < a) return /^[A-Z]/.test(k) ? (VT[k] ? [k, null] : [m, null]) : k === 'van' ? ['C', 'van'] : [m, k]; }
  // (van: a delivery van on the slow car, as drvmind's delivery archetype — never VT.VAN, the kit's melon van with its own line and scene)
  if (typeof limoNoc === 'function' && limoNoc(W, R, pora, uid, x, y)) return ['LIMO', null];   // (v274d, D1770: by the club and the hotels at night — limuzyna.js)
  return [m, null]; }
function zyKinds(W, x, y) {   // peds_pace.js paceBorn: the walkers' kinds born at (x, y) now — a PACE.kinds list, or null (the town's own)
  if (!zyOn()) return null; const R = zyRowAt(x, y); if (!R) return null; const d = Object.keys(ZYCIEROWS).find((k) => ZYCIEROWS[k] === R);
  return (ZYKLIST[d] && ZYKLIST[d][zyPora(W)]) || null; }
function zyCol(W, p, key) {   // his clothes: the district's for his kind, a new kind's own, else null — the colour he was born with (a hash, no draw)
  const R = zyRowAt(p.x, p.y), L = (R && R.kolory && R.kolory[p.paceK]) || ZYKOLORY[p.paceK]; if (!L) return null;
  return L[Math.floor(u01(h32(RND.ZYKOL, W.seed | 0, key | 0)) * L.length)]; }
const pedLook = (p) => (p.ubior && (p.ubiorNa == null || p.ubiorNa === p.col) ? p.ubior : p.col);   // v274n (D1865): what he wears — the district's clothes only
// over the colour they were given on (p.ubiorNa); a role's colour set on him later (a band, a fare, a paramedic, a hunter) wins (the view, town.mjs's frame)
const ZYBUSY = new Set(['cop', 'role', 'dog', 'ven', 'busk', 'lud', 'mate', 'driver', 'car', 'scoot', 'wit', 'angry']);   // (anyone with a job of his own: never paused)
const zyBusy = (p) => !!(p.cop || p.role || p.dog || p.ven || p.busk || p.lud || p.mate || p.driver || p.car || p.scoot || p.wit || p.angry);   // (ZYBUSY's keys, named
// loads — v283perfB: the same truth as the loop over the set, cheaper)
function zyStep(W) {   // sim.js cityPeds, every ZYCIE.every steps: a walker of a row's kind may stop for one of its behaviours (a hash of him and the step)
  const c = taktC(W, 'zycie'); if (!zyOn() || c % ZYCIE.every) return; const pora = zyPora(W); if (!(c % ZYCIE.lawka.every)) zyLawkiBorn(W, pora);   // (takt.js)
  for (const p of W.peds) { const onB = p.mode === 'sit' && zyOnBench(p); if ((p.mode !== 'walk' && !onB) || p.zyN == null || !p.paceK) continue;
    if (p.zy && W.cycle - p.zy.c < p.zy.t + ZYCIE.gap) continue; if (zyBusy(p)) continue;
    const R = zyRowAt(p.x, p.y); if (!R || !R.zach) continue; let acc = 0, u = -1;   // (v274f, D1791: one roll a look, his kind's behaviours there weighted by their chances
    // — the first no longer hides the rest: the port's docker tried only „fajka”, „opuszczaj, kurwa!” never came)
    for (const id of R.zach) { const Z = ZYZACH[id]; if (!Z.kto.includes(p.paceK) || (Z.pory && !Z.pory.includes(pora)) || (onB && !Z.lawka)) continue; acc += Z.co;
      if (u < 0) u = u01(h32(RND.ZYZACH, W.seed | 0, p.zyN | 0, W.cycle | 0)); if (u >= acc) continue;   // (the roll past this one's share: maybe the next one —
      // one roll: the same hash for each, v283perfC)
      if (onB) { p.zy = { k: id, c: W.cycle, t: Math.max(0, p.timer | 0) }; break; }   // D1750: one who sat down on a bench himself (deptak.js sitDown) grumbles there
      const i = Z.lawka ? zyLawka(W, p) : -1;   // D1750: a pensioner grumbles on a real bench (deptak.js stepSit: over to it, up when a car comes, a blast)
      if (i >= 0) { if (request(W, p, 'sit')) { const L = ZYCIE.lawka, u = u01(h32(RND.ZYZACH, W.seed | 0, p.zyN | 0, W.cycle | 0, 1));
        p.seatI = i; p.sitGo = 0; p.timer = L.t[0] + Math.floor(u * (L.t[1] - L.t[0])); p.zy = { k: id, c: W.cycle, t: p.timer + L.go }; } break; }
      if (Z.lawka) break;   // (a bench's word and no bench in reach: he walks on — never said standing on the pavement)
      if (request(W, p, 'idle')) { p.timer = Z.czas; p.zy = { k: id, c: W.cycle, t: Z.czas }; } break; } } }
const zyOnBench = (p) => { const s = CITYCT && CITYCT.seats[p.seatI]; return !!s && s.k === 'bench' && Math.hypot(s.x - p.x, s.y - p.y) < 0.02; };   // (sitting on it)
function zyLawkiBorn(W, pora) {   // D1750: by day the benches of a district whose pensioners grumble there (a row's zach with a lawka behaviour, its
  // ludzie with seniors) keep up to ZYLAWKI.budget.per of them sitting near each player — born on a free bench out of everyone's sight, already
  // grumbling; up and off as any sitter (deptak.js stepSit: a car, his time; peds_react.js panic: a blast), then one of the town's walkers
  const ZL = []; for (const p of W.peds) { if (p.zyL && p.mode !== 'sit') { p.zyL = 0; p.ownBud = 0; } if (p.zyL) ZL.push(p); }   // (up from his bench: counted as the
  // town's again — sim.js cityPeds; ZL, v283perfC: the benches' own still on them — each eye's count over these, a newcomer joins them)
  if (!CITYCT || !CITYCT.seats.length) return; const S = CITYCT.seats; zyBenches(); const [lo, hi] = ZYLAWKI.born, r1 = ZYLAWKI.ring[0];
  const E = lifeEyes(W).map((Q) => posOf(W, Q)).filter(Boolean); if (!E.length) return; let taken = null;
  for (const q of E) { const mine = ZYBENCH.i.filter((i) => Math.hypot(S[i].x - q.x, S[i].y - q.y) < r1 && zyLawkaRow(S[i], pora)); if (!mine.length) continue;
    taken = taken || seatTaken(W); const on = ZL.filter((p) => p.zyL && p.mode === 'sit' && Math.hypot(p.x - q.x, p.y - q.y) < r1).length;
    if (on >= ZYLAWKI.budget.per) continue;
    const free = mine.filter((i) => !taken.has(i) && !d2SeatOff(W, i) && E.every((e) => Math.hypot(S[i].x - e.x, S[i].y - e.y) >= lo)
      && Math.hypot(S[i].x - q.x, S[i].y - q.y) <= hi && NEAR.out(W, S[i].x, S[i].y)); if (!free.length) continue;
    const u = (k) => u01(h32(RND.ZYZACH, W.seed | 0, W.cycle | 0, k)), i = free[Math.floor(u(1) * free.length)], s = S[i], L = ZYCIE.lawka;
    const key = L.pid0 + (W.zyLN = (W.zyLN || 0) + 1), T = L.t[0] + Math.floor(u(2) * (L.t[1] - L.t[0])), K = PACE.kinds.find((k) => k[0] === 'senior');
    const p = paceBorn(W, { x: s.x, y: s.y, h: s.h, spd: 0.05, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(u(3) * 6)], lot: s.lot, dir: 1, ci: 0, tx: s.x, ty: s.y,
      mode: 'sit', timer: T, cool: 0, seatI: i, sitGo: 0, pid: key });
    const o = paceOf(W.seed ?? 7, key, [K]); Object.assign(p, { spd: o.walk, pace: o.walk, runV: o.run, paceK: 'senior', zyN: key, zyL: 1, ownBud: 1 });   // (a pensioner)
    const c = zyCol(W, p, key); if (c) { p.ubior = c; p.ubiorNa = p.col; } p.zy = { k: zyLawkaRow(s, pora), c: W.cycle, t: T }; W.peds.push(p); ZL.push(p); taken.add(i); } }
function zyLawkaRow(s, pora) {   // the bench's district: its pensioners' bench behaviour now (a ZYZACH key), or null
  const R = zyRowAt(s.x, s.y), sh = R && R.ludzie && R.ludzie[pora]; if (!R || !R.zach || !sh || !sh.senior) return null;
  return R.zach.find((id) => ZYZACH[id].lawka && ZYZACH[id].kto.includes('senior') && (!ZYZACH[id].pory || ZYZACH[id].pory.includes(pora))) || null; }
const zyBenches = () => { const S = CITYCT.seats; if (!ZYBENCH || ZYBENCH.n !== S.length) ZYBENCH = { n: S.length, i: S.map((s, i) => (s.k === 'bench' ? i : -1)).filter((i) => i >= 0) }; };
let ZYBENCH = null;   // the boards' benches (CITYCT.seats of kind 'bench': courts.js yards and squares, props2.js parks), built again when the seats grow
function zyLawka(W, p) {   // D1750: the nearest free bench within ZYCIE.lawka.r b of him, his way there clear of buildings and every point of it on a lot
  // (lots hold their pavements, never the carriageway: he does not cut across a street) — its seat's index, or −1
  const S = CITYCT && CITYCT.seats; if (!S || !S.length) return -1; zyBenches();
  const r = ZYCIE.lawka.r, near = ZYBENCH.i.filter((i) => Math.hypot(S[i].x - p.x, S[i].y - p.y) <= r); if (!near.length) return -1;
  near.sort((a, b) => Math.hypot(S[a].x - p.x, S[a].y - p.y) - Math.hypot(S[b].x - p.x, S[b].y - p.y) || a - b); const taken = seatTaken(W);
  for (const i of near) { const s = S[i]; if (taken.has(i) || d2SeatOff(W, i) || !stimClear(p.x, p.y, s.x, s.y)) continue;
    const n = Math.ceil(Math.hypot(s.x - p.x, s.y - p.y) / 0.25); let ok = true;
    for (let k = 0; k <= n && ok; k++) if (!lotAtXY(p.x + (s.x - p.x) * k / n, p.y + (s.y - p.y) * k / n)) ok = false;
    if (ok) return i; }
  return -1; }
// D1751: the behaviours on a network guest — NETF 'zy', rows [net id, behaviour (ZYZK's index), its first step, its steps] of the people in his view
// who stopped (or sat down) for one now. Not derivable from the frame: his kind, his birth's key (p.zyN) and the step's hash never travel, and
// 'idle' is anyone's pause. A row only while one is on (most frames: no key; a new one, an end — told; once a second again, NETF.every)
const ZYZK = Object.keys(ZYZACH);
function zyNetRows(W, c) {   // the host: what this guest is told ([] none: send below tells him the end once; a world without people — rails, hedges' test worlds — tells nothing, D1905)
  const o = []; for (const p of (c && c.pedN) || W.peds || []) { const z = p.zy; if (!z || (p.mode !== 'idle' && p.mode !== 'sit' && p.mode !== 'rezStoi') || W.cycle - z.c > z.t) continue;   // (Z515: rezyser.js's word)
    if (c && c.near && !c.near(p.x, p.y)) continue; o.push([c && c.nid ? c.nid(p) : 0, ZYZK.indexOf(z.k), z.c, z.t]); }
  return o.length ? o : null; }
if (typeof NETF === 'object') NETF.add({ key: 'zy', name: 'zycie', on: () => zyOn(), of: (W, id, c) => zyNetRows(W, c), send: (out) => out || [],
  apply: (W, d) => { if (!Array.isArray(d) || !W.byNid) return; for (const [n, k, c0, t] of d) { const p = W.byNid.get(n);
    if (p && ZYZK[k]) p.zy = { k: ZYZK[k], c: c0, t }; } } });   // (the guest's person by his net id: replicate.mjs W.byNid — the view draws his word as the host's)
// ---- 2. FEEDLOK: the feed's lines
const FEEDLOK = { on: CITYSW('feedlok', typeof FURKI_FEEDLOK !== 'undefined' ? FURKI_FEEDLOK : true), cd: { door: 1380, wanted: 1380, veh: 1380 }, keep: 64,
  near: { svc: 40, booth: 40, draw: 45 }, booth: 6900, draw: 6900 };   // (near: b — who is told of a service's call, a ringing booth, the drawbridge;
  // booth, draw: their lines once in 5 min to one player)
// (cd: a kind's cooldown in steps, 60 s — a system line said to everybody; kinds not here, a kill, a hit, are said every time)
function feedSkip(W, kind, text, to) {   // sim.js event: true — the same line went to the same reader(s) within its cooldown (it is not said again)
  if (!FEEDLOK.on || !W) return false; const cd = to == null ? FEEDLOK.cd[kind] : W.feedCdTo && W.feedCdTo[`${to}|${text}`];
  if (!cd) return false; const S = W.feedSeen || (W.feedSeen = {}), key = `${to == null ? '*' : to}|${text}`, c0 = S[key];
  if (c0 != null && W.cycle - c0 < cd) return true; S[key] = W.cycle;
  const ks = Object.keys(S); if (ks.length > FEEDLOK.keep) for (const k of ks) if (W.cycle - S[k] > 6000) delete S[k];
  return false; }
function eventNear(W, kind, text, x, y, r, cd) {   // a line about a place: to each player within r b of (x, y), at most once in cd steps each (FEEDLOK off: to all, as before)
  if (!FEEDLOK.on) { event(W, kind, text); return; } const C = W.feedCdTo || (W.feedCdTo = {});
  for (const P of W.players || []) { if (P.dead) continue; const q = posOf(W, P); if (Math.hypot(q.x - x, q.y - y) > r) continue;
    C[`${P.id}|${text}`] = cd || FEEDLOK.cd[kind] || 1380; event(W, kind, text, P.id); } }
onPlayerGone((W, id) => { const P = (W.players || []).find((Q) => Q.id === id), nm = P && P.name ? String(P.name) : '';   // D1870 (Z231:
  const his = new RegExp(`(^|\\D)${String(id).replace(/\W/g, '\\$&')}(\\D|$)`);   // (his id as a whole number in a line: „policja widziała: 7 → Dzik [BOT]”)
  for (const S of [W.feedSeen, W.feedCdTo]) if (S) for (const k of Object.keys(S)) if (k.startsWith(`${id}|`)
    || (k.startsWith('*|') && ((nm && k.includes(nm)) || his.test(k.slice(2))))) delete S[k]; });
// a departed page's id is nobody's key — his lines' cooldowns go with him; D2207 (v276k): a line to everybody, '*|…', that names him too
// (weapons.js pname: his name, else his id — police_fair.js „policja widziała: A → B”): it is never said again, its cooldown kept him in W.feedSeen
