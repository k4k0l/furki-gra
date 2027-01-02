// @furki rank=1356 core
// @furki export=POSTAWA,POSTAWAROWS,ZACH,ZACHROWS,LUDNA,LUDZ,postawaPunkty,postawaOf,stepLudzie,ludKoce,ludKoceNow,ludRide,ludPlaces,ludBikes,ludNowy
// @furki switch=LUDZIE url=ludzie default=on z=Z365,Z380 d=D640 v=v259 — LUDZIE=0: people as v258 — no cyclists, no blankets in the parks,
// @furki switch=LUDZIE — everyone drawn as the old blob from above (no figure on the skeleton, no poses); the traces are v258's
// @furki phase=stepLudzie | F7 piesi | miasto | M7 (Z365, Z380; D640–D645): rowerzyści (narodziny, upadki, rowery na ziemi), koce w parkach i ich goście
// furki — M7 „Ludzie: zachowania i postawy” (docs/plan-mechaniki.md §3 M7; Michał 22.12, docs/plan-2212.md: Z365 „postać z góry stoi pionowo (na szkielecie
// kukiełki), rusza nogami i rękami trochę jak w Minecrafcie; sprint gracza; bieg … wyraźniej intensywny niż chód; pozy siedzące: kocyk w parku i na plaży,
// stolik w kawiarni”; Z380 „rowerzyści gibający się na stojąco (naciskanie pedałów raz z lewej, raz z prawej); raz na ulicy, raz na chodniku, dużo w lesie
// i parkach”; D640–D645, OWN). Two tables of data:
//   POSTAWA — a pose: the joints' angles over a phase (stawy: biodro, kolano, ramie, lokiec — [lo, hi] degrees, from straight down, + forward; the knee
//     bends back, the elbow forward), okres (steps a cycle at v0, its speed; a step faster ∝ speed^0.7, as Z169's cadence), pochyl (the torso's lean,
//     degrees forward), siad (the pelvis's height when sitting), korba (the feet on a crank: pedalling), kolys (the body's sway left-right with the
//     pushing foot). postawaPunkty(id, ph) → the 11 points of the standing figure on the puppet's skeleton (ragsim.js: pelvis, chest, head, two knees
//     and feet, two elbows and hands) in the body's frame (f ahead, l to the right, z up, in b); view_ludzie.js draws them from above.
//   ZACH — a behaviour: its mode (tryb: an old one of modes.js, or its own with krok — registered in M2's PEDMODE and MODECLASS here), its pose,
//     gdzie (where: ulica, chodnik, park, las, plaza, kawiarnia, lawka — ile a player, or gestosc: a hundred square blocks of the place within the
//     ring of LIFE 'ludzie'), pora (dzien: by day only). New here: cyclists (mode 'rower': on the road along the kerb, on the pavement round the
//     blocks and over the zebras, along the parks' paths, through the woods), blankets in the parks (seats of kind 'koc' — deptak.js SIT: they sit
//     down on them as on a bench) with their guests by day. A cyclist hit by a car falls like a puppet (reakcja.js reagFling — the car's way and
//     speed), his bike thrown on; a blast scares him off it and after the fright he rides on (modes.js modeBack, RESUMEOK). Draws: h32(RND.LUDZIE)
//     only — never W.R / W.pR / W.xR; the people's own numbers past the town's (pid0) so nobody else's pace moves. The estate: none of it.
LIFE.pool({ id: 'ludzie', ring: [24, 34], born: [9, 24], budget: { rowery: 8, koce: 5 }, z: 'Z365, Z380', step: 'ludzie.js: stepLudzie (ludBorn, ludKocBorn)' });
Object.assign(RND, { LUDZIE: 91 });   // (rnd.js: each purpose its own stream)
const LUDZ = { on: CITYSW('ludzie', typeof FURKI_LUDZIE !== 'undefined' ? FURKI_LUDZIE : true), every: 10, ring: LIFE.P.ludzie.ring, born: LIFE.P.ludzie.born,
  ...LIFE.P.ludzie.budget, pid0: 6e6, n: 0, kerb: 0.17, ahead: 0.8, lat: 0.22, weave: 0.04, bell: 50, carSee: 1.1, carLat: 0.38, stuck: 40, carWait: 40, round: 0.5, passLat: 0.1, lie: 2400,
  koc: { w: 0.62, d: 0.46, gap: 0.8, max: 10, t: [1800, 4800] }, fall: { up: 0.07, k: 1.2 }, cols: 6, cross: 0.3, lane: 0.24 };
const LEN = { thigh: 0.08, shin: 0.075, torso: 0.12, neck: 0.075, upper: 0.06, fore: 0.058, hip: 0.03, shoulder: 0.045 };   // (the puppet's: legs 0.15, torso 0.12, neck, arms 0.12)
const POSTAWA = {
  stoi: { opis: 'stoi', stawy: { biodro: [-2, 2], kolano: [0, 4], ramie: [-4, 4], lokiec: [6, 12] }, okres: 90, pochyl: 0 },
  chod: { opis: 'chód — nogi i ręce na przemian', stawy: { biodro: [-26, 26], kolano: [0, 38], ramie: [-24, 24], lokiec: [10, 30] }, okres: 12, v0: 0.065, pochyl: 3 },
  bieg: { opis: 'bieg — dłuższy krok, ręce zgięte, pochylony', stawy: { biodro: [-52, 52], kolano: [6, 74], ramie: [-52, 52], lokiec: [74, 96] }, okres: 9, v0: 0.11,
    pochyl: 12 },
  sprint: { opis: 'sprint gracza — najdłuższy krok, mocno pochylony', stawy: { biodro: [-64, 64], kolano: [10, 90], ramie: [-74, 74], lokiec: [84, 100] }, okres: 8,
    v0: 0.107, pochyl: 22 },
  siedzi: { opis: 'siedzi na krześle, ławce, przy stoliku', stawy: { biodro: [87, 90], kolano: [86, 90], ramie: [26, 30], lokiec: [56, 64] }, okres: 160, pochyl: 12, siad: 0.05 },
  koc: { opis: 'siedzi na kocu, oparty na rękach', stawy: { biodro: [80, 84], kolano: [14, 24], ramie: [-30, -24], lokiec: [0, 6] }, okres: 200, pochyl: -16, siad: 0.012 },
  pedaly: { opis: 'pedałuje na stojąco, gibie się z boku na bok', stawy: { biodro: [-10, 48], kolano: [8, 86], ramie: [34, 40], lokiec: [18, 26] }, okres: 16, v0: 0.11,
    pochyl: 24, siad: 0.15, korba: { r: 0.032, z: 0.055, f: 0.01 }, kolys: 12 } };
const POSTAWAROWS = Object.keys(POSTAWA);
const LUDNA = ['ulica', 'chodnik', 'park', 'las', 'plaza', 'kawiarnia', 'lawka', 'gracz'];
const ZACH = {
  chod: { tryb: 'walk', postawa: 'chod', gdzie: [{ na: 'chodnik' }], zg: 'Z365', scena: 'lud-chod', opis: 'przechodnie (crowd.js, sim.js)' },
  bieg: { tryb: ['panic', 'flee', 'hurry', 'burning'], postawa: 'bieg', gdzie: [{ na: 'chodnik' }], zg: 'Z365', scena: 'lud-bieg', opis: 'ucieczka, pośpiech (Z169)' },
  sprint: { tryb: null, postawa: 'sprint', gdzie: [{ na: 'gracz' }], klawisz: 'Shift', zg: 'Z365', scena: 'lud-sprint', opis: 'sprint gracza (Z91, sim.js SPRINT)' },
  siad_kawiarnia: { tryb: 'sit', postawa: 'siedzi', gdzie: [{ na: 'kawiarnia' }], zg: 'Z365', scena: 'lud-kawiarnia', opis: 'stoliki deptaka i ogródków (deptak.js, fill.js)' },
  siad_lawka: { tryb: 'sit', postawa: 'siedzi', gdzie: [{ na: 'lawka' }], zg: 'Z365', scena: 'lud-lawka', opis: 'ławki w parkach, na podwórkach (props2.js)' },
  koc_plaza: { tryb: 'sit', postawa: 'koc', gdzie: [{ na: 'plaza' }], zg: 'Z365', scena: 'lud-plaza', opis: 'koce na plaży (beach.js)' },
  koc_park: { tryb: 'sit', postawa: 'koc', gdzie: [{ na: 'park', koce: 2.5, siedzi: 0.6 }], pora: 'dzien', zg: 'Z365', scena: 'lud-koc', nowe: true,
    opis: 'koce w parkach: goście za dnia, przechodnie przysiadają' },
  rower_ulica: { tryb: 'rower', postawa: 'pedaly', gdzie: [{ na: 'ulica', ile: 1 }], v: 0.13, zg: 'Z380', scena: 'lud-rower-ulica', nowe: true, opis: 'jezdnią przy krawężniku' },
  rower_chodnik: { tryb: 'rower', postawa: 'pedaly', gdzie: [{ na: 'chodnik', ile: 1 }], v: 0.1, zg: 'Z380', scena: 'lud-rower-chodnik', nowe: true,
    opis: 'chodnikiem dookoła kwartałów i przez pasy, z dzwonkiem' },
  rower_park: { tryb: 'rower', postawa: 'pedaly', gdzie: [{ na: 'park', gestosc: 1.8 }], v: 0.1, zg: 'Z380', scena: 'lud-rower-park', nowe: true,
    opis: 'alejkami parków, tłumnie' },
  rower_las: { tryb: 'rower', postawa: 'pedaly', gdzie: [{ na: 'las', gestosc: 0.8 }], v: 0.085, zg: 'Z380', scena: 'lud-rower-las', nowe: true,
    opis: 'przez las, ścieżkami i skrajem' } };
const ZACHROWS = Object.keys(ZACH);
if (LUDZ.on) { Object.assign(MODECLASS, { rower: 0 }); SCARED.add('rower'); RESUMES.add('rower'); RESUMEOK.rower = (W, p) => !!p.bikeK;   // (modes.js modeBack: back on his bike)
  PEDMODE.rower = (W, p) => ludRide(W, p); }
const ludR = (W, ...k) => u01(h32(RND.LUDZIE, W.seed | 0, ...k.map((v) => Math.round(v * 64))));
const ludAlert = (W, p) => { p.alert = 0.3 + ludR(W, p.pid, 9) * 1.4; return p; };   // K11's alertness of his own draw (collide.js draws W.xR() for one
// without it: a cyclist by a car took the walkers' draws — z213, v259)
const lerpA = (r, u) => r[0] + (r[1] - r[0]) * u, rad = (d) => d * Math.PI / 180;
function postawaPunkty(id, ph, out) {   // → Float64Array(33): [f, l, z] × pelvis 0, chest 1, head 2, knee L 3, foot L 4, knee R 5, foot R 6, elbow L 7, hand L 8, elbow R 9, hand R 10
  const P = POSTAWA[id] || POSTAWA.stoi, S = P.stawy, o = out || new Float64Array(33), L = LEN, set = (i, f, l, z) => { o[i * 3] = f; o[i * 3 + 1] = l; o[i * 3 + 2] = z; };
  const lean = rad(P.pochyl || 0), K = P.korba;
  for (const s of [-1, 1]) { const q = ph + (s < 0 ? 0 : Math.PI), u = 0.5 + 0.5 * Math.sin(q), a = rad(lerpA(S.biodro, u)), hl = s * L.hip;
    let kf, kz, ff, fz;
    if (K) { ff = K.f + Math.cos(q) * K.r; fz = K.z + Math.sin(q) * K.r - P.siad;   // the pedal round the crank, under the pelvis (its height siad)
      const d = Math.min(L.thigh + L.shin - 1e-6, Math.hypot(ff, fz)), c = (L.thigh * L.thigh + d * d - L.shin * L.shin) / (2 * L.thigh * d);
      const b = Math.atan2(ff, -fz) + Math.acos(Math.max(-1, Math.min(1, c))); kf = Math.sin(b) * L.thigh; kz = -Math.cos(b) * L.thigh; }   // (the knee ahead: two bones)
    else { const k = rad(lerpA(S.kolano, 0.5 + 0.5 * Math.cos(q))); kf = Math.sin(a) * L.thigh; kz = -Math.cos(a) * L.thigh;
      ff = kf + Math.sin(a - k) * L.shin; fz = kz - Math.cos(a - k) * L.shin; }
    set(s < 0 ? 3 : 5, kf, hl, kz); set(s < 0 ? 4 : 6, ff, hl, fz); }
  const z0 = P.siad != null ? P.siad : -Math.min(o[14], o[20]);   // the pelvis: a sitter's seat, else the lower foot on the ground
  for (const i of [3, 4, 5, 6]) o[i * 3 + 2] += z0;
  set(0, 0, 0, z0); const cf = Math.sin(lean) * L.torso, cz = z0 + Math.cos(lean) * L.torso; set(1, cf, 0, cz);
  set(2, cf + Math.sin(lean * 0.6) * L.neck, 0, cz + Math.cos(lean * 0.6) * L.neck);
  for (const s of [-1, 1]) { const q = ph + (s < 0 ? Math.PI : 0), u = 0.5 + 0.5 * Math.sin(q), a = rad(lerpA(S.ramie, u)) + lean, e = rad(lerpA(S.lokiec, u)), sl = s * L.shoulder;
    const ef = cf + Math.sin(a) * L.upper, ez = cz - Math.cos(a) * L.upper; set(s < 0 ? 7 : 9, ef, sl, ez);
    set(s < 0 ? 8 : 10, ef + Math.sin(a + e) * L.fore, sl, ez - Math.cos(a + e) * L.fore); }
  if (P.kolys) { const r = rad(P.kolys) * Math.sin(ph), c = Math.cos(r), sn = Math.sin(r);   // the sway: the body round the pelvis, towards the foot that pushes
    for (let i = 1; i < 11; i++) { if (i >= 3 && i <= 6) continue; const l = o[i * 3 + 1], z = o[i * 3 + 2] - z0; o[i * 3 + 1] = l * c + z * sn; o[i * 3 + 2] = z0 - l * sn + z * c; } }
  for (let i = 0; i < 11; i++) if (o[i * 3 + 2] < 0) o[i * 3 + 2] = 0;
  return o; }
const RUNMODE = new Set(['panic', 'flee', 'hurry', 'burning', 'dodge', 'chase', 'rage', 'cop', 'courier', 'rival']);
function postawaOf(W, p, v) {   // the pose of a person (v: his speed, b a step — the view's frames; default p.vx, p.vy): an id of POSTAWA, or null (drawn as before)
  if (!p || p.mode === 'dead' || p.mode === 'down' || p.mode === 'carried' || p.mode === 'swim' || p.under || p.mode === 'lezy') return null;   // (Z369 D2665: lying — the rag doll)
  if (p.mode === 'rower') return 'pedaly';
  if (p.mode === 'busWait' && p.ofSiad) return 'siedzi';   // Z124 (v285a, D2902): on the stop's bench (oferta.js, crowd.js)
  if (p.mode === 'cower' && POSTAWA.kuca) return 'kuca';   // Z124 (v276b, D2100): crouched in a gateway or behind a car (oslona.js)
  if (p.mode === 'sit') { const s = ludSeat(W, p); if (s && s.k === 'towel') return null; if (s && (s.k === 'koc' || s.k === 'blanket')) return 'koc';
    const sv = v != null ? v : Math.hypot(p.vx || 0, p.vy || 0); return s && Math.hypot(s.x - p.x, s.y - p.y) < 0.02 && sv < 0.004 ? 'siedzi' : sv < 0.004 ? 'stoi' : 'chod'; }
  if (p.mode === 'obj') { const D = typeof odefOf === 'function' ? odefOf(W, p) : null; if (D && D.wyglad && D.wyglad.postawa === 'siedzi') return 'siedzi'; }   // (OBJDEF's
  // wyglad.postawa: a wheelchair's rider sits — objdef.js)
  const sv = v != null ? v : Math.hypot(p.vx || 0, p.vy || 0);
  if (sv < 0.004) return 'stoi'; return sv >= 0.085 || (RUNMODE.has(p.mode) && sv > 0.07) ? 'bieg' : 'chod'; }
const LUDSQ = new WeakMap();   // a network guest's sitter → his seat found by place (kept off the person: the view never writes him — the skeptic, 24.12)
function ludSeat(W, p) {   // his seat: the host's seatI, a guest's by place (one search, kept in LUDSQ)
  const T = typeof CITYCT === 'object' && CITYCT ? CITYCT.seats : null; if (!T) return null; if (p.seatI != null && T[p.seatI]) return T[p.seatI];
  const c = LUDSQ.get(p); if (c && Math.abs(c.x - p.x) < 0.01 && Math.abs(c.y - p.y) < 0.01) return c.s;   // (the same place: the same answer)
  const s = T.find((t) => Math.abs(t.x - p.x) < 0.06 && Math.abs(t.y - p.y) < 0.06) || null; LUDSQ.set(p, { x: p.x, y: p.y, s }); return s; }
// ---- the places
let LUDPL = null;
function ludPlaces() {   // the lots of each kind of place, once: park (a town park, its two paths), las (a wood: a town forest has paths, a village's none), ulica
  // (a block with a street all round it: its kerb ring), chodnik (the walkers' lots)
  if (LUDPL) return LUDPL; LUDPL = { park: [], las: [], ulica: [], chodnik: [] }; if (!MAPCAP.city) return LUDPL;
  const road = (x, y) => typeof zpRoad === 'function' && zpRoad(x, y), o = LUDZ.kerb + 0.05;
  for (const l of LOTS) { if (l.kind === 'las') LUDPL.las.push(l); else if (l.park) LUDPL.park.push(l);
    if (!l.park && pedLot(l)) LUDPL.chodnik.push(l);
    const ok = [0.15, 0.5, 0.85].every((u) => road(l.x0 + (l.x1 - l.x0) * u, l.y1 + o) && road(l.x0 + (l.x1 - l.x0) * u, l.y0 - o) && road(l.x0 - o, l.y0 + (l.y1 - l.y0) * u)
      && road(l.x1 + o, l.y0 + (l.y1 - l.y0) * u)) && [[l.x0 - o, l.y0 - o], [l.x1 + o, l.y0 - o], [l.x0 - o, l.y1 + o], [l.x1 + o, l.y1 + o]].every(([x, y]) => road(x, y));
    if (ok && l.x1 - l.x0 > 3 && l.y1 - l.y0 > 3) LUDPL.ulica.push(l); }
  return LUDPL; }
const kerbRing = (l) => { const o = LUDZ.kerb; return [[l.x0 - o, l.y1 + o], [l.x1 + o, l.y1 + o], [l.x1 + o, l.y0 - o], [l.x0 - o, l.y0 - o]]; };   // NW NE SE SW (clockwise:
// the kerb on the rider's right — with the traffic)
const hasPaths = (l) => l.park && !l.rural;
function ludNode(l, i) {   // a park's or a wood's graph: the ring's corners 0–3, its sides' middles 4–7 (where the paths meet it), the middle 8
  const rg = ringOf(l); if (i < 4) return rg[i]; if (i < 8) { const a = rg[i - 4], b = rg[(i - 3) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  return [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2]; }
const LUDNEXT = [[4, 7], [4, 5], [5, 6], [6, 7], [0, 1, 8], [1, 2, 8], [2, 3, 8], [3, 0, 8], [4, 5, 6, 7]];
// ---- the blankets in the parks
let LUDKOC = null;
function ludKoce() {   // once a board: blankets on the parks' lawns (off the paths, the trees, the benches, the things), each a seat of kind 'koc'
  if (LUDKOC) return LUDKOC; LUDKOC = []; const T = typeof CITYCT === 'object' ? CITYCT : null; if (!LUDZ.on || !MAPCAP.city || !T) return LUDKOC;
  const R = ZACH.koc_park.gdzie[0], K = LUDZ.koc, near = (typeof d2Build === 'function' && PROPS2.on ? d2Build() : []).map((q) => [q.x, q.y, 0.35]);
  if (typeof REAG === 'object' && REAG.on && typeof reagFix === 'function') for (const S of reagFix()) near.push([S.x, S.y, (S.r || 0.5) + 0.4]);
  for (const s of T.seats) near.push([s.x, s.y, 0.45]);   // (PROPS2=0: its things never built here — d2Build puts its benches among the seats, z306 (7))
  for (const [li, l] of ludPlaces().park.entries()) { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2, a = (l.x1 - l.x0 - 2 * PAVE) * (l.y1 - l.y0 - 2 * PAVE);
    const want = Math.min(K.max, Math.round(R.koce * a / 100)); let n = 0;
    for (let t = 0; t < 60 && n < want; t++) { const u = (k) => u01(h32(RND.LUDZIE, li, t, k));
      const x = l.x0 + PAVE + 0.6 + u(1) * (l.x1 - l.x0 - 2 * PAVE - 1.2), y = l.y0 + PAVE + 0.6 + u(2) * (l.y1 - l.y0 - 2 * PAVE - 1.2);
      if (Math.abs(x - mx) < 0.75 || Math.abs(y - my) < 0.75) continue;   // (off the two paths)
      if (!d2OK(x, y, 0.34, near)) continue; const h = Math.floor(u(3) * 4) * 90 + (u(4) - 0.5) * 30;
      (l.seats || (l.seats = [])).push(T.seats.length); T.seats.push({ x, y, h, k: 'koc', lot: l });
      LUDKOC.push({ x, y, h, c: Math.floor(u(5) * LUDZ.cols), seat: T.seats.length - 1, lot: l }); near.push([x, y, K.gap]); n++; } }
  return LUDKOC; }
const ludKoceNow = () => LUDKOC || [];   // the view: the blankets as built (world_city.js newCityWorld builds them — never the drawing)
// ---- births round the players
const boxArea = (l, q, r) => Math.max(0, Math.min(l.x1, q.x + r) - Math.max(l.x0, q.x - r)) * Math.max(0, Math.min(l.y1, q.y + r) - Math.max(l.y0, q.y - r));
function ludWant(W, k, q) {   // how many of row k round the place q (a player): ile, or gestosc × the place's area within the ring / 100
  const g = ZACH[k].gdzie[0], r = LUDZ.ring[0]; if (g.ile) return g.ile; const L = ludPlaces()[g.na] || [];
  let a = 0; for (const l of boxNear(L, q.x, q.y, r)) a += boxArea(l, q, r); return Math.round(g.gestosc * a / 100); }   // (v283perfC: the lots that meet
  // the ring's square — grid.js boxNear; every other one's overlap is 0)
function ludSpot(W, k, q, t) {   // a place for a newcomer of row k round q, out of everyone's sight, in the band of LIFE 'ludzie' → { x, y, l, i, j } or null
  const na = ZACH[k].gdzie[0].na, P = ludPlaces(), u = (n) => ludR(W, W.cycle, t, n, q.x, q.y), [lo, hi] = LUDZ.born;
  const L = boxNear(P[na] || [], q.x, q.y, hi).filter((l) => { const u = Math.max(l.x0 - q.x, 0, q.x - l.x1), v = Math.max(l.y0 - q.y, 0, q.y - l.y1);
    return u < hi && v < hi && Math.hypot(u, v) < hi; });
  if (!L.length) return null;   // (v283perfB: hypot ≥ each side — the same places, fewer hypots; v283perfC: the near ones by grid.js boxNear)
  const l = L[Math.floor(u(1) * L.length)]; let a, b, i, j;
  if (na === 'ulica') { const rg = kerbRing(l); i = Math.floor(u(2) * 4); j = (i + 1) % 4; a = rg[i]; b = rg[j]; }
  else if (na === 'chodnik') { const rg = ringOf(l); i = Math.floor(u(2) * 4); j = (i + 1) % 4; a = rg[i]; b = rg[j]; }
  else { i = Math.floor(u(2) * 9); const N = LUDNEXT[i].filter((n) => n !== 8 || hasPaths(l) || l.kind === 'las'); j = N[Math.floor(u(3) * N.length)]; a = ludNode(l, i); b = ludNode(l, j); }
  const f = u(4), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - q.x, y - q.y);
  if (d < lo || d > hi || !NEAR.out(W, x, y) || NEAR.of(W, x, y).d < lo || wetRaw(x, y) || inWater(x, y)) return null;
  return { x, y, l, i, j }; }
function ludMount(W, p, k, s) {   // p rides as row k from spot s; a walker's p.cross ([lot, ci], sim.js) is not his (D2773)
  p.bikeK = k; p.bikeV = ZACH[k].v; p.walkSpd = p.walkSpd || p.spd; request(W, p, 'rower'); p.cool = 1; p.lot = s.l; p.rPrev = s.i; p.ci = s.j;
  p.dir = 1; p.cross = null; const t = ludTarget(p); p.tx = t[0]; p.ty = t[1]; p.rStuck = 0; p.rLast = null; p.rOut = 0; p.rWait = 0; }
function ludBorn(W) {   // every LUDZ.every steps: one newcomer a row that has fewer round a player than its gdzie says, while the budget lasts
  const E = lifeEyes(W), c = taktC(W, 'lud'), at = (e) => !((c - (TAKT.on ? e : 0)) % LUDZ.every);   // (v283perfB2, takt.js: eye e on the steps ≡ e)
  if (!E.some((_, e) => at(e))) return; const cap = LUDZ.rowery * E.length, B = []; for (const p of W.peds) if (p.bikeK) B.push(p); let all = B.length;   // (B: the
  // riders — v283perfC: each row's count round an eye over them, not all the people; a newcomer joins it; nothing else here makes or ends one)
  for (const [e, Q] of E.entries()) { if (!at(e)) continue; const q = posOf(W, Q); if (!q) continue;
    for (const k of ZACHROWS) { if (ZACH[k].tryb !== 'rower' || all >= cap) continue;
      const want = ludWant(W, k, q); if (!want) continue;
      let n = 0; for (let b = 0; b < B.length; b++) { const p = B[b]; if (p.bikeK === k && Math.hypot(p.x - q.x, p.y - q.y) < LUDZ.ring[0]) n++; } if (n >= want) continue;
      const s = ludSpot(W, k, q, e * 31 + ZACHROWS.indexOf(k)); if (!s) continue;
      const c = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(ludR(W, W.cycle, s.x, s.y, 7) * 6)];
      const p = paceBorn(W, { x: s.x, y: s.y, h: 0, spd: 0.06, col: c, mode: 'walk', lot: s.l, dir: 1, ci: 0, tx: s.x, ty: s.y, timer: 0, cool: 1,
        lud: 1, pid: LUDZ.pid0 + (W.ludN = (W.ludN || 0) + 1), bikeC: Math.floor(ludR(W, W.cycle, s.x, s.y, 8) * LUDZ.cols) });
      ludMount(W, ludAlert(W, p), k, s); W.peds.push(p); B.push(p); all++; } } }
function ludNowy(W, k, x, y, n = 1) {   // scenes and tests: n riders of row k on its place nearest (x, y), on the stretch of its way nearest (x, y) — in sight too
  const na = ZACH[k].gdzie[0].na, L = ludPlaces()[na] || [], dl = (l) => Math.hypot(Math.max(l.x0 - x, 0, x - l.x1), Math.max(l.y0 - y, 0, y - l.y1));
  const l = L.slice().sort((a, b) => dl(a) - dl(b))[0]; if (!l) return []; const ring = na === 'ulica' || na === 'chodnik', out = [];
  const pt = (i) => (na === 'ulica' ? kerbRing(l)[i] : na === 'chodnik' ? ringOf(l)[i] : ludNode(l, i)), ok = (i) => i !== 8 || hasPaths(l) || l.kind === 'las';
  let best = null; for (let i = 0; i < (ring ? 4 : 9); i++) { if (!ok(i)) continue; for (const j of ring ? [(i + 1) % 4] : LUDNEXT[i].filter(ok)) {
    const a = pt(i), b = pt(j), dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
    const d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); if (!best || d < best.d) best = { d, i, j, t, a, b, len: Math.sqrt(L2) }; } }
  for (let q = 0; q < n; q++) { const { i, j, a, b, len } = best, t = Math.max(0.02, Math.min(0.95, best.t + (q - (n - 1) / 2) * 0.9 / len));
    const s = { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, l, i, j };
    const p = paceBorn(W, { x: s.x, y: s.y, h: 0, spd: 0.06, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][q % 6], mode: 'walk', lot: l, dir: 1, ci: 0, tx: s.x, ty: s.y, timer: 0,
      cool: 1, lud: 1, pid: LUDZ.pid0 + (W.ludN = (W.ludN || 0) + 1), bikeC: q % LUDZ.cols });
    ludMount(W, ludAlert(W, p), k, s); p.h = Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R; W.peds.push(p); out.push(p); }
  return out; }
function ludKocBorn(W) {   // the parks' blankets by day: guests born on free ones out of sight while a player is near, up to siedzi of those near him
  const K = ludKoce(); if (!K.length || (typeof darkOf === 'function' && darkOf(W.hour ?? 8) > 0.5)) return; const g = ZACH.koc_park.gdzie[0], [lo, hi] = LUDZ.born;
  const E = lifeEyes(W).map((Q) => posOf(W, Q)).filter(Boolean), nearK = K.filter((b) => E.some((q) => Math.hypot(b.x - q.x, b.y - q.y) < LUDZ.ring[0])); if (!nearK.length) return;
  const taken = seatTaken(W), on = nearK.filter((b) => taken.has(b.seat)).length; if (on >= Math.min(LUDZ.koce * E.length, Math.round(nearK.length * g.siedzi))) return;
  const free = nearK.filter((b) => !taken.has(b.seat) && E.some((q) => { const d = Math.hypot(b.x - q.x, b.y - q.y); return d >= lo && d <= hi; }) && NEAR.out(W, b.x, b.y));
  if (!free.length) return; const b = free[Math.floor(ludR(W, W.cycle, 3) * free.length)], T = LUDZ.koc.t;
  W.peds.push(paceBorn(W, { x: b.x, y: b.y, h: b.h, spd: 0.06, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(ludR(W, W.cycle, b.x, 5) * 6)], lot: b.lot, dir: 1, ci: 0,
    tx: b.x, ty: b.y, mode: 'sit', timer: T[0] + Math.floor(ludR(W, W.cycle, b.y, 6) * (T[1] - T[0])), cool: 0, seatI: b.seat, sitGo: 0,
    pid: LUDZ.pid0 + (W.ludN = (W.ludN || 0) + 1) }));
  ludAlert(W, W.peds[W.peds.length - 1]); }
// ---- riding
function ludTarget(p) {   // the point p rides to: his node (park, wood), his kerb ring's or pavement ring's corner
  const na = ZACH[p.bikeK].gdzie[0].na; if (p.cross) return [p.cross.tx, p.cross.ty];
  if (na === 'ulica') return kerbRing(p.lot)[p.ci]; if (na === 'chodnik') return ringOf(p.lot)[p.ci]; return ludNode(p.lot, p.ci); }
function ludNext(W, p) {   // at his point: the next one (a park's graph — never straight back unless a dead end; the kerb ring clockwise; the pavement
  // ring his way, now and then over a zebra to the next block if nothing comes, as a walker — sim.js kerbLook)
  const na = ZACH[p.bikeK].gdzie[0].na;
  if (p.cross) { p.lot = p.cross.l; p.ci = (p.cross.ci + p.dir + 4) % 4; p.cross = null; return; }
  if (na === 'ulica') { p.ci = (p.ci + 1) % 4; return; }
  if (na === 'chodnik') { const opts = (CITYCROSS && CITYCROSS.get(p.lot) || [])[p.ci] || [], u = ludR(W, W.cycle, p.pid || 0, p.x, 1);
    if (opts.length && u < LUDZ.cross) { const o = opts[Math.floor(ludR(W, W.cycle, p.pid || 0, 2) * opts.length)];
      if (!kerbLook(W, p.x, p.y, o.tx, o.ty) && LUDPL.chodnik.includes(o.l)) { p.cross = o; return; } }
    p.ci = (p.ci + p.dir + 4) % 4; return; }
  const N = LUDNEXT[p.ci].filter((n) => (n !== 8 || hasPaths(p.lot) || p.lot.kind === 'las') && n !== p.rPrev), M = N.length ? N : LUDNEXT[p.ci];
  const n = M[Math.floor(ludR(W, W.cycle, p.pid || 0, p.ci, 3) * M.length)]; p.rPrev = p.ci; p.ci = n; }
function ludCarAhead(W, p, ux, uy, m) {   // a car in his way (m: room he leaves to its side): it (brake: it stands, comes at him, goes slower ahead), null none
  const px = p.x, py = p.y, VL = W.veh, CV = skanOf(W, 'v'), cn = CV ? CV.n : 0, cm = 2 + SKAN.m;   // zwyd: his place read once; the cars' copy as a sieve (skan.js)
  for (let i = 0; i < VL.length; i++) { const V = VL[i];
    if (i < cn && CV.o[i] === V && (Math.abs(CV.x[i] - px) > cm || Math.abs(CV.y[i] - py) > cm)) { if (SKAN.check) skanChk(V.st, px, py, 2); continue; }
    const rx = V.st.x - px, ry = V.st.y - py; if (Math.abs(rx) > 2 || Math.abs(ry) > 2 || V.t.boat) continue;
    const a = rx * ux + ry * uy, lat = Math.abs(rx * uy - ry * ux); if (a < 0 || a > LUDZ.carSee + V.t.L / 2 || lat > V.t.W / 2 + m) continue;
    const [vx, vy] = velOf(V.st); if (vx * ux + vy * uy < p.bikeV * 0.8) return V; }
  return null; }
function ludBeside(W, p, ux, uy) {   // a car alongside on his right (the kerb's side of a street rider out round one): no way back to the kerb yet
  return W.veh.some((V) => { const rx = V.st.x - p.x, ry = V.st.y - p.y, a = rx * ux + ry * uy, lat = rx * uy - ry * ux;
    return !V.t.boat && Math.abs(a) < V.t.L / 2 + 0.3 && lat > -0.1 && lat < V.t.W / 2 + LUDZ.carLat; }); }
function ludBack(p) {   // back the way he came: the pavement's ring the other way round, a zebra not taken, a park's graph back, a street's ring a corner back
  const na = ZACH[p.bikeK].gdzie[0].na, c = p.ci; p.rWait = 0; p.rStuck = 0; p.rLast = null; p.rOut = 0;
  if (p.cross) { p.cross = null; return; }   // (to the corner he left: his lot's)
  if (na === 'chodnik') { p.dir = -p.dir; p.ci = (c + p.dir + 4) % 4; return; }
  if (na === 'ulica') { p.ci = (c + 3) % 4; return; }
  p.ci = p.rPrev ?? c; p.rPrev = c; }
function ludKeep(p) {   // a rider back on his way: the pavement's within LUDZ.lane b of its line (weaving, a shove), the street's out of the lot
  const na = ZACH[p.bikeK].gdzie[0].na, L = p.lot; if (p.cross || !L) return;
  if (na === 'chodnik') { const rg = ringOf(L), a = rg[(p.ci - p.dir + 4) % 4], b = rg[p.ci], ex = b[0] - a[0], ey = b[1] - a[1], n = Math.hypot(ex, ey) || 1;
    const lat = ((p.x - a[0]) * ey - (p.y - a[1]) * ex) / n, k = lat > LUDZ.lane ? lat - LUDZ.lane : lat < -LUDZ.lane ? lat + LUDZ.lane : 0;
    if (k) { p.x -= ey / n * k; p.y += ex / n * k; } }
  else if (na === 'ulica' && p.x > L.x0 && p.x < L.x1 && p.y > L.y0 && p.y < L.y1) { const d = [p.x - L.x0, L.x1 - p.x, p.y - L.y0, L.y1 - p.y], m = Math.min(...d), o = 0.05;
    if (m === d[0]) p.x = L.x0 - o; else if (m === d[1]) p.x = L.x1 + o; else if (m === d[2]) p.y = L.y0 - o; else p.y = L.y1 + o; } }   // (shoved onto the kerb: back off it)
function ludRide(W, p) {   // PEDMODE rower (sim.js stepSpecial): along his way, round people (a bell), braking for a car in his way; true — stepped
  if (!p.bikeK || !ZACH[p.bikeK]) { p.bikeK = null; reroute(p); return true; }   // (reroute: his walk)
  let [tx, ty] = ludTarget(p); const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  if (d <= p.bikeV) { p.x = tx; p.y = ty; ludNext(W, p); [tx, ty] = ludTarget(p); p.tx = tx; p.ty = ty; p.rLast = null; return true; }
  const ux = dx / d, uy = dy / d, U = ludCarAhead(W, p, ux, uy, p.rOut > 0 ? LUDZ.passLat : LUDZ.carLat), street = ZACH[p.bikeK].gdzie[0].na === 'ulica'; let v = p.bikeV;
  p.rWait = U && Math.abs(U.st.v) < 0.01 ? (p.rWait || 0) + 1 : 0;   // (a car that stands in his way: parked, yours, one waiting for him — not for ever)
  if (U) { v = 0; if (p.rWait > LUDZ.carWait) { if (street && (p.rOut || 0) < LUDZ.round) {   // a street rider out round it into the lane, as a cyclist does
    [p.x, p.y] = pushOutFixed(p.x - uy * LUDZ.weave, p.y + ux * LUDZ.weave, 0.09); p.rOut = (p.rOut || 0) + LUDZ.weave; } else ludBack(p); } }
  else if (street && p.rOut > 0) { if (!ludBeside(W, p, ux, uy) && !ludCarAhead(W, p, ux, uy, LUDZ.carLat)) { const k = Math.min(LUDZ.weave / 2, p.rOut);   // past it: back to the kerb's line
  // (v272fh, D1590: only past it — clear of its side, nothing standing in his kerb line ahead; before he drifted back with the car still before him, met it again at once
  // and waited LUDZ.carWait anew: one step per 45 c past the player's parked car, 140 c in a turning van's exit: zf2_svc_clear miasto seed 5)
    [p.x, p.y] = pushOutFixed(p.x + uy * k, p.y - ux * k, 0.09); p.rOut -= k; } }
  else if (ZACH[p.bikeK].gdzie[0].na !== 'ulica') { const px = p.x, py = p.y, PL = W.peds, CP = skanOf(W, 'p');   // (zwyd: his place read once; the box before
    const cn = CP ? CP.n : 0, cm = 1 + SKAN.m; for (let i = 0; i < PL.length; i++) { const q = PL[i];   // the mode; the people's copy as a sieve)
      if (i < cn && CP.o[i] === q && (Math.abs(CP.x[i] - px) > cm || Math.abs(CP.y[i] - py) > cm)) { if (SKAN.check) skanChk(q, px, py, 1); continue; }
    const rx = q.x - px, ry = q.y - py; if (Math.abs(rx) > 1 || Math.abs(ry) > 1 || q === p || q.mode === 'dead' || q.mode === 'down') continue;
    const a = rx * ux + ry * uy, lat = rx * uy - ry * ux;
    if (a <= 0 || a > LUDZ.ahead || Math.abs(lat) > LUDZ.lat) continue; const s = lat >= 0 ? -1 : 1;
    [p.x, p.y] = pushOutFixed(p.x + uy * s * LUDZ.weave, p.y - ux * s * LUDZ.weave, 0.09); if (a < 0.3) v *= 0.4;   // weave round him (as the scooters, K14)
    if (W.cycle - (p.bellT ?? -1e9) > LUDZ.bell) { p.bellT = W.cycle; if (typeof buskSfx === 'function') buskSfx(W, 'ding', p.x, p.y); } break; } }
  if (v > 0) { const s0 = p.spd; p.spd = v; [p.x, p.y] = pedStep(p, p.x + ux * v, p.y + uy * v, ux, uy); p.spd = s0; p.h = Math.atan2(ux, uy) / D2R; }
  ludKeep(p);   // (weaving: never off the pavement)
  p.tx = tx; p.ty = ty; p.walking = v > 0;
  if (v > 0) { p.rStuck = p.rLast != null && d > p.rLast - 0.01 ? p.rStuck + 1 : 0; p.rLast = d; }
  if (p.rStuck > LUDZ.stuck) { p.rStuck = 0; p.rLast = null; const c = p.ci; p.ci = p.rPrev ?? p.ci; p.rPrev = c; p.cross = null;   // stuck (a tree, a post): back the way he came
    if (ZACH[p.bikeK].gdzie[0].na === 'chodnik' || ZACH[p.bikeK].gdzie[0].na === 'ulica') p.ci = (c + 3) % 4; }
  return true; }
// ---- falls, the bikes on the ground, the step
function ludDrop(W, p, V) {   // off his bike: it lies there (thrown on with the car that hit him); he — a puppet thrown the car's way, or down
  const B = W.ludBikes || (W.ludBikes = []), [vx, vy] = V ? velOf(V.st) : [0, 0], k = LUDZ.fall.k;
  B.push({ x: p.x, y: p.y, h: (p.h || 0) + 70, vx: vx * 0.6, vy: vy * 0.6, w: V ? 9 : 0, t: W.cycle, c: p.bikeC || 0 });
  const was = p.mode, hit = V && (was === 'carried' || was === 'down'); p.bikeK = null; p.spd = p.walkSpd || 0.06; p.cool = 0;
  if (hit) { const u = Math.hypot(vx, vy); request(W, p, 'down'); p.veh = null;   // (off the bonnet: down — modes.js, the same class — then thrown as a puppet)
    if (!(typeof reagFling === 'function' && reagFling(W, p, LUDZ.fall.up + u * 0.8, vx * k, vy * k))) p.timer = Math.max(p.timer || 0, 60); } }
function ludFalls(W) {   // a rider down, carried on a bonnet, dead, burning, in the water — off his bike; one walking after a fright — back on it
  for (const p of W.peds) { if (!p.bikeK) continue;
    if (p.mode === 'down' || p.mode === 'carried' || p.mode === 'dead' || p.mode === 'burning' || p.mode === 'swim' || p.mode === 'gone') {
      const V = p.mode === 'carried' ? p.veh : W.veh.find((U) => Math.abs(U.st.v) > 0.02 && Math.hypot(U.st.x - p.x, U.st.y - p.y) < U.t.L / 2 + 0.4);
      ludDrop(W, p, p.mode === 'dead' || p.mode === 'burning' || p.mode === 'swim' ? null : V || null); continue; }
    if (p.mode === 'rower') { ludKeep(p); continue; }
    if (p.mode === 'walk') { const k = p.bikeK, na = ZACH[k].gdzie[0].na, L = ludPlaces()[na] || [];   // (reroute after a fright: the nearest of his places)
      const l = na === 'ulica' || na === 'chodnik' ? p.lot : L.slice().sort((a, b) => boxArea(b, p, 0.5) - boxArea(a, p, 0.5) || Math.hypot((a.x0 + a.x1) / 2 - p.x,
        (a.y0 + a.y1) / 2 - p.y) - Math.hypot((b.x0 + b.x1) / 2 - p.x, (b.y0 + b.y1) / 2 - p.y))[0];
      if (!l || (na === 'ulica' && !LUDPL.ulica.includes(l)) || (na === 'chodnik' && !LUDPL.chodnik.includes(l))) { p.bikeK = null; continue; }
      let bi = 0, bd = Infinity; for (let i = 0; i < (na === 'ulica' || na === 'chodnik' ? 4 : 9); i++) { const [x, y] = na === 'ulica' ? kerbRing(l)[i]
        : na === 'chodnik' ? ringOf(l)[i] : ludNode(l, i); const dd = Math.hypot(x - p.x, y - p.y); if (dd < bd) { bd = dd; bi = i; } }
      ludMount(W, p, k, { l, i: bi, j: bi }); } } }
function ludBikes(W) {   // the bikes on the ground: they slide to a stop; long lying out of sight, or far from everyone — gone
  const B = W.ludBikes; if (!B || !B.length) return;
  for (const b of B) { if (b.vx || b.vy) { const [x, y] = pushOutFixed(b.x + b.vx, b.y + b.vy, 0.08); b.x = x; b.y = y; b.vx *= 0.86; b.vy *= 0.86; b.h += b.w; b.w *= 0.86;
    if (Math.hypot(b.vx, b.vy) < 1e-3) b.vx = b.vy = b.w = 0; } }
  W.ludBikes = B.filter((b) => !((W.cycle - b.t > LUDZ.lie && NEAR.out(W, b.x, b.y)) || NEAR.of(W, b.x, b.y).d > LUDZ.ring[1])); }
function stepLudzie(W) {   // sim.js tick, after the scooters: falls and remounts every step, births every LUDZ.every, the bikes on the ground
  if (!LUDZ.on || !MAPCAP.city || !W.players.length) return; ludFalls(W);   // (a network room too — the host's, D646: the guests see them in his frames)
  ludBorn(W); if (!(W.cycle % LUDZ.every) && typeof CITYCT === 'object' && CITYCT) ludKocBorn(W);   // (v283perfB2: each eye's births on its own step)
  ludBikes(W); }
if (LUDZ.on && typeof NETF === 'object') NETF.add({ key: 'lr', on: (W) => !!(W.ludBikes && W.ludBikes.length) || !!W.ludBikesSent,   // the bikes on the ground in his view
  of: (W, id, c) => { W.ludBikesSent = !!(W.ludBikes && W.ludBikes.length); const r2 = (v) => Math.round(v * 100) / 100;
    return (W.ludBikes || []).filter((b) => c.near(b.x, b.y)).map((b) => [r2(b.x), r2(b.y), Math.round(b.h), b.c]); },
  send: (out) => out || [], apply: (W, d) => { W.ludBikes = (Array.isArray(d) ? d : []).map(([x, y, h, c]) => ({ x, y, h, c, vx: 0, vy: 0, w: 0, t: W.cycle })); } });
