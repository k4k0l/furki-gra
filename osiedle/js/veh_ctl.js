// @furki rank=1025 core
// @furki export=VCTL,vctlAwake,vctlPick,vctlControl
// @furki phase=vctlAwake | F3 ruch pojazdów | oba | w pętli aut (D335): czy stojące auto bez gracza się budzi — po rangach VCTL: wracające na pas, radiowóz w pościgu/odjeździe (copSteps), noga martwego, walec, łódź, gospodarstwo (farmAwake pisze V.farm.last), wyścig
// @furki phase=vctlControl | F3 ruch pojazdów | oba | w pętli aut (D335): sterowanie auta bez gracza — najniższa ranga VCTL, której is() jest prawdą (nie wrak): aiControl, copControl, rollerControl, boatControl, farmControl, dragControl
// furki — framework C, step 1 (PLAN-RAMY.md §3 C, Z232, D335): who drives a vehicle no player drives. sim.js tick asked seven conditions in
// a row (v241: the rejoin driver, the police, a dead driver's foot, the roller crew, the shuttle, the farm, the drag racer) and, before them, an
// eighth with the same exceptions: a standing car nobody drives sleeps (no step at all) unless one of them wakes it. Now one table:
// `VCTL.def(name, { rank, is, awake, control })` — `is(W, V)`: this controller owns V; `awake(W, V)`: it wakes V standing still (none — is);
// `control(W, V)`: the car's controls this step. The lowest rank whose is() holds drives (never a wreck: it rolls out with its brakes as
// before); a tie of ranks is an error at def time. Players and the rails come first in sim.js, as before. The order of the ranks below is
// v241's order exactly (zc1_vehctl_test.js checks the old chain and this table on every combination of the seven and on recorded runs).
const VCTL = { list: [], def(name, o) {
  if (!Number.isFinite(o.rank) || typeof o.is !== 'function' || typeof o.control !== 'function') throw new Error(`VCTL.def ${name}: rank, is, control`);
  if (this.list.some((c) => c.name === name)) throw new Error(`VCTL.def: ${name} twice`);
  const t = this.list.find((c) => c.rank === o.rank); if (t) throw new Error(`VCTL.def ${name}: rank ${o.rank} ties ${t.name}`);
  this.list.push({ name, rank: o.rank, is: o.is, awake: o.awake || o.is, control: o.control }); this.list.sort((a, b) => a.rank - b.rank); } };
function vctlAwake(W, V) { for (const c of VCTL.list) if (c.awake(W, V)) return true; return false; }   // (in rank order: farmAwake writes its clock)
function vctlPick(W, V) { if (V.state === 'wreck') return null; for (const c of VCTL.list) if (c.is(W, V)) return c; return null; }
function vctlControl(W, V) { const c = vctlPick(W, V); return c ? c.control(W, V) : null; }
// The table (v241). The functions are looked up when called: their modules load after this one on the page (police.js, drag.js …).
const rejoining = (W, V) => !!(V.ai && V.ai.rejoin && !V.ai.hit);
VCTL.def('rejoin', { rank: 10, is: rejoining, control: (W, V) => aiControl(W, V) });   // traffic.js: off the rails, crawling back to its lane
VCTL.def('cop', { rank: 20, is: (W, V) => !!V.cop, awake: (W, V) => copSteps(V), control: (W, V) => copControl(W, V) });   // police.js; awake: chase/leave (police_eyes.js)
VCTL.def('stuckGas', { rank: 30, is: (W, V) => !!V.stuckGas, control: () => ({ throttle: 1, brake: 0, steer: 0, back: 0 }) });   // K37: a dead driver's foot on the pedal
VCTL.def('roller', { rank: 40, is: (W, V) => !!V.roller, control: (W, V) => rollerControl(W, V) });   // K33: the roller crew (surface.js)
VCTL.def('boat', { rank: 50, is: (W, V) => !!V.boat, control: (W, V) => boatControl(W, V) });   // the shuttle (swim.js)
VCTL.def('farm', { rank: 60, is: (W, V) => !!V.farm, awake: (W, V) => !!(V.farm && !V.farm.off && farmAwake(W, V)), control: (W, V) => farmControl(W, V) });   // wies.js (Z268)
VCTL.def('drag', { rank: 70, is: (W, V) => !!V.drag, control: (W, V) => dragControl(W, V) });   // the strip's racer (drag.js)
