// @furki rank=1041 core
// @furki export=SWIADEK,witSees,witHold,witStop,witLeft,witShown
// @furki switch=SWIADEK url=swiadek default=on z=Z485 d=D2400 v=v281 — SWIADEK=0: the witnesses as v280 — everyone within 7 b with a clear line
// @furki switch=SWIADEK — sees a crime whichever way he faces, nothing but his death stops his call, the phone over his head only for its last 40 steps
// furki — Z485 (Michał 31.12 01:49: „Policja powinna być łagodniejsza: obecnie każdy przejechany oznacza pościg (…) dajmy graczowi szansę zabić
// świadków albo że świadkowie akurat nie widzieli — to nie może być szansa 100%. Może świadkowie powinni mieć promień widzenia jak policja?”;
// v281a, D2400–D2405, every number OWN). The witnesses of witness.js (Z124) see and phone as people do:
// - THE EYES (D2400): a passer-by sees a killing or a run-over only within ±60° of where he faces, up to WIT.see (7 b) — the officer on foot's
//   cone and ring (police_eyes.js COPEYE.foot) — or within 1.5 b whichever way he faces (the thud, the scream); a wall still hides it (clearLine);
// - THE CALL (D2401): he reaches for his phone (SWIADEK.dial steps), then it is at his ear until he gets through — the same moment as v280
//   (WIT.min–WIT.max after the crime, the hash of the step and his place) — with a ring over his head running down (view_swiadek.js);
// - IT CAN BE STOPPED (D2402), once the phone is at his ear: kill him (v280), knock him down (he drops it), scare him — walk up to him
//   (SWIADEK.scare.foot), drive at him (a car moving within scare.car), honk at him (your horn within scare.horn) or fire a shot within
//   scare.shot b: he runs off and hangs up — or get out of his sight (farther than SWIADEK.lose b or behind a building, police_eyes.js
//   copEyeLine) for SWIADEK.lost steps in a row: he cannot say who it was;
// - WHAT YOU READ (D2403): the strip says nothing while he dials; when he gets through, the wanted line as v280 („Policja Cię szuka (1 gwiazdka):
//   świadek zadzwonił — widział potrącenie”); when the crime's last caller is stopped, one short line to you (SWIADEK.say) and a „☎✕” over him,
//   and P.witStop counts it (the uncle's row reak_swiadek, mg_reakcje.js, reads it).
// Checked every SWIADEK.every steps per witness (a few at a time: no loop over pairs). The network game's police are off by default (zlan,
// D1056): no crimes, no witnesses — unchanged. The view: view_swiadek.js (the phone at his ear, the ring, „?” while he has lost you).
const SWIADEK = { on: CITYSW('swiadek', typeof FURKI_SWIADEK !== 'undefined' ? FURKI_SWIADEK : true),
  half: 60, ring: 1.5, dial: 12, lose: 9, lost: 18, every: 3,   // the eyes: ±60°, 1.5 b any way (COPEYE.foot's); steps to the ear; b and steps out of his sight
  scare: { foot: 2.2, car: 1.6, carV: 0.04, horn: 4, shot: 7 },   // b: you on foot, your car moving (b/step) at him, your horn, your shot
  say: { dead: 'Świadek nie zadzwonił — leży martwy', down: 'Świadek upuścił telefon — nie zadzwonił', scared: 'Świadek spanikował i schował telefon',
    lost: 'Świadek zgubił Cię z oczu — nie zadzwonił' } };
const witSees = (p, x, y, d) => d <= SWIADEK.ring || Math.abs(wrap(Math.atan2(x - p.x, y - p.y) / D2R - (p.h || 0))) <= SWIADEK.half;   // his eyes (D2400)
const witShown = (W, p) => !!p.wit && (p.wit.t0 == null ? W.cycle >= p.wit.at - WIT.phone : W.cycle >= p.wit.t0 + SWIADEK.dial);   // the phone at his ear
function witLeft(W, p) {   // pure: the share of the call still to go (1 → 0), for the ring over him (view_swiadek.js)
  const w = p.wit; if (!w || w.t0 == null) return 0; const a = w.t0 + SWIADEK.dial, n = Math.max(1, w.at - a); return Math.max(0, Math.min(1, (w.at - W.cycle) / n)); }
function witStop(W, p, why) {   // p's call stopped; the crime's last caller → the line to the culprit, a „☎✕” over p, the count the uncle reads
  const w = p.wit; p.wit = null; if (!w || w.id == null || W.peds.some((q) => q.wit && q.wit.id === w.id)) return;   // (another still on the line)
  const P = W.players.find((Q) => Q.id === w.by); if (!P || P.dead) return;
  P.witStop = (P.witStop || 0) + 1; P.witWhy = why; W.popups.push({ x: p.x, y: p.y + 0.3, txt: '☎✕', t: 40 });
  event(W, 'wit', SWIADEK.say[why] || SWIADEK.say.scared, P.id); }
function witScared(W, p, P, q, d) {   // you came at him: on foot close, your car moving close, your horn or your shot near him
  if (P.foot ? d < SWIADEK.scare.foot : d < SWIADEK.scare.car && Math.abs(q.v || 0) > SWIADEK.scare.carV) return true;
  if (P.foot && (p.mode === 'flee' || p.mode === 'panic') && typeof GROZA === 'object' && GROZA.on) { const rk = grozaRanga(P), R = rk && GROZA.rzad[Math.min(rk, GROZA.rzad.length - 1)];
    if (R && d <= R.r) return true; }   // v283 (D2843): running from the weapon in your hand (strach_broni.js) — he hangs up, as when you walk up to him (before: he ran on
  // with the phone at his ear and got through)
  const c = W.cycle, S = SWIADEK.scare;
  for (const r of W.stim || []) { if (r.src !== P.id || c - r.c >= SWIADEK.every || (r.k !== 'horn' && r.k !== 'shot')) continue;
    if (Math.hypot(r.x - p.x, r.y - p.y) < (r.k === 'horn' ? S.horn : S.shot)) return true; }
  return false; }
function witHold(W, p) {   // witness.js stepWitnesses, a witness alive: true when his call is stopped now (scared, knocked down, lost you)
  const w = p.wit; if (w.t0 == null || W.cycle - w.t0 < SWIADEK.dial || (W.cycle - w.t0) % SWIADEK.every) return false;   // (reaching for the phone)
  const P = W.players.find((Q) => Q.id === w.by); if (!P || P.dead) return false;   // (nobody to describe: as v280)
  if (p.mode === 'down') { witStop(W, p, 'down'); return true; }
  const q = posOf(W, P), d = Math.hypot(q.x - p.x, q.y - p.y);
  if (witScared(W, p, P, q, d)) { witStop(W, p, 'scared'); fearRun(p, q.x, q.y, FEAR.t); return true; }
  if (d > SWIADEK.lose || !copEyeLine(p.x, p.y, q.x, q.y)) { w.lost = (w.lost || 0) + SWIADEK.every; if (w.lost >= SWIADEK.lost) { witStop(W, p, 'lost'); return true; } }
  else w.lost = 0;
  if (CALM.has(p.mode) && !p.walking) p.h = Math.atan2(q.x - p.x, q.y - p.y) / D2R;   // (standing, he watches you while he talks)
  return false; }
