// @furki rank=904 core
// @furki export=KRONIKA,kronLook,kronLancuchy,kronZdanie,kronLinia,kronVals,kronFill,kronOdznaki,kronLicz,kronAired,kronAuto,kronGdzie,kronPamiec,kronDzien,kronWieczor,kronSmsText,kronSmsKey,kronIle
// @furki export=kronPakuj,kronRozpakuj,kronNick,kronPowod,KRONKOD
// @furki switch=KRONIKA url=kronika default=on z=Z296 d=D680 v=v261 — KRONIKA=0: no chronicle — no chain on the radio, no evening page, no badge, no SMS
// @furki switch=KRONIKA — from the uncle (the step as with it: nothing here runs inside tick)
// furki — M9 „Kronika miasta” (docs/plan-mechaniki.md §3 M9; Z283 „zdarzenie … przyczyną/parentId”, Z296 „Kronika wieczoru”, P7 odznaki, P8 SMS od
// Wujka; zkron, D680–D686, OWN): the town's events WITH THEIR CAUSE, chained, told, remembered. OBSERVER ONLY, as fakty.js and korek.js: nothing
// here runs in the step, nothing writes W (the tape's three ops below write W.mg, as every op of the game master — and only when played). The
// observer (kronLook, host side, between steps; its memory beside the world in a WeakMap) compares the world with its last look and writes
// events of the table ZDARZ (kronika_dane.js): { n, z, c, kto, p, root, glebia, x, y, gdzie, v } — z the row, kto the player who caused it (null:
// the town itself), p the event that caused it (its parent: the newest that fits the row's przyczyna), root the chain's first event. A chain
// is all events with one root (crash → the car blows up → fire, the brigade called → the brigade put it out → the tow → the radio told it).
// Who did it: a crash — the player's car touching the other one as its damage rose; a wreck — its own player, the last player's car that
// touched it (10 s), else the nearest player within 8 b; a killed person — the player whose kill counter rose, the nearest of them (in his car
// within 2 b: under its wheels); a call — its cause's (a fire: the wreck's, an ambulance: the dead person's within 2,5 b and 5 s, a tow:
// the car's last event); a chase — the player, its cause his last crime within 60 s; a bridge's jam — korek.js; a town's event ended
// wrecked, with somebody hurt or a car stolen — the player event near it within 10 s; a massacre — fakty.js rzez. A chain is at most
// KRONIKA.glebia deep (a deeper event starts a new chain): no loop, a parent is always older. The memory (PAMIEC): the events of the day
// (DAYCLOCK: a new day at 8:00 forgets the last), the badges' counters for the session, the uncle's texts' topics for 90 s.
// Out of it: the radio (radio_news.js: a chain of ≥ 3 links, once, its sentence kronZdanie), the evening chronicle (view_kronika.js at 19:00
// and on G: kronWieczor), the badges (ODZNAKA: counted per player, earned EXACTLY at prog — kronOdznaki), the uncle's texts (kronAuto, from
// mg_auto.js at the host: mg.sms to one player; kron.odznaka; kron.wpis — a settled chain for the guests' chronicle). In the network game the
// host's observer decides; the ops' lines go to every guest over the chat (view_czat.js) and each page keeps its own (dla). A guest's
// replica (replicate.mjs guestWorld: W.byNid) has no observer.
const KRONIKA = { on: CITYSW('kronika', typeof FURKI_KRONIKA !== 'undefined' ? FURKI_KRONIKA : true), cps: 23, keep: 600, glebia: 8,
  dotyk: { d: 0.3, dmg: 0.1, raz: 5, pamiec: 10 }, blisko: 8, zabity: { auto: 2 }, med: { r: 2.5, s: 5 }, festyn: { r: 12, s: 10 }, poscig: 60,
  wieczor: 19, sms: { odstep: 20, okno: 300, ile: 4, swiezy: 30, cichy: 3 }, wpis: { cisza: 20, min: 2, odstep: 10 }, radio: { min: 3 }, rzezS: 20 };
const KRONOBS = new WeakMap();   // (the observer's memory per world: never in W)
const KRONCALL = { fire: 'pozar', med: 'karetka', tow: 'laweta' }, KRONDONE = { fire: 'straz', med: 'karetka_byla', tow: 'laweta_zabrala' };
const KRONHIT = ['rozbity', 'ranny', 'porwany'], KRONVEH = { autobus: ['autobus', 'autobus'], ciezarowka: ['ciężarówka', 'ciężarówkę'], betoniarka: ['betoniarka', 'betoniarkę'] };
const kronDzien = (c) => Math.floor(Math.max(0, c | 0) / DAYCLOCK.dayC);   // (dayclock.js: the day starts at 8:00, c = 0)
const kronGuest = (W) => !!(W && W.byNid instanceof Map);   // (a guest's replica: the host's chronicle is the one)
const kronHash = (s) => { let h = 2166136261; for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619); return h >>> 0; };
const kronOst = (O, f) => { for (let i = O.ev.length - 1; i >= 0; i--) if (f(O.ev[i])) return O.ev[i]; return null; };
const kronFits = (z, e) => !!e && (ZDARZ[z].przyczyna.includes(e.z) || ZDARZ[z].przyczyna.includes('*'));
function kronObs(W) { let O = KRONOBS.get(W); if (!O) KRONOBS.set(W, (O = { c: -1, n: 0, ev: [], byN: new Map(), day: kronDzien(W.cycle), dead: new WeakSet(),
  wreck: new WeakSet(), dmg: new WeakMap(), touch: new WeakMap(), vev: new WeakMap(), calls: new Map(), kills: {}, lv: {}, korek: new Set(), fest: new Map(),
  rzez: new Set(), aired: new Set(), licz: {}, got: {}, smsMem: {} })); return O; }
function kronGdzie(x, y) {   // a street (the nearest named carriageway within 3 b), else the district, else the board — words for the chronicle
  if (!MAPCAP.city) return 'osiedle'; let best = '', bd = 3;   // (z233: by the board's capability — the estate has no streets of names)
  for (const R of typeof CITYRUNS !== 'undefined' && CITYRUNS ? CITYRUNS : []) { if (!R.o || !R.o.name) continue; const u = R.hz ? x : y, cc = R.hz ? y : x;
    if (u < R.a - 1 || u > R.b + 1) continue; const d = Math.max(0, Math.abs(cc - R.c) - (R.w || 0) / 2); if (d < bd) { bd = d; best = R.o.name; } }
  if (best) return best; const A = (CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1); return A ? 'dzielnica ' + A.name : 'centrum miasta'; }
function kronNear(W, x, y, r) { let best = null, bd = r;   // the nearest living player within r
  for (const P of W.players) { if (P.dead) continue; const q = posOf(W, P); if (!q) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = P; } }
  return best; }
const kronChase = (O, pid) => { const S = pid == null ? null : O.lv[pid]; return S && S.e && S.e.n ? S.e : null; };   // (his chase on now: its event)
function kronCount(O, e) {   // ODZNAKA: the counters this event moves — earned exactly when a counter reaches prog (once a session)
  if (e.z === 'radio') return;   // (the radio's „podało Radio Zatoka” is not his deed: no badge — „Efekt motyla” only from his own chain's 4th link)
  for (const b of Object.keys(ODZNAKA)) { const L = ODZNAKA[b].licz; let who = null;
    if (L.ogniwa) { if (e.glebia !== L.ogniwa) continue; const r = O.byN.get(e.root); who = r ? r.kto : null; }
    else { if (L.z !== e.z || Object.keys(L).some((k) => k !== 'z' && e.v[k] !== L[k])) continue; who = e.kto; }
    if (who == null) continue; const C = O.licz[who] || (O.licz[who] = {}); C[b] = (C[b] || 0) + 1;
    if (C[b] === ODZNAKA[b].prog) (O.got[who] || (O.got[who] = [])).push({ b, c: e.c, n: e.n }); } }
function kronAdd(W, O, z, kto, par, x, y, v) {   // a new event of row z, its cause par (null: a chain begins)
  const p = par && par.glebia < KRONIKA.glebia ? par : null, n = ++O.n;
  const e = { n, z, c: W.cycle, kto: kto ?? null, p: p ? p.n : null, root: p ? p.root : n, glebia: p ? p.glebia + 1 : 1, x, y, gdzie: kronGdzie(x, y), v: v || {} };
  O.ev.push(e); O.byN.set(n, e); while (O.ev.length > KRONIKA.keep) O.byN.delete(O.ev.shift().n); kronCount(O, e); return e; }
const kronStyk = (A, B) => Math.hypot(A.st.x - B.st.x, A.st.y - B.st.y) < (A.t.L + B.t.L) / 2 + KRONIKA.dotyk.d;
function kronAuta(W, O, base) {   // crashes (a player's car touching another as its damage rose) and wrecks
  const c = W.cycle, s = KRONIKA.cps, drv = W.players.filter((P) => P.car && !P.foot && !P.dead), own = new Set(W.players.map((P) => P.car).filter(Boolean));
  for (const V of W.veh) { const was = O.dmg.get(V), dm = V.dmg || 0; O.dmg.set(V, dm);
    if (!base && was != null && dm - was >= KRONIKA.dotyk.dmg && !own.has(V)) { const P = drv.find((Q) => kronStyk(Q.car, V));
      if (P) { const t = O.touch.get(V);
        if (t && t.kto === P.id && c - t.c <= KRONIKA.dotyk.raz * s) t.c = c;   // (the same crash going on: one event)
        else { const par = kronChase(O, P.id) || (POG.on ? kronMokro(W, O, P, V) : null);   // (M10, zpog: else the slippery road — pogoda_sluzby.js)
          const e = kronAdd(W, O, 'stluczka', P.id, par, V.st.x, V.st.y, { pojazd: V.id }); O.touch.set(V, { kto: P.id, c, e }); O.vev.set(V, e); } } }
    if (V.state !== 'wreck' || O.wreck.has(V)) continue; O.wreck.add(V); if (base) continue;
    const mine = W.players.find((Q) => Q.car === V || (V.outBy === Q.id && c - (V.outC || 0) <= KRONIKA.dotyk.pamiec * s)), t = O.touch.get(V);
    const fresh = t && c - t.c <= KRONIKA.dotyk.pamiec * s ? t : null, near = mine || fresh ? null : kronNear(W, V.st.x, V.st.y, KRONIKA.blisko);
    const kto = mine ? mine.id : fresh ? fresh.kto : near ? near.id : null, par = fresh ? fresh.e : kronChase(O, kto);
    O.vev.set(V, kronAdd(W, O, 'wybuch', kto, par, V.st.x, V.st.y, { pojazd: V.id })); } }
function kronLudzie(W, O, base) {   // the killed: the player whose counter rose, nearest; in his car within 2 b — under its wheels
  const dk = {}, c = W.cycle;
  for (const P of W.players) { const k = P.kills | 0, was = O.kills[P.id]; O.kills[P.id] = k; if (!base && was != null && k > was) dk[P.id] = k - was; }
  for (const p of W.peds) { if (p.mode !== 'dead' || O.dead.has(p)) continue; O.dead.add(p); if (base) continue; let best = null, bd = 1e9;   // (only the killer's
  // counter rose: the nearest of them, at any distance — a rifle reaches far)
    for (const P of W.players) { if (!dk[P.id]) continue; const q = posOf(W, P); const d = q ? Math.hypot(q.x - p.x, q.y - p.y) : 1e9; if (d < bd) { bd = d; best = P; } }
    if (best) dk[best.id]--;
    const auto = !!best && !best.foot && !!best.car && Math.hypot(best.car.st.x - p.x, best.car.st.y - p.y) <= KRONIKA.zabity.auto;
    const blast = kronOst(O, (e) => e.z === 'wybuch' && c - e.c <= 2 * KRONIKA.cps && Math.hypot(e.x - p.x, e.y - p.y) < 2), kto = best ? best.id : blast ? blast.kto : null;
    kronAdd(W, O, 'zabity', kto, blast || kronChase(O, kto), p.x, p.y, { ofiara: p.cop ? 'cop' : p.paceK || 'plain', jak: auto ? 'auto' : blast ? 'wybuch' : 'inne',
      pojazd: auto ? best.car.id : null }); } }
function kronZgl(W, O, base) {   // the services' calls: called (a fire, an ambulance, a tow) and done with the unit there
  const c = W.cycle;
  for (const C of W.calls || []) { let r = O.calls.get(C.id);
    if (!r) { O.calls.set(C.id, (r = { unit: !!C.unit, done: !!C.done, e: null })); const z = KRONCALL[C.kind]; if (base || C.done || !z) continue;
      const par = C.kind === 'med' ? kronOst(O, (e) => e.z === 'zabity' && c - e.c <= KRONIKA.med.s * KRONIKA.cps && Math.hypot(e.x - C.x, e.y - C.y) <= KRONIKA.med.r)
        : C.ref && kronFits(z, O.vev.get(C.ref)) ? O.vev.get(C.ref) : null;
      r.e = kronAdd(W, O, z, par ? par.kto : null, par, C.x, C.y, {}); if (C.ref) O.vev.set(C.ref, r.e); continue; }
    if (C.unit) r.unit = true;
    if (C.done && !r.done) { r.done = true; if (r.e && r.unit) { const e = kronAdd(W, O, KRONDONE[C.kind], r.e.kto, r.e, C.x, C.y, {}); if (C.ref) O.vev.set(C.ref, e); } } }
  while (O.calls.size > 256) O.calls.delete(O.calls.keys().next().value); }
function kronPowod(W, P) {   // the reason that took player P's level to ≥ 2 (police.js raiseWanted → W.events 'wanted'), newest first — null: not seen
  for (const e of W.events || []) { if (e.kind !== 'wanted' || e.to !== P.id) continue; const m = /^poszukiwanie (\d+) → (\d+): (.*)$/.exec(e.text || '');
    if (m && +m[1] < 2 && +m[2] >= 2) return m[3]; }
  return null; }
function kronPoscig(W, O, base) {   // a chase (≥ 2) and its end: lost them, or caught
  const c = W.cycle;
  for (const P of W.players) { const lv = P.wanted | 0, S = O.lv[P.id] || (O.lv[P.id] = { lv: 0, e: null });
    if (lv >= 2 && !S.e) { if (base) S.e = { base: true }; else { const q = posOf(W, P) || { x: 0, y: 0 };
      const why = kronPowod(W, P), R = why == null ? null : POWOD.find((r) => r.re.test(why)), fresh = (e) => e.kto === P.id && c - e.c <= KRONIKA.poscig * KRONIKA.cps;
      const par = R ? (R.z.length ? kronOst(O, (e) => fresh(e) && R.z.includes(e.z)) : null) : kronOst(O, (e) => fresh(e) && kronFits('poscig', e));   // (POWOD: its real
      // cause; a stolen police car — none, the chase starts a chain; an unknown reason — his newest event that fits)
      S.e = kronAdd(W, O, 'poscig', P.id, par, q.x, q.y, { poziom: lv }); } }
    if (S.e && S.e.n && !S.end && P.busted > 0) { const q = posOf(W, P) || { x: 0, y: 0 }; S.end = true; kronAdd(W, O, 'zatrzymany', P.id, S.e, q.x, q.y, {}); }   // (cuffed:
    // the level goes to 0 only at his release, police.js release)
    if (lv === 0 && S.e) { if (S.e.n && !S.end && !P.dead) { const q = posOf(W, P) || { x: 0, y: 0 }; kronAdd(W, O, 'ucieczka', P.id, S.e, q.x, q.y, {}); }
      S.e = null; S.end = false; }
    S.lv = lv; } }
function kronInne(W, O, base) {   // the bridge's jam (korek.js), a town's event ended hit (events_town.js), a massacre (fakty.js)
  const c = W.cycle;
  if (typeof korekLook === 'function' && typeof KOREK !== 'undefined' && KOREK.on) for (const r of korekLook(W)) {
    if (O.korek.has(r.id) || ((r.koniec != null || r.n < KOREK.min) && !base)) continue; O.korek.add(r.id); if (base) continue;
    const x = r.Z.hz ? r.Z.u : r.Z.v, y = r.Z.hz ? r.Z.v : r.Z.u; kronAdd(W, O, 'korek', r.kto, kronChase(O, r.kto), x, y, { pojazd: r.pojazd }); }
  for (const e of W.cityEvents && !W.cityEvents.guest ? W.cityEvents.list : []) { const was = O.fest.get(e.id); O.fest.set(e.id, e.st);
    if (base || was === undefined || was === e.st || e.st !== 'end' || !KRONHIT.includes(e.why)) continue;
    const par = kronOst(O, (q) => q.kto != null && kronFits('festyn', q) && c - q.c <= KRONIKA.festyn.s * KRONIKA.cps && Math.hypot(q.x - e.x, q.y - e.y) <= KRONIKA.festyn.r);
    const near = par ? null : kronNear(W, e.x, e.y, KRONIKA.festyn.r), d = typeof EVDEFS !== 'undefined' ? EVDEFS.find((q) => q.id === e.def) : null;
    kronAdd(W, O, 'festyn', par ? par.kto : near ? near.id : null, par, e.x, e.y, { impreza: d ? d.name : e.def, why: e.why }); }
  while (O.fest.size > 64) O.fest.delete(O.fest.keys().next().value);
  if (typeof faktyLook === 'function' && typeof FAKTY !== 'undefined' && FAKTY.on) for (const f of faktyLook(W)) { if (f.ft !== 'rzez' || O.rzez.has(f.id)) continue;
    O.rzez.add(f.id); if (base) continue; const P = W.players.find((Q) => Q.id === f.a), q = (P && posOf(W, P)) || { x: 0, y: 0 };
    kronAdd(W, O, 'rzez', f.a, kronOst(O, (e) => e.z === 'zabity' && e.kto === f.a), q.x, q.y, { n: f.v.n, s: f.v.s }); } }
function kronLook(W) {   // the observer: one look between steps (twice in a step: the same) → the day's events, oldest first
  if (!KRONIKA.on || !W || !W.players || !W.veh || !W.peds || kronGuest(W)) return []; const O = kronObs(W); if (O.c === W.cycle) return O.ev;
  const base = O.c < 0, d = kronDzien(W.cycle); O.c = W.cycle;
  if (d !== O.day) { O.day = d; O.ev = O.ev.filter((e) => kronDzien(e.c) >= d); O.byN = new Map(O.ev.map((e) => [e.n, e])); }   // PAMIEC.dzien: a new day
  kronAuta(W, O, base); kronLudzie(W, O, base); kronZgl(W, O, base); kronPoscig(W, O, base); kronInne(W, O, base);
  if (POG.on) kronPogoda(W, O, base);   // (M10, zpog: the weather's events — pogoda_sluzby.js)
  if (typeof kronMiastoPamieta === 'function') kronMiastoPamieta(W, O, base);   // (zsz1: the posters, the wanted list, the bottles — pamiec_miasta.js)
  if (typeof kronZpamiec === 'function') kronZpamiec(W, O, base); return O.ev; }   // (zpamiec: the shops, the gangs, the uncle's jobs — kronika_zpamiec.js)
function kronAired(W, root) {   // radio_news.js: the radio read chain `root` — its last link gets the radio's („podało Radio Zatoka”), once
  const O = KRONOBS.get(W); if (!O || O.aired.has(root)) return null; O.aired.add(root); const last = kronOst(O, (e) => e.root === root), r = O.byN.get(root);
  return last ? kronAdd(W, O, 'radio', r ? r.kto : last.kto, last, last.x, last.y, {}) : null; }
function kronLancuchy(W, o = {}) {   // the day's chains [{ root, kto, c0, c1, gdzie, links }], oldest first; o.min: at least so many links
  const O = KRONOBS.get(W); if (!O) return []; const by = new Map();
  for (const e of O.ev) { let L = by.get(e.root); if (!L) by.set(e.root, (L = { root: e.root, kto: e.kto, c0: e.c, c1: e.c, gdzie: e.gdzie, links: [] }));
    L.links.push(e); L.c1 = e.c; if (L.kto == null) L.kto = e.kto; }
  return [...by.values()].filter((L) => L.links.length >= (o.min || 1)); }
function kronFill(s, v) {   // {x} → v.x ({X}: its first letter capital); a key without a value stays as it is (the test catches it)
  return s.replace(/\{(\w+)\}/g, (m, k) => { const x = v[k.toLowerCase()]; if (x == null) return m; const t = String(x);
    return k[0] === k[0].toUpperCase() && t ? t[0].toUpperCase() + t.slice(1) : t; }); }
function kronVals(W, e) {   // an event's values for its templates
  const v = e.v || {}, pj = v.pojazd, K = KRONVEH[pj];
  return { ...v, ofiara: OFIARA[v.ofiara] || OFIARA.plain, jak: v.jak === 'auto' ? (pj === 'BUS' ? ' pod autobusem' : ' pod kołami') : v.jak === 'wybuch' ? ' w wybuchu' : '',
    pojazd: K ? K[0] : pj && typeof VT !== 'undefined' && VT[pj] ? String(VT[pj].name || pj).toLowerCase() : pj || 'auto', pojazdb: K ? K[1] : 'auto', poziom: v.poziom || 2,
    impreza: v.impreza || 'impreza', n: v.n ?? 5, s: v.s ?? KRONIKA.rzezS }; }
function kronNick(W, id, jak) {   // a player's name for the chronicle; solo with no name set (mg.js: „gracz 0”) — GLOS.ty[jak] („Ty”, „kolego”, the radio's „kierowca …”)
  if (id == null) return null; const n = typeof mgNick === 'function' ? mgNick(W, id) : 'gracz ' + id;
  const solo = W && W.players && W.players.filter((Q) => !Q.bot).length === 1, P = solo ? W.players.find((Q) => Q.id === id) : null;
  return jak && P && !P.bot && n === 'gracz ' + id ? GLOS.ty[jak] || n : n; }
function kronGrupy(W, L, key) {   // the chain's words, one per kind of link in its first order: [{ s, k (how many), e (the first) }]
  const out = []; for (const e of L.links) { const t = ZDARZ[e.z][key]; if (t == null) continue; const s = kronFill(t, kronVals(W, e)), q = out.find((o) => o.s === s);
    if (q) q.k++; else out.push({ s, k: 1, e }); }
  return out; }
const kronGrupa = (W, L, key) => kronGrupy(W, L, key).map((o) => (o.k > 1 ? `${o.s} (×${o.k})` : o.s));   // („(×3)” when it came again — the page's)
const kronRazy = (k) => GLOS.radio.razy[k] || `${k} razy`;   // (the radio's: in words — „(×5)” is not for the reader's voice)
function kronLiniaCz(W, L, pid) {   // the chronicle's line in two: the chain „Ulica Portowa: stłuczka → …” and its cause „ · sprawca: Zdzichu (Ty)”
  const who = kronNick(W, L.kto, 'strona'), ty = pid != null && L.kto === pid;
  return { cz: `${kronFill('{Gdzie}', { gdzie: L.gdzie })}: ${kronGrupa(W, L, 'co').join(' → ')}`,
    kto: who ? ' · sprawca: ' + who + (ty && who !== GLOS.ty.strona ? ' (Ty)' : '') : '' }; }
function kronLinia(W, L, pid) {   // the chronicle's line: „Ulica Portowa: stłuczka → auto wybuchło → pożar, wezwana straż · sprawca: Zdzichu”
  const o = kronLiniaCz(W, L, pid); return o.cz + o.kto; }
function kronZdanie(W, L, jak = 'radio') {   // the radio's sentence (Z283): „Ulica Portowa: najpierw …, potem …, a na koniec …. Przyczyna: Zdzichu. …” (≤ 4 clauses:
  // the first two, the last two; a link again „…, i to pięć razy”; jak 'czyta' — the page's quote: solo with no name „kierowca, który właśnie to czyta”)
  const c0 = kronGrupy(W, L, 'radio').map((o) => (o.k > 1 ? `${o.s}, i to ${kronRazy(o.k)}` : o.s)), c = c0.length > 4 ? [...c0.slice(0, 2), ...c0.slice(-2)] : c0;
  const G = GLOS.radio, h = L.ogon ?? kronOgonPick(W, L);
  const at = kronFill('{Gdzie}', { gdzie: L.gdzie });
  const body = c.length === 1 ? c[0] : c.length === 2 ? `${c[0]}, a potem ${c[1]}` : `najpierw ${c[0]}, potem ${c.slice(1, -1).join(', potem ')}, a na koniec ${c[c.length - 1]}`;
  const who = kronNick(W, L.kto, jak), tail = who ? kronFill(G.ogon[h % G.ogon.length], { kto: who }) : G.nikt[h % G.nikt.length];
  return `${at}: ${body}. ${tail}`; }
const kronOgon = (L) => kronHash('kron' + L.root + ':' + L.c0) % 64;   // (the tail's variant: 64 is a multiple of every tail list's length — 8, 4)
const KRONOG = new WeakMap();   // v275n (D1984): the radio's tails said, beside the world — which chain got which tail, when each tail last went
function kronOgonPick(W, L) {   // a chain's tail: none said within POWT.okno s (the free ones by the chain's hash), else the longest ago; a chain keeps its own
  const h = kronOgon(L); if (!W || typeof powtPick !== 'function' || typeof POWT !== 'object' || !POWT.on) return h;   // (D1843's leftover: 4 tails by
  // the chain's hash — two chains in a row, the same „Przyczyna: Zdzichu. Wujek Zdzisiek już dzwoni do matki.”)
  let O = KRONOG.get(W); if (!O) KRONOG.set(W, (O = { by: new Map(), A: {} })); const key = L.root + ':' + L.c0; if (O.by.has(key)) return O.by.get(key);
  const k = L.kto != null ? 'ogon' : 'nikt', c = W.cycle || 0, i = powtPick(O.A, 'radio:' + k, GLOS.radio[k].length, h, c); powtSaid(O.A, 'radio:' + k, i, c);
  O.by.set(key, i); if (O.by.size > 256) O.by.delete(O.by.keys().next().value); return i; }
const KRONZ = Object.keys(ZDARZ), KRONJAK = ['inne', 'auto', 'bus', 'wybuch'];   // (a row's number in a packed chain: the table's order, append only — T1)
let KRONMIEJSCA = null;
const kronMiejsca = () => KRONMIEJSCA || (KRONMIEJSCA = ['osiedle', 'centrum miasta', ...new Set([...(typeof CITYRUNS !== 'undefined' && CITYRUNS ? CITYRUNS : [])
  .filter((R) => R.o && R.o.name).map((R) => R.o.name), ...(MAPCAP.city ? (CITY.areas || []).map((A) => 'dzielnica ' + A.name) : [])])]);   // (the board's names)
// v273c (D1640, OWN): a row whose radio words carry values of its own (the wanted list's sum, the shop, the district, how a list or a revenge
// ended) gives them to the packed chain through KRONKOD[z] = { kod: (v) → 0–8191, dekod: (k) → v } (pamiec_miasta.js, kronika_zpamiec.js) — before,
// they had none and the Kurier Zatoki printed „{koniec}”, „{sklep}”, „{d}” from the numbers. A link's 13 bits: 6 in a/b as before, 7 in h.
const KRONKOD = {};
function kronKod(e) {   // an event's values as one small number (0–8191; the rows of before: 0–63) for the packed chain
  const v = e.v || {}; if (KRONKOD[e.z]) return Math.max(0, Math.min(8191, KRONKOD[e.z].kod(v) | 0)); if (e.z === 'zabity') return Math.max(0, Object.keys(OFIARA).indexOf(v.ofiara)) * 4 + (v.jak === 'auto' ? (v.pojazd === 'BUS' ? 2 : 1) : v.jak === 'wybuch' ? 3 : 0);
  if (e.z === 'poscig') return Math.min(63, v.poziom | 0); if (e.z === 'korek') return Math.max(0, Object.keys(KRONVEH).indexOf(v.pojazd));
  if (e.z === 'festyn') return Math.max(0, typeof EVDEFS !== 'undefined' ? EVDEFS.findIndex((d) => d.name === v.impreza) : 0); if (e.z === 'rzez') return Math.min(63, v.n | 0);
  return typeof kronKodPog === 'function' ? kronKodPog(e) : 0; }   // (M10, zpog: the weather's rows — pogoda_sluzby.js)
function kronDekod(z, k) {   // the number back to the values
  if (KRONKOD[z]) return KRONKOD[z].dekod(k); if (z === 'zabity') { const j = KRONJAK[k % 4]; return { ofiara: Object.keys(OFIARA)[Math.floor(k / 4)] || 'plain', jak: j === 'bus' ? 'auto' : j, pojazd: j === 'bus' ? 'BUS' : null }; }
  if (z === 'poscig') return { poziom: k }; if (z === 'korek') return { pojazd: Object.keys(KRONVEH)[k] || 'autobus' };
  if (z === 'festyn') return { impreza: typeof EVDEFS !== 'undefined' && EVDEFS[k] ? EVDEFS[k].name : 'impreza' }; if (z === 'rzez') return { n: k };
  return typeof kronDekodPog === 'function' ? kronDekodPog(z, k) : {}; }   // (M10, zpog)
function kronPakuj(W, L) {   // a chain → the args of kron.wpis: numbers only, its sentence a pure function of them (a replay without the observer says the same)
  const G0 = kronGrupy(W, L, 'radio'), G = G0.length > 4 ? [...G0.slice(0, 2), ...G0.slice(-2)] : G0;
  const kd = G.map((o) => kronKod(o.e)), g1 = (j) => (G[j] ? (KRONZ.indexOf(G[j].e.z) & 31) | (Math.min(15, G[j].k) << 5) | ((kd[j] & 63) << 9) : 0), M = kronMiejsca();
  const h = kd.reduce((a, k, j) => a + (k >> 6) * 2 ** (7 * j), 0);   // (D1640: the links' high bits; 0 — no key, a command as before)
  return { n: L.root, g: Math.max(0, M.indexOf(L.gdzie)), a: g1(0) | (g1(1) * 32768), b: g1(2) | (g1(3) * 32768), p: L.kto ?? -1, i: kronOgonPick(W, L), ...(h ? { h } : {}) }; }
function kronRozpakuj(o) {   // kron.wpis's args → a chain for kronZdanie
  const links = []; [o.a % 32768, Math.floor(o.a / 32768), o.b % 32768, Math.floor(o.b / 32768)].forEach((x, q) => { const k = (x >> 5) & 15, z = KRONZ[x & 31];
    const kd = (x >> 9) | ((Math.floor((o.h || 0) / 2 ** (7 * q)) & 127) << 6); if (k && z) for (let j = 0; j < k; j++) links.push({ z, v: kronDekod(z, kd) }); });
  return { root: o.n, kto: o.p >= 0 ? o.p : null, gdzie: kronMiejsca()[o.g] || 'miasto', links, ogon: o.i }; }
function kronIle(W, pid, key, d) {   // how many events of this SMS key the player caused on day d (today)
  const O = KRONOBS.get(W); if (!O) return 0; const day = d ?? kronDzien(W.cycle); return O.ev.filter((e) => e.kto === pid && kronDzien(e.c) === day && kronSmsKey(e) === key).length; }
const kronSmsKey = (e) => (e.z === 'zabity' && e.v.ofiara === 'senior' ? 'zabity_senior' : GLOS.sms[e.z] ? e.z : null);
function kronSmsText(W, o) {   // an SMS of the ring (mg.sms) → its words
  const G = GLOS.sms[o.z]; if (!G) return ''; const t = kronFill(G.linie[(o.i | 0) % G.linie.length], { nick: kronNick(W, o.dla, 'wolacz') || GLOS.ty.wolacz,
    n: o.n | 0, s: KRONIKA.rzezS }); return t ? t[0].toUpperCase() + t.slice(1) : t; }   // (v273g, D1688: „kolego, ubezpieczyciel…” → „Kolego, …”)
const kronOdznaki = (W, pid) => { const O = KRONOBS.get(W); return ((O && O.got[pid]) || []).map((g) => ({ ...g, napis: ODZNAKA[g.b].napis, opis: ODZNAKA[g.b].opis })); };
const kronLicz = (W, pid) => { const O = KRONOBS.get(W); return { ...((O && O.licz[pid]) || {}) }; };
function kronPamiec(W) {   // what the chronicle remembers now (PAMIEC): the day's events, the counters, the uncle's topics still fresh
  const O = KRONOBS.get(W), c = W ? W.cycle : 0; if (!O) return { dzien: [], odznaki: {}, sms: {} }; const sms = {};
  for (const pid of Object.keys(O.smsMem)) for (const k of Object.keys(O.smsMem[pid])) if (c - O.smsMem[pid][k] <= PAMIEC.sms.trwa * KRONIKA.cps) (sms[pid] || (sms[pid] = [])).push(k);
  return { dzien: O.ev.map((e) => e.n), dni: [...new Set(O.ev.map((e) => kronDzien(e.c)))], odznaki: JSON.parse(JSON.stringify(O.licz)), sms }; }
function kronRazem(A) {   // the same line twice (five pensioners, each with his own ambulance) — once, „(×5)” after its chain (before its cause); roots kept
  const out = []; for (const a of A) { const q = out.find((o) => o.cz === a.cz && o.kto === a.kto && o.moj === a.moj);
    if (q) { q.roots.push(a.root); q.ile += a.ile; q.linia = `${q.cz} (×${q.roots.length})${q.kto}`; } else out.push({ ...a }); }
  return out; }
function kronWieczor(W, pid) {   // the evening chronicle's page (Z296) for player pid: its title, headline, chains (yours marked), your part, your badges
  const L = kronLancuchy(W).filter((q) => q.links.length >= 2 || q.kto != null), d = kronDzien(W.cycle) + 1, ev = (KRONOBS.get(W) || { ev: [] }).ev, G = GLOS.wieczor;
  const z = ev.filter((e) => e.z === 'zabity').length, w = ev.filter((e) => e.z === 'wybuch').length, m = L.filter((q) => q.kto === pid).length;
  const top = L.slice().sort((a, b) => b.links.length - a.links.length || b.c1 - a.c1)[0], h = kronHash('wieczor' + d);
  return { tytul: G.tytul, dzien: d, naglowek: kronFill(L.length ? G.naglowek[h % G.naglowek.length] : G.spokoj[h % G.spokoj.length], { d, l: L.length, z, w }),
    czolowka: top && top.links.length >= 2 ? kronZdanie(W, top, 'czyta') : null, lancuchy: kronRazem(L.map((q) => { const o = kronLiniaCz(W, q, pid);
      return { root: q.root, roots: [q.root], linia: o.cz + o.kto, cz: o.cz, kto: o.kto, moj: pid != null && q.kto === pid, ile: q.links.length }; })),
    udzial: m ? kronFill(G.udzial, { m, l: L.length }) : G.brak, odznaki: kronOdznaki(W, pid) }; }
function kronAuto(W, A, play) {   // mg_auto.js, at the host between steps: the badges, the uncle's texts to one player each, settled chains for the guests
  if (!KRONIKA.on || typeof MG === 'undefined' || !MG.on || !W || !W.players) return; const ev = kronLook(W), O = KRONOBS.get(W); if (!O) return;
  const S = A.kron || (A.kron = { odz: new Set(), sms: {}, wpis: new Set(), wpisC: -1e9 }), c = W.cycle, s = KRONIKA.cps, act = A.act, Q0 = KRONIKA.sms;
  for (const Q of W.players) { if (Q.bot) continue;
    for (const g of O.got[Q.id] || []) { const k = Q.id + ':' + g.b; if (S.odz.has(k)) continue; S.odz.add(k); play('kron.odznaka', { dla: Q.id, b: g.b }); }
    const T = S.sms[Q.id] || (S.sms[Q.id] = { log: [], cur: 0 }); T.log = T.log.filter((t) => c - t < Q0.okno * s);
    if (T.log.length >= Q0.ile || (T.log.length && c - T.log[T.log.length - 1] < Q0.odstep * s)) continue;
    const mem = O.smsMem[Q.id] || (O.smsMem[Q.id] = {}), cand = ev.filter((e) => e.kto === Q.id && e.n > T.cur && c - e.c <= Q0.swiezy * s && kronSmsKey(e)
      && !(c - (mem[kronSmsKey(e)] ?? -1e9) <= PAMIEC.sms.trwa * s) && (GLOS.sms[kronSmsKey(e)].pri > 1 || c - e.c >= Q0.cichy * s));   // (PAMIEC.sms: not the
    // same topic within 90 s; a mere crash waits 3 s — what it led to, a blast, is the better text)
    if (!cand.length) continue; const e = cand.sort((a, b) => GLOS.sms[kronSmsKey(b)].pri - GLOS.sms[kronSmsKey(a)].pri || b.n - a.n)[0], k = kronSmsKey(e);
    T.cur = Math.max(...cand.map((q) => q.n)); T.log.push(c); mem[k] = c;
    const h = kronHash(k + ':' + e.n + ':' + Q.id), nk = Math.min(999, kronIle(W, Q.id, k)), sms = (i) => play('mg.sms', { dla: Q.id, z: k, i, n: nk });
    if (typeof powtSms === 'function') powtSms(A, k, Q.id, h, c, sms); else sms(h % 64); }   // (v274k, D1840: mg_powt.js — no line of a topic twice in 10 min)
  if (c - S.wpisC >= KRONIKA.wpis.odstep * s) for (const L of kronLancuchy(W, { min: KRONIKA.wpis.min })) {
    if (S.wpis.has(L.root) || c - L.c1 < KRONIKA.wpis.cisza * s) continue; S.wpis.add(L.root); S.wpisC = c; play('kron.wpis', kronPakuj(W, L)); break; }
  A.act = act; }   // (the phone and the chronicle are not the uncle's talk: his quiet for a joke of his own runs on — mg_auto.js A.act)
Object.assign(OPS, {
  'mg.sms': { args: { dla: ['player', false], z: ['enum', Object.keys(GLOS.sms)], i: ['int', 0, 63], n: ['int', 0, 999] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => kronSmsText(W, a), check: () => (KRONIKA.on ? null : 'wyłączone'),
    run: (W, a) => { mgOut(W, { at: W.cycle + 1, k: 'sms', dla: a.dla, z: a.z, i: a.i, n: a.n }); return null; } },
  'kron.odznaka': { args: { dla: ['player', false], b: ['enum', Object.keys(ODZNAKA)] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => ODZNAKA[a.b].napis,
    check: (W, a) => (!KRONIKA.on ? 'wyłączone' : W.mg && W.mg.odz && (W.mg.odz[a.dla] || []).includes(a.b) ? 'już jest' : null),
    run: (W, a) => { const S = mgState(W), o = S.odz || (S.odz = {}); (o[a.dla] || (o[a.dla] = [])).push(a.b); mgOut(W, { at: W.cycle + 1, k: 'odznaka', dla: a.dla, b: a.b });
      return null; } },
  'kron.wpis': { args: { n: ['int', 1, 2147483647], g: ['int', 0, 4095], a: ['int', 0, 1073741823], b: ['int', 0, 1073741823], p: ['int', -1, 2147483647],
    i: ['int', 0, 63], h: ['int', 0, 268435455, 0] }, role: MG.who, cost: 0, cool: 0, show: (W, a) => `kronika: łańcuch ${a.n}`,
    check: (W, a) => (!KRONIKA.on ? 'wyłączone' : W.mg && W.mg.kron && W.mg.kron.includes(a.n) ? 'już było' : null),
    run: (W, a) => { const S = mgState(W); (S.kron || (S.kron = [])).push(a.n); if (S.kron.length > 64) S.kron.shift(); const { h, ...b } = a; mgOut(W, { at: W.cycle + 1, ...b, ...(h ? { h } : {}), k: 'kron' });
      return null; } } });
MG.txt.sms = (W, o) => kronSmsText(W, o);
MG.txt.odznaka = (W, o) => { const B = ODZNAKA[o.b], L = GLOS.odznaka.linie; return B ? kronFill(L[kronHash(o.b + ':' + o.dla) % L.length], { nick: kronNick(W, o.dla, 'wolacz') || GLOS.ty.wolacz,
  odznaka: B.napis, opis: B.opis }) : ''; };
MG.txt.kron = (W, o) => kronFill(GLOS.wpis.linie[(o.i | 0) % GLOS.wpis.linie.length], { zdanie: kronZdanie(W, kronRozpakuj(o)) });   // (from its args only)
