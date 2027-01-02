// @furki rank=1368 core
// @furki export=WYCHYL,stepWychyl
// @furki switch=WYCHYL url=wychyl default=on z=Z124 d=D1991 v=v275 — WYCHYL=0: kierowca w korku tylko trąbi — nie wychyla się przez okno, nie wygraża, nie krzyczy (jak v274)
// @furki phase=stepWychyl | F6 ruch uliczny i służby | miasto | Z124 (v275o, D1991): kierowca w korku wychyla się przez okno, wygraża pięścią i krzyczy (V.wychyl, view_wychyl.js)
// furki — Z124 (MANIFEST-AI §4.7 „drabina reakcji na blokadę”, §4.13 „trąbią w korku”; v275o, D1991, OWN): a driver stuck in a queue does more
// than honk. From his second honk on (drvmind.js hornStep — the horn's record on the stimulus bus, stim.js, tells where), a town driver
// (V.ai.drv, drvmind.js archetypes; a retiree seldom) leans out of his window for WYCHYL.T steps: his head and a shaking fist out of the
// driver's side and a short shout over the car (view_wychyl.js). Only near a human player (WYCHYL.near b) — it is for eyes. When it is YOU he
// waits on (you on foot in his lane, or your car the one before his), you also read one line a while (WYCHYL.cd steps): „kierowca wychyla
// się przez okno: …”. Nothing moves differently (the horn, the rage and the turn round stay drvmind.js's); V.wychyl { c, n, ty } is all it writes.
// Choices by a hash of the seed, the car and the step (rnd.js h32), never a random stream; every WYCHYL.every steps, a look at the bus's horns.
const WYCHYL = { on: CITYSW('wychyl', typeof FURKI_WYCHYL !== 'undefined' ? FURKI_WYCHYL : true), every: 5, T: 110, near: 16, tell: 8, cd: 1800, honks: 2,
  p: { commuter: 0.7, taxi: 0.9, delivery: 0.8, retiree: 0.25, seba: 1 },
  krzyk: ['NO JEDŹ!', 'RUSZ SIĘ!', 'HALO?!', 'ZIELONE!', 'NO WEŹ!', 'CO JEST?!'],
  ty: ['„Zejdź z drogi, bo cię rozjadę i powiem, że to był próg zwalniający!”', '„Ej, ty! To jest jezdnia, nie twój pokój!”',
    '„Ruszysz się dziś, czy mam ci przynieść kocyk?!”', '„Człowieku, ja tu mam zlecenie, a ty mi tu stoisz jak pomnik!”'] };
Object.assign(RND, { WYCHYL: 148 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const wychylU = (W, V, k) => u01(h32(RND.WYCHYL, W.seed | 0, V.uid | 0, W.cycle, k));
function wychylTy(W, V) {   // the human he waits on: on foot before his bonnet ('player'), or the one in the car he waits on
  const w = V.ai.waitOn; if (w && w.st) return W.players.find((P) => !P.bot && !P.dead && !P.foot && P.car === w) || null;
  if (w !== 'player') return null; let best = null, bd = 2.5;
  for (const P of W.players) { if (P.bot || P.dead || !P.foot) continue; const d = Math.hypot(P.foot.x - V.st.x, P.foot.y - V.st.y); if (d < bd) { bd = d; best = P; } }
  return best; }
function stepWychyl(W) {   // sim.js tick, after the horns and the drivers (F6)
  if (!WYCHYL.on || W.cycle % WYCHYL.every || !W.stim) return; const c = W.cycle;
  for (const q of W.stim) { if (q.k !== 'horn' || q.src != null || c - q.c >= WYCHYL.every) continue;
    let H = false; for (const P of W.players) { if (P.bot || P.dead) continue; const s = P.foot || (P.car && P.car.st);
      if (s && Math.abs(s.x - q.x) < WYCHYL.near && Math.abs(s.y - q.y) < WYCHYL.near) { H = true; break; } }
    if (!H) continue;
    for (let i = 0, n = W.veh.length; i < n; i++) { const V = W.veh[i], ai = V.ai; if (!ai || !ai.drv || Math.abs(V.st.x - q.x) > 0.3 || Math.abs(V.st.y - q.y) > 0.3) continue;
      if ((ai.honks || 0) < WYCHYL.honks || (V.wychyl && c - V.wychyl.c < WYCHYL.T) || V.svc || V.cop || V.t.police || V.t.moto) break;
      if (wychylU(W, V, 1) >= (WYCHYL.p[ai.drv.arch] ?? 0.6)) break;
      const P = wychylTy(W, V); V.wychyl = { c, n: h32(RND.WYCHYL, W.seed | 0, V.uid | 0, 2) >>> 0, ty: P ? P.id : null };
      if (P && (P.wychylC == null || c - P.wychylC >= WYCHYL.cd)) { const q2 = P.foot || P.car.st;
        if (Math.hypot(q2.x - V.st.x, q2.y - V.st.y) <= WYCHYL.tell) { P.wychylC = c; const L = WYCHYL.ty[V.wychyl.n % WYCHYL.ty.length];
          event(W, 'door', `kierowca wychyla się przez okno i wygraża ci pięścią: ${L}`, P.id); } }
      break; } } }
