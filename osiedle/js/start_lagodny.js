// @furki rank=1151 core
// @furki export=LAGS,lagsArm,lagsOn,lagsHold,lagsEnd,lagsStats
// @furki switch=LAGS url=lagodny_start default=on z=Z508 d=D2882,D2883 v=v284 — LAGS=0: nowicjusz dostaje gwiazdkę od pierwszego wykroczenia,
// @furki switch=LAGS — także w pierwszych sekundach gry (jak v280; w v279 ok. 19. s)
// furki — v284 (D2882–D2883; Michał's Q13 of the release's questions, the remainder of Z508: „ostrość zostaje, ale pierwsza gwiazdka nie od razu”;
// OWN numbers). A newcomer's first police star not before LAGS.T steps (45 s at 23 a second) of his game: the solo page arms it when his game
// starts (view_lagodny.js: the start screen and the start's flight over, the tutorial not finished in this browser — never on a ?test, ?scena,
// ?rec page nor a headless one), the core keeps it: P.lagsEnd, the step it ends. While it holds, a crime through police_ease.js easeRaise (a
// witness's call, a run-over or a fight the police saw, a bazaar row …) is kept as the pause's crime is (P.easePend) and raises the level the
// moment the window is over — the star comes, only later; one line to him then: „ktoś dzwoni na policję…”. It never holds:
//   - in a network room (W.netRoom) or with another person in the game (two at one keyboard): only a lone human, the bots don't count;
//   - for something big: a serious crime (easeRaise's heavy — a killing the police saw, a killed officer, a blown-up police car), a hit on an
//     officer or a shot at a police car (police.js crime: LAGS.kinds), a stolen police car (easeTheft) — they end the window at once, the level
//     rises as ever;
//   - once he has a star by any other way (a robbed shop, the uncle's raid card, a mode): the window is over.
// The direct raises (raiseWanted: a shop robbery, a convoy, the uncle) are never held. The step's cost: one comparison per crime.
const LAGS = { on: CITYSW('lagodny_start', typeof FURKI_LAGS !== 'undefined' ? FURKI_LAGS : true), T: 1035,
  kinds: new Set(['copKill', 'copHit', 'policeShot', 'policeBlown']), say: 'ktoś dzwoni na policję — radiowóz będzie za chwilę' };
const LAGSN = { armed: 0, held: 0, ended: 0 };
function lagsArm(W, P) {   // view_lagodny.js (the solo page, a newcomer's game starts), scenes, tests: no first star for LAGS.T steps
  if (!LAGS.on || !P) return false; P.lagsEnd = W.cycle + LAGS.T; P.lagsSaid = false; LAGSN.armed++; return true; }
const lagsOn = (W, P) => LAGS.on && !!P && (P.lagsEnd || 0) > W.cycle && !W.netRoom && !P.bot && !(P.wanted > 0)
  && W.players.filter((Q) => !Q.bot).length === 1;   // (a lone human in a solo game, no star yet)
function lagsEnd(W, P) { if (P && (P.lagsEnd || 0) > W.cycle) { P.lagsEnd = W.cycle; LAGSN.ended++; } }   // something big: the window is over
function lagsHold(W, P, why, heavy) {   // police_ease.js easeRaise: true — the rise waits for the window's end (kept as P.easePend)
  if (!lagsOn(W, P)) return false; if (heavy) { lagsEnd(W, P); return false; }
  if (!P.easePend) LAGSN.held++; P.easePend = why;
  if (!P.lagsSaid) { P.lagsSaid = true; event(W, 'door', LAGS.say, P.id); }
  return true; }
const lagsStats = () => ({ ...LAGSN });   // (tests)
