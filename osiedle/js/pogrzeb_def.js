// @furki rank=892 core
// @furki export=POGRZEBDEF
// furki — v282 (D2825, OWN): the funeral's two calendar definitions (pogrzeb.js, Z514 — the hearse's convoy and the mourners), registered here
// before tryb.js: every place's definition comes before the modes' (mech_tryby T1 — VENUE.list's order is the network's index). pogrzeb.js
// puts them in the calendar (EVDEFS) in its own place, as before; their rules ('jedzie', 'zaloba') are looked up when one starts.
const POGRZEBDEF = [
  { id: 'pogrzeb', kind: 'jedzie', rules: 'jedzie', area: { from: ['kosciol', 'miejsca'] }, name: 'kondukt żałobny', kid: 'zalobnicy',
    p: 0.45, cool: 1200, max: 1, cost: 0, cars: 4, len: [40, 320], v: 0.045,
    stay: 600, leave: 400, vts: ['KARAWAN', 'ZALOB'], cruise: 0.075, cicho: true, mid: true, midR: 40,
    areas: { osiedle: 3, stare: 3, srodmiescie: 3, nadmorze: 3, ogrody: 2, zaklady: 1, port: 1, centrum: 1 } },   // (the house anywhere in the town: across it to the church —
  // a board with no church: the registry office, a civil funeral; at its planned end its mourners walk off from there: the calendar's chain, evKid)
  { id: 'zalobnicy', kind: 'zaloba', rules: 'zaloba', area: { from: ['kosciol', 'miejsca'] }, name: 'żałobnicy idą od kościoła',
    p: 0, cool: 1200, max: 1, cost: 9, len: [12, 40], v: 0.022, gap: 0.42,
    n: 9, lead: true, cols: ['ksiadz', 'zalob'], areas: {} }].map((d) => VENUE.def(d));
