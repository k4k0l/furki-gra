// @furki rank=1900 view
// furki — Z260 (17.12, OWN; the newcomer's play-through, docs/play-2026-12-17.md finding 1, D192): what the game says to you, on the picture.
// The game's messages (W.events) went only to the sandbox's side panel (ui.js logFill), which the full-screen game hides: a newcomer never saw
// „Za daleko od pojazdu.”, why the police came, „wal SPACJĘ”, his release at POLICJA. Here a strip of at most three lines over the bottom HUD,
// each fading after a few seconds — only the lines meant for the player (msgText: addressed to him, or in a game of one person said to „you”),
// cleaned of the sandbox's work tags („(Z124)”, „(założenie)”, „(S5)”, „(jak w oryginale)”) and of measurements („uderzenie 0,41”, „przy 0,12
// bl/c”). Per viewer: a split screen's half and a network guest show their own (eventsFor; the host marks a guest's own lines, town.mjs).
// hudLayout lays the bottom out together — the left column (weapon, courier, health, the job's bar), the radio's news box (radio_news.js), the
// corner map (view_minimap.js) and this strip — so none covers another. The beach's cue (finding 4): stuck in the sand, a line saying so.
// View layer only: reads W, never writes it (the network page loads it too: every view_*.js).
const MSGS = { n: 3, life: 5200, fade: 900, stale: 3, wrap: 2, keep: 160, per: new Map() };   // n lines, life/fade ms, stale s: older when first seen — not shown
const MSGYOU = /(^|[^\p{L}])(cię|ciebie|tobą|tobie|twoj\p{L}*|twój|jesteś)(?!\p{L})|\p{L}{2,}(sz|eś)(?!\p{L})/iu;   // „you”: wsiadasz, zeszłeś, cię
const MSGALL = /ARESZTOWANY|GOL!|\bfrag\b|policja widziała|^policja: /;   // said to everybody and worth everybody's screen
const MSGWORK = /\s*\((?:[^()]*?(?:założ|oryginal|\b[ZSKD]\d+\b|\bMP\d|\bAI-|\bF\d+\b))[^()]*\)/giu;   // a work tag in brackets
// v275h (D1953; D1920 item 10, the newcomer's probe 29.12: „skrzynka 91 bl”, „żniwa u kowalskiego 279 bl” — „bl” is the code's block, a player
// reads metres): a distance the player reads in metres by the speedometer's own scale (km/h = b/step × 300 at 23 steps/s → 1 b ≈ 3.6 m), from
// 1 km in km. ODL.on false: „91 bl” as v275. The game's units (b) stay — only the words on the screen change
const ODL = { on: true, m: 300 / (23 * 3.6) };
function odlTxt(b) {   // pure: a distance in blocks → the player's words („330 m”, „1,2 km”)
  if (!ODL.on) return `${Math.round(b)} bl`; const m = Math.max(0, b) * ODL.m; if (m >= 995) return `${(Math.round(m / 100) / 10).toFixed(1).replace('.', ',')} km`;
  return `${m < 10 ? Math.max(1, Math.round(m)) : m < 50 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10} m`; }
const MSGAUTO = { on: true, nazwy: { wolne: 'powolne' } };   // v275h (D1953): „C · wolne — napęd na przód” → „powolne auto — napęd na przód” (off: as v275)
function msgClean(text) {   // pure: a line as the player reads it, or null (a measurement for the sandbox, nothing left)
  let s = String(text == null ? '' : text).replace(MSGWORK, '');
  if (/uderzenie \d|odbicie \d/.test(s)) return null;   // (collide.js: a wall hit's numbers)
  s = s.replace(/ \(zdrowie \d+\)/, '');   // v275f (D1923): brawl.js's punch line with the health in it never repeated — the strip stood full of it (×N now; the bar shows the health)
  s = s.replace(/\s*przy \d+(?:,\d+)?(?:\s*bl\/c(?:ykl)?)?/g, '').replace(/\s*\((?:\d+,\d+|\d+%)\)/g, '');   // „przy 0,12 bl/c”, „(0,123)”, „(55%)”
  if (MSGPOJ.on) s = msgPoj(s);   // v277a (D2173): a vehicle named by its type's first word — its whole name, the verb by its gender
  if (MSGAUTO.on) s = s.replace(/^[A-D] · (\p{L}+) — /u, (m, w) => `${MSGAUTO.nazwy[w] || w} auto — `).replace(/^[A-D](?: \(jak [A-D]\))? — /, 'auto — ');   // D1953: at the start
  if (MSGPOJ.on) s = s.replace(/: [A-D] · (\p{L}+)$/u, (m, w) => `: ${MSGAUTO.nazwy[w] || w} auto`);   // (D2173: „wsiadasz: sportowe” → „wsiadasz: sportowe auto”)
  s = s.replace(/: [A-D] · /g, ': ').replace(/: [A-D](?: \(jak [A-D]\))?$/, ': auto');   // the vehicle's class letter (model.js names)
  s = s.replace(/\s+([,.!])/g, '$1').replace(/(?<!\d)\s+:/g, ':').replace(/\s{2,}/g, ' ').replace(/[,:]\s*$/, '').trim();
  return s && !/\d,\d{2,}/.test(s) ? s : null; }
// Z265 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „the strip says »poszukiwanie 0 → 1«” — a debug trace, not a word to
// the player): police.js's wanted lines said in the player's words — „Policja Cię szuka (2 gwiazdki): świadek zgłosił zabójstwo”, „Policja szuka Cię
// słabiej (1 gwiazdka): zgubiłeś policję”, „Policja przestała Cię szukać: …”; the respray's „poszukiwanie 0” too. MSGWANT.on false: v231's lines.
const MSGWANT = { on: true };
const msgStars = (n) => `${n} ${n === 1 ? 'gwiazdka' : n >= 2 && n <= 4 ? 'gwiazdki' : 'gwiazdek'}`;   // pure: 1 gwiazdka, 2–4 gwiazdki, 5 gwiazdek
function msgWanted(s) {   // pure: a cleaned line → the same in the player's words (a line that is not a wanted level's: as it was)
  if (!MSGWANT.on) return s; const m = /^poszukiwanie (\d+) → (\d+)(?:: (.+))?$/.exec(s);
  if (m) { const a = +m[1], b = +m[2], why = m[3] ? `: ${m[3]}` : '';
    return b > a ? `Policja Cię szuka (${msgStars(b)})${why}` : b > 0 ? `Policja szuka Cię słabiej (${msgStars(b)})${why}` : `Policja przestała Cię szukać${why}`; }
  return s.replace(/, poszukiwanie 0$/, ' — policja przestała Cię szukać'); }
function msgText(e, P, solo) {   // pure: what player P reads of event e (null: not for his screen); solo — one person plays (bots do not count)
  if (!e || !P) return null; const s0 = msgClean(e.text); if (!s0) return null; const s = msgWanted(s0);   // (Z265: the wanted lines worded)
  if (typeof nowyFeed === 'function' && !nowyFeed(s)) return null;   // v275h (D1945): a hook's line (the convoy, a bounty, a ringing booth) not while a newcomer's tutorial runs
  if (e.to != null) return e.to === P.id ? s : null;   // addressed to him (or to another)
  if (MSGALL.test(s)) return s === `${P.name || 'gracz ' + P.id} — ARESZTOWANY` ? null : s;   // (his own arrest he is told by name already)
  return solo && MSGYOU.test(s) ? s : null; }   // (said to „you” to the whole room: only where „you” can be one person)
// ---- Z264 (18.12, own — the night audit of v230, docs: ~/.cache/furki-wt/audit-v230.md): the death banner's line and the swimmer's line
// The banner (view_hud.js) showed the sandbox's cause as written — „Twoje auto wybuchło (śmierć w aucie: założenie)” in a tank; a network guest,
// who gets no deathCause, no banner at all. A swimmer read nothing (the splash's line is said to nobody) and drowned after SWIM.max steps.
const MSGNOTDEAD = /ARESZTOWANY|— frag|wyciągnął|wyrwał|kierowca trafiony|GOL!|pali się|się pali/;   // a 'kill' line that is not his death
const VEHPOSS = { m: 'Twój', f: 'Twoja', n: 'Twoje' }, VEHPAST = { m: '', f: 'a', n: 'o' };   // the gender's possessive, the past verb's ending
// The vehicles' names for the player (all 31 types of VT), each with its grammatical gender (m, f, n) — said in the nominative only (Twój X
// wybuchł, Obok Ciebie wybuchł X, Przejechał Cię X). Written out, not guessed from the word's ending: „dostawca pizzy” ends in -a and is a man,
// the core's „auto młodej pary” cut to its first word is just „auto”.
const VEHNAMES = { A: ['auto sportowe', 'n'], B: ['auto', 'n'], C: ['auto', 'n'], D: ['auto', 'n'], BUS: ['autobus', 'm'], POLICE: ['radiowóz', 'm'],
  VAN: ['dostawczak', 'm'], AMB: ['karetka', 'f'], FIRE: ['wóz strażacki', 'm'], ICE: ['lodziarka', 'f'], FORK: ['wózek widłowy', 'm'], ROLLER: ['walec', 'm'],
  SWAT: ['furgonetka pancerna', 'f'], TRACTOR: ['traktor', 'm'], COMBINE: ['kombajn', 'm'], TOW: ['laweta', 'f'], RARE: ['klasyk', 'm'], SWEEP: ['zamiatarka', 'f'], PLOW: ['pług', 'm'],
  GARB: ['śmieciarka', 'f'], CREW: ['auto ekipy remontowej', 'n'], MIX: ['betoniarka', 'f'], WED: ['auto młodej pary', 'n'], WEDG: ['auto weselne', 'n'],
  PIZZA: ['auto dostawy pizzy', 'n'], TAXI: ['taksówka', 'f'], TANK: ['czołg', 'm'], MILTRUCK: ['ciężarówka wojskowa', 'f'], BOAT: ['motorówka', 'f'],
  SPEED: ['szybka motorówka', 'f'], YACHT: ['jacht', 'm'], COPBOAT: ['łódź policyjna', 'f'],
  KARAWAN: ['karawan', 'm'], TVVAN: ['wóz transmisyjny TV', 'm'], KEBAB: ['food truck z kebabem', 'm'], MOTO: ['motocykl', 'm'],   // (M8, zpoj: pojazdy.js)
  CIAGNIK: ['ciągnik siodłowy', 'm'], NACZEPA: ['naczepa', 'f'],   // (Z388, zsz1: naczepa.js)
  KASA: ['furgonetka z kasą', 'f'], OCHRONA: ['auto ochrony konwoju', 'n'],   // (konwoj.js)
  QUAD: ['quad ratownika', 'm'], GOLF: ['wózek golfowy', 'm'], SUKA: ['więźniarka', 'f'], DZWIG: ['dźwig samojezdny', 'm'], KAMPER: ['kamper', 'm'],   // (Z388: pojazdy2.js)
  LIMO: ['limuzyna', 'f'],   // (v274d, D1772: limuzyna.js)
  ZALOB: ['auto żałobników', 'n'],   // (v282 D2820: pogrzeb.js, Z514)
  HELI: ['śmigłowiec', 'm'], SAMOLOT: ['stary samolot', 'm'] };   // (v281g, D2520, D2525: smiglowiec.js, samolot.js)
const VEHSHARED = { auto: ['auto weselne', 'n'] };   // a first word two types share (collide.js names by it: WED, WEDG — both the wedding's cars)
const VEHNONE = ['pojazd', 'm'];   // a type not in the table (a new one): never a wrong gender
function vehKey(t) {   // pure: the VT key of type t (the object itself, else its name: a network guest's copy)
  if (!t || typeof VT !== 'object' || !VT) return null; return Object.keys(VT).find((k) => VT[k] === t) || Object.keys(VT).find((k) => VT[k].name === t.name) || null; }
function vehName(t) { const k = vehKey(t); return (k && VEHNAMES[k]) || VEHNONE; }   // pure: [name, gender] of a vehicle type
function vehNamed(x) {   // pure: [name, gender] of the vehicle a cause names by the first word of its type (collide.js: V.t.name.split(' ')[0])
  if (VEHSHARED[x]) return VEHSHARED[x]; const ks = typeof VT === 'object' && VT ? Object.keys(VT).filter((k) => String(VT[k].name).split(' ')[0] === x) : [];
  const t = ks.length === 1 ? VT[ks[0]] : null, own = t && t.plansza ? [t.name, t.plansza.rodzaj || 'm'] : null;   // v283 (D3070): a board's own type
  // (pojazdy_planszy.js) by its row's name and gender even before vpSync named it (view_pojazdy_planszy.js — odm_skan: „przejechał Cię auto trójkołowiec”)
  return ks.length === 1 && VEHNAMES[ks[0]] ? VEHNAMES[ks[0]] : own || VEHNONE; }
// v277a (D2173; the grammar sweep 30.12 — the core names a vehicle by its type's first word, collide.js V.t.name.split(' ')[0], firetruck.js):
// „karetka wybuchł”, „C się pali”, „alarm: food”, „auto B cię przewrócił”, „auto limuzyna cię przewrócił”, „wybuch auta radiowóz obok Ciebie” →
// „karetka wybuchła”, „auto się pali”, „alarm: food truck z kebabem”, „auto cię przewróciło”, „limuzyna cię przewróciła”, „obok Ciebie wybuchł
// radiowóz”. The name and gender from VEHNAMES (a class letter A–D: its row; a word that is no vehicle's: the line as it is). Off: as v276
const MSGPOJ = { on: true };
function vehFirst(x) {   // pure: [name, gender] of the vehicle whose type's first word (or class letter) is x — null when x names none
  if (/^[A-D]$/.test(x)) return VEHNAMES[x]; const r = vehNamed(x); if (r !== VEHNONE) return r;
  const g = [...new Set((typeof VT === 'object' && VT ? Object.keys(VT) : []).filter((k) => String(VT[k].name).split(' ')[0] === x && VEHNAMES[k]).map((k) => VEHNAMES[k][1]))];
  return g.length === 1 ? [x, g[0]] : null; }   // (a first word two types share — „wóz”, „wózek”: the word itself when their gender is one)
function msgPoj(s) {   // pure: the vehicle lines above in a line
  const N = (x, f) => { const r = vehFirst(x); return r ? f(r[0], r[1]) : null; };
  return s.replace(/^(\S+) wybuchł(?!\p{L})/u, (m, x) => N(x, (w, k) => `${w} wybuchł${VEHPAST[k]}`) ?? m)
    .replace(/^(\S+) się pali$/u, (m, x) => N(x, (w) => `${w} się pali`) ?? m).replace(/^alarm: (\S+)$/u, (m, x) => N(x, (w) => `alarm: ${w}`) ?? m)
    .replace(/^(?:auto (\S+)|autobus) cię przewrócił(?!\p{L})/u, (m, x) => N(x || 'autobus', (w, k) => `${w} cię przewrócił${VEHPAST[k]}`) ?? m)
    .replace(/^przejechał Cię (?:auto (\S+)|autobus)(?=$|[\s—–,(])/u, (m, x) => N(x || 'autobus', (w, k) => `przejechał${VEHPAST[k]} Cię ${w}`) ?? m)
    .replace(/^wybuch auta (\S+) obok Ciebie/u, (m, x) => N(x, (w, k) => `obok Ciebie wybuchł${VEHPAST[k]} ${w}`) ?? m); }
const DEATHWEAPON = { pistolet: 'zastrzelony z pistoletu', karabin: 'zastrzelony z karabinu', wyrzutnia: 'zastrzelony z wyrzutni', miotacz: 'spalony miotaczem',
  'działo czołgu': 'zastrzelony z działa czołgu', 'dron FPV': 'zabity dronem FPV', 'samochodzik RC z bombą': 'wysadzony samochodzikiem RC' };   // WEAPON's names (weapons.js, tank.js, gadgets.js)
function deathText(P, last) {   // pure: the banner's line for dead player P — his cause (or the last death line told to him: a guest) for the player
  let raw = String((P && P.deathCause) || last || ''); const V = P && !P.foot && P.car;
  if (/^Twoje auto wybuchło/.test(raw) && V && V.t) { const [w, k] = vehName(V.t); return `${VEHPOSS[k]} ${w} wybuchł${VEHPAST[k]}`; }
  raw = raw.replace(/^wybuch auta (\S+) obok Ciebie/, (m, x) => { const [w, k] = vehNamed(x); return `obok Ciebie wybuchł${VEHPAST[k]} ${w}`; })
    .replace(/^przejechał Cię (autobus|auto \S+)/, (m, x) => { const [w, k] = x === 'autobus' ? VEHNAMES.BUS : vehNamed(x.slice(5)); return `przejechał${VEHPAST[k]} Cię ${w}`; })
    .replace(/^zastrzelony przez gracza (.+) \(([^()]+)\)$/, (m, who, w) => `${DEATHWEAPON[w] || 'zastrzelony'} przez gracza ${who}`)   // (weapons.js pvpHit: „(pistolet)”)
    .replace(/^wyskoczyłeś przy/, 'wyskoczyłeś z pędzącego pojazdu przy').replace(/^walec doszedł do fotela$/, 'zmiażdżył Cię walec');
  const s = msgClean(raw.replace(/\s*\([^()]*\d[^()]*\)/g, ''));   // (a measurement in brackets: roofs.js „(wysokość 4)”, collide.js „(≤ 0,9 bl, …)”)
  return s ? s[0].toUpperCase() + s.slice(1) : 'Zginąłeś'; }
function deathLine(W, P) {   // the banner's line now: the host has P.deathCause; a guest the newest death line said to him in this death (≤ its 60 steps)
  const S = msgState(P), cps = typeof CPS === 'number' ? CPS : 23, k = S.kills.filter((q) => W.cycle - q.c <= 60 + 2 * cps).at(-1);
  return deathText(P, k ? k.text : null); }
const SWIMCUE = { on: true, warn: 10 };   // the swimmer's line on the strip while he swims (warn: the seconds left when it turns red)
function swimLeft(W, P, S) {   // the seconds of strength swimming P has left (the host's count; a guest's copy has none — his since he fell in), or null
  const f = P && !P.dead && P.foot; if (!f || !f.swim) { if (S) S.swimC = null; return null; }
  if (S && S.swimC == null) S.swimC = W.cycle; const cps = typeof CPS === 'number' ? CPS : 23, max = typeof SWIM === 'object' && SWIM ? SWIM.max : 900;
  const t = f.swim.t > 0 ? f.swim.t : S ? W.cycle - S.swimC : 0; return Math.max(0, Math.ceil((max - t) / cps)); }
// The ways out of the water, each with its words: the line's „płyń …” and the arrow's label. The town's exits are its ladders (water_city.js
// cityLadders — ladderAt climbs any of them): the quays' ladders and the coast's exits (l.beach: the sand's, l.rocks: the rocks'; on the
// zatoka 434 of its 564 exits). The nearest of any kind is named (fix of the review of 2f48031: the beach's exits were left out).
const SWIMWAY = { steps: ['do schodków w nabrzeżu', 'schodki'], ladder: ['do drabinki w nabrzeżu', 'drabinka'], beach: ['na plażę', 'plaża'],
  rocks: ['do brzegu', 'brzeg'], none: ['do brzegu', 'brzeg'] };
function swimOut(W) {   // where a swimmer gets out on this board: the estate's steps (W.landings), else the town's ladders and coast exits — [{ x, y, k }]
  if ((W.landings || []).length) return W.landings.map((l) => ({ x: l.x, y: l.y, k: 'steps' }));
  if (typeof LADDERS === 'object' && LADDERS && LADDERS.on && typeof cityLadders === 'function')
    return cityLadders().map((l) => ({ x: l.foot[0], y: l.foot[1], k: !l.beach ? 'ladder' : l.rocks ? 'rocks' : 'beach' }));
  return []; }
function swimNear(W, f) {   // pure: the nearest way out for a swimmer at f — { x, y, k, d }, or null (none on this board)
  let q = null, d = Infinity; for (const o of swimOut(W)) { const e = Math.hypot(o.x - f.x, o.y - f.y); if (e < d) { d = e; q = o; } }
  return q && { ...q, d }; }
function swimLine(W, P, S) {   // { text, kind, way } while P swims (the strip keeps it, unfaded), else null
  const s = swimLeft(W, P, S); if (s == null) return null; const q = swimNear(W, P.foot), way = q ? q.k : 'none', go = SWIMWAY[way][0];
  return s <= SWIMCUE.warn ? { text: `TONIESZ! Siły na ${s} s — płyń ${go}`, kind: 'drown', way } : { text: `W wodzie — płyń ${go} · siły na ${s} s`, kind: 'swim', way }; }
function swimArrow(c, P, avoid) {   // an arrow at the screen's edge to the nearest way out of the water (view_match.js edgeArrow), when it is off the picture
  const f = P.foot, q = swimNear(W, f); if (!q || typeof edgeArrow !== 'function' || !c.X) return false;
  return edgeArrow(g, c.Wd, c.Hd, c.X(q.x), c.Y(q.y), '#9fd8ff', `${SWIMWAY[q.k][1]} ${odlTxt(q.d)}`, avoid); }
const msgSolo = (W) => W.players.filter((Q) => !Q.bot).length <= 1;
function msgState(P) { let S = MSGS.per.get(P.id); if (!S) MSGS.per.set(P.id, (S = { seen: new Set(), list: [], sand: false, kills: [], swimC: null })); return S; }
// v276g (D2152; the newcomer's audit 30.12 item 9: „właściciel szarpie drzwi… / puścił klamkę…” 20 times in 50 s by a wedged car — the two lines took
// turns, so the „×N” never merged them): the door-tug's lines at most once every MSGSZARP.T ms on the strip (the core's events as they are). Off: as v275
const MSGSZARP = { on: true, T: 15000, re: /^(właściciel|okradziony) (szarpie drzwi|puścił klamkę)/ };
function msgPush(S, text, kind, now) {   // a new line (the same one again within its life: counted, not repeated)
  if (MSGSZARP.on && MSGSZARP.re.test(String(text))) { if (now - (S.szarpAt ?? -1e12) < MSGSZARP.T) return; S.szarpAt = now; }   // (D2152: the door-tug, rarely)
  const L = S.list.at(-1); if (L && L.text === text && (L.t == null || now - L.t < MSGS.life)) { L.n++; L.t = null; return; }
  S.list.push({ text, kind, n: 1, t: null }); if (S.list.length > MSGS.n) S.list.splice(0, S.list.length - MSGS.n); }   // (an older one pushed out: gone)
function msgSay(P, text, kind = 'door') { msgPush(msgState(P), text, kind, performance.now()); }   // a line of the view's own (the sand's cue)
function msgFeed(W, P, now, mute) {   // the events P has not seen yet → his strip (mute: only marked seen — the start screen, the flight)
  const S = msgState(P), evs = eventsFor(W, P.id), solo = msgSolo(W), cps = typeof CPS === 'number' ? CPS : 23;
  for (let i = evs.length - 1; i >= 0; i--) { const e = evs[i], k = `${e.c}|${e.kind}|${e.text}`; if (S.seen.has(k)) continue; S.seen.add(k);
    if (e.kind === 'kill' && e.to === P.id && !MSGNOTDEAD.test(e.text)) { S.kills.push({ text: e.text, c: e.c }); if (S.kills.length > 4) S.kills.shift(); }   // (Z264: a guest's death line)
    if (mute || W.cycle - e.c > MSGS.stale * cps || e.c > W.cycle) continue; let s = msgText(e, P, solo);
    if (s && e.kind === 'kill' && e.to === P.id && P.dead && (P.deathCause == null || P.deathCause === e.text) && !MSGNOTDEAD.test(e.text)) s = deathText(P, e.text);   // (Z264: as the banner says it)
    if (s) msgPush(S, s, e.kind, now); }
  if (S.seen.size > MSGS.keep) S.seen = new Set([...S.seen].slice(-MSGS.keep / 2)); return S; }
function msgWrap(meas, text, maxW, most) {   // pure: words into lines of at most maxW (meas: a width), at most `most` lines (the last cut with …)
  const out = []; let cur = '';
  for (const w of String(text).split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && meas(t) > maxW) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); if (out.length > most) { out.length = most; let l = out[most - 1]; while (l.length > 1 && meas(l + '…') > maxW) l = l.slice(0, -1); out[most - 1] = l + '…'; }
  return out; }
// ---- the bottom of the picture, laid out together (pure: the tests run it without a page)
function hudLayout(o) {   // o: { Wd, Hd, mini: {x, y, w, h} | null, newsW, newsH, lines, lh, hintY } → { band, R, news, strip } in the canvas's pixels
  const { Wd, Hd } = o, band = Hd - 20 - Wd / 15 - Wd / 26 - 4 - (o.up != null ? o.up : (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0)), L = 12,
    R = o.mini ? Math.min(Wd - 12, o.mini.x - 10) : Wd - 12;
  // band: the top of the left column (the job's bar over the courier's line over the weapon's label: view_jobs.js, view_hud.js, view_crane.js)
  const base = o.hintY != null ? Math.min(band, o.hintY) : band;   // Z264: the sewer's bar on two lines (view_sewer.js sewBox) — all above it
  let news = null, top = base - 6;
  if (o.newsW > 0 && o.newsH > 0) { const w = Math.min(o.newsW, R - L); let x = Wd / 2 - w / 2; if (x + w > R) x = Math.max(L, R - w);   // centred, clear of the map
    news = { x, y: base - 6 - o.newsH, w, h: o.newsH }; top = news.y - 6; }
  const h = o.lines > 0 ? o.lines * o.lh + 10 : 0;
  return { band, R, news, strip: { x: L, y: top - h, w: Math.max(0, R - L), h } }; }
function hudMini(c) {   // the corner map's box for this viewer (view_minimap.js miniView), null when it is off
  if (typeof miniView !== 'function' || typeof miniMode !== 'function' || miniMode() === 'off') return null;
  const lift = W.game ? 20 + c.Wd / 15 + 8 + (typeof dolUp === 'function' ? dolUp(c.Wd, c.Hd) : 0) : 0;
  const v = miniView(c.Wd, c.Hd, 'corner', c.ax, c.ay, lift); return { x: v.x0, y: v.y0, w: v.w, h: v.h }; }
function hudWanted(Wd, nh, label) {   // pure: the box of the wanted heads top centre (view_hud.js: r = Wd/95, gap 2.9 r, the halo 1.45 r; the police mode's word under them)
  const r = Wd / 95, half = Math.max(((Math.max(1, nh) - 1) / 2) * r * 2.9 + r * 1.45, label ? r * 4.6 : 0);
  return { x: Wd / 2 - half, y: 0, w: 2 * half, h: label ? r * 5.9 : r * 4.4 }; }
function hudAvoid(c) {   // Z264: what an arrow at the screen's edge must not sit on — the wanted heads, the corner map, the sewer's bar
  const pol = typeof polOf === 'function' ? polOf(W) : { max: 5 }, label = typeof polMode === 'function' && polMode(W) !== 'full';
  return [hudWanted(c.Wd, pol.max, label), hudMini(c), typeof sewBox === 'function' ? sewBox(c) : null, typeof baseBox === 'function' ? baseBox(c) : null].filter(Boolean); }
const msgPx = () => (typeof resDpr === 'function' ? Math.min(2, Math.max(0.5, resDpr()))   // (Z435: the canvas's own, view_res.js)
  : Math.min(2, Math.max(1, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1)));   // (the canvas is in device pixels: ui.js fit)
const msgFont = (Wd) => (typeof ukladPx === 'function' ? ukladPx : Number)(Math.round(Math.max(12 * msgPx(), Wd / 56)));   // readable on a phone too (12 CSS px at least)
// ---- the strip
const MSGCOL = { wanted: '#9fc0ff', kill: '#ffb08a', hit: '#ffcf9a', pick: '#c8f0a0', swim: '#9fd8ff', drown: '#ff7a5c' };
function drawMsgs(c) {   // view_hud.js drawOverlays: feed the viewer's lines, draw what is alive (not under the start screen, the flight, the key card)
  if (typeof W !== 'object' || !W || !W.events) return; const P = VP(), now = performance.now();
  const mute = !!((typeof TITLE === 'object' && TITLE && TITLE.shown) || (typeof window !== 'undefined' && window.ATTRACT));
  const S = msgFeed(W, P, now, mute); if (mute) return; sandCue(P);
  if (typeof keyCardUp === 'function' && keyCardUp()) return;   // (the card first; the lines wait — their time runs from when they are drawn)
  const rep = msgRepCtx(W, P); for (const m of S.list) if (msgRep(m, rep)) m.t = -1e12;   // zui4 (D1051, U-10): what the banner or the job's bar says — gone for good
  S.list = S.list.filter((m) => m.t == null || now - m.t < MSGS.life); const pin = SWIMCUE.on ? swimLine(W, P, S) : null;   // (Z264: the swimmer's line)
  if (pin) swimArrow(c, P, hudAvoid(c)); if (!S.list.length && !pin) return;
  const show = S.list.slice(-MSGS.n), { Wd, Hd } = c, fs = msgFont(Wd), lh = Math.round(fs * 1.38);
  g.save(); g.font = `600 ${fs}px "Space Grotesk", Inter, sans-serif`; const meas = (s) => g.measureText(s).width;
  const hintY0 = ((typeof sewBox === 'function' && sewBox(c)) || (typeof baseBox === 'function' && baseBox(c)) || (typeof czarBox === 'function' && czarBox(c)) || {}).y;   // (Z264: over
  // the sewer's bar; Z276: the base's; zmgmoc round 3: over the uncle's lines too — view_czar.js)
  const zb = typeof UKLAD === 'object' && UKLAD.frame.kom ? UKLAD.frame.kom.zlecenie : null;   // v273i (D1712): over the order's bar on two lines (view_jobs.js)
  const hintY = zb && (hintY0 == null || zb.y - 4 < hintY0) ? zb.y - 4 : hintY0;
  const L0 = hudLayout({ Wd, Hd, mini: hudMini(c), ...newsBox(c), lines: 0, lh, hintY }), maxW = Math.max(fs * 8, L0.strip.w - 20);
  const nap = (t) => { const u = typeof odmTekst === 'function' ? odmTekst(t) : t; return typeof napisGracz === 'function' ? napisGracz(u, W) : u; };   // (v273i, D1713: „gracz 0” as the player is called — view_napisy.js; v274a D1740: places, numbers — odmiana.js)
  const rows = show.map((m) => ({ m, lines: msgWrap(meas, nap(m.n > 1 ? `${m.text} ×${m.n}` : m.text), maxW, MSGS.wrap) }));
  if (pin) rows.push({ m: { ...pin, pin: true }, lines: msgWrap(meas, pin.text, maxW, MSGS.wrap) });   // (the bottom row, nearest the HUD, never fading)
  const n = rows.reduce((a, r) => a + r.lines.length, 0), L = hudLayout({ Wd, Hd, mini: hudMini(c), ...newsBox(c), lines: n, lh, hintY });
  let y = L.strip.y + 5, mw = 0; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const { m, lines } of rows) { if (m.t == null) m.t = now; const age = now - m.t, a = m.pin ? 1 : Math.max(0, Math.min(1, age / 150, (MSGS.life - age) / MSGS.fade));
    for (const s of lines) { const w = meas(s); mw = Math.max(mw, w + 20); g.globalAlpha = a; g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(L.strip.x, y, w + 20, lh - 2);
      g.fillStyle = MSGCOL[m.kind] || '#ffe2b0'; g.fillText(s, L.strip.x + 10, y + (lh - 2) / 2 + 1); y += lh; } }
  g.restore(); MSGS.last = { strip: L.strip, news: L.news, lines: n, pin: pin ? pin.text : null };   // (the probes read where it went)
  if (typeof ukladKom === 'function' && n) ukladKom('komunikaty', L.strip.x, L.strip.y + 5, mw, n * lh); }   // (v273i: its slot — the GPS label keeps off it)
// ---- zui4 (D1051, audyt UI U-10: „Przejechał Cię autobus” in the banner AND in the strip; the taxi's order in the strip and right under it in the job's
// bar): the strip never repeats what a bigger thing on the screen says now — the death banner's line (view_hud.js), the job's bar's order (view_jobs.js)
function msgRepCtx(W, P) {   // the viewer's „said elsewhere now”: { banner } — the death banner's line while he is dead; { places } — his order's places while its bar shows
  const banner = P.dead && (P.deathCause || typeof deathLine === 'function') ? deathLine(W, P) : null;
  const o = typeof jobHint === 'function' && jobHint(W, P) && W.jobs && W.jobs.list ? W.jobs.list.find((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit')) : null;
  return { banner, places: o ? [o.from && o.from.name, o.to && o.to.name].filter((n) => n && n !== 'dyspozytor') : [] }; }
function msgRep(m, o) {   // pure: line m repeats what the banner or the job's bar says (o: msgRepCtx)
  if (o.banner && m.text === o.banner) return true;
  return m.kind === 'pick' && o.places.some((n) => m.text.includes(n)); }
function newsBox(c) {   // the radio's news box's size now (radio_news.js newsSize), for the layout — {} while it is off the air
  const s = typeof newsSize === 'function' ? newsSize(c) : null; return s ? { newsW: s.w, newsH: s.h } : {}; }
function sandCue(P) {   // finding 4: dug into the beach's sand (beach.js: bog at bogIn) — once a time, a line how to get out
  const S = msgState(P), V = !P.foot && P.car, dug = !!(V && typeof SAND === 'object' && (V.bog || 0) >= SAND.bogIn);
  if (dug && !S.sand) msgSay(P, 'Zakopałeś się w piasku — bujaj: gaz / wsteczny', 'hit'); if (!V || !(V.bog > 0)) S.sand = false; else if (dug) S.sand = true; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2100_msgs(c) { drawMsgs(c); }   // Z260: what the game tells you, a fading strip over the bottom HUD
