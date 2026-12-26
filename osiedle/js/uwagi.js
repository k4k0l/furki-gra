// @furki rank=2040 view
// uwagi.js — Z172 (Michał 4.12: „Do zrobienia rewizji scenek potrzebuję do ciebie kanału, by zgłaszać uwagi na bieżąco: najlepiej by w okienku
// pod przyciskiem "I" można było wpisać od razu feedback!”). On a scene's card (js/scenes.js, ?scena=…) a box for a remark: U (or a click)
// to write, Enter sends, Shift+Enter a new line, Esc back to the game. The remark goes with the scene, the version, where you are and what the
// camera shows (a small JPEG of the picture) to the local remarks server (experiments/uwagi_server.mjs, 127.0.0.1 only), which saves it for the
// session. No server — kept in this browser and sent the next time the page opens. While you type the game's keys do nothing (ui.js isTyping,
// view_title.js, view_minimap.js, scenes.js skip a text box).
const UWAGI = { on: false, port: 8790, key: 'furki.uwagi.pending', text: 2000, shotW: 960, shotQ: 0.72, keep: 4 };   // OWN; keep: pending remarks with pictures
function uwagiUrl(loc) {   // the page's own server when it is the remarks server (same origin), else the default local one
  const local = /^https?:$/.test(loc.protocol) && /^(127\.0\.0\.1|localhost)$/.test(loc.hostname);
  return local ? loc.origin + '/uwagi' : `http://127.0.0.1:${UWAGI.port}/uwagi`; }
function uwagaPayload(W, S, text, ver) {   // what the session needs to find the place: the scene, the version, you, your car, the camera
  const P = W && W.players ? W.players[0] : null, V = P && !P.foot ? P.car : null, at = P && P.foot ? P.foot : V && V.st;   // (on foot: your car stays parked)
  const r2 = (v) => Math.round(v * 100) / 100;
  return { scena: S ? S.id : null, zg: S ? S.zg : [], title: S ? S.title : null, text: String(text).slice(0, UWAGI.text), ver: ver || null,
    map: typeof CITY !== 'undefined' && CITY ? CITY.id : 'osiedle', cycle: W ? W.cycle : null,
    at: at ? { x: r2(at.x), y: r2(at.y), h: Math.round(at.heading || 0), car: V ? V.id : null, lay: (V || at).lay || 0 } : null,
    cam: P && P.cam ? { h: r2(P.cam.h || 1) } : null, wanted: P ? P.wanted || 0 : 0, t: new Date().toISOString() }; }
(typeof afterScripts === 'function' ? afterScripts : (f) => f())(() => {   // D562: after scenes2.js has made the scene's card
  if (typeof document === 'undefined' || typeof location === 'undefined' || !UWAGI.on) return;
  const card = document.getElementById('scena-card'), id = new URLSearchParams(location.search).get('scena');
  if (!card || id == null || typeof SCENY === 'undefined') return;
  const S = SCENY.find((T) => T.id === id); if (!S) return;
  const box = document.createElement('div'); box.className = 'uw';
  box.innerHTML = '<textarea id="uwaga" rows="2" maxlength="2000" placeholder="Twoja uwaga do tej scenki — Enter wysyła, Shift+Enter nowa linia, Esc wraca do gry">'
    + '</textarea><div class="uw-row"><button type="button" id="uwaga-send">WYŚLIJ</button><span class="uw-st" role="status"></span></div>';
  card.appendChild(box); const k = card.querySelector('.k'); if (k) k.insertAdjacentHTML('beforeend', ' · <kbd>U</kbd> uwaga');
  const ta = box.querySelector('textarea'), st = box.querySelector('.uw-st'), btn = box.querySelector('button');
  const SK = 'furki.uwagi.sent.' + id, sent = (t) => { try { localStorage.setItem(SK, t); } catch (e) { } };   // Z201: the remark you gave stays in the box
  const say = (t, ok) => { st.textContent = t; st.className = 'uw-st ' + (ok ? 'ok' : 'bad'); };
  try { const was = localStorage.getItem(SK); if (was) { ta.value = was; say('Twoja uwaga z poprzedniego razu — popraw i wyślij, jeśli chcesz.', true); } } catch (e) { }
  const pending = () => { try { return JSON.parse(localStorage.getItem(UWAGI.key) || '[]'); } catch (e) { return []; } };
  const keep = (L) => { try { localStorage.setItem(UWAGI.key, JSON.stringify(L)); return true; } catch (e) { return false; } };
  const shot = () => { try { const c = document.getElementById('world'), s = Math.min(1, UWAGI.shotW / (c.width || 1)), o = document.createElement('canvas');
    o.width = Math.round(c.width * s); o.height = Math.round(c.height * s); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
    return o.toDataURL('image/jpeg', UWAGI.shotQ); } catch (e) { return null; } };
  const post = (p) => fetch(uwagiUrl(location), { method: 'POST', body: JSON.stringify(p), headers: { 'Content-Type': 'text/plain' } })
    .then((r) => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)));
  const send = () => { const text = ta.value.trim(); if (!text) { say('Pusto — wpisz uwagę.', false); return; }
    const p = uwagaPayload(typeof W !== 'undefined' ? W : null, S, text, (document.title.match(/v\d+/) || [null])[0]); p.shot = shot();
    btn.disabled = true; say('Wysyłam…', true);
    post(p).then(() => { sent(text); say('✓ Mam ją — dzięki! (' + new Date().toLocaleTimeString().slice(0, 5) + ') Poprawisz? Wyślij jeszcze raz.', true); })
      .catch(() => { const L = pending(); L.push(p); while (L.filter((q) => q.shot).length > UWAGI.keep) L.find((q) => q.shot).shot = null;
        ta.value = ''; say(keep(L) ? '✗ Serwer uwag nie odpowiada — zapisana w przeglądarce, wyślę przy następnym otwarciu.' : '✗ Nie wysłana i nie zapisana.', false); })
      .finally(() => { btn.disabled = false; ta.blur(); }); };
  btn.addEventListener('click', send);
  ta.addEventListener('keydown', (e) => { if (e.code === 'Escape') { ta.blur(); e.preventDefault(); }
    else if ((e.key === 'Enter' || e.code === 'Enter') && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
  if (typeof TITLE === 'object' && TITLE && TITLE.pass) TITLE.pass.add('KeyU');   // (the start screen lets U through, as scenes.js does I, R, N)
  addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat || e.code !== 'KeyU') return;
    card.hidden = false; ta.focus(); e.preventDefault(); }, true);
  const L = pending(); if (L.length) Promise.allSettled(L.map(post)).then((R) => { const left = L.filter((_, j) => R[j].status !== 'fulfilled'); keep(left);
    if (left.length < L.length) say(`✓ Wysłane zaległe uwagi: ${L.length - left.length}.`, true); });
});
