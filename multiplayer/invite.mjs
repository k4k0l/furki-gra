// invite.mjs — Z151 (D111): the network game's invitations without the long pastes. The host's ZAPROŚ GRACZA gives a link (the short
// code in its #j= fragment) to send to one person; the guest only opens it — the page joins by itself and shows a short answer with
// KOPIUJ ODPOWIEDŹ; the host pastes that answer (~110–170 characters instead of ~2 KB) and it is taken at once, no button. That one
// short paste stays: without a signalling service nothing else can carry the answer back (the room code, lobby.mjs, needs the relay).
// Several invitations can wait at once; an answer finds its own by the tag in it; one unanswered for 10 min expires and frees its seat.
// hostInvites and joinInvite have no DOM (the Node test drives them); wireInvites is the pages' panel (town.html, index.html).
import { localCode, readCode, applyCode, inviteTag, timers, WAIT } from './rtc.mjs';
import { inviteLink, linkCode, keptQuery, extractCode, SAY } from './sdpcode.mjs';

export const TEXT = {
  hosting: 'Masz otwarty pokój — link otwórz w innej karcie albo na innym komputerze.',
  guesting: 'Już grasz albo dołączasz — najpierw Rozłącz.',
  full: 'Pokój jest pełny (8 graczy).',
  cancelled: 'Anulowano zaproszenie.',
  gather: 'Zbieram adresy… (do 20 s)',
  local: 'Strona jest otwarta jako localhost — link nie zadziała na innym komputerze. Otwórz grę pod adresem sieciowym tego komputera albo wyślij sam kod.'
};

// The host's pending invitations by tag. `makeLink()` gives a hostPeer link (null: the room is full), `changed()` runs after every change,
// `expired(p)` when one waited WAIT.answer (its link is closed, its seat freed). The page calls `drop(link)` when a link closes.
export function hostInvites({ map, makeLink, changed = () => {}, expired = () => {} }) {
  const pending = new Map(), gone = new Map();   // tag → the invite; tag → why an answer for it is refused now
  let n = 0, anon = 0;
  const forget = (key, why) => {
    const p = pending.get(key); if (!p) return null;
    pending.delete(key); timers.clear(p.timer); gone.set(key, why); changed(); return p;
  };
  async function invite() {
    for (let k = 0; k < 4; k++) {
      const link = makeLink(); if (!link) throw new Error(TEXT.full);
      let code; try { code = await localCode(link.pc, map); } catch (err) { link.close(err.message); throw err; }
      if (link.pc.connectionState === 'closed') throw new Error(TEXT.cancelled);
      const tag = inviteTag(link.pc), key = tag === null ? -(++anon) : tag;   // (no ICE credentials: no tag — only a tagless answer finds it)
      if (pending.has(key)) { link.close(TEXT.cancelled); continue; }   // the same tag already waits (1 in 65 536): make another
      gone.delete(key);
      const p = { key, link, n: ++n, at: Date.now(), code, taken: false, timer: null };
      p.timer = timers.set(() => { if (pending.get(key) !== p) return; forget(key, SAY.expired); expired(p); link.close(SAY.expired); }, WAIT.answer);
      pending.set(key, p); changed(); return p;
    }
    throw new Error(TEXT.cancelled);
  }
  async function answer(text) {   // the guest's answer into its own invitation → that invitation
    const c = readCode(text, map);
    if (c.type !== 'answer') throw new Error(SAY.wantAnswer);
    let key = c.tag;
    if (key === null) {   // a JSON answer of a page from before Z151 has no tag: fine while only one invitation waits
      if (pending.size > 1) throw new Error(SAY.oldJson);
      key = pending.size ? [...pending.keys()][0] : undefined;
    }
    const p = pending.get(key);
    if (!p || p.taken) throw new Error((p && SAY.spent) || gone.get(key) || SAY.spent);
    p.taken = true;   // (a second paste of the same answer while this one is applied)
    try { await applyCode(p.link.pc, c); } catch (err) { p.taken = false; throw err; }
    forget(key, SAY.spent); return p;
  }
  function cancel(key) { const p = forget(key, SAY.spent); if (p) p.link.close(TEXT.cancelled); }
  return {
    invite, answer, cancel,
    cancelAll() { for (const key of [...pending.keys()]) cancel(key); },
    drop(link) { for (const [key, p] of pending) if (p.link === link) forget(key, SAY.spent); },
    get count() { return pending.size; },
    list: () => [...pending.values()]
  };
}

// The guest: the invitation into a new guestPeer link (makeLink), then this side's answer — JSON when the invitation was JSON (an
// older page reads only JSON). → { link, code }; on an error the link is closed and the error (Polish) thrown.
export async function joinInvite({ map, makeLink, c }) {
  if (c.type !== 'offer') throw new Error(SAY.wantInvite);
  const link = makeLink();
  try { await applyCode(link.pc, c); return { link, code: await localCode(link.pc, map, { json: c.json }) }; }
  catch (err) { link.close(err.message); throw err; }
}

// The pages' panel. `run(f)` is the page's own wrapper (busy buttons), `refresh()` its buttons, `hosting()` and `guesting()` its state,
// `guestLink(seated)` as for the lobby. Ids: offer, incoming, join, apply, outgoing (the probes use them too), invite-bar, invite-say,
// link-row, invite-link, copy-link, share, out-row, out-label, copy-code, copy-answer, invites, invite-warn.
export function wireInvites({ $, status, map, startHost, hostLink, guestLink, refresh, hosting, guesting, run, share = 'Wbijaj na osiedle w Furki:',
  loc = location, elsewhere = null }) {   // elsewhere(text) (Z117 slice 9): an invitation of the other map — true when the page goes there with it
  const bar = $('invite-bar'), incoming = $('incoming'), outgoing = $('outgoing'), linkField = $('invite-link'), rows = $('invites');
  let guest = '', ended = [], wait = null, pasted = false;   // guest: '' | 'joining' | 'answer' | 'seated'; ended: expired invitations' numbers
  let gathering = false, acceptedAt = -Infinity;   // (an invitation being made; when the last answer was taken)
  const tell = (t) => { $('invite-say').textContent = t; status(t); };
  const act = (f) => run(async () => { try { await f(); } catch (err) { tell(err.message); } });
  const showNewest = () => {   // the main link and code fields: the newest invitation still waiting — none: empty (never a dead one)
    if (gathering || !hosting()) return;
    const list = H.list(); if (list.some((p) => p.code === outgoing.value)) return;
    const last = list.at(-1); linkField.value = last ? inviteLink(last.code, loc) : ''; outgoing.value = last ? last.code : '';
  };
  const H = hostInvites({ map, makeLink: () => hostLink(), changed: () => { showNewest(); render(); refresh(); },
    expired: (p) => { ended.push(p.n); render(); } });
  const justTaken = (text) => !String(text || '').trim() && Date.now() - acceptedAt < 3000;   // an empty Enter or Przyjmij right after a paste

  async function copy(text, btn, field) {
    let ok = false;
    if (globalThis.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); ok = true; } catch { /* refused: the old way below */ }
    }
    if (!ok) {   // http://<LAN address> has no navigator.clipboard: a laid-out, off-screen field (not display:none — nothing copies from it)
      const t = document.createElement('textarea'); t.value = text; t.readOnly = true;
      t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(t);
      t.focus(); t.select(); t.setSelectionRange(0, text.length);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      t.remove();
    }
    if (ok) { const was = btn.textContent; btn.textContent = 'Skopiowano ✓'; setTimeout(() => { btn.textContent = was; }, 1500); }
    else if (field) { field.focus(); field.select(); tell('Zaznaczone — naciśnij Ctrl+C (⌘C).'); }
  }
  const age = (p) => { const s = Math.floor((Date.now() - p.at) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function render() {
    const host = H.count > 0, answer = guest === 'answer' || guest === 'joining';
    bar.classList.toggle('live', host || answer);
    $('link-row').hidden = !host;
    $('out-row').hidden = !(host || answer);   // (while the answer is made, its placeholder says so)
    $('copy-code').hidden = !host; $('copy-answer').hidden = host || guest !== 'answer';
    $('out-label').textContent = host ? 'albo sam kod:' : 'Twoja odpowiedź:';
    rows.replaceChildren(...H.list().map((p) => {
      const li = document.createElement('li'), c = document.createElement('button'), x = document.createElement('button');
      li.append(`Zaproszenie ${p.n} · czeka ${age(p)} `, c, ' ', x); c.textContent = 'KOPIUJ LINK'; x.textContent = 'Anuluj';
      c.onclick = () => copy(inviteLink(p.code, loc), c, linkField); x.onclick = () => H.cancel(p.key); return li;
    }), ...ended.map((k) => { const li = document.createElement('li'); li.textContent = `Zaproszenie ${k}: ${SAY.expired}`; return li; }));
  }
  setInterval(() => { if (H.count) for (const [i, p] of H.list().entries()) { const li = rows.children[i];
    if (li && li.firstChild) li.firstChild.textContent = `Zaproszenie ${p.n} · czeka ${age(p)} `; } }, 1000);   // the age, without rebuilding the buttons

  async function invite() {
    if (!hosting()) startHost();
    ended = []; linkField.value = outgoing.value = ''; tell(TEXT.gather);
    let p; gathering = true;
    try { p = await H.invite(); } finally { gathering = false; if (!p) { showNewest(); render(); } }
    const compact = !p.code.startsWith('{');
    linkField.value = inviteLink(p.code, loc); outgoing.value = p.code; render();
    tell('Wyślij ten link jednej osobie (czat, mail). Ona tylko go otwiera. Gdy odeśle odpowiedź'
      + (compact ? ` (krótki kod, ok. ${p.code.length} znaków)` : ' (długi kod JSON)') + ', wklej ją w pole niżej — przyjmę ją od razu.');
    const h = loc.hostname || '';
    $('invite-warn').hidden = !(loc.protocol === 'file:' || h === 'localhost' || /^127\./.test(h) || h === '[::1]');
    $('invite-warn').textContent = TEXT.local;
  }
  async function answer(text) {
    if (justTaken(text)) return;
    const p = await H.answer(text); acceptedAt = Date.now();
    incoming.value = ''; incoming.blur(); render();   // (the main fields: showNewest, on the change)
    tell(`Odpowiedź przyjęta — wpuszczam gościa (zaproszenie ${p.n}).` + (H.count ? ` Czekają jeszcze: ${H.count}.` : ' Możesz zaprosić następną osobę.'));
  }
  async function join(text) {
    if (hosting()) throw new Error(TEXT.hosting);
    if (guesting()) throw new Error(TEXT.guesting);
    let c; try { c = readCode(text, map); } catch (err) { if (elsewhere && elsewhere(text)) return; throw err; }
    if (c.type !== 'offer') throw new Error(SAY.wantInvite);
    guest = 'joining'; outgoing.value = ''; outgoing.placeholder = 'Przygotowuję odpowiedź… (do 20 s)'; render();
    tell('Zaproszenie od gospodarza — łączę…');
    try {
      const { code } = await joinInvite({ map, c, makeLink: () => guestLink(() => { guest = 'seated'; incoming.value = outgoing.value = '';
        render(); if (document.activeElement) document.activeElement.blur(); }) });
      if (!guesting()) { guest = ''; render(); return; }   // (Rozłącz while the addresses were gathered)
      outgoing.value = code; guest = 'answer'; incoming.value = ''; render(); $('copy-answer').focus();
      tell(`Odeślij gospodarzowi tę odpowiedź (czat, SMS) — ${code.length} znaków, przycisk KOPIUJ ODPOWIEDŹ. Gra ruszy sama, gdy ją wklei.`);
    } catch (err) { guest = ''; render(); throw err; }
    finally { outgoing.placeholder = ''; }
  }
  function handle(text, loud) {   // a pasted text: an invitation joins, an answer goes to its invitation; quiet while someone types
    if (justTaken(text)) return;
    let c; try { c = readCode(text, map); } catch (err) { if (!hosting() && elsewhere && elsewhere(text)) return; if (loud) tell(err.message); return; }
    if (c.type === 'answer') { if (hosting()) act(() => answer(text)); else if (loud) tell(SAY.wantInvite); }
    else if (hosting()) { if (loud) tell(SAY.wantAnswer); }
    else act(() => join(text));
  }
  incoming.addEventListener('paste', (e) => {
    const t = e.clipboardData && e.clipboardData.getData('text/plain');
    if (!t) { pasted = true; setTimeout(() => { pasted = false; }, 0); return; }   // (the browser pastes it: its input event comes at once, or never — an image)
    e.preventDefault(); incoming.value = t; handle(t, true);
  });
  incoming.addEventListener('input', () => {
    clearTimeout(wait);
    if (pasted) { pasted = false; handle(incoming.value, true); return; }
    wait = setTimeout(() => handle(incoming.value, false), 300);
  });
  incoming.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(wait); handle(incoming.value, true); } });
  document.addEventListener('paste', (e) => {   // Ctrl+V anywhere on the page (not into another field) while an answer or a code is awaited
    if (e.target !== document.body && e.target !== document.documentElement && !(e.target instanceof HTMLCanvasElement)) return;
    const t = e.clipboardData && e.clipboardData.getData('text/plain'), x = t ? extractCode(t) : {};
    if (x.code === undefined && x.json === undefined) return;
    e.preventDefault(); incoming.value = t; handle(t, true);
  });
  $('offer').onclick = () => act(invite);
  $('apply').onclick = () => act(() => answer(incoming.value));
  $('join').onclick = () => act(() => join(incoming.value));
  $('copy-link').onclick = () => copy(linkField.value, $('copy-link'), linkField);
  $('copy-code').onclick = () => copy(outgoing.value, $('copy-code'), outgoing);
  $('copy-answer').onclick = () => copy(outgoing.value, $('copy-answer'), outgoing);
  if (navigator.share && globalThis.isSecureContext) {
    $('share').hidden = false;
    $('share').onclick = () => navigator.share({ title: document.title, text: share, url: linkField.value }).catch(() => { /* closed: nothing to say */ });
  }
  function fromLink() {   // …#j=<code>: join, and take the code out of the address (a reload must not reuse a spent invitation)
    const code = linkCode(loc); if (!code) return;
    try { history.replaceState(null, '', loc.pathname + keptQuery(loc.search)); } catch { /* a page from a file */ }
    if (hosting()) { tell(TEXT.hosting); return; }
    act(() => join(code));
  }
  addEventListener('hashchange', fromLink);
  render(); fromLink();
  return {
    get count() { return H.count; }, render,
    drop: (link) => H.drop(link),
    cancelAll() { H.cancelAll(); ended = []; render(); },
    left() { guest = ''; render(); }   // the page's guest link closed
  };
}
