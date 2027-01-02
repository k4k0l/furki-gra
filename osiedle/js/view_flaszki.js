// @furki rank=1908 view
// furki — P6 the bottles on the roofs drawn (flaszki.js; zsz1, D744; view only: reads W, writes only this browser's own tally).
//   layer_3010_flaszki — each bottle still up there on its roof, at the roof's height: green glass with a label and a glint (at night a faint
//     shine, so a roof seen from the street shows one); a taken one is gone.
//   hud_2216_flaszki — the counter: on a roof, or for a while after a bottle, „FLASZKI 3/12” under the speedometer's place; the found ones of this
//     browser on this board (localStorage furki.flaszki.<board>, every session) as „znalezione kiedykolwiek: 5/12”.
//   hud_2389_flaszki — the legend's line with the whole map open (M): how many are left and how to get up.
const FLASZV = { pokaz: 8 * 23, klucz: 'furki.flaszki.', znane: null, ost: -1e9, n: 0 };
function flaszZnane() {   // this browser's bottles found on this board (ids), ever
  if (FLASZV.znane) return FLASZV.znane; const b = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle'; let s = [];
  try { s = JSON.parse(localStorage.getItem(FLASZV.klucz + b) || '[]'); } catch (e) { s = []; } return (FLASZV.znane = new Set(Array.isArray(s) ? s : [])); }
function flaszZapisz(i) { const Z = flaszZnane(); if (Z.has(i)) return; Z.add(i); const b = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle';
  try { localStorage.setItem(FLASZV.klucz + b, JSON.stringify([...Z])); } catch (e) { /* a private window: this session only */ } }
function layer_3010_flaszki(R) {   // the bottles left on the roofs in view
  if (typeof FLASZ !== 'object' || !FLASZ.on || !W) return; const { proj, sc, E, vx0, vx1, vy0, vy1 } = R, n = typeof decNight === 'function' ? decNight(R) : 0;
  for (const q of flaszSloty()) { if (flaszWzieta(W, q.i) != null || q.x < vx0 - 1 || q.x > vx1 + 1 || q.y < vy0 - 1 || q.y > vy1 + 1) continue;
    const [x, y] = proj(q.x, q.y, q.z), s = Math.max(3, sc * persS(E, q.z) * 0.09), t = (W.cycle + q.i * 7) % 46 < 4;
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + s * 0.3, y + s * 0.2, s * 0.55, s * 0.25, 0, 0, 6.283); g.fill();
    g.fillStyle = '#1f6b2e'; g.fillRect(x - s * 0.3, y - s * 1.1, s * 0.6, s * 1.1); g.fillRect(x - s * 0.13, y - s * 1.6, s * 0.26, s * 0.55);
    g.fillStyle = '#e8dcb0'; g.fillRect(x - s * 0.3, y - s * 0.8, s * 0.6, s * 0.35); g.fillStyle = '#c8a040'; g.fillRect(x - s * 0.15, y - s * 1.7, s * 0.3, s * 0.14);
    if (t || n > 0.3) { g.fillStyle = `rgba(220,255,200,${t ? 0.9 : 0.35 * n})`; g.beginPath(); g.arc(x - s * 0.12, y - s * 0.95, Math.max(1, s * (t ? 0.22 : 0.14)), 0, 6.283); g.fill(); } } }
function hud_2216_flaszki(c) {   // the counter while on a roof or just after a bottle
  if (typeof FLASZ !== 'object' || !FLASZ.on || !W) return; const P = VP(); if (!P) return; const L = flaszIle(); if (!L) return;
  const S = W.flaszki, mine = S && S.n ? S.n[P.id] | 0 : 0, all = S ? Object.keys(S.got).length : 0;
  if (S) for (const [i, p] of Object.entries(S.got)) if (p === P.id) flaszZapisz(+i);
  if (all !== FLASZV.n) { FLASZV.n = all; FLASZV.ost = W.cycle; } const up = P.foot && P.foot.roof; if (!up && W.cycle - FLASZV.ost > FLASZV.pokaz) return;
  const { Wd, Hd } = c, fs = Math.max(11, Math.round(Math.min(Wd, Hd) / 40)), t = `FLASZKI ${mine}/${L}${all > mine ? ` · na dachach zostało ${L - all}` : ''}`;
  const t2 = `znalezione kiedykolwiek: ${flaszZnane().size}/${L}`; g.save(); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
  const w = Math.max(g.measureText(t).width, g.measureText(t2).width * 0.8) + fs, x = 10, y = Math.round(Hd * 0.3); g.fillStyle = 'rgba(14,10,8,0.74)'; g.fillRect(x, y, w, fs * 2.4);
  g.fillStyle = '#7fe08a'; g.fillText(t, x + fs / 2, y + fs * 0.2); g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.fillStyle = '#e8c27a'; g.fillText(t2, x + fs / 2, y + fs * 1.35);
  g.restore(); }
function jak_2389_flaszki() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof FLASZ !== 'object' || !FLASZ.on || typeof W !== 'object' || !W) return null; const L = flaszIle(); if (!L) return null;
  const all = W.flaszki ? Object.keys(W.flaszki.got).length : 0;
  return { t: 'Flaszki na dachach', d: `${L - all} z ${L} czeka — wejdź po schodach przeciwpożarowych (strzałki na schodach), stań przy flaszce; `
    + `${FLASZ.odznaka} — odznaka „Dachowiec” (scenka „flaszki”)` }; }
