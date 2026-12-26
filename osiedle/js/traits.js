// @furki rank=30 core
// @furki export=TRAITS,pedTraits,drvOf
// furki — MANIFEST-AI AI-F4 (§4.6, §4.7; D89, OWN): who a person and a driver are — pure functions of the world's seed and their own
// number (rnd.js h32, no draw of W.R), nothing kept: a person's seven traits in 0–1, each the mean of two counter draws (most people
// middling, few at the ends: mean 1/2, variance 1/24); a driver's numbers for the coming IDM and personality (AI-T1, AI-T2), plain JSON.
// Read by nothing in the step yet (AI-P3–P5 and AI-T2 will), so the traces stay as they are.
const TRAITS = ['courage', 'curiosity', 'social', 'temper', 'alert', 'pace', 'lawful'];
const traitDraw = (s, id, k, purpose) => (u01(h32(s, id, purpose, k, 0)) + u01(h32(s, id, purpose, k, 1))) / 2;
function pedTraits(seed, pid) {   // { courage, curiosity, social, temper, alert, pace, lawful }
  const o = {}; TRAITS.forEach((t, k) => { o[t] = traitDraw(seed | 0, pid | 0, k, RND.TRAIT); }); return o; }
const DRVR = { v0: [0.14, 0.24], T: [24, 54], s0: [0.25, 0.6], a: [0.008, 0.016], b: [0.012, 0.024] };   // b/step, steps, b, b/step²
const DRV_KEYS = ['politeness', 'patience', 'aggression', 'amberRisk', 'redRun', 'hornUse', 'rageProb', 'curiosity', 'parkProb'];
function drvOf(seed, uid) {   // a driver: IDM's v0 (b/step), T (steps), s0 (b), a and b (b/step²), nine leanings in 0–1, a panic and a taste seed
  const s = seed | 0, u = uid | 0, d = (k) => traitDraw(s, u, k, RND.DRV), o = {};
  Object.keys(DRVR).forEach((k, i) => { const [lo, hi] = DRVR[k]; o[k] = lo + (hi - lo) * d(i); });
  DRV_KEYS.forEach((k, i) => { o[k] = d(10 + i); }); o.redRun *= 0.2; o.rageProb *= 0.3;   // (running a red light, road rage: rare)
  o.panicMode = ['flee', 'freeze', 'bail'][h32(s, u, RND.DRV, 30) % 3]; o.tasteSeed = h32(s, u, RND.DRV, 31); return o; }
