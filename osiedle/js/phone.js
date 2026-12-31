// @furki rank=990 core
// @furki export=PHONE,myTips
// furki sandbox — K3 (OWN): ringing phone booths. While the courier game (K1) runs, now and then one of the town's booths rings — a
// trill you hear from nearby and a blinking light — for a while. Walk up and answer it (the door key): a tip. Either "last seen here":
// where the bag is right now (with the courier, the rival or lying about), or a find: a crate with a weapon put down at a spot, marked.
// A sighting is an observation with an expiry date (the F1 structure): it stays where it was seen while the target moves on, it fades
// with age and is gone after a while.
const PHONE = { every: 900, ring: 300, trill: 40, reach: 0.55, hear: 14, seenTTL: 900, findTTL: 1500, findP: 0.35 };
const myTips = (W, id = W.players[0].id) => (W.tips || []).filter((t) => t.to == null || t.to === id);   // S5.5: a player's tips
const booths = () => FIXED.filter((F) => F.kind === 'booth').map((F) => ({ x: (F.x0 + F.x1) / 2, y: (F.y0 + F.y1) / 2 }));
function stepPhones(W) {
  // (Z379, zport D515: a board's kit rings its booths without the courier game)
  if (!W.game && !(KIT && KIT.phones)) { W.ring = null; return; } if (!W.phoneR) { W.phoneR = rng(4242); W.phoneT = PHONE.every / 2; W.tips = []; }   // its own random stream
  if (W.tips.length) W.tips = W.tips.filter((t) => W.cycle - t.t0 < t.ttl);   // (zcost: no tips — no copy a step)
  if (W.ring) for (const P of W.players) if (P.foot && !P.foot.roof && answerPhone(W, P)) return;
    // S5.5: whoever walks up   // Z43: as in the game — walk up to the ringing booth and it is answered (the door key still works)
  if (W.ring) { const age = W.cycle - W.ring.t0; if (age > PHONE.ring) { W.ring = null; return; }
    if (age % PHONE.trill === 0) for (const P of W.players) { const me = posOf(W, P), d = Math.hypot(me.x - W.ring.x, me.y - W.ring.y);   // S5.5: each hears it
      if (d < PHONE.hear) W.sfx.push({ type: 'phone', vol: 1 - d / PHONE.hear, pan: clamp((W.ring.x - me.x) / 6, -1, 1), to: P.id }); }
    return; }
  if (--W.phoneT > 0) return; W.phoneT = PHONE.every;
  const B = KIT ? kitBooths(W) : booths(), b = B[Math.floor(W.phoneR() * B.length)]; if (!b) return; W.ring = { x: b.x, y: b.y, t0: W.cycle }; W.rings = (W.rings || 0) + 1;
  eventNear(W, 'door', 'gdzieś obok dzwoni budka telefoniczna — odbierz, zanim ktoś inny zgarnie cynk', b.x, b.y, FEEDLOK.near.booth, FEEDLOK.booth);   // Z336 (D1466): only
  // to those near the booth, once in 5 minutes each (it rang every 39 s for everybody on the board)
}
function answerPhone(W, P = W.players[0]) {   // door key on foot by the ringing booth (S5.5: P answers it, the tip is his)
  const r = W.ring; if (!r || !P.foot || Math.hypot(P.foot.x - r.x, P.foot.y - r.y) > PHONE.reach) return false;
  W.ring = null; W.sfx.push({ type: 'ding', to: P.id }); const b = W.bag, R = W.phoneR;
  if (b && R() > PHONE.findP) { const who = !b.holder ? 'torbę' : b.holder === ptok(P) ? 'ciebie' : isPtok(b.holder) ? 'innego gracza' : b.holder.role === 'courier' ? 'kuriera' : 'rywala';
    W.tips.push({ kind: 'seen', x: b.x, y: b.y, t0: W.cycle, ttl: PHONE.seenTTL, who, to: P.id }); event(W, 'door', `cynk z budki: ostatnio widziano tu ${who} (znacznik)`, P.id);
    P.tipMsg = { text: `TELEFON · widziano ${who} — idź za strzałką`, t0: W.cycle }; }   // Z43: said on the screen, not only in the log
  else { const N = KIT ? kitTipSpots(W, P) : courierGraph(); let q = N[0]; for (let k = 0; k < 20; k++) { q = N[Math.floor(R() * N.length)]; if (Math.hypot(q.x - P.foot.x, q.y - P.foot.y) > 6) break; }
    const type = ['pistol', 'mg', 'rocket'][Math.floor(R() * 3)]; W.crates.push({ x: q.x, y: q.y, type, st: 'crate', t: 0, tip: true });
    W.tips.push({ kind: 'find', x: q.x, y: q.y, t0: W.cycle, ttl: PHONE.findTTL, to: P.id }); event(W, 'door', 'cynk z budki: w skrzynce coś zostawili (znacznik)', P.id);
    P.tipMsg = { text: 'TELEFON · zostawili ci skrzynkę — idź za strzałką', t0: W.cycle }; }
  W.answered = (W.answered || 0) + 1; return true;
}
