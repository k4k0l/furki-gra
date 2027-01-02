// @furki rank=1026 core
// @furki export=CZAR,czarStep,czarIn,pijStep,pijWire,pijUnwire,czarOf,czarHour,czarSet
// @furki switch=MGCZAR url=mgczar default=on z=Z461 d=D961 v=v269 — MGCZAR=0: the game master as in round 1 of zmgmoc — no clock, no NPC attitude,
// @furki switch=MGCZAR — no screen effects, no drunk driving: those commands unknown to the model and the parser (the ops stay on the tape for a replay)
// @furki phase=czarIn | F0 po sterowaniu | oba | Z461 (zmgmoc, D963): pijany kierowca — sterowanie auta gracza opóźnione o N kroków (kolejka w graczu) i lekko bujane
// @furki phase=czarStep | F0 po sterowaniu | oba | Z461 (zmgmoc, D962): nastawienie ludzi i kierowców do gracza (wrogo — biją, wyzywają, taranują; strach — uciekają), koniec efektów po czasie
// furki — Z461 (Michał 27.12 14:04: „Wujek powinien jeszcze potrafić manipulować czasem by zmieniać porę dnia i oświetlenie. Powinien wpływać
// na zachowanie otoczenia - np. wszyscy NPC są wobec kogoś agresywni albo wszyscy od kogoś uciekają. Może jakieś efekty wizualne? Np. "halo
// trip" i dystorcja obrazu? Albo efekt pijanego kierowcy i samochód gracza reaguje z opóźnieniem?”; zmgmoc round 2, D961–D965, OWN). The game
// master's new hands — ops of the tape as mg_moc.js's (checked by the host, run at the step, recorded; a player's wish under his own pace, his
// own idea under the pace's class; each with its notice, all reversible and time-limited):
//   moc.czas      {h, dla}            — the clock jumped forward to hour h (W.dayOff: steps added to the cycle — dayclock.js hourOf; the light,
//                                       the lamps, the drivers' night follow; it flows on from there — a night lasts as the clock's, ≈ 6 min)
//   moc.nastawienie {dla, k, sek}     — for sek s everyone round a player: 'wrog' (walkers rush him with their fists and swear — brawl.js
//                                       startBrawl; up to 2 drivers ram him — VCTL 'czar'), 'strach' (walkers run from him — modes.js 'panic',
//                                       drivers near him steer away), 'zwykle' (over at once)
//   moc.efekt     {dla, e, sek}       — one player's screen for sek s: 'trip' (the colours turn, the picture waves), 'pijany' (double, blurred,
//                                       swaying) — W.moc.fx, to the guest in NETF 'mz' (view_czar.js draws it); 'koniec' ends it
//   moc.pijany    {dla, ms, sek}      — the player's car answers ms later (the queue P.pij: the host's step and the guest's prediction push his
//                                       keys in and take the ones N steps old — pijStep, the same function; town.mjs own[22] carries the queue)
//                                       and sways a little; with it his screen 'pijany'; ms 0 — sober at once
const CZAR = { on: CITYSW('mgczar', typeof FURKI_MGCZAR !== 'undefined' ? FURKI_MGCZAR : true), cps: 23,
  pory: { noc: 23, polnoc: 0, rano: 6, swit: 6, dzien: 12, poludnie: 12, wieczor: 19, zmierzch: 19 }, nast: ['wrog', 'strach', 'zwykle'], efekty: ['trip', 'pijany', 'koniec'],
  sek: { nast: [15, 120, 45], efekt: [10, 60, 30], pij: [15, 90, 45] }, ms: [150, 600, 350], every: 12, pedR: { wrog: 7, strach: 8 }, carR: { wrog: 12, strach: 6 },
  bij: 3, tar: 2, uc: 3, wyzwij: 69, tarT: 10 * 23,
  wyzwiska: ['przechodzień: „Ty łajzo, wynocha z osiedla!”', 'ktoś z tłumu: „To ten od wujka! Łapać go!”', 'babcia: „Ja ci dam, gówniarzu!”',
    'dresiarz: „Masz jakiś problem, kolego?!”', 'kierowca: „Rozjadę cię jak żabę!”', 'przechodzień: „Bij go, chłopaki!”'] };
Object.assign(RND, { CZAR: 98 });   // (rnd.js: its own stream — which walker, which line)
const czarF = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
const czarS = (W) => { const S = mocSt(W); if (!S.fx) Object.assign(S, { fx: {}, nast: {} }); return S; };   // (W.moc: run at the step, never sent but by NETF 'mz')
const czarHour = (W) => hourOf(Math.max(0, (W.cycle || 0)) + (W.dayOff || 0));   // (the hour the world shows — dayclock.js, with the uncle's jump)
function czarSet(W, h) {   // the clock forward to hour h (its first minute): W.dayOff in steps, kept under a day
  const now = czarHour(W), dh = ((h - Math.floor(now) + 24) % 24) - (now % 1) + 0.02, add = Math.round((dh < 0 ? dh + 24 : dh) * DAYCLOCK.hourC);
  W.dayOff = ((W.dayOff || 0) + add) % DAYCLOCK.dayC; W.hour = czarHour(W); }
const czarLive = (P) => !!P && !P.dead && !P.busted;
const czarCof = (a, undo) => !!(undo && a.prosba);   // (round 3: a player ending an effect, sobering, calming — never under the pace: all reversible at once)
const czarPora = (h) => (h >= 21 || h < 5 ? 'noc' : h < 9 ? 'rano' : h < 17 ? 'dzien' : 'wieczor');
Object.assign(MOC.klasy, { czas: 'S', nastawienie: 'S', efekt: 'S', pijany: 'S' }); MOC.inny.push('nastawienie', 'efekt', 'pijany'); MOC.odDla.push('czas');
Object.assign(MOC.protK, { czas: () => 'czas', nastawienie: (a) => 'n' + a.dla, efekt: (a) => 'e' + a.dla, pijany: (a) => 'e' + a.dla });
Object.assign(OPS, {
  'moc.czas': { args: { h: ['int', 0, 23], dla: ['player', true], ...czarF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `pora: ${a.h}:00`,
    check: (W, a) => (!CZAR.on ? 'wyłączone' : Math.floor(czarHour(W)) === a.h ? 'już jest ta godzina' : mocPace(W, a, 'czas')),
    run: (W, a) => { czarSet(W, a.h); mocNote(W, a, 'czas'); mocSay(W, a, 'moc_czas_' + czarPora(a.h), { h: a.h }); return null; } },
  'moc.nastawienie': { args: { dla: ['player', false], k: ['enum', CZAR.nast], sek: ['int', CZAR.sek.nast[0], CZAR.sek.nast[1]], od: ['player', true], ...czarF },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => `${mgNick(W, a.dla)}: ludzie ${a.k}`,
    check: (W, a) => { if (!CZAR.on) return 'wyłączone'; if (!czarLive(mocP(W, a.dla))) return 'gracza nie ma'; const N = W.moc && W.moc.nast && W.moc.nast[a.dla];
      if (a.k === 'zwykle' ? !N : N && N.k === a.k) return 'już tak jest'; return czarCof(a, a.k === 'zwykle') ? null : mocPace(W, a, 'nastawienie'); },
    run: (W, a) => { const S = czarS(W); if (a.k === 'zwykle') czarNastEnd(W, a.dla); else S.nast[a.dla] = { k: a.k, end: W.cycle + a.sek * CZAR.cps, c0: W.cycle };
      if (!czarCof(a, a.k === 'zwykle')) mocNote(W, a, 'nastawienie'); mocSay(W, a, 'moc_nast_' + a.k); return null; } },
  'moc.efekt': { args: { dla: ['player', false], e: ['enum', CZAR.efekty], sek: ['int', CZAR.sek.efekt[0], CZAR.sek.efekt[1]], od: ['player', true], ...czarF },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => `${mgNick(W, a.dla)}: ${a.e}`,
    check: (W, a) => { if (!CZAR.on) return 'wyłączone'; if (!czarLive(mocP(W, a.dla))) return 'gracza nie ma'; const F = W.moc && W.moc.fx && W.moc.fx[a.dla];
      if (a.e === 'koniec' ? !F : F && F.e === a.e) return 'już tak jest'; return czarCof(a, a.e === 'koniec') ? null : mocPace(W, a, 'efekt'); },
    run: (W, a) => { const S = czarS(W); if (a.e === 'koniec') delete S.fx[a.dla]; else S.fx[a.dla] = { e: a.e, end: W.cycle + a.sek * CZAR.cps };
      if (!czarCof(a, a.e === 'koniec')) mocNote(W, a, 'efekt'); mocSay(W, a, 'moc_efekt_' + a.e); return null; } },
  'moc.pijany': { args: { dla: ['player', false], ms: ['int', 0, CZAR.ms[1]], sek: ['int', CZAR.sek.pij[0], CZAR.sek.pij[1]], od: ['player', true], ...czarF },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => `${mgNick(W, a.dla)}: ${a.ms ? 'pijany ' + a.ms + ' ms' : 'trzeźwy'}`,
    check: (W, a) => { if (!CZAR.on) return 'wyłączone'; const P = mocP(W, a.dla); if (!czarLive(P)) return 'gracza nie ma'; if (P.bot) return 'bot nie pije';
      if (!a.ms && !P.pij) return 'już trzeźwy'; if (a.ms && a.ms < CZAR.ms[0]) return 'za mało'; if (a.ms && P.pij) return 'już tak jest';   // (round 3: no
      return czarCof(a, !a.ms) ? null : mocPace(W, a, 'pijany'); },   // extending by asking again — sober first)
    run: (W, a) => { const P = mocP(W, a.dla), S = czarS(W);
      if (!a.ms) { delete P.pij; if (S.fx[a.dla] && S.fx[a.dla].e === 'pijany') delete S.fx[a.dla]; }
      else { const n = Math.max(2, Math.min(16, Math.round(a.ms / (1000 / CZAR.cps)))), end = W.cycle + a.sek * CZAR.cps;
        P.pij = { n, q: P.pij ? P.pij.q.slice(-n) : [], k: P.pij ? P.pij.k : 0, end, ms: a.ms }; S.fx[a.dla] = { e: 'pijany', end }; }
      if (!czarCof(a, !a.ms)) mocNote(W, a, 'pijany'); mocSay(W, a, a.ms ? 'moc_pij_tak' : 'moc_pij_nie', { ms: a.ms }); return null; } } });
// ---- the drunk driver: one function for the host's step (czarIn) and the guest's prediction (predict.mjs stepCar) — the same queue, the same sway
const CZARSW = (k) => { const m = k % 46; return m < 3 ? 1 : m >= 23 && m < 26 ? -1 : 0; };   // (a nudge each way every 2 s while moving)
function pijStep(S, c, v) {   // S: { n, q, k }; c: this step's keys → the keys the car gets now (pushed in, the one n steps old out)
  S.q.push([c.throttle | 0, c.brake | 0, c.back | 0, c.steer | 0, c.drift | 0, c.pedal == null ? -1 : Math.round(c.pedal * 100)]);   // (the handbrake and a touch
  const d = S.q.length > S.n ? S.q.shift() : [0, 0, 0, 0, 0, -1]; S.k++; const sw = Math.abs(v || 0) > 0.04 ? CZARSW(S.k) : 0;   // stick's pedal late too)
  return { ...c, throttle: d[0], brake: d[1], back: d[2], steer: Math.max(-1, Math.min(1, d[3] + sw)), drift: d[4], pedal: d[5] >= 0 ? d[5] / 100 : undefined }; }
function czarIn(W, P, c) {   // sim.js tick after playerIn: a drunk player's car — the delayed keys (on foot: his keys as they are)
  if (!P.pij || P.bot || P.foot || !P.car || !c) return c; return pijStep(P.pij, c, P.car.st.v); }
const pijWire = (P) => (P && P.pij && !P.foot && P.car ? [P.pij.n, P.pij.k, P.pij.q.flat()] : 0);   // town.mjs own[22] (0: sober — the frame as before)
const pijUnwire = (w) => { if (!Array.isArray(w) || !Number.isInteger(w[0])) return null; const f = Array.isArray(w[2]) ? w[2] : [], q = [];
  for (let k = 0; k + 5 < f.length && q.length < 16; k += 6) q.push([f[k] | 0, f[k + 1] | 0, f[k + 2] | 0, f[k + 3] | 0, f[k + 4] | 0, Number.isInteger(f[k + 5]) ? f[k + 5] : -1]);
  return { n: Math.max(2, Math.min(16, w[0])), k: w[1] | 0, q }; };
// ---- the people and the drivers round a player (every CZAR.every steps), the ends
function czarNastEnd(W, id) {   // the attitude over: the walkers it set on him give up, the drivers go back to their lanes (VCTL 'rejoin')
  if (W.moc && W.moc.nast) delete W.moc.nast[id];
  for (const p of W.peds) if (p.czar === id) { p.czar = null; if (p.mode === 'brawl' && p.brawlAt === id) p.timer = 1; }
  for (const V of W.veh) if (V.czar && V.czar.pid === id) V.czar = null; }
const czarPedOk = (p) => !p.dog && !p.role && !p.cop && !p.scoot && !p.def && !p.lud && p.mode !== 'dead' && p.mode !== 'gone';
const czarCarOk = (W, V) => V.ai && !V.cop && !V.t.boat && !V.t.bus && !V.t.police && V.state === 'ok' && !V.svc && !V.drag && !V.farm && !V.roller && V.sinkT == null
  && !W.players.some((Q) => Q.car === V);
function czarNast(W, P, N) {   // one look: who rushes him or runs from him now
  const at = posOf(W, P), k = N.k, R = CZAR.pedR[k], near = W.peds.filter((p) => czarPedOk(p) && Math.hypot(p.x - at.x, p.y - at.y) < R);
  if (k === 'wrog') { let n = near.filter((p) => p.mode === 'brawl' && p.brawlAt === P.id).length;
    for (const p of near.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))) { if (n >= CZAR.bij) break;
      if (p.mode === 'brawl' || !AVENGE.join.has(p.mode)) continue; startBrawl(W, p, P); if (p.mode === 'brawl') { p.czar = P.id; n++; } }
    if ((W.cycle - N.c0) % CZAR.wyzwij < CZAR.every) event(W, 'hit', CZAR.wyzwiska[h32(RND.CZAR, W.seed | 0, W.cycle, P.id) % CZAR.wyzwiska.length], P.id); }
  else for (const p of near) { if (p.mode !== 'panic' && !SCARED.has(p.mode)) continue; if (p.mode !== 'panic') { if (p.mate) p.mate.mate = null; p.mate = null; p.look = null;
    modeKeep(W, p); request(W, p, 'panic'); } p.from = [at.x, at.y]; p.timer = Math.max(p.timer || 0, 2 * CZAR.every + 4); p.czar = P.id; }
  const mine = W.veh.filter((V) => V.czar && V.czar.pid === P.id).length, cap = k === 'wrog' ? CZAR.tar : CZAR.uc; if (mine >= cap) return;
  const dd = (V) => Math.hypot(V.st.x - at.x, V.st.y - at.y), cars = W.veh.filter((V) => !V.czar && czarCarOk(W, V) && dd(V) < CZAR.carR[k] && (k !== 'wrog' || dd(V) > 3))
    .sort((a, b) => dd(a) - dd(b)).slice(0, cap - mine);   // (a rammer from 3 b off at least — room to pick up speed)
  for (const V of cars) { if (V.ai.lock) lockDrop(W, V); if (!V.ai.rejoin) V.ai.rejoin = rejoinPlan(V); V.czar = { pid: P.id, k, end: Math.min(N.end, W.cycle + CZAR.tarT) }; } }
function czarStep(W) {   // sim.js tick: the ends of the effects, the attitudes' look
  if (!CZAR.on || !W.moc) return; const S = W.moc; if (typeof wladzaStep === 'function') wladzaStep(W);   // (v275n, D1981: the raids, the geese, the clock — mg_wladza.js)
  if (typeof wl2Step === 'function') wl2Step(W);   // (v275r, D2011: the festival, the street, the cows, the race — mg_wladza2.js)
  if (typeof olejStep === 'function') olejStep(W);   // (v275s, D2020: the uncle's oil — mg_olej.js)
  if (S.fx) for (const id of Object.keys(S.fx)) if (S.fx[id].end <= W.cycle || !mocP(W, +id)) { const e = S.fx[id].e; delete S.fx[id];
    if (mocP(W, +id)) event(W, 'door', e === 'trip' ? 'Trip mija. Kolory wracają.' : 'Obraz wraca do normy.', +id); }
  for (const P of W.players) if (P.pij && P.pij.end <= W.cycle) { delete P.pij; event(W, 'door', 'Wytrzeźwiałeś. Auto słucha od razu.', P.id); }
  if (!S.nast) return; for (const id of Object.keys(S.nast)) { const N = S.nast[id], P = mocP(W, +id);
    if (!P || N.end <= W.cycle) { czarNastEnd(W, +id); if (P) event(W, 'door', 'Ludzie się uspokoili.', P.id); continue; }
    if (czarLive(P) && (W.cycle - N.c0) % CZAR.every === 0) czarNast(W, P, N); } }
function czarDrive(W, V) {   // VCTL 'czar': a driver at the player (wrog — full gas at him) or away from him (strach)
  const P = mocP(W, V.czar.pid); if (!P || V.czar.end <= W.cycle) return { throttle: 0, brake: 1, steer: 0, back: 0 }; const at = posOf(W, P);
  const want = Math.atan2(at.x - V.st.x, at.y - V.st.y) / D2R + (V.czar.k === 'strach' ? 180 : 0), d = ((want - V.st.heading) % 360 + 540) % 360 - 180;
  const steer = Math.abs(d) < 6 ? 0 : d > 0 ? 1 : -1;
  return { throttle: V.st.v < (V.czar.k === 'wrog' ? 0.3 : 0.24) ? 1 : 0, brake: 0, steer, back: 0 }; }
VCTL.def('czar', { rank: 5, is: (W, V) => !!(V.czar && V.ai && V.czar.end > W.cycle), control: czarDrive });   // (before 'rejoin': over — it drives back)
// ---- what the guest is told: the clock's jump (shared) and each player's effects (shared — the other's screen is shown nowhere, the HUD says it)
NETF.add({ key: 'dz', at: 'shared', of: (W) => (W.dayOff ? W.dayOff : null), send: (out) => out || 0, apply: (W, d) => { W.dayOff = Number.isFinite(d) ? d : 0; } });
const CZARE = { trip: 1, pijany: 2 }, CZARN = { wrog: 1, strach: 2 };
NETF.add({ key: 'mz', at: 'shared', on: (W) => !!(W.moc && W.moc.fx), always: true, of: (W) => { const S = W.moc, out = [];
    for (const P of W.players) { const F = S.fx[P.id], N = S.nast[P.id]; if (!F && !N && !P.pij) continue;
      out.push([P.id, F ? CZARE[F.e] : 0, F ? Math.max(0, F.end - W.cycle) : 0, N ? CZARN[N.k] : 0, N ? Math.max(0, N.end - W.cycle) : 0, P.pij ? P.pij.ms : 0]); }
    return out; }, sig: (out) => JSON.stringify(out.map((r) => [r[0], r[1], r[3], r[5]])),
  apply: (W, d) => { if (!Array.isArray(d)) return; const m = {}; for (const r of d.slice(0, 8)) if (Array.isArray(r) && Number.isInteger(r[0]))
    m[r[0]] = { e: r[1] === 1 ? 'trip' : r[1] === 2 ? 'pijany' : null, end: W.cycle + (r[2] | 0), nk: r[3] === 1 ? 'wrog' : r[3] === 2 ? 'strach' : null,
      nend: W.cycle + (r[4] | 0), ms: r[5] | 0 }; W.netCzar = m; } });
function czarOf(W, id) {   // for the picture: { e, end, nk, nend, ms } of a player — the host's live state, a guest's from the frame
  if (W.moc && W.moc.fx) { const F = W.moc.fx[id], N = W.moc.nast[id], P = mocP(W, id);
    return F || N || (P && P.pij) ? { e: F ? F.e : null, end: F ? F.end : 0, nk: N ? N.k : null, nend: N ? N.end : 0, ms: P && P.pij ? P.pij.ms : 0 } : null; }
  return (W.netCzar && W.netCzar[id]) || null; }
// ---- the model's commands and the parser's rows (mg_moc.js mocCmds / mocParse); the catalog in the prompt with an example each
const czarSek = (o, r) => (Number.isInteger(o.sek) ? Math.max(r[0], Math.min(r[1], o.sek)) : r[2]);
const czarTxt = (t, F) => (typeof t === 'string' ? mocTekst(t, F) : null);
const CZARPT = { noc: / (noc|nocy|noca|ciemno|ciemnosc|sciemnij) /, polnoc: / (polnoc|polnocy) /, rano: / (rano|ranek|rana|swit|switu|poranek) /,
  dzien: / (dzien|dnia|jasno|rozjasnij|poludnie|poludnia) /, wieczor: / (wieczor|wieczora|wieczorem|zmierzch|zmierzchu|zachod) / };
if (CZAR.on) {
  Object.assign(MOCK, {
    czas: (W, o, R, txt) => { let h = Number.isInteger(o.godzina) ? o.godzina : null; const p = mocNick(String(o.pora ?? o.rodzaj ?? o.id ?? ''));
      if (h == null && CZAR.pory[p] != null) h = CZAR.pory[p]; if (h == null && o.pora == null && o.godzina == null) { const t = czarTxt(o.tekst, CZARPT); if (t) h = CZAR.pory[t]; }
      if (h == null || h < 0 || h > 23) return 'zła pora'; return [{ op: 'moc.czas', a: { h, dla: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt) } }]; },
    nastawienie: (W, o, R, txt) => { const k = mocEnum(o.rodzaj ?? o.k ?? o.nastawienie ?? o.id, CZAR.nast, { agresja: 'wrog', agresywni: 'wrog', atak: 'wrog', wrogo: 'wrog',
      bija: 'wrog', wrogie: 'wrog', ucieczka: 'strach', uciekaja: 'strach', boja: 'strach', normalnie: 'zwykle', spokoj: 'zwykle', koniec: 'zwykle' }); if (!k) return 'złe nastawienie';
      const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz'; const sek = czarSek(o, CZAR.sek.nast);
      return L.map((id, j) => ({ op: 'moc.nastawienie', a: { dla: id, k, sek, od: R && R.kind === 'czat' && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt || j) } })); },
    efekt: (W, o, R, txt) => { const e = mocEnum(o.rodzaj ?? o.efekt ?? o.id, CZAR.efekty, { halo: 'trip', halucynacje: 'trip', dystorsja: 'trip', odlot: 'trip', grzyby: 'trip',
      psychodelik: 'trip', pijak: 'pijany', podwojny: 'pijany', rozmazany: 'pijany', stop: 'koniec', brak: 'koniec', normalny: 'koniec' }); if (!e) return 'zły efekt';
      const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz'; const sek = czarSek(o, CZAR.sek.efekt);
      return L.map((id, j) => ({ op: 'moc.efekt', a: { dla: id, e, sek, od: R && R.kind === 'czat' && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt || j) } })); },
    upij: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
      const ms = o.trzezwy === true || o.ms === 0 ? 0 : Number.isInteger(o.ms) ? Math.max(CZAR.ms[0], Math.min(CZAR.ms[1], o.ms)) : CZAR.ms[2], sek = czarSek(o, CZAR.sek.pij);
      return L.map((id, j) => ({ op: 'moc.pijany', a: { dla: id, ms, sek, od: R && R.kind === 'czat' && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt || j) } })); } });
  Object.assign(MOCKOM, { pora: 'czas', zegar: 'czas', godzina: 'czas', noc: 'czas', npc: 'nastawienie', ludzie: 'nastawienie', trip: 'efekt', obraz: 'efekt',
    pijany: 'upij', pijak: 'upij', wodka: 'upij', trzezwy: 'upij' });
  if (typeof MGM === 'object' && MOC.on) { for (const k of ['czas', 'nastawienie', 'efekt', 'upij', 'pora', 'zegar', 'godzina', 'noc', 'npc', 'ludzie', 'trip', 'obraz',
    'pijany', 'pijak', 'wodka', 'trzezwy']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' MOC NAD ŚWIATEM: "czas" {"pora": "noc"|"rano"|"dzien"|"wieczor"} albo {"godzina": 0–23} — przewija zegar, światło idzie za nim'
      + ' (np. „wujku zrób noc” → {"komenda": "czas", "pora": "noc", "tekst": "…"}); "nastawienie" {"gracz", "rodzaj": "wrog"|"strach"|"zwykle", "sek"?: 15–120}'
      + ' — wszyscy ludzie i kierowcy wokół gracza: wrog — biją go, wyzywają, taranują; strach — uciekają przed nim (np. „niech wszyscy uciekają przed gracz 2” →'
      + ' {"komenda": "nastawienie", "gracz": "gracz 2", "rodzaj": "strach"}); "efekt" {"gracz", "rodzaj": "trip"|"pijany"|"koniec", "sek"?: 10–60} — obraz na'
      + ' ekranie gracza: trip — kolory i fale, pijany — podwójnie i rozmazane (np. „daj mi tripa” → {"komenda": "efekt", "gracz": "ja", "rodzaj": "trip"});'
      + ' "upij" {"gracz", "ms"?: 150–600, "sek"?: 15–90} — pijany kierowca: jego auto reaguje z opóźnieniem i się buja, "ms": 0 — trzeźwy'
      + ' (np. „upij syna” → {"komenda": "upij", "gracz": nick syna}). Wszystko mija samo po "sek".'
      + ' Ludzie NA kogoś to "nastawienie" "wrog", nie "zdarzenie" (np. „napuść ludzi na gracz 1”, „niech wszyscy biją syna” → {"komenda": "nastawienie",'
      + ' "gracz": "gracz 1", "rodzaj": "wrog"}); "zdarzenie" "horda" tylko, gdy proszą o zombie.'); }
  const LUD = /^(wszyscy|wszystkich|wszystkim|ludzie|ludzi|przechodnie|npc|kierowcy|miasto|tlum|kazdy|kazdego|nikt|nikogo)$/;
  // round 3 (reviews of a929cf52, D966): each row tied to ITS verb — the clock only as the object of zrób/ustaw/przewiń/włącz („zrób noc”, „przewiń do
  // rana”, „niech będzie noc”), never an adverbial („daj mi pistolet na noc”, „zrób wyścig w nocy”, „zamień mnie w zombie na noc” — the base rows'
  // weapon, race, zombie); „wyłącz/przestań z/zabierz tę noc” → day; the drink only with a drinking verb („upij”, „schlej”), never „pijak” or
  // „wódka” alone („nasłij policję na tego pijaka”, „daj kasę na wódkę”); a stop or a negation reverses — „przestań nas upijać” sober,
  // „niech nikt nie ucieka”, „niech ludzie przestaną mnie bić” → 'zwykle'. The parse gets the clause from its request verb on (mg_moc.js mocZad).
  const PORA = { noc: 'noc|nocke|nocka|ciemno|ciemnosc', polnoc: 'polnoc', rano: 'rano|ranek|swit|poranek', dzien: 'dzien|jasno|poludnie', wieczor: 'wieczor|zmierzch|wieczorek' };
  const PORA2 = { noc: 'nocy', polnoc: 'polnocy', rano: 'rana|switu|poranka', dzien: 'dnia|poludnia', wieczor: 'wieczora|zmierzchu' };   // (after „do”, „na” only)
  const poraRe = (k) => `(?:${PORA[k]}|(?:do|na) (?:${PORA2[k]}))`, NIE = / (nie|nikt|nikogo|przesta\w*|koniec|stop|dosc|zostaw\w*|odczep\w*|uspok\w*|normaln\w*|odpus\w*) /;
  const czasNa = (s) => Object.keys(PORA).find((k) => new RegExp(`^ (?:zrob|ustaw|przewin|przestaw|wlacz)\\w* (?:mi |nam )?(?:na |do )?(?:${PORA[k]}|${PORA2[k]}) `).test(s)
    || new RegExp(`^ (?:zrob|ustaw|przewin|przestaw|wlacz)\\w* (?:mi |nam )?${poraRe(k)} `).test(s) || new RegExp(` niech (?:bedzie|sie zrobi|zrobi sie|nastanie) ${poraRe(k)} `).test(s));
  const czasOff = (s) => (/^ (?:wylacz|zabierz|przestan|koniec|stop|zakoncz|odwolaj|dosc|skoncz|cofnij)\w* (?:z |ze )?(?:te |ta |tej |tym |tego |ten )?(?:noc|nocy|noca|nocke|ciemno|ciemnosc) /.test(s)
    ? 'dzien' : /^ (?:wylacz|zabierz|przestan|koniec|stop|zakoncz|dosc|skoncz)\w* (?:z |ze )?(?:te |ta |ten |tym |tego )?(?:dzien|dnia|dniem|jasno|jasnosc) /.test(s) ? 'noc' : null);
  MOC.parse.push(({ W, s, w, has, kto, Q }) => {   // → a command of the four, or null (the base parser goes on)
    const tgt = () => (kto != null ? kto : mocWho(W, w.filter((x) => !LUD.test(x)), Q)) || 'ja', end = / (zabierz|koniec|wylacz|stop|cofnij|przesta\w*|zakoncz|odwolaj|dosc) /;
    if (has(/ (wytrzezw|otrzezw)\w* /)) return { komenda: 'upij', ms: 0, gracz: tgt() };
    if (has(/ (upij|schlej|nachlej)\w* /) || has(/ (zrob|niech)\w* (\w+ )?(pijan|nawalon|narabn)\w* /)) return { komenda: 'upij', ms: has(end) ? 0 : undefined, gracz: tgt() };
    if (has(/ (trip|tripa|tripem|tripy|halucyn\w*|odlot\w*|dystors\w*|psychodel\w*) /)) return { komenda: 'efekt', rodzaj: has(end) ? 'koniec' : 'trip', gracz: tgt() };
    const lud = w.some((x) => LUD.test(x)) || w[0] === 'niech' || w[0] === 'napusc', wr = has(/ (atak|rzuc\w* sie|bij|bic|pobi|nienawidz|wrog|agresyw|wkurz|napad|tluk|lincz|wyzyw|taran|rozjad|napusc)/);
    const uc = has(/ (uciek|bal|boj|strach|przeraz|omijaj|zwiew|spierdal|unikaj)/);
    if (lud && (has(/ (uspok|normaln|odpus)/) || ((wr || uc) && has(NIE)))) return { komenda: 'nastawienie', rodzaj: 'zwykle', gracz: tgt() };
    if (lud && (wr || uc)) return { komenda: 'nastawienie', rodzaj: uc && !wr ? 'strach' : 'wrog', gracz: tgt() };
    const off = czasOff(s); if (off) return { komenda: 'czas', pora: off };
    const t = czasNa(s); if (t) return { komenda: 'czas', pora: t };
    if (/^ (sciemnij|rozjasnij)( (troche|niebo|swiat|miasto|wszystko))? $/.test(s)) return { komenda: 'czas', pora: w[0] === 'sciemnij' ? 'noc' : 'dzien' };
    return null; });
  MOC.goly.push('(?:zrob|ustaw|wlacz) (?:noc|dzien|rano|wieczor|poludnie|polnoc)', '(?:przewin|przestaw)(?: na| do)? (?:noc|nocy|dzien|dnia|rano|rana|wieczor|wieczora|poludnie|poludnia|polnoc|polnocy)',
    'upij @', '(?:wytrzezwij|otrzezwij) @', 'napusc (?:ludzi|wszystkich|tlum|przechodniow|miasto) na @');   // (D966: its bare shapes — mg_moc.js mocGoly)
  Object.assign(MOC.lim, { czas: 60 }); MOC.limK.czas = () => 'czas'; }   // (round 3: the clock once a minute for each player — „noc”/„dzień” every 4 s flipped
// the light on both screens)
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the notices ({nick}: the one it is about)
  moc_czas_noc: ['Wujek zgasił słońce. Noc — latarki w dłoń, chłopaki.', 'Noc, proszę bardzo. Po ciemku to dopiero będzie zabawa.'],
  moc_czas_dzien: ['Wujek przewinął zegar — jasno jak w południe.', 'Dzień dobry! Słoneczko świeci, wujek ma kaca.'],
  moc_czas_rano: ['Świt. Kogut pieje, sąsiad wierci. Rano jak co dzień.'], moc_czas_wieczor: ['Wieczór. Złota godzina — jak na weselu przed oczepinami.'],
  moc_nast_wrog: ['Całe miasto nienawidzi {nick}. Ludzie z pięściami, kierowcy z gazem w podłodze.', 'Wujek puścił plotkę o {nick}. Teraz każdy chce mu przyłożyć.'],
  moc_nast_strach: ['Wszyscy uciekają przed {nick}. Śmierdzi, czy co?', 'Ludzie zwiewają na widok {nick}. Wujek powiedział, że gryzie.'],
  moc_nast_zwykle: ['Ludzie się uspokoili. {nick}, masz szczęście.'],
  moc_efekt_trip: ['{nick} ma tripa. Kolory, fale — wujek nic nie dosypał. Prawie nic.', 'Halo trip dla {nick}! Grzybki z działki u Zenka.'],
  moc_efekt_pijany: ['{nick} widzi podwójnie. Zdrowie wujka!'], moc_efekt_koniec: ['{nick} znowu widzi normalnie. Szkoda.'],
  moc_pij_tak: ['{nick} upity jak na weselu. Auto słucha z opóźnieniem, {ms} milisekund. Na zdrowie!', 'Wujek polał {nick} bimberku. Kierownica żyje teraz własnym życiem.'],
  moc_pij_nie: ['{nick} trzeźwy. Wujek zabrał flaszkę.'] });
