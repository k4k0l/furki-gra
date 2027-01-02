// @furki rank=1979 view
// furki — v285g (D3019–D3021; AGENTOWE v2 §15: „własny czat trybuny, który MG czyta i komentuje, ale nie traktuje jako intencji”): „głos z trybuny”
// on the page. The host: a spectator's {kind: 'krzyk'} (session.mjs hooks.krzyk, town_demo.mjs) → czatZTrybuny — the limits (mg_trybuna.js
// glosGate: one line per spectator per 20 s, three per minute for the room), the text cleaned as every chat line (chatClean), a hub line of the
// kind 'widz' named „Trybuna N” (N — the spectator's number on this host) shown and relayed to every guest and spectator (czatOut — it calls
// mgHear for a player's line only), then the automat's stand inbox (glosHear): he may mock the stand, never obey it. The spectator's page:
// czatTrybNie — his refusal on his own screen. The stand's lines have their own colour; everything is text (textContent), never markup.
const TGV = { gate: null, n: 0, nr: new WeakMap(), col: '#d6a8ff' };
if (typeof CZATCOL === 'object') CZATCOL.widz = TGV.col;
if (typeof CZATV === 'object' && !CZATV.kinds.includes('trybuna')) CZATV.kinds.push('trybuna');   // (a guest's page keeps the kind of his answer)
function czatZTrybuny(link, p) {   // host: a spectator's line → { ok, why, line? }
  const w = czatW(); if (typeof TGLOS !== 'object' || !TGLOS.on) return { ok: false, why: 'wyłączone' };
  if (!w || !p || typeof p.text !== 'string') return { ok: false, why: 'pusto' }; const t = chatClean(p.text); if (!t) return { ok: false, why: 'pusto' };
  const r = (TGV.gate || (TGV.gate = glosGate(czatNow))).ok(link, p.k); if (!r.ok) return r;
  let nr = TGV.nr.get(link); if (!nr) TGV.nr.set(link, (nr = ++TGV.n));
  const L = czatHub().add('widz', null, `Trybuna ${nr}`, t); if (!L) return { ok: false, why: 'pusto' };
  czatOut(L); if (CZATV.on) glosHear(w, L); return { ok: true, why: '', line: L }; }
function czatTrybNie(why) {   // the spectator's page: the host refused his line (only he sees why)
  czatShow({ kind: 'chat', n: 0, who: 'sys', from: null, name: '', text: `(okrzyk nie poszedł: ${chatClean(why).slice(0, 80) || 'odmowa'})` }); }
