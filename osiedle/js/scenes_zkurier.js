// @furki rank=2062 view
// furki — Z379 (zkurier, D1153): the scene of the courier game moved from the estate to „Miasto nad Zatoką” (courier.js courierDoor): you on foot
// by the courier's booth at your start, E already pressed — the courier runs out with the bag, the rival bot hunts it. The check runs in the
// core alone (scenes_test.js).
SCENY.push({ id: 'kurier-zatoka', map: 'zatoka', zg: ['Z379'], night: false, title: 'Kurier z kasą na Nadmorzu — budka przy starcie, E',
  check: 'Stoisz przy budce kuriera obok startu (napis KURIER Z KASĄ), E już wciśnięte: za chwilę kurier z torbą (żółte kółko) wybiega, rywal (czerwone kółko) '
    + 'poluje, u dołu pasek „złap kuriera z torbą”. Powal kuriera, podnieś torbę i dowieź ją do pierścienia META; budki dzwonią z cynkiem, a E przy budce kończy grę.',
  setup: (W) => { const b = courierBoothAt(); SCENY.kit.stand(W, b.x + 0.4, b.y, 270); door(W, SCENY.kit.me(W)); },
  ok: (W) => !!W.game && !!W.game.bots && Math.hypot(SCENY.kit.me(W).foot.x - courierBoothAt().x, SCENY.kit.me(W).foot.y - courierBoothAt().y) < KURBOOTH.r });
