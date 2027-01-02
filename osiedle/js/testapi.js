// @furki rank=1980 view
// furki sandbox — AUTOTEST AT0 (OWN): the page's test API, only with ?test=1 in the address (a normal game is untouched: without it
// this file does nothing). window.__furki gives the probes one stable way in, the same for them and for Michał:
//   `snap()`          — cycle, frame, mode, you, your car, wanted level, last messages, errors: all read at one moment
//   `step(n, keys)`   — n simulation cycles with these controls (the page paused: a run the probe drives)
//   `frame()`         — draw the current state now; with ?det=1 the view's random numbers (shake, sparks) are seeded from the cycle,
//                       so the same state draws the same pixels (frames comparable bit for bit)
//   `setScene(name)`  — the scenes of the reports (`?scene=name` on load does the same); each checks its own preconditions
//   `anomalies`       — filled by the anomaly guard (AT1)
// ?seed=n starts the world from seed n (default 7, as the game does).
(() => {
  const q = new URLSearchParams(location.search); if (!q.has('test')) return;
  const F = window.__furki = { frames: 0, errors: [], anomalies: [], scene: null, det: q.has('det'), version: 1 };
  // , '')).join(' < ') : '')).slice(0, 400)));   // v64: where (3 frames)
  addEventListener('error', (e) => F.errors.push((String(e.message) + (e.error && e.error.stack ? ' @ ' + String(e.error.stack).split('\n').slice(1, 4)
    .map((l) => l.trim().replace(/https?:\/\/[^/]+\/publish\/osiedle\/js\//, '')).join(' < ') : '')).slice(0, 400)));   // v64: where (3 frames)
  const ce = console.error; console.error = (...a) => { F.errors.push(a.map(String).join(' ').slice(0, 200)); ce(...a); };
  const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rnd = Math.random, draw0 = draw;
  draw = (a, v) => { if (F.det) Math.random = seeded(W.cycle * 7919 + 1); try { draw0(a, v); } finally { Math.random = rnd; } F.frames++; guard(); };   // S7: v — the viewer
  // AT1: the anomaly guard on the frame you see (lastView): an object appearing or vanishing inside the view, a jump, NaN, you in a wall,
  // a walker standing 10 s with somewhere to go, an exception, a frame over 200 ms. Each entry: cycle, kind, what, where, and a small frame.
  const G = { veh: new Map(), peds: new Map(), errs: 0, t: 0, cam: null, still: new Map() };
  const shot = () => { try { const c = document.createElement('canvas'); c.width = 240; c.height = 180;
    const src = typeof pixShotSource === 'function' ? pixShotSource() : document.getElementById('world');   // (Z467)
    c.getContext('2d').drawImage(src, 0, 0, 240, 180);
    return c.toDataURL('image/jpeg', 0.6); } catch (e) { return null; } };
  const flag = (kind, what, x, y) => { if (F.anomalies.length >= 200) return; F.anomalies.push({ c: W.cycle, kind, what, x: +(+x).toFixed(2), y: +(+y).toFixed(2),
    img: F.anomalies.length < 8 ? shot() : null }); };
  const fromGate = (V) => (GATES.on && gateHid(W, V)) || V.unloaded;   // Z157 (v177): only in a bay behind its base's shut door (no more 'near a gate', no cop as such)
  function guard() { const v = lastView; if (!v || document.hidden) { G.t = performance.now(); return; } const now = performance.now();
    if (G.t && now - G.t > 200) flag('longframe', `${Math.round(now - G.t)} ms`, v.cx, v.cy); G.t = now;
    if (F.errors.length > G.errs) { flag('error', F.errors[F.errors.length - 1], v.cx, v.cy); G.errs = F.errors.length; }
    const hw = v.Wd / v.sc / 2 - 0.5, hh = v.Hd / v.sc / 2 - 0.5, inView = (x, y) => Math.abs(x - v.cx) < hw && Math.abs(y - v.cy) < hh;
    const cut = !G.cam || Math.hypot(v.cx - G.cam[0], v.cy - G.cam[1]) > 3 || W.cycle - G.cam[2] > 40 || W.dead || W.busted;   // a scene cut: respawn,
    G.cam = [v.cx, v.cy, W.cycle];   // arrest, a scene set by a probe, many cycles stepped at once
    const seen = new Set(W.veh);
    for (const [V, l] of G.veh) if (!seen.has(V) && !cut && V.sinkT == null && !(GATES.on && gateHid(W, V)) && !W.veh.some((T) => T.cargoCar === V) && inView(l.x, l.y)) flag('vanish', V.id, l.x, l.y);
    for (const V of W.veh) { const l = G.veh.get(V), x = V.st.x, y = V.st.y; if (!Number.isFinite(x) || !Number.isFinite(y)) flag('nan', V.id, 0, 0);
      else if (!l) { if (!cut && G.veh.size && !fromGate(V) && inView(x, y)) flag('appear', V.id, x, y); }
     
      else { const dc = W.cycle - l.c; if (dc > 0 && !cut && (V.ai || V.cop) && Math.hypot(x - l.x, y - l.y) > 0.35 * dc + 0.05)
        flag('jump', `${V.id} ${Math.hypot(x - l.x, y - l.y).toFixed(2)} b in ${dc} c`, x, y); } }
    G.veh = new Map(W.veh.map((V) => [V, { x: V.st.x, y: V.st.y, c: W.cycle }]));
    const f = W.foot; if (f && (!Number.isFinite(f.x) || !Number.isFinite(f.y))) flag('nan', 'you', 0, 0);
    else if (f && !f.roof && !f.stair && !f.fall && FIXED.some((B) => B.kind !== 'tree' && f.x > B.x0 && f.x < B.x1 && f.y > B.y0 && f.y < B.y1)) flag('in-wall', 'you', f.x, f.y);
    for (const p of W.peds) { if (p.mode !== 'walk' || p.tx == null) { G.still.delete(p); continue; } const s = G.still.get(p);
      if (!s || Math.hypot(p.x - s.x, p.y - s.y) > 0.05) G.still.set(p, { x: p.x, y: p.y, c: W.cycle, done: false });
      else if (!s.done && W.cycle - s.c > 200) { s.done = true; const near = W.peds.filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 0.8)   // v65: what holds
        .map((q) => `${q.mode}@${q.x.toFixed(2)},${q.y.toFixed(2)}`).slice(0, 8).join(' '), F = FIXED.find((B) => p.x > B.x0 - 0.3 && p.x < B.x1 + 0.3 && p.y > B.y0 - 0.3 && p.y < B.y1 + 0.3);
        flag('stuck-walker', `${p.mode} → ${(+p.tx).toFixed(2)},${(+p.ty).toFixed(2)} h${Math.round(p.h)}; near: ${near || 'nobody'}; wall: ${F ? F.kind : 'none'}`, p.x, p.y); } } }   // him   // eslint-disable-line no-global-assign
  if (q.has('seed') || F.det) { W = newWorld(+q.get('seed') || 7); if (typeof POLQ === 'object') W.police = POLQ.now; prevPose = null; }   // (Z150: ?police= too)
  if (F.det) paused = true;   // a deterministic run is driven by the probe, step by step
  const C = (k) => Object.assign({ throttle: 0, steer: 0, brake: 0, back: 0, fire: 0, next: 0, prev: 0, horn: 0 }, k || {});
  F.snap = () => { const f = W.foot, V = W.veh[W.drive];
    return { cycle: W.cycle, frame: F.frames, paused, mode: f ? 'foot' : 'car', wanted: W.wanted || 0, dead: !!W.dead,
      foot: f && { x: f.x, y: f.y, heading: f.heading, roof: !!f.roof, stair: !!f.stair, swim: !!f.swim, lay: f.lay || 0 },
      car: V && { id: V.id, x: V.st.x, y: V.st.y, v: V.st.v, heading: V.st.heading, lay: V.lay || 0, dmg: V.dmg || 0 },
      msgs: (W.events || []).slice(0, 5).map((e) => e.text), errors: F.errors.slice(-5) }; };
  F.step = (n, keys) => { for (let k = 0; k < (n || 1); k++) { prevPose = pose(); tick(W, C(keys)); W.sfx.length = 0; } return W.cycle; };
  F.frame = () => { prevPose = pose(); draw(1); return F.frames; };
  const onFoot = () => { for (let k = 0; k < 300 && (W.entering || !W.foot); k++) { if (!W.foot && !W.entering && k % 20 === 0) door(W); tick(W, C()); W.sfx.length = 0; } return !!W.foot; };
  const inCar = () => { if (W.foot) { W.foot = null; W.entering = null; } return !W.foot; };
  const clear = (x, y, r) => { vehRemove(W, W.veh.filter((V) => !V.t.boat && !(Math.hypot(V.st.x - x, V.st.y - y) > r)), 'test'); W.peds = W.peds.filter((p) => Math.hypot(p.x - x,
    p.y - y) > r); };
  const SCENES = {   // each returns [ok, what it checked]
    viaduct: () => { inCar(); const V = W.veh[W.drive]; clear(VIA.x, VIA.y, 6); Object.assign(V.st, { x: VIA.x + 0.75, y: VIA.y, heading: 0, phi: 0, v: 0 }); V.lay = 1; V.viaSq = true;
      return [inViaSquare(V.st.x, V.st.y) && levelOf(V.st.x, V.st.y, V.lay) === 1, 'your car on the viaduct deck, level 1']; },
    stairs: () => { onFoot(); const L = ROOFNET.ladders[0], f = W.foot; clear(L.base.x, L.base.y, 3); Object.assign(f, { x: L.base.x, y: L.base.y, heading: Math.atan2(L.wall.x - L.base.x, 0) / D2R });
      return [!!f && !f.roof && !f.stair && Math.hypot(f.x - L.base.x, f.y - L.base.y) < 0.05, 'on foot at the foot of the fire escape, facing it']; },
    crane: () => { onFoot(); const cab = FIXED.find((B) => B.cab), f = W.foot; if (!cab) return [false, 'no cabin']; Object.assign(f, { x: cab.x1 + 0.2, y: (cab.y0 + cab.y1) / 2, heading: 270 });
      return [Math.hypot(f.x - cab.x1, f.y - (cab.y0 + cab.y1) / 2) < 0.5, 'on foot beside the crane cabin door']; },
    river: () => { onFoot(); const f = W.foot; Object.assign(f, { x: 16.5, y: RIVER.y0 - 0.4, heading: 0 }); clear(f.x, f.y, 3);
      return [!inWater(f.x, f.y) && inWater(f.x, RIVER.y0 + 0.5), 'on foot on the quay, the water a step ahead']; },
    carjack: () => { onFoot(); const f = W.foot, V = W.veh.find((U) => U.ai && !U.t.bus && !U.svc && !U.t.boat && !U.t.police); if (!V) return [false, 'no car'];
      V.st.v = 0; Object.assign(f, { x: V.st.x + Math.cos(V.st.heading * D2R) * (V.t.W / 2 + 0.25), y: V.st.y - Math.sin(V.st.heading * D2R) * (V.t.W / 2 + 0.25) });
      return [!!V.ai && Math.hypot(f.x - V.st.x, f.y - V.st.y) < 0.8, `on foot beside a car with its driver (${V.id})`]; },
  };
  F.scenes = Object.keys(SCENES);
  F.scene = null; F.setScene = (name) => { const S = SCENES[name]; if (!S) return (F.scene = { name, ok: false, info: 'no such scene' });
    const [ok, info] = S(); prevPose = null; W.cam.LE = W.cam.LN = 0; F.scene = { name, ok, info, cycle: W.cycle }; return F.scene; };
  if (q.has('scene')) F.setScene(q.get('scene'));
})();
