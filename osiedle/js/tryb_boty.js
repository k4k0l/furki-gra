// @furki rank=909 core
// @furki export=trybBotsN,trybFill,TRYBFILL
// @furki phase=trybFill | F0 taśma i wejście | miasto | Z125 (zboty2, D1491): bez W.tryb nic; mecz ze startu z pelne — gość zajmuje miejsce bota, puste miejsce dostaje bota (co 23 kroki, przed klawiszami)
// furki — Z125 (zboty2, D1490–D1492, OWN): bots fill a match's empty seats. A row of a mode that needs opponents names its full line-up
// (gracze.sklad: derby, gorący ziemniak, król mostu, wyścig taksówkarzy, deathmatch); its start with `pelne` (the TRYBY menu's DOPEŁNIJ BOTAMI,
// on by default — the host's option; tryb.start pelne: 1) seats as many of the mode's bots as the line-up lacks — 1 human: 3 bots, 2 humans: 2 —
// never more than TRYB.botMax nor past the row's max; without `pelne`, or a row without sklad, the `boty` number as before (free roam has no
// mode, so no bots of a mode). While the match runs (the host's world only, every TRYBFILL.every steps, at the tick's start after the tape — sim.js):
//   — a human who is not in it (a guest who joined after its start) takes a bot's seat: that bot and its car go, he is put on the bot's start
//     spot (in a car of the mode or on foot, as the row says) with 0 points, the bomb it held is his (przekaz); no bot left — a free seat up to
//     the row's max; told „dołączasz do meczu …”;
//   — a seat left empty (a guest gone without his seat kept) gets a new bot on a free start spot, up to the line-up.
// Each bot of a match wears a character no other player in the world wears (name and colour: BOT_CHARS — the menu's bots too), at the level the
// start asked for (tryb.start poziom, the start menu's POZIOM BOTÓW; 3 when not said). Draws: none (the first free character, the first free id).
const TRYBFILL = { every: 23 };
const trybK = (T) => 8 + ((T.kn = (T.kn || 0) + 1) % 8);   // a later seat's car number (tryb.js trybPut uid: the start's seats 0–7)
function trybBotsN(W, row, a, hum) {   // how many of the mode's bots its start seats for hum humans
  const G = row.gracze; if ((a.pelne | 0) === 1 && G.sklad) return Math.max(0, Math.min(TRYB.botMax, G.sklad - hum, G.max - hum));
  return Math.min(TRYB.botMax, a.boty | 0); }
function trybBotChar(W, k) {   // the first character from the k-th on that no player wears now
  const worn = new Set(W.players.map((Q) => String(Q.name || '').replace(/ \[BOT\]$/, '')));
  for (let i = 0; i < BOT_CHARS.length; i++) { const C = BOT_CHARS[(k + 2 + i) % BOT_CHARS.length]; if (!worn.has(C.name)) return C; }
  return BOT_CHARS[(k + 2) % BOT_CHARS.length]; }
function trybSeatBot(W, T, x, y) {   // one more bot of the match (the lowest free id of TRYB.bot0…): seated, a participant with 0 points → its id
  let k = 0; while (W.players.some((Q) => Q.id === TRYB.bot0 + k)) k++; const id = TRYB.bot0 + k, C = trybBotChar(W, k);
  const b = botSeat(W, id, x, y, 0, T.a.poziom || TRYB.lvl, C.name); b.tryb = true; b.S.tryb = true; T.bots.push(id); T.ucz.push(id);
  T.pts[id] = 0; T.at[id] = W.cycle; T.n2[id] = 0; return id; }
function trybFreeSpot(W, T, row) {   // a start spot of the match nobody stands within 1.5 b of (else the first)
  const S = TRYB.src[T.src].spots(T.P, Math.max(T.ucz.length + 1, row.gracze.max), row.pojazd);
  return S.find((s) => !W.players.some((Q) => { const q = posOf(W, Q); return q && Math.hypot(q.x - s[0], q.y - s[1]) < 1.5; })) || S[0]; }
function trybFill(W, T) {   // sim.js tick after the tape (the host's, while it is on): humans take bots' seats, empty seats get bots — only a start with pelne, a row with sklad
  if (T.guest || T.st !== 'on' || !T.a.pelne) return; const row = TRYB.defs[T.id]; if (!row.gracze.sklad || (W.cycle - T.t0) % TRYBFILL.every) return;
  for (const Q of W.players) { if (Q.bot || T.ucz.includes(Q.id)) continue;   // a human not in the match
    if (!T.bots.length && T.ucz.length >= row.gracze.max) continue;
    let s = null, was = null; if (T.bots.length) { const id = T.bots.pop(), B = playerById(W, id); was = B ? B.name : null; const sp = T.sp.find((q) => q[0] === id);
      s = sp ? sp.slice(1) : null; if (T.v.przekaz && T.v.przekaz.kto === id) T.v.przekaz.kto = Q.id;   // (the bomb it held: his now)
      removePlayer(W, id); if (W.bots) { W.bots = W.bots.filter((b) => b.id !== id); if (!W.bots.length) delete W.bots; }
      vehRemove(W, W.veh.filter((V) => V.tryb === T.n && V.trybBy === id), 'venue');
      T.ucz = T.ucz.filter((u) => u !== id); for (const m of [T.pts, T.at, T.n2]) delete m[id]; T.sp = T.sp.filter((q) => q[0] !== id); }
    s = s || trybFreeSpot(W, T, row); T.ucz.push(Q.id); T.pts[Q.id] = 0; T.at[Q.id] = W.cycle; T.n2[Q.id] = 0; T.sp.push([Q.id, ...s]);
    trybPut(W, T, Q, s, row.pojazd === 'auto', trybK(T)); for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.join) V.join(W, T, r, Q); }
    event(W, 'door', `dołączasz do meczu: ${row.nazwa}${was ? ` — zajmujesz miejsce: ${was}` : ''}`, Q.id); }
  while (T.ucz.length < row.gracze.sklad && T.bots.length < TRYB.botMax) { const s = trybFreeSpot(W, T, row), id = trybSeatBot(W, T, s[0], s[1]);
    T.sp.push([id, ...s.map((v) => Math.round(v * 100) / 100)]); trybPut(W, T, playerById(W, id), s, row.pojazd === 'auto', trybK(T));
    for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.join) V.join(W, T, r, playerById(W, id)); } } }
