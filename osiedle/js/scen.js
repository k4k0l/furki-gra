// @furki rank=895 core
// @furki export=SCEN,scenOf,scenSay
// @furki switch=DOZYNKI url=dozynki default=on z=Z507 d=D2561 v=v281 — DOZYNKI=0: the harvest's people in the town's clothes p1–p6 under the road crew's orange vest (as v280)
// furki — Z315 „katalog scenariuszy” (MG2; Michał 19.12, Z310: „…ustawia np. stu NPC w rządkach na polu, a gracze już czekają, na swoich mapkach
// widzą wygenerowany znacznik obszaru zmodyfikowanego przez AI, pędzą tam i rozjeżdżają ludziki hurtowo! … kolumny NPC na wózkach … potrzebny
// jest katalog spreparowanych „scenariuszy”, czyli de facto trochę easter eggów a AI zna je wszystkie i stosuje”; docs/AGENTOWE-FURKI.md §6;
// PLAN-RAMY §3 D: „scenariusz mistrza gry to tymczasowe miejsce”; D383, D384, OWN). The catalog: places of the frame of places (venue.js
// VENUE.def) with their own small rules, started ONLY through the tape (tape.js): `scen.start {id, pod}` — the GM automat after a poll
// (poll.js), the host, a scene, later the model — and `scen.stop {n}`. A command carries only the catalog's id and a number: the place, its
// spots and its people come from the world and the command's seq (h32(RND.VENUE, seed, seq)), so a replay of the tape makes the same place
// without asking anyone again. Names fictional, humour dark (Michał 19.12: „To nie jest gra dla małych dzieci”).
//   zniwa    — „Żniwa u Kowalskiego”: 100 people in rows on a field (the village's, else a park, else any lot), bending to the hoe, 3 min;
//   parada   — „Parada wózków im. św. Zdzisława”: 16 in wheelchairs (objdef.js wozek) in a column along the pavements, 8 clapping at its start, 4 min;
//   wyscig   — „Wyścig o Złotą Felgę”: 4 sports cars on a straight street's start line, 10 on the kerbs, the finish 50–140 b on: the first
//              player who drives into it gets 500 points, 150 s;
//   awantura — „Awantura na targu u Grażyny”: three crates of melons, two sellers, eight customers — walk up on foot and the whole market goes
//              for you with its fists (brawl.js startBrawl), 2 min.
// slowa — the automat's keywords (poll.js pollHear: a chat line with one of them AND a wish word, POLL.chce → a poll „1 TAK · 2 NIE”; never a stem
// a chase says anyway — „ścigaj”, „kopać”, the review of zd), rozm — its size (AGENTOWE §8).
// show — the mark (view_venue.js: the corner map and the whole board, the legend line, the GPS arrow, a ring on the ground).
const SCEN = { ids: [], who: ['host', 'local', 'auto', 'agent'], cps: 23, near: 4 };
// Z507 (Michał 31.12: „Na dożynkach wszyscy na polu wyglądają jak ekipa remontowa”; v281i, D2561, OWN): the harvest's people in their own clothes —
// the outfits zn1–zn6 (view_stroje.js: linen shirts and straw hats, a red or green bodice with a kerchief, rakes), never the crew's vest
// (collide.js VESTLESS: dead in them too). Off: p1–p6, so dressed as the road crew (vestCol)
const SCENSTROJ = { on: typeof CITYSW === 'function' ? CITYSW('dozynki', typeof FURKI_DOZYNKI !== 'undefined' ? FURKI_DOZYNKI : true) : true,
  zniwa: ['zn1', 'zn2', 'zn3', 'zn4', 'zn5', 'zn6'], old: ['p2', 'p4', 'p5', 'p1', 'p6', 'p3'] };
function scenSay(W, lk, v) {   // the game master's line about a scenario (mg.js ring — the host's chat sends it to every guest), and the screens' message
  if (typeof MG !== 'undefined' && MG.on && typeof mgOut === 'function') mgOut(W, { at: W.cycle + 1, k: 'scen', lk, i: W.cycle, v });
  const L = (typeof PERSONY !== 'undefined' && PERSONY[MG.persona] && PERSONY[MG.persona].linie[lk]) || [''];
  event(W, 'door', L[W.cycle % L.length].replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m)).replace(/\{nick\}/g, 'ludzie')); }
const scenWhere = (I) => I.name || (MAPCAP.city && typeof evArea === 'function' && evArea(I.x, I.y) ? evArea(I.x, I.y).name : '') || 'niedaleko';
const scenOf = (id) => VENUE.defs[id] || null;
function scenDef(d) { const v = VENUE.def(d); SCEN.ids.push(v.id); return v; }
const scenStart = (W, I, d) => scenSay(W, 'scen_start', { co: d.show.legenda, gdzie: scenWhere(I) });
scenDef({ id: 'zniwa', rozm: 'L', slowa: ['kartofl', 'ziemniak', 'wykop', 'zniw', 'zboz'], area: { from: ['pola', 'parki', 'trawniki'], pick: 'poza_kadrem' },
  objects: [{ def: 'pieszy', n: 100, place: 'rzedy', anim: 'kopie', min: 30, cols: SCENSTROJ.on ? SCENSTROJ.zniwa : SCENSTROJ.old }], ttl: 180 * 23,
  show: { znak: 'kartofel', gps: true, legenda: 'Żniwa u Kowalskiego', kol: '#d9b23a' },
  rules: { start: scenStart, end: (W, I, d, why) => { const n = I.sp.length, k = I.dead.length;
    scenSay(W, why === 'czas' ? 'scen_zniwa_koniec' : 'scen_stop', { co: d.show.legenda, k, n, z: n - k }); } } });
scenDef({ id: 'parada', rozm: 'L', slowa: ['wozek', 'wozk', 'inwalid', 'emeryt', 'renta', 'parad'], area: { from: ['parki', 'trawniki'], pick: 'poza_kadrem' },
  objects: [{ def: 'wozek', n: 16, place: 'kolumna', min: 16 }, { def: 'pieszy', n: 8, place: 'tlum', r0: 1.6, r1: 3.2, min: 3 }], ttl: 240 * 23,
  show: { znak: 'kolo', gps: true, legenda: 'Parada wózków im. św. Zdzisława', kol: '#7cc6e8' },
  rules: { start: scenStart, end: (W, I, d, why) => scenSay(W, why === 'czas' ? 'scen_koniec' : 'scen_stop', { co: d.show.legenda, k: I.dead.length }) } });
scenDef({ id: 'wyscig', rozm: 'M', slowa: ['wyscig', 'drag', 'felg', 'rajd'], area: { from: ['ulice'], pick: 'poza_kadrem' },
  objects: [{ def: 'A', n: 4, place: 'linia_startu', min: 2 }, { def: 'pieszy', n: 10, place: 'pobocze', min: 4 }], ttl: 150 * 23,
  show: { znak: 'flaga', gps: true, legenda: 'Wyścig o Złotą Felgę', kol: '#ff7ae0' },
  rules: { start: scenStart, nagroda: { pkt: 500 }, tick: (W, I, d) => {   // the first player who drives into the finish (in a car, within 3 b) wins
    if (I.won != null || !I.fin) return; for (const P of W.players) { if (P.foot || !P.car || P.dead) continue;
      if (Math.hypot(P.car.st.x - I.fin[0], P.car.st.y - I.fin[1]) > 3) continue; I.won = P.id; venuePay(W, I, P, 'Złota Felga');
      scenSay(W, 'scen_wyscig_meta', { kto: typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id }); break; } },
  end: (W, I, d, why) => { if (I.won == null) scenSay(W, why === 'czas' ? 'scen_wyscig_nikt' : 'scen_stop', { co: d.show.legenda }); } } });
scenDef({ id: 'awantura', rozm: 'M', slowa: ['targ', 'bazar', 'arbuz', 'awantur', 'bojk', 'bitk', 'handl'], area: { from: ['targ', 'parki', 'trawniki'], pick: 'poza_kadrem' },
  objects: [{ def: 'crate', n: 3, place: 'stragan', side: 0, min: 2 }, { def: 'pieszy', n: 2, place: 'stragan', side: 1, cols: ['seller'], min: 1 },
    { def: 'pieszy', n: 8, place: 'tlum', r0: 1.2, r1: 3, min: 4 }], ttl: 120 * 23,
  show: { znak: 'piesc', gps: true, legenda: 'Awantura na targu u Grażyny', kol: '#e8634a' },
  rules: { start: scenStart, tick: (W, I) => {   // a player on foot within SCEN.near b of the stalls: the whole market goes for him, once
    if (I.boj || !I.mat) return; const P = W.players.find((Q) => Q.foot && !Q.dead && Math.hypot(Q.foot.x - I.x, Q.foot.y - I.y) < SCEN.near); if (!P) return;
    I.boj = W.cycle; for (const p of W.peds) if (p.ven === I.n && p.mode === 'crewman') startBrawl(W, p, P);
    scenSay(W, 'scen_awantura', { kto: typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id }); } } });
// the persona's words for the scenarios (every persona the same, until a persona says them its own way — mg_wujek.js PERSONY)
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) Object.assign(P.linie, {
  scen_start: ['Uwaga, ludzie! {co} — {gdzie}. Znacznik na mapie (M), strzałka prowadzi. Pędźcie!', 'Mistrz gry ogłasza: {co} ({gdzie}). Kto pierwszy, ten lepszy — znacznik na mapie.'],
  scen_koniec: ['Koniec: {co}. Ofiar: {k}. Rozejść się!', '{co} — zamknięte. Poległo {k}, reszta do domu.'],
  scen_stop: ['{co} — odwołane. Rozejść się, nie ma na co patrzeć.'],
  scen_zniwa_koniec: ['Żniwa skończone: z {n} chłopa w polu wróciło {z}. Kowalski liczy straty.', 'Koniec żniw. {k} z {n} zostało w bruździe — będzie lepszy plon za rok.'],
  scen_wyscig_meta: ['{kto} pierwszy na mecie — Złota Felga jego! +500 pkt.'], scen_wyscig_nikt: ['Nikt nie dojechał na metę. Złota Felga wraca do lombardu.'],
  scen_awantura: ['{kto} podszedł do straganu i się zaczęło: „Panie, te arbuzy to my sami hodowali!” — cały targ z pięściami.'] });
Object.assign(OPS, {   // the GM's hands (tape.js): the catalog's id and the poll's number — never a place, never text
  'scen.start': { args: { id: ['enum', () => SCEN.ids], pod: ['int', 0, 9999] }, role: SCEN.who, cost: 1, cool: 20 * 23,
    show: (W, a) => `scenariusz: ${VENUE.defs[a.id].show.legenda}`, check: (W, a) => venueCheck(W, a.id),
    run: (W, a, m) => { const r = venueStart(W, a.id, { seed: h32(RND.VENUE, W.seed | 0, m.seq), by: m.by, pod: a.pod }); return typeof r === 'string' ? r : null; } },
  'scen.stop': { args: { n: ['int', 1, 99999] }, role: SCEN.who, cost: 0, cool: 0, show: (W, a) => `koniec scenariusza ${a.n}`,
    check: (W, a) => { const I = venueOf(W, a.n); return I && I.st === 'on' ? null : 'nie trwa'; }, run: (W, a) => venueStop(W, a.n) } });
