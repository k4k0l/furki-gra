// @furki rank=577 core
// @furki export=POGLOS,pogSeedOf
// @furki switch=POGLOS url=pogodalos default=on z=Z393 d=D762 v=v266 — POGLOS=0: the weather's clock from the world's seed — every game the same
// @furki switch=POGLOS — windows of rain, downpour, snow and fog (v265)
// furki — Z393 (Michał 25.12 18:32: „pogoda ma się zmieniać losowo”; zspawn, D762, OWN): the weather random per game. The clock's windows
// (grip.js rainSlot, pogoda.js pogWindow: which windows rain, how hard, which are snow, downpour or fog) were drawn from the world's seed — one
// seed a page, so every game had the same sequence. Now they are drawn from the game's own weather seed, W.pogSeed: a page in play draws it at
// the game's start (POGLOS.draw — set by view_pogoda_los.js on a page that is not ?test nor ?scena; a new game, R, draws again), a network
// host draws it when the room starts (town_demo.mjs: createTown opts.pogSeed — the match record keeps it with its opts) and tells every guest
// (NETF ps), a guest never draws. With no draw — the headless tests, the scenes, the golden traces, the guest before the host's word — the
// weather seed is the world's seed, so every trace stays as it was. The settings' fixed choices (USTAWIENIA → POGODA, ?niebo=, the tape's
// weather.set) still override the clock (pogoda.js pogForced) — the seed changes only the clock's own weather.
// The recordings keep it (review must-fix): rec.js `pog` (?rec=1, F9) and trybuna.mjs's match record — a replay pins the recorded seed (recStart,
// replayMatch), never its own page's draw; a recording from before zspawn plays with the world's seed.
// Everyone who reads the clock asks pogSeedOf(W) (grip.js wetOf, pogoda.js pogNow, radio_news.js, base_stealth.js, airfield.js, the views).
const POGLOS = { on: CITYSW('pogodalos', typeof FURKI_POGLOS !== 'undefined' ? FURKI_POGLOS : true), draw: null };
function pogSeedOf(W) {   // the seed of this game's weather clock — W.pogSeed once drawn, else the world's seed (POGLOS off, POGODA off: the world's)
  if (!W) return 0; if (!POGLOS.on || (typeof POG === 'object' && !POG.on)) return W.seed | 0;
  if (W.pogSeed == null && POGLOS.draw && !(W.byNid instanceof Map)) W.pogSeed = POGLOS.draw() | 0;   // (a guest's copy — W.byNid — waits for the host's)
  return W.pogSeed != null ? W.pogSeed | 0 : W.seed | 0; }
if (typeof NETF === 'object') NETF.add({ key: 'ps', at: 'shared', on: () => POGLOS.on, of: (W) => (W.pogSeed != null ? W.pogSeed | 0 : null),
  apply: (W, d) => { if (Number.isFinite(d)) W.pogSeed = d | 0; } });   // (the host's weather seed; never sent while it is the world's — the frame as before)
