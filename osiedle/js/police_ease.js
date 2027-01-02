// @furki rank=1150 core
// @furki export=POLEASE,easeRaise,easeTheft,stepEase,easeCool
// furki sandbox — Z272 (Michał 18.12: „łagodniejsza policja — okej”, D213, OWN; the night audit v230 „nowy”: one punched passer-by → three
// witnesses' calls, 3 heads in ~10 s and an arrest; a stolen car and a few hits in sight of the police → 5 heads in ~5 s). POLEASE, always
// on (its switch went in D363). Every number OWN, per step (23 a second, D107):
// - one crime, one call: of the passers-by who saw a killing or a run-over only the first to get through reports it, the others hang up
//   (they phone 60–160 steps after it, as Z124 — and only those who saw it); at level 1 and up an unseen killing waits for its witness too
//   (it rose at once);
// - a level at a time, with a pause: after a rise the next comes no sooner than POLEASE.gap steps (10 s); a crime in between is kept (one)
//   and raises the level when the pause is over — a rampage still climbs, a level per 10 s;
// - levels 4 and 5 only after serious crimes since the level was last 0 — a killing or a run-over the police saw, a killed officer, a
//   blown-up police car: 2 of them for 4, 3 for 5; below that the level holds at 3 (a crime there keeps the police on you);
// - unseen at level 1–2 a head drops after POLEASE.cool12 steps (13 s; 3 and up as before, 600; the mild mode keeps its 230);
// - a stolen police car takes the level to 2 (it was 3), then +1 as any crime;
// - the strip says why, in words („Policja Cię szuka (2 gwiazdki): świadek zadzwonił — widział zabójstwo”, view_msgs.js msgWanted).
const POLEASE = { gap: 230, heavy: [0, 0, 0, 0, 2, 3], cool12: 300, steal: 2 };
const easeTop = (W, P) => { const max = polOf(W).max; let top = 0; for (let l = 1; l <= max; l++) if ((P.heavy || 0) >= (POLEASE.heavy[l] || 0)) top = l; return top; };
function easeRaise(W, P, why, heavy) {   // police.js crime, witness.js: a crime of P's — +1 at most, after the pause, 4–5 only for serious ones
  if (!P) return; if (heavy) P.heavy = (P.heavy || 0) + 1;
  if (typeof LAGS === 'object' && LAGS.on && lagsHold(W, P, why, heavy)) return;   // v284 (D2882): a newcomer's first 45 s — the star waits (start_lagodny.js)
  if ((P.wanted || 0) >= easeTop(W, P)) { P.unseenT = 0; return; }   // (held at 3 without serious crimes: the police stay on you)
  if (W.cycle - (P.easeC ?? -1e9) < POLEASE.gap) { P.easePend = why; return; }   // in the pause: it waits for its end (one)
  P.easeC = W.cycle; raiseWanted(W, 1, why, P); }
function easeTheft(W, P) {   // traffic.js carjackDriver: a police car stolen — to level 2 at once, from there +1 as any crime
  if (typeof LAGS === 'object' && LAGS.on) lagsEnd(W, P);   // v284 (D2882): something big — no newcomer's grace (start_lagodny.js)
  const lv = P.wanted || 0; if (lv >= POLEASE.steal) { easeRaise(W, P, 'ukradłeś radiowóz', false); return; }
  P.easeC = W.cycle; raiseWanted(W, POLEASE.steal - lv, 'ukradłeś radiowóz', P); }
function stepEase(W) {   // police.js stepPolice, once a step: a kept crime after the pause; serious crimes forgotten at level 0
  for (const P of W.players) {
    if (P.busted) P.easePend = null;
    if (P.easePend && W.cycle - (P.easeC ?? -1e9) >= POLEASE.gap) { const why = P.easePend; P.easePend = null; easeRaise(W, P, why, false); }
    if (!(P.wanted > 0) && !P.easePend) P.heavy = 0; } }
const easeCool = (W, lv) => (lv <= 2 ? Math.min(polOf(W).cool, POLEASE.cool12) : polOf(W).cool);   // police.js coolWanted
