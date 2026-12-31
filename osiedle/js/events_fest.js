// @furki rank=830 core
// @furki export=festSpots,festOf
// furki sandbox — Z236 C2 (GitHub PR #4 C; D197, OWN): the festival — „festyn” — one of the town's events (events_town.js EVDEFS, kind 'scena').
// Its place: a park's, the market's or the village's church square's lot (the map's data, as the market stalls), and the side street by it
// (closures.js closeStretches: a plain stretch between two junctions, one-way or two-way, whose closing leaves every junction reachable). The
// stage (2.4 × 1.2 b, drawn only: view_events.js) stands on the lot by the pavement, facing the street; three musicians on it (the band's
// look); the audience in three rows — on the pavement and on the carriageway, which is why the street is closed: one entry in the town's
// register (closures.js) from its planned start to its planned end, and while its people still stand there — the cars' routes and turns keep
// off it, no car is born in it, the events' ways on foot go round it; four cones at its two ends (the props' cones: a car pushes them). The
// crowd is in its own mode, `fest`, set through the arbiter (modes.js request: an activity, class 1 — a fright breaks into it, it comes back
// when the fright is over if the festival is still on); six are born out of view with the stage (from the town's pedestrian budget), and up
// to four passers-by within 7 b stop to listen (one draw each from the event's seed and their own number). Disrupted — one of them killed,
// carried on a bonnet, burning — it ends at once ('ranny'), everyone runs. At its time: the audience walks off, the musicians stay by the
// stage until it is out of everyone's view (then the stage, the cones and they are gone). Its planned end sends its band marching home
// (events_town.js evKid — the one chain, capped by TOWNEV.chain).
const FEST = { len: 2.4, depth: 1.2, mus: 3, call: 7, every: 30, sway: 12, tries: 4, slide: [0, 3, -3, 6, -6, 9, -9] };
function festMake(W, R, d, P, e) {   // events_town.js evMake: the stage and its street by the place P — or false (no plain side street there now)
  const pave = CITY.pave || 0.6;
  for (const S of closeStretches(P.x, P.y).slice(0, FEST.tries)) { if (!S.edges.length || !closeKeeps(S.edges)) continue;
    const v = S.c + S.s * (S.w / 2 + pave + 0.15 + FEST.depth / 2), at = (a, b) => (S.hz ? [a, b] : [b, a]), u0 = S.hz ? P.x : P.y;
    const u = FEST.slide.map((o) => clamp(u0 + o, S.a + 2, S.b - 2)).find((w) => [-1, 0, 1].every((k) => [-1, 1].every((m) => {   // (along the street from
      const [x, y] = at(w + k * FEST.len / 2, v + m * FEST.depth / 2); return evFree(W, x, y, 0.1); })));   // the place: the first stretch of lot that is clear)
    if (u == null) continue; const [sx, sy] = at(u, v);
    const q = { x: sx, y: sy, ax: S.hz ? 1 : 0, sd: S.s, sc: S.c, sw: S.w, sa: S.a, sb: S.b };
    if (!festSpots(q).seats.every(([x, y]) => !wetRaw(x, y) && !flyAt(x, y))) continue;
    const a0 = S.c - S.s * S.w / 2, a1 = S.c + S.s * (S.w / 2 + pave + 0.05);
    Object.assign(e, q, { edges: S.edges, box: S.hz ? [S.a, Math.min(a0, a1), S.b, Math.max(a0, a1)] : [Math.min(a0, a1), S.a, Math.max(a0, a1), S.b] });
    return true; }
  return false; }
function festSpots(e) {   // the musicians on the stage [x, y, h, colour], the audience's first six (mode `fest`), all eleven seats [x, y, h], the cones
  const pave = CITY.pave || 0.6, at = (a, b) => (e.ax ? [a, b] : [b, a]), u = e.ax ? e.x : e.y, v = e.ax ? e.y : e.x, n = e.ax ? [0, e.sd] : [e.sd, 0];
  const face = Math.atan2(-n[0], -n[1]) / D2R, look = Math.atan2(n[0], n[1]) / D2R;   // (the band faces the street, the audience the stage)
  const mus = ['band', 'bandL', 'band'].map((col, k) => [...at(u + (k - 1) * 0.7, v), face, col]);
  const rows = [[e.sc + e.sd * (e.sw / 2 + pave / 2), [-0.9, 0, 0.9]], [e.sc + e.sd * (e.sw / 2 - 0.45), [-1.35, -0.45, 0.45, 1.35]],
    [e.sc + e.sd * (e.sw / 2 - 1.05), [-1.3, -0.4, 0.5, 1.4]]];
  const seats = rows.flatMap(([c, L]) => L.map((o) => [...at(u + o, c), look]));
  const cones = [e.sa + 0.3, e.sb - 0.3].flatMap((a) => [-1, 1].map((k) => ['cone', ...at(a, e.sc + k * e.sw / 4), 0]));
  return { people: [...mus, ...seats.slice(0, 6).map(([x, y, h]) => [x, y, h, null, 'fest'])], crates: cones, seats }; }
const festOf = (W, p) => { const id = p.cev || p.fan; return (id && W.cityEvents && W.cityEvents.list.find((e) => e.id === id && e.box && e.st === 'on' && e.mat)) || null; };
const festFans = (W, e) => W.peds.filter((p) => p.fan === e.id);
function festFree(W, p) { p.fan = null; p.cev = null; p.crew = null; if (p.mode === 'fest') reroute(p); }   // a passer-by again
function stepFestPed(W, p) {   // sim.js stepSpecial, the mode `fest`: to his place before the stage, then he stands and sways to the tune
  const e = festOf(W, p); if (!e) { festFree(W, p); return true; } const S = festSpots(e).seats[p.fan ? p.seat : p.evk - FEST.mus]; if (!S) { festFree(W, p); return true; }
  const d = steer(W, p, S[0], S[1], CROWD.walk * 0.8, 0.02, false);
  if (d < 0.08) { p.walking = false; p.h = S[2] + FEST.sway * Math.sin((W.cycle + (p.pid || 0) * 7) / 9); } return true; }
function festStep(W, e) {   // events_town.js, a festival with its people: passers-by stop to listen (the seats no one holds)
  if ((W.cycle + e.id) % FEST.every) return; const d = evDef(e), fans = festFans(W, e); if (fans.length >= d.fans) return;
  const held = new Set([...evPeople(W, e).filter((p) => p.mode === 'fest' || p.crew === 'fest').map((p) => p.evk - FEST.mus), ...fans.map((p) => p.seat)]);
  const free = festSpots(e).seats.map((_, k) => k).filter((k) => !held.has(k)); let n = d.fans - fans.length;
  for (const p of W.peds) { if (!n || !free.length) break;
    if (p.mode !== 'walk' || p.role || p.crew || p.cev || p.fan || p.dog || p.cop || p.busk || p.scoot || Math.hypot(p.x - e.x, p.y - e.y) > FEST.call) continue;
    if (u01(h32(RND.EVENT, e.seed, p.pid || 0, 5)) >= 0.5) continue;   // (half of them: one draw each from the seed and his number)
    Object.assign(p, { fan: e.id, crew: 'fest', seat: free.shift() }); request(W, p, 'fest'); n--; } }
function festLeave(W, e, run) {   // the passers-by who stopped walk on (run: in a panic from the stage)
  for (const p of festFans(W, e)) { p.fan = null; p.crew = null; if (run && p.mode !== 'dead') { request(W, p, 'panic'); p.from = [e.x, e.y]; p.timer = REACT2.panicT; p.walking = true; }
    else if (p.mode === 'fest') reroute(p); } }
const festHurt = (W, e) => festFans(W, e).some((p) => p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning');
const festSeen = (W, e) => (!!e.stage && !NEAR.out(W, e.x, e.y, 2)) || festFans(W, e).some((p) => !NEAR.out(W, p.x, p.y, 1));
// D (zd, D382): the festival as a rule of the frame of places (venue.js): its stage and street (festMake), its spots, materialised only with the
// stage unseen and no car on the closed street (matOK); at its end the audience in the mode `fest` walks off, the rest stays to pack (stays)
VENUE.rule('scena', { stage: true, spots: (W, e) => festSpots(e), stays: (p) => p.mode !== 'fest',
  matOK: (W, e) => NEAR.out(W, e.x, e.y, 2) && !W.veh.some((V) => closeIn(e.box, V.st.x, V.st.y, 0.5)),
  make: (W, R, d, P, e, c0) => { if (!festMake(W, R, d, P, e)) return false; e.end = c0 + d.last[0] + Math.floor(R() * (d.last[1] - d.last[0])); return true; } });
