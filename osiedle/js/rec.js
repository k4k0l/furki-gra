// @furki rank=60 core
// @furki export=recCmd,REC_K,recNew,recPush,recPlay,recHash,recStart,recPog
// furki — MANIFEST-AI AI-B5a (D92, OWN): a recording of your keys, to play a run back in a fresh world exactly and to measure a bot
// against a human. It keeps the world's seed and map and, step by step, the keys you held and the counters of your presses (in REC_K
// order, whole numbers); recHash is the trace of the cars, the people and you at the end (FNV-1a, as golden_test's). The page records
// with ?rec=1 and F9 saves the file; recPlay gives a step's keys back to tick.
const REC_K = ['throttle', 'brake', 'back', 'steer', 'fire', 'next', 'prev', 'horn', 'drift', 'sprint', 'jump', 'door'];
const recNew = (W, seed) => ({ v: 1, seed: seed ?? W.seed ?? 7, map: MAPNOW.id, c0: W.cycle, pog: recPog(W), keys: [], hash: null });   // Z233: the board's id
// from the registry (map_registry.js; till v225 every town board — zatoka too — was saved as 'miasto')
// Z393 (zspawn, D762, review must-fix): `pog` — the game's weather seed (pogoda_los.js pogSeedOf: a page in play draws its own each game). The
// weather's clock (the rain, the wet ground's grip) steps the cars, so a replay pins it before its first step (recStart; recPlay with the world
// does it at step 0) — never the replaying page's own draw. An older recording (no `pog`) was made when the clock was the world seed's: it plays with that.
function recPog(W) { return typeof pogSeedOf === 'function' ? pogSeedOf(W) | 0 : W.seed | 0; }   // (on a page in play this draws the game's seed now)
function recStart(R, W) { W.pogSeed = (R && R.pog != null ? R.pog : W.seed) | 0; return W; }   // the recorded weather seed on the replay's fresh world
const recPush = (R, c) => { R.keys.push(REC_K.map((k) => (c && c[k]) | 0)); };
// Z281 (D223): the tape's commands in the same recording — optional `cmds`: [step, { seq, by, op, a }], still version 1. recPlay(R, i, W) queues
// step i's for the host's phase #0 (tape.js tapeQueue), so a replay runs each at the step it ran; without W or cmds — as before.
const recCmd = (R, i, m) => { (R.cmds || (R.cmds = [])).push([i, { seq: m.seq, by: m.by, op: m.op, a: m.a }]); };
const recPlay = (R, i, W) => { const a = R.keys[i] || [], o = {}; REC_K.forEach((k, j) => { o[k] = a[j] | 0; }); if (W && i === 0) recStart(R, W);   // (Z393: the weather seed)
  if (W && R.cmds && typeof tapeQueue === 'function') for (const [j, m] of R.cmds) if (j === i) tapeQueue(W, { ...m, c: W.cycle + 1 }); return o; };
function recHash(W) { let h = 0x811c9dc5; const mix = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  mix(W.veh.map((V) => V.st.x + ',' + V.st.y + ',' + V.st.heading + ',' + V.st.v + V.state).join(';')); mix(W.peds.map((p) => p.x + ',' + p.y + p.mode).join(';'));
  const me = posOf(W, W.players[0]); mix(JSON.stringify([me.x, me.y, me.heading, W.players[0].hp, W.cycle])); return h.toString(16).padStart(8, '0'); }
