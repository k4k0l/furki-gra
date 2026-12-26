// @furki rank=2023 view
// furki — Z317, Z316 (zmg34, D394–D397; PLAN-RAMY §3 pt 7: a feature's own scenes file): „mg-model” — a session decided by a MODEL, without
// any network: the model is a mock in this page (mg_model.js mgmMock — a little picker on the same compact JSON a real model gets), plugged
// in exactly where the host's own model goes (MGM.io), so the whole path runs: the facts, the pace, the host's checks, the tape (author
// 'agent'), the uncle's bubble. The pace's first look is early here (6 s, then every 15–25 s — this page only) so something happens soon.
// Rank 2023: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
const MGMOCK = { said: new Set(), n: 0,
  linie: ['{f}? Wujek widział gorsze rzeczy. Na weselu u Stasia, na przykład.', '{f}. Matka by płakała, ja biję brawo.', 'No proszę: {f}. I to bez kasku!',
    '{f} — zapiszcie to w kronice osiedla. Czarnym flamastrem.'],
  odp: ['Pytasz wujka? Wujek odpowiada: jedź szybciej, myśl wolniej.', 'Mów do mnie jeszcze. Albo nie — przejedź kogoś, to pogadamy.',
    'Ja tu jestem tylko modelem, ale nawet model widzi, że jeździsz jak sołtys po dożynkach.'] };
function mgMockPick(ctx) {   // the mock model: a line on a new fact, a scenario when the pace lets it, a poll in a quiet spell, an answer to the chat
  const F = Array.isArray(ctx.fakty) ? ctx.fakty : [], T = ctx.tempo || {}, S = Array.isArray(ctx.scenariusze) ? ctx.scenariusze : [], k = MGMOCK.n++;
  if (typeof ctx.zadanie === 'string' && ctx.zadanie.startsWith('odpowiedz')) return { komenda: 'powiedz', fakt: 'brak:0:0', tekst: MGMOCK.odp[k % MGMOCK.odp.length] };
  const fresh = F.filter((f) => !MGMOCK.said.has(f.id) && !/^(scen|cisza)/.test(f.id)).pop(), ok = (r) => S.filter((s) => s.rozm === r && s.teraz === 'tak');
  if (fresh) { MGMOCK.said.add(fresh.id); return { komenda: 'powiedz', fakt: fresh.id, tekst: MGMOCK.linie[k % MGMOCK.linie.length].replace('{f}', fresh.opis) }; }
  const src = F.filter((f) => /^(rzez|poscig)/.test(f.id)).pop(), q = F.find((f) => /^cisza/.test(f.id));
  if (src && ok('M').length && T.M_za_s === 0) { const s = ok('M')[k % ok('M').length];
    return { komenda: 'scenariusz', fakt: src.id, id: s.id, tekst: `Za karę albo w nagrodę — ${s.nazwa}. Znacznik na mapie, pędźcie!` }; }
  if (q && T.ankieta_za_s === 0) { const o = S.filter((s) => s.teraz === 'tak').slice(0, 2).map((s) => s.id);
    if (o.length) return { komenda: 'ankieta', fakt: q.id, opcje: o, tekst: 'Nudy. Głosujemy, co dalej.' }; }
  return { komenda: 'nic' }; }
SCENY.push(...(({ me, drive }) => {
  const L = [], spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N');
  L.push({ id: 'mg-model', map: 'zatoka', zg: ['Z317', 'Z316'], night: false, title: 'Mistrz gry z modelem (makieta w przeglądarce, zero sieci): fakty, tempo, Taśma',
    check: 'Na start masz 6 przejechanych w 20 s (fakt „rzeź”): po ~4 s wujek mówi w dymku linię MODELU o tym fakcie (Menu → Taśma: autor agent, mg.glos), '
      + 'po ~20 s model sam puszcza scenariusz z katalogu (znacznik na mapie), a na T „wujku, co tam?” odpowiada model. Przycisk „Mistrz gry: model (makieta)” pod '
      + 'obrazem pokazuje wywołania i odmowy gospodarza (choćby „odczekaj” z tempa), mapa M — linię legendy; własny model podłączasz tym samym przyciskiem na zwykłej stronie.',
    setup: (W) => { spot(W); if (typeof czatOn === 'function') czatOn(); if (typeof MGMV === 'object') MGMV.mock = true; MGMOCK.said.clear(); MGMOCK.n = 0;
      Object.assign(TEMPO, { start: 6, co: { spokoj: 25, narastanie: 20, szczyt: 15 } }); MGM.io = mgmMock(mgMockPick);
      mgmConfig({ url: 'http://makieta.invalid/v1', model: 'makieta-wujka', preset: 'makieta' }); faktyLook(W); const P = me(W); P.kills = (P.kills | 0) + 6; },   // (the observer
    // saw the count before: six more is a massacre — fakty.js counts what it saw happen, never what was there when it started)
    ok: (W) => MGM.on && !!MGM.io && !!me(W) && (me(W).kills | 0) >= 6 });
  return L;
})(SCENY.kit));
