// @furki rank=1365 core
// @furki export=OPONYX,oponyAi,stepOponaPed,oponyNetList
// furki — Z477 (zopony, D1242–D1244, OWN): what opony.js needs from the modules after it — the traffic's driver with a flat (drivers.js yieldTo,
// driverOut, retake; skutki.js PEDMODE: his mode 'opona'), the network (NETF: each vehicle's tyres 'op', the spike strips 'kc') and the
// game master's hand „przebij mu opony” (mg_moc.js OPS, its parser and the model's catalog; mg_czar.js PERSONY: the uncle's notice).
// A traffic car with a bad tyre (oponyAi, from opony.js stepOpony): it slows and pulls over to the kerb (yieldTo — the traffic's own kerb arc),
// stands, its driver gets out at the bad wheel, kicks it and swears (V.opony.ai: 'zjazd' → 'kopie' → 'kuleje'; his line — OPONYX.klnie by the
// car's hash — over him, the view), gets back in and limps on at OPONY.limp b/c. A police car's crew only swears on the radio (the bubble over
// the car, OPONY.say steps), the chase goes on with the bad tyre's motion. Draws: none (the line by h32 of the car and its tyre).
const OPONYX = { klnie: ['Kurwa, kapeć!', 'No ja pierdolę, guma!', 'Kto tu, kurwa, rozsypał gwoździe?!', 'Felga… nowa felga… ja pierdolę.',
  'Co za kraj, co za drogi!', 'Mam zapas? Nie mam zapasu.', 'Ja wam dam przebijać opony, gnoje!', 'Teściowa mówiła: weź zapas.'],
  radio: ['Centrala, złapaliśmy gumę!', 'Kapeć na radiowozie, kurwa!', 'Strzelają nam w opony!'], net: new WeakSet() };
function oponyAi(W, V) {   // opony.js stepOpony: a traffic car with a bad tyre
  const o = V.opony; if (!o || V.state === 'wreck' || W.players.some((Q) => Q.car === V && !Q.foot)) return;
  if (V.cop) { if (o.said == null) o.said = W.cycle; return; }   // (a police car: the radio's line, the chase goes on)
  if (!V.ai || o.ai === 'kuleje') { if (V.ai && o.ai === 'kuleje') V.ai.cruise = Math.min(V.ai.cruise || OPONY.limp, OPONY.limp); return; }
  if (!o.ai) { o.ai = 'zjazd'; o.t = W.cycle; OPONYS.ai++; }
  if (o.ai === 'zjazd') { if (typeof yieldTo === 'function') yieldTo(W, V, OPONY.aiWait * 3);
    const ready = W.cycle - o.t > 8 && ((Math.abs(V.st.v) < 0.006 && W.cycle - o.t > OPONY.aiWait / 2) || W.cycle - o.t > OPONY.aiWait * 3);
    if (ready && !(typeof BRON === 'object' && BRON.on && PEDMODE.opona)) { o.ai = 'kuleje'; V.ai.cruise = OPONY.limp; return; }   // (no PEDMODE: he limps on)
    if (ready && typeof driverOut === 'function') {
      const p = driverOut(W, V, 'opona'); o.ai = 'kopie'; o.t = W.cycle; p.timer = OPONY.kick; const i = [0, 1, 2, 3].find((j) => o.k[j] > 0) ?? 0;
      p.opona = { i, line: h32(RND.OPONY, V.uid | 0, i, 11) % OPONYX.klnie.length }; OPONYS.kick++; } } }
function stepOponaPed(W, p) {   // PEDMODE opona: at the bad wheel, kicking it and swearing; then back in, limping on
  const V = p.car; if (!V || V.state === 'wreck' || !W.veh.includes(V)) { request(W, p, 'flee'); p.timer = 60; if (!V) p.car = { st: { x: p.x, y: p.y } }; return true; }
  const i = p.opona ? p.opona.i : 0, [tx, ty] = oponyAt(V, i), a = V.st.heading * D2R, s = i % 2 ? 1 : -1, gx = tx + Math.cos(a) * s * 0.2, gy = ty - Math.sin(a) * s * 0.2;
  const d = runTo(p, gx, gy, 0.03); if (d < 0.05) p.h = Math.atan2(tx - p.x, ty - p.y) / D2R;   // (facing the wheel)
  p.kickT = d < 0.05 ? (p.kickT || 0) + 1 : 0;   // (the view: a kick every 12 steps)
  if (--p.timer <= 0) { const me = W.players.find((Q) => Q.car === V && !Q.foot); if (me) { request(W, p, 'rage'); p.rageAt = me.id; p.timer = HORN.giveUp; return true; }
    retake(W, p, V); if (V.opony) V.opony.ai = 'kuleje'; if (V.ai) V.ai.cruise = OPONY.limp; }
  return true; }
if (typeof PEDMODE === 'object' && OPONY.on) PEDMODE.opona = stepOponaPed;
// ---- the network: 'op' — [net id, the tyres' code (opony.js oponyCode), flags: 1 a driver kicking it, 2 the radio's line] for each vehicle in his
// view that ever had a bad tyre (a fixed one told once: 0); 'kc' — the spike strips [x, y, hz] in his view
const oponySig = (W, V) => { const o = V.opony, c = oponyCode(V), f = o && o.ai === 'kopie' ? 1 : 0, r = o && o.said != null && W.cycle - o.said < OPONY.say ? 2 : 0; return [c, f | r]; };
function oponyNetList(W) { const out = []; for (const V of W.veh || []) { if (!V.st) continue; if (V.opony) OPONYX.net.add(V); else if (!OPONYX.net.has(V)) continue;
  const [c, f] = oponySig(W, V); out.push([V, c, f]); } return out; }
if (OPONY.on && typeof NETF === 'object') {
  NETF.add({ key: 'op', name: 'opony', rows: (W, id, c) => { const out = [];   // v283perfA: the list once a step (NETF.memo)
    for (const [V, k, f] of NETF.memo(W, 'op', (W.veh || []).length, () => oponyNetList(W))) { if (!c.near(V.st.x, V.st.y)) continue;
    const n = c.nid(V); if (n == null) continue; out.push([n, `${k}|${f}`, [n, k, f]]); } return out; },
  quiet: (k, sig) => sig === '0|0',
  apply: (W, d) => { const by = W.byNid || new Map(); for (const r of Array.isArray(d) ? d : []) { const V = by.get(r[0]); if (!V || !V.st || !V.t) continue; const c = r[1] | 0;
    if (!c) { V.opony = null; continue; } const o = oponyOf(V); for (let i = 0; i < 4; i++) o.k[i] = (c >> (2 * i)) & 3; o.netF = r[2] | 0; } } });
  NETF.add({ key: 'kc', name: 'kolczatki', at: 'shared', of: (W, id, c) => (W.kolczatki || []).filter((q) => c.near(q.x, q.y)).map((q) => [Math.round(q.x * 100) / 100,
    Math.round(q.y * 100) / 100, q.hz ? 1 : 0]), sig: (out) => (out && out.length ? JSON.stringify(out) : ''), send: (out) => out || [], always: false,
  apply: (W, d) => { W.netKolczatki = Array.isArray(d) && d.length ? d.map(([x, y, hz]) => ({ x, y, hz: !!hz })) : null; } }); }
// ---- the game master's hand: moc.opony {dla} — two tyres of his car flat (a front and a rear on one side: it pulls); checked by the host
if (OPONY.on && typeof MOC === 'object' && MOC.on && typeof OPS === 'object') {
  Object.assign(MOC.klasy, { opony: 'S' }); MOC.inny.push('opony');
  Object.assign(OPS, { 'moc.opony': { args: { dla: ['player', false], od: ['player', true], ...mocFlags }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `${typeof mgNick === 'function' ? mgNick(W, a.dla) : a.dla}: przebite opony`,
    check: (W, a) => { const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma'; if (!P.car || P.foot) return 'nie jedzie autem';
      if (!oponyHas(P.car) || P.car.state === 'wreck') return 'to auto nie ma opon'; if (P.car.opony && P.car.opony.k.filter((k) => k > 0).length >= 2) return 'już ma kapcie';
      return mocPace(W, a, 'opony'); },
    run: (W, a) => { const P = mocP(W, a.dla), V = P.car, s = h32(RND.OPONY, W.cycle | 0, a.i | 0, 5) & 1;
      for (const i of V.t.moto ? [0, 2] : [s, 2 + s]) oponyFlat(W, V, i, 'wujek przebił ci oponę'); mocNote(W, a, 'opony'); mocSay(W, a, 'moc_opony'); return null; } } });
  MOCK.opony = (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    return L.map((id, k) => ({ op: 'moc.opony', a: { dla: id, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } })); };
  Object.assign(MOCKOM, { opona: 'opony', kapec: 'opony', guma: 'opony', przebij: 'opony' });
  MOC.parse.push(({ W, w, has, kto, Q }) => (has(/ (przebi|przestrzel|dziurawi|podziurawi)\w* /) && has(/ (opon|gum[aey]?|kapc|kapec)\w* /)
    ? { komenda: 'opony', gracz: (kto != null ? kto : mocWho(W, w, Q)) || 'ja' } : null));
  MOC.goly.push('(?:przebij|przestrzel) (?:mu |jej |im )?(?:opony|opone|gumy|gume)', '(?:przebij|przestrzel) (?:opony|opone|gumy) @');
  if (typeof MGM === 'object') { for (const k of ['opony', 'opona', 'kapec']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' "opony" {"gracz"} — przebija dwie opony w aucie gracza: auto ściąga, buja tyłem, na feldze sypie iskrami'
      + ' (np. „wujku, przebij mu opony” → {"komenda": "opony", "gracz": nick tamtego}).'); }
  if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
    moc_opony: ['Psss… Wujek wbił {nick} śrubokręt w opony. Jedź teraz, mistrzu.', 'Kapeć dla {nick}! Wujek ma gwoździe w kieszeni od komunii.',
      '{nick} jedzie na kapciach. Prosto się już nie da.'] }); }
