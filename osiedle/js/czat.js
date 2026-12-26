// @furki rank=888 core
// @furki export=CZAT,chatClean,chatHub,chatGuest
// furki — Z313 (D290; D224 changed by D253: the chat for everyone, not only the console): the chat's rules, no page in it (view_czat.js draws
// and types; the network page relays). The host (or the solo page) owns one hub: every line gets its number from it (n, 1, 2, …), the
// sender is whoever the CONNECTION says (an id in a packet is never read), the text is cleaned (chatClean: ≤ 160 letters, no control or
// zero-width characters, one space) and it is only ever shown as text. Per sender at most 1 line a second with a burst of 5 (a token
// bucket on the host's clock), and a guest's own counter k: a packet sent twice (a retry, a reconnect) is taken once. A guest keeps the
// numbers it has seen (chatGuest): the host's last 20 lines sent again after a reconnect show once. Lines are not in the world W and never
// on the tape — the game master answers them through the tape (mg_auto.js); a recording keeps them beside it as the view's data.
const CZAT = { max: 160, raw: 4000, rate: 1, burst: 5, hist: 20, keep: 60, who: ['gracz', 'mg', 'sys'] };
function chatClean(s) {   // any input → one line of plain text, '' when nothing is left
  let t = ''; try { t = typeof s === 'string' ? s : s == null ? '' : String(s); } catch (e) { t = ''; }
  t = t.slice(0, CZAT.raw); if (t.normalize) t = t.normalize('NFC');
  t = t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, CZAT.max).join('').trim(); }
let H0 = 0;   // (two hubs in one page — a test's — never share an id)
function chatHub(now = () => 0) {   // the host's hub: its lines, `say`, `add`, `since`
  const H = { n: 0, lines: [], seat: {}, id: (Math.floor(now() * 1000) >>> 0).toString(36) + '-' + (H0++).toString(36) };
  H.add = (who, from, name, text) => { const t = chatClean(text); if (!t) return null;
    const L = { kind: 'chat', h: H.id, n: ++H.n, who: CZAT.who.includes(who) ? who : 'sys', from: Number.isInteger(from) ? from : null, name: chatClean(name).slice(0, 24), text: t };
    H.lines.push(L); if (H.lines.length > CZAT.keep) H.lines.shift(); return L; };
  H.say = (from, name, text, k) => {   // a player's line: from — the id the connection (or this keyboard) gives, never the packet's
    if (!Number.isInteger(from)) return { ok: false, why: 'kto?' }; const S = H.seat[from] || (H.seat[from] = { tok: CZAT.burst, t: now(), k: 0 });
    if (k != null) { if (!Number.isSafeInteger(k) || k <= S.k) return { ok: false, why: 'powtórka' }; }
    S.tok = Math.min(CZAT.burst, S.tok + (now() - S.t) / 1000 * CZAT.rate); S.t = now(); if (S.tok < 1) return { ok: false, why: 'za szybko' };
    const t = chatClean(text); if (!t) return { ok: false, why: 'pusto' }; S.tok -= 1; if (k != null) S.k = k;
    return { ok: true, why: '', line: H.add('gracz', from, name, t) }; };
  H.since = (n = 0) => H.lines.filter((L) => L.n > n).slice(-CZAT.hist);
  H.forget = (from) => { delete H.seat[from]; };   // Z231 (D422): a guest left — his limit's seat goes (an id is never given again: town.mjs has, addBot)
  return H; }
function chatGuest() {   // a guest's side: each line of the host once, in its order; a new host (another hub) starts the count again
  const G = { h: null, n: 0, lines: [] };
  G.accept = (p) => { if (!p || typeof p !== 'object' || p.kind !== 'chat' || !Number.isSafeInteger(p.n) || p.n < 1 || typeof p.h !== 'string') return null;
    if (p.h !== G.h) { G.h = p.h; G.n = 0; } if (p.n <= G.n) return null; G.n = p.n;
    const L = { kind: 'chat', h: p.h, n: p.n, who: CZAT.who.includes(p.who) ? p.who : 'sys', from: Number.isInteger(p.from) ? p.from : null,
      name: chatClean(p.name).slice(0, 24), text: chatClean(p.text) }; if (!L.text) return null;
    G.lines.push(L); if (G.lines.length > CZAT.keep) G.lines.shift(); return L; }; return G; }
