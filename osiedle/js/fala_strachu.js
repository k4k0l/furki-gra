// @furki rank=617 core
// @furki export=FALA,stepFala
// @furki switch=FALA url=fala default=on z=Z124 d=D1990 v=v275 — FALA=0: strach się nie niesie — po strzale odchodzą tylko ci w 3 b, bez fali (jak v274)
// @furki phase=stepFala | F7 piesi | miasto | Z124 (v275o, D1990): fala strachu — kto słyszał strzał albo widzi uciekającego, ucieka też (AI-P5 bez grafu)
// furki — Z124 (MANIFEST-AI §4.5 „zarażanie strachem”, AI-P5 without the pavement graph; v275o, D1990, OWN): the fear wave. Shooting or a blast on
// the stimulus bus (stim.js; a fresh record within FALA.near b of a human player — the wave is for eyes, nobody's elsewhere) starts it — a blast,
// a series or one shooter's second shot within FALA.burst steps (one lone shot stays S4's: the 3 b ring walks off slowly, the rest look on): the calm
// walkers within its sound's reach (6 b a shot, 10 a blast; the 3 b ring weapons.js scare sends walking off slowly too) are due to run after
// FALA.delay steps; whoever runs (panic, the blast's run of peds_react.js, away from the shot's place — the wave goes outwards) passes it on to
// the calm ones within FALA.see b who see him (a clear line, stim.js stimClear), each a generation further and less likely (FALA.p), FALA.gen
// generations deep, at most FALA.max people a wave. After the run they go back to what they did (modes.js modeKeep). A scream now and then.
// Bookkeeping on the walkers themselves (p.fala { g, c, x, y, due }) and one counter in W (W.falaN): no list of objects in W, nothing per
// step while it is 0 and no fresh shot is near a player (every FALA.every steps, a look at the bus's ≤ 64 records). Choices by a hash of the
// place and the step (peds_react.js hash3), never a random stream.
const FALA = { on: CITYSW('fala', typeof FURKI_FALA !== 'undefined' ? FURKI_FALA : true), every: 5, near: 28, see: 3, gen: 3, p: [0.9, 0.75, 0.55, 0.4],
  delay: [3, 14], keep: 45, max: 40, runT: 75, scream: 0.25, fresh: 5, burst: 30, burstR: 4 };
const FALAOK = new Set(['walk', 'cross', 'idle', 'chat', 'gawk', 'sit', 'couple', 'busWait', 'listen', 'ice', 'tip']);   // (calm enough to catch it)
const falaCalm = (p) => FALAOK.has(p.mode) && !p.dog && !p.cop && !p.scoot && !p.role && !p.kier;
function falaHuman(W, x, y) { for (const P of W.players) { if (P.bot || P.dead) continue; const q = P.foot || (P.car && P.car.st);
  if (q && Math.abs(q.x - x) < FALA.near && Math.abs(q.y - y) < FALA.near) return true; } return false; }
function falaDue(W, p, g, x, y, k) {   // p will run from (x, y) in a few steps, generation g
  const d = FALA.delay; p.fala = { g, c: -1, x, y, due: W.cycle + d[0] + Math.floor(hash3(p.x, p.y, W.cycle + k) * (d[1] - d[0] + 1)) }; W.falaN = (W.falaN || 0) + 1; }
const falaBurst = (W, q) => q.k === 'boom' || q.n >= 2 || W.stim.some((o) => o !== q && o.k === 'shot' && o.src === q.src && q.c - o.c > 0 && q.c - o.c <= FALA.burst
  && Math.abs(o.x - q.x) < FALA.burstR && Math.abs(o.y - q.y) < FALA.burstR);   // a blast, a series (a machine gun: one record, n ≥ 2), or one shooter's second shot within FALA.burst steps
function stepFala(W) {   // every FALA.every steps, after the people's own reactions (sim.js tick, F7)
  if (!FALA.on || W.cycle % FALA.every || !W.peds.length) return; const c = W.cycle;
  for (const q of W.stim || []) { if ((q.k !== 'shot' && q.k !== 'boom') || c - q.c >= FALA.fresh || (W.falaN || 0) >= FALA.max || !falaHuman(W, q.x, q.y) || !falaBurst(W, q)) continue;
    for (const p of W.peds) { if (p.fala || !(falaCalm(p) || (p.mode === 'flee' && !p.kier)) || (W.falaN || 0) >= FALA.max) continue; const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d > q.r || hash3(p.y, p.x, c) >= FALA.p[0]) continue; falaDue(W, p, 0, q.x, q.y, 1); } }
  if (!W.falaN) return; let live = 0; const run = [];
  for (const p of W.peds) { const f = p.fala; if (!f) continue;
    if (f.c < 0) { if (c < f.due) { live++; continue; }
      if (!falaCalm(p) && p.mode !== 'flee') { p.fala = null; continue; }   // (he is busy with something worse — or dead)
      if (p.mate) p.mate.mate = null; modeKeep(W, p); if (!request(W, p, 'panic')) { p.fala = null; continue; }
      p.from = [f.x, f.y]; p.timer = FALA.runT; p.mate = null; p.look = null; p.walking = true; f.c = c;
      if (hash3(p.x, p.y, c + 7) < FALA.scream) W.sfx.push({ type: 'scream', x: p.x, y: p.y }); }
    if (c - f.c > FALA.keep + FALA.runT) { p.fala = null; continue; } live++;   // (the wave has passed him: he may catch the next one)
    if (f.g < FALA.gen && c - f.c <= FALA.keep && p.mode === 'panic') run.push(p); }
  for (const s of run) { const f = s.fala, pk = FALA.p[f.g + 1];
    for (const p of W.peds) { if (live >= FALA.max) break; if (p.fala || !falaCalm(p)) continue; const dx = p.x - s.x, dy = p.y - s.y;
      if (Math.abs(dx) > FALA.see || Math.abs(dy) > FALA.see || dx * dx + dy * dy > FALA.see * FALA.see) continue;
      if (hash3(p.x + s.x, p.y + s.y, c) >= pk || !stimClear(s.x, s.y, p.x, p.y)) continue; falaDue(W, p, f.g + 1, f.x, f.y, 3); live++; } }
  W.falaN = live; }
