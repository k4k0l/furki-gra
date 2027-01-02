// @furki rank=1038 core
// @furki export=OLEJ,OLEJRUCH,olejKola,olejStep,olejMiejsce,olejOf,olejIn,olejPoslizg,olejWidzi,olejSlizg
// @furki phase=olejSlizg | F3 ruch pojazdów | oba | w pętli aut, gdy nikt go nie prowadzi a leży olej wujka (v276d, D2120): ta sama przyczepność co auto gracza (grip.js surfMat)
// @furki switch=OLEJRUCH url=olejruch default=on z=Z458 d=D2120 v=v276 — OLEJRUCH=0: the traffic, the police and every car nobody drives go over the uncle's
// @furki switch=OLEJRUCH — oil as on a dry road, and no driver brakes for it (mg_olej.js, as v275s: only a car someone drives meets it)
// @furki switch=MGOLEJ url=mgolej default=on z=Z458 d=D2020 v=v275 — MGOLEJ=0: the game master as v275r — no oil on request: unknown to the
// @furki switch=MGOLEJ — model, the parser and his initiative (the op stays on the tape, refused); no stain, no slide
// furki — v275s (Michał 27.12 13:35 „Wujek musi mieć większą władzę!”; D1980's list, left by v275r D2010: „olej na moście”; docs/AGENTOWE-FURKI.md
// v2 scenario 5 „Olej na moście”, §1 „Kiedyś w ścigałkach można było nalać plamę oleju przed nos przeciwnikowi”; D2020–D2024, OWN — to his veto).
// One more hand of the game master, an op of the tape as mg_wladza2.js's (checked by the host, run at the step, recorded — a replay needs no model):
//   moc.olej {dla, sek, most} — a stain of oil on the carriageway: most 1 — on the fixed bridge nearest the player (its span over the water,
//                               ≤ OLEJ.most b off him), else (or none near) on the street he is on, OLEJ.przed b ahead of him; it lies sek s
//                               (sek 0: cleaned now) and is over by itself. One at a time.
// The stain is a material of framework B (mats.js row 'olej') under the weather's own path (pogoda.js pogGrip — the snow's, the flooded
// underpass's): its depth is the share of the car's four wheels on it (wheels.js wheelsAt), the grip then grip.js surfGrip's (the old way carries
// on through a turn, the brake bites a third). Only a car someone drives meets it — as the sand, the wet road and the snow (traffic, police
// and parked cars drive on as before). The host keeps W.olej; the frame carries the stains in each guest's view (NETF 'ol'), and his
// prediction reads the same stains under its own wheels (OLEJ.net — predict.mjs's car has no world): the guest skids as the host.
// Stepped from mg_czar.js czarStep (the host's). Cost when no stain lies: one look at W.olej in pogGrip a driven car a step.
const OLEJ = { on: CITYSW('mgolej', typeof FURKI_MGOLEJ !== 'undefined' ? FURKI_MGOLEJ : true), cps: 23, sek: [60, 120, 90], most: 160, przed: 8,
  dl: 1.8, szer: 0.75, net: null };   // (dl: half its length along the street, b; szer: its half width's share of the carriageway's; net: a guest's stains)
Object.assign(RND, { OLEJ: 173 });   // (rnd.js: its own stream — the uncle's line)
if (OLEJ.on) { matDef('olej', { grip: { slide: 0.62, drag: 0, brake: 0.3, spin: 0.25 } }); POGMAT.push('olej'); }   // (oil on asphalt: μ ≈ 0.1–0.3 against
// 0.8 dry — a third of the brake, most of the old way carries on through a turn; it does not hold a car back. POGMAT: its code in the frame, row 3)
const olejIn = (q, x, y) => ((x - q.x) / q.rx) ** 2 + ((y - q.y) / q.ry) ** 2 < 1;   // (the stain: an ellipse along its street)
function olejKola(W, V) {   // pogoda.js pogGrip: the oil under a car's wheels → { k: 'olej', d: the share of its wheels on it } or null. W: the host's;
  // none — a guest's prediction (the frame's stains, OLEJ.net)
  const L = W ? W.olej && W.olej.list : OLEJ.net; if (!OLEJ.on || !L || !L.length || V.air || V.lay) return null;   // (V.lay: on a flyover's deck — over it)
  const st = V.st, near = L.filter((q) => Math.abs(st.x - q.x) < q.rx + 1 && Math.abs(st.y - q.y) < q.ry + 1); if (!near.length) return null;
  let n = 0, k = 'olej'; for (const [x, y] of wheelsAt(st, V.t)) { const q = near.find((s) => olejIn(s, x, y)); if (q) { n++; k = q.mat || k; } }   // (v285g: a stain's
  return n ? { k, d: n / 4 } : null; }   // own material — mg_tasma.js surface.set: mud, ice, foam)
let OLEJMOSTY = null;   // (the board's fixed bridges' spans over the water, once per core: one board per core)
function olejMosty() { if (OLEJMOSTY) return OLEJMOSTY; const out = [];
  for (const R of typeof CITYRUNS !== 'undefined' && CITYRUNS ? CITYRUNS : []) { if (R.o.bridge !== 'fixed' || R.o.fly || R.o.slip) continue; let t0 = null, t1 = null;
    for (let t = R.a; t <= R.b; t += 0.5) if (wetRaw(R.hz ? t : R.c, R.hz ? R.c : t)) { if (t0 == null) t0 = t; t1 = t; }
    if (t0 != null) out.push({ R, t: (t0 + t1) / 2, name: R.o.name || 'most' }); }
  return (OLEJMOSTY = out); }
// v276d (D2120, OWN — to his veto; Michał 27.12 „Wujek musi mieć większą władzę!”, AGENTOWE scenario 5 „przed nos przeciwnikowi”): the oil for
// everyone. (1) A traffic car on its rails (traffic.js railStep, first) with its wheels on a stain at ≥ OLEJRUCH.v b/c skids: off its rails as after
// a knock (traffic.js knock — the driver brakes, then crawls back to his lane), its tail let go (a spin of OLEJRUCH.w °/step × its speed's share
// × the wheels on it, its side by a hash: no draw). (2) A car nobody drives — knocked off its rails, the police in a chase, one pushed — moving
// over a stain meets the same grip a driven car does (grip.js surfMat, the oil's row: the brake bites 0.3, the old way carries on); sim.js tick
// and the guest's ghosts (predict.mjs stepGhost — the frame's stains, OLEJ.net) alike. (3) A driver who sees it ahead (OLEJRUCH.widzi of them,
// a hash of his car and the stain) slows to OLEJRUCH.wolno within OLEJRUCH.przed b of it and rolls over at a crawl — no skid; the others do not.
// The first skid on each stain is told in the feed. No stain: one look at W.olej a car a step.
const OLEJRUCH = { on: OLEJ.on && CITYSW('olejruch', typeof FURKI_OLEJRUCH !== 'undefined' ? FURKI_OLEJRUCH : true), v: 0.08, w: [2.5, 5], widzi: 0.4, przed: 6,
  wolno: 0.05 };
function olejPoslizg(W, V) {   // traffic.js railStep: V on its rails, on the oil at speed → true: it skids off them (physics drives it now)
  if (!OLEJRUCH.on || !(V.st.v >= OLEJRUCH.v) || !V.ai) return false; const o = olejKola(W, V); if (!o) return false;
  const q = W.olej.list.find((Q) => Math.abs(V.st.x - Q.x) < Q.rx + 1 && Math.abs(V.st.y - Q.y) < Q.ry + 1), u = u01(h32(RND.OLEJ, V.uid | 0, q ? q.id : 0, 3));
  knock(V, W); V.st.w = (u < 0.5 ? -1 : 1) * (OLEJRUCH.w[0] + (OLEJRUCH.w[1] - OLEJRUCH.w[0]) * u01(h32(RND.OLEJ, V.uid | 0, 5))) * Math.min(1, V.st.v / 0.15) * o.d;
  W.olej.slizg = (W.olej.slizg || 0) + 1; if (q) { const L = q.kto || (q.kto = []); if (!L.includes(V.uid) && L.length < 32) L.push(V.uid); }   // (q.kto: who skidded — the tests)
  if (q && !q.ruch) { q.ruch = true; event(W, 'hit', `Pierwsze auto tańczy na oleju wujka — ${q.name || 'jezdnia'}. Kierowca klnie, auto jedzie bokiem.`); }
  return true; }
function olejWidzi(W, V) {   // traffic.js railStep: the speed V's driver keeps for a stain he sees ahead in his way (Infinity: none, or he does not see it)
  if (!OLEJRUCH.on) return Infinity; const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], hl = V.t.L / 2, hw = V.t.W / 2;
  for (const q of W.olej.list) { const rx = q.x - st.x, ry = q.y - st.y, al = rx * f[0] + ry * f[1], r = Math.max(q.rx, q.ry);
    if (q.widzi && q.widzi.includes(V.uid) && Math.hypot(rx, ry) < r + hl + 0.3) return OLEJRUCH.wolno;   // (one who saw it: slow till off it, a turn too)
    if (al < -hl - r || al > OLEJRUCH.przed + hl + r || Math.abs(rx * f[1] - ry * f[0]) > hw + r) continue;
    if (u01(h32(RND.OLEJ, V.uid | 0, q.id, 7)) >= OLEJRUCH.widzi) continue; const L = q.widzi || (q.widzi = []);   // (q.widzi: who saw it — the tests)
    if (!L.includes(V.uid) && L.length < 32) L.push(V.uid); return OLEJRUCH.wolno; }
  return Infinity; }
function olejSlizg(V, c, s0, W) {   // sim.js tick (W: the host's) and predict.mjs stepGhost (W none: the frame's stains): a car nobody drives on the oil
  if (!OLEJRUCH.on || V.air || V.t.boat) return; const o = olejKola(W, V); if (o) surfMat(V, c, s0, GRIP[o.k] || GRIP.olej, o.d); }
const olejR2 = (v) => Math.round(v * 100) / 100;
function olejPlama(R, t, name, most) {   // a stain on run R at t along it (rounded: the guest's copy is the same to the digit)
  const a = OLEJ.dl, b = Math.max(0.6, (R.w / 2) * OLEJ.szer);
  return { x: olejR2(R.hz ? t : R.c), y: olejR2(R.hz ? R.c : t), rx: olejR2(R.hz ? a : b), ry: olejR2(R.hz ? b : a), name, most }; }
function olejMiejsce(W, P, most) {   // where the stain goes → { x, y, rx, ry, name, most } or null
  if (!MAPCAP.city || typeof CITYRUNS === 'undefined' || !CITYRUNS) return null; const p = posOf(W, P);
  if (most) { let best = null, bd = OLEJ.most; for (const B of olejMosty()) { const x = B.R.hz ? B.t : B.R.c, y = B.R.hz ? B.R.c : B.t, d = Math.hypot(x - p.x, y - p.y);
    if (d < bd && !closedAt(W, x, y, 0)) { bd = d; best = B; } }
    if (best) return olejPlama(best.R, best.t, best.name, 1); }
  let R = null, off = 1e9; for (const Q of CITYRUNS) { if (Q.o.fly || Q.o.slip) continue; const u = Q.hz ? p.x : p.y, o = Math.abs((Q.hz ? p.y : p.x) - Q.c);
    if (u < Q.a + 2 || u > Q.b - 2 || o > Q.w / 2 + 4 || o >= off || Q.b - Q.a < 2 * OLEJ.dl + 2) continue; R = Q; off = o; }
  if (!R) return null; const h = (p.heading || 0) * D2R, k = R.hz ? Math.sin(h) : Math.cos(h), sg = k < -0.3 ? -1 : 1;   // (ahead of him along the street)
  const t = Math.max(R.a + OLEJ.dl + 0.5, Math.min(R.b - OLEJ.dl - 0.5, (R.hz ? p.x : p.y) + OLEJ.przed * sg));
  return olejPlama(R, t, R.o.name || '', R.o.bridge ? 1 : 0); }
function olejKoniec(W, L, wujek) { for (const q of L) event(W, 'door', wujek ? `Wujek posypał piaskiem — ${q.name || 'jezdnia'} znowu trzyma.`
  : `Olej wsiąkł — ${q.name || 'jezdnia'} znowu trzyma.`); }
function olejStep(W) {   // mg_czar.js czarStep (the host's): a stain over at its time
  const S = W.olej; if (!OLEJ.on || !S || !S.list.length || !S.list.some((q) => W.cycle >= q.t1)) return;
  olejKoniec(W, S.list.filter((q) => W.cycle >= q.t1), false); S.list = S.list.filter((q) => W.cycle < q.t1); }
const olejOf = (W) => (W.olej && W.olej.list.length ? W.olej.list.map((q) => ({ x: q.x, y: q.y, most: q.most, t1: q.t1 })) : null);
const olejFlags = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
if (typeof MOC === 'object' && typeof OPS === 'object') {   // (the op even off: on the tape, refused)
  Object.assign(MOC.klasy, { olej: 'M' }); Object.assign(MOC.lim, { olej: 90 }); MOC.limK.olej = () => 'olej';   // (AGENTOWE scenario 5: class M)
  const kier = (W, P, q) => (typeof wl2Kier === 'function' ? ', ' + wl2Kier(posOf(W, P), q.x, q.y) : '');
  Object.assign(OPS, { 'moc.olej': { args: { dla: ['player', false], sek: ['int', 0, OLEJ.sek[1]], most: ['int', 0, 1], od: ['player', true], ...olejFlags },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => (a.sek ? `olej ${a.most ? 'na moście' : 'na jezdni'} ${a.sek} s` : 'olej sprzątnięty'),
    check: (W, a) => { if (!OLEJ.on || !MOC.on) return 'wyłączone'; if (!MAPCAP.city || !POG.on) return 'tu nie ma ulic'; const on = !!(W.olej && W.olej.list.length);
      if (!a.sek) return on ? null : 'nie ma plamy'; if (a.sek < OLEJ.sek[0]) return 'za krótko'; if (on) return 'już leży'; const P = mocP(W, a.dla);
      if (!mocLive(P)) return 'gracza nie ma'; if (!olejMiejsce(W, P, a.most)) return 'nie ma gdzie'; return mocPace(W, a, 'olej'); },
    run: (W, a, m) => { if (!a.sek) { if (W.olej) { olejKoniec(W, W.olej.list, true); W.olej.list = []; } mocSay(W, a, 'moc_olej_nie'); return null; }
      const P = mocP(W, a.dla), T = olejMiejsce(W, P, a.most), S = W.olej || (W.olej = { list: [], n: 0 });
      const q = { id: ++S.n, ...T, t1: W.cycle + a.sek * OLEJ.cps, seq: (m && m.seq) | 0 }; S.list.push(q); mocNote(W, a, 'olej');
      mocSay(W, a, 'moc_olej', { gdzie: q.most ? (q.name || 'na moście') : (q.name || 'na jezdni przed tobą') });
      event(W, 'hit', `OLEJ ${q.most ? 'NA MOŚCIE' : 'NA JEZDNI'} od wujka — ${q.name || 'ulica przy tobie'}${kier(W, P, q)}. Ślisko jak na lodowisku!`); return null; } } }); }
// ---- the network: 'ol' (shared) — the stains in his view: [id, x, y, rx, ry in hundredths of a b]; the guest's copy draws them and his prediction reads them
if (OLEJ.on && typeof NETF === 'object') NETF.add({ key: 'ol', name: 'olej', at: 'shared', of: (W, id, c) => (W.olej ? W.olej.list : []).filter((q) => c.near(q.x, q.y))
  .map((q) => [q.id, Math.round(q.x * 100), Math.round(q.y * 100), Math.round(q.rx * 100), Math.round(q.ry * 100), ...(q.mat ? [q.mat] : [])]),   // (v285g: its material, if not oil)
  sig: (out) => (out && out.length ? JSON.stringify(out) : ''), send: (out) => out || [], always: false,
  apply: (W, d) => { W.netOlej = Array.isArray(d) ? d.map(([id, x, y, rx, ry, mat]) => ({ id, x: x / 100, y: y / 100, rx: rx / 100, ry: ry / 100, mat: typeof mat === 'string' ? mat : undefined })) : [];
    OLEJ.net = W.netOlej; } });
// ---- the model's command, the parser's row, the uncle's own initiative
if (OLEJ.on && typeof MOC === 'object' && MOC.on) {
  const od = (R) => (R && R.kind === 'czat' && R.dla != null ? R.dla : undefined), cl = (v, r) => (Number.isInteger(v) ? Math.max(r[0], Math.min(r[1], v)) : r[2]);
  MOCK.olej = (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R), id = L.length ? L[0] : null; if (id == null) return 'zły gracz';
    const stop = o.koniec === true || o.rodzaj === 'koniec', most = o.most === true || o.most === 1 || /most/i.test(String(o.gdzie || o.miejsce || ''));
    return [{ op: 'moc.olej', a: { dla: id, sek: stop ? 0 : cl(o.sek, OLEJ.sek), most: most ? 1 : 0, od: od(R), ...mocArgs(o, R, txt) } }]; };
  Object.assign(MOCKOM, { plama: 'olej', plama_oleju: 'olej', slizgawka: 'olej', rozlej_olej: 'olej' });
  if (typeof MGM === 'object') { for (const k of ['olej', 'plama', 'plama_oleju', 'slizgawka', 'rozlej_olej']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' I JESZCZE: "olej" {"gracz", "most"?: true, "sek"?: 60–120, "koniec"?: true} — plama oleju na jezdni przed graczem albo na moście'
      + ' najbliżej niego: auta tracą przyczepność i się ślizgają (np. „wylej olej na moście” → {"komenda": "olej", "most": true}, „zrób ślizgawkę”, „rozlej olej”;'
      + ' „posprzątaj olej” → "koniec": true).'); }
  MOC.parse.push(({ W, w, has, kto, Q }) => {   // → the oil, or null (the base parser goes on)
    if (!has(/ (olej|oleju|olejem|oleje|slizgawk\w*) /)) return null; const tgt = (kto != null ? kto : mocWho(W, w, Q)) || 'ja';
    const end = has(/ (posprzataj\w*|sprzatnij\w*|wytrzyj\w*|zmyj\w*|usun\w*|zabierz\w*|koniec|dosc|precz) /);
    return { komenda: 'olej', gracz: tgt, ...(has(/ (most|moscie|mostu|mosty|moscik\w*) /) ? { most: true } : {}), ...(end ? { koniec: true } : {}) }; });
  MOC.goly.push('(?:wylej|rozlej) olej(?: na (?:most|moscie|ulice|ulicy|droge|drodze|jezdnie|jezdni))?', 'zrob (?:slizgawke|plame oleju)');   // (its bare shapes)
  if (typeof RECESAM === 'object') RECESAM.push((W, P) => (receZimny(W) ? null : ['moc.olej', { dla: P.id, sek: 90, most: 1 }])); }   // (after the warm-up)
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the notices ({nick}: the one it is about) — our words, never the model's
  moc_olej: ['Wujek wymienił olej w polonezie i wylał go na jezdnię: {gdzie}!', '{nick}, ślizgawka! Kto hamuje na oleju, ten tańczy z latarnią.',
    'Plama oleju, {gdzie}. Szwagier mówi, że to ekologiczny — z frytkownicy.', 'Wujek rozlał pięć litrów. Teraz jedzie się bokiem, jak w rajdzie.',
    'Uwaga, {nick}: {gdzie} śliska jak mydło w łaźni. Gaz delikatnie albo wcale.', 'Olej! Kierownica na nic, hamulec na nic — zostaje modlitwa.',
    'Wujek zrobił lodowisko bez lodu. Wjedź szybko, wyjedziesz tyłem.', '{nick}, przed tobą olej. Albo skręcisz, albo zostaniesz rzeźbą w witrynie.',
    'Ślisko, {gdzie}! Kto przejedzie prosto, temu wujek stawia piwo. Nikt nie przejedzie.'],
  moc_olej_nie: ['Wujek posypał piaskiem. Ślizgawka zamknięta.', 'Olej sprzątnięty. Szwagier zebrał go do słoika, na zimę.'] });
