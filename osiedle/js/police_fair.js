// @furki rank=1110 core
// @furki export=PVPCOP,copUnits,copRoom,copOrder,copFireBy,copsHome,pvpCrime,copUnitNew
// furki sandbox — Z150 (Michał 4.12: „Trzeba utemperować policję … boty na oczach policji spalają się nawzajem miotaczem, a oni ganiają mnie”)
// and Z164 („Nie może być tak, że przy jednej głowie policjanta pościgu ściga mnie policja całego miasta”). Every number OWN, per step
// (D107). Three switches on POLICE (police.js), each off = the trace before them byte for byte:
// - fair (D118): the blame goes to whoever did it — the player whose car hit the other car, whoever set the burning car alight, whoever
//   lit the burning passer-by — otherwise to nobody; never to the first player (in a network room the host). A player's comeback sends
//   home only his own police; a unit whose target left goes home (no fallback to the first player either). Every arrest is told to all.
// - pvp (D119, changes D49): a fight between players (bots too) that a police car or officer sees (as any crime: police.js policeNear)
//   is the attacker's crime — an assault +1 while he is below 2, at most once per 69 steps (3 s); a kill (frag) +1 while below 3; hitting
//   back within 115 steps (5 s) of being hurt by that player is self-defence ('obrona własna'). Passers-by never report a fight.
// - cap (D120, Z164): the most wanted is served first (wanted, then the freshest crime, then the id); a unit is a police car with the
//   officers who got out of it (or an officer from a stolen patrol car), and a player never has more units than his level allows
//   (POLICE.units: 0/1/1/2 at levels 0–3 OBS-mod S5) — patrols that join and new cars alike; the whole world at most POLICE.budget (8).
const PVPCOP = { assault: 2, kill: 3, every: 69, self: 115, out: 69 };   // (D119, OWN: caps, the gap between two assaults, the self-defence window — a brawl
// lasts while its hits come within it; out: a car you jumped out of is still yours this long)
const carBlame = (W, V) => W.players.find((Q) => !Q.foot && Q.car === V) || (V.outBy != null && W.cycle - V.outC <= PVPCOP.out
  ? W.players.find((Q) => Q.id === V.outBy) || null : null);   // Z150: who drives a car — or jumped out of it a moment ago (it rolls on: his doing)
const copUnitNew = (W) => (W.copN = (W.copN || 0) + 1);   // Z164: a unit's number (a car, then the officers out of it)
const copOnDuty = (p) => !!p.cop && !p.copOff && !GONE.has(p.mode);   // an officer still after somebody: on his feet, lying, swimming, carried (the verifier:
// one swimming out of the river was not counted and came back over the cap)
function copUnits(W, P) {   // Z164: how many units hunt P (null: the whole world, a roadblock too) — a chasing car and its officers on foot are one
  const S = new Set();
  for (const V of W.veh) if (V.cop && (V.cop.mode === 'chase' || (!P && V.cop.mode === 'block')) && V.state !== 'wreck' && !isDriven(W, V) && (!P || tgt(W, V.cop) === P.id))
    S.add(V.cop.u ?? V);
  for (const p of W.peds) if (copOnDuty(p) && (!P || tgt(W, p) === P.id)) S.add(p.unit ?? p);
  return S.size; }
function copTrim(W, P, n, noVan) {   // Z164: P keeps his first n units (cars first, in the world's order; a van last — noVan: none); the rest go home —
  // the cars stand till nobody sees them, the officers on foot walk off (coolWanted's drop; it trimmed only cars, never another unit's officers)
  const at = posOf(W, P), mine = (V) => V.cop && V.cop.mode === 'chase' && V.state !== 'wreck' && !isDriven(W, V) && tgt(W, V.cop) === P.id;
  const cars = W.veh.filter(mine).sort((a, b) => !!a.t.swat - !!b.t.swat), keys = cars.filter((V) => !(noVan && V.t.swat)).map((V) => V.cop.u ?? V);
  const vans = new Set(cars.filter((V) => noVan && V.t.swat).map((V) => V.cop.u ?? V));
  for (const p of W.peds) if (copOnDuty(p) && tgt(W, p) === P.id && !keys.includes(p.unit ?? p) && !vans.has(p.unit) && !(noVan && p.swat)) keys.push(p.unit ?? p);
  const keep = new Set(keys.slice(0, Math.max(0, n))); for (const V of cars) if (!keep.has(V.cop.u ?? V)) copGo(V);
  for (const p of W.peds) if (copOnDuty(p) && tgt(W, p) === P.id && !keep.has(p.unit ?? p)) copWalk(W, p, at); }
function copWalk(W, p, at) {   // an officer goes off duty and walks away from (at) a passer-by (callOff's way; one lying gets up for it, a swimmer
  // climbs out one)
  if (p.rail) { p.rail.off = { x: at.x, y: at.y }; return; }   // Z211: up at a station — down its stairs first (thirdrail.js copRail), then off
  if (p.mode === 'swim') { p.copOff = true; p.tk = null; return; } if (copHomeWalk(W, p)) return;   // (Z182: back to his unit's car — police_eyes.js)
  if (p.mode === 'down') p.after = ['flee', 80, W.cycle + 1e9]; else { request(W, p, 'flee'); p.timer = 80; } p.car = { st: { x: at.x, y: at.y } }; p.copOff = true; p.tk = null; }
const copRoom = (W, P, n, b = POLICE.budget) => copUnits(W, P) < n && copUnits(W, null) < b;   // a new unit for P: his level's count and the world's limit
const copHeat = (a, b) => (b.wanted || 0) - (a.wanted || 0) || (b.wantedT || 0) - (a.wantedT || 0) || (a.id > b.id) - (a.id < b.id);
const copOrder = (W) => (POLICE.cap && W.players.length > 1 ? [...W.players].sort(copHeat) : W.players);   // the most wanted first
function copFireBy(W, V) {   // Z150: who set a burning car alight (firetruck.js) — the player, or nobody
  return V.fireBy != null ? W.players.find((Q) => Q.id === V.fireBy) || null : null; }
const copGo = (V) => { V.cop.mode = 'leave'; };   // a unit goes home (the one write of its mode here — the AI-F3 ratchet)
function copsHome(W, P) {   // a player's comeback (sim.js playerOut): his police go home — before Z150 a human's sent away everybody's
  const own = POLICE.fair || P.bot; for (const V of W.veh) if (V.cop && (!own || tgt(W, V.cop) === P.id)) copGo(V);
  const home = (p) => (POLICE.fair ? copOnDuty(p) : copUp(p)) && !(own && tgt(W, p) !== P.id), at = posOf(W, P), S = new Set();   // (fair: a swimming one too)
  if (COPSEEN.on && MAPCAP.city) for (const p of W.peds) if (home(p) && !NEAR.out(W, p.x, p.y)) { copWalk(W, p, at); S.add(p); }   // v219: one in sight walks off
  W.peds = W.peds.filter((p) => S.has(p) || !home(p)); }
const COPSEEN = { on: true };   // v219 (OWN): a comeback's officers on foot in anyone's sight walk off (copWalk; copTidy takes them unseen) — before
// they vanished in a player's frame (z230_ahead_test zatoka: a respawn by his own officers); off: the trace before it. Towns only (CITY): the
// estate's pinned trace (golden_test 11c) holds such a comeback
function copsStay(W, P) {   // an arrest (police.js release): the arrested player's units in another player's view go home (a car stands till nobody sees it,
  // an officer walks off) — they used to
  // vanish there (chaos_courier: a rival bot's arrest); his own view jumps (the ARESZTOWANY screen), so for one player nothing changes
  const S = new Set(); if (!POLICE.fair || W.players.length < 2) return S; const at = posOf(W, P), Wo = { players: W.players.filter((Q) => Q !== P), magnet: W.magnet };
  for (const V of W.veh) if (V.cop && !isDriven(W, V) && tgt(W, V.cop) === P.id && !NEAR.out(Wo, V.st.x, V.st.y)) { copGo(V); S.add(V); }
  for (const p of W.peds) if (copOnDuty(p) && tgt(W, p) === P.id && !NEAR.out(Wo, p.x, p.y)) { copWalk(W, p, at); S.add(p); }
  return S; }
function pvpCrime(W, P, Q, killed) {   // weapons.js: player P hurt (killed) player Q — with the police looking it is P's crime
  if (!POLICE.pvp || !P || !Q || P === Q || polOf(W).off) return;   // (Z150 off: no police, no crime)
  const BR = W.brawls || (W.brawls = {}), key = P.id < Q.id ? P.id + '|' + Q.id : Q.id + '|' + P.id, br = BR[key], fresh = !br || W.cycle - br.c > PVPCOP.self;
  if (fresh) BR[key] = { a: P.id, c: W.cycle }; else br.c = W.cycle; const self = !fresh && BR[key].a === Q.id;   // self-defence: Q struck first in this brawl
  // (the verifier: 'he hit me lately' excused the attacker too once his victim fired back)
  const a = posOf(W, P), b = posOf(W, Q); if (!policeNear(W, a.x, a.y, zOfP(P)) && !policeNear(W, b.x, b.y, zOfP(Q))) return;   // nobody in blue saw it
  if (self) { if (W.cycle - (P.sdC ?? -1e9) >= PVPCOP.every) { P.sdC = W.cycle; event(W, 'wanted', 'obrona własna — policja nie reaguje', P.id); } return; }
  const lv = P.wanted || 0;
  if (killed ? lv >= PVPCOP.kill : lv >= PVPCOP.assault || W.cycle - (P.pvpC ?? -1e9) < PVPCOP.every) return;
  if (!killed) P.pvpC = W.cycle;
  raiseWanted(W, 1, `${killed ? 'zabójstwo' : 'napaść'} na oczach policji (${pvpName(Q)})`, P);
  if (W.players.length > 1) event(W, 'wanted', `policja widziała: ${pvpName(P)} → ${pvpName(Q)}`); }
// v277a (D2174; the grammar sweep 30.12: „policja widziała: Dzik [BOT] → 1”, „napaść na oczach policji (1)” — a bare id): a player with no name is
// „gracz N” here (the drawn text says him in the line's case, view_napisy.js napisGracz); weapons.js pname stays (its lines say „gracza” before it)
const pvpName = (P) => P.name || `gracz ${P.id}`;
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const k of Object.keys(W.brawls || {})) if (k.split('|').includes(String(id))) delete W.brawls[k]; });   // Z231 (D422)
