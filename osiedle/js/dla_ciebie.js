// @furki rank=293 core
// @furki export=DLACIEBIE,ROJ,evDla,rojAt,rojNear,PERGRACZ,WSTRZAS,wstrzas,shakeOf,nearP
// @furki phase=rojAt | F10 domknięcie kroku | oba | odrodzenie martwego pieszego: miejsce przy człowieku, przy którym najpuściej (Z232 ROJ, D3032; wył. albo jeden: przy pierwszym)
// @furki switch=DLACIEBIE url=dlaciebie default=on z=Z232 d=D3030 v=v285h — DLACIEBIE=0: the lines said to „you” (wsiadasz, wyciągasz, zeszłeś z dachu, wleczesz
// @furki switch=DLACIEBIE — trupa …) go to everyone in a network room again, as v285d (dla_ciebie.js evDla)
// @furki switch=ROJ url=roj default=on z=Z232 d=D3032 v=v285h — ROJ=0: a new passer-by, dog walker, scooter rider and busker is born round the first player
// @furki switch=ROJ — only and the estate's spawn keeps away from him alone, as v285d (dla_ciebie.js rojAt, rojNear)
// @furki switch=PERGRACZ url=pergracz default=on z=Z232 d=D3034 v=v285h — PERGRACZ=0: an angry driver with nobody named goes for the first
// @furki switch=PERGRACZ — player (and with the first out of the world back to his car even when he honked at another), a dead owner's dog for the
// @furki switch=PERGRACZ — first player within 10 b, not the killer or the nearest, as v285h before (dla_ciebie.js nearP)
// @furki switch=WSTRZAS url=wstrzas default=on z=Z232 d=D3036 v=v285h — WSTRZAS=0: the screen shake is one number of the world (W.shake) — both
// @furki switch=WSTRZAS — halves of a split screen shake with it, a guest of a room never, the first player alone for a blow, as before (wstrzas, shakeOf)
// furki — Z232 (6.12, Michał through ChatGPT, GitHub #3 §3: „Ryzyko to narastające zależności i wspólny mutowalny stan”; docs/tick-phases.md
// „Zostawione”: the two named steps; D3030–D3039, OWN, branch v285h). (1) DLACIEBIE: a line said to „you” — the one who gets in, pulls a driver
// out, jumps out, climbs a roof, drags a body under his car — was told to every player of a room (event without `to`: town.mjs sends it to
// each guest, view_msgs.js shows it to each half). evDla(W, kind, text, P) tells P alone (sim.js event's `to`, eventsFor), the kind's cooldown
// kept per reader (zycie.js feedSkip: a line with `to` has the cooldown W.feedCdTo names — set here to its kind's, as a line to all had).
// Alone in the world nothing he sees changes (eventsFor gives him the same lines). (2) ROJ: the people born „out of sight” (crowd.js refill,
// the respawn in tick, dogs.js walker, scooters.js rider, busker.js busker) were placed round the first player — W.players[0] (posOf(W) with
// no player): the town's ring round him, the estate's lot away from him alone, so in a room the second player's street never filled and a
// passer-by could be born in front of his car. rojAt(W): the human with the fewest living people within CITYPEDS.far (ties: the first —
// alone: him, as before; bots — the courier's rival — are not counted); rojNear(W, x, y, far): the estate's spawn keeps 9 b from every human. Off (or one player):
// the old reads in the old order. Cost: one pass over the people per player, only when one is born (every 20 c at most for the crowd).
const DLACIEBIE = { on: CITYSW('dlaciebie', typeof FURKI_DLACIEBIE !== 'undefined' ? FURKI_DLACIEBIE : true) };
const ROJ = { on: CITYSW('roj', typeof FURKI_ROJ !== 'undefined' ? FURKI_ROJ : true), keep: 9 };   // keep: the estate's „out of sight” (sim.js spawnPed, as before)
function evDla(W, kind, text, P) {   // a line to P alone („dla Ciebie”); DLACIEBIE off or nobody: to all, as before
  if (!DLACIEBIE.on || !P) return event(W, kind, text);
  const cd = typeof FEEDLOK === 'object' && FEEDLOK.cd ? FEEDLOK.cd[kind] : 0;   // (its kind's cooldown, now his own)
  if (cd) (W.feedCdTo || (W.feedCdTo = {}))[`${P.id}|${text}`] = cd;
  return event(W, kind, text, P.id);
}
const rojEyes = (W) => (W.players || []).filter((Q) => !Q.bot);   // the people who look: the humans (a bot needs no street round him — the courier's rival)
function rojAt(W) {   // where the next person born out of sight is placed round: the human with the fewest living people near (ROJ off, one human: the first)
  const L = rojEyes(W); if (!ROJ.on || L.length < 2) return posOf(W);
  const far = CITYPEDS.far; let best = null, bn = Infinity;
  for (const P of L) { const q = posOf(W, P); let k = 0;
    for (const p of W.peds) if (p.mode !== 'dead' && p.mode !== 'gone' && Math.abs(p.x - q.x) < far && Math.abs(p.y - q.y) < far && Math.hypot(p.x - q.x, p.y - q.y) < far) k++;
    if (k < bn) { bn = k; best = q; } }
  return best;
}
function rojNear(W, x, y, far) {   // sim.js spawnPed: a spot too near to be born at — within 9 b of far (and, ROJ with two or more players, of any player)
  if (Math.hypot(x - far[0], y - far[1]) < ROJ.keep) return true;
  const L = rojEyes(W); if (!ROJ.on || L.length < 2) return false;
  return L.some((P) => { const q = posOf(W, P); return Math.hypot(x - q.x, y - q.y) < ROJ.keep; });
}
// (3) PERGRACZ (D3034–D3035): the behaviours that went for the first player alone, now for the one it is about — the nearest placed one
// (nearP), or the one who did it. One player: nobody else to choose, the same reads in the same order.
const PERGRACZ = { on: CITYSW('pergracz', typeof FURKI_PERGRACZ !== 'undefined' ? FURKI_PERGRACZ : true) };
function nearP(W, x, y, ok) {   // the living player with a place nearest (x, y) — ties: the first; skipped when ok says no; none placed: null
  let best = null, bd = Infinity; for (const Q of W.players || []) { if (Q.dead || !(Q.foot || Q.car) || (ok && !ok(Q))) continue;
    const q = Q.foot || Q.car.st, d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = Q; } }
  return best; }
// (4) WSTRZAS (D3036–D3037): the screen shake per viewer. W.shake stays the world's number (its writes as before — tests and the switch off read
// it); beside each write wstrzas(W, n, who) records it for whom it is: who — a player (his blow: a beating, a fall, the third rail …), a vehicle
// (whoever sits in it: a kerb, a bump, a landing) or a place {x, y} / [x, y] (a blast, a wall, a wrecked shop front: each player near it, full
// within WSTRZAS.near, fading to nothing at WSTRZAS.far). W.shk[id] = [n, the cycle]: it fades one a step, as W.shake does in tick — no step of
// its own, nothing in the trace (golden hashes no shake). shakeOf(W, P): what P's screen shakes by (render.js); a guest gets his own in the
// frame (NETF 'sk', only while it lasts and once when it ends). Off: everybody's screen W.shake, a guest none — as before.
const WSTRZAS = { on: CITYSW('wstrzas', typeof FURKI_WSTRZAS !== 'undefined' ? FURKI_WSTRZAS : true), near: 8, far: 20 };
const shkLeft = (W, o) => (o ? Math.max(0, o[0] - Math.max(0, (W.cycle || 0) - o[1])) : 0);
function wstrzas(W, n, who) {   // n for who's viewers (a player, a vehicle, a place); a stronger one left from before stays
  if (!(n > 0) || !who || !W.players || !W.players.length) return; const S = W.shk || (W.shk = {});
  const put = (Q, k) => { const v = Math.round(n * k); if (v > 0 && v > shkLeft(W, S[Q.id])) S[Q.id] = [v, W.cycle || 0]; };
  if (W.players.includes(who)) return put(who, 1);
  if (who.st && who.t) { for (const Q of W.players) if (!Q.foot && Q.car === who) put(Q, 1); return; }
  const x = Array.isArray(who) ? who[0] : who.x, y = Array.isArray(who) ? who[1] : who.y; if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  for (const Q of W.players) { const q = Q.foot || (Q.car && Q.car.st); if (!q) continue; const d = Math.hypot(q.x - x, q.y - y);
    put(Q, d <= WSTRZAS.near ? 1 : d >= WSTRZAS.far ? 0 : (WSTRZAS.far - d) / (WSTRZAS.far - WSTRZAS.near)); } }
function shakeOf(W, P) {   // what P's screen shakes by now (off: the world's one number, as before)
  if (!WSTRZAS.on) return W.shake || 0; return P && W.shk ? shkLeft(W, W.shk[P.id]) : 0; }
NETF.add({ key: 'sk', on: () => WSTRZAS.on, of: (W, id) => { const o = W.shk && W.shk[id]; return shkLeft(W, o) > 0 ? o : null; },
  apply: (W, d, g) => { (W.shk || (W.shk = {}))[g.me] = Array.isArray(d) ? d : null; } });   // (the guest: his own shake, the host's cycle as his W.cycle)
onPlayerGone((W, id) => { if (W.shk) delete W.shk[id]; });   // Z231 (v283 D3086): a gone player's shake forgotten — z231_soak: key W.shk.<id>
