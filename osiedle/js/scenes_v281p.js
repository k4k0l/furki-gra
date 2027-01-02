// @furki rank=2092 view
// furki — v281p (Z519 dachy: wejście, łupy, skok; D2690–D2709; PLAN-RAMY §3 pt 3: a feature's own scenes file): up a fire escape, the rare loot on a
// roof (a weapon, a card), the jump off a roof's edge — from 3 storeys alive and hurt, from 4 dead (the puppet somersaults down, lies as the body).
// The places as v281p_dachy_test.js finds them: the fire escape nearest the board's start, the loot of this world, a roof with open ground by its edge.
SCENY.push(...(({ me, stand }) => {
  const L = [], face = (x, y, tx, ty) => (Math.atan2(tx - x, ty - y) / D2R + 360) % 360, st = () => (MAPCAP.city && CITY.places && CITY.places.start) || { x: WW / 2, y: WH / 2 };
  const near = (A, f) => { const s = st(); return A.slice().sort((a, b) => Math.hypot(f(a).x - s.x, f(a).y - s.y) - Math.hypot(f(b).x - s.x, f(b).y - s.y))[0]; };
  const inB = (x, y) => FIXED.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1);
  const edge = (R) => { for (const [e, hd] of [[0, 180], [2, 0], [1, 90], [3, -90]]) for (const t of [0.5, 0.3, 0.7, 0.2, 0.8]) {   // 0.3 b in from an edge, open ground beyond
    const x = e === 1 ? R.x1 - 0.3 : e === 3 ? R.x0 + 0.3 : R.x0 + (R.x1 - R.x0) * t, y = e === 0 ? R.y0 + 0.3 : e === 2 ? R.y1 - 0.3 : R.y0 + (R.y1 - R.y0) * t;
    const a = hd * D2R, ox = x + Math.sin(a) * 1.2, oy = y + Math.cos(a) * 1.2; if (!inB(ox, oy) && !inWater(ox, oy) && onRoofAt(x, y)) return [x, y, hd]; } return null; };
  const roof = (W, x, y, hd) => { const f = stand(W, x, y, hd, { clear: 0 }); f.roof = ROOFNET; return f; };
  const upLup = (W) => { const f = me(W).foot; return !!f && !!f.roof && W.sceneDach != null && dachWziety(W, W.sceneDach) == null; };   // (set up: on the roof, the loot there)
  const atEdge = (h) => (W) => { const f = me(W).foot, R = f && onRoofAt(f.x, f.y, 0); return !!f && !!f.roof && !!R && R.h === h; };
  const jump = (h) => (W) => { const R = near(PPOZ.rects.filter((Q) => Q.h === h && edge(Q)), (Q) => ({ x: Q.x0, y: Q.y0 })); if (!R) return; const [x, y, hd] = edge(R); roof(W, x, y, hd); };
  L.push({ id: 'dach-wejscie', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: na dach wejdziesz schodami przeciwpożarowymi',
    check: 'Stoisz u stóp schodów przeciwpożarowych (rdzawe kraty podestów, u stóp bursztynowa strzałka): idź strzałką do przodu — bieg po biegu, przez attykę '
      + 'na dach, po dachu chodzisz, a wejście w szczyt schodów sprowadza na chodnik. Schodów jest w zatoce 47 (było 27), na blokach 2–4-piętrowych; auto nigdy nie wjedzie na dach.',
    setup: (W) => { const Q = near(PPOZ.ladders, (q) => q.base); stand(W, Q.base.x, Q.base.y, face(Q.base.x, Q.base.y, Q.wall.x, Q.base.y), { clear: 2.5 }); },
    ok: (W) => { const f = me(W).foot; return !!f && !f.roof && PPOZ.ladders.some((L) => Math.hypot(L.base.x - f.x, L.base.y - f.y) < 0.05); } });
  const lup = (k) => (W) => { const A = dachSloty(W), q = near(A.filter((s) => s.k === k), (s) => s) || near(A, (s) => s); if (!q) return; W.sceneDach = q.i;
    const R = q.R, x = q.x - 0.8 > R.x0 + 0.15 ? q.x - 0.8 : q.x + 0.8; roof(W, x, q.y, face(x, q.y, q.x, q.y)); };
  L.push({ id: 'dach-lup', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: rzadka broń leżąca na dachu',
    check: 'Na dachu przed Tobą w złotej poświacie rzadka broń (rakietnica, miotacz, piła, promień albo bomba Tesli): podejdź — jest Twoja („RZADKA BROŃ!”), '
      + 'drugi raz jej nie weźmiesz, wraca po 20 minutach. Takich łupów jest w zatoce kilka na grę (4–14), w każdej grze gdzie indziej.',
    setup: lup('bron'), ok: upLup });
  L.push({ id: 'dach-karta', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: karta leżąca na dachu',
    check: 'Na dachu przed Tobą w złotej poświacie karta (biała, czerwona ramka, pik): podejdź — „KARTA!”, a wujek dopisuje ją do Twojej ręki (/karta 1–5 na czacie). '
      + 'Gdy ręka pełna (5), karta czeka, aż zrobisz miejsce.',
    setup: lup('karta'), ok: upLup });
  L.push({ id: 'dach-skok', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: skok z dachu 3-piętrowego (koziołek, przeżyjesz poobijany)',
    check: 'Skraj dachu 3-piętrowego bloku, przodem do krawędzi — spacja: lecisz w dół koziołkując jak szmaciana lalka (kukiełka ragdoll, ręce i nogi bezwładnie), '
      + 'uderzasz o chodnik, leżysz chwilę z zdrowiem −60 i wstajesz. Spacja na środku dachu tylko podpowiada „podejdź do krawędzi”.',
    setup: jump(3), ok: atEdge(3) });
  L.push({ id: 'dach-skok-smierc', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: skok z dachu 4-piętrowego (koziołek i trup)',
    check: 'Skraj dachu 4-piętrowego bloku — spacja: koziołkujesz w dół i roztrzaskujesz się o chodnik („skoczyłeś z dachu … roztrzaskany”, kałuża krwi). '
      + 'Po odrodzeniu Twoje ciało (ta sama kukiełka) zostaje na chodniku jak każdy trup, zabiorą je sanitariusze.',
    setup: jump(4), ok: atEdge(4) });
  return L;
})(SCENY.kit));
