// @furki rank=1998 view
// furki — Z311 „Trybuna” (ztrybuna, D420; OWN): the legend's line with the whole map open (M) — where to watch a network game: the network
// page's „Oglądaj” (multiplayer/town.html; a spectator: no car, no seat, the camera behind any player, the board and the tape live, the match's
// record to play back with no network). Drawing only, never in the simulation core.
function hud_2360_trybuna(c) {   // Z311: the line under the map's legend lines (above the map when there is no room under it)
  if (typeof miniMode !== 'function' || miniMode() !== 'big') return;
  const t = 'Trybuna: gra przez sieć → „Oglądaj” — cudzy mecz bez auta, kamera 1–8, Taśma mistrza gry, zapis meczu (scenka „trybuna”)';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (zwyp2: the legend's next line)
  g.save(); g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
  g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#ffb347'; g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
