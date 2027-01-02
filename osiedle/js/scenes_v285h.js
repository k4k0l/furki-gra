// @furki rank=2140 view
// furki — v285h (Z232: the lines said to „you” — the one who said them alone; D3030–D3031; PLAN-RAMY §3 pt 3: a feature's own scenes file):
// two players on one screen; the second (WASD, the lower half) stands at a parked car's door. His door key: „wsiadasz …” comes up in his half
// only, not in yours (dla_ciebie.js evDla: eventsFor per half, view_msgs.js); with ?dlaciebie=0 in both halves, as before. D3034–D3037: the angry
// driver goes for the second player beside him (PERGRACZ); a car blows up beside the second — only his half shakes (WSTRZAS).
SCENY.push(...(({ me, stand }) => {
  const L = [], free = (W, V) => V.state !== 'wreck' && !V.t.boat && !V.t.train && !W.players.some((Q) => Q.car === V);
  L.push({ id: 'dla-ciebie', map: 'zatoka', zg: ['Z232'], split: true, day: { h: 12 }, title: 'Dwóch graczy: „wsiadasz” widzi tylko ten, kto wsiada',
    check: 'Dwóch graczy na jednym ekranie, drugi (WASD, dolna połówka) stoi przy zaparkowanym aucie: wciśnij jego klawisz drzwi (E), a „wsiadasz: …” pojawi się '
      + 'tylko w jego połówce, nie w Twojej (tak samo „wyciągasz kierowcę”, „jesteś na dachu”, „wyskakujesz z jadącego auta”). Z ?dlaciebie=0 napis jest w obu połówkach, jak dawniej.',
    setup: (W) => { const f = stand(W, me(W).foot ? me(W).foot.x : me(W).car.st.x, me(W).foot ? me(W).foot.y : me(W).car.st.y, 90, { clear: 0 }), q = { x: f.x, y: f.y };
      const V = W.veh.filter((U) => free(W, U)).sort((a, b) => (!!a.ai - !!b.ai) || Math.hypot(a.st.x - q.x, a.st.y - q.y) - Math.hypot(b.st.x - q.x, b.st.y - q.y))[0]; if (!V) return;   // (a parked one first)
      const a = V.st.heading * D2R, x = V.st.x + Math.cos(a) * (V.t.W / 2 + 0.35), y = V.st.y - Math.sin(a) * (V.t.W / 2 + 0.35);
      if (!W.players[1]) newPlayer(W, 1, x, y, V.st.heading - 90); else Object.assign(W.players[1].foot || {}, { x, y }); W.sceneDla = V; },
    ok: (W) => W.players.length === 2 && !!W.players[1].foot && !!W.sceneDla && Math.hypot(W.players[1].foot.x - W.sceneDla.st.x, W.players[1].foot.y - W.sceneDla.st.y) < 2 });
  // Z232 (D3034–D3037): PERGRACZ and WSTRZAS — what went for the first player alone, now for the one it is about
  const beside = (W, V, d) => { const a = V.st.heading * D2R; return [V.st.x + Math.cos(a) * (V.t.W / 2 + d), V.st.y - Math.sin(a) * (V.t.W / 2 + d)]; };
  const two = (W, pick) => { const f = stand(W, me(W).foot ? me(W).foot.x : me(W).car.st.x, me(W).foot ? me(W).foot.y : me(W).car.st.y, 90, { clear: 0 }), q = { x: f.x, y: f.y };
    const V = W.veh.filter((U) => free(W, U) && pick(U) && Math.hypot(U.st.x - q.x, U.st.y - q.y) > WSTRZAS.far + 2).sort((a, b) => Math.hypot(a.st.x - q.x, a.st.y - q.y) - Math.hypot(b.st.x - q.x, b.st.y - q.y))[0];
    if (!V) return null; const [x, y] = beside(W, V, 1.2); if (!W.players[1]) newPlayer(W, 1, x, y, V.st.heading - 90); else Object.assign(W.players[1].foot || {}, { x, y }); return V; };
  L.push({ id: 'wkurzony-drugi', map: 'zatoka', zg: ['Z232'], split: true, day: { h: 12 }, title: 'Dwóch graczy: wkurzony kierowca idzie do tego, kto stoi przy nim',
    check: 'Drugi gracz (WASD, dolna połówka) stoi przy aucie, z którego wysiadł wkurzony kierowca: kierowca biegnie do NIEGO, nie do Ciebie, i sprawia mu łomot — '
      + 'napis i wstrząs tylko w jego połówce. Z ?pergracz=0 rusza do Ciebie, jest za daleko i wraca do auta.',
    setup: (W) => { const V = two(W, (U) => !!U.ai && !U.t.bus); if (!V) return; V.st.v = 0; const p = driverOut(W, V, 'rage'); p.rageAt = null; W.sceneRage = p; },
    ok: (W) => W.players.length === 2 && !!W.sceneRage && W.peds.includes(W.sceneRage) && W.sceneRage.rageAt == null });
  L.push({ id: 'wstrzas-drugi', map: 'zatoka', zg: ['Z232'], split: true, day: { h: 12 }, title: 'Dwóch graczy: wstrząs ekranu tylko u tego, przy kim wybuchło',
    check: 'Obok drugiego gracza (dolna połówka) pali się auto i za kilka sekund wybucha: trzęsie się TYLKO jego połówka, Twoja stoi (tak samo cios, krawężnik, skok, upadek). '
      + 'Z ?wstrzas=0 trzęsą się obie połówki naraz, jak dawniej.',
    setup: (W) => { const V = two(W, (U) => !U.t.tank && !U.t.pancerz && U.tryb == null); if (!V) return; const [x, y] = beside(W, V, 2.4);
      Object.assign(W.players[1].foot, { x, y }); igniteCar(W, V); V.onFire = Math.max(V.onFire, FIRE.boom - 120); W.sceneBoom = V; },
    ok: (W) => W.players.length === 2 && !!W.sceneBoom && W.sceneBoom.onFire > 0 && typeof shakeOf === 'function' });
  return L;
})(SCENY.kit));
