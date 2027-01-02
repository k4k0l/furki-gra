// @furki rank=2131 view
// furki — v281d (Z492, Z493, Z499; D2460–D2466; PLAN-RAMY §3 pt 3: a feature's own scenes file): a scared crowd running in a skein (ucieczka.js), the
// weapons' poses and the people's fear of the weapon in your hand (view_ludzie.js, strach_broni.js), a courier on a scooter angering the people he
// weaves through (zamet.js). The places: the open lot (a square or a park) nearest your start, a free line on it — found, never a fixed point.
SCENY.push(...(({ me, clear, stand, arm, footOK }) => {
  const L = [], st = () => (MAPCAP.city && CITY.places.start) || { x: 100, y: 100 };
  const free = (x, y, m = 0.3) => !inWater(x, y) && !fixedNear(x - m, y - m, x + m, y + m).some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const open = (w, h, ok) => { const q = st(); for (const l of LOTS.filter((o) => (o.plaza || o.park) && o.x1 - o.x0 > w && o.y1 - o.y0 > h)
    .sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - q.x, (a.y0 + a.y1) / 2 - q.y) - Math.hypot((b.x0 + b.x1) / 2 - q.x, (b.y0 + b.y1) / 2 - q.y)))
    for (const [ox, oy] of [[0, 0], [1.5, 1.5], [-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5]]) { const cx = (l.x0 + l.x1) / 2 + ox, cy = (l.y0 + l.y1) / 2 + oy; if (ok(cx, cy)) return [cx, cy]; }
    return null; };
  const carNear = (W, x, y, rx, ry) => W.veh.some((V) => Math.abs(V.st.x - x) < rx && Math.abs(V.st.y - y) < ry);   // (a parked car — or the tank — in the scene's way)
  const idle = (W, x, y, h = 0) => { const p = newPed(W, x, y, 'idle'); return Object.assign(p, { timer: 3000, h }); };
  const vis = (W) => W.peds.filter((p) => { const f = me(W).foot; return f && Math.abs(p.x - f.x) < 6 && Math.abs(p.y - f.y) < 5; });
  L.push({ id: 'ucieczka-klucz', map: 'zatoka', zg: ['Z492'], night: false, title: 'Spłoszony tłum ucieka zygzakiem, w parach i łańcuchach — jak klucz ptaków',
    check: 'Po huku (pada od razu; strzelaj dalej F) czternastu ludzi z placu ucieka przed wybuchem obok Ciebie zygzakiem, każdy inaczej, parami i łańcuchami — każdy obok '
      + 'najbliższego z jednej strony, lekko za nim, grupa skręca razem jak klucz ptaków, a nie rozbiega się gwiazdą; samotny na chodniku biegnie prosto do rogu, '
      + 'przez jezdnię zawsze prosto. Z ?ucieczka=0 wszyscy biegną po prostych, każdy osobno (jak v280).',
    setup: (W) => { const c = open(8, 8, (x, y) => [[-3, 0], [0, 0], [1.6, 0], [0, 1.2], [0, -1.2], [2.6, 1.1], [5, 0]].every(([a, b]) => free(x + a, y + b)) && !carNear(W, x, y, 6, 3));
      if (!c) return; const [cx, cy] = c;
      clear(W, cx, cy, 6); stand(W, cx + 2.6, cy + 1.1, 250, { clear: 0.3 }); arm(W, { pistol: 10 }); const P = [];   // (you ahead of them, to the side: they run past you)
      for (let i = 0; i < 14; i++) { const x = cx + (i % 5) * 0.38 - 0.4, y = cy + (Math.floor(i / 5) - 1) * 0.42 + (i % 2) * 0.1; if (free(x, y, 0.1)) P.push(idle(W, x, y, 270)); }
      W.sceneUc = P.length; panic(W, cx - 1.6, cy); },
    ok: (W) => footOK(W) && W.sceneUc >= 10 && typeof UC === 'object' });
  L.push({ id: 'bron-pozy', map: 'zatoka', zg: ['Z493'], night: false, title: 'Postać trzyma każdą broń po swojemu, a ludzie boją się groźnej broni',
    check: 'Przełączaj bronie X / Z: pięści to garda (pięści razem przed brodą, łokcie na boki — romb, nie dwie lufy), pistolet i promień w jednej ręce, '
      + 'karabin w obu, wyrzutnia na prawym barku, miotacz przy biodrze z butlami na plecach, piła z pomarańczowym silnikiem, bomba Tesli jako niebieska kula. '
      + 'Dziesięć osób wokół: pięści nikogo nie płoszą, z pistoletem odsuwają się najbliżsi, z karabinem więcej, z piłą, promieniem i bombą panika, z wyrzutnią '
      + 'i miotaczem panika na pół ulicy z krzykiem (z ?groza=0 nikt, jak v280).',
    setup: (W) => { const c = open(12, 12, (x, y) => free(x, y) && [1, 2, 3, 4, 5].every((r) => free(x + r, y) && free(x - r, y) && free(x, y + r)) && !carNear(W, x, y, 5.5, 4)); if (!c) return; const [cx, cy] = c;
      clear(W, cx, cy, 6); stand(W, cx, cy, 0, { clear: 1 }); arm(W, { saw: 99, ray: 12, tesla: 3, flame: 50, rocket: 10, mg: 99, pistol: 20 }); const P = me(W); P.weapon = null;
      const pts = [[1.2, 0], [-1.4, 0.4], [0, 1.6], [2.2, 1], [-2.4, -0.6], [0.6, -2.6], [3.2, -0.4], [-3.4, 1.2], [4.4, 0.8], [-4.6, -1]]; let n = 0;
      for (const [a, b] of pts) if (free(cx + a, cy + b, 0.1)) { idle(W, cx + a, cy + b, Math.atan2(-a, -b) / D2R); n++; } W.sceneBron = n; },
    ok: (W) => footOK(W) && W.sceneBron >= 7 && typeof GROZA === 'object' });
  L.push({ id: 'kurier-zamet', map: 'zatoka', zg: ['Z499'], night: false, title: 'Kurier na hulajnodze lawiruje między ludźmi, a ci odskakują i krzyczą „AJ!”',
    check: 'Kurier z pomarańczowym pudłem na plecach pędzi na hulajnodze przez rząd ośmiu przechodniów, lawirując i dzwoniąc: kogo minie o włos, ten odskakuje, '
      + 'odwraca się za nim, wygraża pięścią i krzyczy — najczęściej „AJ!”, czasem „AJ, KURWA!” albo „PATRZ, JAK JEŹDZISZ!”, a w mieście jeździ ich do dwóch naraz. '
      + 'Z ?zamet=0 kurier mija ludzi z samym dzwonkiem (jak v280).',
    setup: (W) => { const c = open(10, 6, (x, y) => { for (let a = -4.5; a <= 4.5; a += 0.25) if (!free(x + a, y) || !free(x + a, y + 0.4) || !free(x + a, y - 0.4)) return false;
      return free(x, y + 1.7) && !carNear(W, x, y, 6, 2.5); }); if (!c) return; const [cx, cy] = c; clear(W, cx, cy, 6); stand(W, cx, cy + 1.7, 180, { clear: 1 });
      for (let k = 0; k < 8; k++) idle(W, cx - 2.8 + k * 0.75, cy + (k % 2 ? 0.16 : -0.16), 0);
      const r = newPed(W, cx - 4.4, cy, 'walk'); Object.assign(r, { scoot: true, walkSpd: r.spd, spd: SCOOT.spd, rideT: 2400, rideFrom: 'street', h: 90, tx: cx + 9, ty: cy });
      W.sceneZamet = r; },
    ok: (W) => footOK(W) && !!W.sceneZamet && typeof ZAMET === 'object' });
  return L;
})(SCENY.kit));
