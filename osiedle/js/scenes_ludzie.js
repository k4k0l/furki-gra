// @furki rank=2048 view
// furki — the scenes of M7 „Ludzie” (ludzie.js POSTAWA, ZACH; view_ludzie.js; Z365, Z380; D640–D645; PLAN-RAMY §3 pt 7: a feature's own scenes file): one
// scene per row of the behaviours' table (its `scena`) and one for a cyclist hit by a car. The places are the board's own (the park and the wood
// nearest the start, the café gardens, the beach, a block with a street all round it) — found, never a fixed point. People are put where the
// scene needs them (crowd.js newPed, ludzie.js ludNowy); everything else is the game's own.
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], has = () => typeof LUDZ === 'object' && LUDZ.on, st = () => (MAPCAP.city && CITY.places.start) || { x: 100, y: 100 };
  const near = (A, q = st()) => A.slice().sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - q.x, (a.y0 + a.y1) / 2 - q.y) - Math.hypot((b.x0 + b.x1) / 2 - q.x, (b.y0 + b.y1) / 2 - q.y))[0];
  const park = () => (has() ? near(ludPlaces().park) : null), wood = () => (has() ? near(ludPlaces().las) : null), block = () => (has() ? near(ludPlaces().ulica) : null);
  const mid = (l) => [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2], seenK = (W, p) => { const a = me(W).foot; return !!a && Math.abs(p.x - a.x) < 4 && Math.abs(p.y - a.y) < 3; };
  const riders = (W, k) => W.peds.filter((p) => p.bikeK === k && seenK(W, p)).length;
  const sitAt = (W, i, t = 2400) => { const s = CITYCT.seats[i], p = newPed(W, s.x, s.y, 'sit'); Object.assign(p, { lot: s.lot, seatI: i, sitGo: 0, timer: t, h: s.h }); return p; };
  const pave = (q) => { let b = null; for (const l of LOTS) { if (l.park || !pedLot(l)) continue; const rg = ringOf(l); for (let i = 0; i < 4; i++) { const A = rg[i], B = rg[(i + 1) % 4];
    const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q.x - A[0]) * dx + (q.y - A[1]) * dy) / L2)), x = A[0] + dx * t, y = A[1] + dy * t;
    const d = Math.hypot(x - q.x, y - q.y); if (!b || d < b.d) b = { d, x, y, l, i, ux: dx / Math.sqrt(L2), uy: dy / Math.sqrt(L2) }; } } return b; };   // (the pavement nearest q)
  const walkersBy = (W, P, n, run, off = 0) => { for (let k = 0; k < n; k++) { const f = off + (k - (n - 1) / 2) * 0.9, rg = ringOf(P.l), up = k % 2;   // walkers on that pavement, both ways
    const p = newPed(W, P.x + P.ux * f, P.y + P.uy * f, 'walk'), ci = up ? (P.i + 1) % 4 : P.i; Object.assign(p, { lot: P.l, dir: up ? 1 : -1, ci, tx: rg[ci][0], ty: rg[ci][1] });
    if (run) { const V = W.veh.find((U) => !U.t.boat) || null; Object.assign(p, { mode: V ? 'flee' : 'walk', car: V, timer: 400, spd: p.runV || 0.11 }); } } };
  L.push({ id: 'lud-chod', map: 'zatoka', zg: ['Z365', 'Z425'], night: false, title: 'Ludzie widziani z góry idą, ruszając nogami i rękami',
    check: 'Przechodnie obok Ciebie widziani prosto z góry, z obrysem kukiełki (głowa z twarzą z przodu, barki i tułów w kolorze ubrania, ręce, ciemne nogi '
      + 'z butami), idąc wysuwają nogi i ręce szeroko na przemian do przodu i do tyłu, jak w Minecrafcie (krok ok. 0,3 kratki, leżący 0,4), Ty z jasnym '
      + 'kółkiem pod stopami. Ta sama postać przy każdym oddaleniu (− i =) i ta sama głowa, tułów i grubość kończyn co u leżącego, siedzącego czy '
      + 'zabitego — tylko stojący z góry to głowa i barki, krótszy niż idący czy leżący.',
    setup: (W) => { const P = pave(st()); stand(W, P.x, P.y, 0, { clear: 0.3 }); walkersBy(W, P, 4, false, 1.2); }, ok: (W) => footOK(W) && has() });
  L.push({ id: 'lud-bieg', map: 'zatoka', zg: ['Z365', 'Z169'], night: false, title: 'Bieg wyraźnie inny niż chód',
    check: 'Kilku przechodniów ucieka przed autem: biegną pochyleni, długim krokiem, z rękami zgiętymi w łokciach — wyraźnie inaczej niż spokojny chód '
      + 'przechodniów dookoła.',
    setup: (W) => { const P = pave(st()); stand(W, P.x, P.y, 0, { clear: 0.3 }); walkersBy(W, P, 3, true, -1.5); walkersBy(W, P, 2, false, 1.5); },
    ok: (W) => footOK(W) && has() });
  L.push({ id: 'lud-sprint', map: 'zatoka', zg: ['Z365', 'Z91'], night: false, title: 'Twój sprint (Shift) z własną postawą',
    check: 'Trzymaj strzałkę w górę i Shift: biegniesz sprintem — najdłuższy krok, mocno pochylony, ręce pracują, a pasek wytrzymałości nad bronią maleje. '
      + 'Puść Shift: wracasz do chodu — krótszy krok, wyprostowany (Shift jest w karcie klawiszy).',
    setup: (W) => { const P = pave(st()); stand(W, P.x, P.y, Math.atan2(P.ux, P.uy) / D2R, { clear: 0.3 }); }, ok: (W) => footOK(W) && has() });
  L.push({ id: 'lud-kawiarnia', map: 'zatoka', zg: ['Z365', 'Z190'], night: false, title: 'Goście naprawdę siedzą przy stolikach kawiarni',
    check: 'W ogródku kawiarni goście siedzą na krzesłach przodem do stolików — z góry: głowa i barki nad krzesłem, uda wysunięte pod stolik, ręce na blacie; '
      + 'tej samej wielkości co przechodnie obok.',
    setup: (W) => { const T = CITYCT, G = typeof FILLG !== 'undefined' && FILLG.length ? FILLG[0] : null; if (!T || !G) return; stand(W, G.x + 3.2, G.y, 270, { clear: 0.3 });
      G.chairs.forEach((i, k) => { if (k % 2 === 0 && Math.abs(T.seats[i].y - G.y) < 2.2) sitAt(W, i); }); },
    ok: (W) => footOK(W) && W.peds.some((p) => p.mode === 'sit' && seenK(W, p)) });
  L.push({ id: 'lud-lawka', map: 'zatoka', zg: ['Z365'], night: false, title: 'Siedzący na ławkach w parku',
    check: 'Na ławkach parku siedzą ludzie — postać siedzi na desce ławki, nogi zgięte w kolanach. Podejdź: wstają, gdy obok przejedzie auto.',
    setup: (W) => { const l = park(); if (!l) return; const [x, y] = mid(l); stand(W, x + 1.4, y + 1.4, 0, { clear: 0.3 });
      CITYCT.seats.forEach((s, i) => { if (s.k === 'bench' && s.lot === l) sitAt(W, i); }); },
    ok: (W) => footOK(W) && W.peds.some((p) => p.mode === 'sit' && seenK(W, p)) });
  L.push({ id: 'lud-plaza', map: 'zatoka', zg: ['Z365', 'Z188'], night: false, title: 'Na plaży siedzą na kocach',
    check: 'Na kocach na plaży ludzie siedzą odchyleni do tyłu, oparci na rękach, nogi wyciągnięte przed siebie (na ręcznikach dalej leżą na plecach).',
    setup: (W) => { const S = CITYCT && CITYCT.seats.map((s, i) => [s, i]).filter(([s]) => s.k === 'blanket'); if (!S || !S.length) return;
      const [s0] = S[0]; stand(W, s0.x - 1.2, s0.y - 0.8, 90, { clear: 0.3 }); S.filter(([s]) => Math.hypot(s.x - s0.x, s.y - s0.y) < 4).forEach(([, i]) => sitAt(W, i)); },
    ok: (W) => footOK(W) && W.peds.some((p) => p.mode === 'sit' && seenK(W, p)) });
  L.push({ id: 'lud-koc', map: 'zatoka', zg: ['Z365'], night: false, title: 'Koce w parku, ludzie na nich siedzą (nowe)',
    check: 'Na trawie parku leżą kolorowe koce w paski (przy niektórych koszyk), a za dnia siedzą na nich ludzie odchyleni na rękach. '
      + 'Przechodnie z alejek czasem przysiadają na wolnym kocu, nocą nowych gości nie ma.',
    setup: (W) => { const l = park(); if (!l) return; const K = ludKoce().filter((b) => b.lot === l); const [x, y] = K.length ? [K[0].x, K[0].y] : mid(l);
      stand(W, x + 1.1, y + 0.9, 0, { clear: 0.3 }); K.forEach((b, k) => { if (k % 3 !== 2) sitAt(W, b.seat, 3000); }); },
    ok: (W) => footOK(W) && has() && ludKoce().some((b) => seenK(W, b)) });
  L.push({ id: 'lud-rower-ulica', map: 'zatoka', zg: ['Z380'], night: false, title: 'Rowerzyści na ulicy, przy krawężniku',
    check: 'Jezdnią przy krawężniku jadą rowerzyści — stoją na pedałach i gibią się z boku na bok (raz z lewej, raz z prawej), zgodnie z ruchem; '
      + 'auta mijają ich obok, przed stojącym autem hamują.',
    setup: (W) => { const l = block(); if (!l) return; stand(W, l.x0 + 0.3, l.y1 - 0.3 - 2, 0, { clear: 0.3 }); ludNowy(W, 'rower_ulica', l.x0, l.y1 - 3, 3); },
    ok: (W) => footOK(W) && riders(W, 'rower_ulica') > 0 });
  L.push({ id: 'lud-rower-chodnik', map: 'zatoka', zg: ['Z380'], night: false, title: 'Rowerzyści na chodniku, z dzwonkiem',
    check: 'Chodnikiem jadą rowerzyści na stojąco: omijają przechodniów slalomem i dzwonią; na rogu czasem przejeżdżają przez pasy na następny kwartał.',
    setup: (W) => { const P = pave(st()); stand(W, P.x, P.y, 0, { clear: 0.3 }); ludNowy(W, 'rower_chodnik', P.x, P.y, 3); walkersBy(W, P, 3, false, 2); },
    ok: (W) => footOK(W) && riders(W, 'rower_chodnik') > 0 });
  L.push({ id: 'lud-rower-park', map: 'zatoka', zg: ['Z380'], night: false, title: 'Tłumnie rowerzystów w parku',
    check: 'Alejkami parku i wokół niego jeździ kilku rowerzystów na stojąco (pedały raz z lewej, raz z prawej, całe ciało gibie się na boki); '
      + 'na skrzyżowaniu alejek skręcają w różne strony.',
    setup: (W) => { const l = park(); if (!l) return; const [x, y] = mid(l); stand(W, x + 1.2, y + 1.2, 0, { clear: 0.3 }); ludNowy(W, 'rower_park', x, y, 6); },
    ok: (W) => footOK(W) && riders(W, 'rower_park') > 1 });
  L.push({ id: 'lud-rower-las', map: 'wies', zg: ['Z380'], night: false, title: 'Rowerzyści w lesie (wieś)',
    check: 'Skrajem lasu i między drzewami jadą rowerzyści na stojąco; drzewa omijają. To samo w lesie miejskim na zatoce.',
    setup: (W) => { const l = wood(); if (!l) return; const c = st(), dc = (a) => Math.hypot(a[0] - c.x, a[1] - c.y);   // (its side towards the village)
      const [x, y] = [4, 5, 6, 7].map((i) => ludNodeAt(l, i)).sort((a, b) => dc(a) - dc(b))[0];
      stand(W, x, y, 0, { clear: 0.3 }); ludNowy(W, 'rower_las', x, y, 5); },
    ok: (W) => footOK(W) && riders(W, 'rower_las') > 0 });
  L.push({ id: 'lud-rower-potracenie', map: 'zatoka', zg: ['Z380'], night: false, title: 'Potrącony rowerzysta leci jak kukiełka',
    check: 'Twoje auto toczy się szybko na rowerzystę przed Tobą — tuż po uderzeniu wciśnij Spację (hamulec): auto staje, a uderzony leci dalej i pada jak kukiełka '
      + '(szmaciana lalka) w stronę jazdy auta, przed maską; rower '
      + 'koziołkuje dalej i zostaje na jezdni; po chwili rowerzysta wstaje i idzie dalej pieszo (mocne uderzenie — ginie).',
    setup: (W) => { const l = block(); if (!l) return; const P = me(W), V = P.car && W.veh.includes(P.car) ? P.car : W.veh[0], x = l.x0 - 0.75, y = l.y1 - 3;
      P.foot = null; P.entering = null; P.car = V; W.drive = W.veh.indexOf(V); Object.assign(V.st, { x, y: y + 1.1, heading: 180, phi: 180, v: 0.085, delta: 0, yaw: 0, spin: 0, w: 0 });
      const [r] = ludNowy(W, 'rower_ulica', x, y, 1); if (r) { r.x = x; r.y = y; r.bikeV = 0; } },
    ok: (W) => has() && !!me(W).car });
  return L;
})(SCENY.kit));
function ludNodeAt(l, i) { const rg = ringOf(l); if (i < 4) return rg[i]; const a = rg[(i - 4) % 4], b = rg[(i - 3) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }   // (scenes: a wood's side)
