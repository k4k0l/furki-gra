// graj_page.mjs — zinternet (Z462, D945): the network page when it comes from the session server (tools/graj/graj.mjs; /graj.json, rura.mjs).
// The host's page (#gospodarz, opened by graj.mjs, or the public address with ?gosp=) opens its room by itself; once the relay gives the code
// the page shows the LINK to send — the public https one (else the house's) with /k/CODE, which opens the game and joins at once — with
// KOPIUJ and a QR code (qr.mjs) beside the code; the house's link under it when both exist. A guest's page from the session server has
// no UTWÓRZ POKÓJ (only the host may open a room there); the host's page tells the server every minute it is still there (graj.mjs ends
// 30 min after it went). No server: wireGraj is not called and the page is as before. DOM ids in town.html (#graj-row).
// Skeptics 27.12: the link only once the public address answers (czeka); the room reopened by itself when the relay's limits end it; the
// manual invitations hidden on these pages; the house's link said to need the firewall's yes.
import { drawQr } from './qr.mjs'; import { grajInfo } from './rura.mjs';

export const SAY = {
  link: (c) => `Pokój otwarty, kod ${c}. Wyślij znajomym link (KOPIUJ) — klikają i grają, bez wpisywania kodu.`,
  wait: (c) => `Pokój otwarty, kod ${c}. Link dla znajomych pokażę, gdy adres zacznie działać (zwykle do minuty) — nie wysyłaj go wcześniej.`,
  waiting: 'Czekam, aż adres dla znajomych zacznie działać (zwykle do minuty)…',
  lan: (l) => `w tym samym domu (szybciej): ${l} — gdy się nie otwiera (zapora komputera), użyj linku wyżej`,
  copied: 'Skopiowane — wklej znajomym w czacie.', noCopy: 'Zaznacz link i skopiuj go (Ctrl+C).'
};
export const AGAIN = [500, 3000, 10000, 30000, 60000];   // the room reopened after it ended: these waits, one more each failure in a row; then given up
const loopback = (o) => /^https?:\/\/(localhost|127\.|\[::1\])/.test(String(o || ''));
export function grajLink(info, code, origin) {   // the link a friend opens: the public address first, else the house's, else this page's own (never a
  // loopback one: no friend can open it — then '')
  const base = (info && (info.publiczny || info.lan)) || (loopback(origin) ? '' : origin); return base ? `${base}/k/${code}` : '';
}
// The page from the session server: body.graj (town.html hides the manual invitations — the link replaces them, and from here they would
// get neither the pipe nor a TURN server), body.graj-host on the host's page (Załóż pokój opens the room); the room's link row; the public
// address awaited (info.czeka: /graj.json asked every 3 s until it answers, then the link and the QR appear); the room opened again when it
// ends (again). D = document (the tests pass a stand-in).
export function wireGraj({ $, info, status, loc = location, every = 60e3, soon = 3000, get = globalThis.fetch, D = globalThis.document }) {
  let link = '', code = null, fails = 0;
  const row = $('graj-row'), gosp = new URLSearchParams(loc.search || '').get('gosp');
  const auto = !!info.gospodarz && loc.hash === '#gospodarz';
  if (auto) { try { history.replaceState(null, '', loc.pathname + loc.search); } catch { /* a page from a file */ } }
  if (D && D.body) { D.body.classList.add('graj'); if (info.gospodarz) D.body.classList.add('graj-host'); }
  if (!info.gospodarz) { const b = $('room-new'); if (b) { b.hidden = true; b.title = 'Pokój zakłada gospodarz (ten, kto uruchomił grę).'; } }
  const copy = $('graj-copy');
  if (copy) copy.onclick = async () => { const i = $('graj-link'); if (!link) return;
    try { await navigator.clipboard.writeText(link); status(SAY.copied); } catch { if (i) { i.focus(); i.select(); } status(SAY.noCopy); } };
  function draw(say) {   // the row for the current code and info; say: the status line too
    if (!row) return;
    if (!code) { row.hidden = true; link = ''; return; }
    const waiting = !!info.czeka && !info.publiczny;
    link = waiting ? '' : grajLink(info, code, loc.origin);
    const i = $('graj-link'); if (i) { i.value = link; i.placeholder = waiting ? SAY.waiting : ''; }
    if (copy) copy.disabled = !link;
    const lan = $('graj-lan'); if (lan) { const l = info.lan && info.lan !== (link && link.slice(0, info.lan.length)) ? `${info.lan}/k/${code}` : '';
      lan.textContent = l ? SAY.lan(l) : ''; lan.hidden = !l; }
    const qr = $('graj-qr'); if (qr) qr.hidden = !link || !drawQr(qr, link, 200);
    row.hidden = !link && !waiting;
    if (say) status(waiting ? SAY.wait(code) : link ? SAY.link(code) : `Pokój otwarty, kod ${code}.`);
  }
  async function ask() {   // /graj.json again: the host is still here (the server's 30 min), and what it says now
    const j = await grajInfo(loc, get, 5000, gosp); if (!j) return;
    const was = !!info.czeka && !info.publiczny; info.publiczny = j.publiczny; info.czeka = j.czeka; info.lan = j.lan;
    const now = !!info.czeka && !info.publiczny; draw(was && !now);
  }
  if (info.gospodarz && (every > 0 || soon > 0)) {
    const tick = () => { const t = info.czeka && !info.publiczny ? soon : every; if (!(t > 0)) return; setTimeout(async () => { await ask(); tick(); }, t); };
    tick(); }
  return {
    auto,
    onCode(c) {   // the relay's room code (null: the room ended for good)
      const fresh = c !== code; code = c || null; if (c) fails = 0; draw(fresh && !!c);
    },
    again(text) {   // the room ended (or would not open): ms until it is opened again, or null — given up (the page says why and UTWÓRZ POKÓJ)
      if (!info.gospodarz || fails >= AGAIN.length) return null;
      return AGAIN[fails++];
    },
    get link() { return link; }
  };
}
