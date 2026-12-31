// @furki rank=1064 core
// furki — Z440 D3b (zlanD, D892; noc 27.12): the players' frags to every network guest — one shared key of the frame (NETF 'fr', netf.js), told
// when it changes and once a second: [[id, frags], …] of the players with a frag, [] once when none has one any more. The guest's copy keeps them
// in W.netFrags (id → frags); his score table (view_bots.js botRows) shows them beside the points. Nothing here steps the world: the host's frame
// only, the guest's copy only (town.mjs and room.mjs untouched — the registry's own way, as karty.js 'ek').
function rywalFrags(W) {   // the host: what each guest is told
  const o = W.players.filter((Q) => (Q.frags | 0) > 0).map((Q) => [Q.id, Q.frags | 0]); return o.length ? o : null; }
function rywalFragsApply(W, d) {   // the guest: the frame's rows → W.netFrags (a bad row skipped; at most 8 seats a room)
  if (!Array.isArray(d)) return; const m = {}; for (const r of d.slice(0, 8)) if (Array.isArray(r) && Number.isInteger(r[0])) m[r[0]] = Math.max(0, Math.min(9999, r[1] | 0));
  W.netFrags = m; }
NETF.add({ key: 'fr', at: 'shared', of: rywalFrags, send: (out) => out || [], apply: rywalFragsApply });   // (send: none left — [] told once, his copy clears)
