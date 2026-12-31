// @furki rank=1012 core
// @furki export=FLASZ,flaszSloty,stepFlaszki,flaszIle,flaszWzieta,flaszApply
// @furki switch=FLASZKI url=flaszki default=on z=Z415 d=D744 v=v268 — FLASZKI=0: no bottles on the roofs, no counter, no badge „Dachowiec” (a world that never
// @furki switch=FLASZKI — took one has no W.flaszki: the traces as without it)
// @furki phase=stepFlaszki | F1 wejście i dachy | oba | P6 (zsz1, D744): flaszki na dachach — gracz pieszo na dachu zbiera flaszkę (W.flaszki)
// furki — P6 „Znajdźki na dachach: ukryte flaszki po mieście, wejścia schodami przeciwpożarowymi (Z372), licznik w HUD” (docs/plan-2212.md, Michał
// 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”; plan-mechaniki M6: „zbierz plus dachy z Z372”; zsz1, D744, OWN). One bottle on each of
// up to FLASZ.ile roofs a ladder or a fire escape reaches (roofs.js ROOFNET: a rectangle with a ladder's top on it, never a platform of the rail
// nor the ship's deck) — the roofs picked by a hash of the board (RND.FLASZ), spread FLASZ.odl b apart, each bottle at a hashed spot on its roof.
// On foot up there (P.foot.roof), within FLASZ.r of it: yours — W.flaszki { got: { bottle: player }, n: { player: count } }, a coin's sound, the
// count told (3/12); the first to it takes it (the network game: a race). The chronicle (M9) writes each as 'flaszka'; the badge „Dachowiec”
// (kronika_dane.js ODZNAKA, from the chronicle) at FLASZ.odznaka of them. Drawn: view_flaszki.js (the bottles on their roofs, the counter, the
// legend); a guest's copy gets W.flaszki in the frame (NETF 'fl'). The estate: its two roofs (the cement works', the shop's); the village: none.
const FLASZ = { on: CITYSW('flaszki', typeof FURKI_FLASZKI !== 'undefined' ? FURKI_FLASZKI : true), ile: 12, odl: 4, r: 0.3, wcina: 0.35, odznaka: 8 };   // (odl, r, wcina: b)
Object.assign(RND, { FLASZ: 112 });   // (rnd.js: each purpose its own stream)
let FLASZSLOTY = null;
const flaszDach = (R) => (/dach/.test(R.name || '') || !!R.ppoz) && !R.dach;   // (a roof — not a platform „peron …”, not the ship's deck, not the footbridge;
// Z519: nor dachy.js's second-roll roofs — the bottles stay where they were: the ids this browser found, localStorage)
function flaszSloty() {   // the board's bottles (once): [{ i, x, y, z, R }] — the same on every machine
  if (FLASZSLOTY) return FLASZSLOTY; const out = (FLASZSLOTY = []), N = ROOFNET, id = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle';
  const b = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7);   // (the board's own)
  const reach = N.rects.filter((R) => flaszDach(R) && R.x1 - R.x0 > 2 * FLASZ.wcina && R.y1 - R.y0 > 2 * FLASZ.wcina
    && N.ladders.some((L) => L.top && L.top.x > R.x0 - 0.05 && L.top.x < R.x1 + 0.05 && L.top.y > R.y0 - 0.05 && L.top.y < R.y1 + 0.05));
  const ord = reach.map((R, k) => [h32(RND.FLASZ, b, Math.round(R.x0 * 10), Math.round(R.y0 * 10)), k, R]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  for (const [h, , R] of ord) { if (out.length >= FLASZ.ile) break; const m = FLASZ.wcina, u = u01(h32(h, 1)), v = u01(h32(h, 2));
    const x = R.x0 + m + u * (R.x1 - R.x0 - 2 * m), y = R.y0 + m + v * (R.y1 - R.y0 - 2 * m);
    if (out.some((q) => Math.hypot(q.x - x, q.y - y) < FLASZ.odl)) continue; out.push({ i: out.length, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, z: R.h || 1, R }); }
  return out; }
const flaszIle = () => flaszSloty().length;
const flaszWzieta = (W, i) => (W && W.flaszki && W.flaszki.got[i] != null ? W.flaszki.got[i] : null);   // who took bottle i (null: still there)
function stepFlaszki(W) {   // sim.js tick, after the roofs: a player on foot on a roof by a bottle takes it
  if (!FLASZ.on) return; let S = null;
  for (const P of W.players) { const f = P.foot; if (!f || !f.roof || f.stair || f.climb || f.fall || P.dead > 0) continue;
    for (const q of flaszSloty()) { if (Math.abs(q.x - f.x) > FLASZ.r || Math.abs(q.y - f.y) > FLASZ.r || flaszWzieta(W, q.i) != null) continue;
      S = W.flaszki || (W.flaszki = { got: {}, n: {} }); S.got[q.i] = P.id; S.n[P.id] = (S.n[P.id] || 0) + 1; W.sfx.push({ type: 'coin', to: P.id });
      const all = Object.keys(S.got).length, L = flaszIle(); W.popups.push({ x: q.x, y: q.y, txt: `flaszka ${S.n[P.id]}`, t: 40, big: true });
      event(W, 'door', all >= L ? `Ostatnia flaszka na dachach (${S.n[P.id]} Twoich z ${L})!` : `Flaszka na dachu! Masz ${S.n[P.id]} z ${L} — zostało ${L - all} na dachach miasta`, P.id); } } }
function flaszApply(W, d) { if (!Array.isArray(d)) return; const got = {}, n = {}; for (const [i, p] of d) { got[i] = p; n[p] = (n[p] || 0) + 1; } W.flaszki = { got, n }; }
onPlayerGone((W, id) => { if (W.flaszki) delete W.flaszki.n[id]; });   // (Z231: a departed page's id is nobody's key; the bottles he took stay taken)
NETF.add({ key: 'fl', of: (W) => (W.flaszki ? Object.entries(W.flaszki.got).map(([i, p]) => [+i, p]) : null), sig: (out) => (out ? out.map((q) => q.join(':')).join(',') : ''),
  send: (out) => out || [], apply: flaszApply });
