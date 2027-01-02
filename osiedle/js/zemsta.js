// @furki rank=1113 core
// @furki export=ZEMSTA,ZEMROW,zemstaKrzywda,zemstaAuto,zemstaPub
// @furki switch=ZEMSTA url=zemsta default=on z=Z514 d=D2612 v=v281 — ZEMSTA=0: nobody's family comes for you — a person you ran over or shot is
// @furki switch=ZEMSTA — only a body (no W.zemsta, no op zemsta.rodzina: the town as v280)
// @furki switch=ZEMSTASIEC url=zemstasiec default=off z=Z514 d=D2613 v=v281 — ZEMSTASIEC=1: the family's revenge in a network game too (the host's
// @furki switch=ZEMSTASIEC — choice; off — it comes only to a player alone in his world, as Michał's „tylko solo”)
// furki — Z514 part 1 (Michał 31.12 02:18 „Zgadzam się na twoje mechaniki”; v281l, D2610–D2614, OWN): the family's revenge. A ROW of the revenge
// that gang.js already has (GANG.rows — the district's boys are its first row): the same seating out of every frame, the same bots of the bots'
// stack with only him for a foe (gangSeen), the same end (he dies — paid back; busted; all of them dead — beaten; the time over — they give up)
// and the same leaving out of every human's sight; one revenge at a time, whichever row. What is this row's own: who holds the grudge — ANY
// person a human player kills (run over, shot, beaten; never a policeman, never a district's tracksuit: that is the district's row), but only
// some kills make a family angry (ZEMSTA.szansa, by the world's hash of the player and his count — no draw of W.R); it comes ZEMSTA.po s later
// (2.5–4.5 min, by the hash): the brother-in-law in a tracksuit with one or two mates, by car or — ZEMSTA.pieszo of the times — on foot from a
// nearer corner, guns (the brother-in-law's pistol, the mates' too); the uncle says his word (mg_reakcje.js row reak_zemsta). Rare: one at a
// time, ZEMSTA.odstep s after the last, never while a wanted list or a mode's match is on; ALONE only (a network game: ZEMSTASIEC, the host's).
// The automat starts it (mgAutoStep → MGRZADKIE, the tape's op zemsta.rodzina by 'auto', as gang.rewanz): a replay says the same; the step only
// writes the memory (gangKrzywda → GANG.krzywdy). The scene: ?scena=zemsta-rodzina.
const ZEMSTA = { on: CITYSW('zemsta', typeof FURKI_ZEMSTA !== 'undefined' ? FURKI_ZEMSTA : true), siec: CITYSW('zemstasiec', typeof FURKI_ZEMSTASIEC !== 'undefined' ? FURKI_ZEMSTASIEC : false), cps: 23,
  szansa: 0.4, po: [150, 270], czas: 110, odstep: 480, r: [18, 30], rPieszo: [9, 16], pieszo: 0.35, kolor: '#7a1f2b', bron: { pistol: 30, mg: 0 },
  szwagrowie: ['Szwagier Mirek', 'Szwagier Zbychu', 'Szwagier Darek', 'Szwagier Grzesiu'], koledzy: ['Rysiek', 'Józek', 'Waldek', 'Heniu', 'Mariusz'] };   // (s; b)
Object.assign(RND, { ZEMSTA: 261 });   // (rnd.js: each purpose its own stream)
const zemOf = (W) => W.zemsta || (W.zemsta = { m: {}, cE: null, n: 0 });
function zemstaKrzywda(W, p, Q) {   // gang.js gangKrzywda (collide.js kill): player Q killed person p — does a family hold it against him?
  if (!ZEMSTA.on || !GANG.on || !MAPCAP.city || !Q || Q.bot || !p || p.cop) return;
  if (p.paceK === 'sporty' && gangDzielnica(p.x, p.y)) return;   // (a district's tracksuit: the district's row remembers him)
  const Z = zemOf(W), r = Z.m[Q.id] || (Z.m[Q.id] = { n: 0, c: 0, rew: 0, kiedy: null }); r.n++; r.c = W.cycle;
  if (r.kiedy != null || u01(h32(RND.ZEMSTA, W.seed | 0, Q.id, r.n, 1)) >= ZEMSTA.szansa) return;
  const u = u01(h32(RND.ZEMSTA, W.seed | 0, Q.id, r.n, 2)); r.kiedy = W.cycle + Math.round((ZEMSTA.po[0] + (ZEMSTA.po[1] - ZEMSTA.po[0]) * u) * ZEMSTA.cps); }
const zemH = (W, n, k) => h32(RND.ZEMSTA, W.seed | 0, n, k, 7);
const ZEMROW = { id: 'rodzina', on: () => ZEMSTA.on && GANG.on, czas: ZEMSTA.czas * ZEMSTA.cps, r: ZEMSTA.r, rPieszo: ZEMSTA.rPieszo, kolor: ZEMSTA.kolor,
  bron: ZEMSTA.bron, sfx: 'horn',
  ludzi: (W, n) => 2 + (zemH(W, n, 1) % 2),   // (the brother-in-law and one or two mates)
  pieszo: (W, n) => u01(zemH(W, n, 2)) < ZEMSTA.pieszo,
  imie: (k, n) => (k ? 'Kolega ' + ZEMSTA.koledzy[(n + k) % ZEMSTA.koledzy.length] : ZEMSTA.szwagrowie[n % ZEMSTA.szwagrowie.length]),
  moze: (W, pid) => { const r = W.zemsta && W.zemsta.m[pid]; return !ZEMSTA.on ? 'zemsta wyłączona' : r && r.kiedy != null ? null : 'nikt z rodziny nie ma żalu'; },
  ile: (W, pid) => { const r = W.zemsta.m[pid]; return r.n - r.rew; },
  koniec: (W, L, why) => { const Z = zemOf(W), r = Z.m[L.kto]; Z.cE = W.cycle; if (r) { r.rew = r.n; r.kiedy = null; } },   // (any end: the family is done with him)
  tekst: {
    start: (L) => `${ZEMSTA.szwagrowie[L.n % ZEMSTA.szwagrowie.length]} z kolegami ${L.pie ? 'idzie' : 'jedzie'} po Ciebie — za szwagra, którego rozjechałeś. Dres, kij i spluwa w reklamówce.`,
    wyrownane: () => 'Rodzina wyrównała rachunki. Na pogrzebie powiedzą, że sam się prosiłeś.',
    zatrzymany: () => 'Policja zgarnęła Cię, zanim dopadł Cię szwagier. Poczeka pod komisariatem.',
    pokonani: () => 'Szwagier z kolegami leżą na asfalcie. Rodzina zrobi teraz dwa pogrzeby za jednym zamachem.',
    odpuscili: () => 'Szwagier odpuścił — wódka się grzeje, a stypa sama się nie wypije.', wyszedl: () => '' } };
GANG.rows.rodzina = ZEMROW; GANG.krzywdy.push(zemstaKrzywda);
function zemstaAuto(W, A, play) {   // mg_auto.js mgAutoStep → MGRZADKIE (the host, between steps): a grudge whose time came, the quiet after the last — the tape's op
  if (!ZEMSTA.on || !GANG.on || !W.zemsta || !MAPCAP.city) return; const Z = W.zemsta, s = ZEMSTA.cps, people = W.players.filter((Q) => !Q.bot);
  if (people.length > 1 && !ZEMSTA.siec) return;   // (alone only — a network game: the host's ZEMSTASIEC)
  if ((W.gang && W.gang.on && W.gang.on.st === 'on') || (Z.cE != null && W.cycle - Z.cE < ZEMSTA.odstep * s)) return;
  if ((typeof lgLive === 'function' && lgLive(W)) || (W.tryb && W.tryb.st === 'on')) return;
  for (const P of people) { const r = Z.m[P.id]; if (!r || r.kiedy == null || W.cycle < r.kiedy || P.dead > 0 || P.busted > 0) continue;
    play('zemsta.rodzina', { dla: P.id }); return; } }
MGRZADKIE.push(zemstaAuto);
const zemstaPub = (W) => (W.zemsta ? Object.keys(W.zemsta.m).length : 0);   // (the tests: how many players a family remembers)
onPlayerGone((W, id) => { if (W.zemsta) delete W.zemsta.m[id]; });   // (Z231)
Object.assign(OPS, {
  'zemsta.rodzina': { args: { dla: ['player', false] }, role: MG.who, cost: 0, cool: 23, show: (W, a) => 'zemsta rodziny',
    check: (W, a) => (!ZEMSTA.on || !GANG.on ? 'zemsta wyłączona' : W.gang && W.gang.on && W.gang.on.st === 'on' ? 'już trwa rewanż' : null),
    run: (W, a) => gangStart(W, a.dla, 'rodzina', ZEMROW) } });
REAKROWS.zemsta = { pri: 8, look: (W, M) => {   // mg_reakcje.js reakLook (a fresh one even at his first look — a scene starts with it): a family's revenge started — his word to the one they come for
  const L = W.gang && W.gang.on, n = L && L.row === 'rodzina' && L.st === 'on' ? L.n : 0; if (n && n !== M.zemsta && W.cycle - L.c0 <= REAK.swiezy * REAK.cps) M.pend.push({ k: 'zemsta', dla: L.kto, c: W.cycle }); M.zemsta = n || M.zemsta || 0; } }; if (!MG.kinds.includes('reak_zemsta')) MG.kinds.push('reak_zemsta');   // (mg.js mg.say: appended — a recorded tape plays as before)
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  reak_zemsta: ['{nick}, jedzie szwagier tego, coś go rozjechał. Dres trzy paski, a w reklamówce nie kiełbasa.',
    'Rodzina nieboszczyka cię szuka, {nick}. Szwagier już po trzeciej setce, więc celuje gorzej, ale bije mocniej.',
    '{nick}, zemsta rodu! Jak w Ogniem i Mieczem, tylko zamiast konia passat.',
    '{nick}, szwagier z kolegami po ciebie. Wujek radzi: albo uciekaj, albo przyjdź na stypę z kwiatami.'] });
