// @furki rank=25 core
// @furki export=LIFE
// furki sandbox — F „Życie przy graczach” (PLAN-RAMY.md §3 F, v243, Z230; D368): the pools of life round the players. Each system that
// brings something to life near the players, puts it to sleep or removes it far from them had its own radius in its own constant (the
// audit of 19.12, docs/design/audyt-sprzezen-1912.md: „każdy system ma swój promień”). Now the radii are the parameters of one table of
// pools, here, and each system's constant reads its numbers from its pool — the same values, so the same game (the golden traces vs 9b06b02).
// A pool is registered by LIFE.pool with an id, ring [r0, r1], born, budget, spawn, step and z (an id twice throws; ring and born frozen):
//   ring — r0: within r0 b of a player the pool's things come to life (born, woken, an event put on the street); r1: past r1 b from
//          every player they go (removed unseen, asleep, packed away) — between the two nothing changes (the hysteresis);
//   born — the band a newcomer appears in, [lo, hi] b from the player it is born for (lo: never nearer; out of everyone's sight anyway);
//          without it [0, r0];
//   budget — how many (plain numbers, as the system's constant had them); spawn(W, P) — a newcomer for player P, where the system has
//   one function for it; step — where the system's own rule lives (module: function), for the reader; z — the Z the radius came with.
// v243 (zf review): so far a table of numbers — LIFE calls no pool's spawn, has no wake/sleep hooks and enforces no hysteresis; each system
// still applies its own radii in its own step (the plan's „one place decides” is the next step, not done here).
// A module of a new feature registers its own pool in its own file (LIFE.pool at load, rank after this one). Nothing here runs in the step:
// the order of the systems stays tick()'s (sim.js, PLAN-RAMY §7: „nie przenosić tick() do tablic faz”).
const LIFE = { P: {}, list: [],
  pool(d) { if (!d || typeof d.id !== 'string' || !Array.isArray(d.ring) || d.ring.length !== 2) throw new Error('LIFE.pool: { id, ring: [r0, r1] }');
    if (this.P[d.id]) throw new Error(`LIFE.pool: ${d.id} twice`);
    const ring = Object.freeze(d.ring.slice()), born = Object.freeze((d.born || [0, d.ring[0]]).slice());
    const p = Object.freeze({ ...d, ring, born, budget: Object.freeze({ ...(d.budget || {}) }) });
    this.P[d.id] = p; this.list.push(p); return p; },
  ring(id) { return this.P[id].ring; } };
// The pools of the systems that were there (v243 neutral: the numbers as their constants had them; the constants now read them from here)
LIFE.pool({ id: 'auta', ring: [26, 30], born: [11, 26], budget: { count: 18, cap: 44, osiedle: 20 }, z: 'v65, M2, Z148',   // world_city.js CITYTRAF, traffic.js TRAFFIC
  spawn: (W, P) => spawnTraffic(W, posOf(W, P), P), step: 'traffic_spawn.js: spawnStep; traffic.js: outlived' });
LIFE.pool({ id: 'piesi', ring: [24, 34], born: [9, 24], budget: { base: 32, per: 16, max: 72 }, z: 'v66, D74, Z230', step: 'sim.js: cityPeds' });   // sim.js CITYPEDS
LIFE.pool({ id: 'zwierzeta', ring: [36, 36], z: 'Z304', step: 'animals.js: stepAnimals (ANIM.wake)' });
LIFE.pool({ id: 'lotnisko', ring: [90, 90], z: 'Z247', step: 'airfield.js: stepAirfield (AIR.wake)' });
LIFE.pool({ id: 'baza', ring: [32, 32], z: 'Z276', step: 'base_army.js: stepPool (ARMY.pool.wake)' });
LIFE.pool({ id: 'baza-strata', ring: [40, 40], born: [40, 1e9], z: 'Z276', step: 'base_army.js: milUpkeep (ARMY.far — nobody within it: a lost truck stands again)' });
LIFE.pool({ id: 'deptak', ring: [32, 32], z: 'Z190', step: 'deptak.js: deptakPeds (DEPTAK.near)' });
LIFE.pool({ id: 'plaza', ring: [34, 34], born: [0, 24], z: 'Z3', step: 'beach.js: beachPeds (BEACH.near, BEACH.reach)' });
LIFE.pool({ id: 'wydarzenia', ring: [26, 30], z: 'Z236', step: 'events_town.js: stepTownEvents (TOWNEV.near, TOWNEV.far)' });
LIFE.pool({ id: 'wesele', ring: [26, 26], z: 'Z236', step: 'events_wed.js: wedMat (WED.near)' });
LIFE.pool({ id: 'taksowki', ring: [26, 30], z: 'Z238', step: 'taxi.js: stepTaxi (TAXI.near, TAXI.far)' });
LIFE.pool({ id: 'zlecenia', ring: [30, 30], z: 'Z238', step: 'jobs.js: stepJobs (JOBS.near)' });
LIFE.pool({ id: 'roboty', ring: [22, 22], born: [8, 22], z: 'Z192', step: 'crews.js: roadStart (ROADJOB.near, ROADJOB.far)' });
LIFE.pool({ id: 'mpo', ring: [22, 22], z: 'K27', step: 'gates.js: stepTownGates (DEPOT.near)' });
