// @furki rank=615 core
// @furki export=PAMS,stepPamStrz,pamsZna
// @furki switch=PAMS url=pamstrz default=on z=Z124 d=D1414 v=v271 — PAMS=0: przechodnie nie pamiętają, kto strzelał (jak przed zboty)
// @furki phase=stepPamStrz | F7 piesi | oba | Z124 (zboty, D1414): pamięć strzelca — przechodzień, który widział strzał gracza, ucieka od niego później
// furki — Z124 (MANIFEST-AI §4.5 „pamięć zdarzeń”; zboty, D1414, OWN): people remember who shot. A walker who saw a player fire (the shot's
// record on the stimulus bus, stim.js — its place is the shooter's, its src the player's id — within its sound's reach and in a clear line
// from him) keeps { id, step } for PAMS.keep steps. Afterwards, the first time that player comes on foot within PAMS.near b of him with a
// clear line, he knows him: „To ten, co strzelał!” to you (one line a walker), a scream, and he runs from you (the blast's panic, peds_react.js)
// — the gun need not be in your hand any more. In a car you are a car (nobody sees your face through it). Choices by the step and the walker's
// own fields, never a random stream; nothing else reads it. The bus is read only here (stim.js: „nikt w kroku nie czyta” until now).
const PAMS = { on: CITYSW('pamstrz', typeof FURKI_PAMS !== 'undefined' ? FURKI_PAMS : true), every: 5, keep: 3600, quiet: 150, near: 3.5, runT: 90,
  lines: ['„To ten, co strzelał!”', '„To on! On strzelał!”', '„Ludzie, uciekajcie, to ten bandzior!”', '„Znowu ten psychol z pistoletem!”'] };
const PAMSOK = new Set(['walk', 'cross', 'idle', 'chat', 'gawk', 'sit', 'couple', 'busWait', 'listen', 'ice', 'tip']);   // (calm enough to notice)
const pamsZna = (W, p, id) => !!(p.strz && p.strz.id === id && W.cycle - p.strz.c <= PAMS.keep);   // does walker p remember player id shooting
function stepPamStrz(W) {   // every PAMS.every steps: who saw a shot, who knows the shooter again
  if (!PAMS.on || W.cycle % PAMS.every || !W.peds.length) return; const c = W.cycle;
  for (const q of W.stim || []) { if (q.k !== 'shot' || c - q.c >= PAMS.every || typeof q.src !== 'number' || !W.players.some((P) => P.id === q.src)) continue;
    for (const p of W.peds) { if (p.dog || p.cop || (!PAMSOK.has(p.mode) && p.mode !== 'panic')) continue;
      if (Math.hypot(p.x - q.x, p.y - q.y) > q.r || !stimClear(p.x, p.y, q.x, q.y)) continue; p.strz = { id: q.src, c, told: false }; } }
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || P.busted || f.pp) continue;
    for (const p of W.peds) { const m = p.strz; if (!m || m.id !== P.id || c - m.c > PAMS.keep || c - m.c < PAMS.quiet || !PAMSOK.has(p.mode) || p.dog || p.scoot) continue;
      if (Math.hypot(p.x - f.x, p.y - f.y) > PAMS.near || !stimClear(p.x, p.y, f.x, f.y)) continue;
      if (p.mate) p.mate.mate = null; modeKeep(W, p); request(W, p, 'panic'); p.from = [f.x, f.y]; p.timer = PAMS.runT; p.mate = null; p.look = null;
      W.sfx.push({ type: 'scream' }); m.c = c;   // (he runs; his fright starts the memory anew — he will know you again)
      if (!m.told && !P.bot) { m.told = true; const L = PAMS.lines[(Math.floor(p.x * 7 + p.y * 13) >>> 0) % PAMS.lines.length];
        event(W, 'ped', `przechodzień cię poznał: ${L} — ucieka od ciebie`, P.id); } } } }
