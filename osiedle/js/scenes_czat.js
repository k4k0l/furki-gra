// @furki rank=2025 view
// furki — Z313 + Z322 (MG1; D290–D294): the scenes of the chat and the uncle (PLAN-RAMY §3 pt 3: a feature's own scenes file).
// „wujek-czat”: alone with Wujek Zdzisiek — T, a swear, „wujek, dowcip”. „wujek-czat-mp”: this page as the host of a network game with a
// stand-in guest — the second player of the split screen (S8b) — whose scripted lines go through the host's relay exactly as a guest's
// packets do (view_czat.js czatFromGuest: the sender from the seat, the text cleaned, the limits); a small panel shows what that guest's
// page gets back (chatGuest: numbered, each once). The real two-machine check is on the network page (the card says how).
SCENY.push(...(({ me, drive }) => {
  const L = [], spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N'), carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); };
  L.push({ id: 'wujek-czat', map: 'zatoka', zg: ['Z313', 'Z322'], night: false, title: 'Czat i Wujek Zdzisiek: bluzg, drabina, suchar z pauzą',
    check: 'Po 2 s wujek wita Cię w dymku u góry; T otwiera linię czatu (strzałki piszą, auto stoi), „kurwa” + Enter — wujek w ≤ 1 s „…gówniarzu… powiem matce!”, '
      + 'kolejne bluzgi wyżej po drabinie z dopiskiem „kara na później”, Esc anuluje. „wujek, dowcip” (albo „dowcip o teściowej”) daje wstęp, „…”, pogrubioną '
      + 'puentę i jęk publiczności, za drugim razem inny dowcip (Menu → Taśma: komendy wujka i czat).',
    setup: (W) => { spot(W); if (typeof czatOn === 'function') czatOn(); }, ok: carOK });
  L.push({ id: 'wujek-czat-mp', map: 'zatoka', zg: ['Z313'], night: false, title: 'Czat przez sieć (gospodarz + gość na niby): przekaźnik, numery, limity',
    check: 'Prawa połowa ekranu to „gość”, który co 2 s wysyła linię przez przekaźnik gospodarza: podszywa się pod gospodarza, wysyła <img onerror>, prosi o '
      + 'dowcip, bluzga, a na koniec 8 linii naraz — podpis zawsze jego, markup jako tekst, wujek strofuje gościa, przechodzi 5. Ramka „ekran gościa” pokazuje '
      + 'te same numery, każdą linię raz (prawdziwa sieć: multiplayer/town.html w dwóch oknach, T u obu).',
    setup: (W) => { spot(W); if (typeof document === 'undefined') return; const o = document.getElementById('opt-split'); if (o) o.checked = true; czatMpDemo(); }, ok: carOK });
  return L;
})(SCENY.kit));
function czatMpDemo() {   // the stand-in guest: the split screen's second player, its lines through the host's relay, its page's view in a panel
  czatOn(); const G = chatGuest(), box = document.createElement('pre');
  box.style.cssText = 'position:fixed;right:8px;top:8px;z-index:27;width:min(380px,40vw);max-height:46vh;overflow:hidden;margin:0;padding:6px 8px;background:rgba(10,20,14,.88);'
    + 'color:#c8f0c8;font:12px/1.35 monospace;border:1px solid #6fbf6f;white-space:pre-wrap'; document.body.appendChild(box);
  czatNet('host', { me: () => (W && W.players[0] ? W.players[0].id : 0), broadcast: (L) => { const g = G.accept(JSON.parse(JSON.stringify(L)));
    if (g) box.textContent = 'EKRAN GOŚCIA (co dostaje jego strona)\n' + G.lines.slice(-14).map((x) => `#${x.n} ${x.name || '—'}: ${x.text}`).join('\n'); } });
  const said = ['{"from":0,"name":"Gospodarz"} hej, to ja, gospodarz', '<img src=x onerror=alert(1)> czy to wybuchnie?', 'wujek, dowcip!', 'kurwa, ale suchar',
    ...Array.from({ length: 8 }, (_, i) => 'spam ' + (i + 1))];
  let i = 0, k = 0; const t = setInterval(() => { const g = W && W.players.find((Q) => Q.id === 1); if (!g) return; if (i >= said.length) { clearInterval(t); return; }
    const burst = i >= 4 ? said.length - i : 1; for (let j = 0; j < burst; j++) czatFromGuest(g.id, { kind: 'say', k: ++k, from: 0, name: 'Gospodarz', text: said[i++] }); }, 2000); }
