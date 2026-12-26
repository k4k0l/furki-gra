// @furki rank=893 core
// @furki export=OBJDEF,OBJNET,odefMake,odefUse,odefOf,odefByName,odefHost,odefAccept
// furki — Z319 „obiekty jako dane” (19.12, z Z310: „kształt jak ludzik ale porusza się jak bardzo wolne auto jednak zachowuje się jak
// podklasa pieszego i porusza na chodniku”; PLAN-RAMY §3 „C. Encje, krok 2”; docs/AGENTOWE-FURKI.md §10 OBJDEF; D257, D373, OWN). What
// moves is made of five parts — wyglad (look), ruch (motion), zachowanie (behaviour), cechy (traits), cialo (body) — and a definition is
// data: every field against an allowlist (enums, finite numbers in a range, at most 3 hex colours), nothing else (no code, no text but a
// plain name, no picture address); the copy kept is frozen and named by its digest (FNV-1a of its canonical JSON — the same on every
// machine). A field is here only when something reads it (objstep.js, view_objdef.js): a part grows with its next client, not before.
// The containers stay where they are (W.peds, W.veh, the animals): an entity carries `def` — the digest — and odefOf finds it.
//   `odefMake(spec)` gives `{ def }` or `{ why }` — the walidator (a refusal says why; nothing is kept)
//   `odefUse(W, def)` gives the digest; `W.odefs` (made by the first use: no use, no field — the golden traces) holds ≤ 8 a match
//   `odefOf(W, o)` gives the definition of `o.def`: the world's, then the ones a guest was sent (OBJNET), then the catalogue's (OBJDEF.CAT)
//   `odefHost()` gives `{ packet(W, who), sent(who, packet), forget(who) }` — the host: the definitions a guest's link (`who`, an object) was not told yet, as one `control` packet; sent marks them told
//     { kind: 'odef', defs } sent before the frame that first shows them (session.mjs publish, as vdefs in D227); odefAccept(packet) —
//     the guest checks each again and keeps it under its own digest. A page without this file ignores the packet and draws a plain person.
const OBJDEF = { max: 8, keep: 32, parts: ['wyglad', 'ruch', 'zachowanie', 'cechy', 'cialo'],
  S: { wyglad: { baza: ['enum', ['pieszy']], postawa: ['enum', ['stoi', 'siedzi']], rekwizyt: ['enum', ['brak', 'wozek']], kolory: ['cols', 3], skala: ['num', 0.8, 1.2] },
    ruch: { rodzaj: ['enum', ['kola_wolne']], vmax: ['num', 0.005, 0.06], przysp: ['num', 0.0005, 0.01], skret: ['num', 1, 20], kraweznik: ['enum', ['tak', 'obnizenia']] },
    zachowanie: { mozg: ['enum', () => Object.keys(OBRAIN).filter((k) => OBRAIN[k].obj)], siec: ['enum', ['chodnik']], odstep: ['num', 0.3, 2] },
    cechy: { panika: ['num', 0, 1] },
    cialo: { hp: ['int', 1, 1], masa: ['num', 0.1, 2], po_smierci: ['enum', ['cialo', 'rekwizyt']] } },   // (hp: one hit as a passer-by — more waits for Z303's body)
  CAT: {}, byDig: {} };
const OBJNET = { defs: {} };   // a guest's: the definitions the host sent (by digest)
const odefOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const odefPlain = (o) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return false; const p = Object.getPrototypeOf(o); return p === null || Object.getPrototypeOf(p) === null; };   // (a plain object of any realm: a test's vm context too)
function odefField(t, v) {   // one field against its rule → the value kept, or undefined
  if (t[0] === 'enum') { const L = typeof t[1] === 'function' ? t[1]() : t[1]; return typeof v === 'string' && L.includes(v) ? v : undefined; }
  if (t[0] === 'num') return typeof v === 'number' && Number.isFinite(v) && v >= t[1] && v <= t[2] ? v : undefined;
  if (t[0] === 'int') return Number.isInteger(v) && v >= t[1] && v <= t[2] ? v : undefined;
  if (t[0] === 'cols') return Array.isArray(v) && v.length >= 1 && v.length <= t[1] && v.every((c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) ? v.map((c) => c.toLowerCase()) : undefined;
  return undefined; }
function odefDigest(d) { const s = JSON.stringify(d); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, '0'); }
function odefMake(spec) {   // → { def } (frozen, its digest in def.dig) | { why }
  if (!odefPlain(spec)) return { why: 'definicja nie jest obiektem' };
  for (const k of Object.keys(spec)) if (k !== 'id' && k !== 'nazwa' && !OBJDEF.parts.includes(k)) return { why: 'nieznane pole: ' + String(k).slice(0, 20) };
  if (typeof spec.id !== 'string' || !/^[a-z_]{1,16}$/.test(spec.id)) return { why: 'złe id' };
  if (typeof spec.nazwa !== 'string' || !/^[a-ząćęłńóśźż ]{1,24}$/i.test(spec.nazwa)) return { why: 'zła nazwa' };
  const d = { id: spec.id, nazwa: spec.nazwa };
  for (const part of OBJDEF.parts) { const S = OBJDEF.S[part], a = spec[part]; if (!odefPlain(a)) return { why: 'brak części: ' + part };
    for (const k of Object.keys(a)) if (!odefOwn(S, k)) return { why: `nieznane pole: ${part}.${String(k).slice(0, 20)}` };
    const o = {}; for (const k of Object.keys(S)) { const v = odefField(S[k], odefOwn(a, k) ? a[k] : undefined); if (v === undefined) return { why: `złe pole: ${part}.${k}` }; o[k] = v; }
    d[part] = o; }
  d.dig = odefDigest(d); for (const part of OBJDEF.parts) { if (d[part].kolory) Object.freeze(d[part].kolory); Object.freeze(d[part]); }
  return { def: Object.freeze(d) }; }
function odefUse(W, def) {   // the definition into this match's list (≤ 8 different) → its digest, or null when the list is full
  const L = W.odefs || {}; if (!L[def.dig] && Object.keys(L).length >= OBJDEF.max) return null; L[def.dig] = def; W.odefs = L; return def.dig; }
const odefOf = (W, o) => (o && o.def && ((W && W.odefs && W.odefs[o.def]) || OBJNET.defs[o.def] || OBJDEF.byDig[o.def])) || null;
const odefByName = (id) => OBJDEF.CAT[id] || null;
function odefHost() {   // the host's bookkeeping: which digests each guest's link was told (a link that goes takes its memory with it)
  const told = new WeakMap(); return {
    packet(W, who) { const L = W && W.odefs; if (!L) return null; const t = told.get(who), defs = Object.keys(L).filter((dig) => !t || !t.has(dig)).map((dig) => L[dig]);
      return defs.length ? { kind: 'odef', defs } : null; },
    sent(who, pk) { const t = told.get(who) || new Set(); for (const d of pk.defs) t.add(d.dig); told.set(who, t); },   // (only a packet the link took: a failed send is told again)
    forget(who) { told.delete(who); } }; }
function odefAccept(packet) {   // a guest: every definition checked again, kept by the digest it really has → how many it kept
  if (!packet || !Array.isArray(packet.defs)) return 0; let n = 0;
  for (const spec of packet.defs.slice(0, OBJDEF.max)) { const s = odefPlain(spec) ? { ...spec } : null; if (s) delete s.dig; const r = s ? odefMake(s) : { why: 'x' };
    if (!r.def || (!OBJNET.defs[r.def.dig] && Object.keys(OBJNET.defs).length >= OBJDEF.keep)) continue; OBJNET.defs[r.def.dig] = r.def; n++; }
  return n; }
{ const wozek = odefMake({ id: 'wozek', nazwa: 'wózek inwalidzki',   // the first client (Z319, Z318): a person in a wheelchair — sits, rolls like a very slow car,
  // goes along the pavement and over the kerb only where it is lowered (a junction's crossing), in a column; a car's hit: he falls, the chair rolls on
  wyglad: { baza: 'pieszy', postawa: 'siedzi', rekwizyt: 'wozek', kolory: ['#3a3f46', '#9aa3ad'], skala: 1 },
  ruch: { rodzaj: 'kola_wolne', vmax: 0.022, przysp: 0.0012, skret: 6, kraweznik: 'obnizenia' },   // (vmax: a third of a walk, PACE.mid 0.065)
  zachowanie: { mozg: 'kolumna', siec: 'chodnik', odstep: 0.55 }, cechy: { panika: 0 }, cialo: { hp: 1, masa: 0.35, po_smierci: 'rekwizyt' } }).def;
  OBJDEF.CAT.wozek = wozek; OBJDEF.byDig[wozek.dig] = wozek; }
