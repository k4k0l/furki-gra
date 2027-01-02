// @furki rank=2098 view
// furki — v281b (Z486, Z487, Z488; D2420–D2429; PLAN-RAMY §3 pt 3: a feature's own scenes file): the phone in a car — KLAKSON, ZLECENIE and RADIO
// on the surface by the buttons (view_mobui.js MOBQB; RADIO held: the next live station), and the ✕ that closes on a phone what Esc closes on a
// computer (view_mobzamk.js). The scenes turn the touch mode on (on a phone it is on by itself) — the mouse works the buttons as a finger does.
SCENY.push(...(({ me, drive }) => {
  const later = (f, ms = 900) => { if (typeof setTimeout === 'function') setTimeout(() => { try { f(); } catch (e) { /* (the scene's page not up yet) */ } }, ms); };
  const mob = () => { if (typeof mobileSet === 'function') mobileSet(true); };
  return [
    { id: 'telefon-radio', map: 'zatoka', zg: ['Z486', 'Z488'], night: false, title: 'Telefon w aucie: KLAKSON, ZLECENIE i RADIO na wierzchu',
      check: 'Tryb dotykowy, siedzisz w aucie: obok przycisków (w poziomie kolumna po ich lewej, w pionie nad nimi) KLAKSON, ZLECENIE i RADIO — trzymaj '
        + 'KLAKSON, trąbi; ZLECENIE przyjmuje albo rezygnuje; stuknij RADIO, następna stacja (nazwa na chwilę nad przyciskami), a RADIO przytrzymane (napis NA ŻYWO) '
        + 'włącza radio na żywo. Wysiądź — te trzy znikają, zostają w ☰.',
      setup: (W) => { drive(W, 205, 132, 'E'); mob(); }, ok: (W) => { const P = me(W); return !P.foot && !!P.car; } },
    { id: 'telefon-zamknij', map: 'zatoka', zg: ['Z487'], night: false, title: 'Telefon: każde okno zamykane Esc ma ✕',
      check: 'Tryb dotykowy, otwiera się kronika dnia: w prawym górnym rogu (na miejscu ☰) jest ✕, stuknięcie ją zamyka; tak samo ☰ → MENU (✕ cofa o poziom '
        + 'jak Esc), konsola, okno zgłoszenia z Oka (też stuknięcie obok), edytor, Oko i film na ekranie startowym. Czat, mapa, karta klawiszy i szuflada sieci '
        + 'mają własne ✕ albo zamykają się dotknięciem — tam drugiego ✕ nie ma.',
      setup: () => { mob(); later(() => { if (typeof kronOpen === 'function') kronOpen(false); }); }, ok: (W) => !!me(W) }];
})(SCENY.kit));
