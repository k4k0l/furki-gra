// @furki rank=855 core
// @furki export=JOBPO,stepJobPo,jobPoEnd,jobPoHint,jobPoTxt
// @furki switch=JOBPO url=jobpo default=on z=Z293 d=D1930 v=v275 — JOBPO=0: an order past its time just fails (za późno), an offer nobody took lapses unsaid (jobs.js, as v274)
// @furki phase=stepJobPo | F6 ruch uliczny i służby | miasto | Z293 (D1930): wyścig gracza z kurierem konkurencji, który przejął jego zlecenie po terminie — połowa stawki (P.money)
// furki — Z293 (18.12, PR #6 §7/§8: „po terminie zamknięcie starego zlecenia lub przejęcie przez NPC”; v275e, D1930, OWN). The order's
// second rule, on the same lifecycle (jobs.js: offered → taken → transit → done / failed). jobs.js jobEnd calls jobPoEnd as its last line
// (the order's end written — before the list's trim can drop it), the race's step runs after the jobs' (sim.js tick, F6, stepJobPo):
// (1) a player's order of a row with a vehicle (the pizza; not a fare, a service's call nor the uncle's parcel — they have their own ends)
//     failed 'czas' (out of time): the customer texts him (a feed line, funny-brutal, picked by the order's seed — no world stream) and a
//     RIVAL courier takes it over: a town driver of the row (jobs.js jobUnit — born out of everyone's sight, the same two legs: the pizzeria,
//     then the customer) — the same order, the same id, now by 'npc', its clock anew. The player may still race him (o.gr): in a car he
//     picks the pizza up at the pizzeria's kerb (if he had not), then stops at the customer's kerb first — paid half the pay, the rival
//     drives off as traffic (his order 'done', why 'ubiegl'). The rival first: „konkurencja dowiozła pierwsza” and the race is over. The
//     rival out of it (a wreck, stuck, out of time, pulled out of his car): the order is the player's again, a last chance (no second
//     takeover). No rival to be had (no kerb out of sight, the row's drivers all out): the old order closes cleanly, the SMS says so.
// (2) an offer nobody took in time ('nikt'): the customer withdraws it — a line to each player sitting in a vehicle of that role.
// The guest's copy carries no race (jobs.js jobFrame: his own order only) — he gets the lines; the bar's race text is the host's (jobPoHint).
const JOBPO = { on: CITYSW('jobpo', typeof FURKI_JOBPO !== 'undefined' ? FURKI_JOBPO : true), half: 0.5 };
const jobPoTxt = {   // the customer's words, by the order's seed (h32 of it: the same order, the same words)
  czas: ['„Pizza miała być ciepła, a nie archeologiczna. Zamówiłem u konkurencji.”', '„Czekam tak długo, że zgłodniałem dwa razy. Biorę innego kuriera.”',
    '„Moja babcia doniosłaby szybciej, a leży na cmentarzu od 1997.”', '„Kurier konkurencji już jedzie. Ty możesz jechać do diabła.”'],
  zamkniete: ['„Nie przyjeżdżaj już. Zjadłem tapetę.”', '„Anuluję. I wystawiam ci jedną gwiazdkę, tylko dlatego, że zera nie ma.”'],
  wycofane: ['„Już nie trzeba, zjedliśmy parówki.”', '„Odwołuję. Teściowa przyszła z bigosem.”', '„Nieaktualne. Głód minął, została tylko nienawiść.”'],
  wygral: ['„No proszę, jednak żyjesz. Masz połowę, za upór.”', '„Ten drugi utknął na światłach. Bierz połowę i znikaj.”'],
  przegral: ['„Ten drugi był szybszy i miał czapkę. Ciebie nie znam.”', '„Już jem. Twoją możesz zjeść sam, na pocieszenie.”'] };
const jobPoSay = (o, k, n = 0) => { const L = jobPoTxt[k]; return L[h32(RND.JOB, o.seed | 0, 77 + n) % L.length]; };
const jobPoRow = (d) => !!d.veh && !d.pax && !d.zrodlo && !d.tel;   // (a row with a vehicle of its own: the pizza)
function jobPoTake(W, o, P) {   // the player's order out of time: a rival takes it over → true; none to be had → false (the order stays failed)
  const d = jobDef(o); if (W.veh.filter((V) => V.job && V.svc && V.svc.job && V.id === d.veh).length >= JOBS.npc) return false;
  const V = jobUnit(W, o); if (!V) return false; W.veh.push(V);
  o.gr = { id: P.id, st: o.tLoad != null ? 'transit' : 'taken', uid: P.car ? P.car.uid ?? null : null, hold: 0, dmg: P.car ? P.car.dmg || 0 : 0 };
  Object.assign(o, { st: 'taken', by: 'npc', tTake: W.cycle, tLoad: null, c1: null, why: null, dmg: 0, hold: 0, off: null, po: 1 }); return true; }
function jobPoBack(W, o, P) {   // the rival is out of it: the order is the player's again (a last chance — no second takeover)
  const g = o.gr; o.gr = null; const V = jobVeh(W, o); if (V) jobFree(W, o, V, true); if (!P || P.foot || !P.car || P.car.state === 'wreck') return;
  Object.assign(o, { st: g.st, by: P.id, tTake: W.cycle, tLoad: g.st === 'transit' ? W.cycle : null, c1: null, why: null, dmg: P.car.dmg || 0, hold: 0, off: null, paid: null });
  P.car.job = o.id; event(W, 'pick', `konkurencja wypadła z gry — klient czeka dalej na ciebie, ostatnia szansa: ${(g.st === 'taken' ? o.from : o.to).name}`, P.id); }
function jobPoEnd(W, o, end, why) {   // jobs.js jobEnd, its last line: an order just ended (its state written) — the takeover, the withdrawn offer, a race's end
  const J = jobState(W); if (!JOBPO.on || J.guest) return; const d = jobDef(o);
  if (o.gr) { const P = playerById(W, o.gr.id);   // the rival's order ended while the player races him
    if (o.st === 'done') { o.gr = null; if (P && o.paid !== P.id) event(W, 'door', `konkurencja dowiozła pierwsza — klient: ${jobPoSay(o, 'przegral')}`, P.id); }
    else jobPoBack(W, o, P); return; }   // (failed: a wreck, out of time; back to offered: the rival pulled out of his car or lost)
  if (o.st !== 'failed' || !jobPoRow(d)) return;
  if (why === 'czas' && typeof o.by === 'number') { const P = playerById(W, o.by); if (!P || P.id !== o.by) return;
    if (!o.po && jobPoTake(W, o, P)) event(W, 'door', `SMS od klienta: ${jobPoSay(o, 'czas')} — kurier konkurencji przejął zlecenie; dowieź pierwszy, a dostaniesz połowę`, P.id);
    else event(W, 'door', `SMS od klienta: ${jobPoSay(o, 'zamkniete')} — zlecenie zamknięte`, P.id); }
  else if (why === 'nikt') for (const P of W.players) if (!P.foot && P.car && jobRole(P.car) === d) event(W, 'door', `zlecenie ${o.id} wycofane — klient: ${jobPoSay(o, 'wycofane')}`, P.id); }
function stepJobPo(W) {   // sim.js tick, right after stepJobs: the player racing the rival, every step
  const J = jobState(W); if (J.guest) return;
  for (const o of J.list) { const g = o.gr; if (!g || (o.st !== 'taken' && o.st !== 'transit')) continue; const P = playerById(W, g.id);
    if (!P || P.id !== g.id || P.dead || P.busted || P.foot || !P.car || P.car.state === 'wreck') { o.gr = null; continue; }   // (he gave the race up)
    const V = P.car; if (g.st === 'transit' && (V.uid ?? null) !== g.uid) { o.gr = null; continue; }   // (the pizza stayed in the other car)
    if (V.dmg - g.dmg > JOBS.knock && g.st === 'transit') { o.gr = null; jobBox(W, o, V); event(W, 'door', 'karton wypadł — konkurencja wygrywa walkowerem', P.id); continue; }
    g.dmg = V.dmg; const L = g.st === 'taken' ? o.from : o.to, at = Math.hypot(V.st.x - L.x, V.st.y - L.y) < JOBS.reach && Math.abs(V.st.v) < JOBS.stopV;
    g.hold = at ? g.hold + 1 : 0; if (g.hold < JOBS.hold) continue; g.hold = 0;
    if (g.st === 'taken') { g.st = 'transit'; g.uid = V.uid ?? null; event(W, 'pick', `pizza odebrana — wyprzedź konkurencję: ${o.to.name}`, P.id); continue; }
    const zl = Math.round(o.pay * JOBPO.half); o.paid = P.id; P.money = (P.money || 0) + zl; J.paid += zl; W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id });
    event(W, 'pick', `dowiozłeś przed konkurencją — klient: ${jobPoSay(o, 'wygral')} +${zl} zł`, P.id); o.gr = null; jobEnd(W, o, 'done', 'ubiegl'); } }
function jobPoHint(W, P) {   // jobs.js jobHint: the bar's text while he races the rival — null: no race
  const o = JOBPO.on && W.jobs && !W.jobs.guest ? W.jobs.list.find((q) => q.gr && q.gr.id === P.id) : null; if (!o) return null;
  const L = o.gr.st === 'taken' ? o.from : o.to; return `wyścig z konkurencją: ${o.gr.st === 'taken' ? 'odbierz pizzę' : 'dowieź pizzę'} — ${L.name} · połowa stawki`; }
