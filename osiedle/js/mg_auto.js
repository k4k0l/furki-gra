// @furki rank=887 core
// @furki export=MGAUTOHOOK,MGRZADKIE,RZADKIESTEP,mgNorm,mgBluzg,mgProsba,mgAutoOf,mgHear,mgAutoStep,mgPick,mgZaczep
// furki — Z313 (D290, D292; AGENTOWE v2 §2, §5.2): the MG-automat — the game master without any model. It runs at the host only and OUTSIDE
// the step (the page calls mgAutoStep between steps, a test between ticks — never tick itself); it reads the chat lines it heard (mgHear) and
// the world, and plays the tape's ops of mg.js as the author 'auto' — so everything it does is a command the host checks, runs at the next
// step and records (rec.js cmds): a replay of the tape says the same without this file. Its own memory (who it greeted, the lines heard, its
// clock) sits beside the world (a WeakMap, not in W). Choices from its own stream h32(RND.MG, seed, k) — never Math.random, never W.R.
// Swears (D253): the persona's stems and words after mgNorm — lower case, no Polish marks, digits read as letters (k0rw4), letters said once
// (kurrrwa), zero-width and joiners dropped, single letters spelled apart joined back (k u r w a, k.u.r.w.a).
// v275w (D2055): the page's hush, a hook only — view_nowy.js sets it (cisza — a newcomer's tutorial runs; trzyma — that op waits then);
// headless and on a ?test page nothing sets it: never held (as before — the core calls no view function, z232_manifest)
const MGAUTOHOOK = { cisza: null, trzyma: null };
const MGRZADKIE = [], RZADKIESTEP = [];   // v281l (Z514, D2611): the town's rare happenings — each module pushes its look (W, A, play) here (zemsta.js, pijak.js, mewy.js);
// RZADKIESTEP — their part of the step (sim.js tick, after the police: the drunk's end, the gulls' raid), each with its own switch
const MGAUTO = new WeakMap(), MGLEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's' };   // (not ! nor |: „k0rw4!” is a shout)
function mgNorm(s) {   // any text → words of plain letters (a–z), repeats said once
  let t = typeof s === 'string' ? s.slice(0, 2000) : ''; t = t.toLowerCase().replace(/[\u200b-\u200f\u2060-\u2064\ufeff\u00ad]/g, '');
  t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[013457@$8]/g, (c) => MGLEET[c] || c);
  const w = t.replace(/[^a-z]+/g, ' ').replace(/([a-z])\1+/g, '$1').trim().split(' ').filter(Boolean), out = [];
  for (let i = 0; i < w.length; i++) { if (w[i].length === 1 && w[i + 1] && w[i + 1].length === 1) { let j = i, s1 = '';   // (spelled apart)
    while (j < w.length && w[j].length === 1) s1 += w[j++]; out.push(s1.replace(/([a-z])\1+/g, '$1')); i = j - 1; } else out.push(w[i]); }
  return out; }
function mgBluzg(text, P = PERSONY[MG.persona]) {   // a swear in the line?
  return mgNorm(text).some((w) => P.rdzenie.some((r) => w.includes(r)) || P.slowa.includes(w)); }
function mgProsba(text, P = PERSONY[MG.persona]) {   // a joke asked for → { o: a topic word or null }, else null
  const w = mgNorm(text), i = w.findIndex((x) => P.prosby.some((p) => x.startsWith(p))); if (i < 0) return null;
  const k = w.indexOf('o', i); return { o: k >= 0 && w[k + 1] && w[k + 1].length > 2 ? w[k + 1] : null }; }
const mgAutoOf = (W) => { let A = MGAUTO.get(W); if (!A) MGAUTO.set(W, (A = { k: 0, inbox: [], hi: {}, c0: W.cycle, act: W.cycle, joke: -1e9, odp: -1e9 })); return A; };
function mgHear(W, line) { const A = mgAutoOf(W); if (line && line.who === 'gracz' && A.inbox.length < 32) A.inbox.push(line); }   // (from the chat)
const mgRnd = (W, A, n) => (n > 0 ? h32(RND.MG, W.seed | 0, ++A.k) % n : 0);
function mgCtx(W, P) {   // cheap context words for the joke's tag: in a car, the police after you, the board, a wedding nearby
  const c = []; if (P && !P.foot) c.push('motoryzacja'); if (P && (P.wanted || W.wanted) > 0) c.push('policja');
  if (MAPCAP.beach) c.push('zatoka'); if (MAPCAP.farm || MAPCAP.rural) c.push('baca');   // (v239: by the board's capabilities, not its id — z233's ratchet)
  if (W.cityEvents && W.cityEvents.list.some((e) => e.def === 'wesele' || e.id === 'wesele')) c.push('wesele'); return c; }
function mgPick(W, A, P, topic) {   // a joke not told yet: the topic's (tag or text), else the context's, else any — by the automat's stream
  const used = new Set(W.mg ? W.mg.used : []), free = SUCHARY.map((_, j) => j).filter((j) => !used.has(j)); if (!free.length) return -1;
  const tag = (j) => mgNorm(SUCHARY[j][1]).join(' '), has = (j, w) => tag(j).includes(w) || mgNorm(SUCHARY[j][2] + ' ' + SUCHARY[j][3]).some((x) => x.startsWith(w));
  const t = topic ? mgNorm(topic)[0] : null, by = t ? free.filter((j) => has(j, t.slice(0, Math.max(4, t.length - 2)))) : [];
  const cx = mgCtx(W, P).map((w) => mgNorm(w)[0]), byc = by.length ? by : free.filter((j) => cx.some((w) => tag(j).includes(w)));
  const L = by.length ? by : byc.length && mgRnd(W, A, 3) ? byc : free; return L[mgRnd(W, A, L.length)]; }
function mgAutoStep(W, send) {   // one look: greetings, the lines heard, a joke in a quiet moment → the commands it played ([{op, a}])
  if (!MG.on || !W || !W.players) return []; if (typeof mgSync === 'function') mgSync(W); const A = mgAutoOf(W), P = PERSONY[MG.persona], D = P.dowcipy, s = MG.cps, out = [];
  const telling = () => W.mg && W.mg.joke && W.cycle < W.mg.joke.end, people = W.players.filter((Q) => !Q.bot);
  const H = MGAUTOHOOK, hush = typeof H.cisza === 'function' && !!H.cisza();   // v275h (D1945): a newcomer's tutorial on this page (view_nowy.js; never headless)
  const play = (op, a, by) => { if (hush && typeof H.trzyma === 'function' && H.trzyma(op, people.length)) return null;   // (D1945: his poll, scenario, bounty, job by phone — later)
    const m = send(op, a, by); if (m && m.seq) { out.push({ op, a }); A.act = W.cycle; } return m; };   // (by: 'agent' — the model, zmg34)
  if (typeof personaAuto === 'function') personaAuto(W, A, play);   // v285g (D3011): the host's chosen game master — before the greetings (mg_persony.js)
  if (W.cycle - A.c0 >= 2 * s) for (const Q of people) if (!A.hi[Q.id]) { A.hi[Q.id] = 1;
    if (play('mg.say', { k: Q === W.players[0] ? 'witaj' : 'gosc', i: mgRnd(W, A, 64), dla: Q.id }) && A.hiAt == null) A.hiAt = W.cycle; }
  if (A.later && A.later.length && !telling() && !(typeof mocWait === 'function' && mocWait())) A.inbox.unshift(...A.later.splice(0));   // Z456 (D914): kept
  // requests (a joke told, the model thinking) — now, before the new lines
  for (let L of A.inbox.splice(0)) { const Q = W.players.find((X) => X.id === L.from); if (!Q) continue;
    if (typeof kartyHear === 'function' && kartyHear(W, L, Q, send)) continue;   // Z320 (zmg7, D447): „/karta N”, „/kup”, „/dzielnica” — karty.js
    if (typeof genHear === 'function' && genHear(W, L, Q, send)) continue;   // Z321 (z321, D467): „/wymyśl” — the automat composes a scenario, gen.js
    if (mgBluzg(L.text, P)) { play('mg.warn', { dla: Q.id, i: mgRnd(W, A, 64) });   // (v281j D2590: the ladder's step, then a request in it still goes — „daj mi kurwa wyrzutnię”)
      const czy = typeof regBezBluzgu === 'function' ? regBezBluzgu(W, L.text, Q, P) : null; if (!czy) continue; L = { ...L, text: czy }; }
    const moc = typeof MOC === 'object' && MOC.on && typeof mocDoMnie === 'function', pr = mgProsba(L.text, P);   // round 2 (D960): MGMOC — only a line said
    const toMe = people.length < 2 || (moc ? mocDoMnie(W, L.text, Q) : /wuj/.test(mgNorm(L.text).join(' ')));   // TO him („wujku…”, „MG:”) or a bare command („zrób noc”)
    if (pr && toMe) { if (telling()) { play('mg.say', { k: 'czekaj', i: mgRnd(W, A, 64), dla: Q.id }); continue; }
      const j = mgPick(W, A, Q, pr.o); if (j < 0) play('mg.say', { k: 'koniec', i: mgRnd(W, A, 64), dla: Q.id });
      else if (play('mg.joke', { j, z: 1, dla: Q.id })) A.joke = W.cycle; continue; }
    if (toMe && typeof mocLater === 'function' && mocLater(W, A, L, telling())) continue;   // Z456 (D914): kept, not dropped (mg_moc.js)
    if (toMe && typeof mocHear === 'function' && mocHear(W, A, L, Q, play)) continue;   // Z458 (D913): „pomoc”; no model to ask now — the parser's request
    if (typeof mgmLine === 'function' && mgmLine(W, A, L, toMe && !telling())) continue;   // Z317 (zmg34): the host's model answers it (mg_model.js)
    if (toMe && W.cycle - A.odp >= D.odp * s && !telling()) { A.odp = W.cycle; play('mg.say', { k: 'odp', i: mgRnd(W, A, 64), dla: Q.id }); } }
  if (typeof korekAuto === 'function') korekAuto(W, A, play, telling);   // Z335 (D346): the fact „korek na moście” — one line per fact id (korek.js)
  if (typeof pollAuto === 'function') pollAuto(W, A, play);   // Z314 (zd, D386): the poll — open what was asked, close it, start the winner
  if (typeof karaAuto === 'function') karaAuto(W, A, play);   // Z318 (D443): „wujek pilnuje” (formy.js)
  if (typeof mocAuto === 'function') mocAuto(W, A, play);   // Z458 (D918): his weather gives way to the clock after 5 min (mg_moc.js)
  if (typeof tempoAuto === 'function') tempoAuto(W, A, play, telling);   // Z316, Z317 (zmg34): facts, the pace, the initiative, the model's answers
  if (typeof kronAuto === 'function') kronAuto(W, A, play);   // M9 (zkron, D680–D683): badges, the uncle's texts, settled chains (kronika.js)
  if (!hush && typeof lgAuto === 'function') lgAuto(W, A, play);   // P3 (zsz1, D743): „wujek wyznacza nagrodę za lidera” — the bounty on the leader (list_gonczy.js)
  if (!hush && typeof telAuto === 'function') telAuto(W, A, play);   // P8 (zpamiec, D1395): the uncle's job by phone to an idle player (telefon.js)
  if (!hush && typeof gangAuto === 'function') gangAuto(W, A, play);   // P9 (zpamiec, D1397): a district's boys come for the one who killed theirs (gang.js)
  if (!hush) for (const f of MGRZADKIE) f(W, A, play);   // v281l (Z514, D2611): the family's revenge, a drunk driver, the gulls' raid — their own rows
  if (typeof kartyAuto === 'function') kartyAuto(W, A, send);   // Z320 (zmg7, D446): tokens, draws, rent, dues — bookkeeping, not the uncle's act (send, not play)
  if (typeof dachAuto === 'function') dachAuto(W, A, play, telling);   // Z519 (D2696): the uncle on the roofs — the fire escapes, the loot, the falls (dachy.js)
  mgZaczep(W, A, play, telling, people);   // v273e (D1661): the first taunt ~20 s in — before the pace's first poll (90 s)
  if (typeof reakAuto === 'function') reakAuto(W, A, play, telling);   // v274i (D1820): his word on the game's new things — tyres, tunnels, the convoy (mg_reakcje.js)
  if (typeof glosAuto === 'function') glosAuto(W, A, play, telling);   // v285g (D3019): his answer to the stand — never its intent (mg_trybuna.js)
  const calm = !people.some((Q) => (Q.wanted || 0) > 0) && !(W.wanted > 0) && !telling();
  if (calm && W.cycle - A.c0 >= D.start * s && W.cycle - A.act >= D.cisza * s && W.cycle - A.joke >= D.odstep * s) { A.joke = W.cycle;
    const j = mgPick(W, A, W.players[0], null); if (j >= 0) play('mg.joke', { j, z: 1 }); }
  return out; }
MG.kinds.push('zaczep');   // (mg.js mg.say: appended — a recorded tape plays as before)
function mgZaczep(W, A, play, telling, people) {   // v273e (D1661, the caller's leftover: „the uncle first speaks at about 1:30 — too late”): his first
  // taunt, once a world, D.zaczep s after he started looking — his own words (linie.zaczep), never the model's; it waits for a quiet moment (no
  // joke being told, no poll open, no call to the host's model out, D.zaczepGap s since his last act — the steps' clock, W.cycle) and is dropped
  // when he already spoke after the greeting (a reply, a job, the model's line: that was the first contact)
  const D = PERSONY[MG.persona].dowcipy, s = MG.cps; if (A.zacz || !D.zaczep || !people.length || W.cycle - A.c0 < D.zaczep * s) return;
  if (A.hiAt != null && A.act > A.hiAt) { A.zacz = 1; return; }
  if (telling() || (W.poll && W.poll.st === 'open') || W.cycle - A.act < D.zaczepGap * s || (typeof mgmBusy === 'function' && mgmBusy())) return;
  A.zacz = 1; play('mg.say', { k: 'zaczep', i: mgRnd(W, A, 64), dla: people[0].id }); }
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { const A = MGAUTO.get(W); if (A) delete A.hi[id]; });   // Z231 (D422): greeted — forgotten
