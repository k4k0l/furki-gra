// @furki rank=791 core
// @furki export=WRAKBRAMA,wrakWBramie
// @furki switch=WRAKBRAMA url=wrakbrama default=on d=D3142 v=v283 — WRAKBRAMA=0: a wreck in a base's own bay waits for the brigade's spray as any other (DOUSE.towWait), as v282
// furki sandbox — v283 (D3142, OWN — to his veto; z157_gate on the Nucbox: „a unit wrecked at its door (park)”, the wreck still there after
// 6000 steps, the base dead). A unit blown up in its own bay, behind the door line: Z192 has the tow wait till the fire brigade sprays every
// cold wreck (crews.js towWaits), but the engine's water must see it (hose.js HOSEWALL) and from the street the bay's side walls hide it —
// two trips for nothing (the laptop: calls at 0 and 1373, there at 757 and 2981), the tow only after DOUSE.towWait (3000 steps), by then
// held in a queue somewhere (the Nucbox: past 6000). The base sends no one while its bay is taken (gates.js gateBirth), so for the whole
// wait it was shut. Now a cold wreck in a base's bay, or its centre up to WRAKBRAMA.out b out of the door, gets its tow at once, as a
// wreck the brigade has sprayed; its burning, the brigade's call while it burns and every other wreck: as before.
const WRAKBRAMA = { on: CITYSW('wrakbrama', typeof FURKI_WRAKBRAMA !== 'undefined' ? FURKI_WRAKBRAMA : true), out: 0.3 };
function wrakWBramie(W, V) {   // crews.js towWaits: this wreck stands in a base's bay (or its doorway) — the tow need not wait for the spray
  if (!WRAKBRAMA.on || !W.bases) return false;
  for (const B of Object.values(W.bases)) { if (!B.door || !B.bay || !(V.st.x > B.bay.x0 && V.st.x < B.bay.x1)) continue;
    const k = (V.st.y - B.gy) * B.sy; if (k < WRAKBRAMA.out && k > -B.depth - 0.1) return true; }
  return false; }
