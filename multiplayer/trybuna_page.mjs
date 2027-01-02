// trybuna_page.mjs — Z311 „Trybuna” (ztrybuna, D416–D420): the network page's stand. Three ways to watch, one panel and one camera:
//   'widz'   — a spectator of a real room: „Oglądaj” on the start panel (or a link with ?widz=1) — the page joins with the link or the room code,
//              its answer marked WIDZ: (session.mjs: no seat, frames of the player it follows, read-only chat);
//   'demo'   — ?trybuna=demo (the scene „trybuna”): a room of two bots on this page, a scripted tape (rain, a truce, sun), nobody to invite;
//   'replay' — a match's record (the host's or a spectator's „Zapisz mecz”) played here with no network and no model, to the host's recHash.
// Keys: 1–8 the camera behind that player (or a click on his row), 0 or V — the free camera (arrows / WASD move it), Z — the record.
// The host gets a bar under the picture: how many watch, „Zapisz mecz”, „LINK DLA WIDZA”. Text only through textContent.
import { Room, TICK_MS } from './room.mjs';
import { WIDZ, watchState, watchFrame, watchSet, tbFor, recordMatch, readRecord, replayMatch, recordSwitches } from './trybuna.mjs';
const SAY = {
  keys: '1–8 kamera za graczem (albo klik w wiersz) · 0 / V wolna kamera (strzałki, WASD) · Z zapis meczu · '
    + (typeof TGLOS === 'object' && TGLOS.on ? 'T — głos z trybuny (raz na 20 s; mistrz gry słyszy i szydzi, ale nie słucha)' : 'czat tylko do czytania (D416)'),   // v285g (D3019)
  host: (n) => `Trybuna: ${n} ${n === 1 ? 'widz' : 'widzów'} (do ${WIDZ.max}; nie zajmują miejsc graczy). Widz klika „Oglądaj” i wkleja link albo kod pokoju.`,
  noRec: 'Gospodarz nie ma zapisu tego meczu (starsza wersja albo mecz bez gospodarza).',
  recOften: 'Gospodarz wysyła zapis meczu najwyżej co 5 s jednemu widzowi — spróbuj za chwilę.',
  recBig: 'Zapis meczu jest za duży na łącze (ponad ~768 KB, czyli ponad ~20 minut gry) — gospodarz może go zapisać u siebie: „Zapisz mecz” pod jego obrazem.',
  readOnly: 'Widz czyta czat, pisać nie może (D416) — krzycz z trybuny w realu.',
  replayEnd: (h, ok) => `Koniec zapisu. Ślad ${h} — ${ok ? 'zgodny z gospodarzem: to był dokładnie ten mecz' : 'NIEZGODNY z gospodarzem (inna wersja gry?)'}.`,
  demo: 'Trybuna (scenka): dwa boty biją się o miasto, mistrz gry puszcza deszcz, rozejm i słońce z Taśmy. Patrzysz bez auta.' };
const NAMES = { 'weather.set': 'pogoda', 'event.spawn': 'zdarzenie', truce: 'rozejm', 'poll.open': 'ankieta', 'poll.close': 'wynik ankiety',
  'scen.start': 'scenariusz', 'scen.stop': 'koniec scenariusza', 'mg.glos': 'mistrz gry mówi', 'mg.scen': 'scenariusz mistrza',
  'kron.odznaka': 'odznaka', 'mg.sms': 'SMS wujka', 'kron.wpis': 'wpis do kroniki' };   // M9 (zkron, D683): the chronicle's commands — a badge on the stand (P7)
const STORE = 'furki.trybuna.rec';
const eyeOf = ([x, y]) => ({ id: -1, foot: { x, y, heading: 0, walking: false, down: 0, fall: { h: 0, t: 0, T: 1 } }, cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 },
  inv: { pistol: 0, mg: 0, rocket: 0, flame: 0 }, weapon: null, hp: 100, wanted: 0 });   // the free camera as a viewer (render.js draw): nobody
// (fall: view_actors draws no body for him; the frame is drawn bare — no HUD of a „you”: the panel and the line on the picture say whom you watch)
const WEAP = { pistol: 'pistolet', mg: 'karabin', rocket: 'rakiety', flame: 'miotacz' };
const clock = (c) => { const s = Math.floor((c || 0) / 23); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function save(name, R) { const a = document.createElement('a'); a.download = name; a.href = URL.createObjectURL(new Blob([JSON.stringify(R)], { type: 'application/json' })); a.click(); }

export function wireTrybuna({ $, status, Q, MAP, createTown, guestWorld, applyView, Smoother, mapUrl }) {
  const TB = { mode: null, want: Q.get('widz') === '1', n: 0, follow: null, at: null, rows: [], tape: new Map(), log: [], el: null, guest: null,
    room: null, town: null, w: null, rec: null, play: null, smooth: null, shown: -1, stepAt: 0, sent: 0, keys: new Set(), hostRec: null, ended: false };
  // ---- the panel
  const place = (el) => { const at = $('tb-miejsce') || $('world'); at.parentNode.insertBefore(el, at.nextSibling); };   // Z433: in the drawer (town.html), else after the picture
  function build() {
    if (TB.el) return; const P = document.createElement('section'); P.id = 'trybuna'; P.setAttribute('aria-label', 'Trybuna widza');
    P.style.cssText = 'border:2px solid #ffb347;background:#1b140d;padding:.4rem .7rem;margin:.5rem 0;font-size:14px';
    const h = document.createElement('p'), k = document.createElement('p'), t = document.createElement('table'), lg = document.createElement('ol'), bar = document.createElement('p');
    h.style.cssText = 'margin:.2rem 0;font-weight:700;color:#ffb347'; k.style.cssText = 'margin:.2rem 0;color:#c9b89c;font-size:12px'; k.textContent = SAY.keys;
    t.style.cssText = 'width:100%;border-collapse:collapse;font:13px ui-monospace,monospace'; lg.style.cssText = 'margin:.3rem 0;padding-left:1.4rem;font:12px ui-monospace,monospace;'
      + 'max-height:9.5rem;overflow:auto;color:#e8dcc4';
    const free = document.createElement('button'), rec = document.createElement('button'), load = document.createElement('button'), file = document.createElement('input');
    free.textContent = 'Wolna kamera (0)'; rec.textContent = 'Zapisz mecz (Z)'; load.textContent = 'Wczytaj zapis meczu';
    file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true;
    free.onclick = () => freeCam(); rec.onclick = () => saveRec(); load.onclick = () => file.click();
    file.onchange = async () => { const f = file.files && file.files[0]; if (f) openRec(await f.text()); file.value = ''; };
    bar.append(free, ' ', rec, ' ', load, file); P.append(h, k, t, lg, bar);
    place(P); TB.el = { P, h, t, lg, rec };
  }
  function draw() {   // the panel's text, a few times a second
    if (!TB.el) return; const { h, t, lg } = TB.el, who = TB.at ? 'wolna kamera' : (TB.rows.find((r) => r[0] === TB.follow) || [])[1] || name(TB.follow);
    h.textContent = `TRYBUNA · ${TB.mode === 'replay' ? `zapis meczu ${TB.play ? `${clock(TB.play.k)} / ${clock(TB.play.n)}` : ''}` : TB.mode === 'demo' ? 'scenka z botami' : 'na żywo'}`
      + ` · oglądasz: ${who}`;
    const head = ['', 'gracz', 'pkt', 'zabici', 'kasa', 'hp', '★', 'broń', ''], tr = (cells, me, id) => { const r = document.createElement('tr');
      for (const c of cells) { const d = document.createElement(id == null ? 'th' : 'td'); d.textContent = c; d.style.cssText = 'padding:1px 6px;text-align:left'; r.append(d); }
      if (me) r.style.background = '#4a3520'; if (id != null) { r.style.cursor = 'pointer'; r.onclick = () => follow(id); } return r; };
    t.replaceChildren(tr(head, false, null), ...TB.rows.map((r, i) => tr([String(i + 1), r[1] || name(r[0]), r[2], r[3], r[4], r[5], '★'.repeat(Math.min(6, r[6])) || '–',
      `${r[8][0]}/${r[8][1]}/${r[8][2]}/${r[8][3]}`, [(r[7] & 1) && 'NIE ŻYJE', (r[7] & 2) && 'SKUTY', (r[7] & 4) && 'BOT',
      TB.oz && TB.oz[r[0]] && `★ ${TB.oz[r[0]].join(', ')}`].filter(Boolean).join(' ')], !TB.at && r[0] === TB.follow, r[0])));
    const L = [...TB.tape.values()].sort((a, b) => a[0] - b[0]).slice(-12).map((e) => `${clock(e[1])} ${e[2]}: ${NAMES[e[3]] || e[3]} ${e[6] !== '{}' ? e[6] : ''} — ${e[4] ? 'ok' : e[5]}`);
    const rows = [...TB.log.slice(-6), ...L].map((s) => { const li = document.createElement('li'); li.textContent = s; return li; });
    if (!rows.length) { const li = document.createElement('li'); li.textContent = 'Taśma pusta — mistrz gry jeszcze nic nie puścił.'; rows.push(li); }
    lg.replaceChildren(...rows);
  }
  const name = (id) => (id == null ? '–' : id === 1 ? 'gospodarz' : `gracz ${id}`);
  function take(tb) { if (!tb) return; if (tb.pl) TB.rows = tb.pl; if (tb.oz) TB.oz = tb.oz;   // (Z416: the badges)
    if (tb.tp) for (const e of tb.tp) TB.tape.set(e[0], e); }
  // ---- the camera
  function follow(id) { TB.at = null; TB.follow = id; if (TB.mode === 'widz' && TB.guest) TB.guest.watch({ follow: id }); else if (TB.w) watchSet(TB.room, TB.w, { follow: id }); draw(); }
  function freeCam() { const P = viewer(); const p = P ? (P.foot || (P.car && P.car.st)) : null; TB.at = p ? [p.x, p.y] : [WW / 2, WH / 2]; send(true); draw(); }
  function send(now) { if (!TB.at) return; if (TB.mode === 'widz' && TB.guest) { if (now || ++TB.sent % 4 === 0) TB.guest.watch({ at: TB.at }); }
    else if (TB.w) watchSet(TB.room, TB.w, { at: TB.at }); }
  function viewer() { if (TB.at) return eyeOf(TB.at); return W && W.players.find((P) => P.id === TB.follow) || null; }
  addEventListener('keydown', (e) => { if (!TB.mode || e.target.matches('textarea, input')) return; const d = /^Digit([0-9])$/.exec(e.code);
    if (d && d[1] !== '0') { const r = TB.rows[+d[1] - 1]; if (r) follow(r[0]); e.preventDefault(); return; }
    if (e.code === 'Digit0' || e.code === 'KeyV') { freeCam(); e.preventDefault(); return; }
    if (e.code === 'KeyZ') { saveRec(); e.preventDefault(); return; }
    if (/^(Arrow|Key[WASD]$)/.test(e.code)) { TB.keys.add(e.code); e.preventDefault(); } });
  addEventListener('keyup', (e) => TB.keys.delete(e.code)); addEventListener('blur', () => TB.keys.clear());
  function pan() { if (!TB.at || !TB.keys.size) return; const k = TB.keys, v = 0.45;
    const dx = (k.has('ArrowRight') || k.has('KeyD') ? v : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? v : 0);
    const dy = (k.has('ArrowUp') || k.has('KeyW') ? v : 0) - (k.has('ArrowDown') || k.has('KeyS') ? v : 0);
    if (dx || dy) { TB.at = [Math.min(WW, Math.max(0, TB.at[0] + dx)), Math.min(WH, Math.max(0, TB.at[1] + dy))]; send(false); } }
  // ---- the record
  function saveRec() {
    if (TB.mode === 'widz' && TB.guest) { status('Proszę gospodarza o zapis meczu…'); TB.guest.askRec(); return; }
    const R = TB.rec ? TB.rec.done() : TB.hostRec ? TB.hostRec.done() : null; if (!R) { status(SAY.noRec); return; }
    save(`furki-mecz-${R.map || 'mapa'}-${R.c1}.json`, R); status(`Zapisano mecz: ${R.n} kroków, ${R.cmds.length} komend Taśmy — „Wczytaj zapis meczu” odtworzy go bez sieci.`); }
  function gotRec(p) { if (!p || !p.rec) { status(SAY[p && p.why === 'czesto' ? 'recOften' : p && p.why === 'duzy' ? 'recBig' : 'noRec']); return; } save(`furki-mecz-${p.rec.map || 'mapa'}-${p.rec.c1}.json`, p.rec);
    status(`Zapisano mecz od gospodarza: ${p.rec.n} kroków. „Wczytaj zapis meczu” (tu albo w innym oknie) odtworzy go bez sieci.`); }
  function openRec(text, moved = false) { let R; try { R = readRecord(text); } catch (err) { status(err.message); return; }   // moved: this page is the one it went to
    const other = !!R.map && R.map !== MAP, base = other ? mapUrl(R.map, location) : location.href;
    if (!base || (moved && other)) { build(); status(`Zapis meczu z mapy „${R.map}”, której ta strona nie wczyta.`); return; }
    const sw = recordSwitches(R, { href: base }); if (moved && sw) { build(); status(sw.text); return; }   // (review: its switches too; went there once — no loop)
    if (other || sw) { try { sessionStorage.setItem(STORE, JSON.stringify(R)); } catch (e) { status('Zapis za duży, by przenieść go na inną stronę gry.'); return; }
      const u = new URL(sw ? sw.url : base); u.searchParams.set('replay', '1'); globalThis.wyjIdz?.(); location.href = u.href; return; }
    startReplay(R); }
  function startReplay(R) { build(); let play; try { play = replayMatch(R, createTown); } catch (err) { status(err.message); return; }
    TB.mode = 'replay'; TB.play = play; TB.R = R; W = TB.play.W; TB.room = { game: TB.play.T, tick: 0 };
    TB.w = watchState(TB.room); TB.tape.clear(); TB.log = []; TB.ended = false; TB.follow = null; TB.at = null; TB.stepAt = performance.now();
    status(`Odtwarzam mecz bez sieci: ${R.n} kroków (${clock(R.n)}), ${R.cmds.length} komend Taśmy. 1–8 kamera, 0 wolna.`); }
  // ---- the modes
  function startDemo() { build(); TB.mode = 'demo'; const o = { police: 'mild', ...(typeof POGLOS === 'object' && POGLOS.draw ? { pogSeed: POGLOS.draw() | 0 } : {}) };   // Z393 (D762): its own weather, in its record
    TB.town = createTown(7, o); TB.rec = recordMatch(TB.town, { seed: 7, map: MAP, opts: o });
    TB.room = new Room(TB.town, 8); TB.town.addBot(); TB.town.addBot(); W = TB.town.world; TB.w = watchState(TB.room); TB.stepAt = performance.now(); status(SAY.demo); }
  const DEMO = [[5 * 23, 'weather.set', { w: 'deszcz' }], [25 * 23, 'truce', { ttl: 15 }], [50 * 23, 'weather.set', { w: 'slonce' }]];   // the scripted tape
  TB.update = (steps, guest) => {
    pan();
    if (TB.mode === 'widz') { const f = guest && guest.replica.current; TB.guest = guest; if (!f || f.tick === TB.shown) return; const now = performance.now(); TB.shown = f.tick;
      if (!W || W.seed !== f.world.s) { W = guestWorld(f.world.s); W.seed = f.world.s; TB.smooth = new Smoother(); }
      applyView(W, f.world, f.widz > 0 ? f.widz : null); TB.smooth.push(f, now); take(f.tb); guest.replica.heard.length = 0;
      if (TB.follow == null && f.widz > 0) TB.follow = f.widz; return; }
    for (let i = 0; i < steps; i++) { if (TB.mode === 'replay' && TB.play.k >= TB.play.n) break; prevPose = pose(); keepPose(W);
      if (TB.mode === 'demo') { for (const [c, op, a] of DEMO) if (TB.town.world.cycle === c) tapeSend(TB.town.world, op, a, 'auto'); TB.room.step(); }
      else { const k = TB.play.k; TB.play.step(); TB.room.tick = TB.play.k; for (const L of TB.play.czat(k)) TB.log.push(`${clock(L[0])} ${L[2] || L[1]}: ${L[3]}`); } }
    TB.stepAt = performance.now(); take(tbFor(W, TB.w)); if (TB.follow == null && W.players.length) TB.follow = W.players[0].id;
    if (TB.w && !TB.at) TB.w.follow = TB.follow;
    if (TB.mode === 'replay' && TB.play.k >= TB.play.n && !TB.ended) { TB.ended = true; const h = recHash(W); status(SAY.replayEnd(h, h === TB.R.hash)); } };
  TB.paint = (now) => { if (!W) return; const me = viewer(); if (!me) return; if (++TB.t % 8 === 0) draw();
    if (TB.mode === 'widz') { const put = TB.smooth ? TB.smooth.apply(W, now, null, null) : () => {}; window.RUMBLE_T = () => now / TICK_MS; try { draw0(1, me); } finally { put(); } }
    else { window.RUMBLE_T = null; draw0(Math.min(1, Math.max(0, (now - TB.stepAt) / TICK_MS)), me); }
    line(me); };
  TB.t = 0; const draw0 = (a, me) => globalThis.drawFrame(a, me, null, true);   // (bare: the HUD is a player's — „TY”, his stamina; the stand has its own)
  function line(me) {   // the stand's line on the picture: whom you watch, his health, stars and weapon — or the free camera's keys
    const c = $('world'), x = c.getContext('2d'), r = TB.rows.find((q) => q[0] === me.id), fs = Math.max(13, Math.round(c.width / 55));
    const t = TB.at ? 'TRYBUNA · wolna kamera — strzałki / WASD; 1–8 wraca za gracza'
      : `TRYBUNA · oglądasz: ${(r && r[1]) || name(me.id)} · hp ${r ? r[5] : Math.round(me.hp || 0)}${r && r[6] ? ' · ' + '★'.repeat(Math.min(6, r[6])) : ''}`
        + ` · ${me.weapon ? WEAP[me.weapon] || me.weapon : 'pięści'}${r && r[7] & 1 ? ' · NIE ŻYJE' : ''}`;
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = `700 ${fs}px Inter, sans-serif`; x.textAlign = 'left'; x.lineWidth = 4; x.strokeStyle = 'rgba(14,10,8,0.9)';
    x.fillStyle = '#ffb347'; x.strokeText(t, 12, fs * 1.5); x.fillText(t, 12, fs * 1.5); x.restore(); }
  // ---- the host and the guest's links
  TB.host = (town, meta) => { TB.hostRec = recordMatch(town, meta); hostBar(); };
  TB.hostHooks = () => ({ widzOk: () => TB.n < WIDZ.max, widz: (l, d) => { TB.n += d; hostBar(); }, recFor: () => (TB.hostRec ? TB.hostRec.done() : null) });
  TB.guestHooks = () => ({ widz: true, rec: gotRec });
  TB.seated = (guest) => { TB.guest = guest; TB.mode = 'widz'; build(); status('Oglądasz mecz z trybuny: bez auta, nikt Cię nie widzi. ' + SAY.keys); };
  TB.readOnly = () => status(SAY.readOnly);
  function hostBar() { let b = $('tb-host'); if (!b) { b = document.createElement('p'); b.id = 'tb-host'; b.style.cssText = 'margin:.3rem 0;font-size:14px;color:#ffcf8a';
      const t = document.createElement('span'), s = document.createElement('button'), l = document.createElement('button'); t.id = 'tb-host-say';
      s.textContent = 'Zapisz mecz'; s.onclick = () => saveRec(); l.textContent = 'LINK DLA WIDZA'; l.title = 'Najnowsze zaproszenie jako link dla widza (?widz=1)';
      l.onclick = () => { const v = $('invite-link') && $('invite-link').value; if (!v) { status('Najpierw ZAPROŚ GRACZA — link dla widza to to samo zaproszenie z ?widz=1.'); return; }
        const u = new URL(v); u.searchParams.set('widz', '1'); $('invite-link').value = u.href;
        status('Link dla widza w polu linku (KOPIUJ LINK). Jego odpowiedź zacznie się od WIDZ:.'); };
      b.append(t, ' ', s, ' ', l); place(b); }
    $('tb-host-say').textContent = SAY.host(TB.n) + ' '; }
  if (Q.get('test')) window.__TB = TB;   // (the probes: experiments/ztrybuna_probe.mjs)
  if (Q.get('trybuna') === 'demo') queueMicrotask(startDemo);
  else if (Q.get('replay') === '1') { let R = null; try { R = sessionStorage.getItem(STORE); sessionStorage.removeItem(STORE); } catch (e) { R = null; }
    if (R) queueMicrotask(() => openRec(R, true));
    else queueMicrotask(() => { build(); status('Zapis meczu: „Wczytaj zapis meczu” pod obrazem — plik z „Zapisz mecz” gospodarza albo widza.'); }); }
  return TB;
}
