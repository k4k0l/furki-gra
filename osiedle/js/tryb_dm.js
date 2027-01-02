// @furki rank=916 core
// @furki export=TRYBDM
// furki — Z125 (zboty2, D1493, OWN): „Deathmatch w kwartale” — a plain deathmatch as a mode of the frame (tryb.js TRYB.def; the modes had none:
// the menu's bots fought in free roam and every mode had its own goal). On foot in a city block shut to traffic (the source `kwartaly`, its third
// block — ziemniak and the hunt take the first two), everyone against everyone: a frag of another participant is a point (weapons.js frag — the
// shot, the car, the blast; nobody else's kill counts), the first to r.limit frags wins at once, else the most when the time is up. The verb `fragi`:
//   start — r.bron weapon crates on the block's pavements (machine gun, pistol, rocket, flamethrower by turns — they come back r.co s after being
//           taken, not the world's 52 s), every participant a pistol with a crate's rounds;
//   tick  — the points from the frags; a participant back from death is put on the block's start spot furthest from the others with a pistol
//           again (the respawn's own place is wherever he fell — outside the block it would end his match); the police leave the participants
//           alone (a match the town allowed: their stars back to 0, the police called off — police.js callOff);
//   seen  — its bots fight as in free play (bot_brain.js: `walka` — the fight, the crates, the hunt by the corner map), at the start's level.
// In the network game the host's world only, the guest sees the table and the HUD from the frame (tryb.js trybPub), the crates as crates.
// Draws: none (the crates' spots: every k-th pavement node of the block). After the match its crates are retired where they stand (st 'gone',
// never back: the crates' index is the network's — never a hole).
const TRYBDM = { bron: ['mg', 'pistol', 'rocket', 'mg', 'pistol', 'flame', 'mg', 'rocket'], wolne: 0.7 };
function trybDmGun(W, Q) {   // a pistol with a crate's rounds (at least), in hand
  const w = WEAPON.pistol, n = CRATE.ammo.pistol * w.perCount; Q.inv.pistol = Math.max(Q.inv.pistol || 0, n); Q.weapon = 'pistol'; }
function trybDmSpot(W, T) {   // the block's start spot (on foot) furthest from the nearest other living participant
  const S = TRYB.src[T.src].spots(T.P, 16, 'pieszo'); let best = S[0], bd = -1;
  for (const s of S) { let d = 1e9; for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q) continue; const q = posOf(W, Q); d = Math.min(d, Math.hypot(q.x - s[0], q.y - s[1])); }
    if (d > bd) { bd = d; best = s; } }
  return best; }
TRYB.verb('fragi', { check: (r) => (Number.isInteger(r.limit) && r.limit >= 1 && Number.isInteger(r.bron) && r.bron >= 0 && r.bron <= 16 && r.co > 0 ? null : 'limit, bron, co'),
  start(W, T, r) { const S = T.v.fragi = { f0: {}, dead: {}, n: {}, cr: [] }, m = typeof trybMaze === 'function' ? trybMaze(T.P) : null;
    const L = m ? m.nodes.filter((N) => !inWater(N.x, N.y) && !W.crates.some((c) => Math.hypot(c.x - N.x, c.y - N.y) < TRYBDM.wolne)) : [];
    for (let k = 0; k < r.bron && L.length; k++) { const N = L[Math.floor((k + 0.5) * L.length / r.bron)]; S.cr.push(W.crates.length);
      W.crates.push({ x: N.x, y: N.y, type: TRYBDM.bron[k % TRYBDM.bron.length], st: 'crate', t: 0, dm: T.n }); }
    for (const id of T.ucz) this.join(W, T, r, playerById(W, id)); },
  join(W, T, r, Q) { if (!Q) return; const S = T.v.fragi; S.f0[Q.id] = Q.frags | 0; S.n[Q.id] = 0; S.dead[Q.id] = 0; trybDmGun(W, Q); },
  tick(W, T, r) { const S = T.v.fragi, back = Math.round(r.co * TRYB.cps);
    for (const i of S.cr) { const c = W.crates[i]; if (c && c.st === 'gone' && c.t >= back) { c.st = 'crate'; c.t = 0; } }
    for (const id of T.ucz) { const Q = playerById(W, id); if (!Q) continue;
      const d = (Q.frags | 0) - (S.f0[id] | 0) - (S.n[id] | 0); if (d > 0) { S.n[id] += d; const q = posOf(W, Q); trybPkt(W, T, id, d, null, q.x, q.y); }
      if (Q.wanted > 0 && typeof callOff === 'function') { callOff(W, posOf(W, Q), Q); Q.wanted = 0; Q.wantedT = 0; Q.roadblock = false; }
      const dead = Q.dead > 0; if (S.dead[id] && !dead && Q.foot) { const s = trybDmSpot(W, T); Object.assign(Q.foot, { x: s[0], y: s[1], heading: s[2], walking: false });
        trybDmGun(W, Q); event(W, 'door', 'wracasz do kwartału — deathmatch trwa', id); }
      S.dead[id] = dead ? 1 : 0;
      if (T.pts[id] >= r.limit) { trybEnd(W, 'fragi'); return; } } },
  clear(W, T) { const S = T.v.fragi; if (!S) return; for (const i of S.cr) { const c = W.crates[i]; if (c) { c.st = 'gone'; c.t = -1e9; c.dm = null; } } },
  seen(W, T, r, P, o) { o.walka = 1; },
  pub(W, T, r, o) { o.fl = r.limit; },
  hud(r, o, mine, me, c, L) { if (!o.st) L.push(`każdy na każdego: do ${o.fl} fragów · broń w skrzynkach na chodnikach kwartału · po śmierci wracasz do kwartału`); } });
TRYB.def({ id: 'deathmatch', nazwa: 'Deathmatch w kwartale', opis: 'pieszo w kwartale zamkniętym dla ruchu: każdy na każdego, broń w skrzynkach, do 10 fragów albo do końca czasu',
  plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 2, max: 8, boty: 3, sklad: 4 }, miejsce: { from: 'kwartaly', nr: 2 }, pojazd: 'pieszo', czas: 300,
  reguly: [{ v: 'blokada', ruch: true, pacholki: 12 }, { v: 'fragi', limit: 10, bron: 8, co: 15 }], wynik: 'najwiecej', remis: ['pierwszy'], hud: ['czas', 'fragi', 'tabela'],
  odznaka: { znak: 'celownik', kol: '#d23a3a' },
  wujek: { start: ['Deathmatch w kwartale, {gdzie}! Ulice zamknięte, policja dostała w łapę. Każdy na każdego, do dziesięciu fragów. Sprzątać będzie dozorca.',
    'Uwaga, {gdzie}: deathmatch. Skrzynki z bronią na chodnikach, trumny na koszt gminy. Kto pierwszy do dziesięciu — ten król kwartału.'],
  koniec: ['Koniec deathmatchu. Król kwartału: {kto} ({pkt} fragów). Reszta — do kostnicy, numerki u portiera.', 'Po deathmatchu: {kto} — {pkt} fragów. Dozorca prosi o niezostawianie łusek.'] },
  start: { menu: true, konsola: true, znacznik: true }, dowod: { fragi: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] });
