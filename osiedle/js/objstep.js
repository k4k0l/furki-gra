// @furki rank=894 core
// @furki export=OBJ,objCar,objRoute,objColumn,objColumnAt,playerForm,formEnd,objWalk,objDoor,stepObjPed,stepObjs,objPercept,kwStep,kerbOK,paveHere
// @furki phase=stepObjs | F7 piesi | oba | Z319, Z318 (D373, D374): bez W.objs nic; kolumny (czas, sprzątanie poza kadrem), wózek po śmierci jedzie dalej (addProp), formy graczy (wysadzenie z auta, koniec po czasie i śmierci)
// furki — Z319, Z318 (PLAN-RAMY §3 „C. Encje, krok 2”; docs/AGENTOWE-FURKI.md §9–§10; D373, D374, OWN): what a definition (objdef.js) does in
// the world. Its five parts, each read in one place: wyglad — view_objdef.js; ruch — kwStep (`kola_wolne`, a very slow car: speeds up by
// `przysp` a step, brakes twice that, turns by `skret`° a step at full speed and a quarter of it standing) with the kerb rule (`obnizenia`:
// off the pavement and back on only where the pavement net crosses a street — a junction's lowered kerb; the estate has no net: no rule);
// zachowanie — its brain (obrain.js) through objPercept (the column, the next point of its way, the one ahead; what it hears from the stimulus
// bus — stim.js read ONLY as the ears, D371); cechy — the brain's panika; cialo — po_smierci: a killed rider falls, the chair rolls on (a prop
// with the speed of the car that hit it). Two clients of the same parts: a column of people in wheelchairs (`obj.spawn`, mode 'obj' in
// W.peds) and the player's punishment (`player.form` wozek, P.form: his keys drive the chair — sim.js walkStep — the door key does nothing,
// from a car: it brakes, then he is put out at a walk; it ends after its time or with his death, then 3 min of protection). Both come only from the tape (a GM,
// the host, a test, a scene): nothing here runs in a world without W.objs, so the golden traces stay.
const OBJ = { max: 40, low: 0.9, gone: 2, prot: 3 * 60 * 23, pid0: 2e6, who: ['host', 'local', 'auto', 'agent'], COLS: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  say: { start: 'Kara MG: jedziesz na wózku ({s} s) — tylko chodnikiem i przez obniżenia, do auta nie wsiądziesz.', end: 'Koniec kary — wstajesz z wózka.',
    door: 'Na wózku nie wsiądziesz do auta.', train: 'Na wózku nie wsiądziesz do pociągu.' } };   // (train: v247, D459 — at a train's door, not a car's)
Object.assign(RND, { OBJ: 35 });   // (rnd.js: the column's people's colours — h32(RND.OBJ, seed, column, k); never the world's streams)
MODECLASS.obj = 1;   // (modes.js: an activity — a blast's fright does not take it, SCARED has no 'obj')
Object.assign(PROP, { wozek: { r: 0.15, m: 0.35, fr: 0.97, e: 0.3, col: '#3a3f46' } });   // the chair left rolling (props.js; its mass from the definition)
const OBJREK = { wozek: 'wozek' };   // M5 (zreag, D605): a definition's rekwizyt → the prop it leaves rolling when its rider dies (reakcja.js adds the trolley)
function kwStep(st, vWant, turn, M) {   // st { x, y, h, v } → the next; turn −1…1 (the share of skret)
  const v = st.v + clamp(vWant - st.v, -2 * M.przysp, M.przysp), k = Math.max(0.25, Math.min(1, Math.abs(v) / M.vmax)), h = st.h + clamp(turn, -1, 1) * M.skret * k;
  return { x: st.x + Math.sin(h * D2R) * v, y: st.y + Math.cos(h * D2R) * v, h, v }; }
const objLow = { G: null, L: null };
function lowered(x, y) {   // a lowered kerb here: within OBJ.low of a pavement-net corner with a crossing (pavenet.js)
  if (!MAPCAP.city || typeof paveNet !== 'function') return true; const G = paveNet();
  if (objLow.G !== G) { objLow.G = G; objLow.L = G.nodes.filter((N) => N.e.some((ei) => G.edges[ei].cross)); }
  return objLow.L.some((N) => Math.abs(N.x - x) < OBJ.low && Math.abs(N.y - y) < OBJ.low); }
const objLots = { M: null, n: -1, cell: 8 };
function paveHere(x, y) {   // cement.js onPavement — the same answer (the first lot in LOTS's order, the same boxes) from cells: the lots by 8 b cells, the boxes by grid.js
  if (objLots.n !== LOTS.length) { objLots.M = new Map(); objLots.n = LOTS.length; const c = objLots.cell;
    for (const l of LOTS) for (let i = Math.floor(l.x0 / c); i <= Math.floor(l.x1 / c); i++) for (let j = Math.floor(l.y0 / c); j <= Math.floor(l.y1 / c); j++) {
      const k = i * 4096 + j; if (!objLots.M.has(k)) objLots.M.set(k, []); objLots.M.get(k).push(l); } }
  const B = objLots.M.get(Math.floor(x / objLots.cell) * 4096 + Math.floor(y / objLots.cell)), l = B && B.find((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1);
  if (!l || fixedNear(x, y, x, y).some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return false;
  { const D = l.dgCut && diagSeg(x, y); if (D) return Math.abs(dgSQ(x, y, D)[1]) > D.hw; }
  return Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + 0.15; }
const kerbOK = (x0, y0, x1, y1, M) => M.kraweznik === 'tak' || !MAPCAP.city || paveHere(x0, y0) === paveHere(x1, y1) || lowered(x1, y1) || lowered(x0, y0);
function objLegs(pts) {   // which legs of a pavePath way are crossings (pavenet.js: the edge between its two nodes) — the estate, no net: none
  if (!MAPCAP.city || typeof paveNet !== 'function') return pts.slice(1).map(() => false); const G = paveNet();
  if (!G.at) { G.at = new Map(); G.nodes.forEach((N, k) => { const q = N.x + ',' + N.y; if (!G.at.has(q)) G.at.set(q, []); G.at.get(q).push(k); }); }
  return pts.slice(1).map((b, i) => { const A = G.at.get(pts[i][0] + ',' + pts[i][1]) || [], B = new Set(G.at.get(b[0] + ',' + b[1]) || []);
    return A.some((a) => G.nodes[a].e.some((ei) => { const E = G.edges[ei]; return E.cross && B.has(E.a === a ? E.b : E.a); })); }); }
function objRoute(pts, need) {   // the column's way (D375, the review of zc2): it starts and ends on the pavement — a crossing first or last is cut off, and the
  // last stretch of pavement holds the whole column (need) or the way ends before the crossing that leads to it: nobody waits in the street → [pts, first stretch] | null
  if (!pts || pts.length < 2) return null; pts = pts.slice(); const cr = objLegs(pts); while (cr.length && cr[0]) { cr.shift(); pts.shift(); }
  const len = (i) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (;;) { while (cr.length && cr[cr.length - 1]) { cr.pop(); pts.pop(); } let L = 0, i = cr.length - 1; while (i >= 0 && !cr[i]) L += len(i--);
    if (i < 0 || L >= need) break; cr.length = i + 1; pts.length = i + 2; }   // (not enough room after the last crossing: end before it)
  if (pts.length < 2) return null; let F = 0; for (let i = 0; i < cr.length && !cr[i]; i++) F += len(i); return [pts, F]; }
function objPercept(W, p, D) {   // what the person in the column has: himself, his way's next point, the one ahead of him, what he hears
  const C = W.objs && W.objs.cols.find((q) => q.id === p.oc), pts = C ? C.pts : [], w = pts[p.wp]; let lead = null;
  if (p.ok > 0) for (const q of W.peds) if (q.oc === p.oc && q.mode === 'obj' && q.ok < p.ok && (!lead || q.ok > lead.ok)) lead = q;
  const heard = typeof hear === 'function' ? hear(W, p.x, p.y).map((q) => q.k) : [];   // D371: the stimulus bus as the ears — read, never written
  return { x: p.x, y: p.y, v: p.fv || 0, vmax: D.ruch.vmax, gap: D.zachowanie.odstep, wp: w ? { x: w[0], y: w[1] } : null, last: p.wp >= pts.length - 1,
    lead: lead && { x: lead.x, y: lead.y, v: lead.fv || 0 }, heard, panika: D.cechy.panika }; }
function objMove(o, n, M, push, way) {   // the motion's step carried out: the walls (push), then the kerb → moved? (way: a column on its way — the kerb is
  // the way's: objRoute leaves the pavement only along the net's crossings, so cement.js's lots are not asked; they and the net disagree by a lot's edge)
  const [x, y] = push(n.x, n.y); if (!way && !kerbOK(o.x, o.y, x, y, M)) { o.fv = 0; return false; } o.x = x; o.y = y; o.fv = n.v; return true; }
const objSlide = (W, p, side, Wn = { veh: W.veh.filter((V) => Math.abs(V.st.x - p.x) < 3 && Math.abs(V.st.y - p.y) < 3) }) => (x, y) => {   // (Wn: the cars within 3 b — the cost)   // a person of a column against a post, a tree or a car standing on his crossing: slides along it towards his way
  // (as pedStep, sim.js — a side for as far as a walker's 30 steps, `side` steps of the chair; the review of zc2: a car stopped on the zebra held a column for good)
  const [qx, qy] = pushOutCircle(x, y, 0.09, Wn), ox = qx - x, oy = qy - y, o = Math.hypot(ox, oy); if (o < 1e-6) { p.slide = 0; p.slideT = 0; return [qx, qy]; }
  const ux = x - p.x, uy = y - p.y, u = Math.hypot(ux, uy); let tx = -oy / o, ty = ox / o; if (!p.slide) p.slide = tx * ux + ty * uy >= 0 ? 1 : -1;
  if (++p.slideT > side) { p.slide = -p.slide; p.slideT = 0; } const [rx, ry] = pushOutCircle(p.x + tx * p.slide * u, p.y + ty * p.slide * u, 0.09, Wn);
  const d = Math.hypot(rx - p.x, ry - p.y); return d > u ? [p.x + (rx - p.x) * u / d, p.y + (ry - p.y) * u / d] : [rx, ry]; };   // (never faster than his own step)
function stepObjPed(W, p) {   // sim.js stepSpecial, mode 'obj': percept → brain → verb → its motion
  const D = odefOf(W, p); if (!D) { p.def = null; reroute(p); return true; }
  const v = OBRAIN[D.zachowanie.mozg].think(objPercept(W, p, D), p.mem || (p.mem = {})), M = D.ruch; if (v.next) p.wp++; p.fist = v.k === 'piesc';
  let want = 0, turn = 0; if (v.k === 'jedz') { const e = wrap(Math.atan2(v.x - p.x, v.y - p.y) / D2R - p.h), k = Math.max(0.25, Math.min(1, Math.abs(p.fv || 0) / M.vmax));
    turn = e / (M.skret * k); want = v.v * Math.max(0.2, Math.cos(e * D2R)); }   // (a sharp turn: slow, as a car)
  const n = kwStep({ x: p.x, y: p.y, h: p.h, v: p.fv || 0 }, want, turn, M); p.h = n.h;
  objMove(p, n, M, objSlide(W, p, Math.ceil(30 * WALK / M.vmax)), true); p.walking = Math.abs(p.fv) > 1e-4; return true; }
function objColumn(W, D, pts, n, ttl, by) {   // n people of definition D along the points (a pavement path), the first furthest on → the column's id | why not
  const R = objRoute(pts, (n - 1) * D.zachowanie.odstep + 0.4); if (!R) return 'brak drogi'; pts = R[0];
  if (W.peds.filter((p) => p.def && p.mode === 'obj').length + n > OBJ.max) return 'za dużo obiektów';
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const span = Math.min((n - 1) * D.zachowanie.odstep * 1.2, L[L.length - 1] * 0.5, R[1]), dig = odefUse(W, D); if (!dig) return 'za dużo definicji';   // (born on the first pavement)
  const S = W.objs || (W.objs = { n: 0, cols: [] }), id = ++S.n, seed = (W.seed ?? 7) | 0;
  for (let k = 0; k < n; k++) { const s = n > 1 ? span * (1 - k / (n - 1)) : 0; let i = 1; while (i < pts.length - 1 && L[i] < s) i++;
    const a = pts[i - 1], b = pts[i], f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
    W.peds.push({ x, y, h: Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R, spd: 0, col: OBJ.COLS[h32(RND.OBJ, seed, id, k) % OBJ.COLS.length], mode: 'obj', lot: LOTS[0], dir: 1, ci: 0,
      tx: x, ty: y, timer: 0, cool: 1e9, pid: OBJ.pid0 + id * 64 + k, def: dig, oc: id, ok: k, wp: i, fv: 0, mem: {} }); }   // (cool: never the S4 jump — panika 0)
  S.cols.push({ id, dig, pts, end: W.cycle + ttl, by: by || null }); return id; }
function objColumnAt(W, D, x0, y0, x1, y1, n, ttl, by) {   // the way on foot from one point to the other (the town's pavement net; the estate: straight)
  const pts = MAPCAP.city && typeof pavePath === 'function' ? pavePath(x0, y0, x1, y1) : [[x0, y0], [x1, y1]]; return objColumn(W, D, pts, n, ttl, by); }
function playerForm(W, P, f, ttl, why) {   // Z318: the punishment — one at a time; the tape checked it (formCheck)
  const D = odefByName(f), dig = D ? odefUse(W, D) : null; if (D && !dig) return 'za dużo definicji'; const S = W.objs || (W.objs = { n: 0, cols: [] });
  P.form = { def: dig, f, end: W.cycle + ttl, why: why || 'mg' }; P.entering = null; if (P.foot) P.foot.fv = 0; S.forms = (S.forms || 0) + 1;
  const t = (why === 'prosba' && typeof FORMY === 'object' && FORMY[f] && FORMY[f].dar) || formSay(f, 'start');   // (dar: asked for himself — mg_moc.js, D918)
  event(W, 'door', t.replace('{s}', Math.round(ttl / TAPE.cps)), P.id); return null; }
const formSay = (f, k) => (typeof FORMY === 'object' && FORMY[f] && FORMY[f][k]) || OBJ.say[k];   // D440
function formEnd(W, P, why) { const f = P.form.f; P.form = null; P.formProt = W.cycle + OBJ.prot; if (P.foot) P.foot.fv = 0; if (why !== 'smierc') event(W, 'door', formSay(f, 'end'), P.id); }
function formCheck(W, a) { const P = W.players.find((Q) => Q.id === a.dla); if (!P || P.dead) return 'gracza nie ma';
  if (P.form) return 'ma już karę'; if (P.formProt > W.cycle) return 'ochrona po karze'; return null; }
const objCar = (P, c) => (P.form.def && P.car && !P.foot ? { ...c, throttle: 0, back: 0, brake: 1 }
  : P.form.f === 'zombie' ? { ...c, fire: 0 } : c);   // sim.js playerIn: punished in a car — it brakes, he steers
const objDoor = (W, P) => (P.form.def && P.foot && !P.foot.ride ? formSay(P.form.f, objAtTrain(P.foot) ? 'train' : 'door') : null);   // sim.js door: in the chair
// the door key gets him nowhere (nor into a train, D452 — as into a car); riding one, given the form on the way, it still gets him off at a station (rail.js, railride.js)
const objAtTrain = (f) => (typeof railStOf === 'function' && railStOf(f) >= 0) || (typeof railwStOf === 'function' && !!railwStOf(f));   // v247 (D459): on a
// platform of the loop or of the village train the door key is the train's — its own line („…do pociągu”), not the car's
function objWalk(W, P, c) {   // sim.js walkStep: the player in a form with a motion — his keys drive it (throttle on, back half, steer turns) → handled?
  const D = odefOf(W, P.form), f = P.foot; if (!D || !f || f.roof || f.stair || f.swim || f.sewer || f.climb || f.fall || f.ride || f.hop) return false;   // (up there, in the water: as on foot)
  const M = D.ruch, n = kwStep({ x: f.x, y: f.y, h: f.heading, v: f.fv || 0 }, c.throttle ? M.vmax : c.back ? -M.vmax / 2 : 0, c.steer || 0, M);
  f.turnT = 0; f.sprinting = false; f.jumpPrev = !!c.jump; f.heading = n.h; objMove(f, n, M, (x, y) => pushOutCircle(x, y, 0.1, W, f.lay)); f.walking = Math.abs(f.fv) > 1e-4;
  return true; }
function objFall(W, p, D) {   // the rider dead (or gone): the definition's body — the chair rolls on with the push of the car nearest him
  const at = p.def; p.def = null; p.objOff = at; if (!D || D.cialo.po_smierci !== 'rekwizyt' || !W.props || p.mode !== 'dead') return;
  let vx = Math.sin(p.h * D2R) * (p.fv || 0), vy = Math.cos(p.h * D2R) * (p.fv || 0), best = 1.4;
  for (const V of W.veh) { const d = Math.hypot(V.st.x - p.x, V.st.y - p.y); if (d < best && Math.abs(V.st.v) > 0.01) { best = d; [vx, vy] = velOf(V.st); vx *= 0.8; vy *= 0.8; } }
  const q = addProp(W, OBJREK[D.wyglad.rekwizyt] || 'wozek', p.x, p.y, p.h); q.m = D.cialo.masa; q.vx = vx; q.vy = vy; if (p.ven) q.ven = p.ven; }   // (zd: a place's chair is tidied with it)
function stepObjs(W) {   // sim.js tick, after the people (no W.objs: not called)
  const S = W.objs;
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (!p.def) continue; const D = odefOf(W, p);
    if (p.mode === 'walk' || p.mode === 'cross' || p.mode === 'idle') { request(W, p, 'obj'); p.fv = 0; continue; }   // up again after a knock (reroute): back in the chair
    if (p.mode === 'dead') objFall(W, p, D); }   // (the review of zc2: only death takes the definition — in the water, knocked down, he keeps it and is back in the chair after)
  for (let j$0 = 0, A$0 = S.cols; j$0 < A$0.length; j$0++) { const C = A$0[j$0]; if (W.cycle >= C.end) for (let j$1 = 0, A$1 = W.peds; j$1 < A$1.length; j$1++) { const p = A$1[j$1];
    if (p.oc === C.id && p.mode === 'obj' && NEAR.out(W, p.x, p.y, OBJ.gone)) request(W, p, 'gone'); } }   // its time over: out of view they go
  if (S.cols.length) { W.peds = W.peds.filter((p) => p.mode !== 'gone'); S.cols = S.cols.filter((C) => W.cycle < C.end || W.peds.some((p) => p.oc === C.id && p.mode === 'obj')); }
  if (S.forms) for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0]; if (!P.form) continue;
    if (P.dead > 0 || P.busted > 0) { formEnd(W, P, 'smierc'); continue; } if (W.cycle >= P.form.end) { formEnd(W, P, 'czas'); continue; }
    if (P.form.def && !P.foot && P.car && !P.entering && Math.abs(P.car.st.v) <= BAIL.walk) door(W, P);
    else if (typeof formyStep === 'function') formyStep(W, P); }   // (from a car: braked first — sim.js playerIn objCar — then put
  // out at a walk, as the door key does; never the K39 roll at speed, which kills above BAIL.kill: the review of zc2)
}
Object.assign(OPS, {   // the GM's hands (tape.js): arguments only enums, whole numbers and player ids
  'obj.spawn': { args: { def: ['enum', () => Object.keys(OBJDEF.CAT)], n: ['int', 1, 20], x: ['int', 0, () => WW - 1], y: ['int', 0, () => WH - 1],
    tx: ['int', 0, () => WW - 1], ty: ['int', 0, () => WH - 1], ttl: ['int', 10, 600] }, role: OBJ.who, cost: 2, cool: 30 * 23,
    show: (W, a) => `kolumna: ${a.n} × ${OBJDEF.CAT[a.def].nazwa}`,
    check: (W, a) => (W.peds.filter((p) => p.def && p.mode === 'obj').length + a.n > OBJ.max ? 'za dużo obiektów' : null),
    run: (W, a, m) => { const r = objColumnAt(W, OBJDEF.CAT[a.def], a.x + 0.5, a.y + 0.5, a.tx + 0.5, a.ty + 0.5, a.n, a.ttl * TAPE.cps, m.seq); return typeof r === 'string' ? r : null; } },
  'player.form': { args: { dla: ['player', false], forma: ['enum', () => FORMY.ids], ttl: ['int', 20, 120], powod: ['enum', ['bluzg', 'ankieta', 'mg', 'karta']] }, role: OBJ.who, cost: 1,
    cool: 0, show: (W, a) => `kara: ${typeof mgNick === 'function' ? mgNick(W, a.dla) : a.dla} — ${FORMY[a.forma].nazwa} (${a.ttl} s)`, check: formCheck,
    run: (W, a) => playerForm(W, W.players.find((Q) => Q.id === a.dla), a.forma, a.ttl * TAPE.cps, a.powod) } });
NETF.add({ key: 'ob', on: (W) => !!W.objs,   // D374: which person in his view is of which definition (by digest), and his fist — a row when it changes
  rows: (W, id, c) => (c.pedN || W.peds).filter((p) => p.def && p.mode === 'obj' && c.near(p.x, p.y))   // (zwyd: c.pedN — town.mjs)
    .map((p) => { const nid = c.nid(p), f = p.fist ? 1 : 0; return [nid, p.def + f, [nid, p.def, f]]; }),
  apply: (W, d) => { for (const r of d) { const p = Array.isArray(r) && W.byNid && W.byNid.get(r[0]); if (p) { p.def = typeof r[1] === 'string' ? r[1] : null; p.fist = !!r[2]; } } } });
NETF.add({ key: 'pf', at: 'shared', on: (W) => !!(W.objs && W.objs.forms), always: true,   // D374: the players' forms (whose, which definition, steps left) — on a change and once a second
  of: (W) => W.players.filter((P) => P.form).map((P) => [P.id, P.form.def || '', Math.max(0, P.form.end - W.cycle), P.form.f, ...(P.form.why === 'prosba' ? [1] : [])]),
  sig: (out) => JSON.stringify(out.map((r) => [r[0], r[1], r[3]])),
  apply: (W, d) => { if (!Array.isArray(d)) return; const m = new Map(d.filter(Array.isArray).map((r) => [r[0], r]));
    for (const Q of W.players) { const r = m.get(Q.id); Q.form = r && typeof r[1] === 'string'
      ? { def: r[1] || null, f: FORMY.ids.includes(r[3]) ? r[3] : 'wozek', left: r[2] | 0, ...(r[4] === 1 ? { why: 'prosba' } : {}) } : null; } } });   // D444 (r[4]:
// a form he asked the uncle for — the HUD says „na życzenie”, not „kara”, zmgmoc D918)
