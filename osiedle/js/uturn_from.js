// @furki rank=455 core
// @furki export=UTURNLAT,uturnFrom
// @furki switch=UTURNLAT url=uturnlat default=on d=D377 v=v243 — UTURNLAT=0: a car turning round mid-street starts its half circle on its lane line wherever it stands, as v242
// furki sandbox — zfix242 (D377, OWN; chaos_players on darwin, seed 23: two 'arc' jumps of 0.69–0.70 b, on zfix241's tree too, not the
// viaduct's cause of the linux red, D376). A car turning round mid-street (trips.js queueUturn: the estate's queue for the raised
// drawbridge; drvmind.js cityUturn: a blocked town street; services_town.js: a service unit) got a half circle planned from its lane line
// (planTurn: the start S on the line) and was put on it in the next step. Both cars stood 0.70 b off their line — mid-pass round a car
// standing in their lane (ai.off 0.70, traffic.js passNext): a jump of 0.70 b sideways. A turn at a junction keeps such an offset since v58
// (traffic.js: plan.o, faded out along the turn); now a turn round mid-street does the same — its body starts where it stands and ends on
// the far lane's line. A car on its line (off under 0.06 b) turns exactly as before.
const UTURNLAT = { on: CITYSW('uturnlat', typeof FURKI_UTURNLAT !== 'undefined' ? FURKI_UTURNLAT : true) };
function uturnFrom(V, plan) {   // a half circle planned mid-street (S level with the car along its way): keep its sideways offset (plan.o)
  if (!UTURNLAT.on) return plan; const lx = V.st.x - plan.S[0], ly = V.st.y - plan.S[1];
  plan.o = Math.hypot(lx, ly) > 0.06 ? [lx, ly] : null; return plan; }
