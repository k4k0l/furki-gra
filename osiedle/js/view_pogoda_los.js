// @furki rank=1796 view
// furki — Z393 (zspawn, D762): a page in play draws each game's weather seed (pogoda_los.js POGLOS.draw: Math.random, the page's only — the
// core never draws a random number); a ?test or ?scena page does not (its weather the world's seed: the probes and scenes see what they saw).
try { const q = typeof location !== 'undefined' ? location.search || '' : '';
  if (typeof POGLOS === 'object' && !/[?&](test|scena)\b/.test(q)) POGLOS.draw = () => (Math.random() * 2147483647) | 0; } catch (e) { /* no address */ }
