// @furki rank=1358 core
// @furki export=LATKA,LATKAULICZNE,latkaSzukaj,latkaPaleta,latkaRow,latkaNowa,latkaCheck,latkaJSON,latkaNorm,latkaWolne,latkaGrunt,latkaSciana,latkaPlaceRect,latkaVerb,latkaCofnij,latkaPonow
// @furki export=latkaAuto,latkaRatuj
// furki — M1 „Oko”, krok 2: the board's editor (docs/plan-mechaniki.md §3 M1 „Krok 2 (v263): edytor”, §5 v263; Z368, Michał 22.12, docs/plan-2212.md:
// „edytor map: WYSIWYG — położenie, kolejność warstw, wysokość Z, opisy elementów i miejsc scenariuszem w języku naturalnym (to opis dla mnie do
// dalszej roboty, nie kod)”; gałąź zedyt, D720–D725, OWN). The model, page-free (mech_edytor_test runs it in node): the PATCH (łatka) — one JSON
// object { format: 'furki-latka', wersja: 1, plansza, gra, rev, zmiany: [...] }, its entries the editor's verbs:
//   dodaj    { op, id, wiersz: '<grupa>:<row>', x, y, z, warstwa, h }  — a row of the palette put at a point (id: n1, n2 …; the object is nowy:<id>)
//   przesun  { op, cel, x, y, z, warstwa, h }                          — an object moved (cel: its id — its group, kind and place on the default board)
//   usun     { op, cel }                                                — an object taken off the board
//   warstwa  { op, cel, warstwa, z }                                    — an object onto another layer or height (ground, roof, deck, a wall's height)
//   notatka  { op, id, x, y, z, warstwa, tekst, cel? }                  — a note in plain words at a point or on an object („tu ma stać kiosk”)
// The palette is the recipe tables themselves — every row of M4 (decor.js DECORROWS: decorations, and its ROOFNET row: fire escapes), the
// walk-pushable things (PROP.footPush: household things of props2.js, fill.js, M5's loose REAG rows), M5's stations and flocks (REAG), the
// street things (props.js rows in W.props), M8's vehicles (VT, parked) and the big places (MIEJSCE rows with `paleta`, latka_miejsca.js) — so a
// new row of any of them is in the palette by itself. Each verb is checked first (latkaWolne): nothing on a street's lane or on the walkers'
// way (the lots' rings, the pavement net, the parks' paths and drives, the yards' seats), nothing in water, a building or off the board, each
// row only on its layers — a refused one says why and changes nothing. The patch is applied (latka_apply.js) only when it is loaded (?latka=,
// the editor on, or a test) — the default game never sees it: no patch, every hook gives back what it got (the traces are the traces).
// Undo / redo: the patch before each verb on a stack (LATKA.hist / fut).
const LATKA = { format: 'furki-latka', wersja: 1, max: 600, text: 2000, patch: null, hist: [], fut: [], histMax: 400, msg: null, gra: null, W: null };   // W: the world edited (the cars' check)
const LATKAULICZNE = ['bin', 'cone', 'crate', 'cart', 'melon', 'sofa', 'umbrella'];   // props.js's rows that stand in W.props (the board's street things, street_props.js)
const LATKANAZWY = { neon: 'neon', klima: 'klimatyzator', graffiti: 'graffiti', dym_komin: 'dym z komina', para_wywiew: 'para z wywietrznika', para_studzienka: 'para ze studzienki',
  worki: 'worki ze śmieciami', schody_ppoz: 'schody przeciwpożarowe', bench: 'ławka', bike: 'rower', dryer: 'suszarka na pranie', barrow: 'taczka', hbin: 'pojemnik na śmieci',
  pot: 'donica', gnome: 'krasnal', gas: 'butla gazowa', bale: 'bela siana', sbale: 'kostka siana', can: 'kanister', pram: 'wózek dziecięcy', dump: 'kontener', ctable: 'stolik',
  chair: 'krzesło', bin: 'kosz uliczny', cone: 'pachołek', crate: 'skrzynka', cart: 'wózek z marketu', melon: 'arbuz', sofa: 'kanapa', umbrella: 'parasol plażowy' };
const LATKAOPS = ['dodaj', 'przesun', 'usun', 'warstwa', 'notatka'], LATKAW = ['ziemia', 'dach', 'pokład', 'ściana'];
const lkBoard = () => (typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle');
const lkCity = () => typeof MAPCAP === 'object' && !!MAPCAP.city;
function latkaPaleta() {   // → the rows: [{ id: 'grupa:row', grupa, row, nazwa, warstwy, r }] — straight from the tables, in their order
  const out = [], add = (grupa, row, warstwy, r, nazwa) => out.push({ id: `${grupa}:${row}`, grupa, row, nazwa: nazwa || LATKANAZWY[row] || row, warstwy, r });
  if (!lkCity()) return out;
  if (typeof DECOR === 'object' && DECOR.on) for (const k of DECORROWS) { const P = PROP[k], na = P.gdzie && P.gdzie.na;
    if (P.fiz === 'ROOFNET') add('schody', k, ['ściana'], 0.5);
    else if (P.fiz === null) add('dekor', k, na === 'fasada' || na === 'fasada_ulica' ? ['ściana'] : na === 'komin' || na === 'wentylator' ? ['dach', 'ziemia', 'pokład'] : ['ziemia'],
      na === 'pod_sciana' ? P.r : 0.2); }
  const reag = typeof REAG === 'object' && REAG.on;
  if (typeof PROPS2 === 'object' && PROPS2.on) for (const k of Object.keys(PROP.footPush)) { const P = PROP[k], R = reag && REAG.rows[k];
    if (!P || !(P.r > 0) || LATKAULICZNE.includes(k) || k === 'scooter' || (REAG.rows[k] && !(R && R.gdzie && R.gdzie.na))) continue;   // (parasol: rides a table)
    add('rzecz', k, ['ziemia', 'dach', 'pokład'], P.r, R ? R.nazwa : null); }
  if (reag) for (const k of REAGROWS) { const R = REAG.rows[k];
    if (R.fiz === 'stala') add('stacja', k, ['ziemia'], R.r, R.nazwa); else if (R.fiz === 'stado') add('stado', k, ['ziemia', 'dach'], 0.55, R.nazwa); }
  for (const k of LATKAULICZNE) if (PROP[k]) add('prop', k, ['ziemia'], PROP[k].r || 0.15);
  for (const k of Object.keys(VT)) { const t = VT[k]; if (!t.boat && !t.air && !t.heli && !t.samolot) add('pojazd', k, ['ziemia'], 0.45, t.name || k); }   // (D2786: not the airfield's plane)
  if (typeof MIEJSCE === 'object' && MIEJSCE.on && typeof lmRows === 'function') for (const k of lmRows()) { const T = MIEJSCE.rodzaje[k];
    add('miejsce', k, ['ziemia'], Math.hypot(T.rozmiar[0], T.rozmiar[1]) / 2, T.nazwa); }
  return out; }
let LATKAPAL = null;
const latkaRow = (id) => (LATKAPAL || (LATKAPAL = new Map(latkaPaleta().map((r) => [r.id, r])))).get(id) || null;
const latkaNowa = (plansza = lkBoard(), gra = LATKA.gra) => ({ format: LATKA.format, wersja: LATKA.wersja, plansza, gra: gra || null, rev: 0, zmiany: [] });
const r3 = (v) => Math.round(v * 1000) / 1000;
function latkaNorm(e) {   // one entry in its fixed shape and key order (the export of a loaded patch is byte for byte the patch)
  const num = (v) => (Number.isFinite(+v) ? r3(+v) : 0), o = { op: e.op };
  if (e.op === 'dodaj') Object.assign(o, { id: String(e.id), wiersz: String(e.wiersz), x: num(e.x), y: num(e.y), z: num(e.z), warstwa: e.warstwa || 'ziemia', h: num(e.h) });
  else if (e.op === 'przesun') Object.assign(o, { cel: String(e.cel), x: num(e.x), y: num(e.y), z: num(e.z), warstwa: e.warstwa || 'ziemia', h: num(e.h) });
  else if (e.op === 'usun') o.cel = String(e.cel);
  else if (e.op === 'warstwa') Object.assign(o, { cel: String(e.cel), warstwa: e.warstwa, z: num(e.z) });
  else if (e.op === 'notatka') { Object.assign(o, { id: String(e.id), x: num(e.x), y: num(e.y), z: num(e.z), warstwa: e.warstwa || 'ziemia', tekst: String(e.tekst).slice(0, LATKA.text) });
    if (e.cel) o.cel = String(e.cel); }
  return o; }
function latkaJSON(p) {   // the patch as its file: fixed key order, numbers to 3 places
  return JSON.stringify({ format: p.format, wersja: p.wersja, plansza: p.plansza, gra: p.gra ?? null, rev: p.rev | 0, zmiany: (p.zmiany || []).map(latkaNorm) }, null, 1); }
// ---- where a thing may stand (the plan's check: no lane, no walkers' way, on the board)
function latkaGrunt(x, y, r, own) {   // a point on the ground for a thing of radius r: null, or why not (own: the box(es) of the thing moved — not in its way)
  if (inWater(x, y)) return 'w wodzie'; const l = zpLot(x, y); if (!l) return 'na jezdni — tu jeżdżą auta';
  if (!l.rural && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + r) return 'na chodniku — tędy chodzą piesi';
  if (typeof decRingD === 'function' && decRingD(x, y) < r + 0.12) return 'na drodze pieszych wokół działki';
  const pv = typeof paveNet === 'function' ? paveNet() : null;
  if (pv && pv.edges.some((E) => decSegD(pv.nodes[E.a], pv.nodes[E.b], x, y) < r + 0.12)) return 'na chodniku (sieć dróg pieszych)';
  if (typeof CITYDECOR !== 'undefined' && CITYDECOR.some((q) => q.x0 != null && (q.k === 'path' || q.k === 'drive') && zpBox(x, y, q) < r + 0.1)) return 'na ścieżce albo wjeździe';
  if (lkPark(l, x - r - 0.35, x + r + 0.35, y - r - 0.35, y + r + 0.35)) return 'na ścieżce w parku (tędy chodzą piesi i jeżdżą rowery)';
  if (typeof diagIn === 'function' && MAPCAP.diagonals && diagIn(x, y, r)) return 'na jezdni — aleja ukośna';
  if (typeof airHard === 'function' && airHard(x, y)) return 'na pasie lotniska';
  for (const F of fixedNear(x - r, y - r, x + r, y + r)) if (!(own && (own.boxes || []).includes(F)) && F.kind !== 'post' && zpBox(x, y, F) < r * 0.6)
    return F.kind === 'tree' ? 'w drzewie' : F.kind === 'building' ? 'w budynku' : `w przeszkodzie (${F.kind})`;
  if (typeof CITYCT !== 'undefined' && CITYCT && CITYCT.seats.some((s) => Math.hypot(s.x - x, s.y - y) < 0.3 + r && !(own && own.seat === s))) return 'na miejscu do siedzenia';
  return null; }
function lkPark(l, x0, x1, y0, y1) {   // does the box cross a park's two paths (side to side through its middle — ludzie.js ludNode, the walkers' and riders' graph)
  if (!l || !l.park || l.rural) return false; const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2; return (x0 < mx && x1 > mx) || (y0 < my && y1 > my); }
function latkaSciana(x, y, ew) {   // the building wall nearest the point (within 0.8 b): { F, fi, e, u, d } — e 0 S, 1 E, 2 N, 3 W (decor.js); ew: E or W only
  // (the fire escapes' walls: a flat-roofed block — no house; a decoration may go on a house's wall, a barn's, a church's — the village's)
  let best = null; for (const F of fixedNear(x - 0.8, y - 0.8, x + 0.8, y + 0.8)) { if (F.kind !== 'building' || F.silo || (ew && F.house)) continue; const fi = FIXED.indexOf(F);
    for (let e = 0; e < 4; e++) { if (ew && e % 2 === 0) continue; const [a0, a1] = decWall(F, e), u = Math.max(a0 + 0.2, Math.min(a1 - 0.2, e % 2 ? y : x));
      const [wx, wy] = decPt(F, e, u, 0), d = Math.hypot(wx - x, wy - y), out = e === 0 ? y <= F.y0 + 0.05 : e === 1 ? x >= F.x1 - 0.05 : e === 2 ? y >= F.y1 - 0.05 : x <= F.x0 + 0.05;
      if (d < 0.8 && out && (!best || d < best.d)) best = { F, fi, e, u, d }; } }
  return best; }
function latkaDach(x, y, z, deck) {   // a roof (or the ship's deck) at that height over the point → its rect | building, or null
  for (const R of ROOFNET.rects) if (x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1 && Math.abs(R.h - z) < 0.3 && !!R.ship === !!deck) return R;
  if (deck) return null; for (const F of fixedNear(x, y, x, y)) {
    if (F.kind === 'building' && x > F.x0 + 0.1 && x < F.x1 - 0.1 && y > F.y0 + 0.1 && y < F.y1 - 0.1 && Math.abs((F.h || 1) - z) < 0.3) return F; }
  return null; }
function latkaPlaceRect(k, x, y, h) { const T = MIEJSCE.rodzaje[k], [a, b] = T.rozmiar; return lmRect(x, y, h, -a / 2, a / 2, -b / 2, b / 2); }
function latkaWolnePlace(k, x, y, h, own) {   // a big place's plot: inside one lot, off its pavement, clear of buildings, water, paths, the pavement net, seats, the stairs
  const [x0, x1, y0, y1] = latkaPlaceRect(k, x, y, h), l = zpLot(x, y); if (!l) return 'na jezdni — tu jeżdżą auta';
  const m = PAVE + 0.35; if (x0 < l.x0 + m || x1 > l.x1 - m || y0 < l.y0 + m || y1 > l.y1 - m) return 'nie mieści się na działce (wchodzi na chodnik albo ulicę)';
  if (typeof miejsceAt === 'function' && miejsceAt(x, y)) return 'na działce innego dużego miejsca';
  if (typeof LMBOARD !== 'undefined' && LMBOARD.some((P) => (!own || own.place !== P) && P.rect[0] < x1 && P.rect[1] > x0 && P.rect[2] < y1 && P.rect[3] > y0))
    return 'na innym dużym miejscu planszy';   // (D726: the board's stadium, funfair, club)
  if (lkPark(l, x0 - 0.35, x1 + 0.35, y0 - 0.35, y1 + 0.35)) return 'na ścieżce w parku (tędy chodzą piesi i jeżdżą rowery)';
  for (let px = x0; px <= x1 + 1e-9; px += 0.25) for (let py = y0; py <= y1 + 1e-9; py += 0.25) { if (inWater(px, py)) return 'w wodzie';
    if (typeof diagIn === 'function' && MAPCAP.diagonals && diagIn(px, py, 0.2)) return 'na jezdni — aleja ukośna';   // (D726: the check missed it)
    if (typeof airHard === 'function' && airHard(px, py)) return 'na pasie lotniska'; }
  for (const F of fixedNear(x0, y0, x1, y1)) if (!(own && (own.boxes || []).includes(F)) && F.kind !== 'tree' && F.x1 > x0 && F.x0 < x1 && F.y1 > y0 && F.y0 < y1)
    return F.kind === 'building' ? 'na budynku' : `na przeszkodzie (${F.kind})`;
  const inR = (px, py, mm = 0) => px > x0 - mm && px < x1 + mm && py > y0 - mm && py < y1 + mm;
  if (typeof CITYDECOR !== 'undefined' && CITYDECOR.some((q) => q.x0 != null && (q.k === 'path' || q.k === 'drive') && q.x1 > x0 && q.x0 < x1 && q.y1 > y0 && q.y0 < y1))
    return 'na ścieżce albo wjeździe';
  const pv = typeof paveNet === 'function' ? paveNet() : null;
  if (pv && pv.edges.some((E) => { const A = pv.nodes[E.a], B = pv.nodes[E.b]; return [0, 0.25, 0.5, 0.75, 1].some((t) => inR(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t, 0.15)); }))
    return 'na chodniku (sieć dróg pieszych)';
  if (typeof CITYCT !== 'undefined' && CITYCT && CITYCT.seats.some((s) => inR(s.x, s.y, 0.3))) return 'na miejscu do siedzenia';
  if (ROOFNET.ladders.some((L) => inR(L.base.x, L.base.y, 0.3))) return 'na schodach na dach';
  if (typeof LATKAA === 'object' && LATKAA.places.some((P) => (!own || own.place !== P) && P.rect[0] < x1 && P.rect[1] > x0 && P.rect[2] < y1 && P.rect[3] > y0)) return 'na innym miejscu z łatki';
  return null; }
function latkaWolne(row, x, y, z, warstwa, h = 0, own = null) {   // may the palette's row stand there? null, or why not (the words the editor shows)
  if (!row) return 'nie ma takiego wiersza w palecie';
  if (![x, y, z].every(Number.isFinite)) return 'zły punkt';
  if (x < 0.3 || y < 0.3 || x > WW - 0.3 || y > WH - 0.3) return 'poza planszą';
  if (!row.warstwy.includes(warstwa)) return `${row.nazwa}: tylko ${row.warstwy.join(' / ')}`;
  if (row.grupa === 'miejsce') return latkaWolnePlace(row.row, x, y, h, own);
  if (warstwa === 'ściana') { const S = latkaSciana(x, y, row.grupa === 'schody'); if (!S) return 'tu nie ma ściany budynku (wskaż ścianę)';
    if (row.grupa === 'schody') return (S.F.h || 1) < 1.5 ? 'za niski budynek na schody na dach'
      : ppozFree(S.F, S.e, Math.max(S.F.y0 + 0.75, Math.min(S.F.y1 - 0.75, y))) ? null : 'schody się tu nie zmieszczą (za blisko ulicy albo innej rzeczy, albo dach ma już wejście)';
    const P = PROP[row.row], hi = (S.F.h || 1) - (P.wys || 0.2) - 0.05; return z < 0.1 || z > hi ? `na tej ścianie wysokość od 0,1 do ${Math.round(hi * 10) / 10}` : null; }
  if (warstwa === 'dach' || warstwa === 'pokład') return latkaDach(x, y, z, warstwa === 'pokład') ? null : warstwa === 'dach' ? 'tu nie ma dachu na tej wysokości' : 'tu nie ma pokładu';
  if (row.grupa === 'dekor' && row.row === 'worki') return latkaSciana(x, y) ? latkaGrunt(x, y, row.r, own) : 'worki stoją pod ścianą budynku (wskaż jej podnóże)';
  if (row.grupa === 'pojazd') return latkaAuto(row, x, y, h, own);
  return latkaGrunt(x, y, row.r, own); }
function latkaAuto(row, x, y, h, own) {   // a parked vehicle: its whole footprint (VT L × W, turned by its heading — 0 north) on free ground, off the other cars'
  const t = VT[row.row] || {}, L = (t.L || 0.9) / 2, B = (t.W || 0.45) / 2, a = (+h || 0) * Math.PI / 180, fx = Math.sin(a), fy = Math.cos(a), sx = fy, sy = -fx;
  const why = latkaGrunt(x, y, B, own); if (why) return why;
  for (const [f, s] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const w = latkaGrunt(x + fx * L * f + sx * B * s, y + fy * L * f + sy * B * s, 0.04, own); if (w) return `${w} (${f ? (f > 0 ? 'przód' : 'tył') : 'bok'} auta)`; }
  const Wv = LATKA.W, foot = (V) => Math.max(VT[V.id] ? VT[V.id].L || 0.9 : 0.9, 0.5) / 2;
  if (Wv && Wv.veh && Wv.veh.concat(Wv.kitDorm || []).some((V) => (!own || own.V !== V) && Math.hypot(V.st.x - x, V.st.y - y) < L + foot(V) + 0.05)) return 'zajęte przez inne auto';
  return null; }
function latkaSzukaj(id, x0, y0, rmax = 40, z = 0, warstwa = 'ziemia', h = 0) {   // the first free spot for the row nearest (x0, y0), rings of 0.5 b out → [x, y] | null
  const row = latkaRow(id); if (!row) return null;
  for (let r = 0; r <= rmax; r += 0.5) { const n = Math.max(1, Math.round(2 * Math.PI * r / 0.5));
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, x = r3(x0 + r * Math.cos(a)), y = r3(y0 + r * Math.sin(a)); if (!latkaWolne(row, x, y, z, warstwa, h)) return [x, y]; } }
  return null; }
// ---- the verbs: each checked, then one entry of the patch (an object of the patch — nowy:<id> — changes its own dodaj), undo / redo
const lkNext = (p, c) => `${c}${1 + Math.max(0, ...p.zmiany.filter((e) => e.id && e.id[0] === c).map((e) => +e.id.slice(1) || 0))}`;
const lkClone = (p) => JSON.parse(JSON.stringify(p));
function latkaVerb(W, verb, a) {   // → { ok, why?, wpis } — a refused verb changes nothing (the patch, the world as they were)
  if (!LATKAOPS.includes(verb)) return { ok: false, why: `nie ma takiej czynności: ${verb}` };
  const p = lkClone(LATKA.patch || latkaNowa()), obj = a.cel ? latkaZnajdzId(W, a.cel) : null;
  if (a.cel && !obj && verb !== 'notatka') return { ok: false, why: 'nie ma takiego obiektu na planszy' };
  if (obj && obj.ro && verb !== 'notatka') return { ok: false, why: `${obj.nazwa}: to część danych planszy — tego edytor nie rusza; zostaw notatkę` };
  const row = verb === 'dodaj' ? latkaRow(a.wiersz) : obj ? latkaRow(`${obj.grupa}:${obj.row}`) : null, mine = obj && obj.id.startsWith('nowy:') && !obj.id.includes('/');
  let wpis = null;
  if (verb === 'notatka') { const t = String(a.tekst || '').trim(); if (!t) return { ok: false, why: 'pusta notatka' };
    if (!(a.x >= 0 && a.y >= 0 && a.x <= WW && a.y <= WH)) return { ok: false, why: 'poza planszą' };
    wpis = latkaNorm({ op: 'notatka', id: lkNext(p, 'm'), x: a.x, y: a.y, z: a.z || 0, warstwa: a.warstwa || 'ziemia', tekst: t, cel: a.cel }); p.zmiany.push(wpis); }
  else if (verb === 'usun') { if (mine) p.zmiany = p.zmiany.filter((e) => !(e.op === 'dodaj' && `nowy:${e.id}` === obj.id)
      && !(e.op !== 'notatka' && typeof e.cel === 'string' && (e.cel === obj.id || e.cel.startsWith(`${obj.id}/`))));   // (D727: a place's things' entries go with it)
    else { p.zmiany = p.zmiany.filter((e) => !((e.op === 'przesun' || e.op === 'warstwa') && e.cel === obj.id)); wpis = latkaNorm({ op: 'usun', cel: obj.id }); p.zmiany.push(wpis); }
    if (mine) wpis = { op: 'usun', cel: obj.id }; }
  else { const x = verb === 'warstwa' ? obj.x : a.x, y = verb === 'warstwa' ? obj.y : a.y, z = a.z ?? (verb === 'dodaj' ? 0 : obj.z), wa = a.warstwa || (obj ? obj.warstwa : 'ziemia');
    const h = a.h ?? (obj ? obj.h || 0 : 0), why = latkaWolne(row, x, y, z, wa, h, obj ? obj.own : null); if (why) return { ok: false, why };
    if (verb === 'dodaj') { wpis = latkaNorm({ op: 'dodaj', id: lkNext(p, 'n'), wiersz: row.id, x, y, z, warstwa: wa, h }); p.zmiany.push(wpis); }
    else if (mine) { const e = p.zmiany.find((q) => q.op === 'dodaj' && `nowy:${q.id}` === obj.id); Object.assign(e, latkaNorm({ ...e, x, y, z, warstwa: wa, h })); wpis = e; }
    else { const e = latkaNorm(verb === 'warstwa' ? { op: 'warstwa', cel: obj.id, warstwa: wa, z } : { op: 'przesun', cel: obj.id, x, y, z, warstwa: wa, h });
      const i = p.zmiany.findIndex((q) => q.op === verb && q.cel === obj.id); if (i >= 0) p.zmiany[i] = e; else p.zmiany.push(e); wpis = e; } }
  if (p.zmiany.length > LATKA.max) return { ok: false, why: `łatka ma już ${LATKA.max} zmian — wyeksportuj ją` };
  p.rev = (p.rev | 0) + 1; LATKA.hist.push(LATKA.patch ? latkaJSON(LATKA.patch) : null); if (LATKA.hist.length > LATKA.histMax) LATKA.hist.shift(); LATKA.fut = [];
  latkaLoad(p, W); return { ok: true, wpis }; }
function latkaCofnij(W) { if (!LATKA.hist.length) return false; LATKA.fut.push(LATKA.patch ? latkaJSON(LATKA.patch) : null); const s = LATKA.hist.pop();
  latkaLoad(s ? JSON.parse(s) : null, W); return true; }
function latkaPonow(W) { if (!LATKA.fut.length) return false; LATKA.hist.push(LATKA.patch ? latkaJSON(LATKA.patch) : null); const s = LATKA.fut.pop();
  latkaLoad(s ? JSON.parse(s) : null, W); return true; }
// ---- a patch from outside (a file, ?latka=, a test): checked whole — a bad one is refused whole, with its reasons
function latkaCheck(p, W) { const C = lkCheck(p, W); return C.head.concat(C.per.map((q) => q[1])); }   // → [why…] (empty: good)
function lkCheck(p, W) {   // → { head: [why…] — the whole file's, per: [[i, why]…] — each entry's }: the shape, the board, every entry's row, target, placement
  if (!p || typeof p !== 'object' || p.format !== LATKA.format || p.wersja !== LATKA.wersja) return { head: ['to nie jest łatka furki (format, wersja)'], per: [] };
  if (!LATKAA.live) latkaLoad(null, W);   // (the board's objects need their ids: the editor's hooks on, no patch — the board as built)
  const head = [], per = [], ids = new Set(), moved = new Map(); if (p.plansza !== lkBoard()) head.push(`łatka dla planszy „${p.plansza}”, a to „${lkBoard()}”`);
  if (!Array.isArray(p.zmiany) || p.zmiany.length > LATKA.max) return { head: head.concat([`zmiany: lista do ${LATKA.max}`]), per };
  p.zmiany.forEach((e, i) => { const at = `zmiana ${i + 1} (${e && e.op})`, out = { push: (t) => per.push([i, t]) };
    if (!e || !LATKAOPS.includes(e.op)) { out.push(`${at}: nieznana czynność`); return; }
    if (e.op === 'notatka') { if (typeof e.tekst !== 'string' || !e.tekst.trim() || e.tekst.length > LATKA.text) out.push(`${at}: notatka pusta albo za długa`);
      if (![e.x, e.y].every(Number.isFinite)) out.push(`${at}: zły punkt`); return; }
    if (e.op === 'dodaj') { const row = latkaRow(e.wiersz); if (!row) { out.push(`${at}: nie ma wiersza ${e.wiersz} w palecie tej planszy`); return; }
      if (ids.has(e.id)) out.push(`${at}: powtórzony id ${e.id}`); ids.add(e.id);
      const mine = LATKA.patch && latkaZnajdzId(W, `nowy:${e.id}`);   // (the patch loaded: its own box or car is not in its own way)
      const why = latkaWolne(row, +e.x, +e.y, +e.z || 0, e.warstwa, +e.h || 0, mine ? mine.own : null); if (why) out.push(`${at}: ${why}`); return; }
    if (typeof e.cel !== 'string' || !/^[a-z]+:\S+$/.test(e.cel)) { out.push(`${at}: zły cel`); return; }
    const obj = e.cel.startsWith('nowy:') ? (ids.has(e.cel.slice(5).split('/')[0]) ? { nowy: 1 } : null) : latkaZnajdzId(W, e.cel);
    const gone = !obj && e.op === 'usun' && LATKA.patch && LATKA.patch.zmiany.some((q) => q.op === 'usun' && q.cel === e.cel);   // (the patch loaded has taken it off)
    if (gone) return; if (!obj) { out.push(`${at}: nie ma obiektu ${e.cel}`); return; } if (obj.ro) { out.push(`${at}: ${e.cel} to dane planszy`); return; }
    if (e.op === 'usun' || obj.nowy) return; const row = latkaRow(`${obj.grupa}:${obj.row}`), m = moved.get(e.cel) || obj;   // (warstwa: where an earlier przesun put it)
    if (e.op === 'przesun') moved.set(e.cel, { x: +e.x, y: +e.y });
    const why = latkaWolne(row, e.op === 'warstwa' ? m.x : +e.x, e.op === 'warstwa' ? m.y : +e.y, +e.z || 0, e.warstwa, +e.h || 0, obj.own); if (why) out.push(`${at}: ${why}`); });
  return { head, per }; }
function latkaRatuj(src, W) {   // D728: a stored patch that fails the check, saved: → { p — its entries that pass and every note (null: nothing to load), odrz: [{ i, wpis, why }] — the
  // refused ones (an entry on a refused object of the patch with it), zly — why the whole file is no patch, head — the whole file's other faults (its board) };
  // the caller keeps the file itself under a backup key
  let p = src; try { if (typeof src === 'string') p = JSON.parse(src); } catch (e) { return { p: null, odrz: [], zly: 'to nie jest JSON', head: [] }; }
  if (!p || typeof p !== 'object' || p.format !== LATKA.format || p.wersja !== LATKA.wersja || !Array.isArray(p.zmiany))
    return { p: null, odrz: [], zly: 'to nie jest łatka furki (format, wersja)', head: [] };
  const Z = p.zmiany.slice(0, LATKA.max), odrz = [], bad = new Set(), why = new Map(), cut = new Set(), head = lkCheck({ ...p, zmiany: [] }, W).head;
  const q = { format: p.format, wersja: p.wersja, plansza: lkBoard(), gra: p.gra ?? null, rev: p.rev | 0, zmiany: Z };
  const note = (e) => e && e.op === 'notatka' && typeof e.tekst === 'string' && !!e.tekst.trim();
  for (let round = 0; round < 4; round++) { const C = lkCheck({ ...q, zmiany: Z.filter((e, i) => !bad.has(i)) }, W), idx = Z.map((e, i) => i).filter((i) => !bad.has(i));
    let more = false; for (const [k, t] of C.per) { const i = idx[k]; if (note(Z[i]) || bad.has(i)) continue; bad.add(i); why.set(i, t); more = true;
      if (Z[i] && Z[i].op === 'dodaj') cut.add(`nowy:${Z[i].id}`); }
    Z.forEach((e, i) => { if (!bad.has(i) && !note(e) && e && typeof e.cel === 'string' && [...cut].some((c) => e.cel === c || e.cel.startsWith(`${c}/`))) {
      bad.add(i); why.set(i, `zmiana ${i + 1} (${e.op}): jej obiekt z łatki odrzucony`); more = true; } });
    if (!more) break; }
  for (const i of [...bad].sort((a, b) => a - b)) odrz.push({ i, wpis: Z[i], why: why.get(i) });
  const keep = Z.filter((e, i) => !bad.has(i)).map((e) => (note(e) ? { ...e, x: Math.max(0, Math.min(WW, +e.x || 0)), y: Math.max(0, Math.min(WH, +e.y || 0)) } : e));
  if (p.zmiany.length > LATKA.max) p.zmiany.slice(LATKA.max).forEach((e, k) => odrz.push({ i: LATKA.max + k, wpis: e, why: `ponad ${LATKA.max} zmian` }));
  return { p: { ...q, zmiany: keep }, odrz, zly: null, head }; }
