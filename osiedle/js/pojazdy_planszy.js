// @furki rank=873 core
// @furki export=VEHDEF,defineVehType,vehDefWhy,vehDefs,vehSprite,vehDefN0,vehDefWies
// @furki switch=VEHDEF url=vehdef default=on z=Z293,Z288 d=D2984,D2985 v=v285 — VEHDEF=0: a board's own vehicle types in its data are left out — its
// @furki switch=VEHDEF — traffic only picks among the game's types (traffic_spawn.js trafData, as v284)
// furki — Z293's leftover after v276d (D2122: „dziś dane wybierają tylko spośród typów i wyglądów gry”) and Z288 (PR #6 §8: „generowanie nowego,
// unikalnego typu pojazdu … bez edycji JS … dziwaczny trójkołowy pojazd dostawczy”); branch v285e, D2984–D2985, OWN, to his veto). A board defines
// vehicle types of its own in its data — CITY.vehTypes = { ID: { nazwa, profil, L, W, masa, przysp, vmax, kolor, nadwozie, sprite } } — and its
// traffic then picks them (`vehicles.models` of the board; the countryside's traffic by its field `wies` — a scene). defineVehType(id, def) is the gate:
// - an allowlist of fields with ranges: id A–Z/0–9/_ (2–12, never a type the game has), nazwa (≤ 32 chars), profil — what it drives like (a profile
//   of model.js PARAMS: A sports, B, C slow), L 0.5–2.0 b, W 0.25–0.7 b, masa 0.3–5 (a car ≈ 1), przysp 0.5–1.5 (× the profile's thrust), vmax 0.6–1.3
//   (× its top speed: the drag is przysp / vmax of the profile's), kolor '#rrggbb', nadwozie — a body the game draws (view_cars.js CARBODY:
//   coupe, saloon, kombi, fastback, maluch, van, pickup), sprite — optional, a small PNG or WebP of the board's own beside the page (a relative
//   path: letters, digits, _ - / and one dot; no scheme, no '..', no URL, no SVG nor HTML) — drawn over its body when it has loaded, else the
//   drawn body (view_pojazdy_planszy.js), wies — optional, 0–3: its slots in the countryside's traffic list (wies.js RURAL.models; the board's
//   `rural.models` names only the game's types, z233_maps_test's schema), rodzaj — m / f / n, its name's gender (default m: the strip's „Twój …”,
//   view_msgs.js VEHNAMES); anything else, or out of range: the type is refused (VEHDEF.bad counts why), at most VEHDEF.max a board;
// - its row: a VT row (frozen) with its own PARAMS (the profile's steer, its thrust and drag scaled — the gearbox and the turn read the profile it
//   is made from, jazda.js JAZDA.bySteer, as pojazdy.js's motorbike) and its digest (h32 of its fields) — every page of the board makes the same rows
//   from the same data, the host's and the guest's alike (the frame carries the type's id, its look code the body and the paint, view_cars.js carCode).
// No draw, no world state: rows made once, at load. VEHDEF off (build_core.sh VEHDEF=0, ?vehdef=0): none made — a board's model naming one is
// left out as an unknown type (traffic_spawn.js trafData: VT has no such row), as v284.
const VEHDEF = { on: CITYSW('vehdef', typeof FURKI_VEHDEF !== 'undefined' ? FURKI_VEHDEF : true), max: 8, bad: [],
  keys: ['nazwa', 'profil', 'L', 'W', 'masa', 'przysp', 'vmax', 'kolor', 'nadwozie', 'sprite', 'wies', 'rodzaj'], bodies: ['coupe', 'saloon', 'kombi', 'fastback', 'maluch', 'van', 'pickup'],
  range: { L: [0.5, 2.0], W: [0.25, 0.7], masa: [0.3, 5], przysp: [0.5, 1.5], vmax: [0.6, 1.3] } };
const VEHDEFS = {};   // the board's types made: id → its row
const vehDefs = () => ({ ...VEHDEFS });
const vehSprite = (t) => (t && t.plansza && t.plansza.sprite) || null;   // view_pojazdy_planszy.js: its sprite's path, or null
function vehDefWhy(id, d, n = Object.keys(VEHDEFS).length) {   // the gate alone (pure): why the type would be refused ('id', 'taken', 'max', a field's name), or null
  if (typeof id !== 'string' || !/^[A-Z][A-Z0-9_]{1,11}$/.test(id)) return 'id';
  if (VT[id] || PARAMS[id]) return 'taken';
  if (n >= VEHDEF.max) return 'max';
  if (!d || typeof d !== 'object' || Object.keys(d).some((k) => !VEHDEF.keys.includes(k))) return 'field';
  if (typeof d.nazwa !== 'string' || !d.nazwa.trim() || d.nazwa.length > 32) return 'nazwa';
  if (!['A', 'B', 'C'].includes(d.profil) || !PARAMS[d.profil]) return 'profil';
  for (const [k, [a, b]] of Object.entries(VEHDEF.range)) if (typeof d[k] !== 'number' || !(d[k] >= a && d[k] <= b)) return k;
  if (typeof d.kolor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(d.kolor)) return 'kolor';
  if (!VEHDEF.bodies.includes(d.nadwozie)) return 'nadwozie';
  if (d.sprite != null && (typeof d.sprite !== 'string' || d.sprite.length > 80 || !/^[a-z0-9_][a-z0-9_\-/]*\.(png|webp)$/i.test(d.sprite) || d.sprite.includes('..')
    || d.sprite.includes('//'))) return 'sprite';
  if (d.wies != null && !(Number.isInteger(d.wies) && d.wies >= 0 && d.wies <= 3)) return 'wies';
  if (d.rodzaj != null && !['m', 'f', 'n'].includes(d.rodzaj)) return 'rodzaj';
  return null; }
function defineVehType(id, d) {   // → its VT row (frozen), or null — refused, the reason in VEHDEF.bad
  const why = vehDefWhy(id, d); if (why) { VEHDEF.bad.push(id + ': ' + why); return null; }
  const b = PARAMS[d.profil], fx = (v) => Math.round(v * 1000) / 1000;
  PARAMS[id] = { ...b, a: b.a * d.przysp, k: b.k * d.przysp / d.vmax, kt: (b.kt || 0) * d.przysp / d.vmax };   // (its steer object stays the profile's)
  const canon = [id, d.nazwa, d.profil, fx(d.L), fx(d.W), fx(d.masa), fx(d.przysp), fx(d.vmax), d.kolor.toLowerCase(), d.nadwozie, d.sprite || '', d.rodzaj || 'm'].join('|');
  let dg = 0; for (let i = 0; i < canon.length; i++) dg = h32(dg, canon.charCodeAt(i));
  const row = Object.freeze({ name: d.nazwa, p: id, L: fx(d.L), W: fx(d.W), col: 'pl_' + id, m: fx(d.masa), drive: d.profil === 'A' ? 'rwd' : 'fwd',
    plansza: Object.freeze({ body: d.nadwozie, kolor: d.kolor.toLowerCase(), sprite: d.sprite || null, rodzaj: d.rodzaj || 'm', digest: dg >>> 0 }) });
  VT[id] = row; VEHDEFS[id] = row; return row; }
const VEHDATA = VEHDEF.on && MAPCAP.vehTypes ? CITY.vehTypes : null;   // (asked of the registry, D2167: not of the data)
if (VEHDATA && typeof VEHDATA === 'object') for (const id of Object.keys(VEHDATA)) defineVehType(id, VEHDATA[id]);
VEHDEF.n0 = typeof RURAL !== 'undefined' && RURAL ? RURAL.models.length : 0;   // (the countryside's list of the game's types: its length before the board's slots)
if (VEHDEF.on && MAPCAP.rural && typeof RURAL !== 'undefined' && RURAL) for (const id of Object.keys(VEHDEFS)) for (let k = 0; k < (VEHDATA[id].wies || 0); k++) RURAL.models.push(id);   // (the
// countryside's list, wies.js: made at its load from the board's rural.models — its slots after them)
// v283fixB (D3101, OWN; mech_oko zatoka night 5 of ≥ 6 — VEHDEF=0 green): the board's slots in the countryside's list changed the one draw of
// the world's W.R that picks a country car (traffic_spawn.js: × a longer list — another car for the same number, a bus, whose passengers are a
// draw more, where there was none — every draw after it the world's other). Now the world's draw picks among the game's types as without the
// board's (vehDefN0: the list's length before its slots), and a hash of the car's number (its own stream, RND.VEHDEF — never W.R) puts one of
// the board's types in its place, each slot's share of the whole list as before; never a bus (its passengers' draw stays). The world's draws as
// with VEHDEF off; only the car the hash swaps is the board's.
Object.assign(RND, { VEHDEF: 2984 });   // (rnd.js: each purpose its own stream — here only hashed, never drawn)
const vehDefN0 = (Ms) => (typeof RURAL !== 'undefined' && RURAL && Ms === RURAL.models && VEHDEF.n0 > 0 ? VEHDEF.n0 : Ms.length);
function vehDefWies(W, Ms, m, uid) {   // traffic_spawn.js: the country car the world's draw picked → it, or a board's type of the list's slots past vehDefN0
  const n0 = vehDefN0(Ms); if (n0 >= Ms.length || (VT[m] && VT[m].bus)) return m;
  const j = Math.floor(u01(h32(RND.VEHDEF, W.seed | 0, uid | 0)) * Ms.length); return j >= n0 ? Ms[j] : m; }
