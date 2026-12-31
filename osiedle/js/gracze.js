// @furki rank=291 core
// @furki export=MPSYM,carOf,eachP
// @furki switch=MPSYM url=mpsym default=on z=Z438 d=D970 v=v269 — MPSYM=0: the dogs, the driver honked at, the roller's seat, a fall from a roof, the busker's
// @furki switch=MPSYM — coins, a hydrant's jet, the car wash, the garbage truck's step, kicked props and the lines said to „you” go to the first player only again (as v269)
// furki — zmpgracz (27.12; playability audit „Gdzie zdryfowałem”: „Kilka mechanik widzi tylko gospodarza (psy, wściekły kierowca, walec, wybuch
// auta)”; D970, OWN): what the old aliases W.foot / W.veh[W.drive] (players.js: the first player's fields) left to the host alone goes to every
// player. With one player nothing changes — the same reads in the same order, so the reference traces stay; MPSYM.on false — the first player only.
const MPSYM = { on: CITYSW('mpsym', typeof FURKI_MPSYM !== 'undefined' ? FURKI_MPSYM : true) };
function eachP(W, P) {   // the players a step's mechanic serves: P given — him alone (Z232: null — nobody); none — every player (MPSYM off: the first)
  if (P !== undefined) return P ? [P] : []; const L = W.players || []; return MPSYM.on ? L : L.slice(0, 1); }
function carOf(W, V, seated) {   // the player whose car V is — as the old V === W.veh[W.drive] (his last car too, D11); seated: as „&& !W.foot” (he sits in it)
  if (!V) return null; for (const Q of eachP(W)) if (Q.car === V && (!seated || !Q.foot)) return W.veh.indexOf(V) >= 0 ? Q : null; return null; }   // (a car out of
// the world is nobody's, as W.veh[W.drive] — the index of a gone car is −1)
