// furki — MANIFEST-AI AI-B5a (D92, OWN): a recording of your keys, to play a run back in a fresh world exactly and to measure a bot
// against a human. It keeps the world's seed and map and, step by step, the keys you held and the counters of your presses (in REC_K
// order, whole numbers); recHash is the trace of the cars, the people and you at the end (FNV-1a, as golden_test's). The page records
// with ?rec=1 and F9 saves the file; recPlay gives a step's keys back to tick.
const REC_K = ['throttle', 'brake', 'back', 'steer', 'fire', 'next', 'prev', 'horn', 'drift', 'sprint', 'jump', 'door'];
const recNew = (W, seed) => ({ v: 1, seed: seed ?? W.seed ?? 7, map: CITY ? 'miasto' : 'osiedle', c0: W.cycle, keys: [], hash: null });
const recPush = (R, c) => { R.keys.push(REC_K.map((k) => (c && c[k]) | 0)); };
const recPlay = (R, i) => { const a = R.keys[i] || [], o = {}; REC_K.forEach((k, j) => { o[k] = a[j] | 0; }); return o; };
function recHash(W) { let h = 0x811c9dc5; const mix = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  mix(W.veh.map((V) => V.st.x + ',' + V.st.y + ',' + V.st.heading + ',' + V.st.v + V.state).join(';')); mix(W.peds.map((p) => p.x + ',' + p.y + p.mode).join(';'));
  const me = posOf(W, W.players[0]); mix(JSON.stringify([me.x, me.y, me.heading, W.players[0].hp, W.cycle])); return h.toString(16).padStart(8, '0'); }
