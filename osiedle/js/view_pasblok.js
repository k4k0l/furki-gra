// @furki rank=1748 view
// furki — Z286 (branch v275d, D1910–D1912): the row of JAK GRAĆ → CO JEST W GRZE (view_title.js) for what shuts a lane (pas_blok.js) — so the player
// knows to look for it and where the scenes are. Nothing else drawn here: the mess is props (view_actors.js), the crew people in vests, the car's
// hazards view_actors.js's (witness.js hazardOn).
function jak_2379_pas() {
  const g = typeof PASGRUZ === 'object' && PASGRUZ.on, z = typeof PASZAMK === 'object' && PASZAMK.on, r = typeof PASRANNY === 'object' && PASRANNY.on; if (!g && !z && !r) return null;
  return { t: 'Zamknięty pas', d: [g && 'po mocnej stłuczce na jezdni zostaje gruz — auta go objeżdżają, sprząta zamiatarka (scenka „balagan-na-jezdni”)',
    z && 'drogowcy rozkopują pas, a zepsute auto stoi na awaryjnych i czeka na lawetę — ruch objeżdża środkiem (scenki „remont-pasa”, „awaria-laweta”)',
    r && 'ranny kierowca po stłuczce — przyjeżdża karetka, sanitariusze idą do auta (scenka „karetka-ranny”)'].filter(Boolean).join('; ') }; }
