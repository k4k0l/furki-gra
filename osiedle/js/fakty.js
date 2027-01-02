// @furki rank=897 core
// @furki export=FAKTY,faktyLook,faktLive,faktId,faktOpis,faktyKills,faktCalm
// @furki switch=FAKTY url=fakty default=on z=Z316 d=D390 v=v244 — FAKTY=0: no facts — the game master's initiative and the model see none
// @furki switch=FAKTY — (the bridge's jam keeps its own line, korek.js; the step as with it: nothing here runs inside tick)
// furki — Z316 / Z283 „fakty” (MG3; docs/AGENTOWE-FURKI.md v2 §3, §8; D225, D346; zmg34, D390, OWN): what the game master knows of the world —
// facts made BY OBSERVERS out of the world, as korek.js does: nothing here runs in the step and nothing writes W. A fact is
// { id, n, ft, a, b, c, last, v }: ft its type, (a, b) two whole numbers that with ft say WHICH one (id `ft:a:b`), c the step it was first seen,
// v its values for a line or the model. Every proposal of the game master (the automat's and the model's: mg_tempo.js, mg_model.js) carries
// ft, a and b, and the host's check asks faktLive(W, ft, a, b) — a pure function of the world, the same in a replay without any observer —
// whether it still holds; if not: {ok:false, why:'nieaktualne'} and the world as it was (D346). Types:
//   korek  — korek.js: a player's abandoned bus or truck blocks a named bridge, ≥ 2 cars behind it (a — the player, b — the step he got out);
//   scen   — a scenario of the catalog (scen.js) on (a — its place's number in W.venues);
//   poscig — a player wanted at level ≥ 2 (a — the player, b — the level: a higher level is a new fact; true while he is at it or higher);
//   rzez   — a player killed ≥ 5 within 20 s (a — the player, b — the step it was seen; true for 30 s after);
//   cisza  — 90 s of nothing: nobody wanted, no scenario, no poll open, no kill (b — the step the quiet began; true while it stays quiet);
//   brak   — no fact (the model answering a chat line: always true, never said twice by its id — there is none).
// faktyLook(W) — the observer, once a step at most (the host's automat asks between steps), its memory beside the world (a WeakMap, as the
// automat's); W.facts — the live facts as a property the world does not carry (not enumerable: JSON, frames, hashes and traces never see it).
const FAKTY = { on: CITYSW('fakty', typeof FURKI_FAKTY !== 'undefined' ? FURKI_FAKTY : true), typy: ['brak', 'korek', 'scen', 'poscig', 'rzez', 'cisza', 'zdarz'],
  cps: 23, keep: 64, gone: 60 * 23, poscig: 2, rzez: { n: 5, okno: 20 * 23, ttl: 30 * 23, pamiec: 60 * 23 }, cisza: 90 * 23,
  zdarz: { ttl: 30 * 23, odstep: 20 * 23, obok: 6, z: { wybuch: 'wysadził auto', wybuch_obok: 'był przy wybuchu auta', stluczka: 'rozbił się', smierc: 'zginął' } } };   // zmgzywy (D1358)
const FAKTOBS = new WeakMap();   // (the observer's memory per world: never in W)
const faktId = (ft, a, b) => `${ft}:${a}:${b}`;
const faktP = (W, id) => W.players.find((Q) => Q.id === id) || null;
function faktCalm(W) {   // pure: nobody wanted, no scenario on, no poll open
  if (W.players.some((P) => (P.wanted || 0) > 0) || W.wanted > 0 || (W.poll && W.poll.st === 'open')) return false;
  return !(typeof venueLive === 'function' && venueLive(W).some((I) => I.st === 'on' && VENUE.defs[I.def] && VENUE.defs[I.def].rozm)); }
function faktLive(W, ft, a, b) {   // the host's check of a proposal (and of a line before it is read): does fact (ft, a, b) hold now? pure
  if (!W || !W.players) return false; if (ft === 'brak') return true; if (!FAKTY.on) return false;
  if (ft === 'korek') return typeof korekLive === 'function' && !!korekLive(W, a, b);
  if (ft === 'scen') { const I = typeof venueOf === 'function' ? venueOf(W, a) : null; return !!I && I.st === 'on'; }
  if (ft === 'poscig') { const P = faktP(W, a); return !!P && b >= FAKTY.poscig && (P.wanted || 0) >= b; }
  if (ft === 'rzez') return !!faktP(W, a) && b <= W.cycle && W.cycle - b <= FAKTY.rzez.ttl;
  if (ft === 'cisza') return b <= W.cycle && faktCalm(W);
  if (ft === 'zdarz') return !!faktP(W, a) && b <= W.cycle && W.cycle - b <= FAKTY.zdarz.ttl;   // (zmgzywy: as rzez — a pure fn of the world)
  return false; }
function faktyKills(W, sek) {   // the kills the observer saw within the last sek seconds (all players) — for the tension (mg_tempo.js)
  const O = FAKTOBS.get(W); if (!O) return 0; const c0 = W.cycle - sek * FAKTY.cps; let n = 0;
  for (const k of Object.keys(O.hits)) n += O.hits[k].filter((c) => c > c0).length; return n; }
function faktNow(W, O) {   // what holds now: [[ft, a, b, v]] — the observers
  const out = [], c = W.cycle;
  if (typeof korekLook === 'function' && typeof KOREK !== 'undefined' && KOREK.on) for (const r of korekLook(W)) if (r.koniec == null && r.n >= KOREK.min)
    out.push(['korek', r.cur[0], r.cur[1], { most: r.most, auta: r.n, pojazd: r.pojazd, kto: r.kto }]);
  if (typeof venueLive === 'function') for (const I of venueLive(W)) if (I.st === 'on' && VENUE.defs[I.def] && VENUE.defs[I.def].rozm)
    out.push(['scen', I.n, 0, { id: I.def, nazwa: VENUE.defs[I.def].show.legenda, ofiar: I.dead.length, zostalo: Math.max(0, Math.round((I.end - c) / FAKTY.cps)) }]);
  for (const P of W.players) { if ((P.wanted || 0) >= FAKTY.poscig) out.push(['poscig', P.id, P.wanted, { kto: P.id, poziom: P.wanted }]);
    const k = P.kills | 0, was = O.kills[P.id]; O.kills[P.id] = k; const H = O.hits[P.id] || (O.hits[P.id] = []);
    if (was != null && k > was) for (let i = 0; i < Math.min(20, k - was); i++) H.push(c);   // (a respawn's reset: a new count from there)
    while (H.length && H[0] <= c - FAKTY.rzez.pamiec) H.shift();
    const win = H.filter((q) => q > c - FAKTY.rzez.okno).length, at = O.rz[P.id];
    if (win >= FAKTY.rzez.n && (at == null || c - at > FAKTY.rzez.ttl)) O.rz[P.id] = c;
    if (O.rz[P.id] != null && c - O.rz[P.id] <= FAKTY.rzez.ttl) out.push(['rzez', P.id, O.rz[P.id], { kto: P.id, n: Math.max(win, FAKTY.rzez.n), s: FAKTY.rzez.okno / FAKTY.cps }]); }
  for (const k of Object.keys(O.hits)) { if (W.players.some((P) => String(P.id) === k)) continue; const H = O.hits[k];   // Z231 (D422): a player gone — his
    while (H.length && H[0] <= c - FAKTY.rzez.pamiec) H.shift();   // kills age out as before (faktyKills counts them), then his three entries go
    if (!H.length && (O.rz[k] == null || c - O.rz[k] > FAKTY.rzez.ttl)) { delete O.hits[k]; delete O.kills[k]; delete O.rz[k]; } }
  faktZdarz(W, O, out);
  const quiet = faktCalm(W) && faktyKills(W, 60) === 0; if (!quiet) O.calm = null; else if (O.calm == null) O.calm = c;
  if (O.calm != null && c - O.calm >= FAKTY.cisza) out.push(['cisza', 0, O.calm, { s: Math.round((c - O.calm) / FAKTY.cps) }]);
  return out; }
function faktZdarz(W, O, out) {   // zmgzywy (D1358): what just happened to a player — a car blown up (his, or by him), a crash, his death — a fact
  // only while a model is set (the model's eyes: the live harness of 29.12 — a blast, a death never reached it); one per player in 20 s
  if (typeof MGM !== 'object' || !MGM.on) return; const c = W.cycle, Z = FAKTY.zdarz, ev = typeof kronLook === 'function' ? kronLook(W) : [];
  const zd = O.zd || (O.zd = { dead: {}, kron: 0, last: {}, at: {} }), hit = (id, co) => { if (c - (zd.last[id] ?? -1e9) < Z.odstep) return;
    zd.last[id] = c; zd.at[id] = { c, co }; };
  for (const P of W.players) { if (P.bot) continue; const d = (P.dead | 0) > 0; if (d && !zd.dead[P.id]) hit(P.id, 'smierc'); zd.dead[P.id] = d; }   // (an arrest:
  // no fact — its own chronicle text says it, and a call on it raced the pursuit's own facts, zmg34 M6: D1358)
  for (const e of ev) { if (e.n <= zd.kron) continue; zd.kron = e.n; if ((e.z !== 'wybuch' && e.z !== 'stluczka') || c - e.c > 3 * FAKTY.cps) continue;
    if (e.kto != null) { if (W.players.some((P) => P.id === e.kto && !P.bot)) hit(e.kto, e.z); continue; }
    const Q = e.z === 'wybuch' && Number.isFinite(e.x) ? W.players.filter((P) => !P.bot && Math.hypot(posOf(W, P).x - e.x, posOf(W, P).y - e.y) <= Z.obok)
      .sort((A, B) => Math.hypot(posOf(W, A).x - e.x, posOf(W, A).y - e.y) - Math.hypot(posOf(W, B).x - e.x, posOf(W, B).y - e.y))[0] : null;
    if (Q) hit(Q.id, 'wybuch_obok'); }   // (a blast nobody is blamed for: the nearest player within 6 b saw it)
  for (const id of Object.keys(zd.at)) { const r = zd.at[id]; if (c - r.c > Z.ttl || !faktP(W, +id)) { delete zd.at[id]; continue; }
    out.push(['zdarz', +id, r.c, { kto: +id, co: r.co }]); } }
function faktyLook(W) {   // the observer: one look between steps (twice in a step: the same) → the facts that hold now, oldest first
  if (!FAKTY.on || !W || !W.players) return []; let O = FAKTOBS.get(W);
  if (!O) { FAKTOBS.set(W, (O = { c: -1, n: 0, map: new Map(), kills: {}, hits: {}, rz: {}, calm: null, live: [] }));
    try { Object.defineProperty(W, 'facts', { get: () => faktyLook(W), enumerable: false, configurable: true }); } catch (e) { /* (a frozen world: no W.facts) */ } }
  if (O.c === W.cycle) return O.live; O.c = W.cycle;
  for (const [ft, a, b, v] of faktNow(W, O)) { const id = faktId(ft, a, b), r = O.map.get(id);
    if (r) { r.last = W.cycle; r.v = v; continue; }
    O.map.set(id, { id, n: ++O.n, ft, a, b, c: W.cycle, last: W.cycle, v });
    if (O.map.size > FAKTY.keep) O.map.delete(O.map.keys().next().value); }
  for (const [id, r] of O.map) if (W.cycle - r.last > FAKTY.gone) O.map.delete(id);
  O.live = [...O.map.values()].filter((r) => r.last === W.cycle); return O.live; }
function faktOpis(W, f) {   // a fact in words (the model's data, the panel): plain text from the world's names, never a player's typing
  const nick = (id) => (typeof mgNick === 'function' ? mgNick(W, id) : 'gracz ' + id), v = f.v || {}, s = Math.max(0, Math.round((W.cycle - f.c) / FAKTY.cps));
  if (f.ft === 'korek') return `korek na ${typeof korekGdzie === 'function' ? korekGdzie(v.most) : v.most}: ${v.auta} aut za porzuconym pojazdem (${v.pojazd}), przyczyna: ${nick(v.kto)}`;
  if (f.ft === 'scen') return `trwa scenariusz „${v.nazwa}”: ofiar ${v.ofiar}, zostało ${v.zostalo} s`;
  if (f.ft === 'poscig') return `${nick(v.kto)} ma poszukiwanie ${v.poziom} (policja goni)`;
  if (f.ft === 'rzez') return `${nick(v.kto)} zabił ${v.n} ludzi w ${v.s} s`;
  if (f.ft === 'cisza') return `nic się nie dzieje od ${v.s} s`;
  if (f.ft === 'zdarz') return `${nick(v.kto)} ${FAKTY.zdarz.z[v.co] || v.co} (${s} s temu)`;
  return `fakt ${f.id} (od ${s} s)`; }
