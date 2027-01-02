// @furki rank=1044 core
// @furki export=KANWEJ,kanDoor,kanPryNear,kanStep,kanAt,kanDown
// @furki switch=KANWEJ url=kanwej default=on z=Z497 d=D2480,D2481 v=v281 — KANWEJ=0: into the sewer only by a manhole a crew opened
// @furki switch=KANWEJ — (Z239, v280): at a closed one the door key does nothing, a passing car within reach takes the key first, no uncle's tip
// @furki phase=kanStep | F10 domknięcie kroku | miasto | Z497 (v281e, D2480): podważanie pokrywy włazu — po KANWEJ.t krokach gracz schodzi do kanału; raz na świat podpowiedź wujka
// furki — Z497 (Michał 31.12 01:49–02:11: „Nie da się wejść do kanałów… to powinno być możliwe.”; branch v281e, D2480–D2481, OWN, to his veto).
// Why he could not (measured on zatoka, seed 7): 181 manholes, the nearest 1.5 b from the start — but Z239 let you down only by a manhole a crew
// had opened (3–6 open at a time, the nearest 36–200 b away, none at all in the first minute); at the iron disc by your feet the door key said
// „Za daleko od pojazdu.”, and a car passing in the near lane (≈ 0.55 b „in reach” of the manhole on the pavement) took the key for a carjacking.
// Now (KANWEJ on):
// - ANY manhole is a way in: stand on it, the door key — you prise its cover up (KANWEJ.t steps, its scrape; walk off it and you let go,
//   the key again lets go too) and climb down; the cover drops shut over you. The way OUT stays Z239's (D162): only a manhole a crew opened,
//   and the guarantee (sewer.js sewGuard) sends a crew within reach — the original wish was about the exits, never the way in.
// - On a manhole (KANWEJ.at) a MOVING car in reach no longer takes the key; a standing one still does (a parked car to get into: Z239 (3)).
// - Findable: the manhole under you is labelled „E — podważ właz” (view_kanal.js), JAK GRAĆ → CO JEST W GRZE has its row, and once a world the
//   uncle tells a player on foot who comes by a manhole (KANWEJ.tip b) how to go down (mg.js ring, lk kanal_tip; the feed the same).
// Draws none (no stream: nothing random here). Host-authoritative: the guest's door key goes to the host (doorPresses); his copy of the
// sewer (sewApply) is as before. KANWEJ off: the door and the sewer as v280, byte for byte (no field written).
const KANWEJ = { on: CITYSW('kanwej', typeof FURKI_KANWEJ !== 'undefined' ? FURKI_KANWEJ : true), at: 0.4, t: 23, moving: 0.02, tip: 1.2, every: 8, cisza: 69 };   // (cisza: steps — 3 s after the uncle's last line)
Object.assign(PERSONY.wujek.linie, {
  kanal_tip: ['{nick}, widzisz ten żeliwny właz pod nogami? Stań na nim i E — podważysz pokrywę i zejdziesz do kanałów. Tylko wyjść jest trudniej: '
    + 'otwarte są tam, gdzie robi ekipa.', 'Ej, {nick}! Stań na włazie i E — jesteś w kanale, psy cię tam nie widzą.'],
  kanal_dol: ['No i siedzisz w gównie, {nick}. Dosłownie. Szukaj światła z góry — tam ekipa ma otwarty właz.',
    'Pokrywa trzasnęła nad tobą, {nick}. Teraz tylko otwartym włazem, jak szczur. Wujek w wojsku też tak uciekał.'] });
const kanOn = () => KANWEJ.on && typeof SEWER !== 'undefined' && SEWER.on && MAPCAP.sewers;
const kanOk = (P) => { const f = P && P.foot; return !!f && !P.bot && !P.dead && !f.sewer && !f.roof && !f.stair && !f.ride && !f.climb && !f.fall && !f.swim
  && !f.scoot && !f.hop && !(f.down > 0) && !(f.lay > 0); };
function kanAt(f, r) {   // the nearest manhole of the graph within r b of the point f ({x, y}), or null
  const G = sewNet(); let M = null, bd = r; for (const q of G.mh) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; M = q; } } return M; }
const kanSay = (W, lk, P) => { if (typeof MG !== 'undefined' && MG.on && typeof mgOut === 'function') mgOut(W, { at: W.cycle + 1, k: 'kanal', lk, i: W.cycle, dla: P.id }); };
function kanDoor(W, P) {   // sim.js door, on foot before the cars: prising — the key lets go; on a manhole with only moving cars in reach — the manhole
  if (!kanOn() || !P.foot) return null; const f = P.foot; if (f.pry) { f.pry = null; return 'Puszczasz pokrywę włazu.'; }
  if (!kanOk(P) || !W.sewer) return null; const M = kanAt(f, KANWEJ.at); if (!M) return null;
  if (W.veh.some((V) => V.st.v < KANWEJ.moving && Math.hypot(V.st.x - f.x, V.st.y - f.y) - V.t.L / 2 < 0.7 && !V.t.nacz && !(MAPCAP.city && apartAt(V, f.x, f.y, f.lay)))) return null;   // (a
  // standing car in reach: it takes the key, as in Z239)
  return W.sewer.open.includes(M.id) ? sewDoor(W, P) : kanPry(W, P, M); }
function kanPryNear(W, P) {   // sim.js door, after sewer.js sewDoor (no car, no scooter, no open manhole in reach): a closed manhole in reach — prise it
  if (!kanOn() || !kanOk(P) || !W.sewer) return null; const M = kanAt(P.foot, SEWER.reach); return M && !W.sewer.open.includes(M.id) ? kanPry(W, P, M) : null; }
function kanPry(W, P, M) {   // the door key at a closed manhole: you take hold of its cover
  P.foot.pry = { m: M.id, c0: W.cycle }; P.foot.walking = false; W.sfx.push({ type: 'scrape', to: P.id });
  return `podważasz pokrywę włazu (${M.name}) — chwila, stój na nim`; }
function kanDown(W, P, M) {   // down manhole M (any: open or prised) into the corridor nearest the way you face — sewer.js sewDoor's way down
  const G = sewNet(), f = P.foot, hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R); let ek = -1, dot = -2;
  for (const k of G.nodes[M.n].e) { const e = G.edges[k], q = (e.ux * hx + e.uy * hy) * (e.a === M.n ? 1 : -1); if (q > dot) { dot = q; ek = k; } }
  const e = G.edges[ek], fw = e.a === M.n; f.sewer = { e: ek, s: fw ? 0 : e.len, dir: fw ? 1 : -1, t0: W.cycle, m: M.id, want: 0, bk: 0, stop: -1 };
  f.pry = null; f.walking = false; f.slide = null; sewPlace(f); sewState(W).ins++; }
function kanStep(W) {   // sim.js tick, before the sewer's step: the covers being prised; once a world the uncle's tip at a manhole
  if (!kanOn() || !W.sewer) return; const G = sewNet();
  for (const P of W.players) { const f = P.foot; if (!f || !f.pry) continue; const M = G.mh[f.pry.m];
    if (!M || !kanOk(P) || Math.hypot(M.x - f.x, M.y - f.y) > SEWER.reach) { f.pry = null; continue; }   // (walked off it, swam, fell: let go)
    if (W.cycle - f.pry.c0 < KANWEJ.t) continue;
    kanDown(W, P, M); W.sfx.push({ type: 'wall', to: P.id }); (W.kanal || (W.kanal = { tip: [], dol: 0 })).dol++;
    event(W, 'door', `schodzisz do kanału (${M.name}) — pokrywa opadła nad tobą; wyjdziesz tylko otwartym włazem (otwarte teraz: ${W.sewer.open.length})`, P.id);
    if (W.kanal.dol === 1) kanSay(W, 'kanal_dol', P); }
  if (W.cycle % KANWEJ.every) return;
  if (W.mg && W.mg.out.some((o) => o.at > W.cycle - KANWEJ.cisza)) return;   // D2827: the uncle said something a moment ago — the tip waits (zmg_zaczep Z3: ≥ 2 s apart)
  for (const P of W.players) { if (!kanOk(P) || P.foot.pry || (W.kanal && W.kanal.tip.includes(P.id))) continue; const M = kanAt(P.foot, KANWEJ.tip); if (!M) continue;
    (W.kanal || (W.kanal = { tip: [], dol: 0 })).tip.push(P.id); kanSay(W, 'kanal_tip', P);
    event(W, 'door', `właz kanału pod nogami — stań na nim i E: podważasz pokrywę i schodzisz`, P.id); } }
