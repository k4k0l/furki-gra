// @furki rank=2069 view
// view_kolejka.js — zsprawdz (D1255; Michał 28.12 22:44: „Mam nadzieję, że tryb »odpalania zakolejkowanych rzeczy do sprawdzenia w miejscu na planszy
// z miejscem na komentarz« jeszcze działa! Tylko w takim trybie sprawdzę te 40 zgłoszeń i ile tylko zdołam do 306”). The queue „Lista na nowy
// rok” in the game, only with ?kolejka=nowyrok (opened from sceny.html?kolejka=nowyrok, js/werdykty.js, which keeps the list in this
// browser): a small bar at the top — ◀ the previous · Zn n/40 (after the 40: n/all) · the next ▶ (P and N too), OK and „nie gra”. A verdict is
// saved by the remarks server like a remark (uwagi.js uwagiSend → uwagi_server.mjs): kind 'werdykty' with the scene, its Z numbers, the item's Z,
// its place, what is in the remark box as the note, the picture with „nie gra” — experiments/apply_werdykty.mjs reads it. Then the next item. An
// item with a scene: its card (scenes2.js) gets the queue's line; without one: a card of its own (I hides it, U the remark box). The place in
// the queue and the verdicts stay in the browser (localStorage). Nothing of it without ?kolejka.
const KOLEJKA = { on: false, key: 'furki.kolejka.nowyrok', stan: 'furki.kolejka.nowyrok.stan', Q: null, k: 0, it: null, go: null, extra: () => ({}) };
function kolejkaLabel(Q, k) { return `${k}/${k <= Q.top ? Q.top : Q.items.length}`; }   // n/40, then n/all
function kolejkaWerdykt(base, Q, k, S, v, note) {   // → the verdict as the server saves it (base: uwagaPayload of the place)
  const it = Q.items[k - 1], n = String(note || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  return { ...base, kind: 'werdykty', scena: it.sc, zg: S && S.zg ? S.zg : [it.z], z: it.z, kolejka: 'nowyrok', k, n: Q.items.length,
    text: `WERDYKT ${it.z} ${v === 'ok' ? 'OK' : 'NIE GRA'}${n ? ' — ' + n : ''}`, verdicts: [{ z: it.z, v, note: n }] }; }
function kolejkaLoad(get) {   // → {Q, st} from the browser (get: localStorage.getItem); Q null when it holds no queue
  let Q = null, st = null; try { Q = JSON.parse(get(KOLEJKA.key) || 'null'); } catch (e) { Q = null; }
  try { st = JSON.parse(get(KOLEJKA.stan) || 'null'); } catch (e) { st = null; }
  if (!Q || !Array.isArray(Q.items) || !Q.items.length) Q = null;
  return { Q, st: { k: st && Number.isInteger(st.k) ? st.k : 0, v: st && st.v && typeof st.v === 'object' ? st.v : {} } }; }
(typeof afterScripts === 'function' ? afterScripts : (f) => f())(() => {   // after scenes2.js made the scene's card and uwagi.js its box
  if (typeof document === 'undefined' || typeof location === 'undefined' || !document.getElementById('world')) return;
  const q = new URLSearchParams(location.search); if (q.get('kolejka') !== 'nowyrok') return;
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, { Q, st } = kolejkaLoad(ls);
  const css = document.createElement('style'); css.textContent = '#kolejka-bar { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 80; display: flex;'
    + ' gap: 6px; align-items: center; padding: 5px 8px; border-radius: 6px; background: rgba(22,13,6,0.9); border: 1px solid rgba(255,179,71,0.35);'
    + ' font: 500 12px/1.2 var(--mono, monospace); color: #ffe1a8; } #kolejka-bar button { font: 600 12px/1 var(--mono, monospace); padding: 5px 9px;'
    + ' border-radius: 4px; border: 0; cursor: pointer; background: rgba(255,255,255,0.12); color: #ffe1a8; } #kolejka-bar button:disabled { opacity: .35; cursor: default; }'
    + ' #kolejka-bar .ok { background: #2f7d32; color: #fff; } #kolejka-bar .nie { background: #b3261e; color: #fff; } #kolejka-bar .st { color: #9be39b; }'
    + ' #kolejka-bar .st.bad { color: #ff9a8a; } #scena-card .kq { margin: 0 0 5px; color: #ffe1a8; } #scena-card .kq i { color: #c9a77a; }';
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'kolejka-bar'; bar.setAttribute('role', 'toolbar'); document.body.appendChild(bar);
  if (!Q) { bar.innerHTML = 'Kolejka: otwórz <a href="sceny.html?kolejka=nowyrok" style="color:#ffb347">sceny.html?kolejka=nowyrok</a>'; return; }
  const k = Math.min(Math.max(1, +q.get('k') || 1), Q.items.length), it = Q.items[k - 1], n = Q.items.length;
  const S = it.sc && typeof SCENY !== 'undefined' ? SCENY.find((T) => T.id === it.sc) || null : null;
  Object.assign(KOLEJKA, { on: true, Q, k, it, extra: () => ({ z: it.z, kolejka: 'nowyrok', k }) });
  const save = (v) => { try { localStorage.setItem(KOLEJKA.stan, JSON.stringify({ k, v: { ...st.v, ...v } })); } catch (e) { /* a private window */ } };
  save({});
  const go = (d) => { const j = k + d; if (j >= 1 && j <= n) location.href = Q.items[j - 1].href; }; KOLEJKA.go = go;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const prev = el('button', 'prev', '◀'), lab = el('span', 'n', `${it.z} · ${kolejkaLabel(Q, k)}`), next = el('button', 'next', '▶');
  const ok = el('button', 'ok', 'OK'), nie = el('button', 'nie', 'nie gra'), stt = el('span', 'st', st.v[it.z] ? `było: ${st.v[it.z] === 'ok' ? 'OK' : 'nie gra'}` : '');
  prev.title = 'poprzednie (P)'; next.title = 'następne (N)'; ok.title = 'działa — zapisz i dalej'; nie.title = 'nie działa — zapisz (z uwagą z pola U i zrzutem) i dalej';
  prev.disabled = k <= 1; next.disabled = k >= n; for (const b of [prev, next, ok, nie]) b.type = 'button';
  prev.onclick = () => go(-1); next.onclick = () => go(1); bar.append(prev, lab, next, ok, nie, stt);
  let card = document.getElementById('scena-card'), box = null;
  const line = el('div', 'kq'); line.append(el('b', null, it.z), document.createTextNode(` — ${it.co} `), ...(it.w ? [el('i', null, `„${it.w}”`)] : []));   // (no quote in the public copy: ze2 T9 empties "w")
  if (card && S) card.insertBefore(line, card.firstChild);
  else { card = el('div'); card.id = 'scena-card'; card.setAttribute('role', 'note'); document.body.appendChild(card);
    card.append(el('div', 't', `Lista na nowy rok · ${kolejkaLabel(Q, k)} · bez scenki`), line);
    const kk = el('div', 'k'); kk.innerHTML = '<kbd>I</kbd> schowaj / pokaż · <kbd>U</kbd> uwaga · <kbd>N</kbd> następne · <kbd>P</kbd> poprzednie · <a href="sceny.html">lista</a>';
    card.appendChild(kk);
    if (typeof uwagiBox === 'function') box = uwagiBox(card, { id: null, zg: [it.z], title: it.z }, KOLEJKA.extra);
    if (typeof TITLE === 'object' && TITLE && TITLE.pass) for (const c of ['KeyI', 'KeyU', 'KeyN', 'KeyP']) TITLE.pass.add(c);
    addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat) return;
      if (e.code === 'KeyI') card.hidden = !card.hidden; else if (e.code === 'KeyN') go(1);
      else if (e.code === 'KeyP') { e.stopImmediatePropagation(); go(-1); }
      else if (e.code === 'KeyU' && box) { card.hidden = false; box.ta.focus(); }
      else return; e.preventDefault(); }, true); }   // (P is not the pause here: captured before ui.js, as scenes2.js does in a scene)
  const verdict = (v) => { if (typeof uwagiSend !== 'function' || typeof uwagaPayload !== 'function') return;
    const ta = document.getElementById('uwaga'), note = ta ? ta.value : '', W0 = typeof W !== 'undefined' ? W : null;
    const p = kolejkaWerdykt(uwagaPayload(W0, S || { id: null, zg: [it.z] }, 'werdykt', (document.title.match(/v\d+/) || [null])[0]), Q, k, S, v, note);
    if (v === 'nie' && typeof uwagiShot === 'function') p.shot = uwagiShot();
    ok.disabled = nie.disabled = true; stt.className = 'st'; stt.textContent = 'zapisuję…';
    uwagiSend(p).then((got) => { if (got === null) { stt.className = 'st bad'; stt.textContent = '✗ nie zapisane'; ok.disabled = nie.disabled = false; return; }
      save({ [it.z]: v }); stt.className = got ? 'st' : 'st bad'; stt.textContent = got ? '✓ zapisane' : '✗ serwer uwag nie odpowiada — czeka w przeglądarce';
      if (k < n) setTimeout(() => go(1), got ? 500 : 1500); else stt.textContent += ' · koniec kolejki'; }); };
  ok.onclick = () => verdict('ok'); nie.onclick = () => verdict('nie');
});
