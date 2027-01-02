// @furki rank=1903 view
// furki — Z124 (v275o, D1991): the driver stuck in a queue leans out (wychyl.js V.wychyl) — his head out of the driver's window (the left side,
// as the gun out of it: weapons.js fireFromCar), his arm with a shaking fist, and a short shout over the car. View layer only: reads W, never writes it.
function drawWychyl(c) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = c; if (!W.veh || typeof WYCHYL !== 'object') return; let n = 0;
  for (const V of W.veh) { const k = V.wychyl; if (!k || W.cycle - k.c > WYCHYL.T || V.state === 'wreck' || !V.ai) continue; const s = V.st;
    if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1 || n++ > 3) continue;
    const a = s.heading * D2R, fx = Math.sin(a), fy = Math.cos(a), rx = -Math.cos(a), ry = Math.sin(a), side = V.t.W / 2, fw = V.t.door ?? 0.05;
    const hx = s.x + rx * (side + 0.07) + fx * fw, hy = s.y + ry * (side + 0.07) + fy * fw, sw = Math.sin(W.cycle * 1.4) * 0.05;
    const ax = s.x + rx * (side + 0.24) + fx * (fw + 0.12 + sw), ay = s.y + ry * (side + 0.24) + fy * (fw + 0.12 + sw), z = 0.1 * sc;
    g.strokeStyle = '#c9a487'; g.lineWidth = Math.max(2, 0.035 * sc); g.beginPath(); g.moveTo(X(hx), Y(hy) - z); g.lineTo(X(ax), Y(ay) - z * 1.3); g.stroke();
    g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(X(ax), Y(ay) - z * 1.3, Math.max(2.5, 0.035 * sc), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d8b090'; g.beginPath(); g.arc(X(hx), Y(hy) - z, Math.max(3, 0.055 * sc), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(X(hx), Y(hy) - z - Math.max(1, 0.015 * sc), Math.max(2, 0.04 * sc), Math.PI, 0); g.fill();
    if ((W.cycle - k.c) % 50 < 34) { const t = WYCHYL.krzyk[k.n % WYCHYL.krzyk.length], x = X(s.x), y = Y(s.y) - 0.42 * sc;
      g.font = `900 ${Math.max(11, Math.round(0.17 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.9)';
      g.fillStyle = '#ffb35a'; g.strokeText(t, x, y); g.fillText(t, x, y); g.textAlign = 'left'; } } }
function hud_0212_wychyl(c) { drawWychyl(c); }   // Z124 (D1991): a driver in a queue leans out, fist and shout
