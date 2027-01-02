// @furki rank=2046 view
// furki — M9 „Kronika miasta” (Z283, Z296, P7, P8; zkron, D680–D686; PLAN-RAMY §3 pt 3: a feature's own scenes file). Three scenes on zatoka,
// each set up by the game's own functions on a fresh world: the observer (kronika.js) looks once before (its baseline) and once after.
// „kronika-wieczor”: a day already lived — your car's neighbour blown up, five pensioners dead, a chase you lost — and the clock a second before
// 19:00, you standing in your car: the evening chronicle opens by itself (Kurier Zatoki: the chains with their cause, your part, the badges).
// „kronika-wieczor-poscig” (D688): the same day, the chase still on at 19:00 — the page does not cover the game: the card „Kronika wieczoru — G”.
// „kronika-sms”: a pensioner dies by your hand — the uncle texts you within a second (the phone on the right, his voice when the reader is on).
// „kronika-radio”: a chain of three links (killed → ambulance called → chase) — in your car on our station (B) Radio Zatoka reads it with its cause.
SCENY.push(...(({ me, drive, wanted }) => {
  const L = [], spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N'), carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); };
  const look0 = (W) => { kronLook(W); W.cycle += 1; };   // (the observer's baseline, then a new step for what the scene does)
  const seniors = (W, n) => { const P = me(W), S = P.car.st, h = S.heading * D2R;   // n passers-by beside your car (crowd.js newPed) — pensioners
    // now (peds_pace.js paceK), killed by you one by one, 4 b apart (each its own ambulance call)
    for (let k = 0; k < n; k++) { const a = 1.6 + 4 * k, x = S.x + Math.sin(h) * a + Math.cos(h) * 1.4, y = S.y + Math.cos(h) * a - Math.sin(h) * 1.4, p = newPed(W, x, y, 'walk');
      p.paceK = 'senior'; kill(W, p, null, 'scenka: kronika', null, P); } return n; };
  const blowNext = (W) => { const P = me(W), S = P.car.st, h = S.heading * D2R, V = { id: 'A', t: VT.A, st: { v: 0, heading: S.heading, phi: S.heading, delta: 0, yaw: 0, spin: 0,
    x: S.x + Math.sin(h) * 3.4, y: S.y + Math.cos(h) * 3.4, w: 0 }, dmg: 0, state: 'ok', fireT: 0 }; W.veh.push(V); explode(W, V, 'scenka: kronika', P); return V; };
  const on = () => { if (typeof kronOn === 'function') kronOn(); if (typeof czatOn === 'function' && !/[?&]mg=0\b/.test(typeof location === 'object' && location ? location.search : '')) czatOn(); };
  L.push({ id: 'kronika-wieczor', map: 'zatoka', zg: ['Z296'], night: false, title: 'Kronika wieczoru: łańcuchy dnia z przyczyną, Twój udział, odznaki',
    check: 'Za sekundę wybija 19:00 i sama otwiera się gazeta „KURIER ZATOKI — KRONIKA WIECZORU”: nagłówek dnia, zdanie radia, łańcuchy dnia z przyczyną '
      + '(„auto wybuchło → pożar, wezwana straż · sprawca: … (Ty)”, emeryci, pościg), Twój udział i odznaki („Pogromca emerytów”, „Kosiarz”) — wcześniej ich karty u góry. '
      + 'Otwiera się sama, bo jest spokojnie (policja zgubiona, stoisz); G albo Esc zamyka, G otwiera ją w każdej chwili, a gdy ruszysz — sama się zamknie.',
    setup: (W) => { spot(W); on(); look0(W); W.cycle = (KRONIKA.wieczor - DAYCLOCK.start) * DAYCLOCK.hourC - 23; blowNext(W); seniors(W, 5); wanted(W, 2); kronLook(W);
      me(W).wanted = 0; W.cycle += 1; kronLook(W); },   // (the chase lost: „sprawca zgubił policję” — and calm at 19:00)
    ok: (W) => carOK(W) && kronLancuchy(W).length >= 3 && kronOdznaki(W, me(W).id).some((o) => o.b === 'pogromca_emerytow') && hourOf(W.cycle + (W.dayOff || 0)) < KRONIKA.wieczor
      && !me(W).wanted });
  L.push({ id: 'kronika-wieczor-poscig', map: 'zatoka', zg: ['Z296'], night: false, title: 'Kronika wieczoru w pościgu: gazeta nie zasłania gry, tylko karta „— G”',
    check: 'Ten sam dzień, ale o 19:00 trwa pościg (poziom 2): gazeta NIE otwiera się sama na grze — po prawej mała karta „Kronika wieczoru — G”. '
      + 'G otwiera gazetę, G albo Esc zamyka; zgub policję i stań (albo wyjdź z auta) przed 23:00 — wtedy otworzy się sama.',
    setup: (W) => { spot(W); on(); look0(W); W.cycle = (KRONIKA.wieczor - DAYCLOCK.start) * DAYCLOCK.hourC - 23; blowNext(W); seniors(W, 5); wanted(W, 2); kronLook(W); },
    ok: (W) => carOK(W) && kronLancuchy(W).length >= 3 && (me(W).wanted | 0) >= 2 && hourOf(W.cycle + (W.dayOff || 0)) < KRONIKA.wieczor });
  L.push({ id: 'kronika-sms', map: 'zatoka', zg: ['Z296'], night: false, title: 'SMS od Wujka (P8): zabity emeryt — wujek pisze w ciągu sekundy',
    check: 'Na prawym brzegu wysuwa się bzyczący telefon „SMS · WUJEK ZDZISIEK” z docinkiem o emerycie, którego właśnie zabiłeś (z lektorem — głosem wujka). '
      + 'Następny SMS najwcześniej po 20 s i nie o tym samym w 90 s; G — kronika z tym SMS-em na dole.',
    setup: (W) => { spot(W); on(); look0(W); seniors(W, 1); kronLook(W); },
    ok: (W) => carOK(W) && kronLook(W).some((e) => e.z === 'zabity' && e.kto === me(W).id && e.v.ofiara === 'senior') });
  L.push({ id: 'kronika-radio', map: 'zatoka', zg: ['Z283'], night: false, title: 'Radio z łańcuchem: zginął emeryt → karetka → pościg, z przyczyną',
    check: 'Siedzisz w aucie, pościg (poziom 2). Włącz radio na naszą stację (B; dźwięk włączony): przy końcu pętli muzyka przycicha i Radio Zatoka 96,6 czyta '
      + '„…: najpierw zginął emeryt, potem wezwano karetkę, a na koniec ruszył pościg policji.” i mówi, kto to zaczął (Ty); potem w kronice (G) '
      + 'ten łańcuch ma ogniwo „podało Radio Zatoka”.',
    setup: (W) => { spot(W); on(); look0(W); seniors(W, 1); wanted(W, 2); kronLook(W); },
    ok: (W) => carOK(W) && kronLancuchy(W, { min: 3 }).some((q) => q.kto === me(W).id) });
  return L;
})(SCENY.kit));
