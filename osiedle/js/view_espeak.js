// @furki rank=1996 view
// furki — Z312, D315 (Michał 19.12 12:28: „Ej najpierw https://github.com/espeak-ng/espeak-ng to pokazałeś! I to brzmiało znośnie na prędkości
// 140-145 i z dodatkowymi białymi znakami lub interpunkcyjnymi dla dłuższych przerw przy wyłączonym głośnym wypowiadaniu interpunkcji”): the
// radio's Komputerek speaks with eSpeak-NG. This module is ours: it plugs eSpeak into LEKTOR (view_lektor.js) — L.esText (the line as eSpeak
// gets it), L.esSay (to the worker and back) — and starts, at the first spoken line, the module Worker js/lektor_espeak.mjs, which imports
// eSpeak-NG itself: NOT our code — GPL-3.0, https://github.com/espeak-ng/espeak-ng, the Emscripten build of the Echogarden project (npm
// @echogarden/espeak-ng-emscripten 0.3.5, https://github.com/echogarden-project/espeak-ng-emscripten), vendored with the Polish data alone by
// experiments/vendor_espeak.mjs into publish/osiedle/vendor/espeak-ng/ (espeak-ng.js 805 545 B + espeak-ng.data 735 678 B, COPYING;
// docs/THIRD-PARTY.md). Nothing is loaded before the first line; the synthesis runs in the worker, the page only makes one buffer of it.
// Voice pl, 145 words a minute, punctuation never read (eSpeak's default), pauses from punctuation and blank lines, numbers and hours as words,
// peak 0.7, a 6 ms fade at both ends, an 8 ms fade on stop — into the car radio's speaker (radio.js RADIO.spk), no crush. No Worker, a load
// error, or no Polish voice: L.es.err, and no voice at all — the caption alone (D333: the only engine). View and sound only, never in the tick.
if (typeof LEKTOR === 'object' && LEKTOR) (() => {
  const L = LEKTOR;
  L.esText = (text) => {   // the line as eSpeak gets it (D315): numbers in words, its own punctuation kept (its pauses at 145 words a minute:
    // „,” 0.28 s, „: ; — …” 0.38 s, „.” 0.48 s, a blank line 0.79 s — more dots or spaces add nothing, measured); the joke's „…” (setup →
    // punchline) becomes a blank line, the longest pause; a spaced hyphen a dash; brackets a comma; letters, digits and
    // . , ! ? : ; … — alone (eSpeak reads SSML, and looks other signs up in dictionaries we do not ship)
    const t = L.spoken(String(text).replace(/%/g, ' procent')).replace(/[^\p{L}\p{N}\s.,!?:;…—–()-]/gu, ' ').replace(/[„”"«»*[\]]/g, ' ').replace(/\s*[()]\s*/g, ', ')
      .replace(/([.!?])?\s*(?:…|\.\.\.)\s*/g, (m, p) => (p || '.') + '\n\n').replace(/\s+[-–]\s+/g, ' — ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n')
      .replace(/^[\s,.]+|\s+$/g, '').replace(/[ \t]+([.,!?:;])/g, '$1').replace(/,\s*([.!?:;—])/g, '$1').replace(/,(?=\S)/g, ', ');
    const u = t.replace(/[\s,;:—]+$/, ''); return u && !/[.!?]$/.test(u) ? u + '.' : u; };
  // ---- Komputerek = eSpeak-NG (D315) in a module Worker (js/lektor_espeak.mjs), started at the first spoken line, one line a message
  const here = typeof document === 'object' && document && document.currentScript && document.currentScript.src || '';
  const ES = L.es = { url: here ? here.replace(/[^/]*$/, 'lektor_espeak.mjs') : 'js/lektor_espeak.mjs', rate: 145, peak: 0.7, fade: 0.006, late: 4000,
    voice: { radio: { pitch: 50 }, wujek: { pitch: 34, rate: 135 }, mg: { pitch: 42 } }, w: null, err: null, seq: 0, wait: new Map(), loads: 0, got: 0, ms: 0, lateN: 0 };   // (lateN: lines too late —
  // dropped; o.late: the line's own limit, view_mowa.js — Z459 fix round)
  // (rate: words a minute, 140–145 — Michał 12:28; chosen by WER; peak 0.7 before the speaker's soft clip; late: a line not ready in 4 s is dropped)
  L.esLoad = () => {   // the worker, made once (no Worker, or it failed: null — the caption alone, D333)
    if (ES.err) return null; if (ES.w) return ES.w; if (typeof Worker !== 'function') { ES.err = 'no Worker'; return null; }
    try { const w = new Worker(ES.url, { type: 'module' }); ES.loads++;
      w.onmessage = (e) => { const r = e.data || {}, f = ES.wait.get(r.id); ES.wait.delete(r.id); if (f) f(r); };
      w.onerror = (e) => { ES.err = (e && e.message) || 'eSpeak-NG: the worker failed'; for (const f of ES.wait.values()) f({ err: ES.err }); ES.wait.clear(); };
      ES.w = w; } catch (e) { ES.err = String((e && e.message) || e); }
    return ES.w; };
  const clock = () => (typeof performance === 'object' && performance ? performance.now() : 0);
  L.esSay = (text, o, C, m) => {   // Komputerek: the line to the worker; its samples back → one buffer at the radio's volume; null: no worker
    const w = L.esLoad(), t = L.esText(text); if (!w || !t) return null;
    const P = ES.voice[o.persona || 'radio'] || ES.voice.radio, g = C.createGain(), t0 = clock(), id = ++ES.seq;
    g.gain.value = o.vol == null ? 0.9 : o.vol; g.connect(L.out(C, (o.persona || 'radio') === 'radio'));
    const h = { dur: 0, done: false, over: false, mute: false, mode: m, engine: 'espeak', srcs: [], ms: 0, late: 0 };
    const end = () => { if (h.over) return; h.over = true; ES.wait.delete(id); try { g.disconnect(); } catch (e) { } if (o.onend) o.onend(); };
    h.stop = () => {   // a fade (8 ms), not a cut: no click when the news is cut short
      if (h.over) return; const now = C.currentTime;
      try { g.gain.setTargetAtTime(0, now, 0.008); } catch (e) { } for (const s of h.srcs) { try { s.onended = null; s.stop(now + 0.05); } catch (e) { } }
      h.over = true; ES.wait.delete(id); if (typeof setTimeout === 'function') setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 120);
      if (o.onend) o.onend(); };
    ES.wait.set(id, (r) => {
      if (r.err) { ES.err = r.err; h.mute = true; end(); return; } ES.got++; ES.ms = Math.max(ES.ms, r.ms || 0); h.late = clock() - t0;   // (mute: the caption alone)
      if (h.over) return; if (h.late > (o.late || ES.late) || !r.pcm || !r.pcm.length) { if (h.late > (o.late || ES.late)) ES.lateN++; h.mute = true; end(); return; }
      const t1 = clock();
      try { const b = C.createBuffer(1, r.pcm.length, r.rate); b.getChannelData(0).set(r.pcm); const s = C.createBufferSource(); s.buffer = b; s.connect(g);
        s.onended = end; s.start(C.currentTime + 0.02); h.srcs.push(s); h.dur = h.late + 20 + r.pcm.length / r.rate * 1000; h.done = true; }
      catch (e) { L.err = e; h.mute = true; end(); }
      h.ms = clock() - t1; L.ms = h.ms; });
    w.postMessage({ id, text: t, rate: P.rate || ES.rate, pitch: P.pitch, peak: ES.peak, fade: ES.fade }); L.played++; L.last = text; return h; };
})();
