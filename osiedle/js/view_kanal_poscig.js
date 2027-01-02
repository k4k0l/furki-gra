// @furki rank=1595 view
// furki — v285e (D2982–D2983; Z293 „pościg pod ziemią”): the officers who followed you down (kanal_poscig.js W.sewer.chase — the host's, or the guest's
// copy from the sewer's frame) drawn underground over the dark: each a dark-blue figure with a cap and the yellow cone of his flashlight along the
// way he faces (brighter when he has you in it — then a red „!” over him). Drawn only for a viewer underground, by view_sewer.js drawSewer over
// its dark and under its bar; on the street nothing. View layer: nothing here is read by the step.
function drawSewerChase(R) {
  const P = VP(); if (typeof SEWCH === 'undefined' || !P.foot || !P.foot.sewer || !W.sewer) return;
  const { X, Y, sc } = R;
  for (const p of W.peds) { if (p.mode !== 'kanalwlaz') continue;   // v285e (D2986): one on a ladder over you — he comes down its shaft (the street's kanalwlaz, faded in)
    if (p.wlC == null) p.wlC = W.cycle; const u = Math.min(1, Math.max(0, (W.cycle - p.wlC + (R.alpha || 0)) / (typeof SEWCHU === 'object' ? SEWCHU.climb : 23))), x = X(p.x), y = Y(p.y), s = 0.55 + 0.45 * u;
    g.save(); g.globalAlpha = 0.25 + 0.75 * u; g.fillStyle = '#1d2c52'; g.beginPath(); g.arc(x, y - (1 - u) * 0.25 * sc, 0.15 * sc * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0c1226'; g.beginPath(); g.arc(x, y - (1 - u) * 0.25 * sc, 0.08 * sc * s, 0, Math.PI * 2); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,233,160,0.85)'; g.beginPath(); g.arc(x + 0.1 * sc * s, y - (1 - u) * 0.25 * sc - 0.05 * sc, 0.035 * sc, 0, Math.PI * 2); g.fill(); }
  if (!W.sewer.chase || !W.sewer.chase.length) return;
  for (const c of W.sewer.chase) { const a = c.h * D2R, x = X(c.x), y = Y(c.y), dx = Math.sin(a), dy = -Math.cos(a), L = (c.see ? 4 : 3.2) * sc, wd = 0.26;
    const gr = g.createLinearGradient(x, y, x + dx * L, y + dy * L); gr.addColorStop(0, c.see ? 'rgba(255,236,150,0.6)' : 'rgba(255,230,150,0.38)'); gr.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x + dx * 0.12 * sc, y + dy * 0.12 * sc);
    g.lineTo(x + (dx * Math.cos(wd) - dy * Math.sin(wd)) * L, y + (dy * Math.cos(wd) + dx * Math.sin(wd)) * L);
    g.lineTo(x + (dx * Math.cos(-wd) - dy * Math.sin(-wd)) * L, y + (dy * Math.cos(-wd) + dx * Math.sin(-wd)) * L); g.closePath(); g.fill();   // the beam
    g.fillStyle = '#1d2c52'; g.beginPath(); g.arc(x, y, 0.15 * sc, 0, Math.PI * 2); g.fill();   // the officer
    g.fillStyle = '#0c1226'; g.beginPath(); g.arc(x + dx * 0.03 * sc, y + dy * 0.03 * sc, 0.08 * sc, 0, Math.PI * 2); g.fill();   // his cap
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x + dx * 0.17 * sc, y + dy * 0.17 * sc, 0.04 * sc, 0, Math.PI * 2); g.fill();   // the flashlight
    if (c.see) { g.fillStyle = '#ff4a3a'; g.font = `900 ${Math.max(12, Math.round(0.3 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('!', x, y - 0.25 * sc);
      g.textAlign = 'left'; } } }
function drawSchClimb(p, X, Y, sc, px, py, alpha = 0) {   // view_actors.js drawPed: an officer on a manhole's ladder (kanal_poscig.js PEDMODE kanalwlaz) — the open hatch, the
  // ladder's top, and he sinks into it in SEWCHU.climb steps (his first frame on it kept on the person: the host's and the guest's copy alike)
  if (p.wlC == null) p.wlC = W.cycle; const T = typeof SEWCHU === 'object' ? SEWCHU.climb : 23, u = Math.min(1, Math.max(0, (W.cycle - p.wlC + alpha) / T));
  const x = X(px), y = Y(py), r = 0.17 * sc;
  g.fillStyle = '#0b0c0e'; g.beginPath(); g.arc(x, y, r * 1.15, 0, Math.PI * 2); g.fill();   // the open hatch
  g.strokeStyle = '#6d7075'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(x - r * 0.45, y - r * 0.9); g.lineTo(x - r * 0.45, y + r * 0.9);
  g.moveTo(x + r * 0.45, y - r * 0.9); g.lineTo(x + r * 0.45, y + r * 0.9); for (const k of [-0.5, 0, 0.5]) { g.moveTo(x - r * 0.45, y + r * k); g.lineTo(x + r * 0.45, y + r * k); } g.stroke();
  g.save(); g.globalAlpha = 1 - u * 0.85; const s = 1 - u * 0.55;
  g.fillStyle = '#1d2c52'; g.beginPath(); g.arc(x, y + u * r * 0.4, 0.15 * sc * s, 0, Math.PI * 2); g.fill();   // he goes down: smaller, darker, under the rim
  g.fillStyle = '#0c1226'; g.beginPath(); g.arc(x, y + u * r * 0.4, 0.08 * sc * s, 0, Math.PI * 2); g.fill(); g.restore();
  g.fillStyle = `rgba(255,233,160,${(0.8 * (1 - u)).toFixed(3)})`; g.beginPath(); g.arc(x + 0.1 * sc * s, y - 0.05 * sc, 0.035 * sc, 0, Math.PI * 2); g.fill();   // his flashlight on
  return true; }
function jak_2985_kanalpsy() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the officers below and the crews' vans (v285e)
  if (typeof SEWCH === 'undefined' || !SEWCH.on || !MAPCAP.sewers) return null;
  return { t: 'Pościg w kanałach', d: 'zejdziesz do kanału na oczach psów z co najmniej dwiema gwiazdkami — wyskakują z radiowozu, biegną do włazu i schodzą za tobą z latarkami. Kto cię ma w snopie, '
    + 'biega odrobinę szybciej: nie stój i nie wchodź w ślepy koniec. Skręć na rozwidleniu, zanim cię zobaczą — policjant zgaduje odnogę; po pół minuty odpuszcza. '
    + 'Włazy otwierają ekipy, które przyjeżdżają furgonetką i zamykają pas pachołkami.' }; }
