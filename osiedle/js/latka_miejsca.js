// @furki rank=356 core
// @furki export=LMIEJSCA,LMB,LMBOARD,lmRows,lmBoxes,lmRect,lmRot,lmKolejka,lmMlyn,lmFala,lmOtwarte,lmFixed,lmAt,lmPitch,LMPITCH
// @furki switch=BOISKO url=boisko default=on z=Z516 d=D2566 v=v281 — BOISKO=0: on Nadmorze's lot the stadium again (its stands, masts, fans) instead of the estate's pitch, as v280
// @furki switch=ROZRYWKA url=rozrywka default=on z=Z368 d=D726 v=v263 — ROZRYWKA=0: the stadium, the funfair and the club are not on the board
// @furki switch=ROZRYWKA — (zatoka: map_zatoka_k.js miejsca) — the block on the stadium's lot and the beach's palms stand, the board as v262; the editor still offers them
// furki — M1 „Oko”, krok 2 (docs/plan-mechaniki.md §3 M1, §5 v263; gałąź zedyt, D722, OWN): the three new big places of the editor's palette as
// MIEJSCE rows (miejsce.js MIEJSCE.rodzaje — the same table as the mall), which hold REAG rows (reakcja.js) as the mall holds its trolleys:
// - 5.12h „stadion”: stands round a pitch, a gate in the west stand (a car fits through it), floodlight masts; the fans on the stands make a
//   wave, at night the floodlights shine;
// - 5.12i „wesołe miasteczko z diabelskim młynem”: a Ferris wheel that turns (its gondolas hang down as it goes round), a carousel, and the
//   reacting things of M5 inside it — a bouncy castle (REAG zamek_dmuchany: walk on — up you go, a car on it — a jump), a trampoline, a hot-dog
//   stand (budka_hotdog: knocked over its sausages spill);
// - Z377 „nocne życie: kolejka pod klubem z bramkarzem”: a club (a building with its name over the door), at night (20:00–4:00) a queue along
//   its front wall with a bouncer at the door who lets one in every few seconds — the queue moves up; by day the door is shut, nobody waits.
// A row is data: rozmiar (the place's plot, b), bryly (solid boxes [u0, u1, w0, w1, h, look] in the place's frame: u east, w north for h = 0),
// rzeczy (REAG rows at spots [row, u, w, heading]), and what the view draws (view_latka.js). D726 (fix round, Michał's rule 18.12 „his content
// goes into the default board”): each stands on the default board as the mall does — a row of the board's data (the kit's section,
// map_zatoka_k.js `miejsca`: { id, rodzaj, nazwa, at: [x, y], h }) → LMBOARD; lmFixed (world.js kitFixed, through miejsce.js miejsceFixed)
// takes the blocks and trees off its plot and puts its solids up as boxes of FIXED; latka_apply.js's table hooks clear its plot of loose
// things and put its own things (REAG rows) there; view_latka.js draws it, view_miejsce.js puts it on the map with its name. The editor's
// patch may add more of them (a `dodaj` of `miejsce:<row>` — their solids are boxes of FIXED while the patch is loaded). Its life is a pure
// function of the step (W.cycle): no state in W, no draw from any of the world's streams. This module loads before world.js (rank 356:
// FIXED is built at world.js's load).
const LMIEJSCA = {
  stadion: { nazwa: 'stadion', mapa: 'STADION', zg: '5.12h', paleta: true, rozmiar: [10, 7.6], col: '#b9b2a4', facade: 'hall',
    boisko: [-3.6, 3.6, -2.3, 2.3], maszty: [[-4.4, -3.2], [4.4, -3.2], [-4.4, 3.2], [4.4, 3.2]], mh: 2.6, fala: 9.5,
    bryly: [[-5, 5, 2.5, 3.8, 1.1, 'trybuna'], [-5, 5, -3.8, -2.5, 1.1, 'trybuna'], [-5, -3.8, -2.5, -0.7, 1.1, 'trybuna'], [-5, -3.8, 0.7, 2.5, 1.1, 'trybuna'],
      [3.8, 5, -2.5, 2.5, 1.1, 'trybuna']],
    rzeczy: [['budka_hotdog', -3.1, 1.6, 90]],
    dowod: { co: 'stadion: trybuny dookoła zielonego boiska z liniami i bramkami, brama w trybunie zachodniej, kibice robią falę, nocą świecą jupitery' } },
  wesole_miasteczko: { nazwa: 'wesołe miasteczko', mapa: 'WESOŁE MIASTECZKO', zg: '5.12i', paleta: true, rozmiar: [9, 7], col: '#d8c8a0', facade: 'hall',
    mlyn: { u: -2.2, w: 1.2, r: 1.7, z: 2.05, n: 10, okres: 23 * 30 }, karuzela: { u: 2.3, w: 1.4, r: 1.05, okres: 23 * 9 },
    bryly: [[-3.1, -1.3, 1.0, 1.4, 0.35, 'podest'], [2.15, 2.45, 1.25, 1.55, 1.2, 'slup']],
    rzeczy: [['zamek_dmuchany', 2.5, -1.9, 0], ['trampolina', -3.3, -2.2, 0], ['budka_hotdog', -0.6, -2.7, 0]],
    dowod: { co: 'wesołe miasteczko: diabelski młyn się kręci (gondole wiszą w dół), karuzela się kręci, w środku dmuchany zamek, trampolina i budka z hot-dogami' } },
  klub: { nazwa: 'klub', mapa: 'KLUB', zg: 'Z377', paleta: true, rozmiar: [4.6, 3.6], col: '#3a2d3e', facade: 'brick', szyld: 'KLUB SYRENA',
    drzwi: [-1.3, -0.6], kolejka: { n: [4, 9], co: 0.34, w: -1.4, okres: 23 * 5, otwarte: [20, 4] },
    bryly: [[-2.3, 2.3, -0.6, 1.8, 1.4, 'klub']], rzeczy: [],
    dowod: { co: 'klub: budynek z szyldem nad drzwiami; nocą (20–4) kolejka wzdłuż ściany i bramkarz przy drzwiach, co kilka sekund wpuszcza jednego — kolejka się przesuwa' } },
  // Z516 (Michał 31.12 02:20: „Stadion jest za mały… zastąpmy go boiskiem jak z pierwszego osiedla!”; v281i, D2566, OWN): the estate's pitch as a
  // place — K17's size (the classic estate's courtyard pitch, world.js PITCH: 5.6 × 4.6 b, its plot 0.7 b round it as its lot's), its look (grass,
  // lines, two goals with the net's box behind, a wire fence with a hole on its south side — boxes of FIXED kind 'fence', as world.js and
  // squares.js put up) and its game (pitch.js: six footballers and their ball — the ball the same loose prop, K19). pitch: [length, width] b
  boisko: { nazwa: 'boisko', mapa: 'BOISKO', zg: 'Z516', paleta: true, rozmiar: [7, 6], col: '#8f8a7e', facade: 'hall', pitch: [5.6, 4.6], hole: [0.6, 1.3],
    goal: 0.6, net: 0.25, fence: 0.03, bryly: [], rzeczy: [],
    dowod: { co: 'boisko jak na pierwszym osiedlu: zielona murawa z liniami, dwie bramki z siatką, ogrodzenie z dziurą od południa, sześciu piłkarzy gra piłką (strzelają gole, po wybitej piłkę przynosi jeden przez dziurę)' } },
  // Z385 (gałąź zsz2, D820): the aquapark's slide on the beach — a tower of `wieza` storeys (its stairs on the land side, its top a roof you
  // stand on), the chute (rynna: [u, w, z] points in the place's frame, the last over the water) — zjezdzalnia.js rides it, view_zjezdzalnia.js draws it
  aquapark: { nazwa: 'zjeżdżalnia aquaparku', mapa: 'ZJEŻDŻALNIA', mapaBok: 'E', zg: 'Z385', paleta: false, rozmiar: [2.2, 2.2], col: '#e9e3d2', facade: 'hall', wieza: 3,
    rynna: [[0.6, 0, 3], [1.5, 0.35, 2.75], [2.5, 1.1, 2.3], [3.3, 2.2, 1.85], [4.3, 2.9, 1.35], [5.5, 2.85, 0.85], [6.6, 2.15, 0.45], [7.6, 1.55, 0.18]],
    bryly: [[-0.6, 0.6, -0.6, 0.6, 3, 'wieza']], rzeczy: [],
    dowod: { co: 'zjeżdżalnia: wieża na plaży ze schodami od lądu, rynna w łuku nad wodą; wejdź po schodach, idź na wschód do rynny — zjazd, plusk, wypływasz na plażę' } } };
if (typeof MIEJSCE === 'object' && MIEJSCE) Object.assign(MIEJSCE.rodzaje, LMIEJSCA);   // (the same table as the mall's — the rows the editor offers: paleta)
const lmRows = () => Object.keys(MIEJSCE.rodzaje).filter((k) => MIEJSCE.rodzaje[k].paleta);
const LMB = { on: CITYSW('rozrywka', typeof FURKI_ROZRYWKA !== 'undefined' ? FURKI_ROZRYWKA : true),
  boisko: CITYSW('boisko', typeof FURKI_BOISKO !== 'undefined' ? FURKI_BOISKO : true) };   // Z516: a board row's `dawniej` (what stood there before) when off
const lmZjezd = () => CITYSW('zjezd', typeof FURKI_ZJEZD !== 'undefined' ? FURKI_ZJEZD : true);   // Z385 (D820): ?zjezd=0 — no aquapark (zjezdzalnia.js ZJEZD)
const lmQ = (h) => (((Math.round((+h || 0) / 90) * 90) % 360) + 360) % 360;   // (a place turns by quarters)
const LMBOARD = !LMB.on || typeof MIEJSCE !== 'object' || !MIEJSCE.on || typeof KIT === 'undefined' || !KIT || !KIT.miejsca ? []
  : KIT.miejsca.map((D) => (D.dawniej && !LMB.boisko ? { ...D, ...D.dawniej } : D)).filter((D) => LMIEJSCA[D.rodzaj] && D.at && (D.rodzaj !== 'aquapark' || lmZjezd()))
  .map((D) => { const k = D.rodzaj, T = MIEJSCE.rodzaje[k], [x, y] = D.at, h = lmQ(D.h), [a, b] = T.rozmiar;
    return { id: `miejsce:${D.id}`, k, T, x, y, h, nazwa: D.nazwa || T.nazwa, plansza: true, rect: lmRect(x, y, h, -a / 2, a / 2, -b / 2, b / 2), boxes: [] }; });
const lmAt = (x, y, m = 0) => LMBOARD.find((P) => x > P.rect[0] - m && x < P.rect[1] + m && y > P.rect[2] - m && y < P.rect[3] + m) || null;   // the board's place there
function lmFixed(F) {   // miejsce.js miejsceFixed (world.js kitFixed): each board place's plot cleared of blocks and trees, its solids up (boxes of FIXED)
  for (const P of LMBOARD) { const [x0, x1, y0, y1] = P.rect;
    for (let i = F.length - 1; i >= 0; i--) { const B = F[i];
      if ((B.kind === 'building' || B.kind === 'tree') && B.x1 > x0 - 0.3 && B.x0 < x1 + 0.3 && B.y1 > y0 - 0.3 && B.y0 < y1 + 0.3) F.splice(i, 1); }
    P.boxes = lmBoxes(P.k, P.x, P.y, P.h, P.id); F.push(...P.boxes); } }
function lmRot(h, u, w) { const q = ((Math.round(h / 90) % 4) + 4) % 4; return q === 0 ? [u, w] : q === 1 ? [w, -u] : q === 2 ? [-u, -w] : [-w, u]; }   // the place's frame → the board's
function lmRect(x, y, h, u0, u1, w0, w1) {   // a box of the place's frame on the board: [x0, x1, y0, y1]
  const P = [[u0, w0], [u1, w0], [u0, w1], [u1, w1]].map(([u, w]) => lmRot(h, u, w)), xs = P.map((p) => x + p[0]), ys = P.map((p) => y + p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; }
function lmPitch(k, x, y) {   // Z516: a pitch place's pitch on the board (as world.js PITCH: x0, x1, y0, y1, cx, cy, hole, goalY — its goals at the west and east
  // ends whatever the place's turn: a quarter turn only swaps its plot) or null
  const T = MIEJSCE.rodzaje[k]; if (!T || !T.pitch) return null; const [a, b] = T.pitch, x0 = x - a / 2, x1 = x + a / 2, y0 = y - b / 2, y1 = y + b / 2, cx = x, cy = y;
  return { x0, x1, y0, y1, cx, cy, hole: [cx + T.hole[0], cx + T.hole[1]], goalY: [cy - T.goal, cy + T.goal] }; }
function lmPitchFence(T, P, mk) {   // its wire fence with the hole on the south side, the ends open at the goal mouths, the net's box behind each (world.js K17's runs)
  const t = T.fence, out = [], f = (p, q, r, s) => out.push(mk(p, q, r, s));
  f(P.x0 - t, P.hole[0], P.y0 - t, P.y0 + t); f(P.hole[1], P.x1 + t, P.y0 - t, P.y0 + t); f(P.x0 - t, P.x1 + t, P.y1 - t, P.y1 + t);
  for (const gx of [P.x0, P.x1]) { const s = gx < P.cx ? -1 : 1, bx = gx + s * T.net;
    f(gx - t, gx + t, P.y0 - t, P.goalY[0]); f(gx - t, gx + t, P.goalY[1], P.y1 + t);
    f(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[0] - t, P.goalY[0] + t); f(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[1] - t, P.goalY[1] + t);
    f(bx - t, bx + t, P.goalY[0] - t, P.goalY[1] + t); }
  return out; }
function lmBoxes(k, x, y, h, board) {   // the place's solid boxes as FIXED rows (a patch's marked latka — taken away with the patch; a board's: miejsceL, its id)
  const T0 = MIEJSCE.rodzaje[k], Pt = T0 && T0.pitch ? lmPitch(k, x, y) : null;
  if (Pt) return lmPitchFence(T0, Pt, (x0, x1, y0, y1) => { const F = { x0, x1, y0, y1, kind: 'fence', lm: k }; if (board) F.miejsceL = board; else F.latka = true; return F; });   // (Z516)
  const T = MIEJSCE.rodzaje[k], l = typeof LOTS !== 'undefined' ? LOTS.find((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) : null;
  return T.bryly.map(([u0, u1, w0, w1, bh, look], j) => { const [x0, x1, y0, y1] = lmRect(x, y, h, u0, u1, w0, w1);
    const F = { x0, x1, y0, y1, kind: 'building', hFix: bh, h: bh, col: T.col, facade: T.facade, district: l ? l.kind : 'osiedle', tint: j % 4, roof: [], lm: k, look };
    if (board) F.miejsceL = board; else F.latka = true;
    if (k === 'klub') F.front = { side: 'SWNE'[((Math.round(h / 90) % 4) + 4) % 4], name: T.szyld, aw: ['#5a1a4a', '#f2d0e8'] };   // (its door in the south wall, turned with it)
    return F; }); }
// Z516: the board's pitch places as pitches of pitch.js (their footballers and ball) — [{ id, x0, x1, y0, y1, cx, cy, hole, goalY, lot }]
const LMPITCH = LMBOARD.filter((P) => P.T.pitch).map((P) => ({ id: P.id, ...lmPitch(P.k, P.x, P.y), lot: null }));   // (lot: pitch.js, once world.js made LOTS)
const lmT = (W) => (W && Number.isFinite(W.cycle) ? W.cycle : 0);
function lmMlyn(W) { const M = LMIEJSCA.wesole_miasteczko.mlyn; return (lmT(W) % M.okres) / M.okres * 2 * Math.PI; }   // the wheel's angle now (one turn in 30 s)
function lmFala(W, a) { const T = LMIEJSCA.stadion.fala * 23; return Math.max(0, Math.cos(a - (lmT(W) % T) / T * 2 * Math.PI)) ** 6; }   // the wave at angle a round the pitch (0–1)
function lmOtwarte(W) { const h = typeof hourOf === 'function' && W ? hourOf(W.cycle + (W.dayOff || 0)) : 12, [a, b] = LMIEJSCA.klub.kolejka.otwarte; return h >= a || h < b; }   // the club open
function lmKolejka(W, x, y) {   // the queue now: { n — people waiting, ph — 0…1 of the step up (a new one let in), wpuszcza — the door open } (none by day)
  const K = LMIEJSCA.klub.kolejka; if (!lmOtwarte(W)) return { n: 0, ph: 0, wpuszcza: false };
  const t = lmT(W), c = Math.floor(t / K.okres), hsh = (v) => u01(h32(0x6b6c, Math.round(x * 8), Math.round(y * 8), v));
  return { n: K.n[0] + Math.floor(hsh(c) * (K.n[1] - K.n[0] + 1)), ph: (t % K.okres) / K.okres, wpuszcza: (t % K.okres) / K.okres < 0.25 }; }
