// @furki rank=907 core
// @furki export=FORMY,formyStep,karaAuto,karaStart
// @furki switch=KULTURA url=kultura default=off z=Z318 d=D443 v=v246 — KULTURA=0: the uncle only talks (D253), nobody punished
// furki — Z318 MG5 „kary i przemiany” (AGENTOWE §5.2, §9; zmg5, D440–D445): `player.form` (objstep.js) — never the score; the uncle „pilnuje”
const FORMY = { ids: ['wozek', 'rozowe', 'ogon', 'zombie'], ttl: 60, bite: { r: 0.3, cool: 12 }, poll: ['f_rozowe', 'f_ogon', 'f_zombie', 'nie'],
  pilnuje: CITYSW('kultura', typeof FURKI_KULTURA !== 'undefined' ? FURKI_KULTURA : false),
  wozek: { nazwa: 'wózek', ikona: '♿' },
  rozowe: { nazwa: 'różowe', ikona: '♥', start: 'Kara MG: jesteś różowy ({s} s).', end: 'Różowe zeszło.' },
  ogon: { nazwa: 'ogon', ikona: '∿', start: 'Kara MG: masz ogon ({s} s). Merda.', end: 'Ogon odpadł.' },
  zombie: { nazwa: 'zombie', ikona: '☠', start: 'Kara MG: jesteś zombie ({s} s) — gryź, policja już jedzie.', end: 'Znowu żywy.', door: 'Zombie nie wsiada do auta.',
    train: 'Zombie nie wsiada do pociągu.' } };   // (train: v247, D459 — objstep.js objDoor at a train's door)
POLL.kary.push(...FORMY.poll.slice(0, 3));
OBJDEF.S.ruch.rodzaj[1].push('czlap');
{ const z = odefMake({ id: 'zombie', nazwa: 'zombie', wyglad: { baza: 'pieszy', postawa: 'stoi', rekwizyt: 'brak', kolory: ['#7fa35a'], skala: 1 },
  ruch: { rodzaj: 'czlap', vmax: 0.04, przysp: 0.004, skret: 9, kraweznik: 'tak' }, zachowanie: { mozg: 'kolumna', siec: 'chodnik', odstep: 0.6 },
  cechy: { panika: 0 }, cialo: { hp: 1, masa: 0.7, po_smierci: 'cialo' } }).def; OBJDEF.CAT.zombie = z; OBJDEF.byDig[z.dig] = z; }
function formyStep(W, P) {   // objstep.js stepObjs
  if (P.form.f !== 'zombie') return; if (!(P.wanted > 0) && !P.busted && P.form.why !== 'prosba') { raiseWanted(W, 1, 'zombie na ulicy', P); P.formW = 1; }   // (prosba:
  // a zombie he asked the uncle for — no police, mg_moc.js D918)
  const f = P.foot, B = FORMY.bite; if (!f || f.down > 0 || W.cycle < (P.form.bite || 0)) return; let p = null, d = B.r;
  for (const q of W.peds) { const e = Math.hypot(q.x - f.x, q.y - f.y); if (e < d && !FISTLESS.has(q.mode)) { d = e; p = q; } }
  if (!p) return; P.form.bite = W.cycle + B.cool; W.smears.push({ x0: f.x, y0: f.y, x1: p.x, y1: p.y, w: 0.09 }); if (W.smears.length > GORE.smears) W.smears.shift();
  kill(W, p, null, 'pieszy pogryziony przez zombie', undefined, false); scare(W, p.x, p.y); }   // (nobody's: no score)
function karaStart(W, Pl, o, play) {   // poll.js pollAuto: f_<form> won
  const no = formCheck(W, { dla: Pl.dla }); if (no) { play('poll.fail', { id: Pl.id, co: o, why: no === 'gracza nie ma' ? 'inne' : 'czeka' }); return; }
  play('player.form', { dla: Pl.dla, forma: o.slice(2), ttl: FORMY.ttl, powod: 'ankieta' }); }
function karaAuto(W, A, play) {   // mg_auto.js (the host): a swear's mark → form or poll
  if (!FORMY.pilnuje && PERSONY[MG.persona].kultura !== 'pilnuje') return; const K = W.mg && W.mg.kara, seen = A.kara || (A.kara = {}); if (!K) return;
  for (const id of Object.keys(K)) { const k = K[id], dla = +id; if (seen[id] === k.c) continue;
    if (formCheck(W, { dla }) || W.cycle - k.c > POLL.stary) { seen[id] = k.c; continue; }
    const voters = W.players.filter((Q) => !Q.bot && Q.id !== dla).length;
    if (!voters) { seen[id] = k.c; play('player.form', { dla, forma: k.forma, ttl: FORMY.ttl, powod: 'bluzg' }); continue; }
    if ((W.poll && (W.poll.st === 'open' || W.cycle < (W.poll.res ? W.poll.res.c : W.poll.end) + POLL.anim)) || (W.tapeSt && W.tapeSt.cool['auto poll.open'] > W.cycle)) continue;
    const [o1, o2, o3, o4] = FORMY.poll, m = play('poll.open', { id: (W.poll ? W.poll.id : 0) + 1, o1, o2, o3, o4, sek: POLL.sek, dla });
    if (m && m.seq) seen[id] = k.c; return; } }
for (const P of Object.values(PERSONY)) Object.assign(P.linie, { ankieta_kara: ['Ukarać {nick} za język? {lista}. {s} s, {nick} nie głosuje.'] });
