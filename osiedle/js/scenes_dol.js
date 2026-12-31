// @furki rank=2058 view
// furki — zui4 (Z429; audyt UI gałąź 4: U-06, U-07, U-10, U-13, U-14; D5; D1050–D1054; PLAN-RAMY §3 pt 7: a feature's own scenes file): the bottom
// bar in a busy moment, a death with its one line, the words by a mode's marker on their plate — and R, which now has to be held.
SCENY.push(...(({ me, drive, stand, arm }) => {
  const L = [], NEWS_TXT = 'Policja w akcji — ulica Bursztynowa: pościg, poziom poszukiwania 3. Ostrożnie, kierowcy, radiowozy jadą na sygnale przez całą dzielnicę.';
  L.push({ id: 'dol-listwa', map: 'zatoka', zg: ['Z429'], night: false, title: 'Dół ekranu: broń, karty i radio w równych przegródkach',
    check: 'Na dole trzy równe przegródki obok siebie — broń z amunicją, żetony z kartami i radio z jedną przesuwającą się linijką „♪ Wiadomości — …” — '
      + 'nic na siebie nie wchodzi i nad autem nie ma ramki z wiadomością. Stuknięte R nic nie robi (mówi, żeby przytrzymać), '
      + 'a przytrzymane przez sekundę wypełnia pierścień i zaczyna scenkę od nowa.',
    setup: (W) => { drive(W, 205, 132, 'E'); arm(W, { pistol: 23 }); if (typeof kEko === 'function') kEko(W);
      if (typeof NEWS === 'object' && NEWS) { NEWS.on = false; NEWS.cur = { f: { kind: 'chase' }, text: NEWS_TXT, dur: 30000, u: null, over: false }; NEWS.curT = NEWS.now(); } },
    ok: (W) => !!me(W) && !me(W).foot });
  L.push({ id: 'dol-smierc', map: 'zatoka', zg: ['Z429'], night: false, title: 'Śmierć: przyczyna raz — w napisie, nie w pasku',
    check: 'Przejechał Cię autobus: na środku „NIE ŻYJESZ” i pod spodem „Przejechał Cię autobus”. Pasek zdarzeń nad dolną listwą tego zdania nie powtarza — '
      + 'ani teraz, ani po odrodzeniu.',
    setup: (W) => { stand(W, 205, 131, 90, { clear: 3 }); const P = me(W); P.ochr = 0; playerDies(W, 'przejechał Cię autobus', P); event(W, 'kill', 'przejechał Cię autobus', P.id); },
    ok: (W) => !!me(W) });
  L.push({ id: 'dol-pierscien', map: 'zatoka', zg: ['Z429'], night: false, title: 'Pierścień trybu: napisy na ciemnej podkładce',
    check: 'Napisy „TRYB: …” i „stań tu na 2 s” przy pierścieniu trybu obok Ciebie stoją na ciemnych prostokątach, czytelne na asfalcie i chodniku. '
      + 'Na karcie klawiszy i w JAK GRAĆ → CO JEST W GRZE nie ma numerów w nawiasach („(Z382)”, „(Z320)”) ani „(?kultura=1)”.',
    setup: (W) => { const M = typeof trybMarkers === 'function' ? trybMarkers()[0] : null; if (M) stand(W, M.x + 2.4, M.y + 2.2, 90, { clear: 2 }); },
    ok: (W) => !!me(W) && typeof trybMarkers === 'function' && trybMarkers().length > 0 });
  return L;
})(SCENY.kit));
