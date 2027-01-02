// @furki rank=2003 core
// furki — A2 (D355): the eight things the host told each guest by hand in town.mjs (buoysFor … dragFor, v166–v236) as NETF entries — the same
// keys, the same rows, the same signatures and the same once-a-second resend (netf.js); the frames are v242's to the byte (netf_dump.mjs).
// Their guests' side (replicate.mjs) moved here too, as each entry's apply. A new thing on the network is one more entry in its own module.
const NETCRST = ['crate', 'breaking', 'item', 'gone'];   // Z117 slice 9: a weapon crate's state in a frame (weapons.js stepCrates)
const nr3 = (v) => Math.round(v * 1000) / 1000, nr4 = (v) => Math.round(v * 1e4) / 1e4;
// Z117 slice 9: [index, state] of the crates in his view that changed since his last frame, every one in view once a second as the buoys (frames
// may be lost — a crate back on its spot was never told again); a crate his copy has not got (the estate's phone tips) with its place and kind; a
// standing one he never had news of: nothing (his copy starts with it standing)
NETF.add({ key: 'cr', name: 'crate', rows: (W, id, c) => { const out = [];
  (W.crates || []).forEach((q, i) => { if (!c.near(q.x, q.y)) return; const s = NETCRST.indexOf(q.st);
    out.push([i, s, i < c.crates0 ? [i, s] : [i, s, nr3(q.x), nr3(q.y), q.type]]); }); return out; },
  quiet: (i, s, c) => !s && i < c.crates0,
  apply: (W, cr) => { if (!W.crates) return; for (const [i, s, x, y, type] of cr) { if (!Number.isSafeInteger(i) || i < 0 || i > 4096) continue;   // taken, opened, back
    while (W.crates.length <= i && x != null) W.crates.push({ x: -99, y: -99, type: 'pistol', st: 'gone', t: 0 });   // (one the copy lacks: no holes in the list)
    const q = W.crates[i]; if (!q) continue; if (x != null) Object.assign(q, { x, y, type }); const st = NETCRST[s] || 'crate';
    if (st === 'breaking' && q.st !== 'breaking') q.t = CRATE.breakCycles; q.st = st; } } });
// Z191: [fid, side, …] of the fences knocked down in his view — when that list changed, and once a second (lost frames); nothing while none ever
// lay in his view (the frame as before)
NETF.add({ key: 'fd', name: 'fence', on: (W) => typeof FENCE !== 'undefined' && FENCE.on && !!W.fenceDown && typeof FENCES !== 'undefined' && !!FENCES,
  of: (W, id, c) => { const out = []; for (const k of Object.keys(W.fenceDown)) { const q = FENCES.list[k];
    if (q && c.near((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2)) out.push(+k, W.fenceDown[k]); } return out; }, sig: (out) => out.join(),
  apply: (W, fd) => { if (typeof FENCE === 'undefined') return; W.fenceDown = {}; for (let i = 0; i + 1 < fd.length; i += 2) W.fenceDown[fd[i]] = fd[i + 1]; } });   // fences down in view
// Z227: [hid, side, …] of the hedge pieces torn out in his view — as the fences (when that list changed, and once a second)
NETF.add({ key: 'hd', name: 'hedge', on: (W) => typeof HEDGE !== 'undefined' && !!W.hedgeDown && typeof HEDGES !== 'undefined' && !!HEDGES,
  of: (W, id, c) => { const out = []; for (const k of Object.keys(W.hedgeDown)) { const q = HEDGES.list[k];
    if (q && c.near((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2)) out.push(+k, W.hedgeDown[k]); } return out; }, sig: (out) => out.join(),
  apply: (W, hd) => { if (typeof HEDGE === 'undefined') return; W.hedgeDown = {}; for (let i = 0; i + 1 < hd.length; i += 2) W.hedgeDown[hd[i]] = hd[i + 1]; } });   // hedge gaps in view
// Z236 C1: the town's events (events_town.js townEvFrame) — when that list changed, and once a second (lost frames); nothing while there never
// was one (the frame as before)
NETF.add({ key: 'ce', name: 'cev', on: (W) => typeof townEvFrame === 'function' && !!W.cityEvents, of: (W, id, c) => townEvFrame(W, c.near),
  sig: (out) => (out.length ? JSON.stringify(out) : ''), apply: (W, ce) => { if (typeof townEvApply === 'function') townEvApply(W, ce); } });
// Z238: his own order and the boxes lying in his view (jobs.js jobFrame) — when that changed, and once a second (lost frames); nothing while he
// never had one (the frame as before); [0, []] once when the last one ended
NETF.add({ key: 'jb', name: 'job', on: (W) => typeof jobFrame === 'function' && !!W.jobs, of: (W, id, c) => jobFrame(W, c.P, c.near), send: (out) => out || [0, []],
  apply: (W, jb, g) => { if (typeof jobApply === 'function') jobApply(W, jb, g.me); } });
// Z239: the open manholes and his own time underground (sewer.js sewFrame) — when that changed, and once a second (lost frames); nothing while the
// town never had a manhole open (the frame as before); his time underground goes with the once-a-second resend only
NETF.add({ key: 'sw', name: 'sew', on: (W) => typeof sewFrame === 'function' && !!W.sewer, of: (W, id, c) => sewFrame(W, c.P),
  sig: (out) => (out && (out[0].length || out[1]) ? JSON.stringify([out[0], out[1] ? [1, out[1][1]] : 0]) : ''), send: (out) => out || [[], 0],
  apply: (W, sw) => { if (typeof sewApply === 'function') sewApply(W, sw); } });
// Z278: the drag strip (drag.js dragFrame) — when it changed, and once a second (lost frames); nothing while there never was a race
NETF.add({ key: 'dr', name: 'drag', on: (W) => typeof dragFrame === 'function' && !!W.drag && !(!W.drag.n && W.drag.ph === 'idle'),
  of: (W, id, c) => dragFrame(W, c.nid), sig: (out) => JSON.stringify(out), always: true,
  apply: (W, dr) => { if (typeof dragApply === 'function') dragApply(W, dr); } });
// Z117 port: [index, x, y, vx, vy] of the buoys in his view that moved since his last frame — all in view once a second (in the frame's shared);
// no view (c null: a shared part asked for without a seat's view, zmg7) — no buoys (v271 fix: zatoka has buoys since zplan D1160)
NETF.add({ key: 'buoys', name: 'buoy', at: 'shared', on: (W) => !!W.buoys, rows: (W, id, c) => { const out = [];
  W.buoys.forEach((b, i) => { if (!c || !c.near(b.x, b.y)) return; const q = [i, nr3(b.x), nr3(b.y), nr4(b.vx), nr4(b.vy)]; out.push([i, q.join(), q]); }); return out; },
  apply: (W, B) => { if (W.buoys) for (const [i, x, y, vx, vy] of B) if (W.buoys[i]) Object.assign(W.buoys[i], { x, y, vx, vy }); } });   // the buoys that moved
