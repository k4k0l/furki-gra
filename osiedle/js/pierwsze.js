// @furki rank=168 core
// @furki export=PIERWSZE,pierwszeAuto,pierwszeKlasa,pierwszeStart
// @furki switch=PIERWSZE url=pierwsze default=on z=Z508 d=D2504 v=v281 — PIERWSZE=0: in a town the page starts you in the sports car A again and the
// @furki switch=PIERWSZE — town's traffic has no sports car in it (pierwsze.js; as v280)
// furki — Z508 (Michał 31.12 01:49: „Powinno się startować nie z najszybszym samochodem — powinna istnieć jakaś gradacja w jakości samochodów i ich
// szybkości.”; his question 13, accepted: the first car ordinary; v281f, D2504, OWN). The classes were there (model.js PARAMS, measured): A the sports
// car (top ≈ 0.68 b/step), B the ordinary one (≈ 0.41), C the slow one (≈ 0.28, a Syrena or a Trabant), D drives as B — but in a town you started
// in A, the fastest thing on the road, and the traffic had none (TRAFFIC.models: B C D, the bus, the police). Now:
// (1) the page's game (ui.js: its world at the start and at every reset — pierwszeStart) puts you in the board's start place's `auto`
//     (CITY.places.start.auto) or PIERWSZE.auto — an ordinary B. newWorld itself keeps the start car A: the network room's world (town.mjs)
//     and the node tests' worlds (z117_net, zpoj_nitro_net and a dozen more take the start's sports car A as their fixture) as before;
// (2) a share of the town's ordinary cars (PIERWSZE.sport, a hash of the uid — no draw) is born a sports car A: the faster one you steal.
// The estate (no CITY) as before.
const PIERWSZE = { on: typeof CITYSW === 'function' ? CITYSW('pierwsze', typeof FURKI_PIERWSZE !== 'undefined' ? FURKI_PIERWSZE : true) : true, auto: 'B', sport: 0.035,
  z: ['B', 'D'] };
Object.assign(RND, { KLASA: 284 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const pierwszeAuto = (P) => (PIERWSZE.on && VT[(P && P.auto) || PIERWSZE.auto] ? (P && P.auto) || PIERWSZE.auto : 'A');   // your first car's model
function pierwszeStart(W) {   // ui.js (and the scene): the start car (world_city.js newCityWorld: W.veh[0], the sports car A by your start place) → the
  // first car's model; returns W
  if (!PIERWSZE.on || !MAPCAP.city || !W) return W; const V = W.veh[0], m = pierwszeAuto(CITY.places && CITY.places.start);
  if (V && V.id === 'A' && !V.ai && VT[m]) { V.id = m; V.t = VT[m]; V.nitro = null; }
  return W; }
function pierwszeKlasa(W, m, uid) {   // traffic_spawn.js: an ordinary car of the traffic → now and then a sports car A (→ [model, changed])
  if (!PIERWSZE.on || !MAPCAP.city || !PIERWSZE.z.includes(m) || u01(h32(RND.KLASA, W.seed | 0, uid | 0)) >= PIERWSZE.sport) return [m, false];
  return ['A', true]; }
