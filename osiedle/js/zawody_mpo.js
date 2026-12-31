// @furki rank=871 core
// @furki export=ZAWMPO,ZAWMPOROWS,zmpBusOpen
// @furki switch=ZAWMPO url=zawmpo default=on z=Z370 d=D1125 v=v271 — ZAWMPO=0: the garbage truck, the sweeper, the roller and the bus give no job (as v270)
// furki — Z370 (Michał 22.12: „każde auto służb ma swoją misję” — … śmieciarka, laweta, zamiatarka, ekipa drogowa, autobus), the four rows M3
// left out (zawody.js has the fire engine, the ambulance, the tow truck and the police car; plan-mechaniki §3 promised these for v256). D1125–D1128,
// OWN, to his veto. Four ROWS of the same jobs' table (jobs.js JOBDEFS — the bar, the ring, the arrow, the GPS thread, the pay once on the host),
// run by zawody.js (zawKey, zawMine, zawHint, zawEnd), each with its own call (services.js W.calls, quiet: no patrol pulls over) and its verbs:
//   smieciarka — the MPO depot's garbage truck (BAZA MPO, gates.js): K → the nearest bin; stop by it, it is emptied (kit_town.js kitBinEmpty); then
//     the next bin, ZMP.bins in all; then to the dump (the scrapyard in the depot's yard, zawody.js zawPlaces zlom) — paid for each bin.
//   zamiatarka — the sweeper (the depot's or the town's on a call): K → the nearest mess call (sweeper.js sweepCalls), else the town tips a bin over
//     out of sight; drive over the mess — the brushes turn under a player too now (sweeper.js) — till it is swept.
//   walec — the road crew: the roller on ulica Międzyblokowa (the kit's fresh asphalt, Z379): K → the nearest cracked pavement (cement.js cracks),
//     else slabs crack out of sight; stop by it: the town's road crew sets its cones and mends it (crews.js roadStart / roadEnd) while you stand guard.
//   autobus — any bus (pull its driver out): K → the nearest stop of the board (crowd.js W.stops); stop with the door at it: the doors open
//     (zmpBusOpen — crowd.js lets the waiting board a player's bus), those waiting get on; then to the next stop, where they get off — paid per head.
// With nobody on these jobs the town is v270's: no draw of a world stream (h32 only), the brushes and the doors only on a player's vehicle.
const ZMP = { on: CITYSW('zawmpo', typeof FURKI_ZAWMPO !== 'undefined' ? FURKI_ZAWMPO : true), bins: 3, binR: [5, 35], binGap: 3000, near: 3.5, mess: 6, swept: 5,
  messR: 3, crackN: 4, fix: 12, pax: [2, 4], door: 15, wait: 6, busR: 3.5 };   // (binGap: a bin emptied by a player is not asked again this long; fix: s the crew mends;
// door: s the doors stay open at most; wait: walkers within this many b of the stop come to wait for your bus)
const ZAWMPO = ZMP;
const zmpR = (W, ...k) => u01(h32(RND.ZAW, W.seed | 0, 1125, ...k.map((v) => Math.round(v * 16))));
const zmpCall = (W, kind, x, y, ref) => { const c = addCall(W, kind, x, y, ref) || (W.calls || []).find((q) => !q.done && q.kind === kind && Math.hypot(q.x - x, q.y - y) < 0.5);
  if (c) c.cicho = true; return c; };   // (one call per place; quiet — the patrols do not pull over at a bin)
const zmpSeen = (W, x, y) => !NEAR.out(W, x, y, 2);
function zmpBin(W, me, lo, hi, skip) {   // the nearest bin lo–hi b from me by a street (its lane to stop in), not emptied by a player of late → the bin or null
  const L = (W.props || []).filter((b) => b.kind === 'bin' && !b.gone && !b.lifted && !skip.includes(b) && W.cycle - (b.zmpT ?? -1e9) > ZMP.binGap
    && Math.hypot(b.x - me.x, b.y - me.y) >= lo && Math.hypot(b.x - me.x, b.y - me.y) <= hi)
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.x - b.x);
  for (const b of L.slice(0, 8)) if (cityCallEdge(b.x, b.y, 'kubel')) return b; return null; }
function zmpRoad(x, y) {   // the lane of the nearest street on the side of (x, y) — where a knocked-over bin's rubbish lies → [x, y]
  let R = null, e = Infinity; for (const Q of CITYRUNS) { const u = Q.hz ? x : y, d = Math.abs((Q.hz ? y : x) - Q.c); if (u >= Q.a && u <= Q.b && d < e) { R = Q; e = d; } }
  if (!R) return [x, y]; const sg = Math.sign((R.hz ? y : x) - R.c) || 1; return R.hz ? [x, R.c + sg * R.w / 4] : [R.c + sg * R.w / 4, y]; }
const zmpPlace = (x, y) => ({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, name: jobName(x, y) });
function zmpNext(W, o, c, x, y) {   // the order's target moved on to (x, y): the ring, the arrow, the bar and its call follow
  o.from = zmpPlace(x, y); o.hold = 0; o.t = 0; if (c) { c.x = x; c.y = y; c.edges = cityCallEdge(x, y, c.kind) || c.edges; c.edge = c.edges[0]; } }
function zmpTo(W, o, L) {   // the last leg: to L — the destination of the bar and the GPS thread, its distance paid and timed as a pizza's
  const d = zawDef(o), dist = Math.round(Math.hypot(L.x - o.from.x, L.y - o.from.y)); o.to = { x: L.x, y: L.y, name: L.name }; o.dist += dist; o.lim += d.perB * dist;
  o.pay = Math.round(d.pay[0] + d.pay[1] * o.dist); o.st = 'transit'; o.tLoad = W.cycle; o.hold = 0; }
// ---- the finds: the nearest of the row's kind within ZAW.far b, else the town's own out of everyone's sight ZAW.near–ZAW.gen b off (as zawody.js zawGen)
const ZMPFIND = {
  kubel(W, d, V, o) { const me = V.st, b = zmpBin(W, me, 0, ZAW.far, []); if (!b) return null; const c = zmpCall(W, 'kubel', b.x, b.y, b); if (c) c.bin = b; return c; },
  sweep(W, d, V, o) { const me = V.st, c = (W.calls || []).filter((q) => q.kind === 'sweep' && !q.done && !q.job && zmpMess(W, q.x, q.y) >= 2
      && Math.hypot(q.x - me.x, q.y - me.y) <= ZAW.far && !(q.unit && q.unit.svc && q.unit.svc.phase === 'work'))
      .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.id - b.id)[0]; if (c) return c;
    const b = zmpBin(W, me, ZAW.near, ZAW.gen, []); if (!b || zmpSeen(W, b.x, b.y)) return null;   // (the town's: a bin knocked over out of sight, its rubbish in the road)
    const [lx, ly] = zmpRoad(b.x, b.y);
    for (let k = 0; k < ZMP.mess; k++) { const a = zmpR(W, b.x, b.y, k) * Math.PI * 2, r = 0.2 + zmpR(W, b.y, b.x, k) * 0.8; addProp(W, 'trash', lx + Math.sin(a) * r, ly + Math.cos(a) * r); }
    const n = zmpCall(W, 'sweep', lx, ly); if (n) n.gen = 1; return n; },
  peka(W, d, V, o) { const me = V.st, C = (W.cracks || []).filter((q) => !q.zmp && !q.reported && Math.hypot(q.x - me.x, q.y - me.y) <= ZAW.far);
    const L = C.map((q) => [q, C.filter((u) => Math.hypot(u.x - q.x, u.y - q.y) < CEM.cluster).length]).filter((q) => q[1] >= 2)
      .sort((a, b) => Math.hypot(a[0].x - me.x, a[0].y - me.y) - Math.hypot(b[0].x - me.x, b[0].y - me.y))[0];
    if (L) { const s = kitRingSpot(L[0].x, L[0].y); if (s) return zmpCall(W, 'peka', s.x, s.y); }
    const R = () => zmpR(W, W.cycle, o.id, me.x, me.y, R.k = (R.k || 0) + 1), s = cityPedSpot(W, R, me, ZAW.near, ZAW.gen, false); if (!s) return null;
    for (let k = 0; k < ZMP.crackN; k++) { const a = zmpR(W, s.x, s.y, k) * Math.PI * 2, r = 0.25 + zmpR(W, s.y, s.x, k) * 0.8, x = s.x + Math.sin(a) * r, y = s.y + Math.cos(a) * r;
      if (onPavement(x, y)) (W.cracks = W.cracks || []).push({ x, y, h: zmpR(W, x, y) * 180, t: W.cycle }); }   // (the slabs: cement.js crack, its heading by h32 — no world stream)
    const n = zmpCall(W, 'peka', s.x, s.y); if (n) n.gen = 1; return n; },
  przystanek(W, d, V, o) { const me = V.st, S = (W.stops || []).filter((s) => Math.hypot(s.x - me.x, s.y - me.y) <= ZAW.far * 2)
      .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.id - b.id);
    const s = S.find((q) => Math.hypot(q.x - me.x, q.y - me.y) > 6) || S[0]; if (!s) return null; const c = zmpCall(W, 'przystanek', s.x, s.y); if (!c) return null;
    c.stop = s.id; const n = W.peds.filter((p) => p.mode === 'busWait' && p.stop === s.id).length;   // (out of everyone's sight: people waiting there already)
    if (NEAR.out(W, s.px, s.py, 2)) for (let k = n; k < ZMP.pax[0] + 1; k++) { const p = newPed(W, s.px + s.nx * 0.9 + (k - 1) * 0.3 * s.ny, s.py + s.ny * 0.9 + (k - 1) * 0.3 * s.nx, 'busWait');
      p.stop = s.id; p.waitT = 0; }
    return c; } };
function zmpFind(W, d, V, o) { return ZMPFIND[d.zrodlo] ? ZMPFIND[d.zrodlo](W, d, V, o) : null; }   // zawody.js zawFind: a row with `find`
function zmpMess(W, x, y) { let n = 0; for (const m of messItems(W)) if (Math.hypot(m[0] - x, m[1] - y) < ZMP.messR) n++; return n; }   // (sweeper.js: what the brushes take)
const zmpStill = (V) => Math.abs(V.st.v) < JOBS.stopV;
// ---- the verbs (zawody.js ZAWV: (W, o, P, V, arg, d) → true done, a string failed, else on)
Object.assign(ZAWV, {
  kubly(W, o, P, V, a) { const c = zawCall(W, o); if (!c) return 'zgubiony'; const b = c.bin; if (!b || b.gone) return 'zgubiony';
    if (Math.hypot(V.st.x - b.x, V.st.y - b.y) > ZMP.near || !zmpStill(V)) { o.t = 0; return false; }
    if (!o.t) event(W, 'door', 'stój — ładowacze opróżniają kubeł', o.by); o.t = (o.t || 0) + 1; if (o.t < GARB.work) return false;
    kitBinEmpty(W, b); b.zmpT = W.cycle; o.n = (o.n || 0) + 1; (o.bins = o.bins || []).push(b); W.sfx.push({ type: 'knock', x: b.x, y: b.y });
    if (o.n < a.n) { const nb = zmpBin(W, b, ZMP.binR[0], ZMP.binR[1], o.bins); if (nb) { c.bin = nb; zmpNext(W, o, c, nb.x, nb.y);
      event(W, 'pick', `kubeł opróżniony (${o.n}/${a.n}) — jedź do następnego`, o.by); return false; } }
    c.done = true; const pl = zawPlaces(), Z = pl.zlom; if (Z) zmpTo(W, o, { x: Z.x, y: Z.y, name: 'wysypisko — ' + Z.name }); else o.to = { ...o.from };
    event(W, 'pick', `kubły opróżnione (${o.n}) — wieź śmieci na wysypisko`, o.by); return true; },
  wysyp(W, o, P, V) { if (o.st !== 'transit') o.st = 'transit'; if (!zawArrive(W, o, V, o.to)) return false; W.sfx.push({ type: 'knock', x: V.st.x, y: V.st.y }); return true; },
  zamiataj(W, o, P, V, a) { const c = zawCall(W, o); if (!c) return 'zgubiony'; if (o.s0 == null) o.s0 = W.swept || 0;
    if (Math.hypot(V.st.x - c.x, V.st.y - c.y) < ZMP.messR + 2) o.n = (W.swept || 0) - o.s0;
    if (zmpMess(W, c.x, c.y) > 0 && o.n < a.n) return false; if (!(o.n > 0)) return 'zgubiony'; c.done = true; return true; },
  naprawa(W, o, P, V, a) { const c = zawCall(W, o); if (!c) return 'zgubiony'; const J = W.roadJobs || (W.roadJobs = []);
    if (!o.road) { if (Math.hypot(V.st.x - c.x, V.st.y - c.y) > ZMP.near + 1 || !zmpStill(V)) return false; const s = kitRingSpot(c.x, c.y); if (!s) return 'zgubiony';
      const j = roadStart(W, [], s); if (!j) return 'zgubiony'; J.push(j); j.zmp = o.id; j.end = W.cycle + a.czas * CPS; o.road = j;   // (a town job near: yours beside it)
      event(W, 'door', 'ekipa drogowa stawia pachołki i kuje płyty — pilnuj, żeby nikt ich nie przejechał', o.by); return false; }
    const j = o.road; if (W.cycle < j.end) { if (j.done || !j.crew.some((p) => roadAlive(W, p))) { o.road = null; return 'zgineli'; } return false; }
    for (const q of W.cracks || []) if (Math.hypot(q.x - c.x, q.y - c.y) < CEM.cluster + 0.5) q.zmp = 1;
    W.cracks = (W.cracks || []).filter((q) => !q.zmp); if (!j.done) roadEnd(W, j); j.mended = true; o.road = null; c.done = true; return true; },   // (mended now, as townCracks)
  wsiadaj(W, o, P, V, a) { const c = zawCall(W, o), s = c && (W.stops || [])[c.stop]; if (!s) return 'zgubiony'; const [dx, dy] = doorOfBus(V);
    if (Math.hypot(dx - s.px, dy - s.py) > ZMP.busR || !zmpStill(V)) { o.t = 0; return false; }
    if (!o.t) { V.zmpDoor = W.cycle; let n = W.peds.filter((p) => p.mode === 'busWait' && p.stop === s.id).length;   // the doors open: the walkers by the stop come
      for (const p of W.peds) { if (n >= ZMP.pax[1]) break; if (p.mode !== 'walk' || p.crew || p.driver || p.role || p.dog || p.busk || p.zawSpr || p.lud
        || Math.hypot(p.x - s.px, p.y - s.py) > ZMP.wait) continue; request(W, p, 'busWait'); p.stop = s.id; p.waitT = 0; n++; }
    }
    V.zmpDoor = W.cycle; o.t = (o.t || 0) + 1;
    for (const p of W.peds) if (p.mode === 'busWait' && p.stop === s.id && o.t > 8) { request(W, p, 'board'); p.bus = V; }
    const left = W.peds.some((p) => (p.mode === 'busWait' && p.stop === s.id) || (p.mode === 'board' && p.bus === V));
    o.n = Math.max(o.n || 0, (V.pax || 0) - (o.pax0 ?? (o.pax0 = V.pax || 0)));
    if ((left || o.n < 1) && o.t < a.czas * CPS) return false; if (!(o.n > 0)) return 'pusto'; V.zmpDoor = -1;
    const S = (W.stops || []).filter((q) => q.id !== s.id).sort((p, q) => Math.hypot(p.x - s.x, p.y - s.y) - Math.hypot(q.x - s.x, q.y - s.y))[0]; c.done = true;
    if (!S) return 'zgubiony'; o.dest = S.id; zmpTo(W, o, { x: S.x, y: S.y, name: S.name ? 'przystanek ' + S.name : jobName(S.x, S.y) });
    event(W, 'pick', `${o.n} pasażerów w autobusie — wieź ich na przystanek ${S.name || ''}`.trim(), o.by); return true; },
  wysiadka(W, o, P, V) { const s = (W.stops || [])[o.dest]; if (!s) return 'zgubiony'; const [dx, dy] = doorOfBus(V);
    if (Math.hypot(dx - s.px, dy - s.py) > ZMP.busR || !zmpStill(V)) { o.hold = 0; return false; } if (++o.hold < ZAW.hold) return false;
    for (let k = 0; k < o.n; k++) { const a = Math.atan2(s.nx, s.ny) + (zmpR(W, o.id, k) - 0.5) * 2.1, r = 0.8 + zmpR(W, k, o.id) * 0.9, p = newPed(W, dx, dy, 'alight');
      p.tx = dx + Math.sin(a) * r; p.ty = dy + Math.cos(a) * r; p.timer = 160; }   // (out of the door in a fan, as stepTownStops)
    V.pax = Math.max(0, (V.pax || 0) - o.n); return true; } });
function zmpBusOpen(W, V) { return !!V && V.zmpDoor >= W.cycle - 1; }   // crowd.js: a player's bus at a stop on a job, its doors open
const ZMPT = (o) => ({ ...o, fail: 'zlecenie nieudane', quit: 'schodzisz ze zmiany — zlecenie wraca do miasta' });
const ZAWMPOROWS = [
  { id: 'smieciarka', name: 'kurs śmieciarki', veh: 'GARB', flag: 'garb', zrodlo: 'kubel', gdzie: 'śmieciarce', find: zmpFind,
    etapy: [{ jedz: 'cel' }, { kubly: { n: ZMP.bins } }, { wysyp: 'wysypisko' }], pay: [30, 0.6], za: 20, base: 4200, perB: 40, dowod: { kubly: 1 },
    txt: ZMPT({ title: 'Śmieciarka', offer: 'Śmieciarka — przyjmij kurs MPO: K', call: 'pełne kubły', gen: 'pełne kubły', take: 'jedź do kubła, stań przy nim',
      kubly: 'stań przy kuble — ładowacze go opróżnią', wysyp: 'wieź śmieci na wysypisko', go: 'wieź śmieci na wysypisko', done: 'śmieci na wysypisku',
      wreck: 'śmieciarka rozbita', ring: ['KUBEŁ', 'WYSYPISKO'] }),
    why: ZAWWHY({ zgubiony: 'kubła już nie ma' }),
    radio: ['MPO melduje: kubły opróżnione — {place}. Mieszkańcy po raz pierwszy od miesiąca otworzyli okna.',
      '{Place}: śmieciarka przejechała i zabrała wszystko. Prawie wszystko — kot uciekł w ostatniej chwili.'] },
  { id: 'zamiatarka', name: 'kurs zamiatarki', veh: 'SWEEP', flag: 'sweep', zrodlo: 'sweep', gdzie: 'zamiatarce', find: zmpFind,
    etapy: [{ jedz: 'cel' }, { zamiataj: { n: ZMP.swept } }], pay: [40, 1], base: 2400, perB: 40, dowod: { zamiecione: 1 },
    txt: ZMPT({ title: 'Zamiatarka', offer: 'Zamiatarka — przyjmij zlecenie sprzątania ulicy: K', call: 'bałagan na jezdni', gen: 'ktoś przewrócił kubeł — śmieci na jezdni',
      take: 'jedź do bałaganu', zamiataj: 'jedź po śmieciach — szczotki zbierają wszystko przed autem', done: 'ulica zamieciona', wreck: 'zamiatarka rozbita',
      ring: ['BAŁAGAN', 'BAŁAGAN'] }),
    why: ZAWWHY({ zgubiony: 'nie ma już czego zamiatać' }),
    radio: ['Zamiatarka posprzątała — {place}. Szczotki zebrały śmieci, szkło i coś, czego lepiej nie nazywać.',
      '{Place}: ulica lśni. Służby oczyszczania proszą, żeby jej znowu nie brudzić. Przynajmniej do jutra.'] },
  { id: 'walec', name: 'naprawa chodnika (ekipa drogowa)', veh: 'ROLLER', flag: 'roller', zrodlo: 'peka', gdzie: 'walcu ekipy drogowej', find: zmpFind,
    etapy: [{ jedz: 'cel' }, { naprawa: { czas: ZMP.fix } }], pay: [50, 1], base: 2600, perB: 40, dowod: { naprawione: 1 },
    txt: ZMPT({ title: 'Ekipa drogowa', offer: 'Walec ekipy drogowej — przyjmij zgłoszenie dziury: K', call: 'popękany chodnik', gen: 'płyty chodnika popękały',
      take: 'jedź do popękanego chodnika, stań przy nim', naprawa: 'stój — ekipa kuje i kładzie nowe płyty', done: 'chodnik naprawiony', wreck: 'walec rozbity',
      ring: ['DZIURA', 'DZIURA'] }),
    why: ZAWWHY({ zgubiony: 'chodnik już naprawiony', zgineli: 'ekipa drogowa nie przeżyła roboty' }),
    radio: ['Ekipa drogowa załatała chodnik — {place}. Robota trwała tylko kwadrans, co w tym mieście jest rekordem.',
      '{Place}: nowe płyty leżą. Pachołki zostały, bo nikt nie wie, czyje są.'] },
  { id: 'autobus', name: 'kurs autobusu', veh: 'BUS', flag: 'bus', zrodlo: 'przystanek', gdzie: 'autobusie', find: zmpFind,
    etapy: [{ jedz: 'cel' }, { wsiadaj: { czas: ZMP.door } }, { wysiadka: 'przystanek' }], pay: [20, 0.5], za: 15, base: 2400, perB: 40, dowod: { pasazerowie: 1 },
    txt: ZMPT({ title: 'Autobus', offer: 'Autobus — jedź na przystanek po pasażerów: K', call: 'ludzie czekają na przystanku', gen: 'ludzie czekają na przystanku',
      take: 'jedź na przystanek, stań drzwiami przy wiacie', wsiadaj: 'stój — drzwi otwarte, pasażerowie wsiadają', wysiadka: 'wieź ich na następny przystanek',
      done: 'pasażerowie wysiedli', wreck: 'autobus rozbity', ring: ['PRZYSTANEK', 'PRZYSTANEK'] }),
    why: ZAWWHY({ zgubiony: 'przystanku już nie ma', pusto: 'nikt nie wsiadł' }),
    radio: ['Autobus dowiózł pasażerów — {place}. Kierowca zatrzymał się na przystanku, co zdarza się w tej linii raz na rok.',
      '{Place}: kurs zakończony. Pasażerowie wysiedli w szoku, ale cali.'] }];
ZAWMPOROWS[2].live = ZAWMPOROWS[3].live = () => false;   // (zawody.js zawLive: only the row's own find picks their calls)
const zmpBoard = (id) => id === 'walec' ? () => !!(KIT && KIT.surface) : id === 'autobus' ? () => MAPCAP.busStop : () => true;   // (the roller: the board's kit; the bus: stops)
for (const d of ZAWMPOROWS) { const b = zmpBoard(d.id); d.plansze = ZAWBOARDS; d.gate = () => ZMP.on && ZAW.on && MAPCAP.city && MAPCAP.jobs && ZAWBOARDS.includes(MAPNOW.id) && b();
  JOBDEFS.push(d); ZAWIDS.push(d.id); }
