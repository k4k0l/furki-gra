// @furki rank=1391 core
// @furki export=PODW,podwSchrony,podwCands,podwStats,podwWidac
// @furki switch=PODW url=podworze default=on z=Z124 d=D2908,D2909 v=v285 — PODW=0: w panice nikt nie ucieka bramą na podwórze kamienicy ani w przejście między blokami (jak v284)
// furki — Z124 (MANIFEST-AI §4.3 pt 5 „pola do schronienia: bramy, podwórza, przejścia”; v285a, D2908–D2909, OWN). Courtyards and passages
// as shelters: a plain passer-by in panic (oslona.js oslPanic — the same people, the same one decision a panic) may run through a gate into a
// tenement's courtyard (courts.js CITYCT.kam: its gates' way out and in, its inner yard) or into the passage between an estate quarter's slabs
// (squares.js CITYSQ.pass) — and crouches there out of the street's sight: in a courtyard against the inside of the gate's wing, beside the
// gate (PODW.lat b along the wall, one more person a step further on each side, up to PODW.slots); in a passage against a slab's wall
// PODW.deep b in from its mouth. A shelter counts when its mouth (the gate's outer point, the passage's end) is within PODW.r b of him (a
// gateway of oslDoors within OSL.r), his way to it is clear (stim.js stimClear) and not towards the threat (its mouth no nearer the threat than
// he is, less PODW.back), the threat not inside it; it is preferred to a doorway or a car (its distance counts PODW.pref of itself — a yard
// hides you better than a door recess). The run is the mouth, the gate's inner point, the spot (oslona.js o.way); the crouch, the getting up,
// the shooting still heard — as a gateway's (oslona.js oslCower). The shelters are laid out once for the board (static, the same on every
// machine); no draw of any stream. Cost: only in a panic's one decision, a look over the board's few shelters (≤ a dozen).
const PODW = { on: !!MAPCAP.city && BRON.on && CITYSW('podworze', typeof FURKI_PODW !== 'undefined' ? FURKI_PODW : true), r: 7, pref: 0.5, back: 0.3,
  lat: 1.0, step: 0.5, slots: 6, wall: 0.25, deep: 3, side: 0.35, mouth: 0.3 };
let PODWS = null;
function podwSchrony() {   // → [{ k, id, mouth: [x, y], inn: [x, y] | null, box: [x0, y0, x1, y1], spot(n) → [x, y, fx, fy] | null }] (laid out once)
  if (PODWS) return PODWS; PODWS = []; if (!PODW.on) return PODWS;
  const K = typeof CITYCT !== 'undefined' && CITYCT ? CITYCT.kam : [];
  for (const C of K) for (const G of C.gates) { const s = G.side === 'S' ? 1 : -1, wy = G.side === 'S' ? C.I.y0 + PODW.wall : C.I.y1 - PODW.wall;   // (the wing's inside)
    PODWS.push({ k: 'podworze', id: PODWS.length, mouth: G.out, inn: G.in, box: [C.O.x0, C.O.y0, C.O.x1, C.O.y1],
      spot: (n) => { const t = n % 2 ? -1 : 1, x = G.in[0] + t * (PODW.lat + PODW.step * Math.floor(n / 2));
        return x < C.I.x0 + 0.3 || x > C.I.x1 - 0.3 ? null : [x, wy, x, wy - s]; } }); }
  const P = typeof CITYSQ !== 'undefined' && CITYSQ ? CITYSQ.pass : null;
  if (P && P.w) for (const e of [-1, 1]) { const mx = e < 0 ? P.bx0 - PODW.mouth : P.bx1 + PODW.mouth;   // (each end of the passage)
    PODWS.push({ k: 'przejscie', id: PODWS.length, mouth: [mx, P.y], inn: null, box: [P.bx0, P.y - P.w / 2, P.bx1, P.y + P.w / 2],
      spot: (n) => { const t = n % 2 ? -1 : 1, x = mx - e * (PODW.deep + PODW.mouth + PODW.step * Math.floor(n / 2));
        return n >= 4 || x < P.bx0 + 0.5 || x > P.bx1 - 0.5 ? null : [x, P.y + t * PODW.side, x, P.y + t * (PODW.side + 1)]; } }); }
  return PODWS; }
const podwIn = (S, x, y) => x > S.box[0] && x < S.box[2] && y > S.box[1] && y < S.box[3];
function podwCands(W, p, T, d0, L) {   // oslona.js oslCover: the shelters near p from the threat T → candidates into L ({ k, x, y, fx, fy, way, dp, pref, cx, cy })
  if (!PODW.on) return; const S = podwSchrony(); if (!S.length) return;
  for (const s of S) { const [mx, my] = s.mouth, dp = Math.hypot(mx - p.x, my - p.y); if (dp > PODW.r || podwIn(s, T[0], T[1])) continue;
    if (Math.hypot(mx - T[0], my - T[1]) < d0 - PODW.back) continue;   // (never towards the threat)
    let n = 0; for (const q of W.peds) if (q.osl && q.osl.sid === s.id && (q.mode === 'cower' || q.mode === 'panic')) n++;
    const sp = n < PODW.slots ? s.spot(n) : null; if (!sp || Math.hypot(sp[0] - T[0], sp[1] - T[1]) < d0) continue;
    L.push({ k: s.k, sid: s.id, x: sp[0], y: sp[1], fx: sp[2], fy: sp[3], way: s.inn ? [s.mouth, s.inn, [sp[0], sp[1]]] : [s.mouth, [sp[0], sp[1]]], wi: 0,
      dp, pref: dp * PODW.pref, cx: mx, cy: my }); } }
if (PODW.on && typeof OSLN === 'object') { OSLN.podworze = 0; OSLN.przejscie = 0; }
const podwStats = () => ({ podworze: typeof OSLN === 'object' ? OSLN.podworze || 0 : 0, przejscie: typeof OSLN === 'object' ? OSLN.przejscie || 0 : 0, schrony: podwSchrony().length });
const podwWidac = (x0, y0, x1, y1) => stimClear(x0, y0, x1, y1);   // (tests: whether one spot is in sight from another — stim.js)
