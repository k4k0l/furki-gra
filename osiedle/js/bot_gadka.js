// @furki rank=1351 core
// @furki export=botGadka,BOTGADKA
// @furki switch=GADKA url=gadka default=on z=Z125 d=D1412 v=v271 — GADKA=0: boty milczą jak przed zboty (bez docinków w pasku wiadomości)
// furki bots — Z125 (zboty, D1412, OWN; MANIFEST-AI §5.12 „Czat: polskie teksty z tabeli, nie częściej niż co 600 c, zależnie od gadatliwości”):
// the menu's bots (BOTY) talk to you in the game's message strip — brutal and stupid, as the street does. The host's side, an observer after
// botsThink: it reads the world and the bots' own state and writes only W.events (to the one human the line is for) and its own count b.G; never
// a key, a position or a random stream. When: it killed you („zabil”), you killed it („zginal”), it spots you after a while („widzi”), it runs
// hurt („ucieka”), it took a car to come for you („jedzie”). Each bot at most one line per BOTGADKA.cool steps (a kill or a death: .coolHot),
// (.coolHot from its last kill or death line, and BOTGADKA.gap after any line), whether it speaks at all by its character's talkativeness and a hash of
// its id and the step. A mode's bots, the courier's rival and a seat a bot
// keeps for a guest who left say nothing (their matches have their own lines).
const BOTGADKA = { on: true, cool: 600, coolHot: 150, gap: 20, seeAgain: 900, near: 30,
  talk: { Dzik: 0.8, Babcia: 0.7, Wariat: 1, Profesor: 0.5, Cichy: 0.25, Mechanik: 0.6 },
  lines: {
    zabil: ['Leż i myśl nad swoim życiem.', 'Wracaj na start, frajerze.', 'Mama cię nie uczyła robić uników?', 'Jeden zero dla dzielnicy.',
      'Posprzątaj po sobie, plamisz chodnik.', 'Nawet nie bolało. Mnie.', 'Tak się kończy łażenie środkiem ulicy.', 'Pozdrów ode mnie grabarza.'],
    zginal: ['Fart. Czysty fart.', 'Zapamiętam ci to, gnoju.', 'Lag! To był lag!', 'Wrócę i zabiorę ci buty.', 'Następnym razem cię przejadę.',
      'Dobra, dobra, rozgrzewałem się.'],
    widzi: ['Widzę cię, kolego.', 'O, świeże mięso.', 'Stój, chcę tylko pogadać. Pistoletem.', 'Nie uciekaj, i tak cię dorwę.', 'Ładna kurtka. Będzie moja.'],
    ucieka: ['Taktyczny odwrót!', 'Idę po plaster, zaraz wracam.', 'To nie ucieczka, to zmiana pozycji.', 'Mamo, on strzela!'],
    jedzie: ['Pożyczyłem bryczkę. Jadę po ciebie.', 'Wsiadłem. Zaraz będę, nie ruszaj się.', 'Trzymaj się chodnika, jadę.'],
    rakieta: ['Wyjdź zza rogu, mam dla ciebie prezent.', 'Policzyłem, którędy wyleziesz. Bum.', 'Niespodzianka za blokiem!', 'Schowany? To odbierz pocztę.',
      'Fizyka, kolego. Wyjdziesz prosto pod rakietę.'],
    tropi: ['Zawsze tu łazisz. Poczekam.', 'Stare śmieci, co? Znam twoje ścieżki.', 'Wracasz w to samo miejsce jak pies do miski.',
      'Pamiętam, gdzie się kręciłeś, frajerze.'] } };
// (v276c, D2110–D2111: rakieta — it sent a rocket where you will come out, bot_rakieta.js; tropi — it went to look for you where it used to see you, bot_trasa.js)
BOTGADKA.on = typeof CITYSW === 'function' ? CITYSW('gadka', typeof FURKI_GADKA !== 'undefined' ? FURKI_GADKA : true) : true;
const botGadHash = (a, b, c) => { let x = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35)) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const BOTGADK = ['zabil', 'zginal', 'widzi', 'ucieka', 'jedzie', 'rakieta', 'tropi'];
function botGadkaSay(W, b, P, k, to) {   // one line of kind k from bot b (player P) to the human `to`, if its character speaks now → true when said
  const G = b.G, hot = k === 'zabil' || k === 'zginal' || k === 'rakieta', name = (P.name || '').replace(/ \[BOT\]$/, '') || 'bot';
  if (hot ? W.cycle - G.hotAt < BOTGADKA.coolHot || W.cycle - G.at < BOTGADKA.gap : W.cycle - G.softAt < BOTGADKA.cool) return false;
  const t = BOTGADKA.talk[name] ?? 0.5, ki = BOTGADK.indexOf(k) + 1; if (botGadHash(b.id, W.cycle, ki) >= Math.min(1, t + (hot ? 0.3 : 0))) return false;
  const L = BOTGADKA.lines[k], s = L[Math.floor(botGadHash(W.cycle, b.id * 7 + ki, 77) * L.length)];
  event(W, 'bot', `${P.name}: „${s}”`, to.id); G.at = W.cycle; G[hot ? 'hotAt' : 'softAt'] = W.cycle; G.n++; G.last = k; return true; }
function botGadka(W, list) {   // after botsThink: each bot's lines (W.bots only — the menu's)
  if (!BOTGADKA.on || !list || list !== W.bots) return; const hum = W.players.filter((Q) => !Q.bot);
  if (!hum.length) return; const HF = new Map(hum.map((Q) => [Q.id, Q.frags | 0]));
  const dm = !!(W.tryb && W.tryb.v && W.tryb.v.fragi && W.tryb.st === 'on');   // zboty2 (D1493): a deathmatch's bots talk too (tryb_dm.js) — other modes' stay quiet
  for (const b of list) { if ((b.tryb && !dm) || b.kept || (b.S && b.S.k1)) continue; const P = W.players.find((Q) => Q.id === b.id); if (!P) continue;
    const G = b.G || (b.G = { at: -1e9, hotAt: -1e9, softAt: -1e9, n: 0, f: P.frags | 0, dead: !!P.dead, md: b.S.mode, seen: {}, hf: {}, hd: {}, car: !P.foot, last: null });
    const p = posOf(W, P), nearest = () => { let best = null, bd = BOTGADKA.near; for (const Q of hum) { const q = posOf(W, Q), d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bd) { bd = d; best = Q; } } return best; };
    const dead = !!P.dead, f = P.frags | 0;
    if (f > G.f) { const V = hum.filter((Q) => Q.dead && !G.hd[Q.id]).sort((a, c) => Math.hypot(posOf(W, a).x - p.x, posOf(W, a).y - p.y)
      - Math.hypot(posOf(W, c).x - p.x, posOf(W, c).y - p.y))[0]; if (V) botGadkaSay(W, b, P, 'zabil', V); }   // (a human who died since its last look)
    else if (dead && !G.dead) { const K = hum.find((Q) => (HF.get(Q.id) || 0) > (G.hf[Q.id] ?? (HF.get(Q.id) || 0))); if (K) botGadkaSay(W, b, P, 'zginal', K); }
    else if (!dead) { const S = b.S, T = S.tgt != null && hum.find((Q) => Q.id === S.tgt);
      if (S.mode === 'fight' && T && W.cycle - (G.seen[T.id] ?? -1e9) > BOTGADKA.seeAgain) botGadkaSay(W, b, P, 'widzi', T);
      else if (S.mode === 'retreat' && G.md !== 'retreat') { const Q = nearest(); if (Q) botGadkaSay(W, b, P, 'ucieka', Q); }
      else if (!P.foot && !G.car && S.hunt) { const Q = hum.find((H) => H.id === S.hunt[2]); if (Q) botGadkaSay(W, b, P, 'jedzie', Q); }
      else if ((S.rakN || 0) > (G.rk || 0) && S.rak) { const Q = hum.find((H) => H.id === Number(S.rak.id)); if (Q) botGadkaSay(W, b, P, 'rakieta', Q); }   // (v276c)
      else if (S.mode === 'patrol' && G.md !== 'patrol' && S.trasa) { const Q = hum.find((H) => H.id === S.trasa[2]); if (Q) botGadkaSay(W, b, P, 'tropi', Q); }
      if (T && S.mode === 'fight') G.seen[T.id] = W.cycle; }
    G.f = f; G.dead = dead; G.md = b.S.mode; G.rk = b.S.rakN || 0; G.car = !P.foot; for (const [id, v] of HF) G.hf[id] = v; for (const Q of hum) G.hd[Q.id] = !!Q.dead; } }
