// @furki rank=2044 view
// furki — M6 „Tryby i mecz” (ztryb, D621, D625, OWN): the modes on the screen — drawing and the ways to start one, never the step. Where a mode starts
// (D621: findable in normal play): the start screen's TRYBY (view_title.js: a line, under it each mode of this board, BOTY W TRYBIE, WRÓĆ — on another
// page it opens the bay with ?tryb=…; in the network game the host's menu has a line for each mode's boss variant — „OBŁAWA … — SZEF OBŁAWY”), the
// console's /tryb (lista, <nazwa> [szef] [boty], stop, jeszcze), a marker on the board — a ring with the mode's
// badge at its place (the big map M shows them too): stand in it on foot, or stop your car in it, for 2 s and it starts; the address ?tryb=<id>[&boty=N].
// All of them go through the tape as the host (tryb.start); a guest's page says the host starts modes. In a mode: the HUD's box at the top (its
// name and clock, the verbs' lines — tryb.js trybHud, the same from the guest's copy), the table beside it, at the end the big table („Y — jeszcze
// raz”); on the ground the block's outline, the pączki, the kebabs, the manholes, the bridge's stretch and its crown, your parcel's address; over the
// people the hunters' names (a chair under the old man), the bomb over its holder with its seconds.
const TRYBVW = { seq: null, why: '', whyT: -1e9, on: null, onC: 0, need: 2 * 23, boty: null, url: false, r: 1.4, msg: 4000, uzbr: {}, fan: 1.5, pelne: true };   // pelne:
// zboty2 (D1490) — DOPEŁNIJ BOTAMI, the host's option: a mode against opponents gets bots up to its line-up (tryb_boty.js), at POZIOM BOTÓW   // uzbr: you left its ring since
Object.assign(MAT.ped, { tr_straz: '#2f5d3a', tr_dziadek: '#857a6c', tr_ochr: '#1f1f26' });
if (typeof EVLOOK === 'object') Object.assign(EVLOOK, { tr_straz: 0, tr_dziadek: 0, tr_ochr: 0 });   // (no road crew's vest on a hunter: view_crews.js)
const TRYBLOOK = { tr_straz: ['straż miejska', '#c8e0a0'], tr_dziadek: ['dziadek na wózku', '#e8dcc4'], tr_ochr: ['ochroniarz', '#d0d0e0'] };
const trybIcon = {   // the modes' badges by their row's odznaka.znak (data: TRYB rows; the shapes here) — c the context, s the size
  bomba: (c, x, y, s) => { c.beginPath(); c.arc(x, y + s * 0.1, s * 0.45, 0, Math.PI * 2); c.fill(); c.lineWidth = Math.max(1, s * 0.12); c.beginPath(); c.moveTo(x + s * 0.2, y - s * 0.25);
    c.quadraticCurveTo(x + s * 0.45, y - s * 0.6, x + s * 0.6, y - s * 0.45); c.stroke(); c.fillStyle = '#ffe14a'; c.fillRect(x + s * 0.52, y - s * 0.62, s * 0.18, s * 0.18); },
  korona: (c, x, y, s) => { c.beginPath(); c.moveTo(x - s * 0.55, y + s * 0.35); c.lineTo(x - s * 0.55, y - s * 0.3); c.lineTo(x - s * 0.25, y); c.lineTo(x, y - s * 0.5);
    c.lineTo(x + s * 0.25, y); c.lineTo(x + s * 0.55, y - s * 0.3); c.lineTo(x + s * 0.55, y + s * 0.35); c.closePath(); c.fill(); },
  paczek: (c, x, y, s) => { c.lineWidth = Math.max(1.5, s * 0.32); c.beginPath(); c.arc(x, y, s * 0.36, 0, Math.PI * 2); c.stroke(); },
  paczka: (c, x, y, s) => { c.fillRect(x - s * 0.45, y - s * 0.38, s * 0.9, s * 0.76); c.strokeStyle = '#3a2410'; c.lineWidth = Math.max(1, s * 0.1); c.beginPath();
    c.moveTo(x, y - s * 0.38); c.lineTo(x, y + s * 0.38); c.moveTo(x - s * 0.45, y); c.lineTo(x + s * 0.45, y); c.stroke(); },
  celownik: (c, x, y, s) => { c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1, s * 0.12); c.beginPath(); c.arc(x, y, s * 0.36, 0, Math.PI * 2);   // zboty2 (D1493): the deathmatch
    c.moveTo(x - s * 0.6, y); c.lineTo(x - s * 0.15, y); c.moveTo(x + s * 0.15, y); c.lineTo(x + s * 0.6, y); c.moveTo(x, y - s * 0.6); c.lineTo(x, y - s * 0.15);
    c.moveTo(x, y + s * 0.15); c.lineTo(x, y + s * 0.6); c.stroke(); } };
if (typeof MINIEV === 'object' && typeof TRYB === 'object') for (const id of TRYB.ids) { const R = TRYB.defs[id], f = trybIcon[R.odznaka.znak];
  MINIEV.kinds['tr_' + id] = [R.odznaka.kol, R.nazwa]; MINIEV.kinds['trm_' + id] = [R.odznaka.kol, 'tryb: ' + R.nazwa];
  if (f) MINIEV.icons['tr_' + id] = MINIEV.icons['trm_' + id] = (c, x, y, s) => f(c, x, y, s); }
function trybMarks() {   // view_events.js miniEvents (the whole board): the markers where each mode starts — none while a mode runs
  if (!(typeof trybMarkers === 'function' && typeof W === 'object' && W && !W.tryb)) return [];
  const L = trybMarkers().map((m) => ({ kind: 'trm_' + m.id, x: m.x, y: m.y })), at = new Map();   // zkurier2 (D1154): modes starting at one point (the
  // board's start: „Kurier na czas” and the taxi race's rank) fanned TRYBVW.fan b round it — two badges on one spot, the click took the first always
  for (const q of L) { const k = `${Math.round(q.x * 2)},${Math.round(q.y * 2)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(q); }
  for (const G of at.values()) if (G.length > 1) G.forEach((q, i) => { const a = 2 * Math.PI * i / G.length; q.x += Math.sin(a) * TRYBVW.fan; q.y += Math.cos(a) * TRYBVW.fan; });
  return L; }
const trybRole = () => (typeof konRole === 'function' ? konRole() : 'solo');
function trybTape(op, a) {   // this page's command as the host (as the console's konTape) → '' or why
  if (typeof W !== 'object' || !W || typeof tapeSend !== 'function') return 'taśma niedostępna'; if (trybRole() === 'guest') return 'tryby uruchamia gospodarz';
  const pre = typeof OPS === 'object' && OPS[op] && typeof OPS[op].check === 'function' ? OPS[op].check(W, a) : null; if (pre) return pre;   // lanrc: refused now
  // (no mode to repeat, one already on): said at once — the tape would refuse it a step later, after the page had said it went
  const m = tapeSend(W, op, a, 'host'); if (!m || !m.seq) return (m && m.why) || 'odmowa'; TRYBVW.seq = m.seq;
  if (typeof RECR !== 'undefined' && RECR && typeof recCmd === 'function') recCmd(RECR, RECR.keys.length, m); return ''; }
function trybGo(id, boty, wariant = 0) {   // start mode id here (wariant 1: the boss of the hunt) — or, on a page whose board does not have it, open the bay with it
  const R = TRYB.defs[id]; if (!R) return 'nieznany tryb'; const b = boty ?? TRYBVW.boty ?? R.gracze.boty;
  if (wariant && trybRole() !== 'host') { const why = 'szef obławy: tylko gospodarz gry przez sieć (min. 2 graczy)'; trybSayV(why); return why; }
  if (!MAPCAP.city || !trybHere(R)) { const B = [MAPREG.zatoka, ...Object.values(MAPREG)].find((q) => q && !q.legacy && trybHere(R, q.caps));   // (Z484, D2304:
    if (!B) return 'brak planszy dla tego trybu';   // the bay first — the old town came first in MAPS and an estate page's mode opened it)
    if (typeof location === 'object' && location.href) { const u = new URL(location.href); u.search = `?map=${B.id}&play=1&tryb=${id}&boty=${b}`;
      if (typeof wyjIdz === 'function') wyjIdz(); location.href = u.href; } return ''; }   // (zui4, D1054: the player's own choice — no „leave?”)
  const fill = boty == null && TRYBVW.boty == null && TRYBVW.pelne && !!R.gracze.sklad, lv = typeof BOTQ === 'object' && BOTQ && BOTQ.lvl ? BOTQ.lvl | 0 : 3;   // (a number
  // asked for — BOTY W TRYBIE, /tryb … 2 — is that number; else the line-up filled)
  const why = trybTape('tryb.start', { id, boty: b, wariant: wariant ? 1 : 0, gdzie: 0, pelne: fill ? 1 : 0, poziom: Math.max(1, Math.min(5, lv)) }); if (why) trybSayV(why); return why; }
const trybFoot = (za, role) => (role === 'guest' ? `koniec tabeli za ${za} s · jeszcze raz włącza gospodarz`   // lanrc: the network page has no menu
  : `Y — jeszcze raz · koniec tabeli za ${za} s · ${role === 'host' ? 'P → tryby' : 'Esc → menu → TRYBY'}`);
const trybSayV = (why) => { TRYBVW.why = why; TRYBVW.whyT = typeof performance === 'object' ? performance.now() : Date.now(); if (typeof konLog === 'function') konLog('warn', 'tryb', why); };
function trybMenu(back, hide) {   // view_title.js: the TRYBY lines — each mode of the rows, the bots, back
  const ok = (s) => (typeof TITLE === 'object' && TITLE && TITLE.has ? [...s].filter((ch) => ch === ' ' || TITLE.has(ch)).join('') : s);
  const L = TRYB.ids.map((id) => { const R = TRYB.defs[id]; return { t: ok(R.nazwa.toUpperCase()), d: ok(R.opis || ''), run: () => { hide(); trybGo(id); } }; });
  if (trybRole() === 'host') for (const id of TRYB.ids) { const R = TRYB.defs[id]; if (!(R.siec || []).includes(TRYB.szef)) continue;   // D623: the network game's boss
    L.push({ t: ok(R.nazwa.toUpperCase() + ' — SZEF OBŁAWY'), d: ok('gra przez sieć: Ty jesteś szefem obławy i łapiesz dotykiem, goście zbierają'), run: () => { hide(); trybGo(id, undefined, 1); } }); }
  L.push({ t: 'DOPEŁNIJ BOTAMI', val: () => (TRYBVW.pelne ? 'TAK' : 'NIE'), d: 'derby, ziemniak, król mostu, taksówki, deathmatch: boty na wolne miejsca do 4 graczy (gość zajmuje miejsce bota)',
    run: () => { TRYBVW.pelne = !TRYBVW.pelne; } });   // zboty2 (D1490): the host's option, on by default; the bots at the settings' POZIOM BOTÓW
  L.push({ t: 'BOTY W TRYBIE', val: () => (TRYBVW.boty == null ? 'JAK TRYB' : String(TRYBVW.boty)), d: 'ilu przeciwników komputerowych dostaje mecz trybu (enter zmienia)',
    run: () => { TRYBVW.boty = TRYBVW.boty == null ? 0 : TRYBVW.boty >= 3 ? null : TRYBVW.boty + 1; } });
  L.push({ t: 'WRÓĆ', run: back }); return L; }
if (typeof konCmd === 'function') konCmd('tryb', { role: 'host', use: '/tryb [lista | <nazwa> [szef] [boty 0–3] | stop | jeszcze]', desc: 'tryby meczu: gorący ziemniak, król mostu, obława, kurier, derby, taksówki, kury, deathmatch',
  opts: () => ['lista', 'stop', 'jeszcze', ...TRYB.ids], more: ['np. /tryb oblawa 2 — Obława na kwartale z dwoma botami; /tryb jeszcze — ten sam mecz od nowa (po końcu)',
    '/tryb oblawa szef — w grze przez sieć: Ty jesteś szefem obławy (łapiesz dotykiem), goście zbierają pączki'],
  run: (a) => { const k = a.length ? konFold(String(a[0])) : 'lista', T = typeof W === 'object' && W ? W.tryb : null;
    if (k === 'lista') return [...TRYB.ids.map((id) => `  ${id} — ${TRYB.defs[id].nazwa}: ${TRYB.defs[id].opis}${trybHere(TRYB.defs[id]) ? '' : ' (nie na tej planszy)'}`),
      T ? `trwa: ${TRYB.defs[T.id || (T.pub && T.pub.id)] ? TRYB.defs[T.id || T.pub.id].nazwa : '?'}` : 'nic nie trwa'];
    if (k === 'stop') { const why = trybTape('tryb.stop', {}); return why ? konErr(`nie zakończono: ${why}`) : 'koniec trybu — na Taśmie'; }
    if (k === 'jeszcze') { const why = trybTape('tryb.again', {}); return why ? konErr(`nie: ${why}`) : 'jeszcze raz — ten sam mecz od startu'; }
    const M = TRYB.ids.filter((x) => x === k || x.startsWith(k)), id = M.includes(k) ? k : M.length === 1 ? M[0] : null;
    if (!id) return konErr(M.length ? `„${a[0]}” pasuje do: ${M.join(', ')}` : `nie ma trybu „${a[0]}” — /tryb lista`);
    const rest = a.slice(1), sz = rest.some((x) => typeof x === 'string' && konFold(x) === 'szef'), nb = rest.find((x) => Number.isInteger(x));
    const b = nb != null ? Math.max(0, Math.min(3, nb)) : undefined, why = trybGo(id, b, sz ? 1 : 0);
    return why ? konErr(`nie rusza: ${why}`) : `rusza: ${TRYB.defs[id].nazwa}${sz ? ' (szef obławy: Ty)' : ''} — wszyscy na start`; } });
if (typeof addEventListener === 'function') addEventListener('keydown', (e) => {   // Y at the end's table: the same match again
  const q = e.target || {}; if (e.code !== 'KeyY' || e.repeat || q.tagName === 'INPUT' || q.tagName === 'TEXTAREA') return;
  const o = typeof W === 'object' && W && typeof trybPub === 'function' ? trybPub(W) : null; if (!o || o.st !== 1) return; const why = trybTape('tryb.again', {}); if (why) trybSayV(why); });
if (typeof NAVSRC === 'object') NAVSRC.unshift((Wd, P) => {   // GPS: your parcel's address in the courier (before the missions — it is the match)
  const m = typeof trybMine === 'function' ? trybMine(Wd, P) : null; if (!m || !m.cel) return null;
  return { x: m.cel[0], y: m.cel[1], col: '#c9a26a', lab: m.lab || 'paczka: ' + m.adr, key: `tryb:${m.cel[0]},${m.cel[1]}` }; });   // (zsz1: a verb's own label — the taxi's fare)
// ---- the start by a marker, the address, the refusals (each frame: hud_2356_tryb)
function trybWatch() {   // you in a marker's ring (on foot, or your car stopped) for 2 s → its mode starts; ?tryb= once
  if (typeof W !== 'object' || !W || !W.players || typeof TRYB !== 'object' || !TRYB.on) return; const c = W.cycle;
  if (!TRYBVW.url) { TRYBVW.url = true; const Q = typeof location === 'object' && location.search ? new URLSearchParams(location.search) : null, id = Q && Q.get('tryb');
    if (id && TRYB.defs[id]) trybGo(id, Q.has('boty') ? Math.max(0, Math.min(3, +Q.get('boty') | 0)) : undefined); }
  if (TRYBVW.seq != null && W.tape) { const e = W.tape.find((q) => q.seq === TRYBVW.seq); if (e) { TRYBVW.seq = null; if (!e.ok) trybSayV('tryb nie rusza: ' + e.why); } }
  if (W.tryb || trybRole() === 'guest') { TRYBVW.on = null; return; } const P = VP(), me = P && !P.dead ? posOf(W, P) : null; if (!me) return;
  const still = P.foot ? !P.foot.walking : P.car && Math.abs(P.car.st.v) < 0.02, L = trybMarkers();
  for (const m of L) if (Math.hypot(m.x - me.x, m.y - me.y) > TRYBVW.r + 1) TRYBVW.uzbr[m.id] = true;   // (only a ring you came into: never one you were put in)
  const M = L.find((m) => TRYBVW.uzbr[m.id] && Math.hypot(m.x - me.x, m.y - me.y) < TRYBVW.r);
  if (!M || !still) { TRYBVW.on = null; return; } if (TRYBVW.on !== M.id) { TRYBVW.on = M.id; TRYBVW.onC = c; return; }
  if (c - TRYBVW.onC >= TRYBVW.need) { TRYBVW.on = null; TRYBVW.uzbr[M.id] = false; trybGo(M.id); } }
// ---- the ground: the markers, the mode's things
function trybPlaceOf(o) { const R = TRYB.defs[o.id]; return R ? trybPlaces([].concat(R.miejsce.from)[0])[o.g] || null : null; }
function drawTrybGround(R) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, t = W.cycle || 0, inV = (x, y, m = 1) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  TRYBPLATE.last = [];   // zui4 (U-13): this frame's plates afresh
  if (!W.tryb) { for (const m of trybMarkers()) { if (!inV(m.x, m.y, 3)) continue; const D = TRYB.defs[m.id], f = trybIcon[D.odznaka.znak], x = X(m.x), y = Y(m.y), r = TRYBVW.r * sc;
      g.save(); g.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.15); g.strokeStyle = D.odznaka.kol; g.lineWidth = Math.max(2, 0.09 * sc); g.setLineDash([0.3 * sc, 0.18 * sc]);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      g.fillStyle = 'rgba(14,10,8,0.7)'; g.beginPath(); g.arc(x, y, 0.45 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = D.odznaka.kol; g.strokeStyle = D.odznaka.kol; if (f) f(g, x, y, 0.4 * sc);
      if (TRYBVW.on === m.id) { const k = Math.min(1, (t - TRYBVW.onC) / TRYBVW.need); g.lineWidth = Math.max(3, 0.14 * sc); g.beginPath();
        g.arc(x, y, r + 0.15 * sc, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); }
      trybLabel(x, y - r - 0.2 * sc, `TRYB: ${D.nazwa.toUpperCase()}`, D.odznaka.kol, sc, true); trybLabel(x, y + r + 0.45 * sc, 'stań tu na 2 s', '#f2ede0', sc * 0.8, true);
      g.restore(); } return; }
  const o = trybPub(W); if (!o) return; const D = TRYB.defs[o.id], P = trybPlaceOf(o); if (!D || !P) return; const kol = D.odznaka.kol;
  const B = typeof trybBox === 'function' ? trybBox(P, P.kind === 'kwartal' ? 1.6 : 0) : null;
  if (B && P.kind !== 'baza') { g.save(); g.strokeStyle = kol; g.globalAlpha = 0.6; g.lineWidth = Math.max(2, 0.07 * sc); g.setLineDash([0.5 * sc, 0.3 * sc]);
    g.strokeRect(X(B[0]), Y(B[3]), (B[2] - B[0]) * sc, (B[3] - B[1]) * sc); g.restore(); }
  if (o.B) { const [a, b, c2, d] = o.B; g.save(); g.beginPath(); g.rect(X(a), Y(d), (c2 - a) * sc, (d - b) * sc); g.clip(); g.strokeStyle = 'rgba(255,210,74,0.35)'; g.lineWidth = 0.18 * sc;
    for (let k = -20; k < 40; k++) { const x = X(a) + k * 0.7 * sc; g.beginPath(); g.moveTo(x, Y(b)); g.lineTo(x + (d - b) * sc, Y(d)); g.stroke(); } g.restore(); }
  const m = typeof trybMaze === 'function' ? trybMaze(P) : null;
  for (const r of D.reguly) {
    if (r.v === 'zbierz' && o.zb != null) trybItems(P, r).forEach(([x, y], i) => { if (trybBit(o.zb, i) || !inV(x, y)) return;   // a pączek: a ring of dough, pink icing
      g.strokeStyle = '#d99a52'; g.lineWidth = Math.max(2, 0.09 * sc); g.beginPath(); g.arc(X(x), Y(y), 0.11 * sc, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#f0a0c8'; g.lineWidth = Math.max(1, 0.045 * sc); g.beginPath(); g.arc(X(x), Y(y), 0.11 * sc, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    if (r.v === 'odwroc' && m) m.kebab.slice(0, r.n).forEach((q, i) => { if ((o.kb || []).includes(i) || !inV(q.x, q.y)) return; const x = X(q.x), y = Y(q.y), s = 0.22 * sc;
      g.fillStyle = '#e8d6a8'; g.beginPath(); g.moveTo(x - s, y + s * 0.6); g.lineTo(x, y - s * 1.1); g.lineTo(x + s, y + s * 0.6); g.closePath(); g.fill();   // a kebab in its pita
      g.fillStyle = '#a0522d'; g.fillRect(x - s * 0.35, y - s * 0.4, s * 0.7, s * 0.7); g.fillStyle = '#e23a2a'; g.fillRect(x - s * 0.1, y - s * 0.6, s * 0.2, s * 0.3);
      trybLabel(x, y - s * 1.6, 'KEBAB Z OSTRYM', '#ff7a4a', sc * 0.7); });
    if (r.v === 'skrot' && m) for (const q of m.hole) { if (!inV(q.x, q.y)) continue; const x = X(q.x), y = Y(q.y);   // the canal's manhole, its arrow down
      g.fillStyle = '#2a2622'; g.beginPath(); g.arc(x, y, 0.24 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#8a8070'; g.lineWidth = Math.max(1, 0.03 * sc);
      for (const k of [-0.1, 0, 0.1]) { g.beginPath(); g.moveTo(x - 0.17 * sc, y + k * sc); g.lineTo(x + 0.17 * sc, y + k * sc); g.stroke(); }
      trybLabel(x, y - 0.4 * sc, 'KANAŁ ↓', '#9fd0e0', sc * 0.7); } }
  const mine = trybMine(W, VP()); if (mine && mine.cel) { const x = X(mine.cel[0]), y = Y(mine.cel[1]), r = (0.7 + 0.12 * Math.sin(t / 6)) * sc;
    g.strokeStyle = '#c9a26a'; g.lineWidth = Math.max(2, 0.07 * sc); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#c9a26a';
    trybIcon.paczka(g, x, y, 0.35 * sc); trybLabel(x, y - r - 0.15 * sc, mine.adr.toUpperCase(), '#ffd896', sc * 0.8); } }
function trybLabel(x, y, s, col, sc, plate) { const px = Math.max(10, Math.round(0.24 * sc)); g.font = `800 ${px}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
  if (plate) { const b = trybPlate(x, y, g.measureText(s).width, px); g.fillStyle = TRYBPLATE.bg; g.fillRect(b.x, b.y, b.w, b.h); TRYBPLATE.last.push({ s, ...b }); }   // zui4 (U-13)
  g.strokeStyle = 'rgba(14,10,8,0.85)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; }
// zui4 (D1052, audyt UI U-13: „stań tu na 2 s” was a grey smear on the asphalt, the mode's name beside it hard to read on a busy street): the words
// by a mode's marker ring stand on a dark plate (their text's box plus a margin; text baseline at y) — the other labels on the ground stay as they were
const TRYBPLATE = { bg: 'rgba(14,10,8,0.82)', pad: 0.35, last: [] };   // pad: of the font's size, round the words; last: this frame's plates (the test reads them)
function trybPlate(x, y, tw, px) { const p = Math.round(px * TRYBPLATE.pad); return { x: x - tw / 2 - p, y: y - px * 0.9 - p * 0.6, w: tw + 2 * p, h: px * 1.15 + p * 1.2 }; }   // pure
function layer_1072_trybGround(R) { if (typeof TRYB === 'object' && TRYB.on && MAPCAP.city) drawTrybGround(R); }   // M6: the markers, the mode's things on the ground
function layer_1952_trybChairs(R) {   // the old man's chair under him (objdef.js wozek's look — view_objdef.js drawChair)
  if (!W.tryb || typeof drawChair !== 'function' || typeof OBJDEF !== 'object' || !OBJDEF.CAT.wozek) return; const { X, Y, sc } = R;
  for (const p of W.peds) { if (p.col !== 'tr_dziadek' || p.mode === 'dead') continue; const pp = p.pv || [p.x, p.y], x = lerp(pp[0], p.x, R.alpha ?? 1), y = lerp(pp[1], p.y, R.alpha ?? 1);
    g.save(); g.translate(X(x), Y(y)); g.rotate((p.h || 0) * D2R); drawChair(g, sc, OBJDEF.CAT.wozek, 3); g.restore(); } }
function layer_2065_trybOver(R) {   // over the people: the hunters' names (pale while they flee), the radiowóz's, the bomb over its holder
  if (!W.tryb) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, o = trybPub(W); if (!o) return; const c = W.cycle, fr = o.strach > c;
  for (const p of W.peds) { const L = TRYBLOOK[p.col]; if (!L || p.mode === 'dead' || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue;
    const pp = p.pv || [p.x, p.y], px = lerp(pp[0], p.x, R.alpha ?? 1), py = lerp(pp[1], p.y, R.alpha ?? 1);
    trybLabel(X(px), Y(py) - 0.35 * sc, fr ? L[0] + ' — ucieka!' : L[0], fr ? '#8fd6ff' : L[1], sc * 0.7);
    if (fr) { g.strokeStyle = 'rgba(143,214,255,0.8)'; g.lineWidth = 2; g.beginPath(); g.arc(X(px), Y(py), 0.22 * sc, 0, Math.PI * 2); g.stroke(); } }
  const P = TRYB.defs[o.id] && TRYB.defs[o.id].reguly.some((r) => r.v === 'lowcy') ? trybPlaceOf(o) : null, B = P ? trybBox(P, 0.5) : null;   // the radiowóz: the police
  if (B) for (const V of W.veh) { if (V.id !== 'POLICE' || !trybIn(B, V.st.x, V.st.y)) continue;   // car in the shut block (host and guest alike: no positions in pub)
    trybLabel(X(V.st.x), Y(V.st.y) - 0.6 * sc, fr ? 'radiowóz — ucieka!' : 'radiowóz', fr ? '#8fd6ff' : '#9fc8ff', sc * 0.7); }
  if (o.kto != null && o.st === 0) { const Q = W.players.find((q) => q.id === o.kto); if (Q && !Q.dead) { const q = posOf(W, Q), x = X(q.x), y = Y(q.y) - 0.7 * sc, s = 0.22 * sc;
    g.fillStyle = '#141010'; trybIcon.bomba(g, x, y, s * 2); if ((c >> 2) & 1) { g.fillStyle = '#ffb030'; g.beginPath(); g.arc(x + s * 1.3, y - s * 1.1, s * 0.35, 0, Math.PI * 2); g.fill(); }
    if (o.fuse != null) trybLabel(x, y - s * 1.6, `${Math.max(0, Math.ceil((o.fuse - c) / TRYB.cps))} s`, '#ffb347', sc * 0.9); } }
  if (o.krol != null && o.st === 0) { const Q = W.players.find((q) => q.id === o.krol);
    if (Q) { const q = posOf(W, Q); g.fillStyle = '#ffd24a'; trybIcon.korona(g, X(q.x), Y(q.y) - 0.8 * sc, 0.45 * sc); } } }
// ---- the HUD: the box at the top, the table, the end
function hud_2356_tryb(c) { trybWatch(); drawTrybHud(c); }
function drawTrybHud(c) {   // zui1 (Z457, D933): the box in the centre column UNDER the wanted heads (view_uklad.js), its lines wrapped to it; the table is
  // the one table in the right column (view_bots.js) — no second one beside the box over the clock; the notices in the centre column too
  const { Wd, Hd } = c, now = typeof performance === 'object' ? performance.now() : Date.now(), fs = (typeof ukladPx === 'function' ? ukladPx : Number)(Math.max(13, Math.round(Wd / 62)));
  const L = typeof ukladTeraz === 'function' ? ukladTeraz(c) : null, sy = L ? L.srodek.y : Math.max(8, Hd * 0.02), sw = L ? L.srodek.w : Wd * 0.44;
  if (now - TRYBVW.whyT < TRYBVW.msg) { g.font = `700 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(14,10,8,0.9)';
    g.strokeText(TRYBVW.why, Wd / 2, sy + fs, sw); g.fillStyle = '#ff9a6a'; g.fillText(TRYBVW.why, Wd / 2, sy + fs, sw); g.textAlign = 'left'; }
  if (typeof W !== 'object' || !W || !W.tryb) { if (TRYBVW.on && typeof TRYB === 'object') { const D = TRYB.defs[TRYBVW.on]; g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center';
      g.lineWidth = 4; g.strokeStyle = 'rgba(14,10,8,0.9)'; const s = `${D.nazwa.toUpperCase()} — zaraz start…`; g.strokeText(s, Wd / 2, sy + fs * 2.4, sw);
      g.fillStyle = D.odznaka.kol; g.fillText(s, Wd / 2, sy + fs * 2.4, sw);
      g.textAlign = 'left'; } return; }
  const P = VP(), h = trybHud(W, P); if (!h) return; const lh = fs * 1.45, y0 = sy, f2 = `600 ${Math.round(fs * 0.9)}px Inter, sans-serif`;
  // zui1 review (Z457): the end is no big card over the cars any more — the box says „KONIEC — wygrywa …” and the footer, the one table on the right
  // the final standings (view_bots.js botTrybRows)
  let foot = ''; if (h.koniec) foot = h.koniec.why === 'stop' ? 'tryb przerwany' : trybFoot(h.koniec.za, trybRole());
  if (typeof mobTxt === 'function') foot = mobTxt(foot);   // v275p (D2000): a phone's ☰, not Y
  const linie = h.koniec ? [foot] : h.linie;
  const tytul = h.koniec ? `KONIEC — ${h.koniec.kto}` : h.tytul, kol = h.koniec ? '#ffd24a' : h.kol;
  g.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`; let tw0 = g.measureText(tytul).width; g.font = f2; const meas = (t) => g.measureText(t).width;
  for (const s of linie) tw0 = Math.max(tw0, meas(s)); const w = Math.min(sw, Math.max(300, Wd * 0.3, tw0 + fs * 2)), x0 = (Wd - w) / 2;   // (as wide as its longest line, ≤ the column)
  const lines = []; for (const s of linie) lines.push(...(typeof ukladWrap === 'function' ? ukladWrap(meas, s, w - fs * 1.4) : [s])); const n = lines.length;
  g.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`; const tl = typeof ukladWrap === 'function' ? ukladWrap((t) => g.measureText(t).width, tytul, w - fs) : [tytul], m = tl.length;
  const bh = lh * (0.4 + m + n);
  g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(x0, y0, w, bh); g.strokeStyle = h.kol; g.lineWidth = h.koniec ? 3 : 2; g.strokeRect(x0, y0, w, bh);
  g.textAlign = 'center'; g.fillStyle = kol; tl.forEach((s, i) => g.fillText(s, Wd / 2, y0 + lh * (1 + i), w - fs));
  g.font = f2; g.fillStyle = h.koniec ? '#c9b89c' : '#f2ede0'; lines.forEach((s, i) => g.fillText(s, Wd / 2, y0 + lh * (1 + m + i), w - fs));
  if (typeof ukladKom === 'function') ukladKom('tryb', x0, y0, w, bh);
  g.textAlign = 'left'; }
