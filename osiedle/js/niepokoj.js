// @furki rank=1383 core
// @furki export=NIEP,niepAt,niepRaise,stepNiep,niepStats,stepZ124p
// @furki switch=NIEP url=niepokoj default=on z=Z124 d=D2903,D2904 v=v285 — NIEP=0: po strzelaninie okolica od razu wraca do normy — nikt nie przyspiesza, nie przerywa rozmów
// @furki switch=NIEP — ani nie chowa się do domu (jak v284)
// @furki phase=stepZ124p | F7 piesi | miasto | Z124 (v285a, D2900–D2904): obiekty z ofertą (oferta.js) i niepokój dzielnicy — po przemocy okolica długo się boi (AI-P5)
// furki — Z124 (MANIFEST-AI §4.5 „Niepokój dzielnicy. Siatka 10 × 10 bl. Wybuchy i zabójstwa ją podnoszą, a spada do spokoju w ok. 6000 c.
// Kiedy jest wysoki: mniej rozmów, ostrożniejsze przechodzenie, szybszy chód. To wersja Hitmanowego »tłum już się nie uspokaja«”; v285a,
// D2903–D2904, OWN). The town is cut in NIEP.cell-b squares; a shot (each, NIEP.shot), a blast (NIEP.boom) and a body (stim.js 'corpse',
// NIEP.kill) on the stimulus bus raise the square they are in, and half that its eight neighbours, up to 1; it falls back to calm linearly
// in NIEP.fall steps from full (about 4 minutes; a shot alone fades sooner). Only near a human player (the stimulus within NIEP.near b of one —
// unease is for eyes, as the fear wave's). While a square is uneasy (≥ NIEP.hot), every NIEP.every steps its people:
//   — walk faster (their own pace × NIEP.hurry; back to it when the square calms down);
//   — break off their chats (peds_react.js 'chat') and take no offer (oferta.js);
//   — (≥ NIEP.home) go home: a plain passer-by within NIEP.door b of a gateway or a stairwell door (oslona.js oslDoors) walks to it and is gone,
//     at most NIEP.homeMax a look, with a chance ∝ the unease (NIEP.homeFar × out of your sight, NIEP.sight b) — the street empties; new people are born out of sight as before, so it fills
//     again as it calms down.
// You read once (per NIEP.tell steps) on entering an uneasy square or when yours turns uneasy: „okolica jest niespokojna …”. With ?ai=1 the
// squares are drawn (view_niepokoj.js). State: W.niep { key: { v, c } } made by the first raise (none before: the traces of a quiet game stay);
// choices by peds_react.js hash3, never a random stream.
const NIEP = { on: !!MAPCAP.city && CITYSW('niepokoj', typeof FURKI_NIEP !== 'undefined' ? FURKI_NIEP : true), cell: 10, every: 10, fall: 6000, shot: 0.22, boom: 0.6,
  kill: 0.45, zw: 0.25, hot: 0.3, home: 0.45, hurry: 1.35, near: 30, door: 6, homeP: 0.15, homeFar: 4, sight: 9, homeMax: 4, arrive: 0.14, lost: 300, tell: 3000 };
const NIEPN = { raise: 0, hurry: 0, chat: 0, home: 0, gone: 0 };
const NIEPSEEN = new WeakMap();   // a stimulus record → how many of its gathered events were counted (stim.js merges a series into one record: q.n)
const niepKey = (i, j) => i * 4096 + j;
function niepAt(W, x, y) {   // → the unease of the square at (x, y) now, 0–1
  const N = W.niep; if (!N) return 0; const e = N[niepKey(Math.floor(x / NIEP.cell), Math.floor(y / NIEP.cell))]; if (!e) return 0;
  return Math.max(0, e.v - (W.cycle - e.c) / NIEP.fall); }
function niepRaise(W, x, y, a) {   // a square and half for its neighbours
  if (!W.niep) W.niep = {}; const i0 = Math.floor(x / NIEP.cell), j0 = Math.floor(y / NIEP.cell); NIEPN.raise++;
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const k = niepKey(i0 + di, j0 + dj), v = Math.min(1, niepAt(W, (i0 + di + 0.5) * NIEP.cell, (j0 + dj + 0.5) * NIEP.cell)
    + (di || dj ? a / 2 : a)); W.niep[k] = { v, c: W.cycle }; } }
function niepHumans(W) { const out = []; for (const P of W.players) { if (P.bot || P.dead) continue; const q = P.foot || (P.car && P.car.st); if (q) out.push({ P, q }); } return out; }
const niepNear = (H, x, y, r) => H.some((h) => Math.abs(h.q.x - x) < r && Math.abs(h.q.y - y) < r);
const niepPlain = (p) => !p.dog && !p.scoot && !p.lud && !oslRole(p) && !p.kier && !p.cop;
function stepNiep(W) {   // every NIEP.every steps (sim.js tick, F7): the bus's new events raise their squares; the uneasy squares' people
  if (!NIEP.on || taktC(W, 'niep') % NIEP.every) return; const H = niepHumans(W); if (!H.length) return;
  for (const q of (W.stim || []).concat(W.stimHold || [])) { const a = q.k === 'shot' ? NIEP.shot : q.k === 'boom' ? NIEP.boom : q.k === 'corpse' ? niepKill(q) : 0; if (!a) continue;
    const seen = NIEPSEEN.get(q) || 0, n = q.k === 'corpse' ? 1 : q.n; if (n <= seen) continue; NIEPSEEN.set(q, n); if (!niepNear(H, q.x, q.y, NIEP.near)) continue;
    niepRaise(W, q.x, q.y, a * Math.min(3, n - seen)); }
  if (!W.niep) return; const c = W.cycle; let home = 0;
  for (const k of Object.keys(W.niep)) { const e = W.niep[k]; if (e.v - (c - e.c) / NIEP.fall <= 0) delete W.niep[k]; }   // (calm again: forgotten)
  for (const h of H) { const v = niepAt(W, h.q.x, h.q.y), was = h.P.niepWas || 0; h.P.niepWas = v;
    if (v >= NIEP.hot && (was < NIEP.hot || h.P.niepIn !== niepKey(Math.floor(h.q.x / NIEP.cell), Math.floor(h.q.y / NIEP.cell))) && c - (h.P.niepTold ?? -1e9) >= NIEP.tell) {
      h.P.niepTold = c; event(W, 'ped', 'okolica jest niespokojna po przemocy: ludzie przyspieszają kroku, przerywają rozmowy i chowają się do bram — to potrwa kilka minut', h.P.id); }
    h.P.niepIn = niepKey(Math.floor(h.q.x / NIEP.cell), Math.floor(h.q.y / NIEP.cell)); }
  for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone') continue; const v = niepAt(W, p.x, p.y);
    if (p.niepH && (v < NIEP.hot || p.mode !== 'walk')) { p.niepH = false; if (!p.run && p.pace) p.spd = p.pace; }   // (calm again, or busy with something else: his own pace)
    if (v < NIEP.hot || !niepPlain(p)) continue;
    if (p.mode === 'walk' && !p.niepH && !p.run && p.pace) { p.niepH = true; p.spd = p.pace * NIEP.hurry; NIEPN.hurry++; }
    if (p.mode === 'chat') { const m = p.mate; request(W, p, 'walk'); p.mate = null; p.chatAt = c; if (m && m.mode === 'chat') { request(W, m, 'walk'); m.mate = null; m.chatAt = c; }
      NIEPN.chat++; continue; }   // (as peds_react.js ends one: back to the walk, its cooldown)
    if (v >= NIEP.home && p.mode === 'walk' && home < NIEP.homeMax && hash3(p.x, p.y, c + 11) < NIEP.homeP * v * (niepNear(H, p.x, p.y, NIEP.sight) ? 1 : NIEP.homeFar)) {
      const D = niepDoor(p);   // (out of your sight more of them: the street round you empties gradually, the inflow from beyond dries up)
      if (D && request(W, p, 'niepDom')) { p.niepD = { x: D.x + D.nx * 0.12, y: D.y + D.ny * 0.12, go: 0 }; p.walking = true; home++; NIEPN.home++; } } } }
// v283fixB (D3105, OWN; z169_pace zatoka „after 59 steps he walks again — 0.081 b/step (his own pace 0.060)”, NIEP=0 green): a body counted as a
// killing (MANIFEST §4.5 „wybuchy i zabójstwa”) — but skutki.js skRana puts the gawkers' 'corpse' on the bus for one wounded by a pistol too, who
// crawls and bleeds out 240–600 steps later: the test's one shot wounded a passer-by in its line, shot + „killing” 0.67 ≥ NIEP.hot, and the
// square hurried everyone. Now a wound is no killing: the shot counts (NIEP.shot), his death when he bleeds out (collide.js kill: its own 'corpse') counts.
const niepKill = (q) => (typeof RANASTIM === 'object' && RANASTIM.has(q) && q.n < 2 ? 0 : NIEPZW.has(q) ? NIEP.kill * NIEP.zw : NIEP.kill);   // (n ≥ 2: a death
// merged into it — stim.js; v283 D3113: an animal's body — a cat under a car, a slaughtered pig — unsettles the square a quarter of a killing:
// v285a_z124 (4) seed 3, a cat run over 3 b from you 2250 steps after the shooting raised the square by 0.45, it never faded)
const NIEPZW = new WeakSet();   // (the stimulus records of an animal's body, przebiegi.js przDie, animals_gore.js — outside the world's state, as RANASTIM)
function niepDoor(p) {   // the nearest gateway or stairwell door within NIEP.door b, a clear line to it
  const r = NIEP.door; let best = null, bd = r;
  for (const F of fixedNear(p.x - r, p.y - r, p.x + r, p.y + r)) { if (F.kind !== 'building') continue;
    for (const D of oslDoors(F)) { const d = Math.hypot(D.x - p.x, D.y - p.y); if (d < bd && stimClear(p.x, p.y, D.x + D.nx * 0.2, D.y + D.ny * 0.2)) { bd = d; best = D; } } }
  return best; }
function niepDom(W, p) {   // PEDMODE.niepDom: home to the door, briskly, and gone inside; a shot on the way — he runs (panic)
  const o = p.niepD; if (!o) { reroute(p); return true; }
  const d = runTo(p, o.x, o.y, Math.max(p.spd || 0.05, (p.pace || 0.065) * NIEP.hurry)); [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09); p.walking = true;
  if (d <= NIEP.arrive || Math.hypot(o.x - p.x, o.y - p.y) <= NIEP.arrive) { p.niepD = null; p.wDrzwi = W.cycle; request(W, p, 'gone'); NIEPN.gone++; return true; }   // (v283
  // D3094: wDrzwi — the step he went in at the door: gone in a frame through a door, not vanished — z230_life_run.js)
  if (++o.go > NIEP.lost) { p.niepD = null; reroute(p); } return true; }
if (NIEP.on && typeof PEDMODE === 'object' && BRON.on) { PEDMODE.niepDom = niepDom; MODECLASS.niepDom = 0; SCARED.add('niepDom');
  if (typeof FALAOK === 'object') FALAOK.add('niepDom'); }
const niepStats = () => ({ ...NIEPN });
function stepZ124p(W) { stepOferta(W); stepNiep(W); if (OTOCZ.on) stepOtocz(W); }   // sim.js tick (F7, after the fear wave): the offers (oferta.js), the districts' unease
