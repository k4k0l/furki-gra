// @furki rank=1945 view
// furki — Z335 „most-korek” (D346, D347): the observer's card on the screen — what the town did about your blockage, read from korek.js
// korekLog (host side, outside the step; the view only reads). Shown in the scene „most-korek” (KOREKV.on) or with ?korekpanel=1; off
// otherwise — in the game the uncle's line and the radio say it, not a table. Lines: the fact (or why there is none), the queue now and
// all who queued, who turned round, a police car stuck (chasing or not), an ambulance, the blocker gone and the queue drained.
const KOREKV = { on: typeof location === 'object' && !!location && /[?&]korekpanel=1\b/.test(location.search || '') };
function korekRows(W) {   // → the card's lines (also for a test: plain text)
  if (typeof korekLog !== 'function' || !W) return []; const L = korekLog(W), r = L[L.length - 1], s = (k) => (k / 23).toFixed(1).replace('.', ',');
  if (!r) return ['OBSERWATOR (Z335, poza krokiem symulacji)', 'Brak faktu: na moście nie stoi porzucony autobus ani ciężarówka', `z kolejką ≥ ${KOREK.min} aut.`];
  const out = ['OBSERWATOR (Z335, poza krokiem symulacji)', (r.koniec == null ? 'Fakt: ' : 'Był fakt: ') + r.fakt,
    (r.koniec == null ? `W kolejce teraz ${r.n}, najdłuższa ${r.nMax}` : `Stało w kolejce: najdłuższa ${r.nMax}`) + `, łącznie ${r.kolejka} · zawróciło: ${r.zawrocily}`
      + ` · radiowozy w korku: ${r.radiowozy}${r.radiowozy ? (r.poscig ? ' (w pościgu)' : ' (nie w pościgu)') : ''}`,
    `Karetka: ${r.karetka || 'nie było wezwania w pobliżu'}`];
  if (r.koniec != null) out.push(`Blokada zniknęła (krok ${r.koniec})` + (r.rozladowana != null ? `, kolejka rozładowana po ${s(r.rozladowana - r.koniec)} s` : ', kolejka się rozładowuje…'));
  return out; }
function drawKorek(c) {   // the card top right, under the clock
  if (!KOREKV.on || typeof W !== 'object' || !W) return; const rows = korekRows(W); if (!rows.length) return;
  const { Wd, Hd } = c, fs = Math.max(11, Wd / 95), lh = fs * 1.35; g.save(); g.font = `500 ${fs}px Inter, sans-serif`;
  const w = Math.min(Wd * 0.46, Math.max(...rows.map((t) => g.measureText(t).width)) + 20), h = lh * rows.length + 10, x = Wd - w - 10, y = Hd * 0.16;
  g.fillStyle = 'rgba(14,10,8,0.8)'; g.fillRect(x, y, w, h); g.textAlign = 'left';
  rows.forEach((t, i) => { g.fillStyle = i ? '#ffe2b0' : '#ffb347'; g.fillText(t, x + 10, y + lh * (i + 1) - 2, w - 20); }); g.restore(); }
function hud_2050_korek(c) { drawKorek(c); }   // Z335: the observer's card (the scene „most-korek”, ?korekpanel=1)
