// @furki rank=1067 core
// @furki export=COMBO,COMBOLINES,comboOf,comboK,comboTrick,comboEnd,stepCombo,comboPub,comboApply,comboView
// @furki switch=COMBO url=combo default=on z=Z411 d=D1325 v=v271 — COMBO=0: no combo — tricks earn nothing extra, no multiplier, no szał, no Komputerek's lines,
// @furki switch=COMBO — nothing in the score's place nor in the table (a world never had P.combo: the traces as v270)
// @furki phase=stepCombo | F9 policja i broń | miasto | Z411 (zcombo, D1325): combo i styl — skoki, poślizgi, otarcia, na włos, rozjechani, wraki → mnożnik, szał, wypłata (P.combo)
// furki — Z411 „combo i styl” (docs/plan-2212.md P2, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”: „ciąg skoków, poślizgów, otarć,
// rozjechanych → mnożnik punktów, krótki komentarz Komputerka, »szał« na czas”; plan-mechaniki M6 `mnoznik`; zcombo, D1325–D1328, OWN).
// A trick is one row of COMBO.pkt: a jump landed in the car (skok, + its flight's steps), a second of a slide (poslizg), a light knock that did no
// harm (otarcie), another vehicle passed at speed with a hand's width between (na_wlos), a person killed (rozjechany from the car, trup on foot —
// the game's own points for it go into the chain too), a vehicle blown up near you (wrak). Each trick within COMBO.okno steps of the last one
// adds to the chain: n tricks → the multiplier k = 1 + ⌊n / 2⌋ (at most COMBO.kmax). At k ≥ COMBO.szalK the szał: COMBO.szal steps in which the
// window never runs out and every trick counts double. The end: no trick for COMBO.okno steps (or the szał over) — the chain is paid: its
// style points × k and the game's points of the chain × (k − 1) (those it has already given) — into P.score, the game's cash (D1326). A crash
// (the car's damage up by COMBO.crash in one step, a wreck, a bad landing out through the windscreen), death or an arrest — the chain is lost.
// Komputerek (the commentator's name of the radio's voice, view_lektor.js) says a short line in the feed (event → view_msgs.js) when the
// multiplier rises, the szał starts, the chain is paid or lost — the lines are data (COMBOLINES), picked by a hash (no draw of W.R).
// Per player, the host's (each player his own chain, bots none); the network copy is the frame's 'cb' (comboPub / comboApply).
const COMBO = { on: CITYSW('combo', typeof FURKI_COMBO !== 'undefined' ? FURKI_COMBO : true), okno: 3 * 23, kmax: 8, szalK: 5, szal: 15 * 23, crash: 0.12,
  pkt: { skok: 100, skokT: 4, poslizg: 80, otarcie: 60, na_wlos: 50, rozjechany: 0, trup: 0, wrak: 0 }, slip: 25, slipEnd: 15, slipV: 0.12, slipT: 23,
  wlos: { v: 0.2, gap: 0.4, again: 46 }, otarcie: { v: 0.1, again: 23 }, wrak: 6 };   // (okno, szal, slipT, again: steps; slip: degrees; v: b/c; gap, wrak: b)
Object.assign(RND, { COMBO: 113 });   // (rnd.js: the lines' hash — never a draw)
const COMBONAME = { skok: 'skok', poslizg: 'poślizg', otarcie: 'otarcie', na_wlos: 'na włos', rozjechany: 'rozjechany', trup: 'trup', wrak: 'wrak' };
const COMBOLINES = {   // Komputerek's lines (plain data; {k} — the multiplier, {p} — the points paid, {s} — the szał's seconds)
  up: ['×{k}! Ładnie się zaczyna.', '×{k} — Komputerek zaczyna się pocić.', '×{k}! Jeszcze, jeszcze!', '×{k}, kierowco, ty wariacie.', '×{k} — tego nie było w kursie prawa jazdy.'],
  szal: ['SZAŁ! {s} sekund, wszystko liczy się podwójnie!', 'SZAŁ! Komputerek wyłącza hamulce moralne na {s} sekund.', 'SZAAAŁ! {s} sekund i liczy się podwójnie!'],
  paid: ['combo ×{k}: {p} pkt do kieszeni.', '×{k} i {p} pkt — mama byłaby dumna. Chyba.', '{p} pkt za styl (×{k}). Komputerek bije brawo.', 'wypłata: {p} pkt (×{k}). Szacunek na dzielni.'],
  lost: ['i po combo. Słup był pierwszy.', 'combo przepadło — blacharz się ucieszy.', 'koniec combo. Komputerek udaje, że tego nie widział.', 'combo w drzazgach.'],
  busted: ['combo przepada — mundurowi nie mają poczucia humoru.', 'aresztowany, combo w depozycie. Na zawsze.'],
  dead: ['combo poszło z dymem. Ty też.', 'nie żyjesz — combo też nie.'] };
const comboOf = (P) => P.combo || (P.combo = { n: 0, k: 1, sA: 0, gB: 0, g0: 0, c1: 0, s1: 0, last: null, kSaid: 1 });
const comboK = (n) => Math.min(COMBO.kmax, 1 + Math.floor(n / 2));
const comboLive = (P) => !!P.combo && P.combo.n > 0;
function comboSay(W, P, kind, o = {}) {   // a line of Komputerek's into the feed, to P alone (event → view_msgs.js)
  const L = COMBOLINES[kind]; if (!L || !L.length) return; const C = P.combo || {}, i = h32(RND.COMBO, W.seed | 0, W.cycle | 0, P.id | 0, C.n | 0) % L.length;
  event(W, 'door', 'Komputerek: ' + L[i].replace('{k}', o.k ?? C.k).replace('{p}', o.p ?? 0).replace('{s}', Math.round(COMBO.szal / 23)), P.id); }
function comboTrick(W, P, kind, gained = 0, at) {   // one trick of P's: into his chain (a new chain when none) — the multiplier, the szał, a popup over him
  if (!COMBO.on || !P || P.bot || !(kind in COMBO.pkt)) return null; const C = comboOf(P), s = C.s1 > W.cycle ? 2 : 1;
  const style = kind === 'skok' ? COMBO.pkt.skok + COMBO.pkt.skokT * Math.min(60, at | 0) : COMBO.pkt[kind];
  C.n += s; C.sA += style * s; C.gB += gained * s; C.g0 += gained; C.last = kind; C.c1 = W.cycle + COMBO.okno; C.k = comboK(C.n);
  const q = posOf(W, P); if (q) W.popups.push({ x: q.x, y: q.y - 0.6, txt: `${COMBONAME[kind]}${C.k > 1 ? ' ×' + C.k : ''}`, t: 30 });
  if (C.k >= COMBO.szalK && !(C.s1 > 0)) { C.s1 = W.cycle + COMBO.szal; C.kSaid = C.k; comboSay(W, P, 'szal'); W.sfx.push({ type: 'bell', to: P.id }); }
  else if (C.k > C.kSaid) { C.kSaid = C.k; comboSay(W, P, 'up'); }
  return C; }
function comboEnd(W, P, why) {   // the chain's end: 'idle' (or the szał over) — paid; 'crash', 'busted', 'dead' — lost
  const C = P.combo; if (!C || C.n <= 0) return 0; let p = 0;
  if (why === 'idle') { p = Math.max(0, Math.round(C.sA * C.k + C.gB * C.k - C.g0)); if (p > 0 && C.k > 1) { P.score = (P.score || 0) + p; comboSay(W, P, 'paid', { k: C.k, p });
    W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id }); } else p = 0; }
  else comboSay(W, P, why === 'busted' ? 'busted' : why === 'dead' ? 'dead' : 'lost', { k: C.k });
  P.comboLast = { why, p, k: C.k, c: W.cycle }; P.combo = { n: 0, k: 1, sA: 0, gB: 0, g0: 0, c1: 0, s1: 0, last: null, kSaid: 1 }; return p; }
function comboSee(W, P) {   // what P did this step: the tricks seen in his car's and his own state since the last step
  const S = P.cbS || (P.cbS = { score: P.score || 0, kills: P.kills || 0, dmg: null, car: null, air: 0, slip: 0, wlos: {}, otar: -1e9, cw: W.cycle });
  const V = !P.foot && P.car && W.veh.includes(P.car) ? P.car : null, out = [];
  const dK = (P.kills || 0) - S.kills, dS = (P.score || 0) - S.score;
  for (let k = 0; k < dK; k++) out.push([V ? 'rozjechany' : 'trup', 0]);
  let crash = false;
  if (V && S.car === V && !V.t.boat) { const dd = (V.dmg || 0) - (S.dmg ?? (V.dmg || 0)), v = Math.abs(V.st.v);
    if (V.state === 'wreck' || dd >= COMBO.crash) crash = true;
    else if (dd > 0 && v > COMBO.otarcie.v && W.cycle - S.otar >= COMBO.otarcie.again) { S.otar = W.cycle; out.push(['otarcie', 0]); }
    if (V.air && V.air.T < 1e8 && !V.air.water) S.air = Math.max(S.air, V.air.T | 0);
    else if (S.air > 0) { out.push(['skok', 0, S.air]); S.air = 0; }
    const slip = v > COMBO.slipV ? Math.abs(wrap(V.st.heading - V.st.phi)) : 0;
    if (slip > COMBO.slip && !V.air) { if (++S.slip >= COMBO.slipT) { S.slip = 0; out.push(['poslizg', 0]); } } else if (slip < COMBO.slipEnd) S.slip = 0;
    if (v > COMBO.wlos.v && !(dd > 0)) { const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)];
      for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const U = A$0[j$0]; if (U === V || U.state === 'wreck' || U.t.boat || U.air) continue; const dx = U.st.x - V.st.x, dy = U.st.y - V.st.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) continue; const lon = dx * f[0] + dy * f[1], lat = dx * r[0] + dy * r[1];
        const gap = Math.abs(lat) - (V.t.W + U.t.W) / 2; if (Math.abs(lon) > (V.t.L + U.t.L) / 2 || gap <= 0.02 || gap > COMBO.wlos.gap) continue;
        const key = U.uid != null ? U.uid : `${U.id}${Math.round(U.st.x)}`; if (W.cycle - (S.wlos[key] ?? -1e9) < COMBO.wlos.again) continue; S.wlos[key] = W.cycle; out.push(['na_wlos', 0]); } }
  } else if (S.car && !V && P.foot && P.foot.down > 0 && S.air > 0) crash = true;   // (a bad landing: out through the windscreen)
  if (!V) S.air = 0; if (V !== S.car) S.slip = 0;
  const me = posOf(W, P); if (me) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const U = A$0[j$0]; if (U.wreckAt > S.cw && U.wreckAt <= W.cycle && U !== V && U.state === 'wreck'
    && Math.hypot(U.st.x - me.x, U.st.y - me.y) < COMBO.wrak) out.push(['wrak', 0]); }
  for (let j$0 = 0, A$0 = Object.keys(S.wlos); j$0 < A$0.length; j$0++) { const k = A$0[j$0]; if (W.cycle - S.wlos[k] > 4 * COMBO.wlos.again) delete S.wlos[k]; }
  if (dS > 0) { if (out.length) out[0][1] = dS; else if (comboLive(P)) out.push([null, dS]); }   // (the game's points of this step: with its first trick — a kill's
  // +100, a wreck's +300 — or, in a live chain, alone: a car shot to pieces, a bounty)
  S.car = V; S.dmg = V ? V.dmg || 0 : null; S.kills = P.kills || 0; S.cw = W.cycle; return { out, crash }; }
function stepCombo(W) {   // sim.js tick, after the weapons and the shots (this step's kills and points in): every person's chain
  if (!COMBO.on) return;
  for (const P of W.players) { if (P.bot) continue;
    if (P.dead > 0 || P.busted > 0) { if (comboLive(P)) comboEnd(W, P, P.busted > 0 ? 'busted' : 'dead'); P.cbS = null; continue; }
    const { out, crash } = comboSee(W, P);
    if (crash && comboLive(P)) comboEnd(W, P, 'crash');
    else { for (const [kind, g, at] of out) { if (kind) comboTrick(W, P, kind, g, at); else { const C = P.combo; C.gB += g * (C.s1 > W.cycle ? 2 : 1); C.g0 += g; } }
      const C = P.combo; if (C && C.n > 0 && W.cycle >= C.c1 && !(C.s1 > W.cycle)) comboEnd(W, P, 'idle'); }
    P.cbS.score = P.score || 0; } }
function comboPub(W) {   // the frame's 'cb': every player's live chain [id, n, k, the points banked, the window's end, the szał's end]
  const L = []; for (const P of W.players || []) { const C = P.combo; if (!C || C.n <= 0) continue; L.push([P.id, C.n, C.k, Math.round(C.sA + C.gB), C.c1, C.s1 > W.cycle ? C.s1 : 0]); }
  return L.length ? L : null; }
function comboApply(W, d) { W.cbNet = new Map((Array.isArray(d) ? d : []).filter((r) => Array.isArray(r) && Number.isSafeInteger(r[0]))
  .map(([id, n, k, b, c1, s1]) => [id, { n: n | 0, k: Math.max(1, Math.min(COMBO.kmax, k | 0)), bank: b | 0, c1: c1 | 0, s1: s1 | 0 }])); }
function comboView(W, Q) {   // what the view shows of Q's chain (the host's own, the guest's from the frame): { n, k, bank, c1, s1 } or null
  if (!COMBO.on || !Q) return null; if (W.cbNet) return W.cbNet.get(Q.id) || null; const C = Q.combo; if (!C || C.n <= 0) return null;
  return { n: C.n, k: C.k, bank: Math.round(C.sA + C.gB), c1: C.c1, s1: C.s1 > W.cycle ? C.s1 : 0 }; }
NETF.add({ key: 'cb', of: (W) => (COMBO.on ? comboPub(W) : null), send: (out) => out || [], apply: comboApply });
onPlayerGone((W, id) => { if (W.cbNet) W.cbNet.delete(id); });
