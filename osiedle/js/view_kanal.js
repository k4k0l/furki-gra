// @furki rank=1591 view
// furki — Z497 (v281e, D2480–D2481): the way into the sewers made findable (kanal_wejscie.js). On foot within KANWEJ.tip b of a manhole its iron
// lid gets a ring and the label „E — podważ właz” (an open one: view_sewer.js's „E — do kanału”); while you prise it the lid slides aside with
// a ring filling round it. JAK GRAĆ → CO JEST W GRZE: the sewers' row and the crossers' (cats, the black cat, the alligator, something from the
// sky). View layer only: reads W, never writes it.
function drawKanal(R) {   // render.js after view_sewer.js's manholes: the manhole by your feet
  if (typeof KANWEJ === 'undefined' || !KANWEJ.on || typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers || !W.sewer) return;
  const P = VP(), f = P && P.foot; if (!f || f.sewer || P.dead) return; const { X, Y, sc } = R, M = kanAt(f, KANWEJ.tip); if (!M) return;
  const open = W.sewer.open.includes(M.id), x = X(M.x), y = Y(M.y), r = 0.16 * sc, pr = f.pry && f.pry.m === M.id ? Math.min(1, (W.cycle - f.pry.c0) / KANWEJ.t) : 0;
  if (open && !pr) return;   // (an open one: view_sewer.js labels it)
  g.save(); g.strokeStyle = 'rgba(255,214,140,0.85)'; g.lineWidth = Math.max(1.5, 0.03 * sc); g.beginPath(); g.arc(x, y, r * 1.35, 0, Math.PI * 2); g.stroke();
  if (pr) { g.fillStyle = '#050403'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4a4540'; g.beginPath();
    g.ellipse(x + r * 1.5 * pr, y - r * 0.4 * pr, r * 0.95, r * 0.75, 0.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffd890'; g.lineWidth = Math.max(2, 0.05 * sc); g.beginPath(); g.arc(x, y, r * 1.7, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.stroke(); }
  g.restore(); }
function layer_1405_kanal(R) { drawKanal(R); }   // Z497: the manhole by your feet — its ring, the lid being prised
function hud_0815_kanal(c) {   // Z497: over the manhole by your feet, after the light — what E does there (the courier's sign's look, view_zport.js)
  if (typeof KANWEJ === 'undefined' || !KANWEJ.on || typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers || !W.sewer) return;
  const P = VP(), f = P && P.foot; if (!f || f.sewer || P.dead) return; const M = kanAt(f, SEWER.reach + 0.4); if (!M) return;
  const pr = f.pry && f.pry.m === M.id; if (W.sewer.open.includes(M.id) && !pr) return;   // (an open one: view_sewer.js labels it)
  const { X, Y, sc } = c, mob = typeof ukladMob === 'function' && ukladMob(), hp = typeof ukladPx === 'function' ? ukladPx : Number;
  const t = pr ? 'podważasz pokrywę…' : `${mob ? 'WSIADAJ' : 'E'} — podważ właz, zejdź do kanału`, fs = hp(Math.max(10, Math.round(sc * 0.16)));
  const x = X(M.x), y = Y(M.y) - 0.36 * sc;
  g.save(); g.font = `800 ${fs}px Inter, sans-serif`; const tw = g.measureText(t).width; g.fillStyle = 'rgba(40,24,8,0.85)';
  g.fillRect(x - tw / 2 - fs * 0.35, y - fs * 0.9, tw + fs * 0.7, fs * 1.25); g.fillStyle = '#ffb347'; g.textAlign = 'center'; g.fillText(t, x, y); g.restore(); }
function jak_2419_kanal() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the sewers
  if (typeof SEWER === 'undefined' || !SEWER.on || !MAPCAP.sewers) return null;
  return { t: 'Kanały', d: (typeof KANWEJ === 'object' && KANWEJ.on ? 'żeliwne włazy na chodnikach — stań na włazie i E: podważasz pokrywę i schodzisz do kanału (pokrywa opada za tobą); '
    : 'zejdziesz otwartym włazem (E), tam gdzie pracuje ekipa; ') + 'na dole ↑ idziesz, ↓ zawracasz, ←/→ odnoga, policja cię nie widzi; wyjdziesz tylko otwartym włazem — świeci z góry '
    + '(na mapie M: otwarte włazy), a jak długo żadnego nie ma, ekipa otworzy któryś niedaleko (scenki „kanal-wlaz”, „kanal-podwaz”)' }; }
function jak_2420_przebiegi() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the crossers and the rare guest from the sky
  if (typeof PRZEB === 'undefined' || !PRZEB.on) return null;
  return { t: 'Koty, aligator i coś z nieba', d: 'czasem kot przebiega na skos przez ulicę z jednych drzwi do drugich — da się go przejechać; jak przebiegnie ci drogę CZARNY kot, '
    + 'na następnym skrzyżowaniu najbliższe auto wjedzie prosto w ciebie; rzadko ze studzienki wyłazi aligator i sunie przez jezdnię do studzienki po drugiej stronie — rozjedź go, będzie jucha; '
    + (typeof UFO === 'object' && UFO.on ? 'a bardzo rzadko nad miasto przylatuje spodek i porywa ludzi promieniem ' : '') + '(scenki „kot-ulica”, „czarny-kot”, „aligator”, „ufo”)' }; }
