// @furki rank=1860 view
// furki — MANIFEST-AI AI-F2 (D91): with ?ai=1 in the address the stimulus bus is drawn — each live record a ring of its reach (heard:
// amber, seen: white; a lasting one dashed), its kind and how many it gathered. AI-P1 (D93): in the town the pavement net under it —
// pavements grey, crossings white, zebras yellow, single-file orange, the ferry blue, the drawbridge red. AI-T0 (D95): each lane's
// queue — a line from every traffic car to the one ahead of it in its lane. Drawing only.
function drawStim(c) {
  if (!(typeof BOTVIEW === 'object' && BOTVIEW.ai) || typeof stimLive !== 'function') return; const { X, Y, sc } = c;
  g.save(); g.lineWidth = 1.5; g.font = `700 ${Math.max(10, Math.round(0.18 * sc))}px Inter, sans-serif`; g.textAlign = 'center';
  for (const q of stimLive(W)) { const ear = STIM.K[q.k][3] === 'ear', a = Math.max(0.25, 1 - (W.cycle - q.c) / q.ttl);
    g.strokeStyle = ear ? `rgba(255,190,90,${a})` : `rgba(240,240,240,${a})`; g.setLineDash(STIM.HOLD.has(q.k) ? [6, 5] : []);
    g.beginPath(); g.arc(X(q.x), Y(q.y), q.r * sc, 0, Math.PI * 2); g.stroke(); g.fillStyle = g.strokeStyle; g.fillText(q.n > 1 ? `${q.k} ×${q.n}` : q.k, X(q.x), Y(q.y) - 6); }
  g.restore(); }
function drawPave(c) {
  if (!(typeof BOTVIEW === 'object' && BOTVIEW.ai) || !MAPCAP.city || typeof paveNet !== 'function') return; const { X, Y, vx0, vx1, vy0, vy1 } = c, G = paveNet();
  g.save(); g.lineWidth = 1.5;
  for (const E of G.edges) { const A = G.nodes[E.a], B = G.nodes[E.b]; if (Math.max(A.x, B.x) < vx0 || Math.min(A.x, B.x) > vx1 || Math.max(A.y, B.y) < vy0 || Math.min(A.y, B.y) > vy1) continue;
    g.strokeStyle = E.ferry ? '#6fb3ff' : E.draw ? '#ff6a5a' : E.narrow ? '#ff9b3d' : E.zebra ? '#ffd84a' : E.cross ? '#f2f2f2' : 'rgba(200,200,200,0.55)';
    g.setLineDash(E.ferry || E.draw ? [5, 4] : []); g.beginPath(); g.moveTo(X(A.x), Y(A.y)); g.lineTo(X(B.x), Y(B.y)); g.stroke(); }
  g.restore(); }
function drawLanes(c) {
  if (!(typeof BOTVIEW === 'object' && BOTVIEW.ai) || !W.lanes) return; const { X, Y } = c; g.save(); g.strokeStyle = 'rgba(120,220,255,0.8)'; g.lineWidth = 2;
  for (const L of W.lanes.values()) for (let i = 0; i + 1 < L.length; i++) { g.beginPath(); g.moveTo(X(L[i].st.x), Y(L[i].st.y)); g.lineTo(X(L[i + 1].st.x), Y(L[i + 1].st.y)); g.stroke(); }
  g.restore(); }
const SENSE = { age: 30, kinds: { shot: '#ffb347', boom: '#ff6a3d', siren: '#6fb3ff' } };   // AI-F2b (D99): the arrows at the frame's edge
function drawSenseArrows(c) {   // a shot, a blast or a siren off the screen in the last second: an arrow at the edge pointing to it (always on — D40)
  if (typeof stimLive !== 'function') return; const { X, Y, Wd, Hd } = c, me = posOf(W, VP()), m = 26; g.save();
  for (const q of stimLive(W)) { const col = SENSE.kinds[q.k]; if (!col || W.cycle - q.c > SENSE.age) continue; const sx = X(q.x), sy = Y(q.y);
    if (sx >= 0 && sx <= Wd && sy >= 0 && sy <= Hd) continue; const cx = Wd / 2, cy = Hd / 2, a = Math.atan2(sy - cy, sx - cx), k = Math.min((Wd / 2 - m) / Math.abs(Math.cos(a) || 1e-9),
      (Hd / 2 - m) / Math.abs(Math.sin(a) || 1e-9)), ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k, s = 11;
    g.globalAlpha = 0.9 * (1 - (W.cycle - q.c) / SENSE.age); g.fillStyle = col; g.beginPath(); g.moveTo(ax + Math.cos(a) * s, ay + Math.sin(a) * s);
    g.lineTo(ax + Math.cos(a + 2.5) * s, ay + Math.sin(a + 2.5) * s); g.lineTo(ax + Math.cos(a - 2.5) * s, ay + Math.sin(a - 2.5) * s); g.closePath(); g.fill(); }
  g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_0900_aiPave(c) { drawPave(c); }   // AI-P1: ?ai=1 in the town — the pavement net
function hud_1000_aiLanes(c) { drawLanes(c); }   // AI-T0: ?ai=1 — the lanes' queues
function hud_1100_aiStim(c) { drawStim(c); }   // AI-F2: ?ai=1 — the stimulus bus
function hud_1200_aiSense(c) { drawSenseArrows(c); }   // AI-F2b: sounds off the screen — an arrow at the edge
