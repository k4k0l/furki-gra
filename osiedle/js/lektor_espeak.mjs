// lektor_espeak.mjs — Z312 (D315; Michał 19.12 12:28: „najpierw https://github.com/espeak-ng/espeak-ng to pokazałeś! I to brzmiało znośnie
// na prędkości 140-145 i z dodatkowymi białymi znakami lub interpunkcyjnymi dla dłuższych przerw przy wyłączonym głośnym wypowiadaniu
// interpunkcji”): the radio's „Komputerek” = eSpeak-NG, the Polish voice. NOT a page script (no @furki header, never in index.html): a module
// Worker that view_lektor.js starts at the first spoken line, so the synthesis never runs on the page's thread; Node imports it too
// (experiments/lektor_wer.mjs, z312_lektor_test.js). eSpeak-NG is not our code: GPL-3.0, https://github.com/espeak-ng/espeak-ng, built for the
// browser by the Echogarden project (npm @echogarden/espeak-ng-emscripten 0.3.5, https://github.com/echogarden-project/espeak-ng-emscripten),
// vendored by experiments/vendor_espeak.mjs with the Polish data alone (publish/osiedle/vendor/espeak-ng/, its COPYING; docs/THIRD-PARTY.md).
// In: { id, text, rate, pitch, range, peak, fade } — text already prepared by LEKTOR.esText (numbers in words, the pauses as punctuation and
// blank lines); out: { id, pcm: Float32Array (mono), rate: 22 050, ms, n } or { id, err }. Punctuation is never read aloud (eSpeak's
// default, kept: no --punct); the level: the peak scaled to `peak` (never over 1), DC taken off, a raised-cosine fade in and out (`fade` s).
import init from '../vendor/espeak-ng/espeak-ng.js';
let M = null, V = null;
export async function ready() {   // the engine and the Polish voice, once
  if (!V) { M = await init(); V = new M.eSpeakNGWorker(); if (V.set_voice('pl') !== 0) throw new Error('eSpeak-NG: no Polish voice'); }
  return V; }
export async function phonemes(text) {   // what eSpeak will say, as its phoneme mnemonics (the tests: no punctuation read aloud)
  const w = await ready(), p = w.text_to_phonemes(String(text)).ptr; let e = p; while (M.HEAPU8[e]) e++;
  return new TextDecoder().decode(M.HEAPU8.slice(p, e)); }
export async function synth(o) {   // one line → its samples
  const w = await ready(), t0 = performance.now();
  w.rate = o.rate || 145; w.pitch = o.pitch == null ? 50 : o.pitch; w.range = o.range == null ? 50 : o.range;
  const parts = []; let n = 0;
  w.synthesize(String(o.text || ''), (a) => { if (a && a.length) { parts.push(a); n += a.length; } return false; });
  const pcm = new Float32Array(n); let k = 0, pk = 1e-9, dc = 0;
  for (const a of parts) for (let i = 0; i < a.length; i++) { const v = a[i] / 32768; pcm[k++] = v; dc += v; }
  dc = n ? dc / n : 0; for (let i = 0; i < n; i++) { pcm[i] -= dc; pk = Math.max(pk, Math.abs(pcm[i])); }
  const g = Math.min(o.gain || 1, (o.peak || 0.7) / pk), f = Math.min(Math.round((o.fade == null ? 0.006 : o.fade) * w.samplerate), n >> 2);
  for (let i = 0; i < n; i++) { const e = Math.min(i, n - 1 - i); pcm[i] *= g * (e < f ? 0.5 - 0.5 * Math.cos(Math.PI * e / f) : 1); }
  return { id: o.id, pcm, rate: w.samplerate, n, ms: performance.now() - t0 }; }
if (typeof WorkerGlobalScope !== 'undefined' && typeof self === 'object' && self instanceof WorkerGlobalScope) {   // (as a Worker: a line a message)
  self.onmessage = async (e) => { const o = e.data || {};
    try { const r = await synth(o); self.postMessage(r, [r.pcm.buffer]); } catch (err) { self.postMessage({ id: o.id, err: String(err && err.message || err) }); } }; }
