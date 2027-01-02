// @furki rank=1247 core
// @furki switch=TRASA url=trasa default=on z=Z125 d=D2111 v=v276 — TRASA=0: bot nie pamięta, gdzie Cię widywał — bez celu i bez kropki na mapie łazi losowo (jak v275)
// furki bots — Z125 (v276c, D2111, OWN; MANIFEST-AI §5.3 „pamięć tras per cel”): the places a bot saw each foe, kept long after its memory of
// the foe himself (memC, 60–400 steps) is gone. Every BOTTRASA.every steps of a sighting a note [x, y, w, c]: merged into the note within
// BOTTRASA.r b (w + 1, moved to the newer place), at most BOTTRASA.n a foe (the weakest goes); its weight halves every BOTTRASA.half steps.
// With nothing in sight, nothing in memory and no dot on its corner map — where it used to roam at random — an armed bot patrols his places:
// the best by weight over distance (at a run when it is far), each looked at once per BOTTRASA.again steps; there it stops a moment (BOTTRASA.stay steps, a camper
// longer — below the tournament's 60-step stuck window) facing his next place, then goes on. The brain's side: plain JSON in its state,
// the notes per foe in its memory's trail, the place it goes to in its trasa (x, y, whose, until when), the places looked at in trasaV; no world here.
const BOTTRASA = { on: typeof CITYSW === 'function' ? CITYSW('trasa', typeof FURKI_TRASA !== 'undefined' ? FURKI_TRASA : true) : true,
  every: 30, r: 3, n: 8, half: 3000, min: 0.2, again: 900, reach: 1.2, stay: 26, stayK: 16, u: 0.16, uK: 0.06, far: 40, max: 120, run: 12, go: 8, gain: 4, tries: 3 };
function botTrasaNote(M, e, c) {   // a foe seen at step c (from botRemember): his place into the bot's route memory
  if (!BOTTRASA.on || e.dead) return; const Z = BOTTRASA, k = String(e.id), T = M.trail || (M.trail = {}), L = T[k] || (T[k] = []), C = M.trailC || (M.trailC = {});
  if (c - (C[k] ?? -1e9) < Z.every) return; C[k] = c; const dec = (q) => q[2] * Math.pow(0.5, (c - q[3]) / Z.half);
  const q = L.find((p) => Math.hypot(p[0] - e.x, p[1] - e.y) < Z.r); if (q) { q[2] = dec(q) + 1; q[0] = e.x; q[1] = e.y; q[3] = c; return; }
  L.push([e.x, e.y, 1, c]); if (L.length > Z.n) { let w = 0; for (let i = 1; i < L.length; i++) if (dec(L[i]) < dec(L[w])) w = i; L.splice(w, 1); } }
function botTrasaPick(P, S) {   // → [x, y, id, until] the place it goes to look for someone (kept in S.trasa), or null
  const Z = BOTTRASA, T = S.mem.trail, me = P.me; if (!Z.on || !T) return null;
  if (S.trasa && (S.trasa[3] == null || P.c < S.trasa[3])) return S.trasa;   // (on its way there, or looking round there)
  const V = (S.trasaV || []).filter((v) => P.c - v[2] < Z.again); S.trasaV = V; let best = null, bv = 0;
  for (const id of Object.keys(T)) { const L = T[id].filter((q) => q[2] * Math.pow(0.5, (P.c - q[3]) / Z.half) >= Z.min); T[id] = L; if (!L.length) { delete T[id]; continue; }
    for (const q of L) { const d = Math.hypot(q[0] - me.x, q[1] - me.y); if (d > Z.max || V.some((v) => Math.hypot(v[0] - q[0], v[1] - q[1]) < Z.r)) continue;
      const v = q[2] * Math.pow(0.5, (P.c - q[3]) / Z.half) / (1 + d / Z.far); if (v > bv) { bv = v; best = [q[0], q[1], Number(id), null]; } } }
  S.trasa = best; return best; }
function botPatrol(P, S, out) {   // Patrol: to his place, a moment there facing his next place, then the next
  const Z = BOTTRASA, Q = S.trasa, me = P.me, R = P.map.rules;
  if (Q[3] == null) { const d = Math.hypot(Q[0] - me.x, Q[1] - me.y), at = d < Z.reach;
    if (!at && !(botNavTo(P, S, Q[0], Q[1], out, !!S.ch.sprint && d > Z.run) && S.nav.no)) return;
    S.nav.no = false; if (!at && d > Z.go) { if (d < (Q[4] ?? 1e9) - Z.gain) { Q[4] = d; return; } if ((Q[5] = (Q[5] || 0) + 1) < Z.tries) return; }   // (the walk's
    // window ends ~40 b out: from its end on again while that brings it nearer, a few tries)
    Q[3] = P.c + Math.round(Z.stay + Z.stayK * S.ch.camp); (S.trasaV = S.trasaV || []).push([Q[0], Q[1], P.c]); if (S.trasaV.length > 8) S.trasaV.shift(); return; }
  if (P.c >= Q[3]) { S.trasa = null; return; } const L = (S.mem.trail || {})[String(Q[2])] || [];
  const nx = L.filter((q) => Math.hypot(q[0] - Q[0], q[1] - Q[1]) >= Z.r).sort((a, b) => b[3] - a[3])[0];   // (his newest other place: where he would come from)
  out.throttle = 0; out.back = 0; if (nx) out.steer = botSteerTo(R, me.h, me.turnT, botBear(nx[0] - me.x, nx[1] - me.y), 3); }
