// @furki rank=1911 view
// furki — M6 the rest of P1 drawn (tryb_imprezy.js; zsz1, D742; view only: reads the mode's pub and mine — the same on the host and the guest):
//   layer_2067_trybImprezy — the hens of „Łapanie kur” (white, a red comb, running ones leaning), the waiting fares of „Wyścig taksówkarzy”
//   (a man waving, „TAXI!” over him; your fare's address: view_tryb.js's ring and GPS); the derby's car park edged in red and white.
function layer_2067_trybImprezy(R) {
  if (typeof trybPub !== 'function' || !W) return; const o = trybPub(W); if (!o || o.st) return; const { proj, sc } = R, t = W.cycle;
  if (o.kh) for (const [x, y, got] of o.kh) { if (got) continue; const [px, py] = proj(x, y, 0.06), s = Math.max(3, sc * 0.11), b = (t >> 2) & 1;
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(px, py + s * 0.6, s * 0.9, s * 0.4, 0, 0, 6.283); g.fill();
    g.fillStyle = '#f4efe2'; g.beginPath(); g.ellipse(px, py, s, s * 0.75, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(px + s * 0.8, py - s * (0.6 + b * 0.1), s * 0.45, 0, 6.283); g.fill();
    g.fillStyle = '#d8281e'; g.fillRect(px + s * 0.7, py - s * (1.15 + b * 0.1), s * 0.25, s * 0.25); g.fillStyle = '#e8a020'; g.fillRect(px + s * 1.2, py - s * (0.65 + b * 0.1), s * 0.3, s * 0.12); }
  if (o.pas) for (const [x, y] of o.pas) { const [px, py] = proj(x, y, 0), [hx, hy] = proj(x, y, 0.32), s = Math.max(2, sc * 0.06), w = Math.sin(t / 3) * s * 0.8;
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(px, py, s, s * 0.4, 0, 0, 6.283); g.fill(); g.fillStyle = '#5a6a8a'; g.fillRect(hx - s * 0.5, hy, s, (py - hy));
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(hx, hy - s * 0.3, s * 0.5, 0, 6.283); g.fill(); g.strokeStyle = '#5a6a8a'; g.lineWidth = Math.max(1, s * 0.3);
    g.beginPath(); g.moveTo(hx + s * 0.4, hy + s * 0.2); g.lineTo(hx + s + w * 0.3, hy - s * 1.2 + w); g.stroke();
    g.font = `800 ${Math.max(9, Math.round(sc * 0.12))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#f2c230'; g.fillText('TAXI!', hx, hy - s * 1.6); }
  const B = o.id === 'derby' && W.tryb && W.tryb.P ? W.tryb.P.box : null; if (!B) return;   // (the derby's car park edged in red and white dashes, a short piece at a time)
  const { vx0, vx1, vy0, vy1 } = R, c = [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]]; g.lineWidth = Math.max(2, sc * 0.06);
  for (let k = 0; k < 4; k++) { const [ax, ay] = c[k], [bx, by] = c[(k + 1) % 4], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 0.6));
    for (let j = 0; j < n; j++) { const x0 = ax + (bx - ax) * j / n, y0 = ay + (by - ay) * j / n, x1 = ax + (bx - ax) * (j + 1) / n, y1 = ay + (by - ay) * (j + 1) / n;
      if (Math.max(x0, x1) < vx0 - 1 || Math.min(x0, x1) > vx1 + 1 || Math.max(y0, y1) < vy0 - 1 || Math.min(y0, y1) > vy1 + 1) continue;
      const p0 = proj(x0, y0, 0), p1 = proj(x1, y1, 0); g.strokeStyle = j % 2 ? '#f4efe2' : '#d8281e'; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); } } }
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card (view_keycard.js): where the party modes are, on a town board
  keyCardRows = (o) => { const L = kc0(o); if (typeof TRYB !== 'object' || !TRYB.on || !MAPCAP.city || (o && o.rola === 'guest')) return L;   // (zmenu: a guest starts no mode)
    const i = L.findIndex((r) => /^P · Esc/.test(r[0]));
    const row = Object.assign(['Esc → TRYBY', 'mecze: derby na parkingu Galerii, wyścig taksówkarzy, łapanie kur, gorący ziemniak, król mostu, obława, kurier'], { id: 'tryby' });
    return i < 0 ? [...L, row] : [...L.slice(0, i), row, ...L.slice(i)]; }; }
