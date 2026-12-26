// @furki rank=889 core
// @furki export=KOREK,korekNow,korekLive,korekLook,korekLog,korekAuto,korekAuta,korekGdzie,korekFakt
// @furki switch=KOREK url=korek default=on z=Z335 d=D346 v=v242 — KOREK=0: no fact „korek” — no observer, no line of the uncle, no radio news
// @furki switch=KOREK — (the step as with it: nothing here runs inside tick)
// furki — Z335 „most-korek” (19.12, #8 §2 w.1, w.2, w.4 and „Najpierw pokaż jedną sytuację…”; D346, D347; OWN): the fact „korek na moście”
// and the observer that records what the town did about it. OBSERVER ONLY: nothing here runs inside the step, nothing writes the world
// (the op `mg.korek` writes W.mg, as every op of the game master — and only when he plays it). The fact is a pure function of the world:
// a heavy vehicle (a bus or a truck) that a PLAYER got out of (sim.js door: V.outBy, V.outC) stands on a named bridge's carriageway, nobody
// in it, and ≥ min cars stand queued behind it — in its lanes, facing it, within back b. Its id is the leaving (who, when): the same
// blockage keeps its id while it stands; got back in and left again — a new raw id (the observer joins it to the old blockage, below). korekNow(W) — the facts now; korekLive(W, kto, c) — the
// blocker of that id still stands (the check of every proposal and every line before it is read — D346's rule of being current).
// The observer (korekLook, host side, between steps, its memory beside the world in a WeakMap as the automat's): per fact the first and
// last step seen, the longest queue, the cars that queued, the cars that turned round there (drvmind.js cityUturn), the police cars stuck
// in it (and whether one of them was chasing), an ambulance stuck in it or out on a call elsewhere, the step the blocker went and the step
// the queue was gone. A record is the blockage, not the leaving: the same vehicle left again on the same bridge before the queue behind it
// drained (got back in and out — review of zmost) joins the old record (its id, its first step „od N s”, its line said) — no new line, no
// new news item; only once that queue drained with the vehicle off its spot (moved, towed, sunk) does leaving it there again make a new fact. The automat (mg_auto.js → korekAuto) has the uncle say ONE line per fact id, when the fact has lasted `wait` steps,
// not in the middle of a joke, only while it lasts; the host refuses a stale proposal ({ok:false, why:'nieaktualne'}) and a second
// one for the same id („już było”); a due line whose blocker is gone is not read (mg.js MG.live). The radio (radio_news.js) the same: one
// news item per id, dropped at its turn when the blocker is gone. ?korek=0 (KOREK=0): none of it.
const KOREK = { on: CITYSW('korek', typeof FURKI_KOREK !== 'undefined' ? FURKI_KOREK : true), min: 2, back: 14, still: 0.02, wait: 46, cps: 23, keep: 24, mg: 32, stoi: 0.5,
  heavy: { BUS: 'autobus', GARB: 'ciezarowka', MILTRUCK: 'ciezarowka', TOW: 'ciezarowka', MIX: 'betoniarka' }, pojazdy: ['autobus', 'ciezarowka', 'betoniarka'] };
const KOREKOBS = new WeakMap();   // (the observer's memory per world: never in W)
let KOREKMOSTY = null;
const korekMosty = () => KOREKMOSTY || (KOREKMOSTY = typeof CITYRUNS !== 'undefined' && CITYRUNS ? CITYRUNS.filter((R) => R.o && R.o.bridge && R.o.name) : []);   // (no board
// asked: a board without named bridges — the estate, CITYRUNS [] — has none)
const korekOn = (R, x, y, m = 0) => (R.hz ? x >= R.a - m && x <= R.b + m && Math.abs(y - R.c) < R.w / 2 + m : y >= R.a - m && y <= R.b + m && Math.abs(x - R.c) < R.w / 2 + m);
const korekIn = (W, V) => W.players.some((Q) => !Q.foot && Q.car === V);
function korekBlock(W, V) {   // V a player's abandoned heavy vehicle on a bridge → { R } (the bridge's run), else null
  if (!V || V.ai || V.outBy == null || !KOREK.heavy[V.id] || V.sinkT != null || (V.lay || 0) !== 0 || korekIn(W, V)) return null;
  const R = korekMosty().find((Q) => korekOn(Q, V.st.x, V.st.y)); return R ? { R } : null; }
function korekZone(V, R) {   // the blocker's place: where it stands along the run, how far across it reaches (its body turned)
  const a = V.st.heading * D2R, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  return { hz: R.hz, u: R.hz ? V.st.x : V.st.y, v: R.hz ? V.st.y : V.st.x, ext: R.hz ? c * V.t.L / 2 + s * V.t.W / 2 : s * V.t.L / 2 + c * V.t.W / 2,
    len: R.hz ? s * V.t.L / 2 + c * V.t.W / 2 : c * V.t.L / 2 + s * V.t.W / 2, R }; }
function korekQueue(W, Z, B) {   // the vehicles standing behind the blocker in its lanes, facing it, within back b
  const out = []; for (const U of W.veh) { if (U === B || Math.abs(U.st.v) >= KOREK.still || !korekOn(Z.R, U.st.x, U.st.y, 0.5)) continue;
    const a = U.st.heading * D2R, fu = Z.hz ? Math.sin(a) : Math.cos(a), du = Z.u - (Z.hz ? U.st.x : U.st.y), dv = (Z.hz ? U.st.y : U.st.x) - Z.v;
    if (fu * Math.sign(du) < 0.7 || Math.abs(du) > KOREK.back + Z.len || Math.abs(dv) >= Z.ext + U.t.W / 2) continue; out.push(U); }
  return out; }
const korekAuta = (n) => `${n} ${n === 1 ? 'auto' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'auta' : 'aut'}`;
function korekGdzie(name) {   // „Most Portowy” → „Moście Portowym” (the locative after „na”), else the name as it is
  const m = /^([Mm])ost (\S+?)([yi])$/.exec(name); return m ? `${m[1]}oście ${m[2]}${m[3]}m` : name; }
function korekNow(W) {   // the facts now: [{ id, kto, c, most, pojazd, n, t, V, Z, q }] — pure: the world only
  if (!KOREK.on || !W || !W.veh || !korekMosty().length) return []; const out = [];
  for (const V of W.veh) { const b = korekBlock(W, V); if (!b) continue; const Z = korekZone(V, b.R), q = korekQueue(W, Z, V), n = q.filter((U) => U.ai).length;
    if (n < KOREK.min) continue;
    out.push({ id: `most:${V.outBy}:${V.outC}`, kto: V.outBy, c: V.outC, most: b.R.o.name, pojazd: KOREK.heavy[V.id], n, t: Math.max(0, Math.floor((W.cycle - V.outC) / KOREK.cps)), V, Z, q }); }
  return out; }
function korekLive(W, kto, c) {   // the blocker of the fact (kto, c) still stands on its bridge → { V, R }, else null
  if (!KOREK.on || !W || !W.veh) return null; const V = W.veh.find((U) => U.outBy === kto && U.outC === c); const b = korekBlock(W, V); return b ? { V, R: b.R } : null; }
const korekStoi = (W, r) => W.veh.some((U) => (U.uid ?? U) === r.vid && U.sinkT == null && Math.abs((r.Z.hz ? U.st.x : U.st.y) - r.Z.u) < KOREK.stoi
  && Math.abs((r.Z.hz ? U.st.y : U.st.x) - r.Z.v) < KOREK.stoi);   // the record's blocker still stands where it blocked (a player in it or not)
const korekFakt = (r) => `korek na ${korekGdzie(r.most)}, przyczyna: gracz, ${korekAuta(r.n)}, od ${r.t} s`;
function korekLook(W) {   // the observer: one look between steps (twice in a step: the same) → its records, newest last
  if (!KOREK.on || !W || !W.veh) return []; let O = KOREKOBS.get(W); if (!O) KOREKOBS.set(W, (O = { c: -1, facts: new Map() }));
  if (O.c === W.cycle) return [...O.facts.values()]; O.c = W.cycle;
  for (const F of korekNow(W)) { const vid = F.V.uid ?? F.V, recs = [...O.facts.values()]; let r = recs.find((Q) => Q.ids.has(F.id));
    if (!r && (r = recs.find((Q) => Q.vid === vid && Q.most === F.most && Q.rozladowana == null))) {   // the same vehicle left again on the same bridge
      r.ids.add(F.id); r.cur[0] = F.kto; r.cur[1] = F.c; r.koniec = null; continue; }   // before its queue drained: the same blockage (its id, its start, its line)
    if (!r) { r = { id: F.id, ids: new Set([F.id]), vid, cur: [F.kto, F.c], kto: F.kto, c0: F.c, most: F.most, pojazd: F.pojazd, seen: W.cycle, last: W.cycle, n: 0, nMax: 0,
      t: 0, kolejka: new Set(), zawrocily: new Set(), radiowozy: new Set(), poscig: false, karetka: null, koniec: null, rozladowana: null, Z: F.Z };
      O.facts.set(F.id, r); if (O.facts.size > KOREK.keep) O.facts.delete(O.facts.keys().next().value); } }
  for (const r of O.facts.values()) { if (r.rozladowana != null) continue; const L = r.koniec == null ? korekLive(W, r.cur[0], r.cur[1]) : null;
    if (r.koniec == null && !L) r.koniec = W.cycle;
    const Z = L ? (r.Z = korekZone(L.V, L.R)) : r.Z, q = korekQueue(W, Z, L ? L.V : null), cars = q.filter((U) => U.ai);
    if (!L) { if (!cars.length && !korekStoi(W, r)) r.rozladowana = W.cycle; continue; }   // (gone: the queue left behind drains by itself — only once the
    // blocker is off its spot too: got back in, the bus not moved, the lanes are still shut, an empty queue then is not a drained one)
    r.last = W.cycle; r.n = cars.length; r.nMax = Math.max(r.nMax, r.n); r.t = Math.max(0, Math.floor((W.cycle - r.c0) / KOREK.cps));
    for (const U of cars) r.kolejka.add(U.uid ?? U);
    for (const U of q) if (U.t.police) { r.radiowozy.add(U.uid ?? U); if (U.cop && U.cop.mode === 'chase') r.poscig = true; }
    for (const U of q) if (U.t.amb) r.karetka = 'stoi w korku';
    for (const U of W.veh) { if (!U.ai || !korekOn(Z.R, U.st.x, U.st.y, 0.5)) continue;
      if (typeof U.ai.turnFor === 'string' && U.ai.turnFor[0] === 'u' && Math.abs((Z.hz ? U.st.x : U.st.y) - Z.u) < KOREK.back + 6) r.zawrocily.add(U.uid ?? U);
      if (U.t.amb && U.svc && U.svc.phase === 'out' && r.karetka == null) r.karetka = 'w akcji, nie w tym korku'; } }
  return [...O.facts.values()]; }
const korekLog = (W) => korekLook(W).map((r) => ({ id: r.id, most: r.most, pojazd: r.pojazd, kto: r.kto, od: r.c0, wyjscia: r.ids.size, widziany: r.seen, n: r.n, nMax: r.nMax, t: r.t,
  kolejka: r.kolejka.size, zawrocily: r.zawrocily.size, radiowozy: r.radiowozy.size, poscig: r.poscig, karetka: r.karetka, koniec: r.koniec, rozladowana: r.rozladowana,
  fakt: korekFakt(r) }));
function korekAuto(W, A, play, telling) {   // mg_auto.js: the uncle's line, once per fact id, when it has lasted `wait` steps and he is not telling a joke
  if (!KOREK.on || !MG.on) return; const said = A.korek || (A.korek = new Set());
  for (const r of korekLook(W)) { if (said.has(r.id) || r.koniec != null || r.n < KOREK.min || W.cycle - r.seen < KOREK.wait || telling()) continue;
    said.add(r.id); play('mg.korek', { kto: r.cur[0], c: r.cur[1], n: Math.min(99, r.n), t: Math.min(3599, r.t), i: mgRnd(W, A, 64) }); } }   // (the leaving now: the host's check finds it; t from the first)
const korekLines = (W, a) => { const L = korekLive(W, a.kto, a.c), p = L ? KOREK.heavy[L.V.id] : 'autobus';
  return { lk: 'korek_' + p, v: { most: L ? L.R.o.name : 'most', auta: korekAuta(a.n), czas: `od ${a.t} sekund` } }; };
Object.assign(OPS, {
  'mg.korek': { args: { kto: ['player', false], c: ['int', 0, 2147483647], n: ['int', 0, 99], t: ['int', 0, 3599], i: ['int', 0, 63] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => { const o = { k: 'korek', i: a.i, dla: a.kto, ...korekLines(W, a) }; return mgText(W, o); },
    check: (W, a) => { if (!KOREK.on) return 'wyłączone'; const id = `most:${a.kto}:${a.c}`; if (W.mg && W.mg.korek && W.mg.korek.includes(id)) return 'już było';
      return korekLive(W, a.kto, a.c) ? null : 'nieaktualne'; },   // D346: the fact must still hold at the host when the command runs
    run: (W, a) => { const S = mgState(W), id = `most:${a.kto}:${a.c}`; (S.korek || (S.korek = [])).push(id); if (S.korek.length > KOREK.mg) S.korek.shift();
      mgOut(W, { at: W.cycle + 1, k: 'korek', i: a.i, dla: a.kto, f: [a.kto, a.c], ...korekLines(W, a) }); return null; } } });
MG.live.korek = (W, o) => !!(o.f && korekLive(W, o.f[0], o.f[1]));   // (a due line whose blocker is gone: not read — mg.js mgDue)
