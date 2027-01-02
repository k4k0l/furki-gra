// @furki rank=1966 view
// furki — Z481 (OWN, P1, from Z464 / Z465 — Michał 27.12 18:16: his children „nie wiedziały, jak w to "się gra"”, „młody odpuścił w pierwszych
// 3 minutach”; zstart, D1295–D1299, to his veto): THE TUTORIAL — the first minutes taught by playing. It grows view_padhint.js's first goal (CEL:
// one big line with the keys of the hands in use, the arrow) into the steps of the game itself, each shown while it is not done:
//   solo:  get into a car → drive to the crate → smash it → make a mess till the police come → lose them (or the paint shop) → take an order (K)
//   with another person in the game (the network page, host and guest, or DWÓCH GRACZY): get into a car → drive to the other player — short.
// A step ends when it is done in the world (read from W, never written), or skipped (Backspace; the pad's d-pad ↓ solo; a tap or a click on
// the line; Esc → SAMOUCZEK on the network page too); a step done or skipped is never shown again (localStorage furki.samouczek.kroki), the
// whole once (furki.samouczek). The uncle (Wujek Zdzisiek, view_czat.js's window) says one line per step; the line's keys are the hands' own:
// the keys, the pad's buttons (Xbox / PlayStation, view_pad.js PADGLYPH) or the phone's buttons (view_mobui.js MOBBTN — WSIADAJ, STRZAŁ, ☰ →).
// The target of a step goes to the GPS (view_gps.js NAVSRC: the arrow round you with its distance, the thread on the corner map) — after the
// mission's own targets. After the tutorial, „co teraz?”: when you stand idle, one line in the feed (view_msgs.js msgSay) naming a real thing
// near you (a taxi rank, the pizzeria, the courier's booth, the ferry, a mode's start, the jetty…), its target on the GPS for a while, the
// next time another kind. Esc → SAMOUCZEK plays it again; the start screen's JAK GRAĆ too (keyCardAgain). Never on a ?test / ?scena page
// nor a headless one (padhPage): the golden traces and the probes see none of it. View layer only: reads W, never writes it.
const SAMK = { on: true, key: 'furki.samouczek', kroki: 'furki.samouczek.kroki', T: { zadyma: 75000, uciekaj: 150000, zlecenie: 180000 }, brawoT: 6000,
  idle: 15000, gap: 35000, hintT: 20000, near: 60, moved: 0.35, pieszo: 20, auto: 30, hands: 1000, creep: 0.01 };   // (v273g, D1689: pieszo — the rank further on foot: a car
// first; v275c, D1900: hands — the hands moved within it, ms: not idle — gas held against a wall is driving, samHands; creep b/c, D2807: under it, hands
// off, a car is standing — its automatic crept 0.07 b/s along a wall, 0.35 b every 5 s, and the idle line never came)
const SAMV = { cur: null, said: {}, t0: {}, done: null, shown: null, hint: null, hintAt: -1e9, idleAt: 0, idleP: null, k: 0, dWas: false, askAt: -1e9, wrapped: false,
  busted: false, chase: false, heldAt: null, handsAt: -1e9 };   // (v275c, D1900: handsAt — your own hands' last move: samHands)
const samNow = () => (typeof performance === 'object' ? performance.now() : 0);
const samHeld = (me) => !!(me && (me.dead || me.busted > 0 || (me.foot && me.foot.swim))) || (typeof MENU === 'object' && !!MENU && !!MENU.open);   // v273h (D1700):
// you swim, sit arrested, lie dead or the menu is open — the tutorial waits (no line, no arrow, its clocks stopped), then goes on (the probe: „wsiądź
// do auta” in the harbour, the order's step under ARESZTOWANY, the line over PAUZA)
function samHold(me, now) {   // the held time given back to the steps' clocks (SAMK.T) and the „Brawo” line's when the hold ends → held now
  const h = samHeld(me); if (h) { if (SAMV.heldAt == null) SAMV.heldAt = now; return true; } if (SAMV.heldAt == null) return false;
  const dt = now - SAMV.heldAt; SAMV.heldAt = null; for (const k of Object.keys(SAMV.t0)) SAMV.t0[k] += dt; if (CEL.st && CEL.st.fin) CEL.st.fin += dt; return false; }
const samNet = () => typeof TITLE === 'object' && !TITLE;   // the network page has no start screen (view_menu.js menuGdzie)
const samMob = () => typeof MOB === 'object' && !!MOB && !!MOB.on;
function samDone() {   // the steps done or skipped in this browser (a Set)
  if (SAMV.done) return SAMV.done; let L = []; try { L = JSON.parse(localStorage.getItem(SAMK.kroki) || '[]'); } catch (e) { L = []; }
  SAMV.done = new Set(Array.isArray(L) ? L : []); return SAMV.done; }
function samMark(id) { const D = samDone(); if (D.has(id)) return; D.add(id); try { localStorage.setItem(SAMK.kroki, JSON.stringify([...D])); } catch (e) { /* (no storage) */ } }
// ---- the hands' words: the phone's buttons; K and the skip for the keys (view_padhint.js padhKeyOf: the pad's names for the keys' player)
const SAMMOB = { A: 'WSIADAJ', X: 'STRZAŁ', B: 'SKOK', RT: 'gałka w górę', LT: 'gałka w dół', LS: 'gałka', START: '☰ → MENU', SELECT: '☰ → MAPA', R3: '☰ → ZLECENIE',
  POMIN: 'stuknij tutaj' };
const SAMKEY = { R3: 'K', POMIN: 'Backspace' };
if (typeof PADGLYPH === 'object') for (const f of Object.keys(PADGLYPH)) PADGLYPH[f].POMIN = 'krzyżak ↓';   // (the pad's skip, solo: its d-pad is free)
function samKeyOf(b, base) { return samMob() && SAMMOB[b] ? samQ(b) : SAMKEY[b] || base(b); }
function samQ(b) {   // v285f (D3003): in a car the order's button is on the surface (view_mobui.js mobQNow) — its own word, as WSIADAJ, not ☰ → ZLECENIE
  const q = b === 'R3' && typeof mobQNow === 'function' && typeof MOBQSLOWA === 'object' && MOBQSLOWA.on ? mobQNow() : null; return q && q.job ? 'ZLECENIE' : SAMMOB[b]; }
const samWord = (b) => (typeof padhPad === 'function' && padhPad() && typeof padGlyph === 'function' ? padGlyph(b) : samKeyOf(b, (x) => (typeof padhKeyOf === 'function' ? padhKeyOf(x) : x)));
// ---- the uncle's lines (Grube jak na weselu — not a kids' game, D251)
const SAMWUJ = {
  wsiadz: 'Dobra, młody. Pieszo to se możesz na pielgrzymkę. Wsiadaj do pierwszej lepszej bryki — właściciel i tak nie będzie protestował.',
  jedz: 'Widzisz strzałkę? Jedź za nią. Ludzie na pasach to nie przeszkoda, to punkty.',
  rozbij: 'Skrzynka! W środku coś do strzelania. Wjedź w nią z buta.',
  kradnij: 'Każda bryka w tym mieście jest twoja, młody. Podejdź do cudzej i wsiadaj — a jak właściciel siedzi w środku, wyciągniesz go za kudły.',
  zadyma: 'Za grzecznie tu. Narób dymu, aż przyjadą psy. Wujek nic nie widział.',
  uciekaj: 'Gwiazdki! Policja cię pokochała. Uciekaj — albo do lakierni: nowy kolor, nowy człowiek.',
  zlapany: 'Zgarnęli cię. Pierwszy raz? Wujek siedział trzy razy, jakoś żyje.',
  zgubiony: 'Zgubiłeś ich! Wujek dumny. Matce nie mów.',
  zlecenie: 'Koniec zabawy, czas zarobić. Taksówka i zlecenie — klient płaci, nawet jak dojedzie w kawałkach.',
  znajdz: 'Jest tu jeszcze {nick}. Jedź do niego — przywitaj się zderzakiem.',
  brawo: 'No, umiesz już wszystko, co trzeba. Reszta na mapie. Wujek idzie po flaszkę.',
  brawo2: 'No, znaleźliście się. Koniec czułości: kto kogo pierwszy rozsmaruje po asfalcie, temu wujek stawia oranżadę. Mało wam? W trybach są derby.',
  pomin: 'Nie chcesz? Twoja strata.' };
function samSay(id, me) {   // the uncle's line for step id, once per step and page — his window (view_czat.js), else the feed's strip
  if (SAMV.said[id]) return; SAMV.said[id] = true; let t = SAMWUJ[id]; if (!t) return;
  const O = typeof celOthers === 'function' && me ? celOthers(me)[0] : null; t = t.replace('{nick}', String((O && O.name) || 'drugi gracz').slice(0, 18));
  SAMV.lastSay = { id, text: t };
  if (typeof CZATV === 'object' && CZATV && Array.isArray(CZATV.winQ)) CZATV.winQ = CZATV.winQ.filter((it) => !(it.L && it.L.k === 'samouczek'));   // (a step done
  // fast: its line still queued behind the greeting is stale — the probe's first run: the window three steps behind)
  if (typeof czatWin === 'function' && typeof PERSONY === 'object' && typeof MG === 'object' && PERSONY[MG.persona]) { try { czatWin({ L: { who: 'mg', k: 'samouczek', n: 0, text: t } }); return; }
    catch (e) { /* (the window is not on this page: the strip) */ } }
  if (typeof msgSay === 'function' && me) msgSay(me, t, 'pick'); }
// ---- the steps
function samPlan(me) {   // the steps of this game, in order
  const two = typeof celOthers === 'function' && celOthers(me).length > 0;
  if (two) return ['wsiadz', 'znajdz'];   // (the network page and DWÓCH GRACZY: short — the other person is the point)
  const K = SAMKRAD.on ? ['kradnij'] : [];   // v276g (D2155): stealing a car, after the crate
  if (samNet()) return ['wsiadz', 'jedz', 'rozbij', ...K];   // (a network room still alone: the crate, then the line ends)
  return ['wsiadz', 'jedz', 'rozbij', ...K, 'zadyma', 'uciekaj', 'zlecenie']; }
// v276g (D2154; the newcomer's audit 30.12 item 2: on a phone „Rozwal skrzynkę” never done in 150 s — the step's crate was the NEAREST one, 0.85 b beside
// the car, while driving straight on opened another one at its bumper; the line said „albo strzel STRZAŁ” to a player holding fists): the crate in the
// car's way ahead is the step's (the nearest in a lane SAMSKRZ.lat b wide, within SAMSKRZ.r b), any crate near the start smashed ends the step, and the
// words are the hands' own — in a car „taranuj ją autem” with the gas (a gun that fires from a car: „albo strzel”), on foot „uderz pięścią” or
// „strzel” with a weapon. SAMSKRZ.on false: as v275. (The world's crates stay where the core puts them: no trace moves.)
const SAMSKRZ = { on: true, r: 12, ah: 0.3, lat: 0.45 };
// v276g (D2155; item 3: nobody taught stealing a car — you start in one): a step „Ukradnij auto” shown when you are on foot (you got out, the car is a
// wreck, its owner pulled you out); done once you got from foot into a car (any car: that is stealing here). Still in your first car when every other
// step is done: „wysiądź, podejdź do cudzego i wsiądź” before „Brawo”. SAMKRAD.on false: as v275
const SAMKRAD = { on: true, r: 30 };
const samDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function samCar(at) {   // the nearest parked car nobody sits in → { x, y } or null (the step „wsiądź”, and the order's way to a far rank)
  return samNearest(W.veh.filter((Q) => !Q.t.boat && Q.state === 'ok' && Q.st.v < 0.05 && !W.players.some((X) => X.car === Q)).map((Q) => ({ x: Q.st.x, y: Q.st.y })), at); }
function samNearest(L, at) { let best = null, bd = Infinity; for (const q of L || []) { const d = samDist(q, at); if (d < bd) { bd = d; best = q; } } return best; }
function samCrate(S, at, me) {   // the crate the step drives to (D2154: the one ahead, else the nearest; kept), or null — S.crateDone once it (or one near) is gone
  if (SAMSKRZ.on && S.crateW !== W) { S.crateW = W; S.crate = null; S.crates0 = null; }   // (D2154: a new world — the start screen's behind the menu was another
  // one: its crate's index pointed at a crate of the board just started — the probe's phone drove 120 s at the one beside the car)
  if (S.crateDone) return null; const C = W.crates || []; let q = S.crate != null ? C[S.crate] : null;
  const hit = SAMSKRZ.on && S.crates0 ? S.crates0.find((k) => C[k] && C[k].st !== 'crate') : undefined;   // (D2154: any crate near the start smashed)
  if (hit != null) { S.crate = hit; S.crateDone = true; return null; }
  if (q && q.st !== 'crate') { S.crateDone = true; return null; }
  if (!q) { const L = C.filter((x) => x.st === 'crate'); q = (SAMSKRZ.on && samAhead(L, at, me)) || samNearest(L, at); if (!q) { S.crateDone = true; return null; }
    S.crate = C.indexOf(q); if (SAMSKRZ.on) S.crates0 = C.map((x, k) => (x.st === 'crate' && samDist(x, at) <= SAMSKRZ.r ? k : -1)).filter((k) => k >= 0); }
  return q; }
function samAhead(L, at, me) {   // D2154: the nearest crate in the car's way ahead (a lane SAMSKRZ.lat b to each side, up to SAMSKRZ.r b) — on foot or none: null
  const V = me && !me.foot ? me.car : null; if (!V || !V.st) return null; const a = V.st.heading * Math.PI / 180, f = [Math.sin(a), Math.cos(a)]; let best = null, bd = Infinity;
  for (const q of L) { const dx = q.x - at.x, dy = q.y - at.y, ah = dx * f[0] + dy * f[1], lat = Math.abs(dx * f[1] - dy * f[0]);
    if (ah > SAMSKRZ.ah && ah < SAMSKRZ.r && lat < SAMSKRZ.lat && ah < bd) { bd = ah; best = q; } }
  return best; }
function samRozbij(me) {   // D2154: the crate step's words for the hands in use now
  if (!SAMSKRZ.on) return ['Rozwal skrzynkę: wjedź w nią albo strzel ', { b: 'X' }];
  if (!me.foot) return typeof carGun === 'function' && me.inv && carGun(me) ? ['Rozwal skrzynkę: wjedź w nią autem albo strzel ', { b: 'X' }]
    : ['Rozwal skrzynkę: taranuj ją autem — gaz: ', { b: 'RT' }];
  return me.weapon && me.inv && me.inv[me.weapon] > 0 ? ['Rozwal skrzynkę: strzel w nią ', { b: 'X' }] : ['Rozwal skrzynkę: podejdź i uderz pięścią ', { b: 'X' }]; }
const samPolice = () => !(typeof polOf === 'function' && polOf(W).max <= 0) && !(typeof MAPCAP === 'object' && MAPCAP && MAPCAP.police === false);
function samPlaces(kind) {   // the board's places of a kind (the whole map's list, view_mapa.js) — [{ x, y, name }]
  try { if (typeof mapaPlaces === 'function') return mapaPlaces().filter((p) => p.kind === kind); } catch (e) { /* (no map on this page) */ }
  if (kind === 'taxi' && typeof MAPCAP === 'object' && MAPCAP.city && CITY.ranks) return CITY.ranks.map((R) => ({ x: R.at[0], y: R.at[1], name: 'postój taxi' }));
  return []; }
function samJob(me) { return !!(W.jobs && W.jobs.list && W.jobs.list.some((q) => q.by === me.id && (q.st === 'taken' || q.st === 'transit'))); }
function samJobsHere() { return typeof JOBS === 'object' && !!JOBS && JOBS.on && typeof MAPCAP === 'object' && !!MAPCAP && !!(MAPCAP.jobs || MAPCAP.taxi); }
function samEval(id, me, S, at, now, last = false) {   // one step → 'done' | 'skip' (nothing to do here) | 'later' (not now — D2155) | { parts, to }
  const late = (k) => SAMK.T[k] && now - (SAMV.t0[k] || now) > SAMK.T[k];
  if (id === 'wsiadz') { if (!me.foot) return 'done'; const V = samCar(at);
    return { parts: ['Wsiądź do auta: podejdź i ', { b: 'A' }], to: V ? { x: V.x, y: V.y, lab: 'auto' } : null }; }
  if (id === 'kradnij') { if (S.stole) return 'done'; const V = samCar(at), to = V && samDist(V, at) <= SAMKRAD.r ? { x: V.x, y: V.y, lab: 'auto' } : null;   // (D2155)
    if (me.foot) return me.foot.swim ? 'later' : { parts: ['Ukradnij auto: podejdź do cudzego i wsiądź ', { b: 'A' }], to };
    const wy = samMob() ? ['Każde auto jest twoje: wysiądź (WYJDŹ), podejdź do cudzego i wsiądź ', { b: 'A' }]   // (a phone's door button reads WYJDŹ in a car)
      : ['Każde auto jest twoje: wysiądź ', { b: 'A' }, ', podejdź do cudzego i wsiądź ', { b: 'A' }];
    return last ? { parts: wy, to: null } : 'later'; }
  if (id === 'jedz' || id === 'rozbij') { const q = samCrate(S, at, me); if (!q) return S.crateDone && S.crate != null ? 'done' : 'skip';
    const d = samDist(q, at); if (id === 'jedz' && d <= CEL.near) return 'done';
    const V = me.foot && d > CEL.near && !(S.skip && S.skip.wsiadz) ? samCar(at) : null;   // v275f (D1926): on foot (arrested, killed, pulled out before the
    // crate; not one who skipped „wsiądź”) — a car first, as D1689
    if (V && samDist(V, at) <= SAMK.auto) return { parts: ['Skrzynkę rozwalisz autem — wsiądź: podejdź i ', { b: 'A' }], to: { x: V.x, y: V.y, lab: 'auto' } };
    return id === 'jedz' ? { parts: ['Jedź za strzałką: ', { b: 'RT' }, ' gaz, ', { b: 'LS' }, ' skręt'], to: { x: q.x, y: q.y, lab: 'skrzynka' } }
      : { parts: samRozbij(me), to: { x: q.x, y: q.y, lab: 'skrzynka' } }; }
  if (id === 'zadyma') { if (!samPolice()) return 'skip'; if ((me.wanted || 0) > 0) { SAMV.chase = true; return 'done'; } if (late(id)) return 'done';
    return { parts: ['Narób zadymy: rozjedź kogoś albo strzelaj ', { b: 'X' }, ', aż przyjedzie policja'], to: null }; }
  if (id === 'uciekaj') { if (!samPolice() || (!SAMV.chase && !(me.wanted > 0))) return 'skip'; if (me.busted) { SAMV.busted = true; return 'done'; }
    if (!(me.wanted > 0) || late(id)) return 'done'; const L = samNearest(samPlaces('lakiernia'), at);
    return { parts: [L ? 'Uciekaj! Zgub policję albo wjedź do lakierni' : 'Uciekaj! Zgub policję — gwiazdki zgasną'], to: L ? { x: L.x, y: L.y, lab: 'lakiernia' } : null }; }
  if (id === 'zlecenie') { if (!samJobsHere()) return 'skip'; if (samJob(me) || late(id)) return 'done';   // (too long: shown once, as done)
    if (!me.foot && typeof jobRole === 'function' && jobRole(me.car)) return { parts: ['Masz wóz do roboty — weź zlecenie: ', { b: 'R3' }], to: null };
    const R = samNearest(samPlaces('taxi'), at) || samNearest(samPlaces('pizza'), at); if (!R) return 'skip';
    const V = me.foot && samDist(R, at) > SAMK.pieszo ? samCar(at) : null;   // v273g (D1689): far on foot — a car first (the probe walked 60 b to the rank)
    if (V && samDist(V, at) <= SAMK.auto) return { parts: ['Zlecenie: postój taxi daleko — wsiądź do auta ', { b: 'A' }, ' i jedź za strzałką'], to: { x: V.x, y: V.y, lab: 'auto' } };
    return { parts: [me.foot ? 'Zlecenie: idź na postój taxi i wsiądź do taksówki ' : 'Zlecenie: jedź na postój taxi, przesiądź się do taksówki ', { b: 'A' }],
      to: { x: R.x, y: R.y, lab: 'taxi' } }; }
  if (id === 'znajdz') { const O = samNearest(celOthers(me).map((Q) => ({ ...posOf(W, Q), Q })), at); if (!O) return 'done';
    if (samDist(O, at) <= CEL.find) return 'done'; return { parts: [celName(O.Q)], to: { x: O.x, y: O.y, lab: O.Q.name || 'gracz' } }; }
  return 'skip'; }
const samTwo = (me) => typeof celOthers === 'function' && !!me && celOthers(me).length > 0;   // another person in this game (the room, DWÓCH GRACZY)
function samBrawo(two) {   // v275f (D1921): the last line — alone: the map; with another person (as it ended: S.two) the hook: hunt each other for frags, the modes
  if (!two) return ['Brawo! Dalej sam — ', { b: 'SELECT' }, ' mapa: co gdzie jest'];
  return ['Brawo! Teraz polujcie na siebie: ', { b: 'X' }, ' albo zderzak — liczą się fragi · tryby: ', samNet() ? (samMob() ? '☰ POKÓJ' : 'P (gospodarz)') : { b: 'START' }]; }
function samStep(me) {   // celStep's place (view_padhint.js drawCel calls it): the step now → { id, parts, to } or null (paused, or all done)
  const S = CEL.st, now = samNow(); if (!S || S.off) return null;
  if (SAMV.mode0 && SAMV.mode0(me)) return null;   // (a mode he plays has its own goal — the tutorial waits, as OBŁAWA's „zbierasz pieszo”: review of zpad)
  const held = samHeld(me); if (S.fin && held) return null;
  if (S.fin) { if (now - S.fin <= SAMK.brawoT) return { id: 'brawo', parts: samBrawo(S.two), to: null };
    S.ok = S.fin; S.off = true; return null; }
  const at = posOf(W, me), D = samDone(); let later = null;
  if (me.foot) S.footSeen = true; else if (S.footSeen) S.stole = true;   // v276g (D2155): from foot into a car — a car stolen
  const show = (id, r) => { if (SAMV.cur !== id) { SAMV.cur = id; samSay(id, me); }
    return { id, parts: samSkippable() ? [...r.parts, ' · pomiń: ', { b: 'POMIN' }] : r.parts, to: r.to }; };
  for (const id of samPlan(me)) { if (D.has(id) || (S.skip && S.skip[id])) continue; if (SAMV.t0[id] == null && !held) SAMV.t0[id] = now;
    const r = samEval(id, me, S, at, now);
    if (r === 'later') { if (!later) later = id; continue; }   // (D2155: not now — the next steps meanwhile; the last before „Brawo”)
    if (r === 'done') { samMark(id); if (id === 'jedz' && S.crateDone) samMark('rozbij'); if (id === 'uciekaj') samSay(SAMV.busted ? 'zlapany' : 'zgubiony', me); continue; }
    if (r === 'skip') { (S.skip || (S.skip = {}))[id] = true; continue; }   // (not on this board now: not marked — another game may have it)
    if (id === 'jedz' && r.to && samDist(r.to, at) <= CEL.near) continue;
    if (held) return null;   // (D1700: a step done meanwhile is marked — „Zgarnęli cię” — the next one waits till you are out)
    return show(id, r); }
  if (held) return null;
  if (later) { const r = samEval(later, me, S, at, now, true); if (r && typeof r === 'object') return show(later, r); if (r === 'done') samMark(later); else return null; }
  S.fin = now; S.two = samTwo(me); SAMV.cur = 'brawo'; samSay(S.two ? 'brawo2' : 'brawo', me); try { localStorage.setItem(SAMK.key, '1'); } catch (e) { /* (no storage) */ }
  return { id: 'brawo', parts: samBrawo(S.two), to: null }; }
function samSkip(why = 'klawisz') {   // the step on the line now: skipped (marked — never shown again)
  const S = CEL.st, id = SAMV.cur; if (!S || S.off || !id || id === 'brawo') return false; samMark(id); if (id === 'jedz') samMark('rozbij');
  (S.skip || (S.skip = {}))[id] = true; SAMV.said.pomin = false; samSay('pomin', typeof celMe === 'function' ? celMe() : null); SAMV.skipped = { id, why }; SAMV.cur = null; return true; }
function samAgain() {   // Esc → SAMOUCZEK, the start screen's JAK GRAĆ: from the first step again
  try { localStorage.removeItem(SAMK.key); localStorage.removeItem(SAMK.kroki); } catch (e) { /* (no storage) */ }
  SAMV.done = null; SAMV.cur = null; SAMV.said = {}; SAMV.t0 = {}; SAMV.chase = false; SAMV.busted = false; SAMV.hint = null; CEL.st = null; CEL.last = undefined; }
const samSkippable = () => !(typeof padhPad === 'function' && padhPad() && typeof padHumans === 'function' && padHumans());   // (the pad's ↓ is the quick chat then:
// Esc → SAMOUCZEK, the keys and a tap still skip)
const samUp = () => !!SAMV.shown && samNow() - SAMV.shownAt < 400 && SAMV.cur && SAMV.cur !== 'brawo';   // the line is on the screen now
// ---- „co teraz?”: after the tutorial, when you stand idle — one real thing near you
const SAMHK = [   // [kind, the line] — the kinds of the whole map's list (view_mapa_dane.js MAPAKIND, MAPAKIT, the modes' starts)
  ['taxi', () => `postój taxi: wsiądź do taksówki i ${samWord('R3')} — wozisz ludzi za kasę`], ['pizza', () => `pizzeria: auto pizzy i ${samWord('R3')} — rozwozisz na czas`],
  ['zp_kurier', () => `budka kuriera: ${samWord('A')} przy budce — gonisz kuriera z torbą kasy`], ['prom', () => 'prom: wjedź na pokład, gdy rampa jest w dole'],
  ['tryb', (p) => `${p.name || 'start trybu'}: wjedź w znak — mecz z botami`], ['pomost', () => `motorówka przy pomoście: ${samWord('A')} na nabrzeżu`],
  ['zp_ramp', () => 'skocznia: rozpędź się i leć'], ['zp_ice', () => 'furgonetka z lodami: wsiądź i trąb — ludzie pójdą za tobą jak gęsi'],
  ['stacja', (p) => `${p.name || 'stacja kolejki'}: pociągiem dookoła miasta`], ['wesole_miasteczko', () => 'wesołe miasteczko: dmuchany zamek wyrzuca w górę'],
  ['aquapark', () => 'zjeżdżalnia aquaparku: na górę schodami i plusk'], ['stadion', () => 'stadion: kibice, fala i hot-dogi'], ['boisko', () => 'boisko: chłopaki grają w piłę — wbij im gola'], ['klub', () => 'klub: nocą kolejka do bramkarza']];
function samHintPlaces(at) {   // [{ kind, x, y, name }] near you of the kinds above (the modes' starts: any trm_ kind)
  let L = []; try { L = typeof mapaPlaces === 'function' ? mapaPlaces() : []; } catch (e) { L = []; }
  L = L.map((p) => ({ ...p, kind: /^trm_/.test(p.kind) ? 'tryb' : p.kind }));
  if (W.ferry && typeof FX === 'object' && FX && typeof fxy === 'function') { const [x, y] = fxy(FX.w, W.ferry.y); L.push({ kind: 'prom', x, y, name: 'prom' }); }
  if (!L.some((p) => p.kind === 'taxi')) L = L.concat(samPlaces('taxi').map((p) => ({ ...p, kind: 'taxi' })));
  return L.filter((p) => SAMHK.some((h) => h[0] === p.kind) && samDist(p, at) <= SAMK.near * 4); }
function samHintPick(at) {   // the next kind in turn that has a place near you → { kind, x, y, text } (null: none) — the menu's modes every 4th time
  const L = samHintPlaces(at); SAMV.k++;
  if (SAMV.k % 4 === 0 && !samNet() && typeof TRYB === 'object' && TRYB && TRYB.on) {
    return { kind: 'tryby', text: `Co teraz? ${samWord('START')} → TRYBY: obława, gorący ziemniak, kurier — mecze z botami` }; }
  for (let i = 0; i < SAMHK.length; i++) { const [k, f] = SAMHK[(SAMV.k + i) % SAMHK.length], q = samNearest(L.filter((p) => p.kind === k), at); if (!q) continue;
    SAMV.k += i; return { kind: k, x: q.x, y: q.y, text: `Co teraz? ${f(q)} — strzałka prowadzi.` }; }
  return null; }
function samIdle(me, now) {   // after the tutorial: idle ≥ SAMK.idle ms (not moved SAMK.moved b), nothing going on → a hint, at most every SAMK.gap ms
  if (!(CEL.st && CEL.st.off) && !(SAMV.doneAll || samStored())) return; const at = posOf(W, me);
  const creep = !me.foot && !!me.car && Math.abs(me.car.st.v) < SAMK.creep;   // D2807: a car creeping on its own (the automatic's idle, along a wall) — he stands
  if (!SAMV.idleP || (!creep && samDist(SAMV.idleP, at) > SAMK.moved) || now - SAMV.handsAt < SAMK.hands) { SAMV.idleP = { x: at.x, y: at.y }; SAMV.idleAt = now; return; }
  if (SAMV.hint && now > SAMV.hint.until) SAMV.hint = null;
  const busy = me.dead || me.busted || (me.foot && me.foot.swim) || (me.wanted || 0) > 0 || samJob(me) || (SAMV.mode0 && SAMV.mode0(me)) || (typeof MENU === 'object' && MENU.open)
    || (typeof mapaIsOpen === 'function' && mapaIsOpen());
  if (busy || now - SAMV.idleAt < SAMK.idle || now - SAMV.hintAt < SAMK.gap) return;
  const h = samHintPick(at); SAMV.hintAt = now; SAMV.idleAt = now; if (!h) return; SAMV.hint = { ...h, until: now + SAMK.hintT };
  if (typeof msgSay === 'function') msgSay(me, h.text, 'pick'); SAMV.lastHint = h; }
function samStored() { try { return localStorage.getItem(SAMK.key) === '1'; } catch (e) { return false; } }
function samNav(Wx, P) {   // view_gps.js NAVSRC: the step's target while its line is up, else the idle hint's (after every mission's own)
  if (!Wx || (typeof celMe === 'function' && P !== celMe())) return null; const now = samNow();
  if (samUp() && SAMV.to) return { x: SAMV.to.x, y: SAMV.to.y, col: '#7dff7a', lab: SAMV.to.lab || 'cel', key: 'sam:' + SAMV.cur };
  if (SAMV.hint && SAMV.hint.x != null && now <= SAMV.hint.until) {
    return { x: SAMV.hint.x, y: SAMV.hint.y, col: '#9fe0a0', lab: SAMV.hint.kind === 'tryb' ? 'tryb' : 'co teraz', key: 'samh:' + SAMV.hint.kind }; }
  return null; }
// ---- the hands: Backspace, the pad's d-pad ↓ (solo), a tap or click on the line
function samPadSkip(now) {   // the pad's d-pad ↓ while the line is up — solo only (with another person it is the quick chat), never while the easy question is up
  const s = typeof PAD === 'object' && PAD.slots && PAD.slots[0] && PAD.slots[0].s, d = !!(s && s.b && s.b.DOWN > 0.5), was = SAMV.dWas; SAMV.dWas = d;
  const Q = typeof LATWE === 'object' && LATWE ? LATWE.pyt : null; if (Q && now - Q.t0 <= Q.T + 500) { SAMV.askAt = now; return; }
  if (d && !was && now - SAMV.askAt > 500 && samUp() && !(typeof padHumans === 'function' && padHumans())) samSkip('pad'); }
function samKey(e) {   // Backspace: skip the step on the line (not while typing, nor in the editor, the menu or the start screen)
  if (e.code !== 'Backspace' || e.repeat || !samUp()) return; const t = e.target || {};
  if (/INPUT|SELECT|TEXTAREA/.test(t.tagName || '') && t.type !== 'checkbox') return; if (typeof EDYTV === 'object' && EDYTV && EDYTV.on) return;
  if ((typeof MENU === 'object' && MENU.open) || (typeof TITLE === 'object' && TITLE && TITLE.shown)) return; if (e.preventDefault) e.preventDefault(); samSkip('klawisz'); }
function samPointer(e) {   // a tap or a click on the line: skip (the canvas's pixels from the page's; the stick's own touch never starts there)
  if (!samUp() || !SAMV.shown.box || typeof document !== 'object') return; const cv = document.getElementById && document.getElementById('world');
  if (!cv || !cv.getBoundingClientRect) return; const r = cv.getBoundingClientRect(), kx = cv.width / (r.width || 1), ky = cv.height / (r.height || 1);
  const x = (e.clientX - r.left) * kx, y = (e.clientY - r.top) * ky, B = SAMV.shown.box;
  if (x < B.x || x > B.x + B.w || y < B.y || y > B.y + B.h) return;
  if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); samSkip(e.pointerType === 'touch' ? 'dotyk' : 'klik'); }
// ---- into view_padhint.js's first goal, view_gps.js, the menu (once, at load: this module comes after them)
const SAMMAPA = { on: true };   // v276e (D2134; the newcomer's audit 30.12): the tutorial's line is not drawn over the whole map; false: as v275
function samWrap() {
  if (SAMV.wrapped || !SAMK.on || typeof celStep !== 'function' || typeof drawCel !== 'function') return false; SAMV.wrapped = true;
  CEL.key = SAMK.key; CEL.T = 3600000; SAMV.mode0 = typeof celMode === 'function' ? celMode : null; celMode = () => false;   // (a mode: waits, not off — samStep)
  celStep = samStep; const k0 = padhKeyOf; padhKeyOf = (b) => samKeyOf(b, k0);
  if (typeof celArrow === 'function' && typeof NAVSRC === 'object') { const a0 = celArrow; celArrow = (c, me, T) => { if (typeof drawNav !== 'function') a0(c, me, T); }; NAVSRC.push(samNav); }
  const d0 = drawCel; drawCel = (c) => { const was = CEL.last, now = samNow();
    if (samHold(typeof celMe === 'function' ? celMe() : null, now) && typeof MENU === 'object' && MENU && MENU.open) return;   // (D1700: nothing over PAUZA)
    if (SAMMAPA.on && typeof MAPA === 'object' && MAPA && MAPA.open) return;   // v276e (D2134): nor over the whole map (M) — it covered the place's description
    d0(c); const L = CEL.last !== was ? CEL.last : null;
    if (L) { SAMV.shown = L; SAMV.shownAt = now; const st = CEL.st && !CEL.st.off && SAMV.cur ? SAMV.lastStep : null; SAMV.to = st ? st.to : null; }
    if (CEL.st && CEL.st.off && CEL.st.fin) SAMV.doneAll = true;
    const me = typeof celMe === 'function' ? celMe() : null; if (!me || !padhPage() || padhWhen()) return; samPadSkip(now); samIdle(me, now); };
  const s0 = celStep; celStep = (me) => { const r = s0(me); SAMV.lastStep = r; return r; };
  if (typeof keyCardAgain === 'function') { const g0 = keyCardAgain; keyCardAgain = () => { g0(); samAgain(); }; }
  return true; }
function samMenuWrap() {   // Esc: SAMOUCZEK under JAK GRAĆ (solo and the network page, host and guest)
  if (SAMV.menu || typeof menuRows !== 'function') return false; SAMV.menu = true; const m0 = menuRows;
  menuRows = () => { const R = m0(); if (MENU.sub) return R; const i = R.findIndex((r) => r.t === 'JAK GRAĆ'); if (i < 0) return R;
    R.splice(i + 1, 0, { t: 'SAMOUCZEK', d: 'jak grać krok po kroku: wujek prowadzi od nowa — wsiądź, jedź, rozwal, ukradnij auto, uciekaj, zlecenie',
      run: () => { samAgain(); if (typeof menuClose === 'function') menuClose(); } }); return R; };
  return true; }
samWrap();
function samHands(c) {   // v275c (D1900): the first local player's controls of this frame (view_pad.js padHook) — gas, reverse or the wheel pressed: not idle,
  // wherever the car stands (wedged against a wall with the pedal down the place does not change, the hands do); the handbrake not (the phone's stick
  // holds a standing car on it, view_galka.js) — „co teraz?” is for hands at rest
  if (c && (c.throttle || c.back || c.steer)) SAMV.handsAt = samNow(); return c; }
if (typeof padHook === 'function') { const ph1 = padHook; padHook = function (c, k = 0, P = null, net = false, dt) { const o = ph1(c, k, P, net, dt); return k === 0 ? samHands(o) : o; }; }
if (typeof addEventListener === 'function' && typeof document === 'object') {
  addEventListener('load', samMenuWrap); addEventListener('keydown', samKey); addEventListener('pointerdown', samPointer, true); }
