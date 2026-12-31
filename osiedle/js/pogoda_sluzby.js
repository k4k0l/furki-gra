// @furki rank=1095 core
// @furki export=PLUG,PLUGROW,pogPlough,plugSpot,kronPogoda,kronMokro,kronKodPog,kronDekodPog
// furki — M10 „Pogoda i woda” with the frames it feeds (zpog, D703–D706, OWN): the plough as a ROW of the town's services and of the jobs (M3
// JOBDEFS, zawody.js — Z378 „śnieg i pług jako misja służb”), the weather as a CAUSE in the chronicle (M9 ZDARZ, kronika.js — Z284 „deszcz →
// stłuczka → …”, Z286 „deszcz kończy festyn”), all of it data beside its frame (pogoda.js holds the weather itself).
//   The town's plough: while snow lies (≥ PLUG.min) and no plough is out, every PLUG.every steps the town calls one to a snowy street 12–30 b
//   from a player (services_town.js: born out of everyone's sight, it drives the net there and off again as traffic); every moving plough clears
//   1 b cells across its blade (pogoda.js pogClear) — a dark wet lane behind it, which the snow covers again while it still snows.
//   The player's: get into a plough (pull its driver out) and press K — the nearest snowy street's call, or the town makes one; drive there,
//   then clear PLUGROW's 60 cells of snow (the bar counts them) — paid as the other services.
//   The chronicle: a downpour begins (ulewa) → a low point flooded and closed (zalany) → open again (przejezdny); snow lies (snieg) → the
//   plough out (plug); your crash on a wet or snowy road has the slippery road (mokro) for its cause; a downpour's end of an event (festyn).
const PLUG = { on: POG.on,   // (D2190: and SNIEG — off by default: no snow, so no plough, no job, no call)
  min: 0.3, every: 240, r: [12, 30], step: 3, keep: 6 };
Object.assign(VT, { PLOW: { name: 'pług', p: 'C', L: 1.5, W: 0.66, col: 'plow', m: 3, plug: true, drive: 'awd' } });
SVC2.veh.plug = 'PLOW'; SVC.work.plug = 1; TOWNBASE.plug = { kind: 'plug', town: true, name: '' };   // (a plough's call: there and on, no work standing)
function plugSpot(W, me, lo, hi, k) {   // a snowy street's carriageway lo–hi b from `me`, not cleared: the town's choice (h32) of the 6 nearest
  const L = [];
  for (const R of CITYRUNS) { if (R.o.fly || R.o.bridge || R.o.slip) continue; const u0 = R.hz ? me.x : me.y, c = R.c, off = Math.abs((R.hz ? me.y : me.x) - c); if (off > hi) continue;
    for (let u = Math.max(R.a + 2, u0 - hi); u <= Math.min(R.b - 2, u0 + hi); u += PLUG.step) { const x = R.hz ? u : c, y = R.hz ? c : u, d = Math.hypot(x - me.x, y - me.y);
      if (d < lo || d > hi || wetRaw(x, y) || flyAt(x, y) || pogSnowAt(W, x, y) < PLUG.min) continue; L.push([d, x, y]); } }
  if (!L.length) return null; L.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const q = L[Math.floor(u01(h32(RND.POGODA, W.seed | 0, W.cycle, k, 7)) * Math.min(L.length, PLUG.keep))]; return { x: q[1], y: q[2] }; }
function pogPlough(W, N) {   // pogoda.js stepPogoda: the blades of the moving ploughs; the town's call for one while snow lies
  if (!(N.snow > 0)) return;
  for (const V of W.veh) if (V.t.plug && V.state !== 'wreck' && Math.abs(V.st.v) > 0.01) V.plugN = (V.plugN || 0) + pogClear(W, V);
  if (!PLUG.on || !SNIEG.on || !SVC2.on || !MAPCAP.city || N.snow < PLUG.min || W.cycle % PLUG.every || !W.calls || !W.players.length) return;
  if (W.calls.some((c) => c.kind === 'plug' && !c.done) || W.veh.some((V) => V.t.plug && V.svc)) return;   // (one plough out at a time)
  const P = W.players[Math.floor(W.cycle / PLUG.every) % W.players.length], me = posOf(W, P), at = me && plugSpot(W, me, PLUG.r[0], PLUG.r[1], 0);
  if (at) addCall(W, 'plug', at.x, at.y); }
// ---- the job (M3): a row of JOBDEFS beside the services' four (zawody.js ZAWROWS — the same order contract, bar, ring, arrow, GPS thread, pay)
const PLUGROW = { id: 'plug', name: 'odśnieżanie ulicy', veh: 'PLOW', flag: 'plug', zrodlo: 'plug', gdzie: 'pługu', plansze: ZAWBOARDS,
  etapy: [{ jedz: 'cel' }, { odsniez: { kom: 60 } }], pay: [50, 1], base: 2400, perB: 40, dowod: { odsniezone: 1 },
  txt: ZAWT({ title: 'Pług', offer: 'Pług — przyjmij zlecenie odśnieżania: K', call: 'zasypana ulica', gen: 'zasypana ulica, dzwonią mieszkańcy', take: 'jedź na zasypaną ulicę',
    odsniez: 'odśnieżaj: jedź po białym, za pługiem zostaje czarny pas', go: 'odśnieżaj', done: 'ulica odśnieżona', wreck: 'pług rozbity', ring: ['ŚNIEG', 'ŚNIEG'] }),
  why: ZAWWHY({ zgubiony: 'śnieg stopniał — nie ma czego odśnieżać', nikt: 'nigdzie nie leży śnieg' }),
  radio: ['Pług przejechał — {place}. Kierowcy, trzymajcie się czarnego pasa.', '{Place}: odśnieżone. Sól posypana, kierowca pługu poszedł na kawę.'],
  live: (W, c) => c.kind === 'plug' && pogSnowAt(W, c.x, c.y) >= PLUG.min,
  gen: (W, d, me, k) => { const at = plugSpot(W, me, ZAW.near, ZAW.gen, k + 1); return at ? addCall(W, 'plug', at.x, at.y) : null; } };
PLUGROW.gate = () => ZAW.on && PLUG.on && SNIEG.on && MAPCAP.city && MAPCAP.jobs && PLUGROW.plansze.includes(MAPNOW.id); JOBDEFS.push(PLUGROW); ZAWIDS.push(PLUGROW.id);
ZAWV.odsniez = (W, o, P, V, a) => {   // the stage: clear a.kom cells of snow with this plough (pogPlough counts them on the vehicle)
  if (!(pogNow(W).snow > 0)) return 'zgubiony'; if (o.n0 == null) o.n0 = V.plugN || 0; o.n = (V.plugN || 0) - o.n0;
  if (W.cycle % 20 === 0) { o.from.x = Math.round(V.st.x * 100) / 100; o.from.y = Math.round(V.st.y * 100) / 100; o.from.name = jobName(V.st.x, V.st.y); }
  return o.n >= a.kom; };
// ---- the chronicle (M9): the weather's rows of ZDARZ and the observer's look at the weather (kronika.js kronLook, kronAuta — between steps,
// nothing written to W: its memory beside the world in kronObs)
Object.assign(ZDARZ, {
  mokro: { co: 'śliska jezdnia ({pogoda})', radio: 'na śliskiej jezdni ({pogoda}) auto wpadło w poślizg', z: 'stłuczka gracza na mokrej albo zaśnieżonej jezdni (pogoda.js)',
    przyczyna: ['ulewa', 'snieg'], przyklad: { pogoda: 'deszcz' } },
  ulewa: { co: 'ulewa', radio: 'lunęła ulewa', z: 'pogoda przechodzi w ulewę (pogoda.js pogNow)', przyczyna: [], przyklad: {} },
  zalany: { co: 'zalany {miejsce}', radio: 'woda zalała {miejsce} i ruch pojechał objazdem', z: 'niecka napełniona i zamknięta (closures.js pog:…)', przyczyna: ['ulewa'],
    przyklad: { miejsce: 'przejazd pod estakadą portową (Bursztynowa)' } },
  przejezdny: { co: '{miejsce} znowu przejezdny', radio: 'woda opadła i {miejsce} jest znowu przejezdny', z: 'zamknięcie niecki zdjęte po opadnięciu wody',
    przyczyna: ['zalany'], przyklad: { miejsce: 'przejazd pod estakadą portową (Bursztynowa)' } },
  snieg: { co: 'spadł śnieg', radio: 'spadł śnieg', z: 'śnieg na jezdni ≥ 0,3 (pogoda.js)', przyczyna: [], przyklad: {} },
  plug: { co: 'pług odśnieża ulicę', radio: 'wyjechał pług', z: 'zgłoszenie pługu (W.calls plug)', przyczyna: ['snieg'], przyklad: {} } });
ZDARZ.stluczka.przyczyna.push('mokro'); ZDARZ.festyn.przyczyna.push('ulewa');
for (const k of Object.keys(ZDARZ)) if (!KRONZ.includes(k)) KRONZ.push(k);   // (a packed chain's row numbers: the table's order, appended — kronika.js kronPakuj)
const KRONPOG = ['deszcz', 'ulewa', 'śnieg'];
function kronKodPog(e) {   // kronika.js kronKod: the weather rows' values as a small number (a packed chain for the guests)
  const v = e.v || {}; if (e.z === 'mokro') return Math.max(0, KRONPOG.indexOf(v.pogoda));
  if (e.z === 'zalany' || e.z === 'przejezdny') return Math.max(0, pogNiecki().findIndex((Q) => Q.row.nazwa === v.miejsce)); return 0; }
function kronDekodPog(z, k) {   // the number back to the values
  if (z === 'mokro') return { pogoda: KRONPOG[k] || 'deszcz' };
  if (z === 'zalany' || z === 'przejezdny') { const Q = pogNiecki()[k]; return { miejsce: Q ? Q.row.nazwa : 'przejazd' }; } return {}; }
function kronMokro(W, O, P, V) {   // kronAuta: a crash of a player's car on a wet (≥ 0.5) or snowy (≥ 0.3) road — its cause, the slippery road (his)
  const N = pogNow(W), w = tunWet(V, wetOf(W)), s = tunIn(V) ? 0 : pogSnowAt(W, V.st.x, V.st.y, N); if (w < 0.5 && s < 0.3) return null;   // (D1621: a tunnel)
  const par = kronOst(O, (e) => (e.z === 'ulewa' || e.z === 'snieg') && W.cycle - e.c < 3 * RAINS.slot) || null;
  return kronAdd(W, O, 'mokro', P.id, par, V.st.x, V.st.y, { pogoda: s >= 0.3 ? 'śnieg' : N.id === 'ulewa' ? 'ulewa' : 'deszcz' }); }
function kronPogoda(W, O, base) {   // kronLook: the weather's events — a downpour, snow, a low point flooded and open again, the plough out, an event the rain ended
  const N = pogNow(W), M = O.pog || (O.pog = { id: N.id, sn: N.snow >= 0.3, cl: new Map(), plug: new Set(), fest: new Set(), ul: null, se: null });
  const P0 = W.players[0], at = (P0 && posOf(W, P0)) || { x: 0, y: 0 };
  if (base) { M.id = N.id; M.sn = N.snow >= 0.3; return; }
  if (N.id === 'ulewa' && M.id !== 'ulewa') M.ul = kronAdd(W, O, 'ulewa', null, null, at.x, at.y, {}); M.id = N.id;
  if (!M.sn && N.snow >= 0.3) { M.sn = true; M.se = kronAdd(W, O, 'snieg', null, null, at.x, at.y, {}); } else if (M.sn && N.snow < 0.1) M.sn = false;
  for (const Q of pogNiecki()) { const by = 'pog:' + Q.id, Z = (W.closed || []).find((q) => q.by === by), live = !!Z && W.cycle < Z.t1, e = M.cl.get(by);
    const v = { miejsce: Q.row.nazwa }, x = (Q.x0 + Q.x1) / 2, y = (Q.y0 + Q.y1) / 2;   // (an opened closure leaves the register in its step — closures.js closeTidy)
    if (live && !e) M.cl.set(by, kronAdd(W, O, 'zalany', null, M.ul, x, y, v)); else if (!live && e) { kronAdd(W, O, 'przejezdny', null, e, x, y, v); M.cl.delete(by); } }
  for (const c of W.calls || []) if (c.kind === 'plug' && !M.plug.has(c.id)) { M.plug.add(c.id); const j = c.job && jobState(W).list.find((o) => o.id === c.job);
    kronAdd(W, O, 'plug', j ? j.by : null, M.se, c.x, c.y, {}); }
  for (const e of W.cityEvents && !W.cityEvents.guest ? W.cityEvents.list : []) if (e.st !== 'on' && e.why === 'deszcz' && !M.fest.has(e.id)) { M.fest.add(e.id);
    const d = typeof EVDEFS !== 'undefined' ? EVDEFS.find((q) => q.id === e.def) : null;
    kronAdd(W, O, 'festyn', null, M.ul, e.x, e.y, { impreza: d ? d.name : e.def, why: 'deszcz' }); }
  if (M.plug.size > 64) M.plug = new Set([...M.plug].slice(-32)); }
// ---- the tape (Z281, tape.js) and the game master: weather.set takes the new rows too — the downpour as a scenario (Z315-r „ulewa”), snow, fog;
// the enum only appended to (a recorded tape plays as before)
if (POG.on && typeof OPS === 'object' && OPS['weather.set']) { const O = OPS['weather.set'], E = O.args.w[1], r0 = O.run;
  for (const k of ['ulewa', 'snieg', 'mgla']) if (!E.includes(k)) E.push(k);
  O.run = (W, a) => { if (a.w === 'snieg' && !SNIEG.on) return r0(W, { ...a, w: 'deszcz' });   // (D2190: no snow — the tape's snow rains)
    if (a.w === 'ulewa' || a.w === 'snieg' || a.w === 'mgla') { W.weather = { force: a.w === 'ulewa' ? 1 : a.w === 'snieg' ? TAPE.rain : 0, id: a.w }; return null; }
    return r0(W, a); }; }
