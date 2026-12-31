// @furki rank=1085 core
// @furki export=CUFFDOWN,cuffDown,cuffHold
// @furki switch=CUFFDOWN url=cuff default=on z=Z327 d=D304,D311 v=v241 — CUFFDOWN=0: an officer over a suspect lying on the ground waits to shout and dive, his colleagues shoot on (v240)
// furki sandbox — Z327 (D304, D311; Michał 19.12 11:21: „Z327, D304 zgoda”; OWN numbers). players_police_test on linux (seed 7): two pistol
// bullets from level 3 (D14) on the way in (health 50), the tackle drew Z214's loose grip (1 in 4) — the officers lay 46 steps, the second
// player stood among them unarmed — and when they got up and one shouted for the next dive, two others 0.5–0.7 b off fired: dead (c 197), no
// arrest. Now (CUFFDOWN, ?cuff=0: v240): (1) an officer on foot over a suspect who lies on the ground (down after a knock, a fall, a blast —
// not in cuffs yet, not swimming, at his level, in his sight, not in the 35 steps of grace after a break-free) kneels and cuffs him at once:
// the cuff bar of Z149 from 0.35 (no shove, no Z214 roll — there was no dive to slip out of; presses of jump or fire still empty it);
// (2) an officer holds his fire at a suspect on foot who is in cuffs, lies, is within his own reach for a dive (0.6 b), or whom a colleague
// is shouting at, diving on or kneeling over (hands on: police.js stepCop, the pistol and the rifle); (3) a police bullet already flying
// passes a suspect in cuffs (copBullet). The chase ends in BUSTED, as after a tackle.
const CUFFDOWN = { on: CITYSW('cuff', typeof FURKI_CUFFDOWN !== 'undefined' ? FURKI_CUFFDOWN : true), reach: 0.6 };
function cuffDown(W, p, P, f, d) {   // copTackle, no phase yet: P lies within reach — he kneels and the bar starts (true: this step is his)
  if (!CUFFDOWN.on || P.cuff || P.dead || P.busted || !(f.down > 0) || f.swim || f.fall || f.step || P.crane || (P.tkFree > W.cycle)) return false;
  if (d > CUFFDOWN.reach || !sameZ(pedZ(p), footZ(f)) || inWater(f.x, f.y) || !clearLine(p.x, p.y, f.x, f.y)) return false;
  f.walking = false; f.sprinting = false; f.slide = null; f.down = Math.max(f.down, 2); P.entering = null;
  P.cuff = { bar: CUFF.bar0, by: 0, c: W.cycle, j: 1, f: 1, pc: -1e9 }; kneelAt(W, p, P); copSay(W, p, 4);   // (j, f: held — a key already down is no press)
  event(W, 'hit', 'policjant zakuwa Cię na ziemi — wal SPACJĘ albo strzał, żeby się wyrwać', P.id); return true; }
function cuffHold(W, p, P, f, d) {   // stepCop: true — he does not fire at P on foot (hands on: cuffs, lying, in his reach, a colleague's phase)
  if (!CUFFDOWN.on || !f) return false; if (P.cuff || f.down > 0 || d <= TACKLE.reach) return true;
  return W.peds.some((q) => q !== p && q.cop && q.mode === 'cop' && !!q.tk && W.cycle - (q.tkW ?? -1e9) <= 1 && tgt(W, q) === P.id); }
