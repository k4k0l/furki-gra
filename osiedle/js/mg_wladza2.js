// @furki rank=1037 core
// @furki export=WLADZA2,wl2Step,wl2Of,wl2Miejsca,wl2Miejsce
// @furki switch=MGWLADZA2 url=mgwladza2 default=on z=Z458 d=D2011 v=v275 — MGWLADZA2=0: the game master as v275n — no festival on request, no street closed
// @furki switch=MGWLADZA2 — by him, no cows on the street, no race to a place (unknown to the model, the parser and his initiative; the ops stay on the tape, refused)
// furki — v275r (Michał 27.12 13:35 „Wujek musi mieć większą władzę!”; D1980's list of what was still missing; docs/AGENTOWE-FURKI.md v2 §6 #8
// „Festyn disco polo na prośbę”, Z458 „Nie zrobione”: a race to a named place, animals in the town, a closed street; D2010–D2014, OWN — to his
// veto). Four more hands of the game master, ops of the tape as mg_wladza.js's (checked by the host, run at the step, recorded — a replay needs
// no model; a player's wish under his own pace, the uncle's own idea under the pace's class; each with its notice in the chat, a line in the
// feed, and over by itself). Each through a mechanism that was already there — nothing new in the world's own step:
//   moc.festyn {dla}        — a festival of the town's calendar (events_town.js evMake, events_fest.js: the stage, its street closed, its
//                             crowd) at the park or the market nearest the player that nobody sees now; its band plays disco polo (e.tune
//                             'disco' — view_events.js BRASS.disco); over at its own planned end, or disrupted as any festival
//   moc.ulica  {dla, sek}   — the uncle closes a plain street stretch by the player (closures.js closeStretches / closeKeeps / closeAdd —
//                             routes keep off it, no car born in it) with a row of cones across each end (props.js 'cone': a car pushes them);
//                             sek 0 — open at once
//   moc.krowy  {dla, n, sek} — a herd of n cows loose on such a stretch's carriageway (animals.js: a home of its own — W.zoo, its 'pen' rules:
//                             they graze, wander, bolt from a car; one hit fast enough dies, a slow knock dents the car — animals_gore.js);
//                             at the end they are gone when nobody sees them; n 0 — driven off now
//   moc.meta   {dla, m, n}  — a race to place m of wl2Miejsca (the board's church and registry office, its districts by name): the first
//                             player there gets n of the uncle's tokens (karty.js kAdd); nobody in WLADZA2.meta.sek — the uncle keeps them
// Stepped from mg_czar.js czarStep (the host's world only — W.moc is never sent). Cost when nothing of it is on: one look at W.moc.wl2.
const WLADZA2 = { on: CITYSW('mgwladza2', typeof FURKI_MGWLADZA2 !== 'undefined' ? FURKI_MGWLADZA2 : true), cps: 23,
  fest: { r: 70, near: 3 }, ulica: { sek: [30, 180, 90], cones: 5 }, krowy: { n: [3, 8, 5], sek: [30, 180, 90], inset: 0.35, late: 60 },
  meta: { n: [1, 3, 2], min: 25, max: 160, r: 4, sek: 240 }, tries: 6 };
Object.assign(RND, { WLADZA2: 172 });   // (rnd.js: its own stream — the festival's seed, where a cow stands)
const wl2F = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
const wl2S = (W) => { const S = mocSt(W); if (!S.wl2) S.wl2 = { fest: null, ulica: null, krowy: null, meta: null }; return S.wl2; };
const wl2Off = () => (!WLADZA2.on || !MOC.on ? 'wyłączone' : null);
const wl2Nick = (W, id) => (typeof mgNick === 'function' ? mgNick(W, id) : 'gracz ' + id);
const wl2Net = () => !!MAPCAP.city && typeof CITYNET !== 'undefined' && !!CITYNET && typeof closeStretches === 'function';
Object.assign(MOC.klasy, { festyn: 'M', ulica: 'S', krowy: 'S', meta: 'S' });
Object.assign(MOC.lim, { festyn: 120, ulica: 60, krowy: 90, meta: 120 });   // (seconds: his own wish of each kind — the asker's pace, D917)
for (const k of ['festyn', 'ulica', 'krowy', 'meta']) MOC.limK[k] = () => k;
function wl2Kier(p, x, y) {   // where it is from him, in words (+y is north, +x east — traffic.js DIRS)
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), k = Math.round(((Math.atan2(dx, dy) / D2R) + 360) % 360 / 45) % 8;
  const K = ['na północ', 'na północny wschód', 'na wschód', 'na południowy wschód', 'na południe', 'na południowy zachód', 'na zachód', 'na północny zachód'];
  return `${d < 40 ? 'niedaleko' : d < 100 ? 'kawał drogi' : 'daleko'}, ${K[k]}`; }
function wl2Stretch(W, P) {   // a plain street stretch by the player (or 12 b off him) that may close (every junction still reachable), not closed yet —
  // one with no player in it first, else his own
  if (!wl2Net()) return null; const p = posOf(W, P), seen = new Set(), L = [];
  for (const [dx, dy] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) for (const S of closeStretches(p.x + dx, p.y + dy).slice(0, 2)) {
    const k = S.edges.map((e) => e.join()).join(); if (!S.edges.length || seen.has(k)) continue; seen.add(k); L.push(S); }
  const box = (S) => (S.hz ? [S.a, S.c - S.w / 2, S.b, S.c + S.w / 2] : [S.c - S.w / 2, S.a, S.c + S.w / 2, S.b]);
  const busy = (B) => W.players.some((Q) => { const q = posOf(W, Q); return closeIn(B, q.x, q.y, 0.5); });
  for (const pass of [0, 1]) for (const S of L) { const B = box(S), mx = (B[0] + B[2]) / 2, my = (B[1] + B[3]) / 2;
    if ((!pass && busy(B)) || (pass && !busy(B)) || closedAt(W, mx, my, 0) || !closeKeeps(S.edges)) continue;
    const R = CITYRUNS.find((Q) => Q.hz === S.hz && Math.abs(Q.c - S.c) < 0.01 && (S.a + S.b) / 2 >= Q.a && (S.a + S.b) / 2 <= Q.b);
    return { S, box: B, x: mx, y: my, name: (R && R.o && R.o.name) || '' }; }
  return null; }
let WL2M = null;   // (the board's places of a race, once per core: one board per core)
function wl2Miejsca() { if (WL2M) return WL2M; const out = [], seen = new Set();
  for (const v of (typeof MAPVENUES !== 'undefined' ? MAPVENUES : [])) if (!seen.has(v.name)) { seen.add(v.name); out.push({ name: v.name, x: v.x, y: v.y, rect: null }); }
  for (const A of ((MAPCAP.city && CITY.areas) || [])) if (A.name && !seen.has(A.name) && A.x1 > A.x0) { seen.add(A.name);
    out.push({ name: A.name, x: (A.x0 + A.x1) / 2, y: (A.y0 + A.y1) / 2, rect: [A.x0, A.y0, A.x1, A.y1] }); }
  return (WL2M = out); }
const WL2STOP = /^(przy|nad|pod|stanu|ulica|ulicy|ulice|miejsca|miejsce|tam|tego|jak)$/;   // (words of a name never matched alone)
const wl2At = (M, x, y) => (M.rect ? closeIn(M.rect, x, y, 0) : Math.hypot(x - M.x, y - M.y) < WLADZA2.meta.r);
function wl2Miejsce(txt) {   // a place by its name as said („do kościoła”, „do Stoczni”, „na Starówkę”) → its index, or -1
  const said = (typeof mgNorm === 'function' ? mgNorm(String(txt || '')) : []).filter((x) => x.length >= 3 && !WL2STOP.test(x)); let best = -1, bs = 0;
  wl2Miejsca().forEach((M, i) => { for (const n of mgNorm(M.name)) { if (n.length < 3 || WL2STOP.test(n)) continue;
    for (const w of said) { let k = 0; while (k < n.length && k < w.length && n[k] === w[k]) k++; if (k >= 3 && k >= n.length - 2 && k > bs) { bs = k; best = i; } } } });
  return best; }
function wl2Los(W, P, r) {   // a place for a race the uncle picks himself: 30–150 b from the player, none of them there
  const p = posOf(W, P), L = wl2Miejsca().map((M, i) => [M, i]).filter(([M]) => { const d = Math.hypot(M.x - p.x, M.y - p.y);
    return d >= WLADZA2.meta.min && d <= WLADZA2.meta.max && !W.players.some((Q) => { const q = posOf(W, Q); return wl2At(M, q.x, q.y); }); });
  return L.length ? L[r(L.length)][1] : -1; }
function wl2FestAt(W, P) {   // the parks and the market by him nobody sees now (events_town.js evPlaces), nearest first
  const p = posOf(W, P); return evPlaces().filter((q) => Math.hypot(q.x - p.x, q.y - p.y) < WLADZA2.fest.r && NEAR.out(W, q.x, q.y, WLADZA2.fest.near))
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, WLADZA2.tries); }
const wl2FestLive = (W, S) => S.fest != null && !!(W.cityEvents && W.cityEvents.list.some((e) => e.id === S.fest && e.st !== 'done'));
const wl2On = (W, k) => !!(W.moc && W.moc.wl2 && W.moc.wl2[k]);
const wl2Fest = () => typeof TOWNEV === 'object' && TOWNEV.on && !!TOWNEV.kinds.festyn && !!MAPCAP.city && typeof evMake === 'function';
Object.assign(OPS, {
  'moc.festyn': { args: { dla: ['player', false], od: ['player', true], ...wl2F }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `festyn disco polo: ${wl2Nick(W, a.dla)}`,
    check: (W, a) => { const no = wl2Off(); if (no) return no; if (!wl2Fest()) return 'tu nie ma festynów'; const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
      if (W.moc && W.moc.wl2 && wl2FestLive(W, W.moc.wl2)) return 'już gra'; if (!wl2FestAt(W, P).length) return 'nie ma gdzie'; return mocPace(W, a, 'festyn'); },
    run: (W, a, m) => { const P = mocP(W, a.dla), i = EVDEFS.findIndex((d) => d.id === 'festyn'), seq = (m && m.seq) | 0; let e = null;
      for (const [k, q] of wl2FestAt(W, P).entries()) { e = evMake(W, i, h32(RND.WLADZA2, W.seed | 0, seq, k), W.cycle, { x: q.x, y: q.y, kind: '' }); if (e) break; }
      if (!e) return 'brak miejsca'; Object.assign(e, { tape: seq || -1, wl2: 1, tune: 'disco', dla: a.dla }); evState(W).list.push(e); wl2S(W).fest = e.id;
      mocNote(W, a, 'festyn'); mocSay(W, a, 'moc_festyn', { gdzie: e.area || 'niedaleko' });
      event(W, 'pick', `FESTYN DISCO POLO od wujka — ${e.area || 'scena'}, ${wl2Kier(posOf(W, P), e.x, e.y)}. Ulica zamknięta, kiełbasa na grillu!`); return null; } },
  'moc.ulica': { args: { dla: ['player', false], sek: ['int', 0, WLADZA2.ulica.sek[1]], od: ['player', true], ...wl2F }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => (a.sek ? `zamknięta ulica ${a.sek} s` : 'ulica otwarta'),
    check: (W, a) => { const no = wl2Off(); if (no) return no; if (!wl2Net()) return 'tu nie ma ulic'; const on = wl2On(W, 'ulica'); if (!a.sek) return on ? null : 'już otwarta';
      if (a.sek < WLADZA2.ulica.sek[0]) return 'za krótko'; if (on) return 'już zamknięta'; const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
      if (!wl2Stretch(W, P)) return 'nie ma tu ulicy do zamknięcia'; return mocPace(W, a, 'ulica'); },
    run: (W, a, m) => { const S = wl2S(W); if (!a.sek) { wl2UlicaEnd(W, S); mocSay(W, a, 'moc_ulica_nie'); return null; }
      const T = wl2Stretch(W, mocP(W, a.dla)), Q = T.S, n = WLADZA2.ulica.cones, at = (u, v) => (Q.hz ? [u, v] : [v, u]), cones = [];
      const Z = closeAdd(W, 'wuj' + ((m && m.seq) | 0), Q.edges, T.box, 'wujek', W.cycle, W.cycle + a.sek * WLADZA2.cps);
      for (const u of [Q.a + 0.3, Q.b - 0.3]) for (let k = 0; k < n; k++) cones.push(addProp(W, 'cone', ...at(u, Q.c - Q.w / 2 + 0.3 + k * (Q.w - 0.6) / (n - 1))));
      S.ulica = { Z, cones, end: Z.t1, x: T.x, y: T.y, name: T.name }; mocNote(W, a, 'ulica'); mocSay(W, a, 'moc_ulica', { ulica: T.name || 'ulica przy tobie' });
      event(W, 'door', `Zamknięte przez wujka: ${T.name || 'ulica przy tobie'} — pachołki w poprzek, objazd!`); return null; } },
  'moc.krowy': { args: { dla: ['player', false], n: ['int', 0, WLADZA2.krowy.n[1]], sek: ['int', WLADZA2.krowy.sek[0], WLADZA2.krowy.sek[1]], od: ['player', true], ...wl2F },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => (a.n ? `${a.n} krów na ulicy` : 'krowy do obory'),
    check: (W, a) => { const no = wl2Off(); if (no) return no; if (!ZOOMAP || !MAPCAP.animals || !wl2Net()) return 'tu nie ma krów'; const on = wl2On(W, 'krowy');
      if (!a.n) return on && !W.moc.wl2.krowy.gone ? null : 'już w oborze'; if (a.n < WLADZA2.krowy.n[0]) return 'za mało'; if (on) return 'już się pasą';
      const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma'; if (!wl2Stretch(W, P)) return 'nie ma tu ulicy'; return mocPace(W, a, 'krowy'); },
    run: (W, a, m) => { const S = wl2S(W); if (!a.n) { S.krowy.end = W.cycle; mocSay(W, a, 'moc_krowy_nie'); return null; }
      const T = wl2Stretch(W, mocP(W, a.dla)), Z = W.zoo || (W.zoo = zooWorld(W)), I = WLADZA2.krowy.inset, b = T.box, seq = (m && m.seq) | 0;
      const H = { kind: 'pen', a: 'cow', x0: b[0] + I, y0: b[1] + I, x1: b[2] - I, y1: b[3] - I, x: T.x, y: T.y, rad: Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, wl2: 1 };
      const hi = Z.homes.length, i0 = Z.list.length; Z.homes.push(H);
      for (let k = 0; k < a.n; k++) { const u = (k + 0.5) / a.n, w = u01(h32(RND.WLADZA2, W.seed | 0, seq, k, 1)), hz = b[2] - b[0] > b[3] - b[1];
        const x = H.x0 + (hz ? u : w) * (H.x1 - H.x0), y = H.y0 + (hz ? w : u) * (H.y1 - H.y0);
        Z.list.push({ id: Z.list.length, k: 'cow', home: hi, x, y, px: x, py: y, h: h32(RND.WLADZA2, W.seed | 0, seq, k, 2) % 360, st: 'graze', t: 0, v: k % 4, i: k }); }
      S.krowy = { hi, i0, n: a.n, end: W.cycle + a.sek * WLADZA2.cps, x: T.x, y: T.y, box: b, gone: false }; mocNote(W, a, 'krowy');
      mocSay(W, a, 'moc_krowy', { n: a.n, ulica: T.name || 'ulica przy tobie' }); zooSfx(W, Z.list[i0], 'moo');
      event(W, 'hit', `KROWY NA ULICY! ${a.n} sztuk${T.name ? ' — ' + T.name : ''}. Hamuj albo będzie mielone.`); return null; } },
  'moc.meta': { args: { dla: ['player', false], m: ['int', 0, () => Math.max(0, wl2Miejsca().length - 1)], n: ['int', WLADZA2.meta.n[0], WLADZA2.meta.n[1]],
    od: ['player', true], ...wl2F }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `wyścig do: ${(wl2Miejsca()[a.m] || {}).name}`,
    check: (W, a) => { const no = wl2Off(); if (no) return no; if (typeof KARTY !== 'object' || !KARTY.on) return 'w tej grze nie ma żetonów'; const M = wl2Miejsca()[a.m];
      if (!M) return 'nie ma dokąd'; if (wl2On(W, 'meta')) return 'już trwa wyścig'; const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
      const p = posOf(W, P); if (Math.hypot(M.x - p.x, M.y - p.y) < WLADZA2.meta.min || W.players.some((Q) => { const q = posOf(W, Q); return wl2At(M, q.x, q.y); })) return 'za blisko';
      return mocPace(W, a, 'meta'); },
    run: (W, a) => { const M = wl2Miejsca()[a.m], P = mocP(W, a.dla), z = odmLiczba(a.n, 'żeton', 'żetony', 'żetonów');
      wl2S(W).meta = { m: a.m, n: a.n, end: W.cycle + WLADZA2.meta.sek * WLADZA2.cps, c0: W.cycle }; mocNote(W, a, 'meta');
      mocSay(W, a, 'moc_meta', { miejsce: M.name, n: a.n, zetony: z });
      event(W, 'hit', `WYŚCIG do: ${M.name} (${wl2Kier(posOf(W, P), M.x, M.y)})! Kto pierwszy, ten ${a.n} ${z} od wujka.`); return null; } } });
// ---- the step (mg_czar.js czarStep): the street's cones, the herd, the race
function wl2UlicaEnd(W, S) { const U = S.ulica; if (!U) return; for (const q of U.cones) q.gone = true; U.Z.t1 = Math.min(U.Z.t1, W.cycle); S.ulica = null;
  event(W, 'door', `Wujek zdjął pachołki — ${U.name || 'ulica'} znowu przejezdna.`); }
function wl2Krowy(W, S) {   // over: gone when nobody sees the stretch (or WLADZA2.krowy.late s later anyway) — the herd is the zoo's tail, its home the last
  const K = S.krowy; if (W.cycle < K.end) return; const b = K.box, Z = W.zoo;
  if (!K.gone) { K.gone = true; event(W, 'door', 'Krowy idą do obory. Kto przeżył, ten daje mleko.'); }
  const seen = [[b[0], b[1]], [b[2], b[3]], [K.x, K.y]].some(([x, y]) => !NEAR.out(W, x, y, 2)); if (seen && W.cycle < K.end + WLADZA2.krowy.late * WLADZA2.cps) return;
  if (Z && Z.homes.length === K.hi + 1 && Z.list.length === K.i0 + K.n) { Z.list.length = K.i0; Z.homes.length = K.hi; } S.krowy = null; }
function wl2Meta(W, S) {   // the first player at the place gets the tokens; nobody in time — the uncle keeps them
  const R = S.meta, M = wl2Miejsca()[R.m]; if (!M) { S.meta = null; return; }
  const P = W.players.find((Q) => mocLive(Q) && (() => { const q = posOf(W, Q); return wl2At(M, q.x, q.y); })());
  if (P) { kAdd(W, P.id, R.n); const z = odmLiczba(R.n, 'żeton', 'żetony', 'żetonów'); S.meta = null;
    event(W, 'pick', `${wl2Nick(W, P.id)} pierwszy w miejscu: ${M.name}! +${R.n} ${z} od wujka.`);
    mgOut(W, { at: W.cycle + 1, k: 'moc', lk: 'moc_meta_wygral', i: h32(RND.WLADZA2, W.seed | 0, R.c0) % 64, dla: P.id, v: { miejsce: M.name, n: R.n, zetony: z } }); return; }
  if (W.cycle >= R.end) { S.meta = null; event(W, 'door', `Nikt nie dojechał do: ${M.name}. Wujek zostawia żetony sobie.`); } }
function wl2Step(W) {   // mg_czar.js czarStep (the host's step, W.moc there)
  if (!WLADZA2.on || !W.moc || !W.moc.wl2) return; const S = W.moc.wl2;
  if (S.ulica && W.cycle >= S.ulica.end) wl2UlicaEnd(W, S); if (S.krowy) wl2Krowy(W, S); if (S.meta) wl2Meta(W, S); if (S.fest != null && !wl2FestLive(W, S)) S.fest = null; }
const wl2Of = (W) => (W.moc && W.moc.wl2 ? { fest: W.moc.wl2.fest, ulica: !!W.moc.wl2.ulica, krowy: W.moc.wl2.krowy ? W.moc.wl2.krowy.n : 0, meta: W.moc.wl2.meta && W.moc.wl2.meta.m } : null);
// ---- the model's commands, the parser's rows, the uncle's own initiative
if (WLADZA2.on && MOC.on) {
  const od = (R) => (R && R.kind === 'czat' && R.dla != null ? R.dla : undefined), cl = (v, r) => (Number.isInteger(v) ? Math.max(r[0], Math.min(r[1], v)) : r[2]);
  const one = (W, o, R) => { const L = mocGracz(W, o.gracz, R); return L.length ? L[0] : null; };
  const stop = (o) => o.koniec === true || o.rodzaj === 'koniec';
  Object.assign(MOCK, {
    festyn: (W, o, R, txt) => { const id = one(W, o, R); if (id == null) return 'zły gracz'; return [{ op: 'moc.festyn', a: { dla: id, od: od(R), ...mocArgs(o, R, txt) } }]; },
    ulica: (W, o, R, txt) => { const id = one(W, o, R); if (id == null) return 'zły gracz';
      return [{ op: 'moc.ulica', a: { dla: id, sek: stop(o) ? 0 : cl(o.sek, WLADZA2.ulica.sek), od: od(R), ...mocArgs(o, R, txt) } }]; },
    krowy: (W, o, R, txt) => { const id = one(W, o, R); if (id == null) return 'zły gracz';
      return [{ op: 'moc.krowy', a: { dla: id, n: stop(o) ? 0 : cl(o.ile ?? o.n, WLADZA2.krowy.n), sek: cl(o.sek, WLADZA2.krowy.sek), od: od(R), ...mocArgs(o, R, txt) } }]; },
    meta: (W, o, R, txt) => { const id = one(W, o, R); if (id == null) return 'zły gracz'; const P = mocP(W, id);
      let m = Number.isInteger(o.m) ? o.m : typeof o.miejsce === 'string' && o.miejsce ? wl2Miejsce(o.miejsce) : -1;
      if (m < 0 && !(typeof o.miejsce === 'string' && o.miejsce)) m = wl2Los(W, P, (k) => h32(RND.WLADZA2, W.seed | 0, W.cycle, id) % k);
      if (m < 0) return 'nie ma takiego miejsca'; return [{ op: 'moc.meta', a: { dla: id, m, n: cl(o.ile ?? o.n, WLADZA2.meta.n), od: od(R), ...mocArgs(o, R, txt) } }]; } });
  Object.assign(MOCKOM, { disco: 'festyn', disco_polo: 'festyn', dyskoteka: 'festyn', potancowka: 'festyn', zamknij_ulice: 'ulica', blokada_ulicy: 'ulica',
    zwierzeta: 'krowy', stado: 'krowy', bydlo: 'krowy', wyscig_do: 'meta', meta_wyscigu: 'meta' });
  if (typeof MGM === 'object') { for (const k of ['festyn', 'ulica', 'krowy', 'meta', 'disco', 'disco_polo', 'dyskoteka', 'potancowka', 'zamknij_ulice', 'blokada_ulicy',
    'zwierzeta', 'stado', 'bydlo', 'wyscig_do', 'meta_wyscigu']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' I JESZCZE: "festyn" {"gracz"} — festyn disco polo ze sceną w parku najbliżej gracza (np. „zrób festyn”, „puść disco polo”);'
      + ' "ulica" {"gracz", "sek"?: 30–180, "koniec"?: true} — zamykasz ulicę przy graczu pachołkami, auta jadą objazdem (np. „zamknij ulicę”);'
      + ' "krowy" {"gracz", "ile"?: 3–8, "sek"?: 30–180, "koniec"?: true} — stado krów na jezdni przy graczu (np. „wypuść krowy na ulicę”);'
      + ' "meta" {"gracz", "miejsce"?: nazwa, "ile"?: 1–3} — wyścig do miejsca, pierwszy na miejscu dostaje żetony (np. „zrób wyścig do kościoła” →'
      + ` {"komenda": "meta", "miejsce": "kościół"}); miejsca: ${wl2Miejsca().map((M) => M.name).join(', ')}. Zwykły „wyścig” bez „do” to nadal "start".`); }
  const ULW = / (ulic\w*|drog[aeiou]\w*|jezdni\w*|przejazd\w*|skrzyzowan\w*) /;
  MOC.parse.push(({ W, s, w, has, kto, Q }) => {   // → a command of the four, or null (the base parser goes on)
    const tgt = () => (kto != null ? kto : mocWho(W, w, Q)) || 'ja', end = () => has(/ (przesta\w*|koniec|dosc|wylacz\w*|zabierz\w*|zagon\w*|wypedz\w*|precz) /);
    if (has(/ (wyscig\w*|scig\w*|kto pierwszy|kto szybciej) /) && w.includes('do')) {
      const tail = w.slice(w.lastIndexOf('do') + 1).join(' '), m = wl2Miejsce(tail); return { komenda: 'meta', gracz: tgt(), ...(m >= 0 ? { miejsce: wl2Miejsca()[m].name } : {}) }; }
    if (has(/ (festyn\w*|disco|disko|dyskotek\w*|potancowk\w*) /)) return { komenda: 'festyn', gracz: tgt() };
    if (has(/ (krow[aeyi]?|krowk\w*|krowami|bydl\w*|stado|stada|jalowk\w*) /) || (has(/ zwierz\w* /) && has(ULW)))
      return { komenda: 'krowy', gracz: tgt(), ...(end() ? { koniec: true } : {}) };
    if (has(ULW) && has(/ (otworz\w*|odblokuj\w*|odgrodz\w*) /)) return { komenda: 'ulica', gracz: tgt(), koniec: true };
    if (has(ULW) && has(/ (zamknij\w*|zamknac|zablokuj\w*|zablokowac|zagrodz\w*|zamkniet\w*) /)) return { komenda: 'ulica', gracz: tgt() };
    return null; });
  MOC.goly.push('zrob (?:festyn|dyskoteke|potancowke)', 'zrob wyscig do \\w+(?: \\w+)?');   // (its bare shapes — mg_moc.js mocGoly)
  if (typeof RECESAM === 'object') RECESAM.push(   // the automat's own acts (mg_rece.js receSam) — after the warm-up, as the others against the player
    (W, P) => (receZimny(W) ? null : ['moc.festyn', { dla: P.id }]),
    (W, P) => (receZimny(W) ? null : ['moc.ulica', { dla: P.id, sek: 60 }]),
    (W, P) => (receZimny(W) ? null : ['moc.krowy', { dla: P.id, n: 5, sek: 90 }]),
    (W, P, r) => { if (receZimny(W)) return null; const m = wl2Los(W, P, r); return m < 0 ? null : ['moc.meta', { dla: P.id, m, n: 2 }]; }); }
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the notices ({nick}: the one it is about) — our words, never the model's
  moc_festyn: ['Festyn disco polo, {gdzie}! Wujek załatwił scenę, kiełbasę i trzech kuzynów z keyboardem.',
    'Disco polo na żywo, {nick}! Kto nie tańczy, ten zmywa po weselu.', 'Wujek zrobił festyn. Bramkarz to szwagier, a on wpuszcza tylko za flaszkę.',
    'Uwaga, festyn! Scena stoi, ulica zamknięta, ksiądz już tańczy.', '{nick}, gra disco polo. Teściowa w pierwszym rzędzie, nie wjeżdżaj w nią. Albo wjedź.',
    'Festyn, {nick}! Piwo ciepłe, kiełbasa zimna, muzyka głośna — jak trzeba.', 'Wujek ściągnął zespół z remizy. Grają trzy akordy, ale z sercem.',
    'Festyn disco polo! Kto wjedzie w scenę, ten śpiewa refren sam.', 'Na festynie losowanie: pierwsza nagroda — rower, druga — dwa rowery, trzecia — wujek.'],
  moc_ulica: ['Zamknięta: {ulica}. Objazd przez pole, przez rzekę albo przez teściową.', 'Pachołki w poprzek, {ulica} zamknięta! Remont potrwa do emerytury.',
    'Ulica zamknięta, {nick}. Kto przejedzie pachołki, ten je zbiera.', 'Wujek postawił zapory. Pozwolenie? Szwagier ma pieczątkę.',
    'Zamknięte: {ulica}. Bo wujek może. Jak pan prezes.', 'Tu nie przejedziesz, {nick}. Wujek przekopał na kanalizację, której nie będzie.',
    'Blokada! Kierowcy trąbią, wujek macha i się cieszy.', '{ulica} zamknięta. Komisja przyjedzie, popatrzy i pojedzie na obiad.',
    'Wujek zamknął drogę. Na objeździe dwa progi, trzy dziury i jedna krowa.'],
  moc_ulica_nie: ['Pachołki zebrane. Jedźcie, jak umiecie.', 'Ulica otwarta. Remont skończony w rekordowym czasie — nic nie zrobiono.'],
  moc_krowy: ['Krowy na jezdni, {ulica}! {n} sztuk. Kto potrąci, ten płaci gospodarzowi i weterynarzowi.', 'Wujek wypuścił stado. Mleko prosto z jezdni.',
    '{nick}, krowy na drodze! Klakson nie pomoże, one mają to gdzieś.', 'Stado na mieście! Rolnik szuka, wujek udaje, że nic nie wie.',
    'Muuu! {n} krów blokuje jezdnię. Hamuj albo będą kotlety.', 'Krowy wyszły na miasto. Jedna stoi na pasach i czeka na zielone.',
    'Wujek otworzył oborę. Teraz tu jest pastwisko: {ulica}.', '{nick}, uważaj na krowy. Jak walniesz, to zderzak zostaje u krowy.',
    'Krowy na drodze! Mięso będzie świeże, ale lakier nie.'],
  moc_krowy_nie: ['Krowy wracają do obory. Placki zostają na jezdni.', 'Stado zagonione. Kto wdepnął, ten wdepnął.'],
  moc_meta: ['Wyścig do: {miejsce}! Kto pierwszy, ten {n} {zetony}. Drugi — wstyd na całe osiedle.', 'Meta: {miejsce}! Na wyścigi, bez zasad, jak na weselu.',
    'Meta: {miejsce}. Kto dojedzie pierwszy, dostaje {n} {zetony}, reszta dostaje po głowie.', 'Start! {miejsce} czeka. Czerwone światło to tylko propozycja.',
    'Wyścig, {nick}! Meta: {miejsce}, a po drodze wolno wszystko, łącznie z chodnikiem.', 'Kto pierwszy na miejscu: {miejsce}, ten bierze {n} {zetony}. Gaz do dechy.',
    'Wujek strzela z korka: wyścig, meta — {miejsce}! Polonez nie dojedzie, ale próbuj.', 'Meta: {miejsce}! Przegrany stawia kolejkę i myje wujkowi auto.'],
  moc_meta_wygral: ['{nick} pierwszy! {n} {zetony} od wujka. Reszta niech się wstydzi.', 'Wygrał {nick}! Ma {n} {zetony} i mandat, ale mandat zapłaci sam.',
    '{nick} na mecie! Wujek płaci {n} {zetony} i płacze.', 'Brawo, {nick}! {n} {zetony}. Pozostali jechali jak na pogrzeb.'] });
