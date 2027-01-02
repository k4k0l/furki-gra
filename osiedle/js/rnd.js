// @furki rank=10 core
// @furki export=h32,u01,RND
// furki sandbox — MANIFEST-AI AI-F0 (§4.10, OWN D70): counter randomness. h32(a, b, …) mixes whole numbers into one 32-bit number —
// the same inputs give the same number on every machine and in every order of the world's steps, and no draw of anyone else's moves
// (unlike W.R, whose next number depends on everything drawn before). u01(h) makes it a fraction in [0, 1). RND names what a number is
// for, so two purposes never share a stream. Whole numbers only: a fraction would round differently on two machines — it throws.
const RND = { TASTE: 1, TRAIT: 2, GOAL: 3, DRV: 4, PACE: 5, RAM: 6, WRIGGLE: 7, LIFE: 8 };   // (RAM: Z213 police_ram.js; WRIGGLE: Z214 police_tackle.js; LIFE: Z230 life_call.js)
const rndMix = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };   // murmur3's fmix32
function h32(...xs) {
  let h = 0x811c9dc5;
  for (let i = 0; i < xs.length; i++) { const x = xs[i]; if (!Number.isInteger(x)) throw new Error(`h32: not a whole number: ${x}`); h = rndMix((h ^ rndMix(x | 0)) + 0x9e3779b9 | 0); }
  return h;
}
const u01 = (h) => h / 4294967296;
