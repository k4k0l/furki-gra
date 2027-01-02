// @furki rank=1392 core
// @furki export=OTOCZ,otoczK,otoczPts,stepOtocz,otoczStats
// @furki switch=OTOCZ url=otocz default=on z=Z124 d=D2910,D2911,D2912 v=v285 — OTOCZ=0: kierowcy nie zwalniają przy tłumie, bójce ani ciele, nie trąbią w jeździe na ludzi na jezdni
// @furki switch=OTOCZ — i nie uciekają od strzelaniny (jak v284)
// furki — Z124 (MANIFEST-AI §4.7 AI-T4 „reakcje kierowców na otoczenie”; v285a, D2910–D2912, OWN). A driver of the town's traffic (a plain one:
// ai.drv — no police, unit, getaway car, bus, ice-cream van, kit vehicle) reacts to what goes on round him, within the traffic's rules:
//   look (D2910) — a crowd (OTOCZ.crowd or more people standing in one OTOCZ.cell-b square: gapie, a gathering, a fest, listeners), a fight
//     (a brawl, a driver out arguing, a quarrel) or a body (W.bodies: a body, half of one, a charred one) within OTOCZ.r b: he slows to
//     OTOCZ.k of his speed to look, as past a wreck (witness.js gawkSlow — the lower of the two counts, never both);
//   horn (D2911) — braking for someone in his way on the carriageway (traffic.js targetSpeed's waitOn 'ped') while he still rolls, he honks
//     (once per OTOCZ.honkEvery steps) — not at one on a crossing (mode 'cross': his right of way); standing, the old ladder (drvmind.js hornStep);
//   shots (D2912) — a shot or a blast heard (stim.js, within its reach) in the last OTOCZ.hearT steps: for OTOCZ.flee steps he drives away
//     OTOCZ.fast times his speed (the lights, the car ahead, the people in his way as ever — targetSpeed's min); the shooting ahead of him
//     (within OTOCZ.aheadR b, more than OTOCZ.ahead of its distance along his way): he stops, then turns round where the street lets him
//     (drvmind.js cityUturn — its own checks: no junction near, the other lane free, the body's sweep), or after OTOCZ.uWait steps drives on fast.
// Swerving round a body in his lane is omijanie.js's (Z303-r O1, v270) — he drives round it, here he only slows to look.
// The spots are made every OTOCZ.every steps, merged by OTOCZ.cell-b squares (≤ OTOCZ.max), kept outside the world (OTC); a car's look is a box
// test over them. No draw of any stream: the traces change only where something happens round a car.
const OTOCZ = { on: !!MAPCAP.city && !!MAPCAP.townTraffic && CITYSW('otocz', typeof FURKI_OTOCZ !== 'undefined' ? FURKI_OTOCZ : true), r: 4, k: 0.6, crowd: 3, cell: 3, every: 5,
  max: 24, tick: 3, hearT: 30, flee: 150, fast: 1.3, ahead: 0.5, aheadR: 8, uWait: 60, honkEvery: 120, honkV: 0.015, honkLook: 2.6, honkLat: 0.6 };
const OTN = { look: 0, honk: 0, flee: 0, stop: 0, uturn: 0 };
const OTC = { W: null, c: -1, L: [] };
const OTFIGHT = new Set(['brawl', 'rage', 'klotnia', 'wyklocanie']), OTCROWD = new Set(['gawk', 'gather', 'fest', 'listen']), OTBODY = new Set(['body', 'half', 'charred']);
const otoczWho = (V) => { const ai = V.ai; return !!(ai && ai.drv && !V.cop && !V.svc && !V.zpol && !V.kit && !V.t.bus && !V.t.ice && !ai.ice && !ai.van && !ai.exit && !ai.flee); };
function otoczPts(W) {   // → [[x, y, what]]: the crowds, fights and bodies (made every OTOCZ.every steps)
  if (OTC.W === W && W.cycle >= OTC.c && W.cycle - OTC.c < OTOCZ.every) return OTC.L; OTC.W = W; OTC.c = W.cycle;
  const M = new Map(), cl = OTOCZ.cell, put = (x, y, w, n) => { const k = Math.floor(x / cl) * 4096 + Math.floor(y / cl); let q = M.get(k);
    if (!q) M.set(k, (q = { x: 0, y: 0, n: 0, crowd: 0, w: null })); q.x += x; q.y += y; q.n++; if (n) q.crowd++; else q.w = w; };
  for (const b of W.bodies || []) if (OTBODY.has(b.kind)) put(b.x, b.y, 'cialo', false);
  for (const p of W.peds) { if (OTFIGHT.has(p.mode)) put(p.x, p.y, 'bojka', false); else if (OTCROWD.has(p.mode)) put(p.x, p.y, 'tlum', true); }
  const L = []; for (const q of M.values()) { if (!q.w && q.crowd < OTOCZ.crowd) continue; L.push([q.x / q.n, q.y / q.n, q.w || 'tlum']); if (L.length >= OTOCZ.max) break; }
  OTC.L = L; return L; }
function otoczK(W, V, g) {   // traffic.js targetSpeed: the gawk factor g (witness.js gawkSlow) and what goes on round him → his speed's factor
  if (!OTOCZ.on || !otoczWho(V)) return g; const ai = V.ai;
  if (ai.otF > W.cycle) return ai.otA && !ai.arc && !ai.lock ? 0 : OTOCZ.fast;   // (shots: away fast; ahead of him — he stops, not in a junction; stepOtocz turns him round)
  if (g <= OTOCZ.k) return g; const L = otoczPts(W); if (!L.length) return g; const x = V.st.x, y = V.st.y, r = OTOCZ.r;
  for (const q of L) if (Math.abs(q[0] - x) < r && Math.abs(q[1] - y) < r && Math.hypot(q[0] - x, q[1] - y) < r) { if (!ai.otL) { ai.otL = 1; OTN.look++; } return OTOCZ.k; }
  if (ai.otL) ai.otL = 0; return g; }
function otoczPed(W, V) {   // the person before his bonnet he brakes for (null: none, or one on a crossing)
  const st = V.st, a = st.heading * D2R, f0 = Math.sin(a), f1 = Math.cos(a), lo = V.t.L / 2 - 0.05, hi = V.t.L / 2 + OTOCZ.honkLook;
  for (const p of W.peds) { const rx = p.x - st.x, ry = p.y - st.y; if (Math.abs(rx) > hi || Math.abs(ry) > hi) continue; const ah = rx * f0 + ry * f1;
    if (ah > lo && ah < hi && Math.abs(rx * f1 - ry * f0) < OTOCZ.honkLat && p.mode !== 'dead' && p.mode !== 'gone') return p.mode === 'cross' ? null : p; }
  return null; }
function stepOtocz(W) {   // niepokoj.js stepZ124p (sim.js tick, after the cars): the horn in motion, the shots heard, the turn round
  if (!OTOCZ.on || W.cycle % OTOCZ.tick) return; const c = W.cycle;
  const S = (W.stim || []).filter((q) => (q.k === 'shot' || q.k === 'boom') && c - q.c <= OTOCZ.hearT);
  for (const V of W.veh) { if (!otoczWho(V)) continue; const ai = V.ai, st = V.st;
    if (ai.waitOn === 'ped' && st.v > OTOCZ.honkV && !(ai.otH > c) && otoczPed(W, V)) { ai.otH = c + OTOCZ.honkEvery; OTN.honk++;
      W.sfx.push({ type: 'horn', x: st.x, y: st.y, npc: true }); stimEmit(W, 'horn', st.x, st.y, null); }
    for (const q of S) { const d = Math.hypot(q.x - st.x, q.y - st.y); if (d > q.r) continue;
      if (!(ai.otF > c)) { const a = st.heading * D2R, al = ((q.x - st.x) * Math.sin(a) + (q.y - st.y) * Math.cos(a)) / (d || 1);
        ai.otA = al > OTOCZ.ahead && d < OTOCZ.aheadR; ai.otS = c; if (ai.otA) OTN.stop++; else OTN.flee++; }
      ai.otF = c + OTOCZ.flee; break; }
    if (ai.otA && ai.otF > c && st.v < 0.05) { const ok = !ai.arc && !ai.lock && !ai.rejoin && !(ai.hit > 0) && !ai.lostT && !!ai.trip   // (on its rails as hornStep
      && !!BACK[ai.d] && !(typeof DGDIR === 'object' && DGDIR[ai.d]);   // would be — not rejoining, knocked or lost — and on a straight lane, never a diagonal avenue's)
      if (ok && cityUturn(W, V, true)) { ai.otA = false; OTN.uturn++; } else if (c - ai.otS > OTOCZ.uWait) ai.otA = false; }
    if (ai.otF && ai.otF <= c) { ai.otF = 0; ai.otA = false; } } }
const otoczStats = () => ({ ...OTN });
