// @furki rank=865 core
// @furki export=ZAW,ZAWIDS,zawPlaces,zawKey,zawMine,zawHint,zawEnd,forceZaw,stepZawPed,zawSpr,zawFrame,zawApply,ZAWZAD,SLUZBA,jobDuty,dutyCrime
// @furki switch=ZAWODY url=zawody default=on z=Z370 d=D576 v=v255 — ZAWODY=0: a service vehicle gives no job — only the pizza car and the taxi do (jobs.js, as v254)
// @furki switch=SLUZBA url=sluzba default=on z=Z370 d=D2885 v=v284 — SLUZBA=0: gracz na służbie w radiowozie dostaje gwiazdki za potrąconych w pościgu i
// @furki switch=SLUZBA — koledzy go aresztują (jak v280)
// @furki switch=ZAWZAD url=zadyszka default=on z=Z370 d=D2884 v=v284 — ZAWZAD=0: złodziej z zadania policji biegnie bez wytchnienia, póki nie ucieknie (jak v280)
// furki — M3 „Zawody” (docs/plan-mechaniki.md §3, v255): Z370 (Michał 22.12: „każde auto służb ma swoją misję” — straż pożarna (gaszenie), karetka
// (zbieranie rannych/części ciał), policja (pościg), śmieciarka, laweta, zamiatarka, ekipa drogowa, autobus), Z355 (= Z370, his complaint from play:
// „Misje mają tylko pizza i taxi, ale nie straż pożarna, karetka itd.”); D576–D581, OWN. A job is a ROW of the same table as the pizza and the taxi
// (jobs.js JOBDEFS — one order contract: taken → transit → done / failed / abandoned, paid once on the host, the bar, the ring, the arrow, the GPS
// thread), here with `zrodlo` (the town's calls it answers — services.js W.calls: fire, med, tow; the police's own: a wanted person) and `etapy`
// (its stages, each one verb: jedz — drive there, gas — the cannon on it, zabierz — the stretchers, the platform, the handcuffs, scigaj — after
// him, dowiez — to the hospital, the scrapyard, the station). How you start: get in the service vehicle (a unit of the town on its call — pull its
// driver out —, the terminal's parked tow trucks, a police car) and press K: the nearest open call of its kind within ZAW.far b is yours (a unit
// on its way to it turns back — D577); none — the town makes one out of everyone's sight 15–60 b off (a parked car catches fire, a passer-by
// collapses, a parked car breaks down, a thief is pointed out — D577). planJobs never plans these rows (no draw of the pizza's or the taxi's
// streams moves): with nobody on duty the town is v254's, trace for trace. The hearse, the police van and the TV van (Z388, M8) are rows later.
const ZAW = { on: CITYSW('zawody', typeof FURKI_ZAWODY !== 'undefined' ? FURKI_ZAWODY : true), far: 90, near: 15, gen: 60, pick: 6, hold: 12, fireR: 6, wet: 40,
  medR: 3.5, medT: 700, grab: 1.15, grabV: 0.15, spot: 9, lose: 48, towR: 1.2, keep: 8, wait: 1800, every: 25, news: 600 };   // (wait: on duty with no call, then over; news: a done job's radio line
// goes to its guest this long — zawFrame)
// v284 (D2884, OWN; the police job's thief runs straight since v281d — zigzagging he was never caught — and a driver still caught him in 1 of
// 6 seeds, mech_zawody_test (9)): he tires. After ZAWZAD.tire steps of the chase (the handcuffs' stage, zabierz) he stops to catch his breath —
// stands bent double for ZAWZAD.breath steps, every ZAWZAD.every steps from then; the first time one line to the driver. A breather is the
// moment the van gets close and slow enough for the cuffs (ZAW.grab, ZAW.grabV — unchanged). Counted per order (o.run), no random draw.
const ZAWZAD = { on: CITYSW('zadyszka', typeof FURKI_ZAWZAD !== 'undefined' ? FURKI_ZAWZAD : true), tire: 280, breath: 60, every: 200,
  say: 'złodziej łapie zadyszkę — stanął, dogoń go teraz!' };
// v284 (D2885, OWN; v283's integrator: in mech_zawody the player on duty, chasing the thief, ran people over and was arrested by his own
// colleagues): a row with `sluzba` (the police car's jobs: the thief, the car chase) — while its order is his and live, a passer-by he runs over
// or kills calls no police (police.js crime: no level, no witnesses' calls); the dispatcher takes sluzba.kara zł off the order's pay (never below
// 0) and says so. A hit or killed officer, a shot police car ends it for the rest of that order (o.dutyOff) — and counts as ever; the job over
// (done, failed, given up, out of the car): as ever.
const SLUZBA = { on: CITYSW('sluzba', typeof FURKI_SLUZBA !== 'undefined' ? FURKI_SLUZBA : true), off: new Set(['copKill', 'copHit', 'policeShot', 'policeBlown']) };
function jobDuty(W, P) {   // P's live order on a row with `sluzba`, or null
  if (!SLUZBA.on || !P || !W.jobs || typeof jobDef !== 'function') return null;
  return W.jobs.list.find((o) => o.by === P.id && (o.st === 'taken' || o.st === 'transit') && !o.dutyOff && !!jobDef(o).sluzba) || null; }
function dutyCrime(W, kind, P) {   // police.js crime: true — on duty, no police for it (the pay docked instead)
  const o = jobDuty(W, P); if (!o) return false; if (SLUZBA.off.has(kind)) { o.dutyOff = true; return false; }
  if (kind !== 'kill' && kind !== 'runover') return false; const k = Math.min(o.pay || 0, jobDef(o).sluzba.kara); o.pay = (o.pay || 0) - k;
  event(W, 'hit', `dyspozytor: ${kind === 'kill' ? 'zabity przechodzień' : 'potrącony przechodzień'} na służbie — −${k} zł z wypłaty (zostaje ${o.pay} zł)`, P.id); return true; }
function zawBreath(W, o, p) {   // zawGrab, each step of the chase: true while the thief stands catching his breath
  o.run = (o.run || 0) + 1; if (o.run < ZAWZAD.tire) return false; const k = (o.run - ZAWZAD.tire) % ZAWZAD.every;
  if (k === 0 && p.mode === 'panic') { modeEnd(W, p, 'idle'); p.timer = ZAWZAD.breath; p.walking = false; if (!o.zad) { o.zad = 1; event(W, 'door', ZAWZAD.say, o.by); } }
  return k < ZAWZAD.breath && p.mode === 'idle'; }
Object.assign(RND, { ZAW: 75 });   // (rnd.js: each purpose its own stream — the town's incident for a player on duty)
const ZAWT = (o) => ({ ...o, fail: 'zgłoszenie nieudane', quit: 'schodzisz ze służby — zgłoszenie wraca do miasta' });
const ZAWWHY = (o) => ({ czas: 'za późno', zgubiony: 'zgłoszenie nieaktualne', nikt: 'dyspozytor nie ma dziś dla ciebie zgłoszeń', 'wysiadł': 'zostawiłeś wóz',
  gracz: 'koniec służby', ...o });   // (jobs.js jobMine's reasons too; 'wrak' — the row's wreck words)
const ZAWBOARDS = Object.values(MAPREG).filter((m) => m.caps.city && m.caps.jobs).map((m) => m.id);   // the boards with the service jobs — asked of the registry (map_registry.js
// MAPCAP: a town board with shop fronts, its chemist's the hospital), not listed by id (z233_coupling_test; v255 fix)
const ZAWROWS = [   // the rows (data only: the vehicle, the call, the stages, the pay, the words; places come from the map's data — zawPlaces)
  { id: 'straz', name: 'akcja straży pożarnej', veh: 'FIRE', flag: 'fire', zrodlo: 'fire', gdzie: 'wozie strażackim', plansze: ZAWBOARDS,
    etapy: [{ jedz: 'cel' }, { gas: { wet: 40 } }], pay: [120, 1], base: 1500, perB: 30, dowod: { zgaszone: 1 },
    txt: ZAWT({ title: 'Straż', offer: 'Straż pożarna — przyjmij zgłoszenie: K', call: 'pożar auta', gen: 'zapaliło się zaparkowane auto', take: 'jedź do pożaru',
      go: 'gaś: H — działko, celuj wozem', done: 'pożar ugaszony', wreck: 'wóz strażacki zniszczony', ring: ['POŻAR', 'POŻAR'] }),
    why: ZAWWHY({ zgubiony: 'nie ma już czego gasić' }), radio: ['Straż pożarna ugasiła pożar auta — {place}. Obyło się bez ofiar, tak przynajmniej twierdzi dyżurny.',
      'Z ostatniej chwili, {place}: płonące auto ugaszone, strażacy zwijają węże.'] },
  { id: 'karetka', name: 'wyjazd karetki', veh: 'AMB', flag: 'amb', zrodlo: 'med', gdzie: 'karetce', plansze: ZAWBOARDS,
    etapy: [{ jedz: 'cel' }, { zabierz: { kogo: ['ranny', 'czesc'], nosze: 2 } }, { dowiez: 'szpital' }], pay: [40, 1], za: 25, base: 2400, perB: 40, dowod: { zebrane: 1 },
    txt: ZAWT({ title: 'Karetka', offer: 'Karetka — przyjmij wezwanie: K', call: 'wezwanie do poszkodowanego', gen: 'ktoś leży na chodniku', take: 'jedź do poszkodowanego',
      pick: 'stój, zbierają na noszach', go: 'wieź do szpitala', done: 'pacjent w szpitalu', wreck: 'karetka rozbita', ring: ['POSZKODOWANY', 'SZPITAL'] }),
    why: ZAWWHY({ pusto: 'nikogo już tam nie ma', zgubiony: 'nikogo już tam nie ma', zgineli: 'sanitariusze zginęli' }),
    radio: ['Karetka zabrała poszkodowanego — {place}. Sanitariusze zebrali wszystko, co się dało. Dosłownie wszystko.',
      '{Place}: pogotowie na sygnale do szpitala. Na jednych noszach pacjent, na drugich… lepiej nie pytać.'] },
  { id: 'laweta', name: 'kurs lawety', veh: 'TOW', flag: 'tow', zrodlo: 'tow', gdzie: 'lawecie', plansze: ZAWBOARDS,
    etapy: [{ jedz: 'cel' }, { zabierz: { kogo: 'wrak' } }, { dowiez: 'zlom' }], pay: [60, 1], base: 2400, perB: 40, dowod: { odholowane: 1 },
    txt: ZAWT({ title: 'Laweta', offer: 'Laweta — przyjmij zlecenie holowania: K', call: 'wrak do odholowania', gen: 'zepsute auto blokuje ulicę', take: 'jedź po wrak, stań przy nim',
      go: 'wieź na złomowisko', done: 'wrak oddany na złomowisku', wreck: 'laweta rozbita', ring: ['WRAK', 'ZŁOMOWISKO'] }),
    why: ZAWWHY({ zgubiony: 'wrak już zabrany', spadl: 'wrak zjechał z platformy' }),
    radio: ['Laweta zabrała wrak — {place}. Przejazd znowu wolny.', 'Holowanie zakończone, {place}: auto pojechało na złom, a kierowca lawety na kawę.'] },
  { id: 'policja', name: 'pościg za złodziejem', veh: 'POLICE', flag: 'police', zrodlo: 'sprawca', gdzie: 'radiowozie', plansze: ZAWBOARDS,
    etapy: [{ scigaj: 'sprawca' }, { zabierz: { kogo: 'sprawca' } }, { dowiez: 'komisariat' }], pay: [100, 1], base: 2400, perB: 40, dowod: { zatrzymany: 1 }, sluzba: { kara: 25 },
    txt: ZAWT({ title: 'Radiowóz', offer: 'Radiowóz — przyjmij wezwanie: K', call: 'kradzież — sprawca ucieka pieszo', gen: 'świadek wskazał złodzieja', take: 'dogoń złodzieja',
      grab: 'ucieka! dojedź powoli, stań przy nim', go: 'wieź zatrzymanego na komisariat', done: 'złodziej w areszcie', wreck: 'radiowóz rozbity',
      ring: ['ZŁODZIEJ', 'KOMISARIAT'] }),
    why: ZAWWHY({ uciekl: 'złodziej uciekł', zabity: 'złodziej nie żyje — to nie było zatrzymanie', zgubiony: 'złodziej zniknął w tłumie' }),
    radio: ['Policja zatrzymała złodzieja — {place}. Pościg skończył się bez strzałów, za to z piskiem opon.',
      '{Place}: złodziej trafił do aresztu. Radiowóz przywiózł go osobiście, na sygnale.'] }];
const ZAWIDS = ZAWROWS.map((d) => d.id);
for (const d of ZAWROWS) { d.gate = () => ZAW.on && MAPCAP.city && MAPCAP.jobs && d.plansze.includes(MAPNOW.id); JOBDEFS.push(d); }
JOBDEFS[0].etapy = [{ jedz: 'odbior' }, { zabierz: { kogo: 'karton' } }, { dowiez: 'klient' }];   // the pizza and the taxi as rows of the same table — data
JOBDEFS[1].etapy = [{ jedz: 'pasazer' }, { zabierz: { kogo: 'pasazer' } }, { dowiez: 'cel' }];   // only (jobs.js / taxi.js run them as before)
const zr = (v) => Math.round(v * 100) / 100;
let ZAWPL = null;   // the board's places, once per map: the hospital, the scrapyard, the police station — each a kerb of the town's lanes (jobs.js jobSpot)
function zawPlaces() { if (ZAWPL && ZAWPL.city === CITY.id) return ZAWPL;
  const cx = (CITY.W || WW) / 2, cy = (CITY.H || WH) / 2, front = (F) => { const f = F.front, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;
    return f.side === 'N' ? [mx, F.y1] : f.side === 'S' ? [mx, F.y0] : f.side === 'E' ? [F.x1, my] : [F.x0, my]; };
  const H = FIXED.filter((F) => F.kind === 'building' && F.front && F.front.name === 'APTEKA').sort((a, b) =>   // D578: the hospital — the chemist's nearest the
    Math.hypot((a.x0 + a.x1) / 2 - cx, (a.y0 + a.y1) / 2 - cy) - Math.hypot((b.x0 + b.x1) / 2 - cx, (b.y0 + b.y1) / 2 - cy));   // board's middle (its sign SZPITAL, view)
  let szpital = null, hb = null; for (const F of H) { const [x, y] = front(F), s = jobSpot(x, y); if (s) { szpital = s; hb = [F.x0, F.x1, F.y0, F.y1]; break; } }
  const Y = (KIT && KIT.magnet && KIT.magnet.yard) || (() => { const D = CITYWORKS && CITYWORKS.yards.find((q) => q.kind === 'depot'), G = D && D.in;
    return G ? [G.x0, G.x1, G.y0, G.y1] : null; })();   // the scrapyard: the kit's (zatoka: in the MPO depot's yard), else the depot's open yard
  const ym = Y ? [(Y[0] + Y[1]) / 2, (Y[2] + Y[3]) / 2] : null, zlom = Y ? [ym, [ym[0], Y[2]], [ym[0], Y[3]], [Y[0], ym[1]], [Y[1], ym[1]]].map((q) => jobSpot(q[0], q[1]))
    .find(Boolean) || null : null;   // (its kerb: by the middle, else by a side's)
  const PS = CITYPOLICE, kom = PS ? jobSpot(PS.door.x, PS.door.y) : null;
  const tab = zlom ? [clamp(zlom.x, Y[0], Y[1]), clamp(zlom.y, Y[2], Y[3])] : null;   // (the yard's board: on its edge nearest the kerb)
  for (const L of [szpital, zlom, kom]) if (L && !/\s/.test(L.name)) { const A = (CITY.areas || []).find((Q) => L.x >= Q.x0 && L.x < Q.x1 && L.y >= Q.y0 && L.y < Q.y1);
    if (A) L.name = `${L.name}, dzielnica ${A.name}`; }   // review fix (v255): a street named with a bare word (miasto's avenue „aleja”) — the bar names its district too
  ZAWPL = { city: CITY.id, szpital, hb, zlom, yard: Y, tab, komisariat: kom }; return ZAWPL; }
const zawDef = (o) => JOBDEFS.find((d) => d.id === o.def);
const zawCall = (W, o) => (W.calls || []).find((c) => c.id === o.call) || null;
const zawSpr = (W, o) => W.peds.find((p) => p.zawSpr === o.id) || null;
const ZAWCARS = ['A', 'B', 'C', 'D'];   // review fix (v255): only an ordinary car burns or breaks down for a player on duty — never a kit's (the ice-cream van, the
// forklift, the mixer, the roller, the parked tow trucks: kit_town.js V.kit), a service's, a wedding's, a pizza car, a tractor (the ice-cream geese stay)
const zawFree = (W, V) => ZAWCARS.includes(V.id) && !V.kit && !V.svc && !V.cop && !V.job && !V.rank && !V.cab && !V.rail && V.state === 'ok' && !V.t.boat && !V.air
  && V.sinkT == null && !(V.onFire > 0) && !V.t.fire && !V.t.amb && !V.t.tow && !V.t.police && !V.t.bus && !V.t.tank && !V.t.taxi && (!V.ai || !V.ai.arc)
  && !W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));   // (a car nobody holds: parked, or the traffic's — never mid-turn)
const zawAt = (P, x, y) => { const d = Math.hypot(x - P.x, y - P.y); return d >= ZAW.near && d <= ZAW.gen; };
function zawLive(W, d, c) {   // → true: call c still has something for this job (the fire, the dead, the wreck)
  if (c.done || c.job || (c.unit && c.unit.svc && c.unit.svc.phase === 'work')) return false; const R = c.ref;
  if (d.live) return d.live(W, c);   // M10 (zpog, D704): a row's own test — the plough's snowy street (pogoda_sluzby.js)
  if (d.zrodlo === 'fire') return !!R && W.veh.includes(R) && (R.onFire > 0 || R.flameT > 0 || R.burnT > 0 || (R.state === 'wreck' && !R.doused));
  if (d.zrodlo === 'tow') return !!R && W.veh.includes(R) && !W.players.some((Q) => Q.car === R);
  if (d.zrodlo === 'med') return W.bodies.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < ZAW.medR);
  return false; }
function zawGen(W, d, me, k) {   // D577: the town's incident for a player on duty with no call open — out of everyone's sight, ZAW.near–ZAW.gen b off; → the call or null
  if (d.gen) return d.gen(W, d, me, k);   // M10 (zpog, D704): a row's own incident — a snowy street for the plough (pogoda_sluzby.js)
  const pick = (L) => (L.length ? L[Math.floor(u01(h32(RND.ZAW, W.seed | 0, W.cycle, k)) * Math.min(L.length, ZAW.pick))] : null);
  const out = (x, y) => zawAt(me, x, y) && NEAR.out(W, x, y, 2);
  if (d.zrodlo === 'fire' || d.zrodlo === 'tow') { const L = W.veh.filter((V) => zawFree(W, V) && out(V.st.x, V.st.y))   // (parked first, then the traffic's)
      .sort((a, b) => (a.ai ? 1 : 0) - (b.ai ? 1 : 0) || Math.hypot(a.st.x - me.x, a.st.y - me.y) - Math.hypot(b.st.x - me.x, b.st.y - me.y)), V = pick(L); if (!V) return null;
    if (d.zrodlo === 'fire') { igniteCar(W, V); return W.calls.find((c) => !c.done && c.kind === 'fire' && c.ref === V) || null; }   // (its driver bails: firetruck.js)
    if (V.ai) reroute(driverOut(W, V, 'walk'));   // (a breakdown: its driver gets out and walks off, the car stands)
    V.state = 'smoke'; V.dmg = Math.max(V.dmg || 0, 0.6); V.towCalled = true; return addCall(W, 'tow', V.st.x, V.st.y, V); }
  const L = W.peds.filter((p) => p.mode === 'walk' && !p.crew && !p.fare && !p.cev && !p.ven && !p.driver && !p.dog && !p.busk && !p.role && !p.zawSpr
    && out(p.x, p.y)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), p = pick(L); if (!p) return null;
  if (d.zrodlo === 'med') { kill(W, p, null, 'człowiek upadł na chodniku — ktoś dzwoni po karetkę', null, false);
    return W.calls.find((c) => !c.done && c.kind === 'med' && Math.hypot(c.x - p.x, c.y - p.y) < 0.5) || null; }
  return { id: 0, kind: 'sprawca', x: p.x, y: p.y, ped: p }; }   // (the police's: a person, no call of the services)
function zawFill(W, o, d, V, c) {   // the order's target from call c (a person for the police): its place, the destination, the time and the pay — null: none here
  const T = c.ped ? { x: c.ped.x, y: c.ped.y } : c.ref && c.ref.st ? { x: c.ref.st.x, y: c.ref.st.y } : { x: c.x, y: c.y }, pl = zawPlaces();
  const dk = (d.etapy.find((e) => e.dowiez) || {}).dowiez, to = dk ? pl[dk] : null; if (dk && !to) return null;
  const dist = Math.round(Math.hypot(T.x - V.st.x, T.y - V.st.y) + (to ? Math.hypot(to.x - T.x, to.y - T.y) : 0)), at = { x: zr(T.x), y: zr(T.y), name: jobName(T.x, T.y) };
  Object.assign(o, { from: at, to: to ? { x: to.x, y: to.y, name: to.name } : { ...at }, dist, lim: d.base + d.perB * dist, pay: Math.round(d.pay[0] + d.pay[1] * dist),
    tTake: W.cycle, call: c.id || null, czeka: 0, hold: 0 });
  if (c.ped) c.ped.zawSpr = o.id; else c.job = o.id;
  if (c.unit && c.unit.svc && c.unit.ai) { const S = c.unit.svc; S.phase = 'back'; c.unit.ai.trip = null; c.unit.ai.yieldT = 0; c.unit.ai.stopT = 0;   // D577: its unit
    evDla(W, 'door', `${c.unit.t.name} zawraca — to zgłoszenie jest Twoje`, W.players.find((Q) => Q.car === V)); c.unit = null; }   // on its way turns back
  return o; }
function zawFind(W, d, V, o) {   // the nearest open call of the row's kind within ZAW.far b, else the town's own incident (D577) → the call (with .gen) or null
  if (d.find) return d.find(W, d, V, o);   // (M8, zpoj D663: a row with its own — the hearse, the TV van, the food truck: pojazdy_zad.js)
  const me = V.st, live = d.zrodlo === 'sprawca' ? [] : (W.calls || []).filter((c) => c.kind === d.zrodlo && zawLive(W, d, c) && Math.hypot(c.x - me.x, c.y - me.y) <= ZAW.far)
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.id - b.id);
  if (live[0]) return live[0]; const c = zawGen(W, d, me, o.id); if (c) c.gen = 1; return c; }
function zawCalled(W, o, d, V, c) {   // a call found for order o: its target, the dispatcher's line (null: no place for it on this board — the order waits on)
  if (!zawFill(W, o, d, V, c)) { if (c.ped) c.ped.zawSpr = null; return null; }
  event(W, 'pick', `dyspozytor: ${c.gen ? d.txt.gen : d.txt.call} — ${o.from.name} · ${o.pay} zł · ${Math.round(o.lim / CPS)} s`, o.by); return o; }
function zawKey(W, P, V, d) {   // jobs.js jobKey, K in a service vehicle with no job of yours: on duty — its call now, or the first the town makes (ZAW.wait)
  const me = { x: zr(V.st.x), y: zr(V.st.y), name: 'dyspozytor' };
  const o = { id: jobState(W).next++, def: d.id, seed: 0, st: 'taken', t0: W.cycle, from: me, to: { ...me }, dist: 0, lim: ZAW.wait, pay: 0, by: P.id, tTake: W.cycle,
    tLoad: null, c1: null, why: null, dmg: V.dmg || 0, hold: 0, tryT: 0, ab: 0, paid: null, off: null, real: true, call: null, etap: 0, wet: 0, n: 0, parts: 0, saved: 0, czeka: 1 };
  jobState(W).list.push(o); V.job = o.id; const c = zawFind(W, d, V, o); if (c && zawCalled(W, o, d, V, c)) return o;
  event(W, 'pick', `${d.txt.title} na służbie — czekaj na zgłoszenie dyspozytora`, P.id); return o; }
function zawArrive(W, o, V, L) {   // stopped by a place JOBS.hold steps (as a pizza's kerb)
  const at = Math.hypot(V.st.x - L.x, V.st.y - L.y) < JOBS.reach && Math.abs(V.st.v) < JOBS.stopV; o.hold = at ? o.hold + 1 : 0; return o.hold >= ZAW.hold; }
const ZAWV = {   // the stages' verbs: (W, o, P, V, arg, d) → true: done, a string: failed (why), else on
  jedz(W, o, P, V, a, d) { const c = zawCall(W, o), R = c && c.ref;
    if ((d.zrodlo === 'fire' || d.zrodlo === 'tow') && R && W.veh.includes(R)) { o.from.x = zr(R.st.x); o.from.y = zr(R.st.y); }   // review fix (v255, found by the
    // drive test): a traffic car set alight or broken down rolls on a few b — the ring, the arrow and the GPS thread follow it, not where it was
    if (d.zrodlo === 'fire') { if (!R || !W.veh.includes(R)) return 'zgubiony'; return Math.hypot(V.st.x - R.st.x, V.st.y - R.st.y) < ZAW.fireR; }
    if (d.zrodlo === 'tow') { if (!R || !W.veh.includes(R)) return 'zgubiony'; const at = Math.hypot(V.st.x - R.st.x, V.st.y - R.st.y) < (V.t.L + R.t.L) / 2 + ZAW.towR
      && Math.abs(V.st.v) < JOBS.stopV; o.hold = at ? o.hold + 1 : 0; return o.hold >= ZAW.hold; }
    if (!c) return 'zgubiony'; const at = Math.hypot(V.st.x - c.x, V.st.y - c.y) < ZAW.medR && Math.abs(V.st.v) < JOBS.stopV; o.hold = at ? o.hold + 1 : 0;
    return o.hold >= ZAW.hold; },
  gas(W, o, P, V, a) { const c = zawCall(W, o), R = c && c.ref; if (!R || !W.veh.includes(R)) return 'zgubiony';
    const J = (W.jets || []).find((q) => q.from === V), hit = !!J && inJetW(W, J, R.st.x, R.st.y, R.t.W / 2) != null; if (hit) o.wet++;
    if (R.onFire > 0 || R.flameT > 0 || R.burnT > 0 || o.wet < a.wet) return false; R.doused = true; c.done = true; o.saved = R.state === 'wreck' ? 0 : 1;
    if (o.saved) o.pay += Math.round(o.pay / 2); return true; },   // (put out before it blew: half again)
  zabierz(W, o, P, V, a, d) { if (a.kogo === 'wrak') return zawTow(W, o, V);
    if (a.kogo === 'sprawca') return zawGrab(W, o, V); return zawMed(W, o, V, a); },
  scigaj(W, o, P, V) { const p = zawSpr(W, o); if (!p) return 'zgubiony'; if (p.mode === 'dead') return 'zabity'; o.from.x = zr(p.x); o.from.y = zr(p.y);
    if (W.cycle % 20 === 0) o.from.name = jobName(p.x, p.y); const dd = Math.hypot(p.x - V.st.x, p.y - V.st.y); if (dd > ZAW.lose + 30) return 'uciekl';
    if (dd >= ZAW.spot) return false; event(W, 'door', 'złodziej cię zobaczył — ucieka!', P.id); W.sfx.push({ type: 'scream', x: p.x, y: p.y }); return true; },
  dowiez(W, o, P, V, a) { if (o.st !== 'transit') { o.st = 'transit'; o.tLoad = W.cycle; o.hold = 0; }
    if (a === 'zlom' && !V.cargoCar) return 'spadl'; if (!zawArrive(W, o, V, o.to)) return false; if (a === 'zlom') zawDrop(W, o, V); return true; } };
function zawTow(W, o, V) {   // the wreck up on the platform (as tow.js towLoad): gone from the street, onto the scrapyard
  const c = zawCall(W, o), car = c && c.ref; if (!car || !W.veh.includes(car)) return 'zgubiony'; if (V.cargoCar || vehKept(W, car, 'tow')) return 'zgubiony';
  lockDrop(W, car); vehRemove(W, car, 'tow'); V.cargoCar = car; car.ai = null; if (car.uid) W.tripStats.removed++; c.done = true; V.ramp = false; o.wrak = car;   // (o.wrak:
  // the order keeps its wreck — dropped off the platform (H, 'spadl'), zawEnd hands it back to the town's tow calls)
  event(W, 'door', 'wrak na platformie — wieź go na złomowisko', o.by); W.sfx.push({ type: 'knock' }); return true; }
function zawDrop(W, o, V) {   // at the scrapyard: the wreck off the platform into the yard, a free spot (none: it goes onto the pile out of sight)
  const car = V.cargoCar, Y = zawPlaces().yard; V.cargoCar = null; if (!car || !Y) return; let at = null;
  for (let y = Y[2] + 1.2; !at && y < Y[3] - 1; y += 1.3) for (let x = Y[0] + 1; !at && x < Y[1] - 1; x += 1.7)
    if (!W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6) && !FIXED.some((F) => x > F.x0 - 0.8 && x < F.x1 + 0.8 && y > F.y0 - 0.8 && y < F.y1 + 0.8)) at = [x, y];
  if (!at) return; Object.assign(car.st, { x: zr(at[0]), y: zr(at[1]), v: 0, w: 0, yaw: 0, spin: 0, delta: 0 }); car.ai = null; car.towCalled = true; car.zlom = 1; W.veh.push(car); }
function zawGrab(W, o, V) {   // the thief: away from the police car, caught by it slow and close (or once knocked down)
  const p = zawSpr(W, o); if (!p) return 'zgubiony'; if (p.mode === 'dead') return 'zabity'; o.from.x = zr(p.x); o.from.y = zr(p.y);
  if (W.cycle % 20 === 0) o.from.name = jobName(p.x, p.y); const dd = Math.hypot(p.x - V.st.x, p.y - V.st.y); if (dd > ZAW.lose) return 'uciekl';
  if ((dd < V.t.L / 2 + ZAW.grab && Math.abs(V.st.v) < ZAW.grabV) || (p.mode === 'down' && dd < V.t.L / 2 + 1.6)) {
    p.zawSpr = null; p.car = V; request(W, p, 'gone'); event(W, 'pick', 'złodziej zatrzymany — w kajdankach na tylnym siedzeniu', o.by); return true; }
  if (ZAWZAD.on && zawBreath(W, o, p)) return false;   // v284 (D2884): tired — he stands, the van closes in
  if (W.cycle % 10 === 0 && p.mode !== 'down' && p.mode !== 'carried' && p.mode !== 'burning' && request(W, p, 'panic')) {
    p.from = [V.st.x, V.st.y]; p.timer = REACT2.panicT; p.walking = true; }
  return false; }
// ---- the ambulance (R6, Z303-r: „dwie nosze i kupka” — D580): the paramedics get out at its back with two stretchers, the first takes the dead,
// the second the parts lying round (a heap grows on it, view_zawody.js); back in, the stage is over
const zawMedics = (W, o) => W.peds.filter((p) => p.zaw === o.id);
const zawPart = (b) => !!b.part || b.kind === 'bit';   // (a puppet's part, a bit of a torn body — the second stretcher's)
const zawDoor = (V, side, out) => { const h = V.st.heading * D2R, back = V.t.L / 2 - 0.2, w = V.t.W / 2 + out;   // the rear corner on that side, out of the body
  return [V.st.x - Math.sin(h) * back + Math.cos(h) * side * w, V.st.y - Math.cos(h) * back - Math.sin(h) * side * w]; };
function zawMed(W, o, V, a) {
  const c = zawCall(W, o); if (!c) return 'zgubiony';
  if (!o.med) { const B = W.bodies.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) < ZAW.medR); if (!B.length) return 'pusto';
    const two = a.nosze > 1 && B.some(zawPart) && B.some((b) => !zawPart(b)); o.med = { c0: W.cycle, k: two ? 2 : 1 };
    const h = V.st.heading * D2R, side = Math.sign((B[0].x - V.st.x) * Math.cos(h) - (B[0].y - V.st.y) * Math.sin(h)) || 1;   // (out on the side of the dead)
    const open = (sd) => { const [x, y] = zawDoor(V, sd, 0.25); return !wetRaw(x, y) && !fixedNear(x - 0.15, y - 0.15, x + 0.15, y + 0.15).some((F) => x > F.x0 - 0.12
      && x < F.x1 + 0.12 && y > F.y0 - 0.12 && y < F.y1 + 0.12); };   // (that side's door clear of walls, else the other)
    o.med.side = open(side) || !open(-side) ? side : -side; const [bx, by] = zawDoor(V, o.med.side, 0.25);
    for (let s = 0; s < o.med.k; s++) for (let k = 0; k < 2; k++) { const off = s * 0.55 + (k ? 0.3 : 0);
      const [x, y] = pushOutCircle(bx + Math.cos(h) * o.med.side * off, by - Math.sin(h) * o.med.side * off, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
      Object.assign(p, { zaw: o.id, zawK: k + 1, zawS: s, col: k ? 'medic2' : 'medic', crew: 'crewman', car: V, load: 0, heap: 0, tgt: null, tT: 0, pickT: 0, skip: [] }); }
    c.done = true; event(W, 'door', o.med.k > 1 ? 'sanitariusze wysiadają z dwojgiem noszy' : 'sanitariusze wysiadają z noszami', o.by); return false; }
  const M = zawMedics(W, o); if (M.some((p) => p.mode === 'dead')) { for (const p of M) zawLetGo(W, p); return 'zgineli'; }
  if (M.length) return false; return o.n + o.parts > 0 ? true : 'pusto'; }
function zawLetGo(W, p) { p.zaw = 0; p.crew = null; p.tgt = null; if (p.mode === 'crewman') reroute(p); }   // a paramedic left behind: a passer-by again
function zawPick(W, o, p, b) {   // on the stretcher: the body or the part and what lies 0.75 b round it (as crews.js medicPick), counted
  const on = W.bodies.filter((q) => q === b || Math.hypot(q.x - b.x, q.y - b.y) < MEDIC.sweep), k = on.filter(zawPart).length, n = on.length > k ? 1 : 0;   // (a dead one, his parts)
  W.bodies = W.bodies.filter((q) => !on.includes(q)); if (RAGSIM.on) ragMedPicked(W, { n: o.n }, on);
  for (const q of W.peds) if (q.mode === 'dead' && Math.hypot(q.x - b.x, q.y - b.y) < MEDIC.sweep) request(W, q, 'gone');
  o.n += n; o.parts += k; p.load += n; p.heap += k; W.sfx.push({ type: 'carry', x: b.x, y: b.y }); }
function stepZawPed(W, p) {   // cement.js stepCrewPed: a paramedic of a player's ambulance — the lead walks and picks, his mate carries the other end
  const o = W.jobs && W.jobs.list.find((q) => q.id === p.zaw), V = p.car, c = o && zawCall(W, o);
  if (!o || o.st === 'done' || o.st === 'failed' || !V || !W.veh.includes(V) || !c) { zawLetGo(W, p); return true; }
  const door = () => zawDoor(V, o.med.side || 1, 0.15);
  const lead = p.zawK === 1 ? p : W.peds.find((q) => q.zaw === o.id && q.zawK === 1 && q.zawS === p.zawS && q.mode === 'crewman');
  if (p.zawK === 2 && lead) { const dx = p.x - lead.x, dy = p.y - lead.y, dd = Math.hypot(dx, dy) || 1; steer(W, p, lead.x + dx / dd * MEDIC.gap, lead.y + dy / dd * MEDIC.gap,
    MEDIC.walk * 1.3, 0.04, false); return true; }
  const home = p.zawK === 2 || W.cycle - o.med.c0 > ZAW.medT;
  const mine = (b) => o.med.k === 1 || zawPart(b) === (p.zawS === 1);   // (two stretchers: the first the dead, the second the parts)
  if (!home && (!p.tgt || !W.bodies.includes(p.tgt))) { p.tgt = W.bodies.filter((b) => !p.skip.includes(b) && mine(b) && Math.hypot(b.x - c.x, b.y - c.y) < ZAW.medR + 1)
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null; p.tT = 0; }
  if (!home && p.tgt) { if (p.pickT > 0) { p.walking = false; if (--p.pickT === 0) { zawPick(W, o, p, p.tgt); p.tgt = null; } return true; }
    const dd = steer(W, p, p.tgt.x, p.tgt.y, MEDIC.walk, 0.18, false); if (dd < 0.25) p.pickT = MEDIC.pick; else if (++p.tT > MEDIC.giveUp) { p.skip.push(p.tgt); p.tgt = null; }
    return true; }
  const [tx, ty] = door(), dd = steer(W, p, tx, ty, MEDIC.walk, 0.04, false); p.homeT = (p.homeT || 0) + 1;
  if ((dd < 0.3 || (p.homeT > 90 && Math.hypot(p.x - V.st.x, p.y - V.st.y) < V.t.L / 2 + 0.6)) && Math.abs(V.st.v) < 0.05) {   // (by its door — or by it, the door blocked)
    for (const q of W.peds) if (q.zaw === o.id && q.zawS === p.zawS) { q.zaw = 0; q.crew = null; q.car = V; request(W, q, 'gone'); } }
  return true; }
function zawMine(W, o, P, V) {   // jobs.js jobMine, a player's service job each step (he is in his vehicle, no wreck): the time, then the stage's verb
  const d = zawDef(o); if (W.cycle - o.tTake > o.lim) { jobEnd(W, o, 'failed', o.czeka ? 'nikt' : 'czas'); return; }
  if (o.czeka) { if ((W.cycle - o.tTake) % ZAW.every === ZAW.every - 1) { const c = zawFind(W, d, V, o); if (c) zawCalled(W, o, d, V, c); } return; }   // (on duty, no call yet)
  const e = d.etapy[o.etap], k = Object.keys(e)[0], r = ZAWV[k](W, o, P, V, e[k], d);
  if (typeof r === 'string') { jobEnd(W, o, 'failed', r); return; } if (!r) return;
  o.etap++; o.hold = 0; if (o.etap < d.etapy.length) { const n = d.etapy[o.etap], nk = Object.keys(n)[0]; if (nk === 'dowiez') { o.st = 'transit'; o.tLoad = W.cycle; } return; }
  if (d.za) o.pay = Math.round(d.pay[0] + d.pay[1] * o.dist + d.za * (o.n + o.parts));   // (the ambulance: and for each one on the stretchers)
  o.st = 'transit'; (W.zawLog = W.zawLog || []).push({ id: o.id, def: d.id, by: P.id, c: W.cycle, place: o.from.name, pay: o.pay });
  if (W.zawLog.length > ZAW.keep) W.zawLog.shift(); jobDone(W, o); }
function zawEnd(W, o, V, end) {   // jobs.js jobEnd: what the job held — its call open again (unless done), the thief free, the paramedics passers-by
  const c = zawCall(W, o); if (c && c.job === o.id) { c.job = null; if (end !== 'done' && !c.done) c.t = W.cycle; }
  const p = zawSpr(W, o); if (p) { p.zawSpr = null; } for (const q of zawMedics(W, o)) zawLetGo(W, q);
  if (V && V.cargoCar && end !== 'done' && zawDef(o).id === 'laweta') V.cargoCar.towCalled = false;
  const R = o.wrak; o.wrak = null;   // review fix (v255): the wreck dropped off the platform (H — 'spadl'), or left anywhere by a failed job, stood for good with towCalled
  if (R && end !== 'done' && W.veh.includes(R)) R.towCalled = false;   // on (its call closed, veh_keep.js kept it): now the town's tow calls see it again (tow.js towCalls)
  if (zawDef(o).konczy) zawDef(o).konczy(W, o, V, end); }   // (zpolicja, D1278: a row's own end — zawody_poscig.js)
function zawHint(W, o) {   // jobs.js jobHint: the bar for a player's service job (the guest's copy too: the stage from his frame)
  if (o.czeka || o.from.name === 'dyspozytor') return `${zawDef(o).txt.title}: na służbie — czekaj na zgłoszenie dyspozytora · K: zejdź ze służby`;
  const d = zawDef(o), left = Math.max(0, Math.ceil((o.tTake + o.lim - W.cycle) / CPS)), e = d.etapy[Math.min(o.etap || 0, d.etapy.length - 1)], k = Object.keys(e)[0], T = d.txt;
  const what = T[k] ? T[k] : k === 'gas' ? T.go : k === 'zabierz' ? (d.zrodlo === 'med' ? T.pick : d.zrodlo === 'sprawca' ? T.grab : T.take) : k === 'dowiez' ? T.go : T.take;
  const L = o.st === 'transit' ? o.to : o.from; return `${T.title}: ${what} — ${L.name} · ${left} s · ${o.pay} zł · K: rezygnacja`; }
function forceZaw(W, id, P = W.players[0]) {   // the dev scenes and tests: you in row id's vehicle on duty, its call taken now (the town's own if none)
  const d = JOBDEFS.find((q) => q.id === id); if (!d || !P || P.foot || !P.car) return null; const V = P.car; V.id = d.veh; V.t = VT[d.veh]; V.dmg = 0; V.state = 'ok';
  return zawKey(W, P, V, d); }
// ---- the network (review fix, v255): what a guest's copy lacked — the NETF entry zw (netf.js), sent when it changed and once a second, nothing while
// there is none (the frames as before): [m, w, r] — m: the paramedics of a player's ambulance in his view, three numbers each [net id, the job, heap·4 +
// stretcher·2 + end] (R6: the heap on the second stretcher, view_zawody.js); w: the tow trucks in his view with a car on the platform (a player's or the
// town's — view_actors.js draws it) [net id, its load's type, state 0/1/2, its look code (c.look — town.mjs hands view_cars.js carCode in) or null]; r: his own done jobs of the last ZAW.news steps
// [id, the row's index, step, place, pay] — the radio's line (radio_news.js W.zawLog). Never read by the step.
const ZAWST = ['ok', 'smoke', 'wreck'];
function zawFrame(W, c) {   // the host, for the guest c.P (c.near: his view, c.nid: net ids) → [m, w, r] or null (a world without peds or cars — the tests' — too)
  const m = [], w = [], r = [];
  for (const p of c.pedN || W.peds || []) if (p.zaw && c.near(p.x, p.y)) m.push(c.nid(p), p.zaw, (p.heap || 0) * 4 + (p.zawS || 0) * 2 + ((p.zawK || 1) - 1));
  for (const V of c.vehN || W.veh || []) { const C2 = V.cargoCar; if (!C2 || !V.t.tow || !c.near(V.st.x, V.st.y)) continue;   // (zwyd: c.vehN, c.pedN — town.mjs)
    const lk = typeof c.look === 'function' && C2.t ? c.look(C2) : null; w.push([c.nid(V), C2.id, Math.max(0, ZAWST.indexOf(C2.state)), lk == null ? null : lk]); }
  for (const q of W.zawLog || []) if (c.P && q.by === c.P.id && W.cycle - q.c < ZAW.news && W.cycle >= q.c)
    r.push([q.id, JOBDEFS.findIndex((d) => d.id === q.def), q.c, q.place, q.pay]);
  return m.length || w.length || r.length ? [m, w, r] : null; }
function zawApply(W, d, me) {   // the guest (replicate.mjs, after the cars and people of the frame): the fields on his copies by net id
  const [m, w, r] = Array.isArray(d) ? d : [[], [], []], by = W.byNid || new Map();
  for (const p of W.peds || []) if (p.zaw) { p.zaw = 0; p.zawK = 0; p.zawS = 0; p.heap = 0; }
  for (let i = 0; i + 2 < (m || []).length; i += 3) { const p = by.get(m[i]); if (!p || p.st) continue; const k = m[i + 2] | 0;
    Object.assign(p, { zaw: m[i + 1], zawK: (k & 1) + 1, zawS: (k >> 1) & 1, heap: k >> 2 }); }
  for (const V of W.veh || []) if (V.netCargo) { V.cargoCar = null; V.netCargo = false; }
  for (const [n, id, s, lk] of w || []) { const V = by.get(n); if (!V || !V.st || !VT[id]) continue;
    V.cargoCar = { id, t: VT[id], st: { ...V.st }, state: ZAWST[s] || 'ok', dmg: 0, ai: null, ...(lk != null ? { lookCode: lk } : {}) }; V.netCargo = true; }
  W.zawLog = (r || []).filter((q) => JOBDEFS[q[1]]).map(([id, k, c, place, pay]) => ({ id, def: JOBDEFS[k].id, by: me, c, place, pay })); }
NETF.add({ key: 'zw', name: 'zaw', of: (W, id, c) => zawFrame(W, c), send: (out) => out || [[], [], []], apply: (W, zw, g) => zawApply(W, zw, g.me) });
