// @furki rank=2010 view
// furki — Z138 (Michał 3.12: „Grało mi się teraz raczej okej. Przygotuj taki skrypt różnych scenek do sprawdzenia przeze mnie”, OWN):
// scenes for checking his reports by playing. A scene: id (a short Polish slug — the address ?scena=id), map ('' the estate, 'miasto' the
// big town), zg (the rows of ZGLOSZENIA-OSIEDLE.md it checks), title, check (what to do and what you should see: one or two sentences, and
// what it promises is in the 5.9 × 4.4 b view at the start), night (the view's night switch; none: left as it is), split (two players at
// one keyboard), menu (the start screen over it), water (you start in the water), setup(W) (you, cars and people in place, the wanted
// level, the weapons, the camera — game functions only, on a fresh world, so the same start every time) and ok(W) (what scenes_test checks
// after the setup). The page part at the bottom: ?scena=id starts the game straight in the scene, no start screen, with a small card;
// I hides and shows it, R starts the scene again, N goes to the next one, Esc the menu (I, R and N work over the menu too).
// Without ?scena nothing here runs. The list of reports to check (sceny.html, experiments/make_sceny.mjs) links to these scenes.
const SCENY = (() => {   // (nothing of the game is touched until a scene's setup runs: make_sceny.mjs reads this list without the game)
  const HD = { N: 0, E: 90, S: 180, W: 270 }, me = (W) => W.players[0], cl = (x, a, b) => Math.min(Math.max(x, a), b);
  const cam0 = (P) => { P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; };
  const plain = (V) => !!V.ai || ['A', 'B', 'C', 'D', 'BUS'].includes(V.id);   // traffic and parked cars (not a boat, a service or a machine)
  const PEOPLE = new Set(['walk', 'idle', 'cross', 'flee', 'chat', 'gawk', 'listen', 'dodge']);
  function clear(W, x, y, r) {   // cars and passers-by within r of a point out of the way (no player's car, no dog's owner, no role)
    const go = W.veh.filter((V) => plain(V) && Math.hypot(V.st.x - x, V.st.y - y) < r && !vehKept(W, V, 'scene'));   // (a player's car stays: veh_keep.js)
    for (const V of go) lockDrop(W, V);
    vehRemove(W, go, 'scene'); W.peds = W.peds.filter((p) => p.dog || p.role || !PEOPLE.has(p.mode) || Math.hypot(p.x - x, p.y - y) >= r); }
  const blocked = (x, y, m = 0.15) => inWater(x, y) || FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  function pave(x, y) { let best = null;   // the nearest free point of a pavement (a lot's walking ring) to (x, y)
    for (const l of LOTS) { const R = ringOf(l); for (let k = 0; k < 4; k++) { const [ax, ay] = R[k], [bx, by] = R[(k + 1) % 4], L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      for (const dt of [0, 0.4, -0.4, 0.8, -0.8]) { const t = cl(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2 + dt / Math.sqrt(L2), 0, 1);
        const px = ax + (bx - ax) * t, py = ay + (by - ay) * t, d = Math.hypot(px - x, py - y); if ((!best || d < best[2]) && !blocked(px, py)) { best = [px, py, d]; break; } } } }
    return best ? [best[0], best[1]] : [x, y]; }
  const face = (x, y, tx, ty) => (Math.atan2(tx - x, ty - y) / D2R + 360) % 360;
  function stand(W, x, y, heading, o = {}) {   // you on foot here (your car stays where it was parked); o.lay 0 or 1: the layer (0 kept: under a deck)
    const P = me(W); clear(W, x, y, o.clear ?? 1.5); P.entering = null; P.dead = 0; P.busted = 0; P.hp = 100;
    P.foot = { x, y, heading, walking: false, down: 0, ...(o.lay != null ? { lay: o.lay } : {}), ...(o.swim ? { swim: { t: 0 } } : {}) }; cam0(P); return P.foot; }
  function drive(W, x, y, d, o = {}) {   // you in your car on the lane of the street whose line is (x, y), heading d (N E S W)
    const P = me(W), V = P.car, [ox, oy] = laneOff(d, x, y, o.lane || 0), h = HD[d]; clear(W, x + ox, y + oy, o.clear ?? 4);
    P.foot = null; P.entering = null; P.dead = 0; P.busted = 0;
    Object.assign(V.st, { x: x + ox, y: y + oy, heading: h, phi: h, v: o.v || 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.viaSq = false; V.air = null; cam0(P); return V; }
  function arm(W, o, P = me(W)) {   // weapons as the counter shows them (rounds of the machine gun and the flamer are 5 to one)
    for (const [t, n] of Object.entries(o)) P.inv[t] = n * WEAPON[t].perCount; P.weapon = Object.keys(o)[0] || null; P.cool = 0; }
  function wanted(W, n) { const P = me(W); raiseWanted(W, n, 'scenka', P); P.wantedT = W.cycle - POLICE.delay - 1; }   // the units set off at once
  function carAt(W, id, x, y, h) {   // a parked car of the game's types, as newWorld parks its own
    const V = { id, t: VT[id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 }; W.veh.push(V); return V; }
  function passer(W, x, y, h, timer = 900) {   // a passer-by standing still here for a while (one of the walkers, moved)
    const p = W.peds.find((q) => q.mode === 'walk' && !q.dog && !q.role && !q.cop && !q.picked); if (!p) return null;
    Object.assign(p, { x, y, h }); reroute(p); Object.assign(p, { mode: 'idle', timer, picked: true }); return p; }
  function walkers(W, pts) {   // passers-by walking on from these pavement points (the town's people are born out of sight: a few moved into view)
    for (const [x, y] of pts) { const p = W.peds.find((q) => q.mode === 'walk' && !q.dog && !q.role && !q.cop && !q.picked); if (!p) return;
      Object.assign(p, { x, y, picked: true }); reroute(p); } }
  const C = () => CITY.X, Y = () => CITY.Y;   // the town's street lines (maps.js)
  const at = (W) => { const P = me(W); return P.foot || P.car.st; };
  const seen = (W, x, y) => { const a = at(W); return Math.abs(x - a.x) < 2.85 && Math.abs(y - a.y) < 2.1; };   // in the view at zoom 1 (render.js: 5.9 b wide, 4:3)
  const seenRect = (W, F) => { const a = at(W); return F.x1 > a.x - 2.85 && F.x0 < a.x + 2.85 && F.y1 > a.y - 2.1 && F.y0 < a.y + 2.1; };
  const footOK = (W) => { const f = me(W).foot; return !!f && !blocked(f.x, f.y, 0); };
  const carOK = (W) => { const P = me(W), V = P.car; return !P.foot && !!V && W.veh.includes(V) && !blocked(V.st.x, V.st.y, 0); };
  const L = [];   // ------------------------------------------------------------------------------------------------ the scenes
  // ---- came back (PONOWNIE): the camera, the dog, the punches, the fire escape, the quay, the big town
  const towers = (W, tilt) => { TILT.deg = tilt; drive(W, C().cb1, Y().os4 - 8, 'N'); };   // Śródmieście: a six-storey block on your right
  const tower = (W) => FIXED.some((F) => F.kind === 'building' && F.district === 'srodmiescie' && seenRect(W, F));
  L.push({ id: 'kamera', map: 'miasto', zg: ['Z132', 'Z118'], night: false, title: 'Kamera jak w oryginale',
    check: 'Kamera patrzy prosto w dół z nisko zawieszonego oka jak w oryginale: ściana kamienicy po prawej rozchyla się od środka ekranu, a ruszając '
      + 'na północ zobaczysz ściany rozchylone na wszystkie strony i piętra rosnące ku górze. Pochylenie jest tylko w ustawieniach — porównaj ze scenką „kamera-pochylona”.',
    setup: (W) => towers(W, 0), ok: (W) => TILT.deg === 0 && carOK(W) && tower(W) });
  L.push({ id: 'kamera-pochylona', map: 'miasto', zg: ['Z118', 'Z132', 'Z162', 'Z202'], night: false, title: 'To samo miejsce z kamerą pochyloną',
    check: 'To samo miejsce co „kamera”, ale z pochyleniem z ustawień: oko stoi kawałek pod środkiem ekranu (ok. 4,5° w miejscu, 6,5° w pełnym pędzie — kilka stopni, jak w oryginale),'
      + ' więc wysokie budynki kładą się lekko na północ, a ich dachy zostają na ekranie. Tylko do porównania — scenka niczego nie zapamiętuje.',
    setup: (W) => towers(W, TILT.on), ok: (W) => TILT.deg === TILT.on && carOK(W) && tower(W) });
  L.push({ id: 'kamera-oddalona', map: 'miasto', zg: ['Z162', 'Z203'], night: false, title: 'Kamera dalej niż w oryginale',   // Z162 (v175)
    check: 'Stoisz pieszo przy 6-piętrowej wieży: domyślnie (DALEJ) widzisz 8,3 bl w poprzek zamiast oryginalnych 5,9 (w pełnym pędzie tyle co oryginał, 12,1 bl), '
      + 'a dach wieży przy krawędzi ekranu kładzie się łagodniej niż dotąd. Porównaj w ustawieniach ODDALENIE: TROCHĘ DALEJ i JAK ORYGINAŁ — scenka niczego nie zapamiętuje.',
    setup: (W) => { TILT.deg = 0; VIEWF.f = VIEWF.def; const [x, y] = pave(C().cb1 + 2.5, Y().os4 - 8); stand(W, x, y, 0, { clear: 1 }); },
    ok: (W) => TILT.deg === 0 && VIEWF.f === VIEWF.def && VIEWF.def > 1 && footOK(W) && tower(W) });
  const glassTower = () => FIXED.filter((F) => F.kind === 'building' && F.facade === 'glass' && F.h >= 6)   // Z184: the 6-storey glass office by (164, 175)
    .sort((a, b) => Math.hypot(a.x0 - 164, a.y0 - 175) - Math.hypot(b.x0 - 164, b.y0 - 175))[0];
  L.push({ id: 'wieza-okna', map: 'miasto', zg: ['Z184'], night: false, title: 'Okna szklanego biurowca tuż obok',   // Z184 (v190)
    check: 'Stoisz pieszo tuż przy ścianie 6-piętrowego szklanego biurowca: szprosy biegną prosto od chodnika po dach, a ramy pięter równo — '
      + 'bez zygzaków i jodełek na przekątnych. Przejdź wzdłuż ściany i przejedź obok autem w pełnym pędzie, przy każdym ODDALENIU siatka ma zostać prosta.',
    setup: (W) => { TILT.deg = 0; VIEWF.f = VIEWF.def; const F = glassTower(), [x, y] = pave(F.x0 - 0.3, (F.y0 + F.y1) / 2); stand(W, x, y, 0, { clear: 1 }); },
    ok: (W) => { const F = glassTower(); return !!F && footOK(W) && seenRect(W, F) && F.x0 - at(W).x < 1.5; } });
  const office = () => FIXED.filter((F) => F.kind === 'building' && F.facade === 'grid' && F.h === 4)   // Z205: the 4-storey office by (193, 175), its main entrance east
    .sort((a, b) => Math.hypot(a.x1 - 197.6, a.y0 - 169.4) - Math.hypot(b.x1 - 197.6, b.y0 - 169.4))[0];
  L.push({ id: 'drzwi', map: 'miasto', zg: ['Z205'], night: false, title: 'Wejścia: portal biurowca, sklepy, klatki',   // Z205
    check: 'Stoisz autem przy biurowcu: w ścianie od ulicy główne wejście (szklane drzwi pod szklanym daszkiem na słupkach, trzy stopnie), obok witryny sklepów z szyldami '
      + 'i budki z okienkiem. Przejedź ulicą: bloki mają drzwi klatek z daszkiem i numerem, kamienice bramy, domki drzwi — nigdy od podwórka, przy sąsiednim domu ani nad wodą.',
    setup: (W) => { const F = office(); drive(W, C().cb1, (F.y0 + F.y1) / 2, 'S', { v: 0 }); }, ok: (W) => { const F = office(); return !!F && carOK(W) && seenRect(W, F); } });
  L.push({ id: 'pies', map: '', zg: ['Z115', 'Z74'], night: false, title: 'Pies z właścicielem w parku',
    check: 'Pies z właścicielem idzie parkiem w Twoją stronę, a Ty masz pistolet: wpadnij na psa albo przetnij smycz — krąży, podgryza i po trzech '
      + 'ugryzieniach odpuszcza (Z74). Strzel do psa — ginie, ciało zostaje; do właściciela — pies zostaje przy nim i skomli.',
    setup: (W) => { const l = PARK; stand(W, l.x0 + 2.2, l.y0 + 0.3, 270, { clear: 1 }); arm(W, { pistol: 20 }); },   // the walker comes round the corner
    ok: (W) => footOK(W) && W.dogs.length > 0 && !W.dogs[0].dead && seen(W, W.dogs[0].x, W.dogs[0].y) && me(W).weapon === 'pistol' });
  const openSpot = (x, y) => { const ok = (a, b) => !FIXED.some((F) => (F.kind === 'tree' ? Math.hypot(F.cx - a, F.cy - b) < F.r + 0.45
    : a > F.x0 - 0.3 && a < F.x1 + 0.3 && b > F.y0 - 0.3 && b < F.y1 + 0.3)); for (let r = 0; r <= 4; r += 0.25) for (let k = 0; k < 16; k++) {
    const a = x + Math.cos(k * Math.PI / 8) * r, b = y + Math.sin(k * Math.PI / 8) * r; if (ok(a, b) && ok(a + 0.3, b)) return [a, b]; } return [x, y]; };
  L.push({ id: 'pies-wdowiec', map: '', zg: ['Z115'], night: false, title: 'Pies przy ciele właściciela',
    check: 'Po lewej leży właściciel psa (zginął przed chwilą, nie z Twojej ręki), a pies przy nim skomli; podejdź bliżej niż półtora bloku — rzuca się na Ciebie. '
      + 'Odejdź i poczekaj ok. 20 s — pies odchodzi błąkać się z wlokącą się smyczą, aż przygarnie go przechodzień.',
    setup: (W) => { const P = me(W), D = W.dogs[0], o = D.owner, keep = [P.chain, P.lastKill], n = W.popups.length; D.avenged = true;
      const s = openSpot(o.x, o.y); o.x = s[0]; o.y = s[1]; D.x = o.x + 0.3; D.y = o.y;   // (out from under the park's crowns: the dog in sight)
      kill(W, o, { st: { heading: 180 }, state: 'scenka' }, 'właściciel psa zginął (scenka)'); [P.chain, P.lastKill] = keep; W.popups.length = n;   // (no crime, no +100)
      stand(W, o.x + 2, o.y, 270, { clear: 1 }); },
    ok: (W) => { const D = W.dogs[0], o = D.owner, under = FIXED.some((F) => F.kind === 'tree' && Math.hypot(F.cx - D.x, F.cy - D.y) < F.r + 0.1);
      return footOK(W) && o.mode === 'dead' && seen(W, o.x, o.y) && seen(W, D.x, D.y) && !under && !me(W).score && !me(W).wanted; } });   // (no crown over the dog)
  L.push({ id: 'ciosy', map: '', zg: ['Z119', 'Z10', 'Z85'], night: false, title: 'Ciosy ręką i nogą',
    check: 'Bez broni F (albo Ctrl) to cios — na zmianę pięść i kopniak: przechodzień przed Tobą pada, wstaje i ucieka (twardziel oddaje — Z518), trzy ciosy zabijają (każdy liczy się raz; ?fist3=0: kopniak za dwa). '
      + 'Ręka i but kończą się tam, gdzie sięga trafienie — z dalszej odległości cios nic nie robi.',
    setup: (W) => { const y = 21.3; stand(W, 16.32, y, 90, { clear: 2.5 }); arm(W, {}); passer(W, 16.5, y, 270); passer(W, 17.6, y, 270); },
    ok: (W) => footOK(W) && !me(W).weapon && W.peds.filter((p) => p.picked).length === 2 });
  L.push({ id: 'schody', map: '', zg: ['Z104', 'Z48', 'Z20'], night: false, title: 'Schody pożarowe na dach',
    check: 'Stoisz u stóp schodów pożarowych, twarzą do ściany: idź strzałką w górę — wchodzisz zygzakiem biegów na dach (bez E), na górze krok przez attykę. '
      + 'W dół tak samo; w pół drogi możesz zawrócić.',
    setup: (W) => { const L0 = ROOFNET.ladders[0]; stand(W, L0.base.x, L0.base.y, Math.atan2(L0.wall.x - L0.base.x, 0) / D2R, { clear: 3 }); },
    ok: (W) => { const f = me(W).foot, L0 = ROOFNET.ladders[0]; return !!f && !f.roof && !f.stair && Math.hypot(f.x - L0.base.x, f.y - L0.base.y) < 0.05; } });
  L.push({ id: 'nabrzeze', map: '', zg: ['Z105', 'Z46', 'Z45', 'Z47', 'Z210'], night: false, title: 'Nabrzeże i woda poziom niżej',
    check: 'Stoisz na nabrzeżu 2 bl na zachód od drabinki, a woda leży poziom niżej, za ścianką nabrzeża. Idź przed siebie — wpadasz do wody i płyniesz; '
      + 'wyjdziesz tylko po drabince w ścianie nabrzeża (Z210: stalowe poręcze nad krawędzią), a na lądzie chodzisz już normalnie (Z45).',
    setup: (W) => { stand(W, 14.5, RIVER.y0 - 0.4, 0, { clear: 3 }); },   // (SWIM.xs: the steps at x 16.5 — right beside them you would climb straight out)
    ok: (W) => footOK(W) && inWater(me(W).foot.x, RIVER.y0 + 0.5) && W.landings.every((l) => Math.abs(l.x - me(W).foot.x) > 1.5) });
  L.push({ id: 'miasto-most', map: 'miasto', zg: ['Z117', 'Z18', 'Z67'], night: false, title: 'Duże miasto: most zachodni',
    check: 'Duże miasto (256 × 256 bl): przed Tobą most zachodni nad ramieniem rzeki na Wyspę Stoczniową. Przejedź go i objedź wyspę — cztery mosty, prom, '
      + 'sześć dzielnic; z każdego skrzyżowania dojedziesz wszędzie.',
    setup: (W) => { drive(W, 96.8, Y().west, 'E'); }, ok: (W) => carOK(W) && inWater(me(W).car.st.x + 2.5, Y().west - 1.8) });
  L.push({ id: 'aleja', map: 'miasto', zg: ['Z146', 'Z145', 'Z147', 'Z113', 'Z127'], title: 'Jazda aleją: tempo oryginału, płynne trzęsienie',
    check: 'Rozpędź się aleją zachodnią na północ: 23 kroki na sekundę jak w oryginale (D107; 30/s pod przyciskiem), obraz płynny, bez klatkowania '
      + 'i rozmycia, przy dużej prędkości lekko się kołysze, a dachy nie skaczą. Piesi idą spokojniej, aleja ma po dwa pasy w każdą stronę.',
    setup: (W) => { drive(W, C().mainW, 40, 'N'); }, ok: (W) => carOK(W) });
  L.push({ id: 'minimapa', map: 'miasto', zg: ['Z144'], night: false, title: 'Minimapa w rogu i całe miasto',
    check: 'W prawym dolnym rogu mapa 96 bl wokół Ciebie (strzałka to Ty, nad mapą nazwa dzielnicy, stacje kolejki na żółto); M albo dotknięcie '
      + 'mapy pokazuje całe miasto z nazwami dzielnic i stacji, kolejne M ją wyłącza (zapamiętane; też w ustawieniach: MAPA).',
    setup: (W) => { drive(W, 72, Y().west, 'E'); }, ok: (W) => carOK(W) });
  L.push({ id: 'markiza-za-wiezowcem', map: 'miasto', zg: ['Z161'], night: false, title: 'Markiza sklepu za rogiem wieżowca',
    check: 'Stoisz przy zachodnim narożniku wieżowca z cegłą (sklep MIĘSO od północy): markiza ma być widać najwyżej jako brzeg wystający zza rogu, '
      + 'nigdy na ścianie ani nad dachem, a szyld od drugiej strony budynku nie prześwituje. Obejdź róg — od frontu markiza i szyld są na swoim miejscu.',
    setup: (W) => { stand(W, 202.6, 192.4, 90, { clear: 1 }); }, ok: (W) => footOK(W) });
  L.push({ id: 'stacja-osiedle', map: 'miasto', zg: ['Z143'], night: false, title: 'Stacja kolejki Blokowisko z ulicy',
    check: 'Jedziesz na wschód ulicą pod kolejką: przed Tobą stacja Blokowisko — tor nisko nad ulicą (poziom 2), przy obu schodach niebieskie słupki '
      + '„STACJA OSIEDLE”, peron nad Tobą widać wyraźnie. Zatrzymaj się przy schodach: u góry ekranu podpowiedź; wysiądź (E) i wejdź na peron.',
    setup: (W) => { drive(W, 72, Y().west, 'E'); }, ok: (W) => carOK(W) });
  const copAt = (W, x, y, o = {}) => W.peds.push({ x, y, h: 270, spd: POLICE.run, col: 'cop', mode: 'cop', cop: true, lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0,
    cool: 0, arrestT: 0, target: me(W).id, ...o });   // an officer on foot after you, as a police car's crew gets out (police.js)
  const fly = () => FLY.find((S) => !S.hz) || FLY[0];   // the port flyover (maps.js: x 230.5, deck at level 2 from y 21 to 39, ramps 7 b)
  const copSpot = (S) => { const u = (S.t0 + S.t1) / 2; return pave(S.c + S.w / 2 + 0.3, u - 0.8); };   // the pavement beside the deck, out of its footprint
  L.push({ id: 'estakada-strzal', map: 'miasto', zg: ['Z116', 'Z117', 'Z137', 'Z141'], night: false, title: 'Na pomoście estakady, policjant na dole',
    check: 'Stoisz pieszo na pomoście estakady, dwa piętra nad ulicą, z poziomem 3: policjant na chodniku tuż obok, na dole, nie strzela i nie aresztuje, '
      + 'a po chwili wbiega pod pomost. Zejdź rampą na ulicę — wtedy strzela; znany błąd Z141: policjant spod końca pomostu trafia Cię już u góry rampy.',
    setup: (W) => { const S = fly(), u = (S.t0 + S.t1) / 2, [cx, cy] = copSpot(S); stand(W, S.c + S.w / 2 - 0.3, u, 90, { lay: 1 }); arm(W, { pistol: 20 }); wanted(W, 3);
      copAt(W, cx, cy, { det: { x: cx + 0.6, y: cy, t: -60 } }); },   // (det: he presses at the warehouse wall for 4 s, in sight and in range)
    ok: (W) => { const f = me(W).foot, c = W.peds.find((p) => p.cop); return f.lay === 1 && !!flyDeckAt(f.x, f.y) && me(W).wanted === 3 && !!c && !flyAt(c.x, c.y) && seen(W, c.x, c.y)
      && FIXED.some((F) => F.kind === 'building' && c.det.x > F.x0 && c.det.x < F.x1 && c.det.y > F.y0 && c.det.y < F.y1); } });
  L.push({ id: 'wiadukt-strzal', map: '', zg: ['Z116', 'Z107', 'Z140'], title: 'Na wiadukcie Osiedla, policjant na dole',
    check: 'Stoisz pieszo na wiadukcie z poziomem 3, policjant na ulicy piętro niżej: nie strzela do Ciebie, a Ty z góry go nie trafisz. '
      + 'Poprawione w v124 (Z140): policjant dochodzi pod wiadukt, ale nie aresztuje Cię przez poziom — tylko na Twoim poziomie.',
    setup: (W) => { stand(W, VIA.x, VIA.y + 1.0, 90, { lay: 1, clear: 3 }); arm(W, { pistol: 20 }); wanted(W, 3); copAt(W, VIA.x + 2.5, VIA.y + 1.0); },
    ok: (W) => me(W).foot.lay === 1 && me(W).wanted === 3 && W.peds.some((p) => p.cop) });
  L.push({ id: 'policja-obalenie', map: '', zg: ['Z149'], night: false, title: 'Policjant obala zamiast aresztu',
    check: 'Stoisz pieszo z poziomem 1, policjant biegnie 3 bl za Tobą: staje obok, krzyczy „STÓJ!” i po chwili rzuca się szczupakiem tam, gdzie byłeś. '
      + 'Gdy krzyknie STÓJ — skocz albo sprintem w bok; w kajdankach wal SPACJĘ (dwóch zakuwa szybciej, cios w klęczącego uwalnia).',
    setup: (W) => { const x = VROADS[1] + 0.3, y = 6; stand(W, x, y, 0, { clear: 4 }); arm(W, {}); raiseWanted(W, 1, 'scenka', me(W)); copAt(W, x, y - 3, { h: 0 }); },
    ok: (W) => { const f = me(W).foot; return footOK(W) && me(W).wanted === 1 && W.peds.some((p) => p.cop && Math.abs(Math.hypot(p.x - f.x, p.y - f.y) - 3) < 0.01); } });
  L.push({ id: 'policja-boty', map: '', zg: ['Z150', 'Z164'], night: false, title: 'Boty palą się przy radiowozie',
    check: 'Dzik i Wariat z miotaczami stoją 2 bl od siebie, obok radiowóz z załogą, Ty bez gwiazdek z boku. Kto pierwszy podpali drugiego, dostaje '
      + 'gwiazdkę i policję na głowę („policja widziała: …”), oddający ma obronę własną, a Ty zostajesz z zerem — najwyżej z popcornem.',
    setup: (W) => { const x = 12.4, y = 12.4; stand(W, x, y, 90, { clear: 5 }); arm(W, {});
      for (const [id, name, by] of [[11, 'Dzik', 14.0], [12, 'Wariat', 12.0]]) { botSeat(W, id, x + 2.2, by, by > y ? 180 : 0, 3, name);
        arm(W, { flame: 80 }, W.players.find((Q) => Q.id === id)); }
      addCop(W, VROADS[1] - 0.6, 13.0, 0, 'POLICE', 'park', null); },   // (Z150: a crewed police car standing — it sees, it does not chase)
    ok: (W) => !(me(W).wanted > 0) && (W.bots || []).length === 2 && W.players.filter((Q) => Q.bot && Q.weapon === 'flame' && seen(W, Q.foot.x, Q.foot.y)).length === 2
      && W.veh.some((V) => V.t.police && V.cop && V.cop.crew === POLICE.crew && seen(W, V.st.x, V.st.y)) });
  L.push({ id: 'policja-stozek', map: '', zg: ['Z159'], night: false, title: 'Stożek radiowozu: schowaj się',
    check: 'Masz 2 gwiazdki, radiowóz z załogą stoi do Ciebie tyłem: na minimapie jego blady stożek, Twoje głowy migają, a kółko przy górnej '
      + 'się zapełnia — przy pełnym spada gwiazdka. Wejdź mu przed maskę: stożek czerwienieje, kółko znika; schowaj się za blokiem — znów blado.',
    setup: (W) => { const x = 12.3, y = 13; stand(W, x, y, 0, { clear: 6 }); arm(W, {}); raiseWanted(W, 2, 'scenka', me(W)); me(W).unseenT = 200;
      addCop(W, VROADS[1] - 0.3, 14.9, 0, 'POLICE', 'park', null); },   // (Z159: a crewed car standing with its back to you, 2.2 b off — out of its 2-b ring)
    ok: (W) => { const P = me(W); return footOK(W) && P.wanted === 2 && !policeNear(W, P.foot.x, P.foot.y, zOfP(P))
      && W.veh.some((V) => V.t.police && V.cop && V.cop.crew === POLICE.crew && seen(W, V.st.x, V.st.y)); } });
  L.push({ id: 'policja-lagodna', map: '', zg: ['Z150'], night: false, title: 'Policja łagodna (jak w grze sieciowej)',
    check: 'Tryb ŁAGODNA, jak domyślnie w sieci: najwyżej 3 głowy (pod nimi „POLICJA ŁAGODNA”), jeden radiowóz po 10 s, bez strzelania, furgonetek '
      + 'i blokad; gwiazdka spada po 10 s poza stożkami. Daj się złapać: zamiast aresztu MANDAT −500, broń zostaje (w grze solo: USTAWIENIA → POLICJA).',
    setup: (W) => { W.police = 'mild'; const x = 12.3, y = 13; stand(W, x, y, 0, { clear: 4 }); arm(W, { pistol: 20 }); wanted(W, 5); },
    ok: (W) => footOK(W) && W.police === 'mild' && me(W).wanted === 3 && polOf(W).max === 3 });
  L.push({ id: 'policja-4', map: '', zg: ['Z123', 'Z108'], title: 'Poziom 4: furgonetka pancerna',
    check: 'Masz poziom 4: przyjeżdżają cztery jednostki, w tym furgonetka pancerna, z której wysiada czterech antyterrorystów z karabinami i strzela seriami '
      + 'z dwa razy dalej niż policjant. W aucie serie je niszczą; pieszo chowaj się za rogiem.',
    setup: (W) => { cam0(me(W)); wanted(W, 4); }, ok: (W) => carOK(W) && me(W).wanted === 4 });
  L.push({ id: 'policja-5', map: 'miasto', zg: ['Z123', 'Z117'], title: 'Poziom 5 w mieście: blokada',
    check: 'Masz poziom 5 i jedziesz aleją na północ: przed Tobą staje blokada z dwóch radiowozów w poprzek ulicy, za Tobą sześć jednostek '
      + 'i dwie furgonetki. Radiowozy objeżdżają kwartały i jadą przez mosty.',
    setup: (W) => { drive(W, C().mainW, 30, 'N'); wanted(W, 5); }, ok: (W) => carOK(W) && me(W).wanted === 5 });
  const lane3 = (W) => { for (let x = 2; x < WW; x += 4) clear(W, x, 28.5, 2.4); const V = drive(W, 4, 28.5, 'E'); return V; };   // the estate's top road, eastbound
  L.push({ id: 'potracenie', map: '', zg: ['Z121'], title: 'Potrącenie stopniowane',
    check: 'Na Twoim pasie stoi przechodzień tuż przed Tobą, a dalej dwóch kolejnych: najedź na każdego z inną prędkością — dotknięcie odsuwa, średnio bierze '
      + 'na maskę i zrzuca, szybko zabija, bardzo szybko rozcina. Po jeździe na masce jedź dalej — wleczesz go pod autem (smuga), stań — wyczołga się.',
    setup: (W) => { const V = lane3(W); for (const x of [5.8, 12, 24]) passer(W, x, V.st.y, 270, 1800); },
    ok: (W) => { const P = W.peds.filter((p) => p.picked && p.mode === 'idle'); return carOK(W) && P.length === 3 && P.some((p) => seen(W, p.x, p.y)); } });
  L.push({ id: 'burnout', map: '', zg: ['Z130', 'Z99'], title: 'Palenie gumy i bączek',
    check: 'Trzymaj spację (ręczny) i gaz: koła buksują, dym, czarne ślady i pisk, a auto prawie stoi; dodaj skręt — sportowe A (napęd na tył) kręci bączka. '
      + 'Puść ręczny — rusza z buksowaniem i zarzuca tyłem.',
    setup: (W) => { const V = lane3(W); V.st.x = 16.5; V.st.y = 28.5; }, ok: (W) => carOK(W) && me(W).car.t.drive === 'rwd' });
  L.push({ id: 'silnik', map: '', zg: ['Z129'], title: 'Rozbity silnik',
    check: 'Twoje auto jest mocno rozbite i dymi: silnik terkocze, przerywa i strzela, auto rozpędza się wolniej i nie osiąga pełnej prędkości. '
      + 'Za Tobą stoi całe auto tego samego typu — wysiądź (E), wsiądź do niego i porównaj.',
    setup: (W) => { const V = lane3(W); V.st.x = 7.5; V.dmg = 0.92; V.state = 'smoke'; carAt(W, 'A', 5.6, V.st.y, 90); },
    ok: (W) => carOK(W) && me(W).car.state === 'smoke' && engineOf(me(W).car) < 0.75 });
  L.push({ id: 'woda-most', map: 'miasto', zg: ['Z134', 'Z106'], night: false, title: 'Most zachodni nad rzeką',
    check: 'Stoisz na moście zachodnim nad rzeką: jedź na wyspę — auto jedzie po pomoście, nie po wodzie, a ślady hamowania zostają na moście, nie na wodzie. '
      + 'Prąd płynie wzdłuż rzeki pod mostem, nie w poprzek.',
    setup: (W) => { drive(W, 100.5, Y().west, 'E'); }, ok: (W) => carOK(W) && inWater(me(W).car.st.x, Y().west - 2) });
  L.push({ id: 'auto-do-rzeki', map: 'miasto', zg: ['Z134', 'Z97', 'Z64'], night: false, title: 'Auto wjeżdża do rzeki',
    check: 'Prom jest po drugiej stronie, przed Tobą koniec pochylni i woda: rozpędź się prosto — auto wylatuje z nabrzeża, wpada do rzeki i tonie, '
      + 'a Ty płyniesz z prądem na południe. Wyjdź po najbliższej drabince w nabrzeżu (Z210); na wodzie nie zostają ślady opon.',
    setup: (W) => { Object.assign(W.ferry, { side: 1, y: ferryY(1), phase: 'dock', t: 0 }); DECK = deckRect(W.ferry); drive(W, C().isE + 3, Y().ferry, 'E'); },
    ok: (W) => carOK(W) && inWater(CITY.ferry.q0 + 0.5, me(W).car.st.y) });
  L.push({ id: 'plywanie', map: 'miasto', zg: ['Z134'], night: false, water: true, title: 'Pływanie z prądem',
    check: 'Płyniesz w zachodnim ramieniu rzeki tuż na południe od mostu: prąd niesie Cię na południe, wzdłuż rzeki — nie w poprzek mostu. '
      + 'Dopłyń do drabinki w nabrzeżu i wyjdź po niej (Z210); po ok. 40 s w wodzie toniesz.',
    setup: (W) => { stand(W, 105, Y().west - 6, 180, { swim: true }); }, ok: (W) => !!me(W).foot.swim && inWater(me(W).foot.x, me(W).foot.y) });
  L.push({ id: 'fale', map: 'miasto', zg: ['Z135'], night: false, title: 'Fale na rzece',
    check: 'Stoisz na południowym brzegu Wyspy Stoczniowej: grzbiety fal płyną z nurtem, każdy się wygina, narasta i gaśnie. Przejdź na zachód do suchego doku — tam tylko drobne falki.',
    setup: (W) => { const [x, y] = pave(140, 62.3); stand(W, x, y, 180); }, ok: (W) => footOK(W) && inWater(me(W).foot.x, me(W).foot.y - 1.5) });
  L.push({ id: 'estakada', map: 'miasto', zg: ['Z117', 'Z137'], night: false, title: 'Estakada portowa',
    check: 'Przed Tobą rampa estakady: jedź na północ szybką drogą 2 + 2 — rampą 7 bl wjeżdżasz na pomost dwa piętra nad dwiema ulicami portu, '
      + 'z pomostu nie spadniesz, a auta na dole przejeżdżają pod spodem bez zderzeń. Z137: oceń, czy estakada jest dość wysoka i pełna.',
    setup: (W) => { const S = fly(); drive(W, S.c, S.f0 - 1.4, 'N'); },
    ok: (W) => { const S = fly(), V = me(W).car; return carOK(W) && !flyAt(V.st.x, V.st.y) && !!flyAt(V.st.x, S.f0 + 1) && S.lv === 2; } });
  L.push({ id: 'pod-estakada', map: 'miasto', zg: ['Z117', 'Z137'], night: false, title: 'Pod pomostem estakady',
    check: 'Stoisz na ulicy pod pomostem estakady (dwa piętra wyżej), który nad Tobą prześwituje; masz pistolet — strzał z dołu nie trafia aut na pomoście. '
      + 'Idź na północ: na rampę spod pomostu nie wejdziesz, zatrzymuje Cię przyczółek.',
    setup: (W) => { const S = fly(); stand(W, S.c - 1.1, (S.t0 + S.t1) / 2, 0, { lay: 0 }); arm(W, { pistol: 20 }); },   // (lay 0: heading along the span would put you up)
    ok: (W) => { const f = me(W).foot; return footOK(W) && f.lay === 0 && !!flyDeckAt(f.x, f.y); } });
  L.push({ id: 'prom', map: 'miasto', zg: ['Z117', 'Z63'], night: false, title: 'Prom z wyspy na Stary Port',
    check: 'Prom stoi przy wyspie z opuszczoną rampą i odpływa za ok. 10 s: wjedź powoli na pokład i stań — prom przewozi Cię na Stary Port, '
      + 'a auto na pokładzie nie tonie. Wyścig: prom kontra most zwodzony na północy.',
    setup: (W) => { drive(W, C().isE + 1, Y().ferry, 'E'); }, ok: (W) => carOK(W) && W.ferry.phase === 'dock' && W.ferry.side === -1 });
  L.push({ id: 'most-zwodzony', map: 'miasto', zg: ['Z117', 'Z71'], night: false, title: 'Most zwodzony się podnosi',
    check: 'Za ok. 5 s szlabany opadną, zadzwonią dzwonki i most zwodzony przed Tobą się podniesie: przez podniesione przęsło nie wjedziesz do wody (Z71). '
      + 'Gdy przęsło jest jeszcze nisko, rozpędzone auto przeskoczy szczelinę.',
    setup: (W) => { W.draw.start = 150; drive(W, 150, Y().draw, 'E'); }, ok: (W) => carOK(W) && W.draw.phase === 'open' && W.draw.start === 150 });
  L.push({ id: 'pvp', map: '', zg: ['Z125', 'Z119'], split: true, title: 'Dwóch graczy: walka',
    check: 'Dwóch graczy na jednym ekranie (Ty: strzałki, prawy Ctrl strzał; drugi: WASD, F): pistolet zabiera 25 ze 100 zdrowia, karabin 10, '
      + 'rakieta zabija, a za zabicie gracza frag i +1000. Bez broni cios przewraca drugiego gracza i zabiera mu zdrowie.',
    setup: (W) => { stand(W, 13.3, 17.7, 90, { clear: 4 }); arm(W, { pistol: 20, mg: 99 }); if (!W.players[1]) newPlayer(W, 1, 16.3, 17.7, 270);
      arm(W, { pistol: 20, mg: 99 }, W.players[1]); }, ok: (W) => footOK(W) && W.players.length === 2 && W.players[1].foot && W.players[1].weapon === 'pistol' });
  L.push({ id: 'menu', map: 'miasto', zg: ['Z120', 'Z114'], title: 'Ekran startowy',
    check: 'Ekran startowy: logo FURKI z pikseli w miedzianych pasach, przewijany napis, melodyjka po pierwszym klawiszu, a przy wybranej opcji auto kręci się '
      + 'beczką wokół osi do napisu. Strzałki, Enter albo mysz; Esc w grze wraca tutaj, a I, R i N scenek działają także nad menu.',
    menu: true, setup: (W) => { cam0(me(W)); }, ok: (W) => carOK(W) });
  L.push({ id: 'piesi-miasto', map: 'miasto', zg: ['Z117', 'Z124'], night: false, title: 'Piesi w mieście',
    check: 'Stoisz na rogu kwartału przy alei na Blokowisku, obok idą ludzie: chodzą chodnikami wokół kwartałów i przechodzą przez ulice na rogach. '
      + 'Zanim zejdą z krawężnika, rozglądają się — gdy coś nadjeżdża, idą dalej chodnikiem.',
    setup: (W) => { const [x, y] = pave(C().mainW + 2.8, Y().os2 + 1.8); stand(W, x, y, 0); for (let k = 0; k < 3; k++) { tick(W, NOCTL); W.sfx.length = 0; }
      walkers(W, [[x, y + 1.1], [x, y + 1.9], [x + 1.6, y]]); },   // (the town fills round you in the first steps)
    ok: (W) => footOK(W) && W.peds.filter((p) => p.picked && p.mode === 'walk' && seen(W, p.x, p.y)).length === 3 });
  L.push({ id: 'swiadek', map: 'miasto', zg: ['Z124'], night: false, title: 'Świadek zabójstwa dzwoni na policję',
    check: 'Masz pistolet, obok idą dwie osoby: zastrzel jedną — druga widziała, po chwili ma nad głową słuchawkę i po kilku sekundach zgłasza (poszukiwanie +1). '
      + 'Zabij albo dogoń świadka, zanim się dodzwoni — nikt nie zgłosi; na pustej ulicy zabójstwa nikt nie widzi.',
    setup: (W) => { const [x, y] = pave(C().mainW + 2.8, Y().os2 + 1.8); stand(W, x, y, 0); arm(W, { pistol: 20 }); for (let k = 0; k < 3; k++) { tick(W, NOCTL); W.sfx.length = 0; }
      W.peds = W.peds.filter((p) => Math.hypot(p.x - x, p.y - y) > 9); walkers(W, [[x, y + 1.2], [x + 2.2, y]]); },   // (Z124: two in view, nobody else near)
    ok: (W) => footOK(W) && W.peds.filter((p) => p.picked && seen(W, p.x, p.y)).length === 2 && me(W).weapon === 'pistol' && !(me(W).wanted > 0) });
  const paveRun = () => { const s = CITY.places.start, ok = (x, y) => !blocked(x, y, 0.3) && !inWater(x, y);   // a straight free pavement near the start
    return LOTS.filter((l) => l.x1 - l.x0 >= 10).map((l) => [l.x0 + 0.45, l.y0 + 0.45]).filter(([x, y]) => [0, 1, 2, 3, 4, 5, 6, 7, 8].every((k) => ok(x + k * 0.5, y)))
      .sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.y) - Math.hypot(b[0] - s.x, b[1] - s.y))[0]; };
  L.push({ id: 'wygrazanie', map: 'miasto', zg: ['Z124'], night: false, title: 'Przechodzień wygraża pięścią autu na chodniku',
    check: 'Siedzisz w aucie na chodniku, przed Tobą stoi człowiek: podjedź do niego powoli, a uskoczy. '
      + 'Potem stanie twarzą do auta, potrząśnie pięścią z okrzykiem „EJ!” i po półtorej sekundy pójdzie dalej (na jezdni tylko uskakuje).',
    setup: (W) => { const [x, y] = paveRun(), P = me(W); drive(W, C().mainW, Y().os2, 'N'); for (let k = 0; k < 3; k++) { tick(W, NOCTL); W.sfx.length = 0; }
      Object.assign(P.car.st, { x, y, heading: 90, phi: 90, v: 0 }); passer(W, x + 2.5, y, 270); },   // (the town's people are born on the first steps)
    ok: (W) => carOK(W) && onPavement(me(W).car.st.x, me(W).car.st.y) && W.peds.some((p) => p.picked && seen(W, p.x, p.y)) });
  L.push({ id: 'czolg', map: 'miasto', zg: ['Z122'], night: false, title: 'Czołg-pomnik w parku',
    check: 'Obok stoi czołg: wsiądź klawiszem drzwi i jedź — wolno, ale wjechane auto zgniata na wrak, a taranujące odbija się od niego. '
      + 'Klawisze zmiany broni obracają wieżę, strzał odpala działo co ok. 1,5 s — pocisk wybucha jak rakieta.',
    setup: (W) => { const T = W.veh.find((V) => V.t.tank); stand(W, T.st.x + 1.1, T.st.y - 0.4, 270); },
    ok: (W) => { const T = W.veh.find((V) => V.t.tank); return footOK(W) && !!T && seen(W, T.st.x, T.st.y) && Math.hypot(me(W).foot.x - T.st.x, me(W).foot.y - T.st.y) < 1.6; } });
  const crateSpot = (W) => { const s = CITY.places.start, c = W.crates.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
    const p = [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].map(([dx, dy]) => [c.x + dx, c.y + dy])   // along the pavement from the crate's corner
      .find(([x, y]) => !blocked(x, y) && LOTS.some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1)) || pave(c.x, c.y - 0.8); return [c, p]; };
  L.push({ id: 'bron-miasto', map: 'miasto', zg: ['Z117'], title: 'Skrzynka z bronią i policja w mieście',
    check: 'Przed Tobą skrzynka: podejdź, rozbij ją ciosem (F) i podnieś broń. Masz poziom 2 — radiowozy dojeżdżają ulicami i przez mosty, załoga wysiada i aresztuje.',
    setup: (W) => { const [c, [x, y]] = crateSpot(W); stand(W, x, y, face(x, y, c.x, c.y)); arm(W, {}); wanted(W, 2); },
    ok: (W) => { const f = me(W).foot, [c] = crateSpot(W), d = Math.hypot(c.x - f.x, c.y - f.y), off = Math.abs(((face(f.x, f.y, c.x, c.y) - f.heading) % 360 + 540) % 360 - 180);
      return footOK(W) && me(W).wanted === 2 && c.st === 'crate' && d > 0.5 && d < 1 && off < 20; } });
  // ---- the districts, the parks, the shop fronts, the streets (Z117, Z127, Z128 — Z133 and Z136: fixed in v121 and v122, Z139: v120)
  function gardenSpot() {   // Z136: an Ogrody house with its garage beside it, the nearest to the district's middle — the pavement in front of them
    const near = (A, B, m) => A.x1 > B.x0 - m && A.x0 < B.x1 + m && A.y1 > B.y0 - m && A.y0 < B.y1 + m;
    const H = FIXED.filter((F) => F.house && !F.garage && !F.wing).map((F) => [F, FIXED.find((G) => G.garage && near(F, G, 0.5))]).filter((q) => q[1])
      .sort((a, b) => Math.hypot(a[0].x0 - 40, a[0].y0 - 215) - Math.hypot(b[0].x0 - 40, b[0].y0 - 215))[0];
    const [F, G] = H, l = LOTS.find((q) => F.x0 >= q.x0 && F.x1 <= q.x1 && F.y0 >= q.y0 && F.y1 <= q.y1), mx = (Math.min(F.x0, G.x0) + Math.max(F.x1, G.x1)) / 2;
    const my = (Math.min(F.y0, G.y0) + Math.max(F.y1, G.y1)) / 2, e = [[F.y0 - l.y0, 'S'], [l.y1 - F.y1, 'N'], [F.x0 - l.x0, 'W'], [l.x1 - F.x1, 'E']].sort((a, b) => a[0] - b[0])[0][1];
    const p = e === 'S' ? [mx, l.y0 + 0.3] : e === 'N' ? [mx, l.y1 - 0.3] : e === 'W' ? [l.x0 + 0.3, my] : [l.x1 - 0.3, my]; return [F, G, p, face(...p, mx, my)]; }
  L.push({ id: 'ogrody', map: 'miasto', zg: ['Z136', 'Z133', 'Z128'], night: false, title: 'Ogrody: domy, garaże, ogródki',
    check: 'Przed Tobą dom z garażem, podjazdem, ścieżką i płotem z furtką, dalej żywopłoty i drzewa w ogrodach; domy mają różne bryły i rozmiary (Z136). '
      + 'Przejdź się ulicą — Z133 (poprawione w v121): dachy z dachówką czytają się jako spadziste, żadna korona drzewa nie wystaje przez dom.',
    setup: (W) => { const [, , [x, y], h] = gardenSpot(); stand(W, x, y, h); },
    ok: (W) => { const [F, G] = gardenSpot(); return footOK(W) && seenRect(W, F) && seenRect(W, G); } });
  L.push({ id: 'noc-swiatla', map: 'miasto', zg: ['Z133'], night: true, title: 'Noc: światła auta przy ścianie domu',
    check: 'Noc, a Twoje auto stoi przodem tuż przy ścianie domu: stożek świateł kończy się na ścianie i nie świeci przez dom (Z133, poprawione w v121). '
      + 'Cofnij i skręć — światła zatrzymują się na każdym budynku, a na otwartej ulicy sięgają ok. 4 bl.',
    setup: (W) => { const P = me(W), V = P.car, F = FIXED.filter((Q) => Q.house && Q.y0 - 1.4 > 0).map((Q) => [Q, Math.hypot((Q.x0 + Q.x1) / 2 - 43, Q.y0 - 200)])
      .sort((a, b) => a[1] - b[1]).map((a) => a[0]).find((Q) => { const x = (Q.x0 + Q.x1) / 2; return [0.3, 0.75, 1.2].every((d) => !blocked(x - 0.3, Q.y0 - d, 0.02)
      && !blocked(x + 0.3, Q.y0 - d, 0.02)); });
      const x = (F.x0 + F.x1) / 2, y = F.y0 - 0.3 - V.t.L / 2; clear(W, x, y, 3); P.foot = null; P.entering = null; cam0(P);
      Object.assign(V.st, { x, y, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); },
    ok: (W) => carOK(W) && FIXED.some((F) => F.house && Math.abs(F.y0 - (me(W).car.st.y + me(W).car.t.L / 2)) < 0.35) });
  L.push({ id: 'bloki', map: 'miasto', zg: ['Z128', 'Z136', 'Z117'], night: false, title: 'Blokowisko: bloki i park',
    check: 'Jedziesz na południe ulicą między blokiem z oknami i balkonami a parkiem z drzewami i alejkami. '
      + 'Objedź Blokowisko — Z136: czy jest różnorodne (bloki w sześciu barwach, na długich działkach dwa bloki z trawnikiem), czy monotonne?',
    setup: (W) => { drive(W, C().os1, Y().os2 + 7, 'S'); },   // (the street between the park's lot and the blocks west of it)
    ok: (W) => carOK(W) && LOTS.some((l) => l.park && l.kind === 'osiedle' && seenRect(W, l))
      && FIXED.some((F) => F.kind === 'building' && F.district === 'osiedle' && seenRect(W, F)) });
  function shopSpot(brick) {   // a shop front in Śródmieście (brick: on a brick tenement, else not), the nearest to the market; 1 b aside of its
    // board (view_style.js styleFront: over the door, in the middle of the front's first 4 b, 0.62 b out), on the pavement; [F, you, the board]
    const out = []; for (const F of FIXED.filter((Q) => Q.front && Q.district === 'srodmiescie' && (Q.facade === 'brick') === brick)) {
      const s = F.front.side, hz = s === 'S' || s === 'N', o = s === 'S' || s === 'W' ? -1 : 1, e = s === 'S' ? F.y0 : s === 'N' ? F.y1 : s === 'W' ? F.x0 : F.x1;
      const a0 = (hz ? F.x0 : F.y0) + 0.25, m = (a0 + Math.min((hz ? F.x1 : F.y1) - 0.25, a0 + 4)) / 2, pt = (t, d) => (hz ? [t, e + o * d] : [e + o * d, t]);
      const p = [pt(m + 1, 1.1), pt(m - 1, 1.1)].find(([x, y]) => !blocked(x, y)); if (p) out.push([F, p, pt(m, 0.62)]); }
    return out.sort((a, b) => Math.hypot(a[1][0] - 207, a[1][1] - 190) - Math.hypot(b[1][0] - 207, b[1][1] - 190))[0]; }
  const shopStand = (W, brick) => { const [, [x, y], [bx, by]] = shopSpot(brick); stand(W, x, y, face(x, y, bx, by)); };
  const shopOK = (W, brick) => { const [F, , [bx, by]] = shopSpot(brick); return footOK(W) && seen(W, bx, by) && seenRect(W, F); };
  L.push({ id: 'srodmiescie', map: 'miasto', zg: ['Z128', 'Z136', 'Z117'], night: false, title: 'Śródmieście: sklep z markizą',
    check: 'Obok Ciebie sklep: markiza w paski nad witryną, a nad drzwiami szyld — tablica z nazwą. Przejdź się wzdłuż ulicy: kamienice mają siatkę okien, '
      + 'szklane pasy albo cegłę, a sklepy różne szyldy i markizy.', setup: (W) => shopStand(W, false), ok: (W) => shopOK(W, false) });
  L.push({ id: 'cegla', map: 'miasto', zg: ['Z139'], night: false, title: 'Kamienica z cegły i czytelny szyld',
    check: 'Przed Tobą kamienica z cegły ze sklepem: cegła w wiązaniu, gzymsy na każdym piętrze, okna w obramowaniach, a szyld to tablica z nazwą '
      + 'w jednej linii, prosto i dużą czcionką. Porównaj faktury: wielka płyta bloków Blokowiska, blacha hal w Zakładach, papa i żwir na dachach.',
    setup: (W) => shopStand(W, true), ok: (W) => shopOK(W, true) });
  L.push({ id: 'rynek', map: 'miasto', zg: ['Z127', 'Z128'], night: false, title: 'Rynek i jednokierunkowe',
    check: 'Jedziesz jednokierunkową wzdłuż rynku na wschód: przed Tobą strzałka na jezdni, ruch tylko w Twoją stronę, a tuż obok plac rynku. '
      + 'Po drugiej stronie rynku jednokierunkowa w przeciwną stronę.',
    setup: (W) => { drive(W, 202.8, Y().og1, 'E'); },   // (view_city.js: an arrow every 6 b off the junctions — the one at x 204.5)
    ok: (W) => carOK(W) && LOTS.some((l) => l.market && seenRect(W, l)) });
  L.push({ id: 'zaklady', map: 'miasto', zg: ['Z128', 'Z139', 'Z117'], night: false, title: 'Zakłady: hale',
    check: 'Dzielnica Zakładów: duże hale z blachy falistej, część z cegły, z dachami z blachy i papy, a między nimi długie proste ulice. Czy hale wyglądają jak hale?',
    setup: (W) => { const [x, y] = pave(C().os1 + 1.8, Y().zak2 + 1.8); stand(W, x, y, 0); }, ok: (W) => footOK(W) });
  L.push({ id: 'stocznia', map: 'miasto', zg: ['Z117'], night: false, title: 'Wyspa Stoczniowa: suchy dok',
    check: 'Wyspa Stoczniowa: obok Ciebie suchy dok otwarty na rzekę od południa, dalej hale stoczni. Objedź wyspę pętlą — na północy kwartał mieszkalny, pośrodku plac Stacji Stocznia.',
    setup: (W) => { const [x, y] = pave(130.3, 70.7); stand(W, x, y, 270); }, ok: (W) => footOK(W) });
  L.push({ id: 'stary-port', map: 'miasto', zg: ['Z117'], night: false, title: 'Stary Port: basen portowy',
    check: 'Stary Port: stoisz na nabrzeżu basenu portowego, wokół magazyny. Basen (10 × 26 bl) liczy się jak ramię rzeki: woda płynie powoli '
      + 'na południe i ma fale z nurtem (drobne falki są tylko w suchych dokach Stoczni).',
    setup: (W) => { const [x, y] = pave(204.3, 52); stand(W, x, y, 270); }, ok: (W) => footOK(W) && inWater(me(W).foot.x - 1, me(W).foot.y) });
  L.push({ id: 'motorowka-wokol-wyspy', map: 'miasto', water: true, zg: ['Z117'], night: false, title: 'Motorówką wokół wyspy do Starego Portu',
    check: 'Siedzisz w motorówce przy pomoście Stoczni, dziobem na południe: opłyń wyspę pod mostem zachodnim i przez podniesiony most zwodzony '
      + '(opuszczony zatrzymuje łódź), a potem kanałem pod dwoma mostami wpłyń do basenów Starego Portu. Boje przy wejściach do basenów i doków po uderzeniu wychylają się i wracają na miejsce.',
    setup: (W) => { const P = me(W), B = W.veh.find((U) => U.t.boat && U.home === 'Stocznia');   // (Z117 port: maps.js CITYMAP)
      Object.assign(B.st, { v: 0, w: 0 }); P.foot = null; P.car = B; P.entering = null; P.dead = 0; P.busted = 0; W.drive = W.veh.indexOf(B); cam0(P); },
    ok: (W) => { const P = me(W), V = P.car; return !P.foot && !!V && V.t.boat && V.home === 'Stocznia' && inWater(V.st.x, V.st.y) && V.st.y < CITY.ferry.at - 4; } });
  L.push({ id: 'obwodnica', map: 'miasto', zg: ['Z127', 'Z117'], night: false, title: 'Obwodnica i most południowy',
    check: 'Obwodnica: dwa pasy w każdą stronę i bariera pośrodku; auta jeżdżą oboma pasami. Jedź na wschód — most południowy nad rzeką.',
    setup: (W) => { drive(W, 40, Y().ringS, 'E'); }, ok: (W) => carOK(W) });
  // ---- older reports on the estate
  L.push({ id: 'kradziez', map: '', zg: ['Z41', 'Z92', 'Z15'], night: false, title: 'Kradzież auta z kierowcą',
    check: 'Obok Ciebie auto z kierowcą: E — wyciągasz go; zwykle odchodzi, czasem leży, wstaje i biegnie odebrać auto, gdy staniesz (Z92). '
      + 'Gdy auto odjedzie, a Ty biegniesz za nim, ruch albo E przerywa pościg (Z41).',
    setup: (W) => { let V = null; const ok = (U) => U.ai && ['A', 'B', 'C', 'D'].includes(U.id) && !U.svc && U.st.x > 5 && U.st.x < WW - 5 && U.st.y > 4 && U.st.y < WH - 4
        && !inWater(U.st.x, U.st.y + 2) && !inWater(U.st.x, U.st.y - 2);   // (inside the estate, off the river: room beside it)
      const tc = TRIPS.commute; TRIPS.commute = { share: 0.5 };   // (as the page's default switch sets it: the same start at load and after R)
      for (let k = 0; k < 900 && !(V = W.veh.find(ok)); k++) { tick(W, NOCTL); W.sfx.length = 0; }
      TRIPS.commute = tc; V.st.v = 0;
      const a = V.st.heading * D2R, s = V.t.W / 2 + 0.25; stand(W, V.st.x + Math.cos(a) * s, V.st.y - Math.sin(a) * s, V.st.heading - 90, { clear: 0 }); },
    ok: (W) => !!me(W).foot && W.veh.some((V) => V.ai && Math.hypot(V.st.x - me(W).foot.x, V.st.y - me(W).foot.y) < 0.8) });
  L.push({ id: 'dzwig', map: '', zg: ['Z62', 'Z77', 'Z79'], night: false, title: 'Elektromagnes na złomowisku',
    check: 'Stoisz przy budce operatora: E — wchodzisz (widać Cię w okienku), strzałki przesuwają magnes, kamera jedzie za nim, strzał opuszcza go i chwyta auto, drugi odstawia. E — wyjście.',
    setup: (W) => { const cab = FIXED.find((B) => B.cab); stand(W, cab.x1 + 0.2, (cab.y0 + cab.y1) / 2, 270, { clear: 1 }); },
    ok: (W) => footOK(W) && FIXED.some((B) => B.cab && Math.hypot(me(W).foot.x - B.x1, me(W).foot.y - (B.y0 + B.y1) / 2) < 0.5) });
  L.push({ id: 'woda-osiedle', map: '', zg: ['Z97', 'Z64', 'Z44'], night: false, title: 'Z nabrzeża do rzeki na Osiedlu',
    check: 'Ulica przed Tobą kończy się na nabrzeżu: rozpędź się prosto — auto wyskakuje z nabrzeża, leci, wpada do wody i tonie. Ty wypływasz i zostawiasz ślad na wodzie (Z44).',
    setup: (W) => { drive(W, PX + ROAD / 2, 2.5, 'N'); }, ok: (W) => carOK(W) && inWater(me(W).car.st.x, RIVER.y0 + 0.5) });
  L.push({ id: 'most-motorowka', map: '', zg: ['Z142', 'Z140'], night: false, title: 'Motorówką pod mostem, policjant na moście',
    check: 'Siedzisz w motorówce pod mostem, poszukiwany (poziom 2), a policjant stoi na moście tuż nad Tobą: przez asfalt Cię nie aresztuje. '
      + 'Podpłyń do nabrzeża i wysiądź przy nim — dopiero na lądzie może Cię złapać.',
    setup: (W) => { const P = me(W), B = W.veh.find((U) => U.t.boat), x = bridgeX(RIVER.bridges[1]), y = (RIVER.y0 + RIVER.y1) / 2;
      Object.assign(B.st, { x, y, heading: 90, phi: 90, v: 0, w: 0 }); P.foot = null; P.car = B; P.entering = null; W.drive = W.veh.indexOf(B); cam0(P);
      P.wanted = 2; P.wantedT = W.cycle - 1e4; W.peds.push({ x: x + 0.2, y: y + 0.05, h: 0, spd: POLICE.run, col: 'cop', mode: 'cop', cop: true, lot: LOTS[0], dir: 1, ci: 0,
        tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0, target: P.id }); },
    ok: (W) => { const P = me(W); return !!P.car && P.car.t.boat && underLow(P.car.st.x, P.car.st.y) && W.peds.some((p) => p.cop && Math.hypot(p.x - P.car.st.x, p.y - P.car.st.y) < 1); } });
  L.push({ id: 'kolejka-wybuch', map: '', zg: ['Z124'], night: false, title: 'Wybuch rozpędza kolejkę na przystanku, potem ludzie wracają',
    check: 'Na przystanku czekają trzy osoby, a auto obok za 3 s wybuchnie: wszyscy w promieniu 6 bl uciekają, także kolejka, która dotąd stała. '
      + 'Po niecałych 3 s strachu wracają na przystanek (bez ?ai2=1 na Osiedlu kolejka stoi jak dawniej).',
    setup: (W) => { W.ai2 = true; const s = W.stops[0], q = [];   // AI-F3b (D101): the arbiter on for this scene
      for (let k = 0; k < 3; k++) { const p = passer(W, s.px - 0.4 * k, s.py, 0); if (!p) break; request(W, p, 'busWait'); Object.assign(p, { stop: s.id, waitT: 0 }); q.push(p); }
      stand(W, s.px - 4.5, s.py - 1.2, 90); const V = carAt(W, 'A', s.px + 2.6, s.py - 1.2, 90); V.chainT = 90; },
    ok: (W) => !!W.ai2 && W.peds.filter((p) => p.mode === 'busWait' && p.stop === W.stops[0].id).length >= 3 && W.veh.some((V) => V.chainT > 0) && footOK(W) });
  // ---- v172: the cars' own bodies (Z166), the scooter's wreck (Z167) — in the yard behind the blocks of lot (0, 1): open, no crowns over it
  const ROWS = [[16.6, 180, [['A', 'coupe'], ['B', 'saloon'], ['B', 'kombi'], ['D', 'fastback'], ['B', 'taxi']]],
    [13.4, 0, [['C', 'maluch'], ['C', 'van'], ['C', 'pickup'], ['POLICE', 'police'], ['D', 'fastback']]]];
  L.push({ id: 'auta-modele', map: '', zg: ['Z166'], night: false, title: 'Modele aut na parkingu za blokiem',
    check: 'U góry stoją coupé (jak Twoje), sedan, kombi, fastback i taksówka, u dołu maluch, furgonetka, pikap, radiowóz i spalony wrak fastbacku — każde ma '
      + 'własną sylwetkę, szyby, światła i lusterka. Na ulicach te same nadwozia jeżdżą w różnych kolorach, a w mieście taksówkarz ma na dachu kogut TAXI.',
    setup: (W) => { stand(W, 7.8, 15, 0, { clear: 3 }); for (const [y, h, row] of ROWS) row.forEach(([id, look], k) => { const V = carAt(W, id, 6.4 + k * 0.7, y, h);
      V.look = look; if (y < 15 && k === 4) Object.assign(V, { state: 'wreck', dmg: 1 }); }); },   // (the last of the lower row: a burnt-out wreck)
    ok: (W) => footOK(W) && W.veh.filter((V) => V.look && seen(W, V.st.x, V.st.y)).length === 10 });
  L.push({ id: 'hulajnoga-wrak', map: '', zg: ['Z167'], night: false, title: 'Hulajnogi do zniszczenia',
    check: 'Przed Tobą trzy hulajnogi (jedna stoi), obok auto, a w ręku miotacz ognia i wyrzutnia: przejedź jedną, podpal drugą, trzecią rozwal rakietą. '
      + 'Zostają pogięte albo spalone (spalona płonie jeszcze chwilę) i żadnej nie da się już dosiąść klawiszem E.',
    setup: (W) => { stand(W, 6.4, 15.6, 90, { clear: 3 }); arm(W, { flame: 10, rocket: 3 }); carAt(W, 'B', 6.6, 13.4, 90);
      for (const [x, y, h, up] of [[8.1, 16.2, 20, true], [8.3, 15.2, 75, false], [9.1, 14.2, 130, false]]) { const q = addProp(W, 'scooter', x, y, h); q.down = true; q.parked = up; } },
    ok: (W) => footOK(W) && SCOOT.wreck && W.props.filter((q) => q.kind === 'scooter' && !q.wreck && seen(W, q.x, q.y)).length === 3
      && W.veh.some((V) => V.id === 'B' && !V.ai && Math.hypot(V.st.x - 6.6, V.st.y - 13.4) < 0.1) });
  // ---- Z157 (v177): the bases' doors (gates.js)
  const doorOK = (W, B) => footOK(W) && GATES.on && !!B.door && seen(W, B.gx, B.gy);
  L.push({ id: 'brama-karetka', map: '', zg: ['Z157'], night: false, title: 'Karetka wyjeżdża z bramy szpitala',
    check: 'Ktoś właśnie wezwał karetkę: brama w ścianie szpitala zwija się w górę, karetka wyjeżdża ze środka, czeka przy krawężniku na lukę, skręca na pas '
      + 'i brama zjeżdża za nią. Na jezdni nic już nie wyskakuje znikąd — teleportu nie ma nawet na sygnale.',
    setup: (W) => { const B = W.bases.med; stand(W, B.gx - 1.6, B.gy - 0.3, 90, { clear: 2.5 }); const [x, y] = pave(6, 20.9); addCall(W, 'med', x, y); },
    ok: (W) => doorOK(W, W.bases.med) && W.calls.some((c) => c.kind === 'med' && !c.done) });
  L.push({ id: 'brama-radiowoz', map: '', zg: ['Z157'], night: false, title: 'Radiowóz wyjeżdża z komisariatu',
    check: 'Jesteś poszukiwany (poziom 3) i stoisz przy komisariacie: brama w jego ścianie podjeżdża w górę i wyjeżdża z niej radiowóz, który rusza za Tobą. '
      + 'Kolejne wozy, póki brama zajęta, dojeżdżają jak dawniej — zza kadru.',
    setup: (W) => { const B = W.bases.police; stand(W, B.gx - 1.6, B.gy + 0.3, 90, { clear: 2.5 }); wanted(W, 3); },
    ok: (W) => doorOK(W, W.bases.police) && me(W).wanted >= 3 });
  // ---- Z117 slice 10 (v183): the works' yards behind a fence, their gates, the depot's doors (world_city.js cityWorks, gates.js cityBases)
  const cementYard = () => (typeof CITYWORKS !== 'undefined' && CITYWORKS ? CITYWORKS.yards.find((q) => q.kind === 'cement') : null);
  L.push({ id: 'zaklady-brama', map: 'miasto', zg: ['Z117'], night: false, title: 'Brama na plac cementowni w Zakładach',
    check: 'Stoisz przy otwartej bramie w betonowym płocie, który ciągnie się wzdłuż prostej ulicy Zakładów: płot zatrzyma auto i pieszego, a przez bramę wejdziesz '
      + 'na plac cementowni z trzema silosami. Za skrzyżowaniem na wschód baza MPO — podejdź, a z garażu przez zwijaną bramę wyjedzie śmieciarka, zamiatarka albo laweta.',
    setup: (W) => { const Y = cementYard(), gx = Y ? (Y.gate[0] + Y.gate[1]) / 2 : 78; stand(W, gx - 1.2, Y ? Y.in.y0 - 0.2 : 26.3, 0, { clear: 3 }); },
    ok: (W) => { const Y = cementYard(), gx = Y && (Y.gate[0] + Y.gate[1]) / 2; return footOK(W) && !!Y && seen(W, gx, Y.in.y0) && !blocked(gx, Y.in.y0 + 0.05, 0)
      && FIXED.some((F) => F.kind === 'fence' && F.works && seenRect(W, F)); } });
  // ---- Z117 slice 11 (v186): the Osiedle's courtyard pitch and its passage, the island's squares (squares.js)
  const SQX = () => (typeof CITYSQ !== 'undefined' && CITYSQ ? CITYSQ : {});
  L.push({ id: 'osiedle-boisko', map: 'miasto', zg: ['Z117'], night: false, title: 'Boisko na podwórku Blokowiska',
    check: 'Stoisz na boisku na wspólnym podwórku między dwoma blokami: siatka z dziurą od południa, dwie bramki, sześciu chłopaków gra w piłkę — wbiegnij w nią, '
      + 'to ją kopniesz. Za ulicą na zachód przejście między blokami: słupki zatrzymają auto, a ludzie chodzą tamtędy na skróty.',
    setup: (W) => { const P = PITCH; stand(W, P.x0 + 2.2, P.cy - 1.9, 90, { clear: 1 }); },
    ok: (W) => footOK(W) && !!SQX().pitch && seenRect(W, PITCH) && !!W.ball && seen(W, W.ball.x, W.ball.y)
      && W.peds.filter((p) => p.mode === 'footy' && seen(W, p.x, p.y)).length >= 2 });
  L.push({ id: 'wyspa-plac', map: 'miasto', zg: ['Z117'], night: false, title: 'Plac pod stacją Stocznia',
    check: 'Stoisz na placu pod stacją na wyspie: bruk, żadnego budynku, za ulicą peron Stoczni nad torem, a ludzie zbierają się tu w grupki i stoją. Plac '
      + 'oczekiwania na prom leży za pętlą przy rampie — to plac dla pieszych: auta miasta promem nie pływają, więc kolejki aut tam nie ma.',
    setup: (W) => { const l = SQX().station, x = (l.x0 + l.x1) / 2 - 1.5, y = l.y0 + 1.6, cx = x + 1.2, cy = y + 1.2; stand(W, x, y, 180, { clear: 2 });
      for (const [dx, dy] of [[0.6, 0], [-0.3, 0.5], [-0.3, -0.5]]) { const p = newPed(W, cx + dx, cy + dy, 'gather');
        Object.assign(p, { lot: l, gat: { x: p.x, y: p.y, cx, cy, go: 0 }, timer: 900 }); } },
    ok: (W) => { const l = SQX().station; return footOK(W) && !!l && seenRect(W, l) && !FIXED.some((F) => F.x1 > l.x0 && F.x0 < l.x1 && F.y1 > l.y0 && F.y0 < l.y1)
      && W.peds.filter((p) => p.mode === 'gather' && seen(W, p.x, p.y)).length >= 3; } });
  // ---- Z117 slice 12 (v187): Śródmieście's squares in front of the towers on the avenue (squares.js CITYFORE)
  const FOREX = () => (typeof CITYFORE !== 'undefined' && CITYFORE ? CITYFORE : []), foreE = () => FOREX().find((q) => q.side === 'E');
  L.push({ id: 'srodmiescie-plac', map: 'miasto', zg: ['Z117'], night: false, title: 'Plac przed wieżą przy alei',
    check: 'Stoisz na placu przed wieżą w Śródmieściu: bruk od chodnika do samej ściany, wieża cofnięta od alei, naprzeciw, za aleją 2 + 2, drugi taki plac, '
      + 'a ludzie zbierają się w grupki i stoją — pewnie obgadują sąsiadów z szóstego piętra. Za dwiema przecznicami na północ rynek: '
      + 'od południa jedzie się tylko na wschód, od północy tylko na zachód.',
    setup: (W) => { const Q = foreE(), x = (Q.x0 + Q.x1) / 2, y = Q.y0 + 3, cx = x, cy = y + 1.2; stand(W, x, y, 90, { clear: 2 });
      for (const [dx, dy] of [[0.6, 0], [-0.3, 0.5], [-0.3, -0.5]]) { const p = newPed(W, cx + dx, cy + dy, 'gather');
        Object.assign(p, { lot: Q.lot, gat: { x: p.x, y: p.y, cx, cy, go: 0 }, timer: 900 }); } },
    ok: (W) => { const Q = foreE(); return footOK(W) && !!Q && seenRect(W, Q) && !FIXED.some((F) => F.x1 > Q.x0 && F.x0 < Q.x1 && F.y1 > Q.y0 && F.y0 < Q.y1)
      && W.peds.filter((p) => p.mode === 'gather' && seen(W, p.x, p.y)).length >= 3; } });
  // ---- Z216–Z219 (Michał 5.12): the clock, sunset and dawn, the rain, the speedometer — day: the hour the clock starts at, rain: rain now (0–1)
  L.push({ id: 'predkosciomierz', map: '', zg: ['Z219', 'Z216'], day: { h: 12 }, title: 'Prędkościomierz pod zegarem',
    check: 'Jedziesz górną ulicą osiedla: pod zegarem w prawym górnym rogu jest okrągły prędkościomierz — przy wsiadaniu wskazówka przebiega do końca i wraca, '
      + 'a potem pokazuje km/h (sportowe A dobija do około 186 z 200). Wysiądź (E) — prędkościomierz znika, wsiądź — wraca.',
    setup: (W) => { const V = lane3(W); V.st.v = 0.4; }, ok: (W) => carOK(W) && me(W).car.st.v > 0.3 });
  L.push({ id: 'zegar-zmierzch', map: 'miasto', zg: ['Z216', 'Z217'], day: { h: 18 }, title: 'Zachód słońca i zmierzch',
    check: 'Zegar w prawym górnym rogu pokazuje 18:00, a wskazówki biegną szybko: światło robi się złote, potem pomarańczowo-różowe, cienie wieżowców się '
      + 'wydłużają, o 18:54 zapalają się latarnie, a koło 21:00 jest już noc. Godzina gry trwa niecałe dwie minuty, więc całe przejście zobaczysz w kilka minut.',
    setup: (W) => { drive(W, C().cb1, Y().os4 - 8, 'N'); }, ok: (W) => carOK(W) && tower(W) });
  L.push({ id: 'zegar-swit', map: '', zg: ['Z217', 'Z216'], day: { h: 4.7 }, title: 'Świt na osiedlu',
    check: 'Jest 4:42 i noc: zaraz niebo robi się chłodno niebieskie, potem niebiesko-różowe i różowe, o 6:00 gasną latarnie, a koło 7:50 jest już zwykły dzień. '
      + 'Sprawdź, czy przejścia są płynne, bez skoków.', setup: (W) => { lane3(W); }, ok: (W) => carOK(W) });
  L.push({ id: 'deszcz', map: 'miasto', zg: ['Z218'], day: { h: 14, rain: 0.85 }, title: 'Deszcz w mieście',
    check: 'Pada (tu na stałe, w grze co jakiś czas z ziarna świata — u gościa sieciowego ta sama pogoda): smugi kropli, ciemniejsze i chłodniejsze światło, mokra '
      + 'jezdnia z kałużami, w które kapie deszcz. Przejedź przez kałużę — spod kół tryska woda; prowadzenie auta się nie zmienia.',
    setup: (W) => { drive(W, C().mainW, 40, 'N', { v: 0.25 }); }, ok: (W) => carOK(W) });
  const arm0 = () => (MAPCAP.waterShapes ? CITY.shapes.filter((S) => S.rect).map((S) => S.rect) : CITY.water)   // (Z3: the shapes' rectangles on zatoka)
    .find((q) => q[3] - q[2] > 40 && q[1] - q[0] < 20);   // Z187, Z210: the river's arm south of the island
  L.push({ id: 'woda-perlin', map: 'miasto', water: true, zg: ['Z187'], night: false, title: 'Woda z warstw szumu', check: 'Płyniesz w rzece: woda z warstw szumu — ciemne żyły '
    + 'dryfują z nurtem, jasne grzbiety suną po sobie i błyszczą tam, gdzie się krzyżują. Nocą refleksy są bursztynowe (przy latarniach nad wodą najjaśniejsze), w deszczu woda ciemnieje.',
    setup: (W) => { const q = arm0(); stand(W, (q[0] + q[1]) / 2, q[2] + 40, 0, { swim: true }); }, ok: (W) => !!me(W).foot.swim && inWater(me(W).foot.x, me(W).foot.y) });
  L.push({ id: 'drabinka', map: 'miasto', water: true, zg: ['Z210', 'Z134'], night: false, title: 'Drabinka w nabrzeżu', check: 'Płyniesz przy zachodnim nabrzeżu: wyjdziesz '
    + 'tylko po drabince (stalowe poręcze nad krawędzią, szczeble w ścianie) — najbliższa 3 bl na północ. Pod ścianą obok niej nabrzeże Cię nie wypuści; przy niej wychodzisz sam.',
    setup: (W) => { const q = arm0(), l = cityLadders().filter((d) => !d.hz && d.x === q[0] && d.y > q[2] + 20)[0]; stand(W, l.x + 0.7, l.y - 3, 0, { swim: true }); },
    ok: (W) => !!me(W).foot.swim && inWater(me(W).foot.x, me(W).foot.y) && !ladderAt(me(W).foot.x, me(W).foot.y) });
  L.push({ id: 'policja-lodz', map: 'miasto', water: true, zg: ['Z215'], night: false, title: 'Policyjna łódź', check: 'Płyniesz z dwiema gwiazdkami, a obok przy nabrzeżu '
    + 'stoi łódź policyjna: rusza z migającym kogutem (na mapce kropka jak radiowóz), podpływa i policjanci wyciągają Cię z wody. Uciekaj do drabinki albo wsiądź do motorówki.',
    setup: (W) => { const B = W.veh.find((V) => V.t.copboat); stand(W, B.st.x - 2.5, B.st.y + 0.5, 270, { swim: true }); wanted(W, 2); },
    ok: (W) => !!me(W).foot.swim && me(W).wanted >= 2 && W.veh.some((V) => V.t.copboat && Math.hypot(V.st.x - me(W).foot.x, V.st.y - me(W).foot.y) < 3) });
  L.push({ id: 'trzecia-szyna', map: 'miasto', zg: ['Z211'], night: false, title: 'Tory i trzecia szyna', check: 'Krok z peronu i jesteś na torach; '
    + 'przy dalszej krawędzi trzecia szyna — dotknij jej: szkielet w błyskach, zwęglone ciało. Policjant wbiegnie za Tobą: stań przy szynie, a skoczy na nią.',
    setup: (W) => { const S = RAIL.st[0], k = RAILC.edge + 0.4, L0 = S.stairs[0]; stand(W, S.x + S.e[0] / 2 + S.n[0] * k, S.y + S.e[1] / 2 + S.n[1] * k,
      face(0, 0, -S.n[0], -S.n[1]), { clear: 3 }).roof = ROOFNET; wanted(W, 2); copAt(W, L0.base.x, L0.base.y); }, ok: (W) => !!onRoofAt(me(W).foot.x, me(W).foot.y, 0) });
  // ---- Z300 (Michał 19.12, D242, D243): the junction by the windows of its ways; drivers who misjudge — here ten times as often (a scene's own)
  const jxCross = () => { const P = CITY.places.traffic || CITY.places.start, near = (N) => Math.hypot(N.x - P.x, N.y - P.y);
    return [...CITYNET.nodes.values()].filter((N) => !N.dead && !N.bend && !N.nolight && N.ex.N && N.ex.S && N.ex.E && N.ex.W).sort((a, b) => near(a) - near(b))[0]; };
  const jxCorner = (J) => { let best = null; for (let dx = -6; dx <= 6; dx += 0.25) for (let dy = -6; dy <= 6; dy += 0.25) { const x = J.x + dx, y = J.y + dy;
    if (onPavement(x, y) && !blocked(x, y, 0.3) && (!best || Math.hypot(dx, dy) < best[2])) best = [x, y, Math.hypot(dx, dy)]; }
    return best || [J.x + 3, J.y + 3]; };   // (the pavement nearest its middle)
  L.push({ id: 'skrzyzowanie-ruszam', map: 'zatoka', zg: ['Z300', 'Z274'], night: false, title: 'Skrzyżowanie: ruszam, bo on zdąży przejechać — i czasem stłuczka',
    check: 'Na skrzyżowaniu ze światłami auto przy linii rusza, gdy po prędkości poprzecznego widać, że ono minie miejsce przecięcia, zanim tam dojedzie '
      + '— nie czeka, aż zjedzie z całego skrzyżowania. Kierowcy mylą się tu 10 razy częściej niż w grze (źle odczytają skręt drugiego albo go nie zauważą), '
      + 'więc co jakiś czas jest stłuczka ze światłami awaryjnymi, gapiami i lawetą.',
    setup: (W) => { W.jxMis = { mis: 0.4, blink: 0.07 };   // (this world's own odds — the global MISJUDGE untouched, no leak into later scenes)
      const J = jxCross(), [x, y] = jxCorner(J); stand(W, x, y, face(x, y, J.x, J.y), { clear: 1 }); },
    ok: (W) => { const J = jxCross(); return footOK(W) && !!J && seen(W, J.x, J.y); } });
  // ---- Z301 / Z302 (D266, D267): the dynamics layers — a lawn's edge under one side, a parked car to hit side on, the speed bumps
  const lawnEdge = () => { for (const l of LOTS) { if (!l.lawn || l.y1 - l.y0 < 14) continue; const x = l.x1 - PAVE + 0.02, hw = 0.42 * 0.42;   // (wheels.js KOLA)
    for (let y = l.y0 + 1; y < l.y1 - 12; y += 1) if (!lawnAt(x + hw, y) && lawnAt(x - hw, y) && lawnAt(x - hw, y + 10) && !hedgesNear(x - 1, y - 1, x + 1, y + 12).length
      && !fencesNear(x - 1, y - 1, x + 1, y + 12).length && FIXED.every((F) => x < F.x0 - 1 || x > F.x1 + 1 || y < F.y0 - 1 || y > F.y1 + 10)) return [x, y]; } return null; };
  L.push({ id: 'fizyka-trawa', map: 'zatoka', zg: ['Z301'], night: false, title: 'Lewe koła na trawie: auto ściąga na trawnik',
    check: 'Stoisz autem na skraju trawnika (lewe koła na trawie): ruszaj prosto bez skręcania, a auto samo ściągnie w lewo na trawę i tam zwolni. '
      + 'Hamuj ostro i skręcaj: nadwozie nurkuje i przechyla się, opony wyglądają spod niego.',
    setup: (W) => { const [x, y] = lawnEdge() || [CITY.places.start.x, CITY.places.start.y], P = me(W), V = P.car; clear(W, x, y, 3); P.foot = null; P.entering = null;
      Object.assign(V.st, { x, y, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; cam0(P); }, ok: (W) => carOK(W) && !!lawnEdge() });
  const bump0 = () => (BUMPS.length ? BUMPS : bumpsOf(CITY)).find((b) => !b.hz);   // (a board without bumps: where one would lie — fizyka-bok needs only the small street)
  L.push({ id: 'fizyka-bok', map: 'zatoka', zg: ['Z301'], night: false, title: 'Uderz stojące auto w bok: obraca się i buja',
    check: 'Przed Tobą w poprzek ulicy stoi auto: wjedź mu w tył albo w przód (ok. 40 km/h), a obróci się wokół własnej osi, odskoczy i zabuja na zawieszeniu '
      + '(Twoje też się skręci; w sam środek — tylko odjedzie bokiem). Ściana wzięta narożnikiem też obraca auto.',
    setup: (W) => { const b = bump0(), V = drive(W, b.c, b.t - 11, 'N', { clear: 9 }); carAt(W, 'B', V.st.x - 0.3, V.st.y + 6, 90); }, ok: (W) => carOK(W) });
  L.push({ id: 'progi', map: 'zatoka', zg: ['Z302', 'Z301'], night: false, title: 'Progi zwalniające na osiedlu',
    check: 'Jedziesz uliczką Blokowiska na żółto-czarny próg (trójkątny znak przy krawężniku): wolno auto lekko podskakuje, szybko (ponad 40 km/h) — '
      + 'podskok, iskry spod auta i drobne uszkodzenie. Auta z ruchu zwalniają przed progiem.',
    setup: (W) => { const b = bump0(); drive(W, b.c, b.t - 8, 'N', { clear: 3 }); }, ok: (W) => carOK(W) && BUMPS.length > 0 });
  L.kit = { me, clear, stand, drive, wanted, arm, seen, seenRect, footOK };   // (scenes2.js: more scenes, the same helpers)
  return L;
})();
// (the page part — ?scena=id — is at the end of scenes2.js, after the whole list)
