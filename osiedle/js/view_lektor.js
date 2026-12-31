// @furki rank=1995 view
// Switches (the page's): ?lektor=komputerek (the default) | spiker | sys (the browser's speechSynthesis — D330: a LOCAL Polish voice only,
// localService, else the caption alone; never a network voice — radio_news.js N.voice) | 0 (the caption alone); kept in
// USTAWIENIA → LEKTOR ('furki.lektor', the address wins). The old ?lektor=atari (gone, D333) reads as komputerek. Z312, D296, D315, D333.
// furki — Z312 (lektor.md; D295–D299, D315–D317, D333): the radio's reader. KOMPUTEREK: eSpeak-NG via view_espeak.js (L.esSay). This module
// keeps the setting, the line's numbers and hours as Polish words (L.spoken, used by L.esText) and the output (the car radio's speaker,
// RADIO.spk). One engine (D333, Michał 19.12 15:54: the 1982 synthesizer out, eSpeak only): eSpeak unable to run — no
// Worker, a failed load — gives no voice at all, the caption alone (never another engine, never a network voice). View and sound only,
// never in the tick. `LEKTOR.say(text, { persona, vol, onend })` → `{ dur, stop(), over, mute }` or null; `voiceSay(text, persona)`: MG1's uncle.
// Spiker: no pack yet — it speaks as Komputerek.
const LEKTOR = (() => {
  const MODES = ['komputerek', 'spiker', 'off'];   // (D315: Komputerek = eSpeak-NG; D333: no Atari)
  const NAMES = { komputerek: 'KOMPUTEREK', spiker: 'SPIKER', off: 'WYŁĄCZONY', sys: 'SYSTEMOWY' };
  // ---- numbers as Polish words (cardinal; hours: the feminine ordinal, „piętnasta trzydzieści”)
  const U = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście',
    'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście'];
  const TENS = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt'];
  const HUND = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset'];
  const ORD = ['zero', 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta',
    'trzynasta', 'czternasta', 'piętnasta', 'szesnasta', 'siedemnasta', 'osiemnasta', 'dziewiętnasta', 'dwudziesta'];
  function num(n) {   // 0 … 999 999 as words
    n = Math.floor(Math.abs(n)); if (n < 20) return U[n]; if (n >= 1e6) return String(n).split('').map((d) => U[+d]).join(' ');
    const out = [], th = Math.floor(n / 1000), r = n % 1000;
    if (th) { const l = th % 10, t = th % 100; out.push(th === 1 ? 'tysiąc' : num(th) + (l >= 2 && l <= 4 && (t < 12 || t > 14) ? ' tysiące' : ' tysięcy')); }
    if (r >= 100) out.push(HUND[Math.floor(r / 100)]); const t = r % 100;
    if (t >= 20) { out.push(TENS[Math.floor(t / 10)]); if (t % 10) out.push(U[t % 10]); } else if (t || !out.length) out.push(U[t]);
    return out.join(' '); }
  const hourW = (h) => (h <= 20 ? ORD[h] : 'dwudziesta ' + ORD[h - 20]);   // 0–24
  const minW = (m) => (m === 0 ? '' : m < 10 ? ' zero ' + U[m] : ' ' + num(m));
  const spoken = (t) => t   // hours, decimals, numbers, abbreviations in words (the case kept)
    .replace(/\b([01]?\d|2[0-4]):([0-5]\d)\b/g, (m, h, mm) => hourW(+h) + minW(+mm))
    .replace(/\b(godzina|godz\.)\s+([01]?\d|2[0-4])\b(?![,:]\d)/gi, (m, w, h) => 'godzina ' + hourW(+h))
    .replace(/(\d+),(\d+)/g, (m, a, b) => num(+a) + ' przecinek ' + b.split('').map((d) => U[+d]).join(' '))
    .replace(/\d+/g, (m) => ' ' + num(+m) + ' ')
    .replace(/\bkm\/h\b/gi, 'kilometrów na godzinę').replace(/\bul\./gi, 'ulica').replace(/\bnr\b/gi, 'numer');
  // ---- the setting and the voice
  const q = typeof location === 'object' && location && location.search ? new URLSearchParams(location.search) : null;
  const store = (v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('furki.lektor')); localStorage.setItem('furki.lektor', JSON.stringify(v)); }
    catch (e) { return null; } return v; };
  const L = { MODES, NAMES, num, hourW, spoken, played: 0, mute: 0, ms: 0, last: null, err: null };
  L.def = 'komputerek';   // D315: eSpeak (view_espeak.js), after the speech-recognition test (WER ≤ 30 %)
  L.which = () => { const u0 = q && q.get('lektor'), u = u0 === 'atari' ? 'komputerek' : u0; if (u === '0' || u === 'off') return 'off';   // (D333: atari gone)
    if (u === 'sys' || MODES.includes(u)) return u; const s = store(); return MODES.includes(s) ? s : L.def; };
  L.set = (m) => (MODES.includes(m) ? store(m) : null);
  L.next = () => L.set(MODES[(MODES.indexOf(L.which()) + 1) % MODES.length]);
  L.out = (C, radio) => {   // where it goes: the car's speaker (radio.js) for the radio, the master otherwise
    const R = typeof RADIO === 'object' && RADIO && typeof RADIO.spk === 'function' ? RADIO : null;
    return (radio && R && R.spk(C)) || (typeof SND === 'object' && SND && SND.out) || C.destination; };
  L.say = (text, o = {}) => {   // { persona: 'radio' | 'wujek' | 'mg', vol 0–1, onend, ctx } → eSpeak's handle, or null: off, no sound, or
    // eSpeak unable (no Worker, a failed load: L.es.err) — D333: then the caption alone, L.mute counts it; a line that fails later: h.mute
    const m = L.which(); if (m === 'off' || m === 'sys') return null;
    const C = o.ctx || (typeof SND === 'object' && SND && SND.ctx) || null;
    const h = C && typeof L.esSay === 'function' ? L.esSay(text, o, C, m) : null; if (!h && C) L.mute++; return h; };
  return L; })();
function voiceSay(text, persona = 'wujek', opts = {}) { return (LEKTOR.speak || LEKTOR.say)(text, { ...opts, persona }); }   // MG1: the uncle (Z341: the queue, view_mowa.js)
if (typeof TITLE === 'object' && TITLE && Array.isArray(TITLE.set) && !TITLE.set.some((r) => r.t === 'LEKTOR')) {   // USTAWIENIA → LEKTOR, under RADIO
  const at = TITLE.set.findIndex((r) => r.t === 'RADIO');
  TITLE.set.splice(at >= 0 ? at + 1 : TITLE.set.length - 1, 0, { t: 'LEKTOR', val: () => LEKTOR.NAMES[LEKTOR.which()], flip: () => LEKTOR.next(),
    d: 'GŁOS WIADOMOŚCI RADIA ZATOKA · SPIKER: NA RAZIE KOMPUTEREK' }); }
