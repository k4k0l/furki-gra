// @furki rank=1360 view
// ---- materials: the whole look lives here (amber/sodium night). Replacing the art later = replacing this object and the patterns.
const MAT = {
  asphalt: '#5a4f45', asphaltSpeck: ['#62574c', '#50463d', '#6a5e52', '#4a4037'], pave: '#8a7c6c', paveJoint: '#74675a', plaza: '#857664', plazaLine: '#766857',
  dash: '#f0a848', kerb: '#a8977f', roof: ['#b5603c', '#c06a44', '#a65a3b', '#c8784e'], roofTop: ['#c97050', '#d27c55', '#b8694a', '#d88a5e'],
  wall: ['#8f4a31', '#7a3f2a', '#a35a3c', '#6a3524'], kiosk: '#a99653', booth: '#4f86ff', blood: '#8a1616',
  ambient: 'rgb(104,88,78)', lamp: [255, 178, 96], head: [255, 238, 196], tail: [255, 60, 40],
  car: { tank: '#5f6d3e',   // Z122
    car: '#3f74ff', carB: '#ece7dd', carC: '#b3b98d', carD: '#1fd0b8', bus: '#ffb21f', police: '#f2efe6', swat: '#4a5058', van: '#d9c9a3', roller: '#e8b923',
    fork: '#e07a1f', ice: '#f3c6d8', amb: '#f4f1ea', fire: '#c8322a', tow: '#e0a83a', rare: '#2f7a72', sweep: '#cfc6a6', garb: '#7d8f4e', crew: '#d98a2b',
    mix: '#9aa0a6', boat: '#e9e2d0' }, trim: '#3f5a7a', bay: ['#6b6258', '#857a6c'],
  ped: { cop: '#2f4f8f', swat: '#2c3138',   // Z123: the anti-terror squad's dark kit
    p1: '#ff8a24', p2: '#b07cff', p3: '#ff5f9e', p4: '#33d0e6', p5: '#a6dd45', p6: '#6f9dff', burnt: '#2a1a12', grey: '#a8a296', courier: '#ffd24a', rival: '#e0453a' },
  shadow: 'rgba(12,7,4,0.42)', ink: '#fff1dc', inkDark: '#1a120c',
  grass: '#4f5a2e', grassSpeck: ['#5a6634', '#46502a', '#606b37'], path: '#9a8a72', zebra: 'rgba(236,222,196,0.72)', canopy: ['#3f4a22', '#55602c', '#2f3818'], trunk: '#4a3322',
  roofItem: { chimney: ['#7a3a26', '#5e2c1d'], hvac: ['#8d8a80', '#6b685f'], tank: ['#6a4a2e', '#4e3622'], mast: ['#c9c2b4', '#9a948a'] }, bridge: ['#9b8a74', '#76675a'], water: '#1d3942', waterHi: 'rgba(255,196,120,0.22)', quay: '#b3a38a',
};
function makePattern(px, paint) { const c = document.createElement('canvas'); c.width = c.height = px; paint(c.getContext('2d'), px); return g.createPattern(c, 'repeat'); }
const PAT = {};
function buildPatterns() {
  const R = rng(99);
  PAT.asphalt = makePattern(128, (x, n) => { x.fillStyle = MAT.asphalt; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) { x.fillStyle = MAT.asphaltSpeck[Math.floor(R() * 4)]; const s = 1 + Math.floor(R() * 2); x.fillRect(Math.floor(R() * n), Math.floor(R() * n), s, s); } });
  PAT.pave = makePattern(64, (x, n) => { x.fillStyle = MAT.pave; x.fillRect(0, 0, n, n); x.fillStyle = MAT.paveJoint;
    for (let k = 0; k < n; k += 16) { x.fillRect(k, 0, 1, n); x.fillRect(0, k, n, 1); }
    for (let i = 0; i < 120; i++) { x.globalAlpha = 0.25; x.fillRect(Math.floor(R() * n), Math.floor(R() * n), 1, 1); } x.globalAlpha = 1; });
  PAT.grass = makePattern(64, (x, n) => { x.fillStyle = MAT.grass; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 500; i++) { x.fillStyle = MAT.grassSpeck[Math.floor(R() * 3)]; x.fillRect(Math.floor(R() * n), Math.floor(R() * n), 1, 2); } });
  PAT.plaza = makePattern(64, (x, n) => { x.fillStyle = MAT.plaza; x.fillRect(0, 0, n, n); x.strokeStyle = MAT.plazaLine; x.lineWidth = 1;
    for (let k = -n; k < n; k += 8) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + n, n); x.stroke(); } });
  const gc = document.createElement('canvas'); gc.width = gc.height = 192; const gx = gc.getContext('2d'), id = gx.createImageData(192, 192);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.floor(R() * 255); id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gx.putImageData(id, 0, 0); PAT.grain = g.createPattern(gc, 'repeat');
}
