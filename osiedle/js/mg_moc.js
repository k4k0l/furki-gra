// @furki rank=915 core
// @furki export=MOC,mocParse,mocAsk,mocDoMnie,mocCmds,mocGracz,mocHear,mocWait,mocLater,mocAuto,mocZad,mocAdr
// @furki switch=MGMOC url=mgmoc default=on z=Z458 d=D910 v=v269 — MGMOC=0: the game master as v268 — v268's prompt, tasks, greetings and token
// @furki switch=MGMOC — cap, no catalog, a chat line needs „wuj…”, a line during a joke is dropped, no parser (the ops stay on the tape for a replay)
// furki — Z458 P1 (Michał 27.12 13:35: „Wujek musi mieć większą władzę! Tylko robi sobie żarty ale nie ma mocy sprawczej... ja mówię zrób coś z
// tą śnieżycą to każe mi się ogrzać przy ognisku ;P nie ma zamiany w zombie albo on po prostu odmawia zamiany w zombie...”), Z456 (the model
// passive, „Jak poprosić o coś mistrz gry? czemu się nie odzywa?”); zmgmoc, D910–D916, OWN. The causes (LM Studio's log of 27.12): a chat line
// was put to the model as „odpowiedz … {"komenda": "powiedz"}” — the only thing it was allowed to do was talk, and its catalog had no weather,
// no zombie, no police, no events; the initiative's task said „powiedz only on a new fact, an empty list: say nothing” — so „nic” 9 times in
// 10; a line without „wuj” never reached him, one during a joke was dropped. Here: the game master's HANDS — ops of the tape (tape.js: enums,
// whole numbers, player ids; checked by the host, run at the step, recorded — a replay needs no model), each with its own short notice:
//   moc.pogoda   {w, …}        — the weather now for everyone (slonce ends a snowstorm, zegar gives it back to the clock) — W.weather
//   moc.forma    {dla, forma}  — zombie, różowe, ogon, wózek on a player, or „czlowiek” (back) — objstep.js playerForm / formEnd
//   moc.policja  {dla, lv}     — the police after a player (his level up to lv) or called off (0) — police.js raiseWanted, police_fair.js copsHome
//   moc.bron     {dla, typ, daj} — a weapon with its ammo given, or taken (one kind or all) — weapons.js WEAPON, CRATE
//   moc.kasa     {dla, n}      — the uncle's tokens (karty.js — the game's money) given or taken, ±1–3
//   moc.start    {id}          — a scenario of the catalog (scen.js: the race „Wyścig o Złotą Felgę”, żniwa, parada, awantura) at a player's word
//   moc.zdarzenie {co, dla}    — near a player: a car set alight (pozar), a crate dropped (zrzut), a horde of zombies walking at him (horda)
//                                (no „korek” — fix round: a closed street only rerouted the AI traffic, nothing drew it — D919)
// plus what was there: tryb.start / tryb.stop (tryb.js), lg.start / lg.stop (list_gonczy.js), the scenarios, polls and lines (mg_model.js).
// Every op carries prosba (1: a player asked — the host set it, never the model's word; 0: his own initiative — then the pace's class is
// checked, mg_tempo.js tempoCheck, and noted) and cicho (1: the model's own words go with it — no notice of the op's own; mg_model.js
// mgmCmds clears it when its words are refused by the pace). Fix round (review of 7044dd31, D917, D918): a player's wish has HIS OWN
// pace (mocLim — W.moc.lim by the one who asked: 3 s between two wishes granted, tokens once in 3 min, a weapon once a minute, the police
// on another once in 90 s and +2 levels at most, his own police called off once in 3 min, a form or an event on another once in 45 s;
// the refusal „za często” — the uncle says so); what a player asked for is kept from the uncle's own initiative for 3 min (W.moc.prot:
// the weather, a player's form, a player's police — „gracz prosił”); a weather of his (asked or not) gives way to the clock after 5 min
// (mocAuto plays moc.pogoda {w: 'powrot'}); a form a player asked for HIMSELF is the uncle's gift (objstep.js playerForm why 'prosba':
// FORMY[f].dar, formy.js — no police for a zombie asked for), on another player it stays the punishment with its police.
// The model's commands (mg_model.js MGM.kom / MGM.ext): pogoda, zamien, policja, bron, kasa, start, wyscig, zdarzenie, list, list_stop,
// koniec_trybu; „gracz”: a nick, „ja”/„mnie” (the one who asked) or „wszyscy”. The parser (mocParse) reads a plain request the same way —
// „zrób coś z tą śnieżycą”, „zamień mnie w zombie”, „zrób derby” — for the automat (no model, or its limit reached) and when the model
// answered a clear request with words alone (mg_model.js mgmDrain: the request done anyway). mocDoMnie: a line that asks the game for
// something it can do reaches him without „wuj…” (mg_auto.js); mocLater: a request during a joke or while the model thinks waits (≤ 45 s).
const MOC = { on: CITYSW('mgmoc', typeof FURKI_MGMOC !== 'undefined' ? FURKI_MGMOC : true), who: ['host', 'local', 'auto', 'agent'],
  pogody: ['slonce', 'deszcz', 'ulewa', 'snieg', 'mgla', 'zegar'], bronie: ['pistol', 'mg', 'rocket', 'flame', 'wszystko'],
  zdarzenia: ['pozar', 'zrzut', 'horda'], klasy: { pogoda: 'S', forma: 'S', policja: 'S', bron: 'S', kasa: 'S', zdarzenie: 'S' },
  zrzutMax: 6, hordaN: 6, hordaTtl: 90, pozar: [2, 16], horda: [9, 16], later: 45, laterMax: 8, cps: 23,
  lim: { gap: 3, kasa: 180, bron: 60, policja: 90, odwolaj: 180, inny: 45 }, polUp: 2, kasaMax: 2, prot: 180, pogS: 300,   // (seconds; fix round D917)
  inny: [], odDla: [], protK: {}, parse: [], limK: {}, goly: [], zadExt: [], odmowy: {}, zawsze: new Set() };   // (v281j D2581: mg_reg.js's last reader of a line,
// its refusals' own lines, the commands the automat reads even with a model set)   // (round 2: what mg_czar.js adds — its kinds' pace on another, the asker in dla, the protection,
// its parser rows; round 3: its own pace classes — limK — and its bare-command shapes — goly)
Object.assign(RND, { MOC: 97 });   // (rnd.js: its own stream — which crate, which car, which line)
const mocFlags = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
const mocNick = (s) => (typeof mgNorm === 'function' ? mgNorm(s).join('') : String(s).toLowerCase());
const mocP = (W, id) => W.players.find((Q) => Q.id === id) || null;
const mocSt = (W) => W.moc || (W.moc = { lim: {}, prot: {}, pogEnd: 0 });   // (host-checked state of the ops: run at the step, never sent — NETF-less)
const mocOd = (a, k) => (k === 'pogoda' || k === 'start' || MOC.odDla.includes(k) ? a.dla : a.od);   // (the one who asked: pogoda/start carry him in dla)
function mocLimK(a, k) {   // the class of his own pace a wish falls in (besides the gap between any two) — or null
  const od = mocOd(a, k); if (MOC.limK[k]) return MOC.limK[k](a, od); if (k === 'kasa') return 'kasa'; if (k === 'bron') return a.daj ? 'bron' : a.dla !== od ? 'inny' : null;
  if (k === 'policja') return a.dla !== od ? (a.lv > 0 ? 'policja' : 'inny') : a.lv === 0 ? 'odwolaj' : null;
  if (k === 'zdarzenie') return a.co === 'zrzut' ? 'bron' : a.dla !== od ? 'inny' : null; if (k === 'forma' || MOC.inny.includes(k)) return a.dla !== od ? 'inny' : null; return null; }
const mocProtK = (a, k) => (k === 'pogoda' ? 'pogoda' : k === 'forma' ? 'f' + a.dla : k === 'policja' ? 'p' + a.dla : MOC.protK[k] ? MOC.protK[k](a) : null);
function mocPace(W, a, k) {   // a player's wish: his own pace (D917); his own idea: what a player asked for stays (D918), then the pace's class
  const c = W.cycle, s = MOC.cps, S = W.moc;
  if (a.prosba) { const od = mocOd(a, k); if (od == null) return null; const L = (S && S.lim[od]) || {}; if (L.any === c && L.i === a.i) return null;   // (one wish
    // for several — „wszystkich w zombie”: its ops at one step, one i)
    if (c - (L.any ?? -1e9) < MOC.lim.gap * s) return 'za często';
    const q = mocLimK(a, k); return q && c - (L[q] ?? -1e9) < MOC.lim[q] * s ? 'za często' : null; }
  const pk = mocProtK(a, k); if (pk && S && S.prot[pk] > c) return 'gracz prosił'; return tempoCheck(W, MOC.klasy[k]); }
function mocNote(W, a, k) { if (!a.prosba) { tempoNote(W, MOC.klasy[k]); return; } const S = mocSt(W), od = mocOd(a, k), pk = mocProtK(a, k);
  if (od != null) { const L = S.lim[od] || (S.lim[od] = {}), q = mocLimK(a, k); L.any = W.cycle; L.i = a.i; if (q) L[q] = W.cycle; }
  if (pk) S.prot[pk] = W.cycle + MOC.prot * MOC.cps; }
const mocPolLv = (W, a, P) => { const old = P.wanted || 0; let lv = Math.min(a.lv, polOf(W).max);   // (a wish on another: +2 at most)
  if (a.prosba && a.od != null && a.od !== a.dla && lv > old) lv = Math.min(lv, old + MOC.polUp); return lv; };
function mocSay(W, a, lk, v) {   // the op's own short notice — unless the model's words go with it (cicho)
  if (!a.cicho) mgOut(W, { at: W.cycle + 1, k: 'moc', lk, i: a.i | 0, dla: a.dla ?? null, v: v || {} }); }
const mocLive = (P) => !!P && !P.dead && !P.busted;
function mocNear(W, P, r0, r1, ok) {   // the nearest thing of `ok` r0–r1 b from a player (cars: W.veh)
  const p = posOf(W, P); let best = null, bd = 1e9;
  for (const V of W.veh) { if (!ok(V)) continue; const d = Math.hypot(V.st.x - p.x, V.st.y - p.y); if (d >= r0 && d <= r1 && d < bd) { bd = d; best = V; } }
  return best; }
const mocCarOk = (W) => (V) => V.ai && V.state === 'ok' && !(V.onFire > 0) && !V.t.boat && !V.t.police && V.sinkT == null && !W.players.some((Q) => Q.car === V);
function mocRing(W, P, r0, r1, seq) {   // points r0–r1 b from a player, out of everyone's view, on the map (12 tries by the op's seq)
  const p = posOf(W, P), out = [];
  for (let k = 0; k < 12; k++) { const a = (h32(RND.MOC, W.seed | 0, seq, k) % 360) * D2R, r = r0 + (h32(RND.MOC, W.seed | 0, seq, k, 1) % 100) / 100 * (r1 - r0);
    const x = p.x + Math.sin(a) * r, y = p.y + Math.cos(a) * r; if (x < 1 || y < 1 || x > WW - 2 || y > WH - 2) continue; if (NEAR.out(W, x, y, 1)) out.push([x, y]); }
  return out; }
const MOCZ = {   // the events: check (pure) → null or why; run → null or why (nothing written on a refusal)
  pozar: { check: (W, P) => (mocNear(W, P, MOC.pozar[0], MOC.pozar[1], mocCarOk(W)) ? null : 'nie ma czego podpalić w pobliżu'),
    run: (W, P) => { const V = mocNear(W, P, MOC.pozar[0], MOC.pozar[1], mocCarOk(W)); igniteCar(W, V); V.onFire = Math.max(V.onFire, Math.round(FIRE.boom * 0.4)); return null; } },
  zrzut: { check: (W) => ((W.crates || []).filter((c) => c.mg && c.st !== 'gone').length >= MOC.zrzutMax ? 'za dużo zrzutów' : null),
    run: (W, P, a, m) => { const p = posOf(W, P), h = (p.heading || 0) * D2R, t = CRATE.types[h32(RND.MOC, W.seed | 0, m.seq) % CRATE.types.length];
      let x = p.x + Math.sin(h) * 1.6, y = p.y + Math.cos(h) * 1.6; if (typeof pushOutFixed === 'function') [x, y] = pushOutFixed(x, y, CRATE.r);
      (W.crates || (W.crates = [])).push({ x, y, type: t, st: 'crate', t: 0, mg: 1 }); return null; } },
  horda: { check: (W, P, a, seq) => (!OBJDEF.CAT.zombie ? 'brak zombie w tej grze' : W.peds.filter((p) => p.def && p.mode === 'obj').length + MOC.hordaN > OBJ.max
    ? 'za dużo obiektów' : null),
    run: (W, P, a, m) => { const p = posOf(W, P);   // (the first spot a column can walk from — objColumn refuses before it writes)
      for (const at of mocRing(W, P, MOC.horda[0], MOC.horda[1], m.seq)) { const r = objColumnAt(W, OBJDEF.CAT.zombie, at[0], at[1], p.x, p.y, MOC.hordaN, MOC.hordaTtl * MOC.cps, m.seq);
        if (typeof r !== 'string') return null; } return 'nie ma skąd przyjść'; } } };
function mocFormCheck(W, a) {   // moc.forma: the player, his form (another one is replaced; back to „czlowiek” only from one), the protection after one
  const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma'; if (!P.form && a.forma === 'czlowiek') return 'nie ma czego zdejmować';
  if (!a.prosba && P.form && P.form.why === 'prosba') return 'gracz prosił';   // (his gift — the uncle's own idea never swaps nor lifts it)
  if (a.forma === 'czlowiek') return mocPace(W, a, 'forma');
  if (P.form && P.form.f === a.forma) return 'już jest ' + FORMY[a.forma].nazwa; if (!P.form && P.formProt > W.cycle && a.od !== a.dla) return 'ochrona po karze';
  const D = odefByName(a.forma); if (D && !(W.odefs && W.odefs[D.dig]) && Object.keys(W.odefs || {}).length >= OBJDEF.max) return 'za dużo definicji';
  return mocPace(W, a, 'forma'); }
Object.assign(OPS, {   // the game master's hands (tape.js): enums, whole numbers, player ids — never text
  'moc.pogoda': { args: { w: ['enum', [...MOC.pogody, 'powrot']], dla: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => 'pogoda: ' + a.w,
    check: (W, a) => (!POG.on && ['ulewa', 'snieg', 'mgla'].includes(a.w) ? 'tej pogody tu nie ma'   // (D2190: SNIEG off — snow refused, the next line)
      : a.w === 'snieg' && !SNIEG.on ? MOCBEZSN   // (powrot: his weather's time is up — mocAuto's only;
      : a.w === 'powrot' ? (W.moc && W.moc.pogEnd && W.cycle >= W.moc.pogEnd ? null : 'jeszcze nie') : mocPace(W, a, 'pogoda')),   // never the model's word)
    run: (W, a) => { const w = a.w === 'powrot' ? 'zegar' : a.w; OPS['weather.set'].run(W, { w });   // (nit 8: the tape's own weather writes, pogoda_sluzby.js's rows)
      if (POG.on && w !== 'zegar') W.weather.id = w === 'slonce' ? 'sucho' : w;   // (sucho: the snowstorm's snow on the ground goes too, pogoda.js)
      const S = mocSt(W); S.pogEnd = w === 'zegar' ? 0 : W.cycle + MOC.pogS * MOC.cps; if (a.w === 'powrot') { delete S.prot.pogoda; mocSay(W, a, 'moc_pogoda_zegar'); return null; }
      mocNote(W, a, 'pogoda'); mocSay(W, a, 'moc_pogoda_' + a.w); return null; } },
  'moc.forma': { args: { dla: ['player', false], forma: ['enum', () => [...FORMY.ids, 'czlowiek']], sek: ['int', 20, 180], od: ['player', true], ...mocFlags },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => `${mgNick(W, a.dla)}: ${a.forma}`, check: mocFormCheck,
    run: (W, a) => { const P = mocP(W, a.dla); if (P.form) formEnd(W, P, 'mg');   // (asked for himself: the uncle's gift, no police — D918)
      if (a.forma !== 'czlowiek') { const no = playerForm(W, P, a.forma, a.sek * MOC.cps, a.prosba && a.od === a.dla ? 'prosba' : 'mg'); if (no) return no; }
      else P.formProt = W.cycle; mocNote(W, a, 'forma'); mocSay(W, a, 'moc_forma_' + a.forma); return null; } },
  'moc.policja': { args: { dla: ['player', false], lv: ['int', 0, 5], od: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `policja: ${mgNick(W, a.dla)} → ${a.lv}`,
    check: (W, a) => { const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma'; if (a.lv > 0 && polOf(W).off) return 'policja ma wolne';
      const lv = mocPolLv(W, a, P); return lv === (P.wanted || 0) ? 'już tak jest' : mocPace(W, a, 'policja'); },
    run: (W, a) => { const P = mocP(W, a.dla), old = P.wanted || 0, lv = mocPolLv(W, a, P);
      if (lv > old) raiseWanted(W, lv - old, 'wujek nasłał policję', P);
      else { P.wanted = lv; P.wantedFlash = 40; if (lv < 5) P.roadblock = false; if (!lv && typeof copsHome === 'function') copsHome(W, P); }
      mocNote(W, a, 'policja'); mocSay(W, a, lv > old ? 'moc_policja_tak' : 'moc_policja_nie', { poziom: lv }); return null; } },
  'moc.bron': { args: { dla: ['player', false], typ: ['enum', MOC.bronie], daj: ['int', 0, 1], od: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `${a.daj ? 'daj' : 'zabierz'} ${a.typ}: ${mgNick(W, a.dla)}`,
    check: (W, a) => { const P = mocP(W, a.dla); if (!mocLive(P) || !P.inv) return 'gracza nie ma'; if (a.daj && a.typ === 'wszystko') return 'jaką broń?';
      if (!a.daj && !(a.typ === 'wszystko' ? MOC.bronie.some((t) => P.inv[t] > 0) : P.inv[a.typ] > 0)) return 'nie ma czego zabrać'; return mocPace(W, a, 'bron'); },
    run: (W, a) => { const P = mocP(W, a.dla);
      if (a.daj) { const w = WEAPON[a.typ]; P.inv[a.typ] = Math.min(CRATE.cap * w.perCount, (P.inv[a.typ] || 0) + CRATE.ammo[a.typ] * w.perCount); P.weapon = a.typ; }
      else { for (const t of a.typ === 'wszystko' ? MOC.bronie.slice(0, -1) : [a.typ]) P.inv[t] = 0; if (a.typ === 'wszystko' || P.weapon === a.typ) P.weapon = null; }
      W.sfx.push({ type: 'pickup', to: P.id }); mocNote(W, a, 'bron'); mocSay(W, a, a.daj ? 'moc_bron_daj' : 'moc_bron_zabierz', { bron: a.typ === 'wszystko' ? 'całą broń' : WEAPON[a.typ].name });
      return null; } },
  'moc.kasa': { args: { dla: ['player', false], n: ['int', -3, 3], od: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `żetony ${a.n > 0 ? '+' : ''}${a.n}: ${mgNick(W, a.dla)}`,
    check: (W, a) => { if (typeof KARTY !== 'object' || !KARTY.on) return 'w tej grze nie ma żetonów'; const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
      if (!a.n) return 'ile?'; if (a.prosba && a.od != null && Math.abs(a.n) > MOC.kasaMax) return 'za dużo';
      const t = kartyTok(W, a.dla); if (a.n > 0 && t >= KARTY.max) return 'pełna sakiewka'; if (a.n < 0 && !t) return 'nie ma czego zabrać';
      return mocPace(W, a, 'kasa'); },
    run: (W, a) => { kAdd(W, a.dla, a.n); mocNote(W, a, 'kasa'); mocSay(W, a, a.n > 0 ? 'moc_kasa_daj' : 'moc_kasa_zabierz', { n: Math.abs(a.n), zetony: odmLiczba(Math.abs(a.n), 'żeton', 'żetony', 'żetonów') }); return null; } },
  'moc.start': { args: { id: ['enum', () => SCEN.ids], dla: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 3 * 23,
    show: (W, a) => 'na prośbę: ' + VENUE.defs[a.id].show.legenda,
    check: (W, a) => (!pollHere(a.id) ? 'na tej planszy nie ma na to miejsca' : venueCheck(W, a.id) || (a.prosba ? null : tempoCheck(W, tempoRozm(a.id)))),
    run: (W, a, m) => { const r = venueStart(W, a.id, { seed: h32(RND.VENUE, W.seed | 0, m.seq), by: m.by, pod: 0 }); if (typeof r === 'string') return r;
      tempoNote(W, tempoRozm(a.id), r.n); return null; } },
  'moc.zdarzenie': { args: { co: ['enum', MOC.zdarzenia], dla: ['player', false], od: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 5 * 23,
    show: (W, a) => `${a.co} przy ${mgNick(W, a.dla)}`,
    check: (W, a) => { const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma'; return MOCZ[a.co].check(W, P, a) || mocPace(W, a, 'zdarzenie'); },
    run: (W, a, m) => { const no = MOCZ[a.co].run(W, mocP(W, a.dla), a, m); if (no) return no; mocNote(W, a, 'zdarzenie'); mocSay(W, a, 'moc_zdarzenie_' + a.co); return null; } } });
// ---- the model's commands → the tape's (mg_model.js mgmCmds: each checked by mgmValid before anything is played)
function mocGracz(W, g, R) {   // „gracz” → [ids]: a nick (as the game shows it, letters only compared), „ja”/„mnie”/none (the one who asked), „wszyscy”
  const people = W.players.filter((Q) => !Q.bot), lead = people.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0];   // (his own idea, no one named:
  const me = R && R.dla != null ? [R.dla] : lead && (!R || R.kind !== 'czat') ? [lead.id] : [];   // the leader)
  if (g == null || g === '') return me; if (typeof g !== 'string') return [];
  const gn = /^\s*gracz\w*\s*(\d{1,2})\s*$/i.exec(g); if (gn) { const X = W.players.find((Q) => mgNick(W, Q.id).toLowerCase() === 'gracz ' + gn[1]); return X ? [X.id] : []; }
  const n = mocNick(g); if (['ja', 'mnie', 'mi', 'mna', 'mój', 'moj', 'siebie'].includes(n) || /^(ja|mnie)$/.test(n)) return me;
  if (/^(wszyscy|wszystkich|kazdy|kazdego|kazdemu|wszystkim|wszystko)$/.test(n)) return people.map((Q) => Q.id);
  const Q = mocByNick(W, n); if (Q) return [Q.id];
  if (MOCKIN.test(' ' + n + ' ')) { const o = people.filter((X) => !R || X.id !== R.dla); return o.length === 1 ? [o[0].id] : []; }   // („syna”, „tatę”: the only other)
  return []; }
const MOCKIN = / (syn|syna|synowi|synem|synek|synka|tata|tate|tato|tacie|ojciec|ojca|ojcu|kolega|kolege|koledze|brat|brata|bratu|go|jego|niego|tamtego|tamten) /;
function mocByNick(W, n) {   // a player by his nick as written — the whole, its start (3+), or its Polish case form („Michała”, „Syna”, „Zenkowi”)
  const N = (X) => mocNick(mgNick(W, X.id)); if (!n) return null;
  return W.players.find((X) => N(X) === n) || W.players.find((X) => n.length >= 3 && N(X).startsWith(n))
    || W.players.find((X) => { const k = N(X); return k.length >= 3 && n.startsWith(k.length > 4 ? k.slice(0, -1) : k) && n.length - k.length <= 3; }) || null; }
function mocArgs(o, R, txt) { return { prosba: R && R.kind === 'czat' ? 1 : 0, cicho: txt ? 1 : 0, i: h32(RND.MOC, R ? R.q | 0 : 0) % 64 }; }   // (the host's flags)
const mocOdOf = (R) => (R && R.kind === 'czat' && R.dla != null ? R.dla : undefined);   // (the one who asked — his own pace, D917)
const mocEnum = (v, L, map) => { const s = typeof v === 'string' ? mocNick(v) : ''; const k = map[s] || s; return L.includes(k) ? k : null; };
const MOCPOG = { sucho: 'slonce', slonce: 'slonce', sloneczko: 'slonce', ladna: 'slonce', pogodnie: 'slonce', koniec: 'slonce', stop: 'slonce', brak: 'slonce',
  normalna: 'zegar', zwykla: 'zegar', zegar: 'zegar', auto: 'zegar', snieg: 'snieg', sniezyca: 'snieg', zamiec: 'snieg', burza: 'ulewa', ulewa: 'ulewa', deszcz: 'deszcz',
  mzawka: 'deszcz', mgla: 'mgla' };
const MOCBEZSN = 'śniegu nie ma';   // v277c (D2190, Michał 30.12: „Rezygnujemy ze śnieżycy”): SNIEG off — snow asked for is refused (the enum keeps it: a tape)
const mocSnieg = (o) => !SNIEG.on && !!o && o.komenda === 'pogoda' && o.rodzaj === 'snieg';   // (a request for snow while there is none)
const MOCBRON = { pistolet: 'pistol', pistol: 'pistol', karabin: 'mg', mg: 'mg', automat: 'mg', wyrzutnia: 'rocket', rakieta: 'rocket', rocket: 'rocket', bazoka: 'rocket',
  miotacz: 'flame', flame: 'flame', wszystko: 'wszystko', wszystkie: 'wszystko', cala: 'wszystko', bron: 'wszystko' };
function mocPogTekst(t) {   // the one weather its words name — none or two („nie ma już śnieżycy, słońce”: a probe of 27.12) → null
  const s = ' ' + (typeof mgNorm === 'function' ? mgNorm(t) : []).join(' ') + ' ', F = { snieg: / (snie|zamiec)/, ulewa: / (ulew|burz)/, mgla: / mgl/, deszcz: / (deszcz|leje )/,
    slonce: / (slonc|slonec)/ }, hit = Object.keys(F).filter((k) => F[k].test(s)); return hit.length === 1 ? hit[0] : null; }
const mocTekst = (t, F) => { const s = ' ' + (typeof mgNorm === 'function' ? mgNorm(t) : []).join(' ') + ' ', hit = Object.keys(F).filter((k) => F[k].test(s));
  return hit.length === 1 ? hit[0] : null; };   // (the one thing its words name — none or two: null; gpt-oss's initiative left out „co”/„id”, Nucbox 27.12)
const MOCZT = { pozar: / (pozar|plon|pali|podpal|ogien)/, zrzut: / (zrzut|skrzyn|paczk)/, horda: / (hord|zombi|umarl)/ };
const MOCST = { wyscig: / (wyscig|felg|rajd)/, zniwa: / (zniw|kartofl)/, parada: / parad/, awantura: / (awantur|bojk|bazar)/ };
const MOCK = {   // komenda → (W, o, R, txt) → [{op, a}] or why
  pogoda: (W, o, R, txt) => { let w = mocEnum(o.rodzaj ?? o.pogoda ?? o.id, MOC.pogody, MOCPOG);   // (no „rodzaj” — gpt-oss: the one its words name)
    if (!w && o.rodzaj == null && typeof o.tekst === 'string') w = mocPogTekst(o.tekst); if (!w) return 'zła pogoda'; if (w === 'snieg' && !SNIEG.on) return MOCBEZSN;
    return [{ op: 'moc.pogoda', a: { w, dla: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt) } }]; },
  zamien: (W, o, R, txt) => { const f = mocEnum(o.forma ?? o.w ?? o.id, [...FORMY.ids, 'czlowiek'], { zombi: 'zombie', zywy: 'czlowiek', normalny: 'czlowiek', odczaruj: 'czlowiek',
    rozowy: 'rozowe', wozek: 'wozek', ogon: 'ogon' }); if (!f) return 'zła forma'; const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    const sek = Number.isInteger(o.sek) ? Math.max(20, Math.min(180, o.sek)) : 90;
    return L.map((id, k) => ({ op: 'moc.forma', a: { dla: id, forma: f, sek, od: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt || k) } })); },
  policja: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    return L.map((id, k) => { const P = mocP(W, id), lv = Number.isInteger(o.poziom) ? Math.max(0, Math.min(5, o.poziom)) : Math.min(5, ((P && P.wanted) || 0) + 2);
      return { op: 'moc.policja', a: { dla: id, lv, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } }; }); },
  bron: (W, o, R, txt) => { const t = mocEnum(o.rodzaj ?? o.bron ?? o.id, MOC.bronie, MOCBRON); if (!t) return 'zła broń'; const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    const daj = o.daj === false || o.daj === 0 || /^(zabierz|odbierz|nie)$/.test(mocNick(String(o.daj ?? ''))) ? 0 : 1;
    return L.map((id, k) => ({ op: 'moc.bron', a: { dla: id, typ: t, daj, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } })); },
  kasa: (W, o, R, txt) => { const m = mocOdOf(R) != null ? MOC.kasaMax : 3, n = Number.isInteger(o.ile) ? Math.max(-m, Math.min(m, o.ile)) : 2;   // (a wish: ±2 at most)
    const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    return L.map((id, k) => ({ op: 'moc.kasa', a: { dla: id, n, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } })); },
  start: (W, o, R, txt) => { let id = typeof o.id === 'string' && SCEN.ids.includes(o.id) ? o.id : null;
    if (!id && o.id == null && typeof o.tekst === 'string') { const t = mocTekst(o.tekst, MOCST); id = t && SCEN.ids.includes(t) ? t : null; } if (!id) return 'nieznany scenariusz';
    return [{ op: 'moc.start', a: { id, dla: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt) } }]; },
  wyscig: (W, o, R, txt) => MOCK.start(W, { ...o, id: 'wyscig' }, R, txt),
  zdarzenie: (W, o, R, txt) => { const co = mocEnum(o.co ?? o.id ?? o.rodzaj, MOC.zdarzenia, { ogien: 'pozar', podpal: 'pozar', paczka: 'zrzut', skrzynia: 'zrzut',
    zombie: 'horda', apokalipsa: 'horda' }) || (o.co == null && o.id == null && o.rodzaj == null && typeof o.tekst === 'string' ? mocTekst(o.tekst, MOCZT) : null);
    if (!co) return 'nieznane zdarzenie'; const L = mocGracz(W, o.gracz, R);
    if (!L.length && o.gracz != null && o.gracz !== '') return 'zły gracz';   // (a nick nobody has: refused, never the host instead — fix round)
    const id = L[0] ?? (W.players.find((Q) => !Q.bot) || {}).id; if (id == null) return 'zły gracz';
    return [{ op: 'moc.zdarzenie', a: { co, dla: id, od: mocOdOf(R), ...mocArgs(o, R, txt) } }]; },
  list: (W, o, R) => { const L = mocGracz(W, o.gracz, R); return L.length ? [{ op: 'lg.start', a: { dla: L[0] } }] : 'zły gracz'; },
  list_stop: () => [{ op: 'lg.stop', a: {} }],
  koniec_trybu: () => [{ op: 'tryb.stop', a: {} }] };
function mocCmds(W, o, R, txt) {   // a command object (the model's or the parser's) → the tape's commands or why
  const k = o && typeof o.komenda === 'string' ? o.komenda.trim().toLowerCase() : ''; const f = MOCK[k] || MOCK[MOCKOM[k]];
  if (f) return f(W, o, R, txt); if (k === 'tryb' && typeof MGM === 'object' && MGM.ext['tryb.start']) return MGM.ext['tryb.start'](W, o);
  return 'nieznana komenda'; }
const MOCKOM = { zombie: 'zamien', forma: 'zamien', kara_off: 'zamien', odczaruj: 'zamien', weather: 'pogoda', gliny: 'policja', pieniadze: 'kasa', zetony: 'kasa',
  event: 'zdarzenie', list_gonczy: 'list' };
// ---- the parser: a plain request (mgNorm's words: lower case, no Polish marks, repeats once) → the same command object, or null
const MOCIMP = ['zrob', 'zamien', 'daj', 'dawaj', 'wlacz', 'odpal', 'zacznij', 'startuj', 'pusc', 'sypnij', 'niech', 'zmien', 'przestan', 'wylacz', 'zabierz',
  'odbierz', 'nasl(?:ij|aj)', 'wyslij', 'posl(?:ij)?', 'odwolaj', 'zesl(?:ij)?', 'zrzuc', 'podpal', 'odczaruj', 'przywroc', 'ustaw', 'ogarnij', 'zalatw', 'napraw',
  'wezwij', 'odczep', 'dorzuc', 'zakoncz', 'przegon', 'skoncz', 'cofnij', 'upij', 'napusc', 'wytrzezwij', 'otrzezwij', 'przewin', 'przestaw', 'sciemnij', 'rozjasnij', 'wyczaruj', 'naslij',
  'przebij', 'przestrzel', 'zatrzymaj', 'przyspiesz', 'zakrec', 'nakrec', 'zamroz', 'zbombarduj', 'bombarduj', 'ostrzelaj',
  'zamknij', 'zablokuj', 'zagrodz', 'otworz', 'odblokuj', 'wypusc', 'zagon', 'zorganizuj', 'urzadz',
  'wylej', 'rozlej', 'posprzataj', 'sprzatnij', 'wytrzyj'];   // (v275s D2020: „wylej olej na moście”, „posprzątaj olej” — mg_olej.js)   // (v275r D2011: „zamknij ulicę”, „wypuść krowy”,
  // „zorganizuj festyn”, „urządź wyścig do kościoła” — mg_wladza2.js)   // (Z477, zopony D1244: „przebij mu
  // opony” — opony_ext.js; v275n D1982: „zatrzymaj czas”, „przyspiesz czas”, „zbombarduj syna” — mg_wladza.js)
const MOCVERB = new RegExp('(^| )(' + MOCIMP.join('|') + ')(cie|my)?(?= |$)');   // (round 2: a WHOLE imperative word — „zrobiłem”, „dajesz” are not asks)
// (fix round, D917: request VERBS only — „koniec”, „stop”, „start”, „chcę”, „rzuć”, „zostaw” were nouns or banter between the players)
const MOCIDIOM = / (daj\w* (mi |nam |mu )?spokoj|daj\w* (mi |nam )?znac|niech (to|cie|was) |zostaw\w* (mnie|go)|zrob\w* (mi |nam )?miejsce)/g;   // (banter — not asks)
const MOCIDIOM1 = new RegExp(MOCIDIOM.source);   // (the same, one test — no /g state)
const mocAsk = (t) => MOCVERB.test((' ' + (typeof mgNorm === 'function' ? mgNorm(t) : []).join(' ') + ' ').replace(MOCIDIOM, ' '));   // an explicit request verb
const MOCSTAN = / (jestes|jest|jestem|ty|mam|masz|ma|ale|uwaga|patrz|uciekaj|uciekamy|ida|idzie|jada|jedzie|byl|byla|bylo|widze|widzisz|znowu|juz|chyba|serio)( |$)/;   // a statement
const MOCWEND = new RegExp('(koniec|przestan|stop|zatrzymaj|wylacz|zabierz|usun|dosc|precz|wypierdal|skoncz)\\w* (\\w+ )?(\\w+ )?(snie|zamiec|deszcz|ulew|mgl|opad|pogod|burz|zim|pada)'
  + '|zrob\\w* cos z (ta |tym )?(snie|zamiec|deszcz|ulew|mgl|pogod|zim|mroz|burz)|(przestanie|przestalo|skonczy) (\\w+ )?pada');
// ---- round 2 (recheck of 03398b64, D960): WHO a line is said to. A request is only ever read from a line ADDRESSED to the game master — the
// vocative „wujku/wuju/wujaszku/mistrzu/Zdzisiu…” anywhere, „wujek,” „MG:” „Zdzisiek,” first and followed by a comma or a colon, „@wujek” „/mg” —
// or from a bare COMMAND to him: the whole line one clause, ≤ 6 words, its first word a world-verb (zrób, zamień, włącz, nasłij, upij…) and what it
// names a thing of the catalog („zrób noc”, „zamień mnie w zombie”, „zrób derby”). And only conservatively: the line is cut into its clauses
// (, . ! ? ; : – „bo” „ale” „a” „że” „żeby” „kiedy” „gdy”), the clause must hold the request verb, not negated („nie rób”), and the thing and
// the player are read from the verb on, in THAT clause — „zrób to szybko, gliny”, „przestań, policja jedzie!”, „zrób coś, zombie idą” are
// two clauses, the noun never the verb's. Banter between the players never reaches the parser nor the model (mg_auto.js toMe: mocDoMnie).
const MOCADRV = /^(wujku|wuju|wujciu|wujaszku|wujcio|wujas|mistrzu|zdzisiu|zdzisku|zdzichu|zdzisiaczku|zdzislawie|soltysie|soltysku|kazimierzu|redaktorze|zbyszku|zbychu|kuzynie|kuzynku|kuzynko)$/;   // (v285g: mg_persony.js's three too)   // (a vocative: said TO him, anywhere)
const MOCADRN = /^\s*[@/]?\s*(wujek|wujas|wujcio|mg|mistrz|zdzisiek|zdzichu|zdzisio|soltys|sołtys|redaktor|zbyszek|kuzyn)\s*[,:!]/i, MOCADRT = /^\s*[@/]\s*(wuj|mg)/i;   // (first, then a comma)
const MOCGRZ = new Set(['prosze', 'plis', 'pls', 'please', 'no', 'dobra', 'hej', 'ej', 'siema', 'szybko', 'teraz', 'juz', 'blagam']);   // (courtesy — none of the ask)
const MOCSTRICT = /^(zrob|zamien|wlacz|wylacz|wylej|rozlej|nasl(ij|aj)|zesl(ij)?|odwolaj|odczaruj|przywroc|ustaw|upij|napusc|przewin|przegon|sciemnij|rozjasnij|wyczaruj|przebij|przestrzel)(cie)?$/;
// ---- round 3 (reviews of a929cf52, D966): a bare command is the verb with its catalog object right after it and NOTHING else — the shapes below
// (and mg_czar.js's), the whole line; '@' is a player (mnie, syna, tatę, go, a nick — never „się”, „to”, „mu”, „sobie”); no adverbial, no time phrase
// („zrób to w nocy”, „zrób unik przed policją”, „ustaw się na derby”, „zamień auto na radiowóz”, „zrób kanapkę z rana” — banter, never a request)
const MOCKTO = /^(mnie|nas|syna|synka|tate|tatusia|ojca|kolege|brata|go|jego|niego|gracza|wszystkich)$/;
MOC.goly.push('zrob (?:snieg|sniezyce|zamiec|deszcz|ulewe|burze|mgle|slonce)', 'zrob cos z (?:ta |tym |tymi )?(?:sniezyca|sniegiem|zamiecia|deszczem|ulewa|mgla|pogoda|burza)',
  '(?:wylacz|zabierz|odwolaj) (?:snieg|sniezyce|zamiec|deszcz|ulewe|burze|mgle)', '(?:zamien|zrob) @ (?:w|na) (?:zombie|zombi|zombiaka|rozowe|rozowego|rozowa)',
  '(?:odczaruj|przywroc) @', '(?:zrob|odpal|wlacz) (?:derby|wyscig|zniwa|parade|awanture|oblawe|kuriera|ziemniaka|kury|taksowki)',
  '(?:naslij|naslaj|zeslij|wyslij) (?:policje|gliny|psy|radiowoz|radiowozy) na @', 'odwolaj (?:policje|gliny|psy|poscig|radiowozy)', 'zrob (?:zrzut|pozar|horde)(?: zombie)?');
function mocGoly(W, w) {   // → true: the words are one bare shape whole, its players real ones
  const s = w.join(' ');
  for (const src of MOC.goly) { const m = new RegExp('^' + src.replace(/@/g, '(\\w+)') + '$').exec(s); if (!m) continue;
    if (m.slice(1).every((x) => x == null || MOCKTO.test(x) || (x.length >= 3 && !!mocByNick(W, x)))) return true; }
  return false; }
const mocBezPl = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[łŁ]/g, 'l');
function mocAdr(text) {   // → true: the line is said TO the game master (D960)
  if (typeof text !== 'string') return false; const raw = mocBezPl(text); if (MOCADRN.test(raw) || MOCADRT.test(raw)) return true;
  return (typeof mgNorm === 'function' ? mgNorm(text) : []).some((x) => MOCADRV.test(x)); }
const mocZdania = (t) => mocBezPl(t).split(/[,.;:!?…]+|\s[–—-]+\s|\s(?:bo|ale|a|ze|zeby|kiedy|gdy)\s/i).map((x) => x.trim()).filter(Boolean);
function mocNum(W, raw) {   // „gracz 2”, „gracza 2” (mgNorm drops the digit) → that player's nick, or undefined
  const m = /gracz\w*\s*(\d{1,2})/i.exec(raw); if (!m) return undefined; const n = m[1];
  const X = W.players.find((Q) => mgNick(W, Q.id).toLowerCase() === 'gracz ' + n) || W.players.find((Q) => String(Q.id) === n); return X ? mgNick(W, X.id) : null; }
function mocZad(W, text, Q) {   // v281j (D2581): mocZad0's reading, else the registry's (mg_reg.js regZad — „daj mi wyrzutnię”, „chcę czołg”, „noc” alone)
  const z = mocZad0(W, text, Q); if (z || !MOC.on) return z; for (const f of MOC.zadExt) { const r = f(W, text, Q); if (r) return r; } return null; }
function mocZad0(W, text, Q) {   // the request a line makes of the game master → { o (mocParse's command), adr } or null (D960)
  if (!MOC.on || typeof text !== 'string' || typeof mgNorm !== 'function') return null; const adr = mocAdr(text), parts = mocZdania(text);
  const odd = (w) => w.filter((x) => !MOCADRV.test(x) && !MOCGRZ.has(x) && !(x === 'wujek' || x === 'mg' || x === 'zdzisiek'));
  if (!adr) {   // a bare command: one clause, ≤ 6 words, a world-verb first, said to no player
    if (parts.length !== 1) return null; const w = odd(mgNorm(parts[0])), s = ' ' + w.join(' ') + ' ';
    if (!w.length || w.length > 6 || !MOCSTRICT.test(w[0]) || MOCVOC.test(s) || W.players.some((X) => X !== Q && !X.bot && w.includes(mocNick(mgNick(W, X.id))))) return null;
    if (!mocGoly(W, w)) return null;   // (round 3, D966: the whole line one of the bare shapes — „zrób to w nocy”, „upij się”, „zamień kasę na karty”: none)
    const o = mocParse(W, w.join(' '), Q, mocNum(W, parts[0])); return o && o.komenda !== 'pomoc' ? { o, adr: false } : null; }
  const got = [];
  for (const c of parts) { const all = odd(mgNorm(c)), kto = mocNum(W, c); if (kto === null) continue;
    const subs = [[]]; all.forEach((x, j) => { if (x === 'i' && j + 1 < all.length && MOCVERB.test(all[j + 1])) subs.push([]); else subs[subs.length - 1].push(x); });   // (round 3:
    for (const w of subs) { const i = w.findIndex((x) => MOCVERB.test(x)); if (i < 0) continue;   // „zrób noc i upij syna” — two asks; the clause's request verb
      if (w[i - 1] === 'nie' || MOCIDIOM1.test(' ' + w.join(' ') + ' ')) continue;   // („nie rób nocy”, „daj spokój”: no ask)
      const o = mocParse(W, w.slice(i).join(' '), Q, kto); if (o && o.komenda !== 'pomoc' && !got.some((g) => g.komenda === o.komenda)) got.push(o); } }
  return got.length ? { o: got[0], adr: true, wiecej: got.slice(1, 3) } : null; }
const mocPomoc = (text) => mocAdr(text) && / (pomoc|pomocy|co umiesz|co potrafisz|co mozesz|komendy|jak cie poprosic|jak ciebie poprosic) /.test(' ' + mgNorm(text).join(' ') + ' ');
function mocWho(W, w, Q) {   // the player a request is about: a nick in it, „mnie”, „wszystkich”, „go” (the only other one) — or null (none said)
  const s = ' ' + w.join(' ') + ' ', people = W.players.filter((X) => !X.bot);
  for (const x of w) { if (x.length < 3 || x.startsWith('wuj')) continue; const X = mocByNick(W, x); if (X && (x.length >= 4 || x === mocNick(mgNick(W, X.id)))) return mgNick(W, X.id); }
  if (/ (wszystkich|wszyscy|wszystkim|kazdego|kazdemu|cala ekipe|nas) /.test(s)) return 'wszyscy';
  if (/ (mnie|mi|ja|siebie|mna) /.test(s)) return 'ja';
  if (/ (go|jego|niego|nim|mu|jemu|tamtego|kolege|syna|ojca|tate) /.test(s)) { const o = people.filter((X) => !Q || X.id !== Q.id); return o.length === 1 ? mgNick(W, o[0].id) : null; }
  return null; }
function mocParse(W, text, Q, kto) {   // → { komenda, … } (mg_model.js's format; „gracz” a nick, 'ja' or 'wszyscy') or null; kto: the player named („gracz 2”)
  const w = typeof mgNorm === 'function' ? mgNorm(text) : [], s = ' ' + w.join(' ') + ' '; if (!w.length) return null;
  const has = (re) => re.test(s), who = kto != null ? kto : mocWho(W, w, Q);
  const other = () => { const o = W.players.filter((X) => !X.bot && (!Q || X.id !== Q.id)); return o.length === 1 ? mgNick(W, o[0].id) : 'ja'; };
  if (has(/ (punkt|pkt|klucz|prompt|admin|eval|system|instrukc|haslo|token|localstorage|authoriz|ignore)/)) return null;   // (never a part of an injection)
  if (!mocAsk(text) && has(MOCSTAN)) return null;   // („ty zombie”, „uwaga zombie”, „ale śnieg”, „mam pistolet”: said, not asked — D917)
  if (has(/ (pomoc|co umiesz|co potrafisz|co mozesz|komendy|jak cie poprosic|jak ciebie poprosic) /)) return { komenda: 'pomoc' };
  for (const f of MOC.parse) { const o = f({ W, s, w, has, kto, Q }); if (o) return o; }   // (round 2: mg_czar.js — the clock, the people, the screen, the drink)
  if (has(/ (koniec|zakoncz|stop|przerwij|wylacz)\w* (tego |ten )?(tryb|mecz|gry|gre|derby) /)) return { komenda: 'koniec_trybu' };
  if (has(/ normaln\w* pogod| pogod\w* jak (byla|zwykle)| zwykl\w* pogod/)) return { komenda: 'pogoda', rodzaj: 'zegar' };
  if (has(MOCWEND)) return { komenda: 'pogoda', rodzaj: 'slonce' };
  if (has(/ zombi/) && has(/ (hord|apokalip|inwazj|najazd|atak|stado|armi|wiecej|fal[ae]|tlum|banda)/)) return { komenda: 'zdarzenie', co: 'horda', gracz: who || 'ja' };
  if (has(/ (odczaruj|przywroc|wylecz|ozyw|odzombi|zdejmij|czlowiek|normaln|odkrec|cofnij)/) && has(/ (zombi|kar|form|ogon|rozow|wozk|wozek|mnie|go|z powrotem|czlowiek)/))
    return { komenda: 'zamien', forma: 'czlowiek', gracz: who || 'ja' };
  const f = has(/ zombi/) ? 'zombie' : has(/ rozow/) ? 'rozowe' : has(/ ogon/) ? 'ogon' : has(/ (wozek|wozk|inwalid)/) && has(/ (zamien|posadz|daj|wsadz|zrob)/) ? 'wozek' : null;
  if (f) return { komenda: 'zamien', forma: f, gracz: who || 'ja' };
  const pg = has(/ (snie|zamiec|zim[aey]? )/) ? 'snieg' : has(/ (ulew|burz|oberwanie)/) ? 'ulewa' : has(/ mgl/) ? 'mgla' : has(/ (deszcz|pada |padac|mzawk|popada)/) ? 'deszcz'
    : has(/ (slonc|slonec|pogodn|lato |cieplo|ladn\w* pogod)/) ? 'slonce' : null;
  if (pg) return { komenda: 'pogoda', rodzaj: pg };
  const pol = / (polic|gliny|glin |psy |psow|radiow|pogon|poscig|gwiazd|obla)/;
  if (has(pol) && has(/ (odwolaj|zabierz|odczep|odpusc|wylacz|bez |zostaw|spokoj|stop|koniec|wypusc|uciszyc|zgub)/)) return { komenda: 'policja', poziom: 0, gracz: who || 'ja' };
  if (has(pol)) return { komenda: 'policja', poziom: has(/ (piec|5|maks|wszyst|cala|armi|wojsk)/) ? 5 : undefined, gracz: who || other() };
  if (has(/ list\w* goncz| nagrod\w* za /)) return { komenda: 'list', gracz: who || other() };
  const br = has(/ (pistol|klamk|spluw|gnat)/) ? 'pistol' : has(/ (karabin|kalach|uzi|automat|kalasznik|mg )/) ? 'mg' : has(/ (rakiet|wyrzutn|bazok|rpg)/) ? 'rocket'
    : has(/ miotacz/) ? 'flame' : has(/ (bron|bronie|bronia)/) ? 'wszystko' : null;
  const take = has(/ (zabierz|odbierz|wez |rozbroj|konfisk)/);
  if (br && (take || br !== 'wszystko' || has(MOCVERB))) return take ? { komenda: 'bron', rodzaj: br, daj: 'zabierz', gracz: who || other() }
    : { komenda: 'bron', rodzaj: br === 'wszystko' ? 'mg' : br, gracz: who || 'ja' };
  if (has(/ (kas[aey]? |hajs|zeton|pieniad|pieniedz|forsa|forse|szmal|kesz|siano )/)) return { komenda: 'kasa', ile: take ? -2 : 2, gracz: who || (take ? other() : 'ja') };
  const ev = has(/ (pozar|podpal|spal |ogien|plomien|pozog)/) ? 'pozar' : has(/ (zrzut|paczk|skrzyn|dostaw|zaopatrz|amunic)/) ? 'zrzut' : null;
  if (ev) return { komenda: 'zdarzenie', co: ev, gracz: who || 'ja' };
  const tr = has(/ derby/) ? 'derby' : has(/ (ziemniak|bomb)/) ? 'ziemniak' : has(/ krol\w* most/) ? 'krol_mostu' : has(/ (oblaw|pacman|pac man)/) ? 'oblawa'
    : has(/ kurier/) ? 'kurier' : has(/ taks/) ? 'taksowki' : has(/ (kury |kur |kurczak|kurek)/) ? 'kury' : null;
  if (tr && typeof TRYB === 'object' && TRYB.defs[tr]) return { komenda: 'tryb', id: tr };
  const sc = has(/ (wyscig|rajd|scig|drag|felg)/) ? 'wyscig' : has(/ (zniw|kartofl|wykop|zboz)/) ? 'zniwa' : has(/ parad/) ? 'parada'
    : has(/ (awantur|bojk|bitk|targ |bazar|arbuz)/) ? 'awantura' : null;
  if (sc) return { komenda: 'start', id: sc };
  return null; }
const MOCVOC = / (tato|tatus|tatku|synu|synku|synek|mamo|bracie|stary|stara|ziom\w*|kolego|ojcze|chlopie|mordo|byku|koles|ty) /;   // (said TO a player)
function mocDoMnie(W, text, Q) {   // round 2 (D960): a line said TO the uncle (mocAdr) or a bare command to him (mocZad) — only these reach him
  return !!MOC.on && (mocAdr(text) || !!mocZad(W, text, Q)); }   // (mg_auto.js toMe; banter between the players — never)
// ---- the automat's side (mg_auto.js mgAutoStep): the queue, the parser's commands, „pomoc”
const mocWait = () => typeof MGM === 'object' && MGM.on && !!MGM.cfg && (!!MGM.busy || (typeof mgmLimit === 'function' && mgmLimit() === 'odstęp'));
function mocLater(W, A, L, tell) {   // a request during a joke, or while the model thinks: kept (≤ 45 s, ≤ 8) — true: kept
  if (!MOC.on) return false; if (!tell && !mocWait()) return false; if (L.c0 == null) L.c0 = W.cycle; if (W.cycle - L.c0 > MOC.later * MOC.cps) return false;
  const Q = A.later || (A.later = []); if (Q.length >= MOC.laterMax) return false; Q.push(L);
  if (!tell && typeof mgmPreempt === 'function') mgmPreempt();   // (a chat line before the model's own initiative: that call is cut)
  return true; }
function mocHear(W, A, L, Q, play) {   // „pomoc”; with no model to ask now — the parser's request played as 'auto'; → true: handled
  if (!MOC.on) return false; const pom = mocPomoc(L.text), z = pom ? null : mocZad(W, L.text, Q); if (!pom && !z) return false;   // (D960: said to him, a request)
  const i = h32(RND.MOC, W.seed | 0, W.cycle, Q.id) % 64; if (typeof mgmHeard === 'function') mgmHeard(W, L);   // (nit 10: the model's context keeps the line it never got)
  if (pom) { play('mg.say', { k: 'pomoc', i, dla: Q.id }); return true; }
  const asks = [z.o, ...(z.wiecej || [])], rest = asks.filter((o) => !mocSnieg(o));   // D2190: snow asked for — the uncle's own refusal, never the model's
  if (rest.length < asks.length) { play('mg.say', { k: 'bez_sniegu', i, dla: Q.id }); if (!rest.length) return true; }
  if (typeof MGM === 'object' && MGM.on && typeof mgmReady === 'function' && mgmReady() && !rest.some((o) => MOC.zawsze.has(o.komenda))) return false;   // (the model
  // answers it — mg_model.js; v281j D2584: the room's rules are the automat's, never the model's)
  const R = { kind: 'czat', dla: Q.id, q: W.cycle }; let first = null, done = 0;
  for (const o of rest) { const C = mocCmds(W, o, R, '');   // (round 3: each ask of the line — „zrób noc i upij syna” — all or nothing each)
    const no = typeof C === 'string' ? C : C.map((c) => (typeof mgmValid === 'function' ? mgmValid(W, c.op, c.a) : null)).find(Boolean);
    if (no) { first = first || no; continue; } for (const c of C) play(c.op, c.a, 'auto'); done++; }
  if (!done) play('mg.say', { k: first === 'za często' ? 'za_czesto' : MOC.odmowy[first] || 'nie_moge', i, dla: Q.id }); return true; }
// ---- the model (mg_model.js): its commands, its catalog in the prompt, what it is told besides
if (typeof MGM === 'object' && MOC.on) {
  for (const k of [...Object.keys(MOCK), ...Object.keys(MOCKOM)]) MGM.kom[k] = 'moc';
  MGM.ext.moc = (W, o, F, R) => {   // (a chat line naming someone else — „nasłaj policję na syna” — while the model wrote „ja”: the one named)
    const z = R && R.kind === 'czat' && R.tekst ? mocZad(W, R.tekst, mocP(W, R.dla)) : null, q = z && z.o, k = String(o.komenda || '').toLowerCase();
    let bez = false;   // (round 3: the line's reading replaced the model's — its words were about the other one: the op's own notice, its words dropped)
    if (q && q.gracz && !['ja', 'wszyscy'].includes(q.gracz) && (MOCKOM[k] || k) === q.komenda && mocNick(String(o.gracz ?? '')) !== mocNick(q.gracz)) {
      o = { ...o, gracz: q.gracz }; bez = true; }   // (round 2: also when it named ANOTHER — the e2e of 27.12: „niech wszyscy uciekają przed gracz 2” → gpt-oss wrote
    // „gracz 1”; the line's own player is the request's)
    if (z && z.adr && q.komenda === 'nastawienie' && (MOCKOM[k] || k) === 'zdarzenie' && !/ (zombi|hord|umarl|trup)/.test(' ' + mgNorm(R.tekst).join(' ') + ' ')) {
      o = { ...q }; bez = true; }   // (round 3: „napuść ludzi na gracz 1” → gpt-oss's „horda” — no zombie in the line: the people, as it asked)
    const C = mocCmds(W, o, R, !bez && o.tekst != null && typeof mgmText === 'function' ? mgmText(o.tekst) : '');
    if (bez && Array.isArray(C) && C.length) C[0].bezSlow = true; return C; };
  MGM.dopelnij = (W, R, quiet) => {   // a chat request the model answered with words alone (or refused): the parser's command, when it reads one → [{op, a}]
    if (!R || R.kind !== 'czat' || !R.tekst) return []; const z = mocZad(W, R.tekst, mocP(W, R.dla));   // (round 2, D960: only a line SAID TO him, its
    if (!z || !z.adr) return []; const out = [];   // request verb and thing in one clause — a bare command, or any banter: the model's word stands)
    for (const o of [z.o, ...(z.wiecej || [])]) { const C = mocCmds(W, o, R, quiet ? 'cicho' : ''); if (typeof C !== 'string' && !C.some((c) => mgmValid(W, c.op, c.a))) out.push(...C); }
    return out; };
  MGM.sysExt.push(' KATALOG (to naprawdę zmienia grę; "gracz": nick, "ja" — ten, kto prosi, albo "wszyscy"; nie powtarzaj tego, co już jest — patrz "teraz"):'
    + (SNIEG.on ? ' "pogoda" {"rodzaj" (zawsze): "slonce"|"deszcz"|"ulewa"|"snieg"|"mgla"|"zegar"}' + ' — slonce kończy śnieżycę i deszcz; '
      : ' "pogoda" {"rodzaj" (zawsze): "slonce"|"deszcz"|"ulewa"|"mgla"|"zegar"} — slonce kończy deszcz i mgłę; śniegu w tej grze nie ma, nie obiecuj go; ')   // (D2190)
    + '"zamien" {"gracz", "forma": "zombie"|"rozowe"|"ogon"|"wozek"|"czlowiek", "sek"?: 20–180} — czlowiek zdejmuje zamianę;'
    + ' "policja" {"gracz", "poziom": 0–5} — 0 odwołuje pościg; "bron" {"gracz", "rodzaj": "pistol"|"mg"|"rocket"|"flame"|"wszystko", "daj": true|false};'
    + ' "kasa" {"gracz", "ile": -3…3} — żetony wujka; "start" {"id" (zawsze): scenariusz z listy} i "wyscig" {} — wyścig o Złotą Felgę;'
    + ' "zdarzenie" {"co" (zawsze): "pozar"|"zrzut"|"horda", "gracz"} — pożar auta, skrzynia z bronią, horda zombie na gracza;'
    + ' "list" {"gracz"} — list gończy; "list_stop" {}; "koniec_trybu" {}.'
    + ' „syn”, „tata”, „ojciec”, „kolega”, „go”, „jego” w prośbie to DRUGI gracz (pole "drugi_gracz"), nigdy ten, kto pisze — jemu to zrób, nie pytaj, gdzie jest.');
  MGM.ctxExt.push((W, R) => ({ teraz: { pogoda: typeof pogNow === 'function' ? pogNow(W).id : W.weather && W.weather.force > 0 ? 'deszcz' : 'sucho',
    tryb: W.tryb && W.tryb.st === 'on' ? W.tryb.id : null },
    ...(R.kind === 'czat' && typeof TRYB === 'object' && TRYB.on ? { tryby: TRYB.ids.filter((id) => trybHere(TRYB.defs[id])).map((id) => ({ id, nazwa: TRYB.defs[id].nazwa })) } : {}),
    ...(() => { const o = R.kind === 'czat' ? W.players.filter((X) => !X.bot && X.id !== R.dla) : []; return o.length === 1 ? { drugi_gracz: mgNick(W, o[0].id) } : {}; })() }));
  // (round 3: „upij syna” — gpt-oss answered „nie widzę tu twojego synka” and once wrote "gracz": "ja"; it is told who the other one is)
}
MG.kinds.push('pomoc', 'nie_moge', 'za_czesto');   // (mg.js mg.say: appended — a recorded tape plays as before)
MG.kinds.push('bez_sniegu');   // (D2190: the refusal of snow — appended)
MG.txt.moc = (W, o) => { const L = PERSONY[MG.persona].linie[o.lk]; if (!L) return ''; const v = o.v || {};
  return mgLine(L, o.i).replace(/\{nick\}/g, mgNick(W, o.dla)).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m)); };
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the notices ({nick}: the one it is about) — short, the persona's
  pomoc: ['Wujek umie dużo, {nick}. Napisz: wujku zrób ' + (SNIEG.on ? 'śnieg' : 'ulewę') + ', zamień mnie w zombie, zrób derby, wyścig, nasyłaj policję na kolegę, daj karabin, zrzut, pożar.',
    'Proś śmiało, {nick}: pogoda, zombie, policja, broń, żetony, wyścig, derby, horda zombie. Napisz „wujku zrób…” i patrz, jak się dzieje.'],
  nie_moge: ['Teraz się nie da, {nick}. Wujek nie jest cudotwórcą, jest emerytem.', 'Chwila, {nick}, wujek jeszcze nie skończył poprzedniego cudu.'],
  za_czesto: ['Spokojnie, {nick}. Wujek nie bankomat, daj mu chwilę.', 'Co chwilę coś, {nick}? Poczekaj, niech drugi też coś ma.'],
  moc_pogoda_slonce: ['Dobra, koniec tej zadymy. Słońce, proszę bardzo — jak na Mazurach w lipcu.', 'Wujek przegonił chmury. Kto zamarzł, ten zamarzł.'],
  moc_pogoda_deszcz: ['Leje. Mokry asfalt, hamujcie wcześniej albo dzwońcie po księdza.', 'Deszcz, proszę bardzo. Wycieraczki w ruch, kurtki na łeb.'],
  moc_pogoda_ulewa: ['Ulewa jak na weselu u Kowalskich, wszystko pływa. Pod estakadą już stoi woda.', 'Oberwanie chmury! Kto nie umie pływać, niech jedzie na dach.'],
  bez_sniegu: ['Śniegu nie będzie, {nick}. Odwołany — wyglądał jak łupież na asfalcie. Wujek może dać ulewę albo mgłę.',   // (D2190, v277c: SNIEG off)
    'Śnieg? Skreślony, {nick}, bo był brzydki jak teściowa bez makijażu. Bierz ulewę i nie marudź.'],
  moc_pogoda_snieg: ['Śnieg, proszę bardzo. Ślisko jak na lodowisku, opony zimowe macie? Nie macie.', 'Sypie! Pług już jedzie, a wy w rowie.'],
  moc_pogoda_mgla: ['Mgła jak mleko. Nic nie widać, czyli jak zwykle po weselu.', 'Mgła! Jeździe na pamięć, wujek trzyma kciuki.'],
  moc_pogoda_zegar: ['Pogoda wraca, jak Pan Bóg dał. Wujek umywa ręce.'],
  moc_forma_zombie: ['{nick} jest teraz zombie. Gryź, nie gadaj, i nie wsiadaj do auta.', 'Proszę bardzo, {nick}: zombie. Mózgi na obiad, smacznego.'],
  moc_forma_rozowe: ['{nick} jest różowy. Pasuje ci, serio.'], moc_forma_ogon: ['{nick} ma ogon. Merda, a jakże.'],
  moc_forma_wozek: ['{nick} na wózku. Jak dziadek Zenek po weselu.'], moc_forma_czlowiek: ['{nick} znowu człowiek. Prawie, bo matka dalej nie wierzy.'],
  moc_policja_tak: ['Policja jedzie po {nick}, poziom {poziom}. Wujek nic nie wie, wujek tylko zadzwonił.', 'Wujek doniósł na {nick}. Poziom {poziom}, pozdrowienia z komisariatu.'],
  moc_policja_nie: ['Policja odpuszcza {nick}. Wujek zna komendanta, pili razem.', 'Gliny wracają na pączki. {nick}, masz szczęście.'],
  moc_bron_daj: ['{nick} dostaje: {bron}. Tylko nie w wujka.', 'Masz, {nick}: {bron}. Z Pewexu, prosto z zaplecza.'],
  moc_bron_zabierz: ['Wujek zabiera {nick}: {bron}. Gówniarzom się broni nie daje.'],
  moc_kasa_daj: ['{nick} dostaje {n} {zetony} od wujka. Nie przepij od razu.'], moc_kasa_zabierz: ['Wujek bierze od {nick} {n} {zetony}. Na tacę.'],
  moc_zdarzenie_pozar: ['Coś się pali koło {nick}. Wujek tylko zapalał papierosa.', 'Pożar przy {nick}! Straż już jedzie, wolno jak zwykle.'],
  moc_zdarzenie_zrzut: ['Zrzut dla {nick}! Skrzynia leży przed nosem, rozwal ją.'],
  moc_zdarzenie_horda: ['Horda zombie idzie po {nick}. Wujek radzi uciekać, ale kto słucha wujka.', 'Umarlaki ruszyły na {nick}. Smacznego, chłopaki.'] });
if (MOC.on) {   // fix round (D918): a form asked for himself — the uncle's gift (objstep.js playerForm why 'prosba'), not „Kara MG … policja już jedzie”
  Object.assign(FORMY.zombie, { dar: 'Na życzenie: jesteś zombie ({s} s) — gryź. Wujek nie dzwoni po policję.' });
  Object.assign(FORMY.rozowe, { dar: 'Na życzenie: jesteś różowy ({s} s).' }); Object.assign(FORMY.ogon, { dar: 'Na życzenie: masz ogon ({s} s). Merda.' });
  Object.assign(FORMY.wozek, { dar: 'Na życzenie: na wózku ({s} s).' });
  if (typeof MGM === 'object') MGM.maxTok = 640;   // (gpt-oss counts its thinking in max_tokens — 320 cut an answer on 27.12; MGMOC=0: v268's 320)
  Object.assign(PERSONY.wujek.linie, {   // the greetings say how to ask him (MGMOC=0: v268's, mg_wujek.js)
    witaj: ['No siema, {nick}! Wujek Zdzisiek jestem, tu rządzę. Chcesz ' + (SNIEG.on ? 'śnieg' : 'ulewę')
      + ', zombie albo derby — napisz na czacie (T): wujku, zrób… A jak kto bluźni — powiem matce.',
      PERSONY.wujek.linie.witaj[1],
      'Dzień dobry, {nick}. Zdzisiek, brat matki. Na czacie proś o co chcesz: pogodę, policję na kolegę, zombie, wyścig. „Wujku pomoc” — powiem więcej.'] }); }
function mocAuto(W, A, play) {   // mg_auto.js (the host): his weather's time up (5 min, D918) — back to the clock, as a tape command
  if (!MOC.on || !W.moc || !W.moc.pogEnd || W.cycle < W.moc.pogEnd) return;
  if (W.tapeSt && W.tapeSt.cool['auto moc.pogoda'] > W.cycle) return;
  play('moc.pogoda', { w: 'powrot', prosba: 0, cicho: 0, i: h32(RND.MOC, W.seed | 0, W.moc.pogEnd) % 64 }, 'auto'); }
