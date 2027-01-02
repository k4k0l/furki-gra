// @furki rank=575 core
// @furki export=POG,POGODA,POGIDS,POGMAT,NIECKA,WARSTWA,WETTRAF,pogWindow,pogNow,pogForced,pogCoverAt,pogCell,pogSnowAt,pogClear,pogAt,pogGrip,pogDecel
// @furki export=pogNiecki,pogLevel,pogDirtStep,stepPogoda,pogFrame,pogApply,pogSet,SNIEGKOLA,pogWheelSnow,pogWheelPull,SNIEG
// @furki export=SNIEGNAR,PLUGPAS,pogSnowCurve,pogNoise,pogPatch,pogSnowBase,pogSnowSettle,pogSnRecCover,SNIEG5
// @furki switch=POGODA url=pogoda default=on z=Z378 d=D700 v=v263 — POGODA=0: the weather as v261 — the clock's rain only (no downpour, snow nor fog), no
// @furki switch=POGODA — flooded underpass, no dirt nor snow on the cars, no plough, the rain never ends a festival
// @furki phase=stepPogoda | F2 przed ruchem aut | oba | M10 (zpog, D700): pogoda — hamowanie ruchu na mokrym (TRAFFIC.decel, IDM.b), niecki, pług, brud na autach
// @furki switch=SNIEG url=snieg default=on z=Z455 d=D2190 v=v277c — SNIEG=0: no snow (v277c–v281) — the clock's snow windows rain, no snow chosen
// @furki switch=SNIEG — in the settings, the tape nor by the uncle, none on the ground nor the cars, no plough nor its job, no snow scenes (v281r D2731: on again)
// @furki switch=SNIEGNAR url=sniegnar default=on z=Z495 d=D2730 v=v281r — SNIEGNAR=0: the snow as v276 — full cover 13 s after it starts, the
// @furki switch=SNIEGNAR — chosen snow white at once, even everywhere (no patches), a snowfall only as long as its rain window
// @furki switch=SNIEG5 url=snieg5 default=on z=Z495 d=D3004 v=v285f — SNIEG5=0: the clock's snow as v281r — 3 in 10 rain windows (snow lies ~31 % of the time)
// @furki switch=PLUGPAS url=plugpas default=on z=Z495 d=D3052 v=v282 — PLUGPAS=0: the ploughed lane fills in evenly over POG.regrow (800 steps, v281r):
// @furki switch=PLUGPAS — on: black behind the plough, then the falling snow covers it faster (an ease-in over PLUGPAS.fill steps)
// @furki switch=SNIEGKOLA url=sniegkola default=on z=Z479 d=D1651 v=v273d — SNIEGKOLA=0: the snow under a car read at its middle alone (v272):
// @furki switch=SNIEGKOLA — a car half on a ploughed strip all on snow or none, no pull towards the snowy side
// @furki switch=WETTRAF url=wettraf default=on z=Z284 d=D702 v=v263 — WETTRAF=0: the town's traffic brakes on a wet or snowy road as on a dry one (v261)
// furki — M10 „Pogoda i woda” (docs/plan-mechaniki.md §3 M10; Z378 „zalane przejścia podziemne po ulewie, śnieg i pług jako misja służb, odblaski
// na szybach”, Z284 „NPC hamują dłużej na mokrym”, Z287 „brud auta i myjnia; zalane przejście pod wiaduktem”, list 5.12 f „cienie chmur”; zpog,
// D700–D709, OWN). The weather as DATA, built on what was there — the clock's rain (grip.js rainSlot: its windows, their strength, the wet
// ground), the player's choice (Z266, view_weather.js WEATHERSET) and the world's (Z281, tape.js weather.set: W.weather), the materials of
// framework B (mats.js MATS: a row's grip, its fx), the car wash (fields.js washStep), the town's services (services_town.js) — never rewriting them:
//   POGODA[id]  — a weather state: sucho, deszcz, ulewa, snieg, mgla. opad — what falls (krople, platki, none), sila — its strength when chosen,
//                 mat — the material it lays over the ground (mokry, snieg), kaluze — the puddles' share, niecki — how fast the low points fill
//                 (per step at full strength), widok — how far you see (1 all), dzwiek — the rain's noise, niebo — the clouds' share, how dark,
//                 the fog; odblaski — glints on wet glass; hamuje — the town's traffic's brake on top of the material's; brud — how fast a car
//                 gets dirty; myje — the downpour rinsing it; konczy — the town's events it ends; plug — the plough goes out; dowod, plansze.
//   NIECKA[id]  — a low point of a board (its data): a street under a flyover — pod (the flyover's name), ulica (the street's name) or os (its
//                 axis), dno (how deep, b), nazwa. Only these flood: in a downpour they fill (POGODA.ulewa.niecki), after it they drain; past
//                 POG.zamknij of the way up the street's stretch closes (closures.js — the traffic goes round), under POG.otworz it opens.
//   WARSTWA[id] — a layer on a car: brud (dirt — from a wet road, mud, slush; the wash takes it to nothing, a downpour rinses it), snieg (on a
//                 car standing in the snow — it falls off as it drives), krew (v226's V.blood — the wash's pink foam; listed, not changed).
// The clock (pogWindow): each rain window of grip.js is, by a draw of its own stream (RND.POGODA — the rain's windows and strengths as before),
// snow (3 in 10), else a downpour when strong (≥ 0.85), else rain; a dry window that starts between 4:00 and 8:00 has fog in half of them.
// Snow lies POG.lezy steps after it stops and melts over POG.taje; the plough (pogoda_sluzby.js) clears 1 b cells (W.pog.clr: the step it
// cleared each), which snow covers again while it still snows. v277c (Michał 30.12 07:59: „Rezygnujemy ze śnieżycy - bo bardzo słabo wygląda”,
// D2190): SNIEG off (the default) — no snow anywhere: a window the draw makes snow is a downpour or rain by its strength (the same draws,
// the snow-or-not draw too, so only its kind changes), the snow chosen (settings, tape, a scene, a host) is rain, no snow lies, no plough;
// ?snieg=1 — v276. All of it a pure function of the seed, the clock and the world (h32, never
// W.R nor Math.random): a network guest computes the clock's the same, and the host tells him the rest (NETF pg, pgs, pgb; his car's ground in its own state).
// v281r (Z495, Michał 31.12 01:49: „Śnieżyca może wrócić, ale niech nie zamienia wszystkich bloków na białe… Niech ta biel się akumuluje jak
// proszek”; D2730–D2735, OWN): SNIEG on again, and the snow builds up slowly (SNIEGNAR). One curve, here (pogSnowCurve): the cover grows evenly
// over SNIEGNAR.in steps (4 min) to the snowfall's top, lies POG.lezy after it stops, melts over SNIEGNAR.taje — the grip, the plough, the
// traffic's brake, the dirt, the chronicle and the picture (view_pogoda.js) all read it. At a point the snow is the cover against the point's
// own threshold (pogPatch: a value noise of the board's place — big blots with a fine grain), so it settles in patches: the hollows first,
// then the patches join; under a wheel on a bare patch no snow. A snowfall of the clock is a snow window's draw as before (3 in 10 of the rain
// windows), but it snows its own length (SNIEGNAR.fall, drawn), never into the clock's next window — so it starts light, builds up, stops and
// melts, now and then. Snow chosen (the settings, the tape, the uncle, a scene) builds up the same from the step it was chosen (W.pogSn —
// the host's, the guest gets it in the pg frame) and melts after it is unchosen.
// v285f (Michał 31.12 12:31 „zejdźmy do 5%”; D3004): the clock's snow rarer — POG.snow 0.3 → 0.045 of the rain windows (the same draw u(0): the
// snow windows now are those of v281r whose draw is under 0.045 — the rest rain or pour by their strength as SNIEG off makes them), so snow lies
// (≥ 0.05) about 5 % of the time (300 seeds × 160 000 steps: 5.1 %; v281r 31 %); chosen snow, the scenes and the plough as before
const SNIEG5 = { on: CITYSW('snieg5', typeof FURKI_SNIEG5 !== 'undefined' ? FURKI_SNIEG5 : true), share: 0.045 };   // v285f (D3004): the clock's snow windows' share
const POG = { on: CITYSW('pogoda', typeof FURKI_POGODA !== 'undefined' ? FURKI_POGODA : true), force: null, ver: 0, snow: SNIEG5.on ? SNIEG5.share : 0.3, ulewa: 0.85, fogP: 0.5,
  fogH: [4, 8], ramp: 500, snowIn: 300, lezy: 1500, taje: 1200, regrow: 800, blade: 0.45, mu: 0.25, every: 8, zamknij: 0.35, otworz: 0.1, brod: 0.05, odplyw: 0.0005,
  rim: 3, keep: 4000, d0: null };   // (rim: the low point's water out from under the deck either side, b — the road dips to it)   // (d0: the traffic's brake and IDM's comfort as built — pogDecel)
const SNIEG = { on: CITYSW('snieg', typeof FURKI_SNIEG !== 'undefined' ? FURKI_SNIEG : true) };   // (D2190: off — no snow; v281r D2731: on again)
// v282 (D3052, game feel — v281r_snieg, OWN): while it snows a ploughed cell's snow comes back as (age / fill)², not age / regrow — a dark lane
// behind the plough (under 0.08 for its first 100 steps, darker than before), white again after ~295 steps (was ~535). The plough's count of
// cells it cleared anew (pogClear: past regrow / 2) and the job's 60 cells as before. Off: as v281r
const PLUGPAS = { on: CITYSW('plugpas', typeof FURKI_PLUGPAS !== 'undefined' ? FURKI_PLUGPAS : true), fill: 360 };
const SNIEGNAR = { on: CITYSW('sniegnar', typeof FURKI_SNIEGNAR !== 'undefined' ? FURKI_SNIEGNAR : true), in: 5600, fall: [3600, 7200], taje: 2400,
  k: 1.2, big: 4.5, fine: 0.9, mix: 0.3 };   // (in: the build-up, steps; fall: a clock's snowfall's own length; taje: its melt; k, big, fine, mix: the patches' noise — D2730)
const SNIEGKOLA = { on: CITYSW('sniegkola', typeof FURKI_SNIEGKOLA !== 'undefined' ? FURKI_SNIEGKOLA : true) };
const WETTRAF = { on: CITYSW('wettraf', typeof FURKI_WETTRAF !== 'undefined' ? FURKI_WETTRAF : true) };
Object.assign(RND, { POGODA: 92, POGV: 93 });   // (rnd.js: each purpose its own stream; POGV — the snow's patches and the view's dice, view_pogoda.js)
const ALLB = Object.keys(MAPREG);   // (every board of the registry — map_registry.js)
const POGODA = {
  sucho: { n: 'sucho', opad: null, sila: 0, mat: null, kaluze: 0, niecki: 0, widok: 1, dzwiek: null, niebo: { chmury: 0.22, ciemno: 0, mgla: 0 }, odblaski: false,
    hamuje: 1, brud: 0, myje: 0, konczy: [], plug: false, dowod: 'słońce, przesuwające się cienie chmur, sucha jezdnia', plansze: ALLB },
  deszcz: { n: 'deszcz', opad: 'krople', sila: 0.85, mat: 'mokry', kaluze: 1, niecki: 0, widok: 0.9, dzwiek: { szum: 0.3, ton: 1400 },
    niebo: { chmury: 0.55, ciemno: 0.12, mgla: 0 }, odblaski: true, hamuje: 1, brud: 1, myje: 0, konczy: [], plug: false,
    dowod: 'smugi deszczu, mokra jezdnia z kałużami, auta hamują dłużej, brudzą się od mokrej drogi, odblaski na szybach', plansze: ALLB },
  ulewa: { n: 'ulewa', opad: 'krople', sila: 1, mat: 'mokry', kaluze: 1.5, niecki: 0.0015, widok: 0.7, dzwiek: { szum: 0.65, ton: 800 },
    niebo: { chmury: 0.85, ciemno: 0.3, mgla: 0.15 }, odblaski: true, hamuje: 0.92, brud: 0.6, myje: 0.004, konczy: ['kiermasz', 'festyn', 'orkiestra', 'bieg'], plug: false,
    dowod: 'gęste smugi, ciemno, przejazdy pod estakadą zalewa woda i ruch je objeżdża, imprezy się rozbiegają, ulewa spłukuje brud', plansze: ALLB },
  snieg: { n: 'śnieg', opad: 'platki', sila: 0.8, mat: 'snieg', kaluze: 0, niecki: 0, widok: 0.8, dzwiek: { szum: 0.06, ton: 500 },
    niebo: { chmury: 0.7, ciemno: 0.1, mgla: 0.1 }, odblaski: false, hamuje: 1, brud: 0.8, myje: 0, konczy: [], plug: true,
    dowod: 'płatki śniegu, biała jezdnia i dachy, auta ślizgają się i hamują długo, pług odśnieża pasy (ciemne pasy za nim), śnieg na stojących autach', plansze: ALLB },
  mgla: { n: 'mgła', opad: null, sila: 0.8, mat: null, kaluze: 0, niecki: 0, widok: 0.45, dzwiek: null, niebo: { chmury: 0, ciemno: 0.05, mgla: 0.8 }, odblaski: false,
    hamuje: 1, brud: 0, myje: 0, konczy: [], plug: false, dowod: 'mgła: widać blisko, dalej szaro, światła aut i latarnie w mleku', plansze: ALLB } };
const POGIDS = ['sucho', 'deszcz', 'ulewa', 'snieg', 'mgla'];   // (the order sent over the network: only appended to)
// the materials the weather lays (framework B rows — mats.js matDef; their grip as grip.js surfGrip reads it, OWN, D701): snieg — packed snow on a
// road (μ ≈ 0.2–0.3 against 0.8 dry: the brake bites under half, the tail goes easily, the wheels spin from a crawl); woda — a flooded underpass
// (water to the sills drags hard, the brake half)
matDef('snieg', { grip: { slide: 0.45, drag: 0.012, brake: 0.42, spin: 0.4 }, fx: { roll: { kind: 'puff', pal: 'snow', col: ['#f4f8fc', '#e6eef8', '#ffffff'], n: 2,
  sp: 0.25, jit: 0.02, v: 0.12, life: 26, r0: 0.1, grow: 0.018, a: 0.55, spin: 0.04 } } });
matDef('woda', { grip: { slide: 0.38, drag: 0.09, brake: 0.55, spin: 0.3 }, fx: { roll: { kind: 'needles', pal: 'flood', col: ['#9fc0d8', '#6f98b8', '#d8ecf8', '#4a78a0'],
  first: 30, most: 10, nv: 60, life: 24 } } });
const POGMAT = [null, 'snieg', 'woda'];   // (a car's code V.pg = [index, depth in eighths] — the frame carries it to his prediction)
const NIECKA = {
  pod_estakada_bursztynowa: { plansza: 'zatoka', pod: 'estakada portowa', ulica: 'ulica Bursztynowa', dno: 2.5, nazwa: 'przejazd pod estakadą portową (Bursztynowa)' },
  pod_estakada_plazowa: { plansza: 'zatoka', pod: 'estakada portowa', ulica: 'ulica Plażowa', dno: 2, nazwa: 'przejazd pod estakadą portową (Plażowa)' },
  pod_estakada_poludnie: { plansza: 'miasto', pod: 'estakada portowa', os: 24.5, dno: 2.5, nazwa: 'przejazd pod estakadą (południe)' },
  pod_estakada_polnoc: { plansza: 'miasto', pod: 'estakada portowa', os: 36.5, dno: 2, nazwa: 'przejazd pod estakadą (północ)' } };
const WARSTWA = {
  brud: { przybywa: { mokro: 0.0016, snieg: 0.004, mat: { bloto: 0.012, kaluza: 0.008, pole: 0.006, grunt: 0.004, piasek: 0.002 } }, zmywa: ['myjnia', 'ulewa'],
    rys: 'brud', dowod: 'brązowe plamy i zacieki na karoserii, gęstsze im brudniej' },
  snieg: { przybywa: { stoi: 0.0012 }, zrzuca: 0.03, taje: 0.0008, zmywa: ['myjnia', 'jazda'], rys: 'czapa', dowod: 'biała czapa na dachu i masce stojącego auta' },
  krew: { przybywa: { zdarzenie: 'potracenie' }, zmywa: ['myjnia'], rys: 'krew', pole: 'blood', dowod: 'krew na aucie po potrąceniu (K21), różowa piana w myjni' } };
const POGNOW = new WeakMap();
const pogGuest = (W) => !!(W && W.byNid instanceof Map);   // (a guest's replica: the host's weather — pogApply)
function pogWindow(seed, k) {   // window k of the clock: { id, a, b, s } (from, to, strength) or null (dry); a snow window (SNIEGNAR) also e — its snowfall's end
  const w = pogWin0(seed, k); if (w && w.id === 'snieg' && SNIEGNAR.on) w.e = pogFallEnd(seed, k, w); return w; }
function pogWin0(seed, k) {   // the window's kind and timetable (v276's draws)
  if (k < 0) return null; const s = rainSlot(seed, k), u = (i) => u01(h32(RND.POGODA, seed | 0, k, i));
  if (s) return { id: u(0) < POG.snow && SNIEG.on ? 'snieg' : s[2] >= POG.ulewa ? 'ulewa' : 'deszcz', a: s[0], b: s[1], s: s[2] };   // (D2190: u(0) drawn either way)
  const S = RAINS.slot, h = hourOf(k * S); if (h < POG.fogH[0] || h >= POG.fogH[1] || u(1) >= POG.fogP) return null;
  return { id: 'mgla', a: k * S, b: k * S + Math.round(S * (0.6 + 0.3 * u(2))), s: 0.55 + 0.45 * u(3) }; }
function pogFallEnd(seed, k, w) {   // v281r (D2732): a snowfall snows its own drawn length from its window's start — at least its window, never into the
  // clock's next window (rain, a downpour, fog or snow: that one rules from its start)
  const F = SNIEGNAR.fall, e = w.a + Math.round(F[0] + (F[1] - F[0]) * u01(h32(RND.POGODA, seed | 0, k, 4)));
  for (let j = k + 1; j <= k + Math.ceil(F[1] / RAINS.slot) + 1; j++) { const q = pogWin0(seed, j); if (q) return Math.max(w.b, Math.min(e, q.a - 1)); }
  return Math.max(w.b, e); }
const pogFallBack = () => (SNIEGNAR.on ? Math.ceil((SNIEGNAR.fall[1] + POG.lezy + SNIEGNAR.taje) / RAINS.slot) + 1 : 3);   // (how many windows back a snowfall reaches)
function pogSnowCurve(c, a, e, top, v0 = 0) {   // THE snow's curve (D2730): the cover at step c of a snowfall from a to e (top: its fullest; v0: what
  // already lay at a) — grows evenly over SNIEGNAR.in steps (SNIEGNAR off: POG.snowIn, v276), lies POG.lezy after it stops, melts over SNIEGNAR.taje (POG.taje)
  if (c < a) return 0; const n = SNIEGNAR.on, v = Math.min(Math.max(v0, top), v0 + top * (Math.min(c, e) - a) / (n ? SNIEGNAR.in : POG.snowIn));
  return c <= e + POG.lezy ? v : Math.max(0, v * (1 - (c - e - POG.lezy) / (n ? SNIEGNAR.taje : POG.taje))); }
const POGFALL = new Map();   // (a cache of the pure pogSnowFall: seed, window, the switches → its snowfall)
function pogSnowFall(seed, k) {   // window k's snowfall { a, e, top, v0 } or null — v0: the clock's earlier snowfalls' cover at its start (SNIEGNAR: a snowfall
  // builds on what lies, so the cover never falls while it snows; v276: 0)
  const key = `${seed | 0}|${k}|${+SNIEG.on}|${+SNIEGNAR.on}|${RAINS.slot}`; if (POGFALL.has(key)) return POGFALL.get(key);
  const w = pogWindow(seed, k); let f = null;
  if (w && w.id === 'snieg') { f = { a: w.a, e: w.e || w.b, top: 0.6 + 0.4 * w.s, v0: 0 };
    if (SNIEGNAR.on) for (let j = k - 1; j >= k - pogFallBack(); j--) { const q = pogSnowFall(seed, j); if (q) f.v0 = Math.max(f.v0, pogSnowCurve(f.a, q.a, q.e, q.top, q.v0)); } }
  if (POGFALL.size > 4000) POGFALL.clear(); POGFALL.set(key, f); return f; }
function pogNoise(x, y) {   // a value noise of the board's place in [0, 1): soft blots and a finer grain (h32 of the lattice — no state; v281h's picture)
  const v = (X, Y, sd) => { const i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), r = (a, b) => u01(h32(RND.POGV, sd, a, b));
    const a = r(i, j), b = r(i + 1, j), c = r(i, j + 1), d = r(i + 1, j + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
  const N = SNIEGNAR; return (1 - N.mix) * v(x / N.big, y / N.big, 777) + N.mix * v(x / N.fine, y / N.fine, 778); }
const pogPatch = (x, y, s, n) => (!(s > 0) ? 0 : s >= 1 || !SNIEGNAR.on ? s : Math.max(0, Math.min(1, s * (1 + SNIEGNAR.k) - SNIEGNAR.k * (n == null ? pogNoise(x, y) : n))));   // (the snow
// at a point: the cover against its own threshold — a sixth dusts the noise's hollows, half most of the ground, the full cover all of it)
function pogSnRecCover(W, c = W ? W.cycle | 0 : 0) {   // the chosen snow's cover (W.pogSn: { c0 from, c1 to or null while chosen })
  const R = W && W.pogSn; return R && SNIEGNAR.on ? pogSnowCurve(c, R.c0, R.c1 == null ? Infinity : R.c1, 1) : 0; }
function pogSnRec(W, snowing) {   // stepPogoda, the host: the chosen snow's start and end (a snow chosen again while it melts goes on from what lies)
  const c = W.cycle | 0, R = W.pogSn;
  if (snowing) { if (!R) W.pogSn = { c0: c, c1: null }; else if (R.c1 != null) W.pogSn = { c0: c - Math.round(pogSnRecCover(W, c) * SNIEGNAR.in), c1: null }; }
  else if (R) { if (R.c1 == null) W.pogSn = { c0: R.c0, c1: c }; else if (c > R.c1 + POG.lezy + SNIEGNAR.taje) W.pogSn = null; } }
function pogSnowSettle(W, f = 1) {   // the chosen snow as if it had snowed f of the build-up already (a scene, a test: f 1 — all settled, 0 — from now)
  W.pogSn = { c0: (W.cycle | 0) - Math.round(f * SNIEGNAR.in), c1: null }; }
function pogForced(W) {   // the chosen weather's row id, or null (the clock's): the world's (W.weather — the tape, a card), else this page's (POG.force,
  // RAINS.force — the settings, a scene, a test); a guest — the host's (pogApply); snow with SNIEG off — rain (D2190)
  const f = pogForced0(W); return f === 'snieg' && !SNIEG.on ? 'deszcz' : f; }
function pogForced0(W) {
  if (!POG.on) return null; if (pogGuest(W)) return W.pogNet ? W.pogNet.f : null; const w = W && W.weather;
  if (w) return w.id || (w.force == null ? null : w.force > 0 ? 'deszcz' : 'sucho');
  return POG.force || (RAINS.force == null ? null : RAINS.force > 0 ? 'deszcz' : 'sucho'); }
function pogCoverAt(seed, c) {   // the clock's snow on the ground at step c (0–1): it builds while it snows, lies, then melts (pogSnowCurve)
  if (!SNIEG.on) return 0; let v = 0; const k = Math.floor(c / RAINS.slot);
  for (let j = k; j >= k - pogFallBack(); j--) { const f = pogSnowFall(seed, j); if (f && c >= f.a) v = Math.max(v, pogSnowCurve(c, f.a, f.e, f.top, f.v0)); }
  return v; }
function pogNow(W) {   // this step's weather: { id, s (how hard now, 0–1), snow (the ground's cover), f (chosen: the row id) } — once a step a world
  const c = W ? Math.max(0, W.cycle || 0) : 0, wk = (W && W.weather) || null, sn = (W && W.pogSn) || null; let o = W && POGNOW.get(W);
  if (o && o.c === c && o.v === POG.ver && o.wk === wk && o.rf === RAINS.force && o.net === (W.pogNet || null) && o.sn === sn) return o;
  o = { c, v: POG.ver, wk, rf: RAINS.force, net: (W && W.pogNet) || null, sn, id: 'sucho', s: 0, snow: 0, f: null }; if (W) POGNOW.set(W, o);
  if (!POG.on || !W) return o; const f = pogForced(W), rc = SNIEG.on ? pogSnRecCover(W, c) : 0;   // (rc: the chosen snow's, building or melting — v281r)
  if (f && POGODA[f]) { o.id = f; o.f = f; o.s = POGODA[f].sila; o.snow = SNIEGNAR.on ? rc : POGODA[f].mat === 'snieg' ? 1 : 0; return o; }
  if (!RAINS.on) { o.snow = rc; return o; } const seed = pogSeedOf(W), k = Math.floor(c / RAINS.slot); let w = pogWindow(seed, k);
  if (!(w && c >= w.a && c <= (w.e || w.b))) { w = null; if (SNIEG.on && SNIEGNAR.on) for (let j = k - 1; j >= k - pogFallBack() && !w; j--) {   // (a snowfall of an
    // earlier window still snowing)
    const q = pogWindow(seed, j); if (q && q.e && c >= q.a && c <= q.e) w = q; } }
  if (w) { const q = Math.min(1, (c - w.a) / POG.ramp, ((w.e || w.b) - c) / POG.ramp); o.id = w.id; o.s = w.s * q * q * (3 - 2 * q); }
  o.snow = Math.max(pogCoverAt(seed, c), rc); return o; }
const pogCell = (x, y) => Math.floor(x) * 4096 + Math.floor(y);   // a 1 b cell's key
function pogSnowAt(W, x, y, N = pogNow(W)) {   // the snow at (x, y): the ground's cover against the place's threshold (v281r: in patches, pogPatch),
  // where the plough passed its share regrown (pogSnowBase)
  const s = pogSnowBase(W, x, y, N); return s > 0 ? pogPatch(x, y, N.snow) * (s / N.snow) : 0; }
function pogSnowBase(W, x, y, N = pogNow(W)) {   // the cover at (x, y) before the patches: the ground's, none where the plough passed (it covers again while it snows)
  if (!(N.snow > 0) || !SNIEG.on) return 0; const P = W.pog, t = P && P.clr[pogCell(x, y)]; if (t == null) return N.snow;
  if (N.id !== 'snieg') return 0; const age = Math.max(0, W.cycle - t);
  return N.snow * Math.min(1, PLUGPAS.on ? (age / PLUGPAS.fill) ** 2 : age / POG.regrow); }   // (D3052: PLUGPAS — the lane fills in faster)
function pogClear(W, V) {   // a plough's blade: the cells across its front cleared this step (→ how many were not yet)
  const P = W.pog; if (!P) return 0; const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hw = V.t.W / 2 + POG.blade;
  let n = 0; for (let k = -2; k <= 2; k++) { const x = st.x + f[0] * V.t.L / 2 + r[0] * hw * k / 2, y = st.y + f[1] * V.t.L / 2 + r[1] * hw * k / 2, key = pogCell(x, y);
    if (P.clr[key] == null || W.cycle - P.clr[key] > POG.regrow / 2) n++; P.clr[key] = W.cycle; }
  return n; }
let POGNC = null;   // the board's low points, resolved from its data once: [{ id, row, x0, y0, x1, y1 }]
function pogNiecki() {   // NIECKA rows of this board → their boxes (the street's carriageway under the flyover's deck, a little either side)
  const id = MAPNOW ? MAPNOW.id : 'osiedle'; if (POGNC && POGNC.id === id) return POGNC.list; const list = [];
  for (const [k, row] of Object.entries(NIECKA)) { if (row.plansza !== id || typeof FLY === 'undefined' || !FLY) continue;
    const S = FLY.find((q) => q.name === row.pod); if (!S) continue;
    const R = (typeof CITYRUNS !== 'undefined' ? CITYRUNS : []).find((q) => q.hz !== S.hz && !q.o.fly && (row.ulica ? q.o.name === row.ulica : Math.abs(q.c - row.os) < 0.01)
      && q.c > S.t0 && q.c < S.t1 && S.c > q.a && S.c < q.b); if (!R) continue;
    const u0 = S.c - S.w / 2 - POG.rim, u1 = S.c + S.w / 2 + POG.rim, v0 = R.c - R.w / 2, v1 = R.c + R.w / 2;
    list.push(S.hz ? { id: k, row, x0: v0, x1: v1, y0: u0, y1: u1 } : { id: k, row, x0: u0, x1: u1, y0: v0, y1: v1 }); }
  POGNC = { id, list }; return list; }
const pogLevel = (W, id) => (W && W.pog && W.pog.lv[id]) || 0;   // a low point's water (0–1 of its depth)
const pogIn = (Q, x, y, m = 0) => x > Q.x0 - m && x < Q.x1 + m && y > Q.y0 - m && y < Q.y1 + m;
function pogAt(W, x, y, N = pogNow(W)) {   // the weather's material at (x, y): { k, d } — a flooded low point's water, the snow, or null
  if (!POG.on || !W) return null;
  for (const Q of pogNiecki()) { const l = pogLevel(W, Q.id); if (l > 0.05 && pogIn(Q, x, y)) return { k: 'woda', d: Math.min(1, l * 1.25) }; }
  const s = pogSnowAt(W, x, y, N); return s > 0.05 ? { k: 'snieg', d: Math.round(s * 8) / 8 } : null; }
function pogGrip(W, V) {   // grip.js wetStep: the material over the wet road a driven car meets — { M, d } or null; W none: a guest's prediction (the host's
  // code from the frame — town.mjs own[21], predict.mjs car.pg)
  if (!POG.on) return null;
  if (!W) { const ol = typeof olejKola === 'function' && !tunIn(V) ? olejKola(null, V) : null; if (ol) return { M: GRIP[ol.k] || GRIP.olej, d: ol.d };   // (v275s D2021: the oil — his own
    // wheels on the frame's stains, mg_olej.js; the host's stale oil code then none)
    const q = V.pg | 0, k = POGMAT[q >> 4], b = V.pgw | 0; if (k === 'olej' && OLEJ.net) return null;
    if (b && SNIEGKOLA.on) return pogWheelsOf([0, 1, 2, 3].map((i) => (Math.floor(b / 9 ** i) % 9) / 8));   // (D1651: the four wheels' snow, town.mjs own[28])
    return k ? { M: GRIP[k], d: (q & 15) / 8 } : null; }
  let o = V.air || tunIn(V) ? null : (typeof olejKola === 'function' && olejKola(W, V)) || pogAt(W, V.st.x, V.st.y);   // (v275s D2021: the uncle's oil first)
  const S = SNIEGKOLA.on && !V.air && !tunIn(V) && (!o || o.k === 'snieg') ? pogWheelSnow(W, V) : null;
  const pw = S && S.wd.some((e) => e !== S.wd[0]) ? S.wd.reduce((a, e, i) => a + Math.round(e * 8) * 9 ** i, 0) : 0;   // (snow under some wheels: theirs to the guest)
  if (SNIEGKOLA.on && (!o || o.k === 'snieg')) o = S && !pw ? { k: 'snieg', d: S.d } : pw ? o : null;   // (even under all four: one depth, as v272's frame)
  const code = o ? POGMAT.indexOf(o.k) * 16 + Math.round(o.d * 8) : 0;   // (row · 16 + depth in eighths)
  if ((V.pg || 0) !== code) V.pg = code; if ((V.pgw || 0) !== pw) V.pgw = pw; return pw ? S : o ? { M: GRIP[o.k], d: o.d } : null; }
// Z479 continued (D1651, v273d, OWN — to his veto): the snow under each wheel (wheels.js wheelsAt), not under the car's middle — a ploughed
// cell (W.pog.clr) or a roof (a flyover's deck over a car below it: no snow falls there) under some wheels, snow under the others. The car's
// grip and drag: their mean (grip.js wetStep — on even snow as before to the last digit); the difference across it pulls (pogWheelPull). The
// frame carries the four depths when they differ (V.pgw = Σ eighths · 9^i, town.mjs own[28]; on even snow V.pg's one depth, as v272): the guest
// predicts the same numbers as the host.
function pogWheelSnow(W, V) {   // → { M, d (the mean), wd (each wheel's depth, eighths) } or null (no wheel on snow)
  const N = pogNow(W); if (!(N.snow > 0) || !SNIEG.on) return null; const roof = (x, y) => !V.lay && inViaSquare(x, y);   // (under a deck — not on it: lay 1)
  const wd = wheelsAt(V.st, V.t).map(([x, y]) => { if (roof(x, y)) return 0; const s = pogSnowAt(W, x, y, N); return s > 0.05 ? Math.round(s * 8) / 8 : 0; });
  return wd.some((e) => e > 0) ? pogWheelsOf(wd) : null; }
const pogWheelsOf = (wd) => ({ M: GRIP.snieg, d: wd.reduce((a, e) => a + e, 0) / 4, wd });
function pogWheelPull(V, c, s0, o) {   // grip.js wetStep, after the mean's grip: the snow's drag across the car turns it (KOLA's torque, wheels.js), and
  // under a person's brake or gas the snowy side holds less (POG.mu: packed snow's μ against dry asphalt's 1; nawierzchnia.js's split: towards it)
  const st = V.st, wd = o.wd; if (!wd || st.v < 1e-4 || wd.every((e) => e === wd[0])) return; const N = wheelLoads(st, s0) || [1, 1, 1, 1];
  const back = Math.cos((st.heading - st.phi) * D2R) < 0 ? -1 : 1, hw = V.t.W * KOLA.s, I = V.t.L * V.t.L + V.t.W * V.t.W, dr = wd.map((e) => o.M.drag * e);
  let mean = 0, tq = 0; for (const d of dr) mean += d / 4; for (let i = 0; i < 4; i++) tq += WHEELS[i][1] * (dr[i] - mean) * N[i];
  if (KOLA.on && tq) st.heading += KOLA.gain * 3 * hw * tq * st.v * back / I / D2R;
  if (typeof NAWIERZ === 'undefined' || !NAWIERZ.on || (c.wheel == null && c.gear == null)) return;   // (the split: a person's car, as nawStep)
  const ahead = Math.abs(wrap(s0.heading - s0.phi)) < 90, brk = (c.brake || c.bp > 0 || (ahead ? c.back : c.throttle)) && Math.abs(wrap(st.phi - s0.phi)) < 90;
  const mu = wd.map((e) => 1 + (POG.mu - 1) * e), dmu = (mu[1] + mu[3] - mu[0] - mu[2]) / 2;   // (right minus left)
  const dem = brk && st.v < s0.v ? s0.v - st.v : c.throttle && st.v > s0.v ? (st.v - s0.v) * NAWIERZ.gas : 0;
  if (Math.abs(dmu) > 0.02 && dem > 0) st.heading -= NAWIERZ.split * dmu * dem * back; }
function pogDecel(W, N = pogNow(W)) {   // Z284 (D702): the town's traffic brakes as the ground lets it — its brake's share now (1: dry)
  if (!POG.on || !WETTRAF.on || !MAPCAP.townTraffic) return 1; const w = wetOf(W); let f = 1 - (1 - GRIP.mokry.brake) * w;   // (the town's traffic, as IDM:
  // the old estate's waits with it — D29, D702)
  if (N.id === 'ulewa') f *= 1 - (1 - POGODA.ulewa.hamuje) * N.s; if (N.snow > 0) f += (GRIP.snieg.brake - f) * N.snow;
  return Math.round(f * 1000) / 1000; }
function pogTraffic(W, N) {   // the traffic's brake, IDM's comfortable braking and the slowing for a curve, this step (traffic.js TRAFFIC.decel, idm.js
  // IDM.b, curves.js CURVEC.brake — every place that plans a stop or a curve's speed reads these, so the cars brake earlier as they brake softer)
  if (typeof TRAFFIC === 'undefined' || typeof IDM === 'undefined') return; const cv = typeof CURVEC === 'object' ? CURVEC : null;
  if (!POG.d0) POG.d0 = [TRAFFIC.decel, IDM.b, cv ? cv.brake : 0]; const f = pogDecel(W, N); TRAFFIC.decel = POG.d0[0] * f; IDM.b = POG.d0[1] * f;
  if (cv) cv.brake = POG.d0[2] * f; }
function pogFlood(W, N) {   // the low points: fill in a downpour, drain after; closed past zamknij, open under otworz; the cars nobody drives wade
  const L = pogNiecki(); if (!L.length) return; const P = W.pog, R = POGODA.ulewa;
  for (const Q of L) { const was = P.lv[Q.id] || 0, l = Math.max(0, Math.min(1, was + (N.id === 'ulewa' ? R.niecki * N.s : -POG.odplyw)));
    if (l !== was) { if (l > 0) P.lv[Q.id] = Math.round(l * 1e4) / 1e4; else delete P.lv[Q.id]; }
    const by = 'pog:' + Q.id, Z = typeof closeOf === 'function' ? closeOf(W, by) : null, open = Z && W.cycle < Z.t1;
    if (l >= POG.zamknij && !open && MAPCAP.city && typeof closeStretches === 'function') { const S = pogStretch(Q);
      if (S) { closeAdd(W, by, S.edges, [Q.x0, Q.y0, Q.x1, Q.y1], 'zalany przejazd', W.cycle, W.cycle + 1e9); event(W, 'door', `ulewa: ${Q.row.nazwa} zalany — objazd`); } }
    else if (open && l < POG.otworz) { Z.t1 = W.cycle; event(W, 'door', `woda opadła: ${Q.row.nazwa} znowu przejezdny`); }
    if (l > 0.2) for (const V of W.veh) if (V.st.v > POG.brod && !V.t.boat && pogIn(Q, V.st.x, V.st.y, V.t.L / 2) && !W.players.some((U) => U.car === V && !U.foot))
      V.st.v = POG.brod; } }
function pogStretch(Q) {   // the street stretch the low point lies on (closures.js closeStretches from its kerb), kept only if closing it strands no junction
  const hz = Q.x1 - Q.x0 > Q.y1 - Q.y0, x = hz ? (Q.x0 + Q.x1) / 2 : Q.x1 + 0.6, y = hz ? Q.y1 + 0.6 : (Q.y0 + Q.y1) / 2;
  const S = closeStretches(x, y).find((q) => q.hz === hz && (hz ? Math.abs(q.c - (Q.y0 + Q.y1) / 2) < 0.5 : Math.abs(q.c - (Q.x0 + Q.x1) / 2) < 0.5));
  return S && closeKeeps(S.edges) ? S : null; }
function pogDirtStep(W, N, w) {   // WARSTWA every POG.every steps: dirt from the ground (the wet road, the snow, a board's mud), rinsed by a downpour,
  // gone in the wash (fields.js washStep: V.foamT); snow on a standing car while it snows, falling off as it drives
  const B = WARSTWA.brud.przybywa, Sn = WARSTWA.snieg, k = POG.every, soil = MAPCAP.fields || MAPCAP.dirt, snowing = N.id === 'snieg' ? N.s : 0, rinse = N.id === 'ulewa' ? N.s : 0;
  const wet = w * POGODA.deszcz.brud;
  for (const V of W.veh) { if (V.t.boat || V.sinkT != null) continue; const v = Math.abs(V.st.v) * k;
    if (V.foamT > 0) { if (V.dirt) V.dirt = 0; if (V.sn) V.sn = 0; continue; }   // (the wash)
    let d = V.dirt || 0, s = V.sn || 0; const roof = tunRoof(V), sn = roof ? 0 : snowing;   // (v273a D1621: under a rail tunnel's cover no rain, no snow)
    if (v > 0.02) { const g = soil && !tunIn(V) ? matGround(V.st.x, V.st.y, w) : null, cov = N.snow > 0 && !tunIn(V) ? pogSnowAt(W, V.st.x, V.st.y, N) : 0;   // (D1519: in a rail
      // tunnel neither the field's mud nor the snow over its cover)
      d += v * ((roof ? 0 : wet) * B.mokro + cov * B.snieg * POGODA.snieg.brud + ((g && B.mat[g.k]) || 0)); }
    if (rinse && !roof && d > 0) d -= POGODA.ulewa.myje * rinse * (k / 8);
    if (sn && v < 0.02) s += Sn.przybywa.stoi * sn * k; else if (s > 0) s -= v > 0.02 ? Sn.zrzuca * v : sn ? 0 : Sn.taje * k;
    d = Math.max(0, Math.min(1, d)); s = Math.max(0, Math.min(1, s));
    if (d || V.dirt) V.dirt = Math.round(d * 1e4) / 1e4; if (s || V.sn) V.sn = Math.round(s * 1e4) / 1e4; } }
function pogFestyn(W, N) {   // Z286 (D705): a downpour ends the town's events in the open (its row's konczy) — everyone runs from it (events_town.js evEnd)
  if (N.id !== 'ulewa' || N.s < 0.7 || !W.cityEvents || W.cityEvents.guest || typeof evEnd !== 'function') return;
  for (const e of W.cityEvents.list) if (e.st === 'on' && POGODA.ulewa.konczy.includes(e.def) && W.cycle - e.t0 > 30) evEnd(W, e, 'deszcz'); }
function stepPogoda(W) {   // sim.js tick, before the cars move: the traffic's brake, the low points, the ploughs' blades, the layers on the cars, the rain's end of events
  if (SNIEG.on && SNIEGNAR.on && POG.on && !pogGuest(W) && (W.pogSn || pogForced(W) === 'snieg')) pogSnRec(W, pogForced(W) === 'snieg');   // (v281r: the chosen snow's
  // start and end — the host's; a guest's from the frame)
  const N = pogNow(W), P = W.pog || (N.id === 'sucho' && !N.snow && !wetOf(W) ? null : (W.pog = { lv: {}, clr: {}, n: 0 })); pogTraffic(W, N);
  if (W.cycle % POG.every === 0) pogDirtStep(W, N, wetOf(W)); if (!P) return;   // (the layers on a dry day too: the wash, the dust of a dirt road)
  pogFlood(W, N); if (typeof pogPlough === 'function') pogPlough(W, N);   // (the plough and its calls: pogoda_sluzby.js)
  pogFestyn(W, N);
  if (!N.snow && W.cycle % 200 === 0) { for (const k in P.clr) { P.clr = {}; break; } } }   // (the snow gone: the cleared cells forgotten)
// ---- the network (NETF, netf.js): pg (shared) — the chosen row and the low points' water: [row index or -1, levels in hundredths by NIECKA's order];
// (v281r: a third item while chosen snow builds, lies or melts — W.pogSn [from, to or -1]); pgs — the cleared cells in his view while snow lies: rows by 8 b chunk [chunk, cells as a list of 0–63]; pgb — the cars in his view with dirt or
// snow: rows [net id, dirt in eighths, snow in eighths]; his own car's ground code (pogGrip) goes with his car's state (town.mjs own[21]). The clock's weather a
// guest computes himself (the same seed and W.cycle); nothing is sent on a dry day with no water, no snow and clean cars.
function pogFrame(W) { const f = pogForced(W), L = pogNiecki().map((Q) => Math.round(pogLevel(W, Q.id) * 100)), any = L.some((q) => q > 0), R = W.pogSn;
  const o = f || any || R ? [f ? POGIDS.indexOf(f) : -1, any ? L : []] : null; if (R) o.push([R.c0, R.c1 == null ? -1 : R.c1]); return o; }
function pogApply(W, d) { const [fi, L, sn] = Array.isArray(d) ? d : [-1, []]; W.pogNet = { f: fi >= 0 ? POGIDS[fi] || null : null }; W.pog = W.pog || { lv: {}, clr: {}, n: 0 };
  const R = W.pogSn, c1 = Array.isArray(sn) && sn[1] >= 0 ? sn[1] : null;   // (the host's chosen snow — a new object only when it changed: pogNow's cache)
  if (!Array.isArray(sn)) { if (R) W.pogSn = null; } else if (!R || R.c0 !== sn[0] || R.c1 !== c1) W.pogSn = { c0: sn[0], c1 };
  W.pog.lv = {}; pogNiecki().forEach((Q, i) => { if ((L || [])[i] > 0) W.pog.lv[Q.id] = L[i] / 100; }); }
function pogSet(id) {   // the page's own choice (view_weather.js weatherApply, a scene, a test): a row id, or null — the clock's; → its RAINS.force
  if (id === 'snieg' && !SNIEG.on) id = 'deszcz';   // (D2190: no snow — rain)
  POG.force = id && POGODA[id] && id !== 'sucho' && id !== 'deszcz' ? id : null; POG.ver++;
  return id === 'ulewa' ? 1 : id === 'snieg' ? 0.85 : id === 'mgla' || id === 'sucho' ? 0 : id === 'deszcz' ? 0.85 : null; }
if (typeof NETF === 'object') {
  NETF.add({ key: 'pg', at: 'shared', on: () => POG.on, of: (W) => pogFrame(W), send: (o) => o || [-1, []], apply: (W, d) => pogApply(W, d) });
  NETF.add({ key: 'pgs', on: (W) => POG.on && !!W.pog, rows: (W, id, c) => { const out = [], P = W.pog, by = new Map(); if (!pogNow(W).snow) return out;
    for (const k in P.clr) { const key = +k, x = Math.floor(key / 4096), y = key % 4096; if (!c.near(x + 0.5, y + 0.5) || !(pogSnowBase(W, x + 0.5, y + 0.5) < 0.5)) continue;
      const ch = Math.floor(x / 8) * 512 + Math.floor(y / 8); if (!by.has(ch)) by.set(ch, []); by.get(ch).push((x % 8) * 8 + (y % 8)); }
    for (const [ch, L] of by) { L.sort((a, b) => a - b); out.push([ch, L.join(), [ch, L]]); } return out; },
    quiet: () => true, apply: (W, d) => { W.pog = W.pog || { lv: {}, clr: {}, n: 0 }; const P = W.pog;
      for (const [ch, L] of Array.isArray(d) ? d : []) { const cx = Math.floor(ch / 512) * 8, cy = (ch % 512) * 8;
        for (let i = 0; i < 64; i++) delete P.clr[(cx + (i >> 3)) * 4096 + cy + (i & 7)]; for (const q of L || []) P.clr[(cx + (q >> 3)) * 4096 + cy + (q & 7)] = W.cycle; } } });
  NETF.add({ key: 'pgb', on: () => POG.on, rows: (W, id, c) => { const out = [];
    for (const V of c.vehN || W.veh || []) { if ((V.dirt == null && V.sn == null) || !c.near(V.st.x, V.st.y)) continue;   // (zwyd: c.vehN — town.mjs)   // (a washed car: its 0 too)
    const d = Math.round((V.dirt || 0) * 8), s = Math.round((V.sn || 0) * 8);
      out.push([c.nid(V), d * 9 + s, [c.nid(V), d, s]]); } return out; },
    quiet: (k, sig) => sig === 0, apply: (W, d) => { const by = W.byNid || new Map(); for (const [n, b, s] of Array.isArray(d) ? d : []) { const V = by.get(n);
      if (V && V.st) { V.dirt = b / 8; V.sn = s / 8; } } } });
}
