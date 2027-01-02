// @furki rank=2009 core
// @furki export=bronFxOf,bronFxApply,bronArmsOf,bronHeldOf
// furki — M2 (D564, OWN) in the network game, A2's entries (netf.js): what the guest needs to see the new weapons as the host does. Key bx —
// the ray's beams and the Tesla bombs going off in his view (their step, so they fade on his clock as on the host's), and the people shaking
// from a bomb (their net ids: the peds' rows carry a shock only for one up at a station, town.mjs); on a change and once a second. Key ba —
// his own count of the three new weapons (the frame's arms carry the four old ones and the gadgets, town.mjs); on a change and once a second,
// kept by the guest (W.netBronInv, replicate.mjs). The ash, the charred bodies, the smears of the crawling: netgore.js gb as every body.
// D571: bx's 4th — the players (and bots) in his view shaking from a Tesla bomb, or dead of ash or charred (their bodies' records draw them;
// view_bron.js bronWalker), only while there is one: [id, 1 | 2 | 3, …].
const BRONNET = { beams: 8, teslas: 6, zap: 24 }, br3 = (v) => Math.round(v * 1000) / 1000;
function bronFxOf(W, id, c) {   // NETF bx: [beams, bombs, the shocked people's ids] in his view, or null (none: nothing)
  const B = (W.beams || []).filter((b) => c.near(b.x0, b.y0) || c.near(b.x1, b.y1)).slice(-BRONNET.beams).map((b) => [br3(b.x0), br3(b.y0), br3(b.x1), br3(b.y1), b.t0, b.z || 0]);
  const T = (W.teslas || []).filter((t) => c.near(t.x, t.y)).slice(-BRONNET.teslas).map((t) => [br3(t.x), br3(t.y), t.r, t.t0, t.z || 0]);
  const Z = (c.pedN || W.peds || []).filter((p) => p.mode === 'porazony' && c.near(p.x, p.y)).slice(0, BRONNET.zap).map((p) => c.nid(p)), Q = [];
  for (let j$0 = 0, A$0 = W.players || []; j$0 < A$0.length; j$0++) { const P = A$0[j$0];
    const f = P.foot, k = P.dead ? (P.ash != null ? 2 : P.charred ? 3 : 0) : P.zap && P.zap.tesla ? 1 : 0; if (k && f && c.near(f.x, f.y)) Q.push(P.id, k); }
  return Q.length ? [B, T, Z, Q] : B.length || T.length || Z.length ? [B, T, Z] : null; }   // (D571: the players' 4th — [id, 1 shaking · 2 ash · 3 charred, …])
function bronFxApply(W, d) {   // replicate.mjs: the guest's copies — W.beams, W.teslas as the host's, the shaking marked on his peds
  const [B, T, Z] = Array.isArray(d) ? d : [[], [], []];
  W.beams = (B || []).map(([x0, y0, x1, y1, t0, z]) => ({ x0, y0, x1, y1, t0, z })); W.teslas = (T || []).map(([x, y, r, t0, z]) => ({ x, y, r, t0, z }));
  const S = new Set(Z || []); if (W.byNid) for (const [nid, p] of W.byNid) if (S.has(nid) && p.mode === 'porazony') p.zap = p.zap || { t: 0 };
  const K = new Map(), L = (Array.isArray(d) && d[3]) || []; for (let i = 0; i + 1 < L.length; i += 2) K.set(L[i], L[i + 1]);   // D571: the players shaking, of ash, charred
  for (const P of W.players || []) { const k = K.get(P.id) || 0; P.zap = k === 1 ? P.zap || { t: 0, tesla: 1 } : P.zap && P.zap.tesla ? null : P.zap;
    P.ash = k === 2 ? 1 : null; P.charred = k === 3 ? 1 : null; } }
function bronArmsOf(W, id, c) {   // NETF ba: his count of the new weapons [saw, ray, tesla], or null when he has none of them
  const P = c.P, n = P && P.inv ? BRON.types.map((t) => P.inv[t] || 0) : []; return n.some((k) => k > 0) || (P && BRON.types.includes(P.weapon)) ? n : null; }
function bronHeldOf(W, id, c) {   // NETF bh (Z434, D866): the weapon in the other players' hands in his view [id, key, …] — his picture draws it, held along
  // their aim (view_ludzie.js ludHeld: Q.held); null when none of them holds one (his own: the frame's arms)
  const out = []; for (const P of W.players || []) { const f = P.foot; if (P.id !== id && f && P.weapon && c.near(f.x, f.y)) out.push(P.id, P.weapon); }
  return out.length ? out : null; }
NETF.add({ key: 'bx', name: 'bronFx', on: () => BRON.on, of: bronFxOf, send: (o) => o || [[], [], []], apply: (W, d) => bronFxApply(W, d) });
NETF.add({ key: 'ba', name: 'bronArms', on: () => BRON.on, of: bronArmsOf, send: (o) => o || [0, 0, 0], apply: (W, d, g) => {
  const inv = {}; BRON.types.forEach((t, k) => { inv[t] = Array.isArray(d) ? d[k] || 0 : 0; }); W.netBronInv = inv;
  const me = W.players && W.players.find((Q) => Q.id === g.me); if (me && me.inv) Object.assign(me.inv, inv); } });
NETF.add({ key: 'bh', name: 'bronHeld', of: bronHeldOf, send: (o) => o || [], apply: (W, d, g) => {   // (the end told once: [] — nobody holds one)
  const K = new Map(); for (let i = 0; i + 1 < (d || []).length; i += 2) K.set(d[i], d[i + 1]);
  for (const P of W.players || []) if (P.id !== g.me) P.held = K.get(P.id) || null; } });
