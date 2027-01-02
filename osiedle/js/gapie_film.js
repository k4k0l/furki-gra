// @furki rank=616 core
// @furki export=GAPIE,stepGapie
// @furki switch=GAPIE url=gapie default=on z=Z124 d=D1415 v=v271 — GAPIE=0: gapie tylko patrzą, bez telefonów (jak przed zboty)
// @furki phase=stepGapie | F7 piesi | oba | Z124 (zboty, D1415): gapie przy wraku nagrywają telefonami; linia do gracza obok
// furki — Z124 (MANIFEST-AI §4.5 „gapie”; zboty, D1415, OWN): gawkers film a wreck. Of the walkers who stop to watch a burning car or a fresh
// wreck (peds_react.js 'gawk'), GAPIE.share hold a phone up to it (p.film — the picture: view_gapie.js, a phone with a flash); the first
// time someone films a wreck, the nearest player within GAPIE.tell b is told („Gapie nagrywają wrak telefonami …”). Who films is a hash of
// the walker's place and the step, never a random stream; no move of anybody changes (the gawk itself is peds_react.js's, as before).
const GAPIE = { on: CITYSW('gapie', typeof FURKI_GAPIE !== 'undefined' ? FURKI_GAPIE : true), share: 0.6, tell: 12,
  lines: ['gapie nagrywają wrak telefonami: „To pójdzie na grupę osiedla!”', 'ktoś kręci wrak na telefon: „Patrzcie, jak się pali!”',
    'gapie wyciągają telefony — stań obok, a będziesz w internecie'] };
const gapieHash = (a, b, c) => { let h = Math.imul(Math.floor(a * 1000) | 0, 0x27d4eb2d) ^ Math.imul(Math.floor(b * 1000) | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function stepGapie(W) {   // every 10 steps, after stepReact: who of the gawkers films, and the line to the player near
  if (!GAPIE.on || taktC(W, 'gapie') % 10) return;
  for (const p of W.peds) { if (p.mode !== 'gawk') { if (p.film) p.film = false; continue; } const V = p.look; if (!V || p.film != null && p.filmV === V.uid) continue;
    p.filmV = V.uid; p.film = gapieHash(p.x, p.y, W.cycle) < GAPIE.share; if (!p.film || V.nagr != null) continue; V.nagr = W.cycle;
    let best = null, bd = GAPIE.tell; for (const P of W.players) { if (P.bot || P.dead) continue; const q = P.foot || (P.car && P.car.st); if (!q) continue;
      const d = Math.hypot(q.x - V.st.x, q.y - V.st.y); if (d < bd) { bd = d; best = P; } }
    if (best) event(W, 'ped', GAPIE.lines[Math.floor(gapieHash(V.st.x, V.st.y, W.cycle) * GAPIE.lines.length)], best.id); } }
