// @furki rank=1140 core
// @furki export=POLMODE,POLMILD,POLOFF,polMode,polOf,polSet,polFine,polFromQuery
// furki sandbox — Z150 (Michał 4.12: „W multi policja musi być mniej aktywna (lub da się ją całkiem wyłączyć) niż w singlu”), D122 (OWN, the
// judge's v163 slice; numbers per step, D107). Three police modes, W.police: 'full' — PEŁNA, today's police (single player's default);
// 'mild' — ŁAGODNA, the network game's default: at most 3 heads, one unit per wanted player and 3 in the whole world, no guns, no armoured
// vans, no roadblock; the first car 230 steps (10 s) after the crime, a new one every 92 (4 s), a head drops after 230 steps out of every
// cone (10 s); the cuffs fill in 69 steps (3 s, easier to break); an arrest is a fine — MANDAT −500 (the score floored at 0), the weapons
// stay, you are put elsewhere as in S5; 'off' — WYŁĄCZONA: no wanted level, no units, no officers; police cars drive as traffic and a cop
// pulled out of one runs off like any driver. Undefined: full. Fights in sight (D119) and the town's witnesses count in mild as in full.
// POLMODE.on = false: every world full — v179 byte for byte.
const POLMODE = { on: true, codes: ['off', 'mild', 'full'], names: { full: 'PEŁNA', mild: 'ŁAGODNA', off: 'WYŁĄCZONA' } };
const POLMILD = { max: 3, units: [0, 1, 1, 1], vans: [0, 0, 0, 0], budget: 3, delay: 230, every: 92, cool: 230, gun: false, block: false, cuff: 69, fine: 500,
  keepArms: true };
const POLOFF = { off: true, max: 0, units: [0, 0, 0, 0, 0, 0], vans: [0, 0, 0, 0, 0, 0], budget: 0, delay: 1e9, every: 40, cool: 600, gun: false, block: false, cuff: 46,
  fine: 0, keepArms: true };
const polMode = (W) => (POLMODE.on && W && (W.police === 'mild' || W.police === 'off') ? W.police : 'full');
function polOf(W) {   // the numbers in force (full: POLICE's own, read live — tests and scenes change them)
  const m = polMode(W); if (m === 'mild') return POLMILD; if (m === 'off') return POLOFF;
  return { max: POLICE.max, units: POLICE.units, vans: POLICE.vans, budget: POLICE.budget, delay: POLICE.delay, every: 40, cool: POLICE.cool, gun: true, block: true,
    cuff: CUFF.T, fine: 0, keepArms: false }; }
function polSet(W, m) {   // a change in a running game (single player's USTAWIENIA): mild caps the level at 3 and keeps one unit per player (a plain car,
  // never an armoured van — the verifier: the van stayed as the one unit) and 3 in the world, the rest home with their officers on foot; off takes
  // every level to 0 and calls off all police — both at once
  W.police = m; const pol = polOf(W);
  for (const P of W.players) { const lv = Math.min(P.wanted || 0, pol.max); if (lv !== (P.wanted || 0)) { P.wanted = lv; P.wantedFlash = 40; P.unseenT = 0; }
    if (lv < 5 || !pol.block) P.roadblock = false; if (!lv) { callOff(W, posOf(W, P), P); continue; } copTrim(W, P, pol.units[lv], !pol.vans[lv]); }
  for (const P of [...copOrder(W)].reverse()) { const over = copUnits(W, null) - pol.budget; if (over <= 0) break; copTrim(W, P, copUnits(W, P) - over); }   // (the least
  // wanted give way first)
  for (const V of W.veh) if (V.cop && V.cop.mode === 'block' && !pol.block) copGo(V);
  if (pol.off) { W.peds = W.peds.filter((p) => !(copUp(p) && !p.copOff)); for (const P of W.players) P.cuff = null; for (const p of W.peds) p.wit = null; } }   // (and
  // nobody is phoning a crime in any more)
const polFineOf = (W, P) => Math.min(polOf(W).fine, P.score || 0);   // the fine a mild arrest takes (the score never below 0; view_hud.js shows it)
function polFine(W, P) {   // a mild arrest: MANDAT (−500, never below 0), a bubble over you; → the release's line (off: no police, the weapons kept)
  const pol = polOf(W); if (!pol.fine) return pol.keepArms ? 'wypuszczony: poziom 0, broń zostaje (policja wyłączona)' : null; const f = polFineOf(W, P);
  P.score = (P.score || 0) - f; copSay(W, P, 9); return `MANDAT: −${f} pkt, poziom 0, broń zostaje — „i żeby mi to było ostatni raz”`; }
function polFromQuery(search, stored) {   // single player's mode: ?police=full|mild|off; a ?test page and a scene: full (as they were); else the browser's
  const q = new URLSearchParams(search || ''), m = q.get('police'); if (POLMODE.codes.includes(m)) return m; if (q.has('test') || q.has('scena')) return 'full';
  return POLMODE.codes.includes(stored) ? stored : 'full'; }
