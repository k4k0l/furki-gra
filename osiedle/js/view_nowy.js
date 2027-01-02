// @furki rank=1967 view
// furki — v275h (D1945, D1946; the newcomer's audit D1920 item 6, OWN — „decyzja o odczuciu — rekomendacja, Michał może cofnąć”): ONE GOAL AT A TIME
// for a newcomer. The probe's first two minutes (kb3/31): the tutorial's „Uciekaj”, a bounty („przetrwaj 2:45”), an arrow to the harvest 279 b away,
// an SMS with a parcel job, a tip about the cash convoy, 16 lines of the uncle in 122 s and a poll nobody could answer („Zero głosów…”). Here one
// flag — nowyCisza(): this page's tutorial runs (view_nauka.js CEL.st, not yet at „Brawo”), or the first NOWY.sek ms of a first session (the tutorial
// never finished in this browser), at most NOWY.max ms — and what waits while it is up:
//   the uncle's own initiatives (mg_auto.js, the host, outside the step — a held op is simply not played, its own clock tries again later): a poll
//     (unless two or more people play — then somebody can answer it), a scenario (the harvest…), the bounty on the leader, the phone's job, the gang's
//     revenge (NOWY.trzyma); the town's own hooks on the screen (the step's world is untouched): the bounty's banner (view_plakat.js), the convoy's tip
//     (view_konwoj.js — sent when the hush ends, if the van still drives), their lines in the feed (NOWY.feed), the GPS arrow to them (the tutorial's
//     target first, then the player's own order; an event's or the convoy's not — NOWY.nav);
//   the uncle's window (view_czat.js czatPump): at most one line every NOWY.gap ms — the tutorial's line first (it jumps the queue and is never held),
//     his answers to what the player said (NOWY.odp) never held either; a line that waited past the window's `stale` is dropped quietly (not listed).
// Never on a ?test / ?scena page nor a headless one (padhPage): the traces, the scenes and the probes' pages see none of it. NOWY.on false: as v275.
// View layer only: reads W and the page, never writes W.
const NOWY = { on: true, sek: 120000, max: 360000, gap: 15000, t0: null, first: null, was: false, at: -1e9, end: null,
  trzyma: ['mg.ankieta', 'poll.open', 'mg.scen', 'lg.start', 'tel.zlecenie', 'gang.rewanz'], ankiety: ['mg.ankieta', 'poll.open'],
  odp: ['witaj', 'gosc', 'odp', 'czekaj', 'koniec', 'prosba', 'warn', 'nie', 'samouczek'],
  feed: [/^KONWÓJ Z KASĄ/, /wyznaczono .* łowcy nagród/i, /dzwoni budka telefoniczna/, /^LIST GOŃCZY/], nav: /^(ven|konwoj)/ };
const nowyNow = () => (typeof performance === 'object' ? performance.now() : 0);
function nowyCisza() {   // → true while a newcomer's first goals must stand alone (see above)
  if (!NOWY.on || typeof padhPage !== 'function' || !padhPage()) return false; const now = nowyNow();
  const S = typeof CEL === 'object' && CEL ? CEL.st : null, run = !!(S && !S.off && !S.fin);   // (the tutorial's steps on the screen; „Brawo” ends it)
  if (NOWY.first == null && typeof samStored === 'function') NOWY.first = !samStored();   // (at the first look: this browser never finished it)
  if (NOWY.t0 == null) { if (typeof padhWhen === 'function' && padhWhen()) return false; NOWY.t0 = now; }   // (its clock from the game in view)
  const on = now - NOWY.t0 < NOWY.max && (run || (!!NOWY.first && now - NOWY.t0 < NOWY.sek));
  if (NOWY.was && !on) NOWY.end = now; NOWY.was = on; return on; }
function nowyTrzyma(op, people) {   // mg_auto.js play: the uncle's op held now? (polls only while two or more people can answer them)
  if (!NOWY.trzyma.includes(op)) return false; return !(NOWY.ankiety.includes(op) && people >= 2); }
if (typeof MGAUTOHOOK === 'object') { MGAUTOHOOK.cisza = nowyCisza; MGAUTOHOOK.trzyma = nowyTrzyma; }   // v275w (D2055): mg_auto.js asks through its hook
function nowyFeed(s) { return !(nowyCisza() && NOWY.feed.some((r) => r.test(String(s)))); }   // view_msgs.js msgText: a hook's line shown now?
function nowyPierwszy(Q) {   // view_czat.js czatPump: the window's queue → the index to show next (the hush: the tutorial's line first, then his answers)
  if (!nowyCisza()) return 0; const i = Q.findIndex((it) => it.L && it.L.k === 'samouczek'); if (i >= 0) return i;
  const j = Q.findIndex((it) => it.L && NOWY.odp.includes(it.L.k)); return j < 0 ? 0 : j; }
function nowyWin(it, now = nowyNow()) {   // view_czat.js czatPump: may this line go into the uncle's window now? (true: yes — and the clock is set)
  const free = !!(it && it.L && NOWY.odp.includes(it.L.k));
  if (nowyCisza() && !free && now - NOWY.at < NOWY.gap) return false; NOWY.at = now; return true; }
if (typeof navTarget === 'function') {   // view_gps.js: while the hush is on — the tutorial's target first, an event's or the convoy's arrow not at all
  const n0 = navTarget; navTarget = function (Wx, P) { if (!nowyCisza()) return n0(Wx, P);
    const s = typeof samNav === 'function' ? samNav(Wx, P) : null; if (s) return s; const T = n0(Wx, P); return T && NOWY.nav.test(T.key || '') ? null : T; }; }
