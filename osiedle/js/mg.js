// @furki rank=886 core
// @furki export=MG,mgState,mgText,mgDue,mgJokeTimes,mgNick
// @furki switch=MG url=mg default=on z=Z313 d=D290 v=v239 — MG=0: no game master — no uncle, no greeting, no reply, no joke (the chat stays)
// furki — Z313 „czat i Wujek Zdzisiek” (MG1; docs/AGENTOWE-FURKI.md v2 §4–5, §16; PLAN-RAMY §E; D250, D253; OWN D290–D292). The game
// master's hands are the tape's (tape.js): three ops registered HERE (PLAN-RAMY §E: in their own module, not in tape.js), each with `show`
// — what the HUD says. Arguments only enums, whole numbers and player ids, never text: the text is the persona's (mg_wujek.js) and the jokes'
// (suchary_N.js), picked by index, so a replay of the tape says the same words without any automat or model (mgDue, mgText).
//   mg.say  {k, i, dla?} — a line of kind k (witaj, gosc, odp, czekaj, koniec, prosba) — the i-th, modulo, to the player dla;
//   mg.warn {dla, i}     — the swear ladder: one step up (the window and the decay in the persona), its line, and the step's punishment
//                          MARKED in W.mg.kara (MG5 punishes; MG1 only says — „Kultura: gada”, D253);
//   mg.joke {j, z, dla?} — joke j (an index in SUCHARY): the setup now, „…” after it, the punchline after the pause, then the groan;
//                          refused while one is being told („wujek jeszcze opowiada”) or when j was told in this world („już był” — D292).
// W.mg (made by the first command; MG off or no command: none — the golden traces): { n, lad: {id: {n, c}}, kara: {id: {forma, c, n}},
// used: [j…], joke: {j, c, end} | null, out: [{ id, at, k, …}] } — out is the ring of lines due at step `at` (64), read by the view.
const MG = { on: CITYSW('mg', typeof FURKI_MG !== 'undefined' ? FURKI_MG : true), persona: 'wujek', cps: 23, ring: 64,
  kinds: ['witaj', 'gosc', 'odp', 'czekaj', 'koniec', 'prosba'], who: ['host', 'auto', 'agent'], live: {}, txt: {} };   // (who: the automat, a model, the host;
// live: a kind's check that its line is still true when due — korek.js, Z335/D346: a stale line is not read; txt: a kind's words from
// beside the world — mg_model.js, the model's line by its hash, zmg34/D395)
Object.assign(RND, { MG: 34 });   // (rnd.js: the automat's own stream — mg_auto.js picks a line or a joke with h32(RND.MG, seed, k))
const mgP = () => PERSONY[MG.persona];
const mgState = (W) => { const S = W.mg || (W.mg = { n: 0, lad: {}, kara: {}, used: [], joke: null, out: [] }); if (typeof mgSync === 'function') mgSync(W); return S; };   // (v285g:
// mgSync — the world's persona, mg_persony.js)
function mgNick(W, id) {   // a player's name for a line: the name the game shows (cleaned as a nickname), else „gracz N”
  const P = id == null ? null : W.players.find((Q) => Q.id === id), raw = P && typeof P.name === 'string' ? P.name.replace(/ \[BOT\]$/, '') : '';
  const n = raw.replace(/[^0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż _.-]+/g, '').slice(0, 16).trim();   // (v239: the core cleans it itself — a view's nickClean only on the page made host and test differ)
  return n || (P ? 'gracz ' + P.id : 'kolego'); }
function mgNickTy(W, k, id) {   // v273g (D1688): the name in his taunt (said TO the player): solo with no name set „kolego” (kronika.js kronNick,
  // as his greeting and his SMS), not „gracz 0” — the newcomer's probe: „…zależy od gracz 0.”; a line starting with it gets a capital
  return k === 'zaczep' && typeof kronNick === 'function' ? kronNick(W, id, 'wolacz') || mgNick(W, id) : mgNick(W, id); }
const mgCap = (k, t) => (k === 'zaczep' && t ? t.replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()) : t);   // (v285g: a sentence's
// start after „!” or „.” too — „Uwaga, uwaga! Kolego, …”)
function mgOut(W, o) { const S = mgState(W); S.n++; S.out.push({ id: S.n, ...o }); if (S.out.length > MG.ring) S.out.splice(0, S.out.length - MG.ring); }
function mgJokeTimes(j) {   // steps from the start: [setup ends („…”), punchline, groan, end] — reading speed and the pause from the persona
  const D = mgP().dowcipy, J = SUCHARY[j], cl = (v, a, b) => Math.max(a, Math.min(b, v)), s = MG.cps;
  const q = Math.round(cl(J[2].length / D.czyt, D.min, D.max) * s), p = Math.round((D.krotkie.includes(J[0]) ? D.krotka : D.pauza) * s);
  const a = Math.round(cl(J[3].length / D.czyt, D.puentaMin, D.puentaMax) * s), g = Math.round(D.jek * s);
  return [q, q + p, q + p + a, q + p + a + g + Math.round(2.5 * s)]; }
function mgLadder(W, id) {   // the step a new swear lands on: the old count less the decay, plus one (at most the last step)
  const P = mgP(), r = W.mg && W.mg.lad[id], c = W.cycle; if (!r) return 1;
  return Math.min(P.drabina.length, Math.max(0, r.n - Math.floor((c - r.c) / (P.spadek * MG.cps))) + 1); }
const mgLine = (L, i) => L[((i % L.length) + L.length) % L.length];
Object.assign(OPS, {
  'mg.say': { args: { k: ['enum', MG.kinds], i: ['int', 0, 63], dla: ['player', true] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => mgCap(a.k, mgLine(mgP().linie[a.k], a.i).replace(/\{nick\}/g, mgNickTy(W, a.k, a.dla))),
    run: (W, a) => { mgOut(W, { at: W.cycle + 1, k: a.k, i: a.i, dla: a.dla ?? null }); return null; } },
  'mg.warn': { args: { dla: ['player', false], i: ['int', 0, 63] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => mgLine(mgP().drabina[mgLadder(W, a.dla) - 1].linie, a.i).replace(/\{nick\}/g, mgNick(W, a.dla)),
    run: (W, a) => { const st = mgLadder(W, a.dla), S = mgState(W), K = mgP().drabina[st - 1].kara; S.lad[a.dla] = { n: st, c: W.cycle };
      if (K) S.kara[a.dla] = { forma: K, c: W.cycle, n: st };   // (a mark only: MG5 turns it into a punishment)
      mgOut(W, { at: W.cycle + 1, k: 'warn', st, i: a.i, dla: a.dla }); return null; } },
  'mg.joke': { args: { j: ['int', 0, () => SUCHARY.length - 1], z: ['int', 0, 1], dla: ['player', true] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => SUCHARY[a.j][2],
    check: (W, a) => { const S = W.mg; if (S && S.joke && W.cycle < S.joke.end) return 'wujek jeszcze opowiada'; if (S && S.used.includes(a.j)) return 'już był'; return null; },
    run: (W, a) => { const S = mgState(W), c = W.cycle + 1, [q, p, g, e] = mgJokeTimes(a.j); S.used.push(a.j); S.joke = { j: a.j, c, end: c + e };
      if (a.z) mgOut(W, { at: c, k: a.dla == null ? 'zapowiedz' : 'prosba', i: S.used.length, dla: a.dla ?? null });
      mgOut(W, { at: c, k: 'q', j: a.j }); mgOut(W, { at: c + q, k: 'pauza', j: a.j }); mgOut(W, { at: c + p, k: 'a', j: a.j });
      mgOut(W, { at: c + g, k: 'jek', i: S.used.length * 7 + a.j }); return null; } } });
function mgText(W, o) {   // a line of the ring → its words (the persona's or the joke's); the speaker is always the persona
  if (typeof mgSync === 'function') mgSync(W); const P = mgP(), nick = () => mgNickTy(W, o.k, o.dla); if (MG.txt[o.k]) return MG.txt[o.k](W, o);
  if (o.k === 'q') return SUCHARY[o.j][2]; if (o.k === 'a') return SUCHARY[o.j][3]; if (o.k === 'pauza') return '…';
  if (o.k === 'warn') return mgLine(P.drabina[o.st - 1].linie, o.i).replace(/\{nick\}/g, nick());
  const L = P.linie[o.lk || o.k], v = o.v || {};   // (Z335: a line's own words by o.lk, its values in o.v — korek.js)
  return L ? mgCap(o.k, mgLine(L, o.i).replace(/\{nick\}/g, nick()).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m))) : ''; }
function mgDue(W, after) {   // the ring's lines due by now with an id over `after` (the view's cursor) → [{ id, at, k, text, kara? }]
  const S = W.mg; if (!S) return []; if (typeof mgSync === 'function') mgSync(W); return S.out.filter((o) => o.id > after && o.at <= W.cycle && (!MG.live[o.k] || MG.live[o.k](W, o))).map((o) => ({ id: o.id, at: o.at, k: o.k, text: mgText(W, o),
    kara: o.k === 'warn' ? mgP().drabina[o.st - 1].kara : null, st: o.st || 0, dla: o.dla ?? null, ...(o.k === 'kron' ? { p: o.p } : {}) })); }   // (M9: dla — whose line;
// p — a chain's cause, kronika.js kron.wpis: the guest's page marks his own „(Ty)”)
