// @furki rank=1098 core
// @furki export=TEL,telZlecenie,telOferta,telAuto,telText
// @furki switch=TEL url=tel default=on z=Z417 d=D1395 v=v271 — TEL=0: the uncle offers no job by phone (the orders only in a pizza car, a
// @furki switch=TEL — taxi and the services' vehicles, as v270; no row 'wujek' is ever made)
// furki — P8 „Telefon od wujka: zlecenia i plotki przychodzą jak SMS … wujek komentuje Twoje wyczyny” (docs/plan-2212.md, Michał 22.12 01:17
// „Przyjmuję też wszystkie twoje pomysły!”; zpamiec, D1395, OWN). The uncle's job by phone is ONE MORE ROW of the jobs (jobs.js JOBDEFS 'wujek',
// tel: true) — the same order (offered → taken → transit → done / failed), the same K, the same kerb rings, GPS arrow and bar (view_jobs.js,
// view_gps.js), the same pay: only where it comes from differs. No vehicle gives it (no planner's draw, no town driver takes it): the game
// master's automat (telAuto from mg_auto.js, at the host between steps) offers one to a player with no order, TEL.po after the start and then
// every TEL.co — the tape's op tel.zlecenie by 'auto' (a replay makes the same offer at the same step). The op makes the order (its pickup a
// building TEL.r b round him, by a hash of the seed and the step; its drop by the row's distances), marks it his (o.dla) and texts him: an SMS
// on the phone — „{nick}, kuzyn ma paczkę na (w) {skąd}. Zawieź na (do) {dokąd}, {zł} zł. Wsiądź w auto i wciśnij K.” K in any car takes it (jobs.js
// jobKey: a phone offer first); on foot K tells you to get in. Unanswered for the row's wait — it lapses. The uncle comments the end by SMS
// (the chronicle's 'zlecenie' / 'zlecenie_zle', kronika_zpamiec.js). In the network game the guest's frame carries his offer (jobs.js jobFrame).
const TEL = { on: CITYSW('tel', typeof FURKI_TEL !== 'undefined' ? FURKI_TEL : true), po: 90 * 23, co: 150 * 23, r: [6, 30], wait: 60 * 23, proby: 8 };   // (po, co, wait:
// steps; r: b — the pickup round the player)
Object.assign(RND, { TEL: 117 });   // (rnd.js: each purpose its own stream)
if (TEL.on) JOBDEFS.push({ id: 'wujek', name: 'zlecenie od wujka', veh: null, flag: 'telJob', tel: true, p: 0, gate: () => TEL.on, dist: [25, 80], base: 1400, perB: 30,
  pay: [60, 1.2], wait: TEL.wait, cargo: 'paczka', why: { karton: 'paczka wypadła na zakręcie', czas: 'za późno — kuzyn się wkurzył', wrak: 'auto zniszczone' },
  txt: { offer: '', take: 'odbierz paczkę od kuzyna', go: 'zawieź paczkę', got: 'paczka od kuzyna w bagażniku — zawieź ją', done: 'paczka u odbiorcy',
    fail: 'zlecenie wujka nieudane', wreck: 'auto zniszczone', quit: 'rezygnujesz — wujek się obraził', ring: ['KUZYN', 'ODBIORCA'] } });
const telDef = () => JOBDEFS.findIndex((d) => d.tel);
const telOferta = (W, pid) => (W.jobs ? W.jobs.list.find((o) => o.tel && o.dla === pid && o.st === 'offered') || null : null);   // his offer waiting
function telZlecenie(W, pid) {   // the op tel.zlecenie: an order of row 'wujek' for player pid → null or why (refused: nothing made)
  if (!TEL.on || !JOBS.on || !MAPCAP.jobs) return 'telefon wyłączony'; const P = playerById(W, pid), i = telDef();
  if (!P || P.bot || P.dead > 0 || P.busted > 0 || i < 0) return 'nie ma takiego gracza'; if (telOferta(W, pid)) return 'już ma ofertę';
  if (W.jobs && W.jobs.list.some((o) => o.by === pid && (o.st === 'taken' || o.st === 'transit'))) return 'ma zlecenie';
  const q = posOf(W, P), A = jobPlaces().addr.filter((a) => { const d = Math.hypot(a[0] - q.x, a[1] - q.y); return d >= TEL.r[0] && d <= TEL.r[1]; });
  const key = (a) => h32(RND.TEL, W.seed | 0, W.cycle, pid, Math.round(a[0] * 10) * 100003 + Math.round(a[1] * 10)); A.sort((a, b) => key(a) - key(b) || a[0] - b[0] || a[1] - b[1]);
  let o = null; for (let k = 0; !o && k < Math.min(TEL.proby, A.length); k++) o = jobMake(W, i, h32(RND.TEL, W.seed | 0, W.cycle, pid, k), W.cycle, { from: A[k] });
  if (!o) return 'brak adresu'; Object.assign(o, { tel: true, dla: pid, forced: true }); jobState(W).list.push(o);
  mgOut(W, { at: W.cycle + 1, k: 'sms', dla: pid, z: 'tel', i: o.id & 63, n: o.id, v: { skad: o.from.name, dokad: o.to.name, zl: o.pay, s: Math.round(o.lim / CPS) } });
  return null; }
const TELW = /^(dzielnica|centrum|brama)(\s|$)/;   // v274f (D1792): a place one is „w” / goes „do” (a district, the centre, a gate) — any other „na” (a street, a bridge…)
const telGdzie = (n, ruch) => `${TELW.test(n) ? (ruch ? 'do' : 'w') : 'na'} ${n}`;   // („na dzielnicy Stocznia” → „w dzielnicy Stocznia”, D1740 declines the name)
function telText(W, o) {   // the offer's SMS (mg.js mgText by MG.txt.sms) — from the line's own values: the guest gets its words from the host
  const v = o.v || {}, L = ['{nick}, kuzyn ma paczkę {wskad}. Zawieź {dodokad}, {zl} zł do ręki. Nie zaglądaj do środka. Wsiądź w auto i wciśnij K.',
    'Robota dla ciebie, {nick}: paczka, {skad} → {dokad}, {zl} zł. Masz {s} s. Wsiadaj w cokolwiek z kołami i K.',
    '{nick}, sąsiad potrzebuje kierowcy. Odbiór: {skad}, dowóz: {dokad}. {zl} zł. Pytań nie zadajemy. K w aucie.'];
  return kronFill(L[(o.i | 0) % L.length], { nick: kronNick(W, o.dla, 'wolacz') || GLOS.ty.wolacz, skad: v.skad || '?', dokad: v.dokad || '?',
    wskad: telGdzie(v.skad || '?', false), dodokad: telGdzie(v.dokad || '?', true), zl: v.zl | 0, s: v.s | 0 }); }
{ const base = MG.txt.sms; MG.txt.sms = (W, o) => (o.z === 'tel' ? telText(W, o) : base(W, o)); }   // (the offer is not a chronicle's text: not a GLOS.sms key)
function telAuto(W, A, play) {   // mg_auto.js mgAutoStep (the host, between steps): an idle player gets the uncle's job — the tape's tel.zlecenie by 'auto'
  if (!TEL.on || !JOBS.on || !MAPCAP.jobs || telDef() < 0 || W.cycle - A.c0 < TEL.po || (W.tryb && W.tryb.st === 'on')) return; const T = A.tel || (A.tel = {});
  for (const P of W.players) { if (P.bot || P.dead > 0 || P.busted > 0 || (P.wanted | 0) >= 3 || W.cycle - (T[P.id] ?? -1e9) < TEL.co) continue;
    if (telOferta(W, P.id) || (W.jobs && W.jobs.list.some((o) => o.by === P.id && (o.st === 'taken' || o.st === 'transit')))) continue;
    T[P.id] = W.cycle; play('tel.zlecenie', { dla: P.id }); return; } }
Object.assign(OPS, {
  'tel.zlecenie': { args: { dla: ['player', false] }, role: MG.who, cost: 0, cool: 23, show: (W, a) => `zlecenie od wujka dla ${typeof mgNick === 'function' ? mgNick(W, a.dla) : a.dla}`,
    check: (W, a) => (!TEL.on ? 'telefon wyłączony' : telOferta(W, a.dla) ? 'już ma ofertę' : null), run: (W, a) => telZlecenie(W, a.dla) } });
