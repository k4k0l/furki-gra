// @furki rank=647 core
// @furki export=OBRAIN
// furki — Z319, Z102 (PLAN-RAMY §3 „C. Encje, krok 2: obiekty z części”; docs/AGENTOWE-FURKI.md §10; D372, OWN): the brains of what moves,
// in the shape of the bots' contract (bot_seat.js, bot_percept.js): the host builds a percept from the world — plain numbers and words,
// never an object of the world — the brain turns it into a verb, the host carries the verb out. A brain never sees W, never writes the
// world and never draws a random number: a chance is the verb's `p`, drawn by the host from the stream it always drew from (the geese:
// W.pR, as before; a new brain: its own RND purpose). A brain may keep its own memory `mem` (plain JSON, kept by the host, as a bot's S).
//   za_dzwiekiem — Z102 „gęsi” (Michał 28.11: „ludziki jak gęsi biegną za mną po całej planszy!”; „nie wolno naprawić”): a person who hears
//     the ice-cream tune goes to the van's hatch and follows it while it plays — the same verbs, numbers and order as icecream.js had
//     before D372 (z102_geese_test, the golden traces: the same hashes). hear(per) → null | { k: 'idz', wroc, p? }; follow(per) →
//     { k: 'wroc', to } | { k: 'idz', x, y, spd, tol, settle, near, kup }.
//   kolumna — Z319 „kolumny NPC na wózkach”: along the path's points at its speed, never closer than `gap` to the one ahead; a shot, a blast
//     or a crash heard: stops and shakes a fist for 40 steps (panika < 0.5 — too slow to run) or just stops. think(per, mem) →
//     { k: 'jedz', x, y, v, next } | { k: 'stoj', next } | { k: 'piesc' }.
// `obj`: a definition may name it (OBJDEF zachowanie.mozg, objdef.js); the geese's brain is a person's, not a definition's.
const OBRAIN = {
  za_dzwiekiem: { obj: false,
    hear(per) {   // per: { mode, busy } of a person whose ears the tune reaches (the host: the hatch within ICE.reach)
      if (per.busy) return null; const wroc = per.mode === 'footy' ? 'footy' : null;
      if (per.mode === 'walk' || per.mode === 'idle' || per.mode === 'cross' || per.mode === 'listen') return { k: 'idz', wroc };
      if (per.mode === 'footy') return { k: 'idz', wroc, p: ICE.footyChance * 0.05 };   // (a footballer: now and then — the host draws it)
      return null; },
    follow(per) {   // per: { heard, x, y, van: { x, y, h, L, W }, win: [x, y], buyT, alert, back } — the van's pose and its hatch
      if (!per.heard) return { k: 'wroc', to: per.back || 'walk' };   // the tune stopped (or the van is gone): back to what he did
      const V = per.van, [wx, wy] = per.win, d = Math.hypot(per.x - wx, per.y - wy), nx = (wx - V.x) / Math.hypot(wx - V.x, wy - V.y), ny = (wy - V.y) / Math.hypot(wx - V.x, wy - V.y);
      let t; if ((per.x - V.x) * nx + (per.y - V.y) * ny < V.W / 2 + 0.05) { const a = V.h * D2R, bx = V.x - Math.sin(a) * (V.L / 2 + 0.35), by = V.y - Math.cos(a) * (V.L / 2 + 0.35);
        const f = [Math.sin(a), Math.cos(a)], along = (per.x - V.x) * f[0] + (per.y - V.y) * f[1];   // on the street side: along the side to the back corner, then round it
        t = along > -(V.L / 2 + 0.2) ? [bx - nx * (V.W / 2 + 0.25), by - ny * (V.W / 2 + 0.25), CROWD.walk * 1.1, 0.05, false] : [bx + nx * 0.4, by + ny * 0.4, CROWD.walk * 1.1, 0.05, false]; }
      else t = [wx, wy, CROWD.walk * 1.1, 0.3, true];   // the same settling crowd as at a stop
      const near = d < 0.7; return { k: 'idz', x: t[0], y: t[1], spd: t[2], tol: t[3], settle: t[4], near,
        kup: near && per.buyT + 1 > ICE.buy[0] + (per.alert || 1) * (ICE.buy[1] - ICE.buy[0]) / 1.7 }; } },   // (kup: the step his count passes the time a buy takes)
  kolumna: { obj: true,
    think(per, mem) {   // per: { x, y, v, vmax, gap, wp: {x, y} | null, last, lead: {x, y, v} | null, heard: [kind…], panika }
      if (per.heard.some((k) => k === 'shot' || k === 'boom' || k === 'crash')) mem.fist = 40;
      if (mem.fist > 0) { mem.fist--; return { k: per.panika < 0.5 ? 'piesc' : 'stoj' }; }
      const wp = per.wp; if (!wp) return { k: 'stoj' }; const d = Math.hypot(wp.x - per.x, wp.y - per.y), next = d < 0.3 && !per.last;
      let v = per.last ? Math.min(per.vmax, d * 0.1) : per.vmax;   // (the last point: easing in)
      if (per.lead) { const e = Math.hypot(per.lead.x - per.x, per.lead.y - per.y); v = e <= per.gap ? 0 : Math.min(v, (e - per.gap) * 0.25 + per.lead.v); }
      return v > 1e-4 ? { k: 'jedz', x: wp.x, y: wp.y, v, next } : { k: 'stoj', next }; } } };
