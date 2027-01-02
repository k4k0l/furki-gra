// @furki rank=2117 view
// furki — v286a (Z521: the figure up there as on the street; D3040–D3045; PLAN-RAMY §3 pt 3: a feature's own scenes file): you on a roof walking with
// a pistol — the street's figure (skeleton, pose, gun, ring), not the old blob; the same roof as v281p's „dach-lup” (the loot nearest the start).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [], st = () => (MAPCAP.city && CITY.places && CITY.places.start) || { x: WW / 2, y: WH / 2 };
  const near = (A) => { const s = st(); return A.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; };
  const roof = (W) => { const q = near(dachSloty(W)); if (!q) return; const R = q.R, x = q.x - 0.8 > R.x0 + 0.15 ? q.x - 0.8 : q.x + 0.8;
    const f = stand(W, x, q.y, q.x > x ? 90 : 270, { clear: 0 }); f.roof = ROOFNET; f.walking = true; arm(W, { pistol: 5 }); };
  L.push({ id: 'dach-ludek', map: 'zatoka', zg: ['Z521'], day: { h: 12 }, title: 'Dachy: ludek na dachu jak na ulicy (szkielet, pozy, broń)',
    check: 'Stoisz na dachu z pistoletem: jesteś tym samym ludkiem co na ulicy — widać ręce z bronią przed piersią, nogi w kroku, głowę z czapką w Twoim kolorze i '
      + 'pierścień ze strzałką pod stopami (nie stara żółta elipsa z kulką). Idź, biegnij (Shift), schowaj broń (pięści w gardzie), wejdź na schody przeciwpożarowe — '
      + 'przez kratę podestu nad Tobą widać ludka; zeskocz (SKOK przy krawędzi) — koziołkująca kukiełka.',
    setup: roof, ok: (W) => { const f = me(W).foot; return !!f && !!f.roof && me(W).weapon === 'pistol'; } });
  return L;
})(SCENY.kit));
