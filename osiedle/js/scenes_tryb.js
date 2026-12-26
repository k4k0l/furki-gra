// @furki rank=2045 view
// furki — M6 „Tryby i mecz” (ztryb, D621; PLAN-RAMY §3 pt 7: a feature's own scenes file): one scene per mode's row (tryb_rows.js — the same ids
// in the same order; the list loads without the game, so the ids are here and the rest is read off the row when a scene starts), the markers
// where the modes start, and a mode's end with its table. Each mode starts from the tape as the host plays it (tryb.start: everyone on its start
// spots, its bots seated), then runs 6 s so its things are moving when you look.
SCENY.push(...(({ me }) => {
  const L = [], tape = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return (W.tape || []).find((e) => e.seq === (m && m.seq)); };
  const run = (W, n) => { for (let k = 0; k < n; k++) { tick(W, W.bots ? { players: { [W.players[0].id]: NOCTL, ...botControls(W) } } : NOCTL); if (W.bots) botsThink(W); W.sfx.length = 0; } };
  const go = (W, id, steps) => { if (typeof czatOn === 'function') czatOn(); const R = TRYB.defs[id]; tape(W, 'tryb.start', { id, boty: R.gracze.boty, wariant: 0, gdzie: 0 }); run(W, steps); };
  const ok = (id) => (W) => !!me(W) && !!W.tryb && W.tryb.id === id;
  const mode = (id, zg, title, check) => L.push({ id: 'tryb-' + id.replace(/_/g, '-'), map: 'zatoka', zg, night: false, title, check, setup: (W) => go(W, id, 6 * 23), ok: ok(id) });
  mode('ziemniak', ['Z389'], 'Tryb „Gorący ziemniak”: bomba przechodzi przy zderzeniu, wybucha po czasie',
    'Ty i 3 boty w autach na zamkniętym kwartale (pachołki na wylotach, ruch go omija): nad tym, kto ma bombę, czarna kula z sekundami — wjedź w kogoś, a bomba przechodzi na niego. '
      + 'Kto ją ma przy wybuchu, traci punkt (auto rozbite, nikt nie ginie); u góry zegar i tabela, po 150 s wygrywa ten z najmniejszą stratą (remis: dłużej bez wybuchu).');
  mode('krol_mostu', ['Z389'], 'Tryb „Król mostu”: kto najbliżej środka przęsła, ten król',
    'Most Portowy zamknięty dla ruchu, środek przęsła w złote pasy: kto w nim najbliżej środka, ma koronę i punkt na sekundę. '
      + 'Boty wpychają się na środek i taranują króla — zepchnij je, wygrywa najdłuższy król po 120 s.');
  mode('oblawa', ['Z389'], 'Tryb „Obława na kwartale”: pączki na chodnikach, czterech łowców, kebab z ostrym',
    'Pieszo po chodnikach kwartału w Nadmorzu: zbieraj pączki (licznik u góry), uciekaj przed radiowozem na ulicach, strażą miejską, dziadkiem na wózku i ochroniarzem — każdy goni po swojemu. '
      + 'Kebab z ostrym w rogu odwraca role na 10 s (łowcy uciekają, możesz ich staranować), właz kanału w rogu przenosi na drugi koniec kwartału.');
  mode('kurier', ['Z389'], 'Tryb „Kurier na czas”: paczki z bazy na adresy po mieście',
    'Nowy tryb dostaw (to nie gra w kuriera z osiedla z torbą i rywalem — ta dalej nie jest na zatoce): GPS i krąg prowadzą do adresu Twojej paczki, u góry ulica, odległość i sekundy do terminu. '
      + 'Na czas — punkt, seria doręczeń na czas mnoży (×2, ×3), spóźniona — zero; boty jeżdżą z własnymi paczkami.');
  L.push({ id: 'tryb-znacznik', map: 'zatoka', zg: ['Z389'], night: false, title: 'Znacznik trybu na mieście: stań w kręgu, a mecz rusza',
    check: 'Przed Tobą krąg z odznaką i napisem „TRYB: OBŁAWA NA KWARTALE — stań tu na 2 s” (wszystkie znaczniki są też na całej mapie M): '
      + 'wejdź w niego i stój albo zatrzymaj w nim auto, łuk się zapełnia i tryb rusza. '
      + 'Ten sam wybór: Esc → menu → TRYBY albo konsola (~) i /tryb lista.',
    setup: (W) => { const m = trybMarkers().find((q) => q.id === 'oblawa'), P = me(W); if (!m || !P) return; P.dead = 0; P.entering = null;
      P.foot = { x: m.x + 2.4, y: m.y, heading: 270, walking: false, down: 0 }; }, ok: (W) => !!me(W) && trybMarkers().length >= 4 && !W.tryb });
  L.push({ id: 'tryb-koniec', map: 'zatoka', zg: ['Z389'], night: false, title: 'Koniec meczu trybu: tabela, zwycięzca, „Y — jeszcze raz”',
    check: 'Na środku tabela końca Gorącego ziemniaka: kto wygrał — a przy równych punktach rozstrzyga dłużej bez wybuchu, dalej „wygrywacie razem” albo „remis — wszyscy po 0 pkt” '
      + '(nigdy „wygrywasz” dla każdego) —, punkty wszystkich, a pod spodem „Y — jeszcze raz”. '
      + 'Y przed upływem 15 s zaczyna ten sam mecz od startu (te same miejsca, ta sama bomba), bez Y boty odjeżdżają, a kwartał wraca do ruchu.',
    setup: (W) => { go(W, 'ziemniak', 4 * 23); tape(W, 'tryb.stop', {}); if (W.tryb) W.tryb.why = 'czas'; }, ok: (W) => !!W.tryb && W.tryb.st === 'koniec' });
  return L;
})(SCENY.kit));
