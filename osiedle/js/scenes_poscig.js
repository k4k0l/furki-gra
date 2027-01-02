// @furki rank=2075 view
// furki — the scenes of the car chase (Z370 „policja (pościg)”, zawody_poscig.js, D1275–D1284; Michał 28.12 „8. tak”): on duty (you in a police car
// by the start, K pressed: the getaway car born out of sight ahead, the bar, the ring, the arrow), the ram (the getaway car a few b ahead of you in
// your lane, driving off — ram it) and the arrest (it stood boxed in by you, the robbers out — get out and cuff them). On „Miasto nad Zatoką”.
// The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const duty = (W) => { const S = CITY.places.start; drive(W, S.x, S.y, 'N'); return forceZaw(W, 'poscig', me(W)); };
  const ahead = (W, b) => { const o = duty(W), P = me(W), V = P.car, R = o && zpolCar(W, o); if (!R) return null; const a = V.st.heading * D2R;
    Object.assign(R.st, { x: V.st.x + Math.sin(a) * b, y: V.st.y + Math.cos(a) * b, heading: V.st.heading, phi: V.st.heading, v: 0.08, w: 0, yaw: 0, spin: 0 });
    if (R.ai) { R.ai.d = ['N', 'E', 'S', 'W'][Math.round(V.st.heading / 90) & 3]; R.ai.trip = null; R.ai.turn = null; R.ai.turnFor = null; } return { o, P, V, R }; };
  const live = (W) => { const P = me(W); return !!P.car && !!P.car.t.police && W.jobs.list.some((o) => o.def === 'poscig' && o.by === P.id && (o.st === 'taken' || o.st === 'transit')); };
  return [
    { id: 'zawod-poscig', map: 'zatoka', zg: ['Z370'], night: false, title: 'Pościg radiowozem — K: skradzione auto z bandytami ucieka',
      check: 'Siedzisz w radiowozie przy starcie, K wciśnięte: syrena wyje, pasek „Pościg: taranuj uciekiniera…”, strzałka UCIEKINIER … bl i nitka GPS '
        + 'prowadzą do auta, które ucieka przez miasto (też na czerwonym, gdy skrzyżowanie wolne). Dogoń i taranuj, aż silnik zdechnie, albo zablokuj je '
        + 'radiowozem na kilka sekund — zostaniesz ponad 40 bl z tyłu na dłużej, uciekł (zlecenie nieudane).',
      setup: (W) => { duty(W); }, ok: live },
    { id: 'zawod-poscig-taran', map: 'zatoka', zg: ['Z370'], night: false, title: 'Pościg radiowozem — uciekinier tuż przed Tobą: taranuj',
      check: 'Skradzione auto rusza kilka kroków przed radiowozem w Twoim pasie. Gaz i w jego tył: każde uderzenie to dym i coraz gorszy stan (ono jest kruche, Twój '
        + 'radiowóz wytrzymały); po dwóch, trzech mocnych silnik zdycha — bandyci wyskakują z drzwi: jedni uciekają pieszo, inni rzucają się na Ciebie z pięściami.',
      setup: (W) => { ahead(W, 5); }, ok: live },
    { id: 'zawod-poscig-akcja', map: 'zatoka', zg: ['Z370'], night: false, title: 'Pościg radiowozem — zablokowany, bandyci wyskakują: zakuj ich',
      check: 'Uciekinier stoi zablokowany przed radiowozem, bandyci właśnie wyskoczyli (pasek „wysiądź (E) i zakuj bandytów”, pierścień BANDYTA): E, dogoń '
        + 'sprintem (Shift) i stój przy bandycie — kajdanki, leżącego po ciosie (F) zakuwasz od razu. Wszyscy zakuci — zapłata za każdego; następny pościg '
        + 'jest trudniejszy (szybsze auto, więcej bandytów, więcej chętnych do bicia).',
      setup: (W) => { const r = ahead(W, 2.2); if (!r) return; zpolOut(W, r.o, r.R, 'box'); r.o.etap = 1; r.o.st = 'transit'; }, ok: live }];
})(SCENY.kit));
