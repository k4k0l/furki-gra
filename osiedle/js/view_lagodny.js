// @furki rank=1969 view
// furki — v284 (D2882–D2883, start_lagodny.js): the solo page arms a newcomer's first 45 s without a police star, once per game (a new run, a
// new world: again), when the game is in view (view_padhint.js padhWhen: the start screen, its attract mode and the start's flight over) and this
// browser never finished the tutorial (view_nauka.js samStored — the same newcomer view_nowy.js hushes the town for). Never on the network page
// (no start screen there; the core refuses a W.netRoom anyway), on a ?test, ?scena page nor a headless one (padhPage), nor with ?rec=1 (a recorded
// run plays back from its keys alone). The only write to the world from here: the player's P.lagsEnd, through lagsArm.
const LAGSV = { seen: typeof WeakSet === 'function' ? new WeakSet() : null };
function lagsView() {   // each frame: arm the window once per world
  if (typeof LAGS !== 'object' || !LAGS.on || !LAGSV.seen || typeof W !== 'object' || !W || !W.players || !W.players[0] || LAGSV.seen.has(W)) return;
  if (typeof TITLE !== 'object' || !TITLE || typeof padhPage !== 'function' || !padhPage() || (typeof padhWhen === 'function' && padhWhen())) return;
  LAGSV.seen.add(W); if (/[?&]rec=1/.test(location.search || '') || W.netRoom) return;
  if (typeof samStored === 'function' && samStored()) return;   // (the tutorial finished here once: no newcomer)
  lagsArm(W, W.players[0]); }
function hud_2471_lagodny() { lagsView(); }   // (draws nothing: the frame's hook to arm the window)
