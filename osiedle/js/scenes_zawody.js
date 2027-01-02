// @furki rank=2013 view
// furki — the scenes of M3 „Zawody” (zawody.js, D576–D581; docs/plan-mechaniki.md §4: a scene per row, made from the row): for every service
// row of the jobs' table two scenes on „Miasto nad Zatoką” — on duty (you in its vehicle by the start, K pressed: the dispatcher's call, the bar,
// the ring and the arrow to it) and at the place (the vehicle by its target, the second stage under way: the cannon, the stretchers, the platform,
// the thief running). Rank 2013: before scenes2.js (2030), which reads ?scena= at load. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const ZPOLVAN = typeof ZPOL === 'object' && ZPOL.on;   // (zpolicja, D1277: the foot chase lives in the armoured police van; the police car's K is the car chase)
  const L = [], row = (id) => JOBDEFS.find((d) => d.id === id);   // (the list is read without the game — make_sceny.mjs: the rows' words here, the rows at setup)
  const ROWS = [['straz', 'akcja straży pożarnej', 'wozie strażackim', 'pożar', 'gas'], ['karetka', 'wyjazd karetki', 'karetce', 'poszkodowany', 'zabierz'],
    ['laweta', 'kurs lawety', 'lawecie', 'wrak', 'zabierz'], ['policja', 'pościg za złodziejem', ZPOLVAN ? 'furgonetce policji' : 'radiowozie', 'złodziej', 'zabierz']];
  const free = (x, y, m) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const by = (W, V, tx, ty, r) => { for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r; let ok = free(x, y, 0.6);
    for (let s = 0.3; ok && s < r; s += 0.3) ok = free(x + (tx - x) * s / r, y + (ty - y) * s / r, 0.05); if (!ok || W.veh.some((U) => U !== V && Math.hypot(U.st.x - x, U.st.y - y) < 1.4)) continue;
    const h = Math.atan2(tx - x, ty - y) / D2R; Object.assign(V.st, { x, y, heading: h, phi: h, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); return true; } return false; };
  const duty = (W, d) => { const S = CITY.places.start; drive(W, S.x, S.y, 'N'); const o = forceZaw(W, d.id, me(W)); return o; };
  const there = (W, d) => { const o = duty(W, d), V = me(W).car, c = o && (W.calls || []).find((q) => q.id === o.call), p = o && zawSpr(W, o); if (!o) return;
    if (d.zrodlo === 'sprawca' && p) { for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = V.st.x + Math.cos(a) * 6, y = V.st.y + Math.sin(a) * 6;   // (the thief
        if (free(x, y, 0.3)) { p.x = x; p.y = y; break; } } }   // 6 b from your car, in view — your car stays on its lane)
    else if (c && c.ref && c.ref.st) by(W, V, c.ref.st.x, c.ref.st.y, d.zrodlo === 'tow' ? (V.t.L + c.ref.t.L) / 2 + 0.5 : 3);
    else if (c) { const q = newPed(W, c.x + 0.7, c.y + 0.3, 'walk'); kill(W, q, null, 'drugi poszkodowany — rozerwany', { burst: [c.x + 0.6, c.y + 0.2] }, false);
      by(W, V, c.x, c.y, 2.5); }   // (the ambulance: a second one torn apart beside him — parts for the second stretcher, R6)
    if (d.zrodlo === 'fire') { V.cannon = true; o.etap = 1; } };   // (the engine by the fire, the cannon on — H turns it off)
  const live = (W, d) => { const P = me(W); return !P.foot && !!P.car && !!P.car.t[d.flag] && W.jobs.list.some((o) => o.def === d.id && o.by === P.id && (o.st === 'taken' || o.st === 'transit')); };
  const AKCJA = { straz: 'Wóz strażacki stoi przy płonącym aucie z włączonym działkiem: strumień wody na ogień, po zgaszeniu „pożar ugaszony — … zł” '
      + '(ugaszone, zanim wybuchło: połowa więcej). H wyłącza działko, wóz celuje, jak stoi.',
    karetka: 'Karetka przy ciele: po chwili z boku wysiadają sanitariusze — dwoje noszy, gdy obok leżą też części (na drugich rośnie śmieszna kupka), '
      + 'zbierają wszystko, wracają do auta; wtedy „wieź do szpitala” i pierścień SZPITAL (biała tablica z czerwonym krzyżem przy aptece).',
    laweta: 'Laweta tuż przy zepsutym aucie: postój chwilę — auto wjeżdża na platformę, potem „wieź na złomowisko” (pierścień ZŁOMOWISKO); '
      + 'tam postój i wrak zostaje na placu. H (platforma w dół) w drodze zrzuca wrak — zlecenie nieudane.',
    policja: (ZPOLVAN ? 'Furgonetka policji' : 'Radiowóz') + ' kilka kroków od złodzieja w pierścieniu ZŁODZIEJ: zobaczył cię i ucieka. Dojedź do niego powoli i stań przy nim — kajdanki, '
      + 'potem „wieź zatrzymanego na komisariat” (przejechany złodziej to zlecenie nieudane).' };
  for (const [id, name, gdzie, ring, verb] of ROWS) {
    L.push({ id: `zawod-${id}`, map: 'zatoka', zg: ['Z370', 'Z355'], night: false, title: `Zawód: ${name} — wsiadasz, K, zgłoszenie od dyspozytora`,
      check: `Siedzisz w ${gdzie} przy starcie, K już wciśnięte: dyspozytor podał zgłoszenie, u dołu pasek z zadaniem, czasem i zapłatą, wokół auta strzałka `
        + `„${ring} … bl”, na mapie w rogu nitka trasy. Dojedź, wykonaj zadanie i odbierz zapłatę; K jeszcze raz — zejście ze służby.`,
      setup: (W) => { duty(W, row(id)); }, ok: (W) => live(W, row(id)) });
    L.push({ id: `zawod-${id}-akcja`, map: 'zatoka', zg: ['Z370', 'Z355'], night: false, title: `Zawód: ${name} — na miejscu (${verb})`, check: AKCJA[id],
      setup: (W) => { there(W, row(id)); }, ok: (W) => live(W, row(id)) });
  }
  return L;
})(SCENY.kit));
