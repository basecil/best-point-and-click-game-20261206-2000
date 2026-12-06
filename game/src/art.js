// Painted scenes for The Lantern Keeper's Last Night. Every room is drawn
// fresh each frame on canvas: layered gradients, silhouettes, drifting
// stars and sea-sparkle, grain and a vignette, so the game looks hand
// painted while staying a handful of static files with no images at all.

export const W = 1280, H = 720, SCENE_TOP = 54, SCENE_BOT = 566;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function blob(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
// Deterministic pseudo-random from a seed, so stars/grain never flicker.
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function stars(c, t, seed, ymax = 330) {
  const r = rnd(seed);
  for (let i = 0; i < 150; i++) {
    const x = r() * W, y = SCENE_TOP + r() * (ymax - SCENE_TOP), s = r();
    c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    c.fillStyle = s > 0.85 ? '#ffe9b8' : '#dfe9ff';
    c.fillRect(x, y, s > 0.9 ? 2.4 : 1.4, s > 0.9 ? 2.4 : 1.4);
  }
  c.globalAlpha = 1;
}
function moon(c, x, y, r) {
  glow(c, x, y, r * 4.2, 'rgba(240,230,190,0.20)');
  blob(c, x, y, r, r, '#f4ecd2');
  blob(c, x - r * 0.35, y - r * 0.2, r * 0.16, r * 0.16, '#ddd2ae');
  blob(c, x + r * 0.3, y + r * 0.35, r * 0.12, r * 0.12, '#e2d8b8');
  blob(c, x + r * 0.1, y - r * 0.45, r * 0.1, r * 0.1, '#e2d8b8');
}
function sea(c, t, yTop, dark = '#123a5e', light = '#1d5a86') {
  c.fillStyle = grad(c, 0, yTop, 0, SCENE_BOT, [[0, light], [0.4, dark], [1, '#0a2440']]);
  c.fillRect(0, yTop, W, SCENE_BOT - yTop);
  const r = rnd(77);
  c.strokeStyle = 'rgba(190,225,255,0.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = yTop + 8 + r() * (SCENE_BOT - yTop - 20);
    const len = 14 + r() * 42, wob = Math.sin(t * 1.4 + i * 2.3) * 7;
    c.globalAlpha = 0.12 + r() * 0.3;
    c.beginPath(); c.moveTo(x + wob, y); c.lineTo(x + wob + len, y); c.stroke();
  }
  c.globalAlpha = 1;
}
function ship(c, x, y, s, lit) {
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-70, 0], [70, 0], [48, 22], [-48, 22]], '#1a2233');
  c.fillStyle = '#232f45'; c.fillRect(-34, -16, 52, 16);
  c.strokeStyle = '#101827'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-6, -16); c.lineTo(-6, -74); c.moveTo(30, -16); c.lineTo(30, -58); c.stroke();
  poly(c, [[-2, -72], [-2, -20], [26, -20]], lit ? '#e8ddc2' : '#8fa3bd');
  poly(c, [[34, -56], [34, -20], [56, -20]], lit ? '#dccfae' : '#7d92ad');
  if (lit) { glow(c, -20, -8, 26, 'rgba(255,205,110,0.55)'); blob(c, -20, -8, 4, 4, '#ffd98a'); }
  c.restore();
}
function grainAndVignette(c) {
  const r = rnd(1234);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i++) c.fillRect(r() * W, SCENE_TOP + r() * (SCENE_BOT - SCENE_TOP), 1.6, 1.6);
  const g = c.createRadialGradient(W / 2, 320, 340, W / 2, 320, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,6,16,0.5)');
  c.fillStyle = g; c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
}

// ---- Room 1: the cliff, cottage left, lighthouse right, cave mouth centre
export function paintCliff(c, t, st) {
  c.fillStyle = grad(c, 0, SCENE_TOP, 0, 420, [[0, '#0b1533'], [0.6, '#17305c'], [1, '#2a4d7d']]);
  c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
  stars(c, t, 41); moon(c, 1140, 130, 34);
  sea(c, t, 360);
  ship(c, 330 + Math.sin(t * 0.11) * 26, 392, 0.72, st.lit);
  // headland the keeper stands on
  poly(c, [[0, 470], [300, 432], [640, 448], [980, 436], [1280, 462], [1280, SCENE_BOT], [0, SCENE_BOT]], '#1d2b26');
  poly(c, [[0, 500], [340, 468], [720, 482], [1280, 496], [1280, SCENE_BOT], [0, SCENE_BOT]], '#16221d');
  const r = rnd(9);
  c.strokeStyle = 'rgba(120,190,140,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = 462 + r() * 92;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 + Math.sin(t * 2 + i) * 2, y - 9 - r() * 8); c.stroke();
  }
  // cottage
  poly(c, [[96, 452], [96, 330], [372, 330], [372, 452]], '#3d2f2a');
  poly(c, [[76, 336], [234, 252], [392, 336]], '#5a2e26');
  poly(c, [[76, 336], [234, 252], [392, 336], [372, 336], [234, 272], [96, 336]], '#6e3a2d');
  c.fillStyle = '#2c211d'; c.fillRect(310, 268, 30, 58);
  for (let i = 0; i < 4; i++) {
    const yy = 258 - i * 22 - (t * 14 % 22);
    c.globalAlpha = 0.16 - i * 0.03; blob(c, 326 + Math.sin(t + i) * 8 + i * 7, yy, 13 + i * 6, 9 + i * 4, '#cfd8e8');
  }
  c.globalAlpha = 1;
  glow(c, 160, 384, 74, 'rgba(255,190,90,0.35)');
  c.fillStyle = '#ffca7a'; c.fillRect(128, 356, 64, 56);
  c.strokeStyle = '#241a16'; c.lineWidth = 5; c.strokeRect(128, 356, 64, 56);
  c.beginPath(); c.moveTo(160, 356); c.lineTo(160, 412); c.moveTo(128, 384); c.lineTo(192, 384); c.stroke();
  c.fillStyle = st.cottageOpen ? '#191008' : '#4a3220'; c.fillRect(228, 356, 58, 96);
  c.strokeStyle = '#241a16'; c.strokeRect(228, 356, 58, 96);
  blob(c, 276, 406, 4, 4, '#d9a84e');
  // cave mouth in the cliff face
  poly(c, [[452, 452], [452, 372], [512, 322], [580, 372], [580, 452]], '#10151f');
  poly(c, [[470, 452], [470, 384], [516, 344], [562, 384], [562, 452]], '#05070d');
  glow(c, 516, 430, 60, 'rgba(90,220,200,0.16)');
  // lighthouse
  poly(c, [[968, 452], [990, 196], [1086, 196], [1108, 452]], '#e8e2d4');
  poly(c, [[982, 330], [1094, 330], [1100, 392], [976, 392]], '#b3402f');
  poly(c, [[990, 196], [1086, 196], [1090, 252], [986, 252]], '#b3402f');
  c.fillStyle = '#22293a'; c.fillRect(978, 176, 120, 22);
  c.fillStyle = st.lit ? '#ffd98a' : '#33415e'; c.fillRect(1000, 122, 76, 56);
  c.strokeStyle = '#141a28'; c.lineWidth = 5; c.strokeRect(1000, 122, 76, 56);
  c.beginPath(); c.moveTo(1025, 122); c.lineTo(1025, 178); c.moveTo(1051, 122); c.lineTo(1051, 178); c.stroke();
  poly(c, [[990, 122], [1038, 84], [1086, 122]], '#8c2f22');
  if (st.lit) {
    const a = Math.sin(t * 0.5) * 0.34;
    c.save(); c.translate(1038, 150); c.rotate(a);
    const bg = c.createLinearGradient(0, 0, -760, 0);
    bg.addColorStop(0, 'rgba(255,220,140,0.5)'); bg.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = bg; poly(c, [[0, -14], [-760, -120], [-760, 120], [0, 14]], bg);
    c.restore(); glow(c, 1038, 150, 120, 'rgba(255,214,120,0.5)');
  }
  c.fillStyle = st.towerOpen ? '#120d08' : '#3c2a1c'; c.fillRect(1012, 372, 52, 80);
  c.strokeStyle = '#1c1410'; c.strokeRect(1012, 372, 52, 80);
  blob(c, 1054, 414, 4, 4, '#d9a84e');
  // signpost, gull post, stone, rope, tide pool
  c.fillStyle = '#4a3826'; c.fillRect(816, 404, 9, 66);
  poly(c, [[800, 410], [872, 410], [884, 421], [800, 432]], '#6b4f30');
  poly(c, [[872, 438], [800, 438], [788, 449], [872, 460]], '#5d4429');
  c.fillStyle = '#3a2c1e'; c.fillRect(636, 418, 8, 48);
  blob(c, 640, 406, 17, 12, '#e9edf2'); blob(c, 656, 396, 9, 8, '#f4f7fa');
  poly(c, [[664, 396], [680, 400], [664, 404]], '#e8a33d');
  blob(c, 653, 394, 2, 2, '#141a28');
  poly(c, [[626, 402], [612, 392], [630, 412]], '#b9c4d4');
  blob(c, 566, 526, 42, 20, '#4b5563'); blob(c, 552, 514, 26, 15, '#5d6875');
  if (!st.tookRope) {
    c.strokeStyle = '#c9a86a'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(712, 534, 34, 13, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(712, 528, 24, 9, 0, 0, Math.PI * 2); c.stroke();
  }
  blob(c, 428, 542, 66, 17, '#1d5a86'); blob(c, 428, 540, 52, 12, '#2a76ab');
  c.strokeStyle = 'rgba(200,235,255,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(428, 540, 30 + Math.sin(t * 2) * 6, 7, 0, 0, Math.PI * 2); c.stroke();
  grainAndVignette(c);
}

// ---- Room 2: keeper's cottage interior
export function paintCottage(c, t, st) {
  c.fillStyle = grad(c, 0, SCENE_TOP, 0, SCENE_BOT, [[0, '#4a3527'], [1, '#2e2018']]);
  c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
  poly(c, [[0, 470], [1280, 470], [1280, SCENE_BOT], [0, SCENE_BOT]], '#241811');
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3;
  for (let x = 40; x < W; x += 90) { c.beginPath(); c.moveTo(x, 472); c.lineTo(x - 26, SCENE_BOT); c.stroke(); }
  // round window with the sea beyond
  glow(c, 640, 216, 130, 'rgba(120,170,230,0.25)');
  blob(c, 640, 216, 86, 86, '#17305c'); stars(c, t, 5, 300);
  c.save(); c.beginPath(); c.arc(640, 216, 86, 0, Math.PI * 2); c.clip();
  sea(c, t, 246); moon(c, 690, 168, 17); c.restore();
  c.strokeStyle = '#1d130c'; c.lineWidth = 10;
  c.beginPath(); c.arc(640, 216, 86, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(554, 216); c.lineTo(726, 216); c.moveTo(640, 130); c.lineTo(640, 302); c.stroke();
  // door out (left), stove with fire, mantel
  c.fillStyle = '#191008'; c.fillRect(56, 300, 76, 170);
  c.strokeStyle = '#120b06'; c.lineWidth = 6; c.strokeRect(56, 300, 76, 170);
  blob(c, 118, 392, 5, 5, '#d9a84e');
  c.fillStyle = '#20242e'; c.fillRect(196, 356, 128, 114);
  c.fillRect(244, 250, 32, 106);
  glow(c, 260, 416, 96, 'rgba(255,150,60,0.4)');
  c.fillStyle = '#ff9a3d'; c.fillRect(224, 386, 72, 58);
  for (let i = 0; i < 5; i++) {
    const fx = 234 + i * 14, fh = 26 + Math.sin(t * 9 + i * 2.1) * 10;
    poly(c, [[fx, 442], [fx + 7, 442 - fh], [fx + 14, 442]], i % 2 ? '#ffc65e' : '#ff7a2e');
  }
  c.strokeStyle = '#0e1016'; c.lineWidth = 5; c.strokeRect(224, 386, 72, 58);
  c.fillStyle = '#5d4429'; c.fillRect(186, 330, 150, 14);
  if (!st.tookMatches) { c.fillStyle = '#c8452c'; c.fillRect(292, 312, 34, 18); c.fillStyle = '#f2e3c2'; c.fillRect(298, 316, 22, 6); }
  blob(c, 226, 318, 13, 12, '#7d92ad'); c.fillStyle = '#7d92ad'; c.fillRect(236, 306, 16, 6);
  // table + logbook, drawer dresser, oil can, cat on rug
  c.fillStyle = '#5d4429'; c.fillRect(486, 424, 190, 16); c.fillRect(500, 440, 14, 52); c.fillRect(648, 440, 14, 52);
  poly(c, [[540, 424], [580, 404], [622, 424], [580, 414]], '#e8ddc2');
  c.strokeStyle = '#8a7a5c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(580, 406); c.lineTo(580, 420); c.stroke();
  glow(c, 520, 398, 56, 'rgba(255,200,110,0.4)');
  c.fillStyle = '#e8a33d'; c.fillRect(512, 392, 16, 30);
  poly(c, [[520, 392], [514, 376], [526, 376]], '#ffd98a');
  c.fillStyle = '#4a3524'; c.fillRect(724, 380, 168, 112);
  c.strokeStyle = '#2c1e12'; c.lineWidth = 4;
  c.strokeRect(738, 394, 140, 40); c.strokeRect(738, 444, 140, 40);
  blob(c, 808, 414, 5, 5, '#d9a84e'); blob(c, 808, 464, 5, 5, '#d9a84e');
  if (!st.tookOil) {
    c.fillStyle = '#8c4a2d'; c.fillRect(946, 466, 44, 54);
    poly(c, [[990, 474], [1018, 452], [1024, 462], [990, 492]], '#a85a36');
    c.strokeStyle = '#6e3a22'; c.lineWidth = 6;
    c.beginPath(); c.arc(968, 462, 17, Math.PI, 0); c.stroke();
    c.fillStyle = '#f2e3c2'; c.font = 'bold 15px Georgia'; c.fillText('OIL', 954, 498);
  }
  blob(c, 1086, 532, 120, 24, '#6e2f35'); blob(c, 1086, 532, 92, 17, '#7d3840');
  blob(c, 1086, 522, 42, 20, '#2b2b33'); blob(c, 1122, 510, 17, 15, '#33333d');
  poly(c, [[1110, 500], [1106, 484], [1118, 494]], '#33333d');
  poly(c, [[1130, 498], [1134, 482], [1138, 496]], '#33333d');
  c.strokeStyle = '#2b2b33'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(1048, 526); c.quadraticCurveTo(1018, 506, 1032, 488 + Math.sin(t * 2.4) * 6); c.stroke();
  blob(c, 1117, 510, 2.6, 3.4, '#ffd98a'); blob(c, 1129, 510, 2.6, 3.4, '#ffd98a');
  // shelf of jars + hanging herbs
  c.fillStyle = '#5d4429'; c.fillRect(950, 238, 220, 12);
  const jarCols = ['#7d9b6a', '#b3804d', '#6a8aa8', '#a85a6a', '#8aa86a'];
  jarCols.forEach((col, i) => { c.fillStyle = col; c.fillRect(962 + i * 42, 202, 28, 36); c.fillStyle = '#3a2c1e'; c.fillRect(966 + i * 42, 194, 20, 9); });
  grainAndVignette(c);
}

// ---- Room 3: tide cave under the cliff
export function paintCave(c, t, st) {
  c.fillStyle = grad(c, 0, SCENE_TOP, 0, SCENE_BOT, [[0, '#0d1220'], [0.7, '#16202e'], [1, '#0a0f18']]);
  c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
  // rock walls: layered jagged silhouettes
  poly(c, [[0, 54], [1280, 54], [1280, 210], [1050, 150], [820, 196], [560, 138], [300, 188], [90, 142], [0, 196]], '#1c2735');
  poly(c, [[0, 54], [1280, 54], [1280, 150], [980, 104], [700, 146], [420, 98], [160, 140], [0, 116]], '#131c28');
  for (let i = 0; i < 9; i++) { // stalactites
    const x = 120 + i * 140, len = 52 + (i % 3) * 30;
    poly(c, [[x - 17, 130], [x + 17, 130], [x, 130 + len]], '#22303f');
  }
  poly(c, [[0, 470], [320, 448], [700, 462], [1280, 452], [1280, SCENE_BOT], [0, SCENE_BOT]], '#141e28');
  poly(c, [[0, 512], [420, 492], [900, 504], [1280, 496], [1280, SCENE_BOT], [0, SCENE_BOT]], '#0f1720');
  // exit arch with moonlight
  poly(c, [[84, 470], [84, 330], [158, 262], [232, 330], [232, 470]], '#2a4d7d');
  poly(c, [[102, 470], [102, 344], [158, 288], [214, 344], [214, 470]], '#3a639b');
  moon(c, 158, 340, 15);
  glow(c, 158, 400, 130, 'rgba(150,190,240,0.22)');
  // glowing pool + crystals
  glow(c, 600, 532, 190, 'rgba(70,220,200,0.28)');
  blob(c, 600, 536, 176, 30, '#14524e'); blob(c, 600, 532, 150, 23, '#1d7a6e');
  c.strokeStyle = 'rgba(160,255,235,0.75)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(600, 532, 40 + i * 38 + Math.sin(t * 1.8 + i) * 7, 8 + i * 5, 0, 0, Math.PI * 2);
    c.stroke();
  }
  const crystal = (x, y, s, col) => {
    poly(c, [[x, y], [x + 13 * s, y - 62 * s], [x + 27 * s, y]], col);
    poly(c, [[x + 13 * s, y - 62 * s], [x + 27 * s, y], [x + 16 * s, y]], 'rgba(255,255,255,0.22)');
  };
  glow(c, 1064, 420, 130, 'rgba(150,110,255,0.3)');
  crystal(1016, 472, 1.25, '#7a5cc9'); crystal(1052, 472, 1.7, '#8f6fe0');
  crystal(1096, 472, 1.05, '#6a4cb5'); crystal(330, 486, 0.8, '#3fae9c'); crystal(356, 486, 0.55, '#57c4ae');
  // crank handle wedged in a rock (until taken)
  blob(c, 838, 500, 74, 40, '#26313f'); blob(c, 820, 476, 46, 30, '#303e4e');
  if (!st.tookCrank) {
    c.strokeStyle = '#c8ccd4'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(838, 478); c.lineTo(838, 424); c.lineTo(884, 424); c.stroke();
    c.fillStyle = '#8c4a2d'; c.fillRect(876, 410, 15, 30);
    glow(c, 852, 438, 54, 'rgba(220,230,255,0.25)');
  }
  if (!st.tookConch) {
    blob(c, 424, 538, 30, 19, '#e8c9b0');
    poly(c, [[398, 538], [368, 524], [392, 552]], '#d9ae8c');
    c.strokeStyle = '#b98a66'; c.lineWidth = 3;
    c.beginPath(); c.arc(432, 536, 13, 0.4, 5.4); c.stroke();
    c.beginPath(); c.arc(432, 536, 7, 0.4, 5.4); c.stroke();
  }
  // fireflies / drifting motes
  for (let i = 0; i < 22; i++) {
    const x = (i * 173 + Math.sin(t * 0.6 + i * 2.4) * 46 + 1280) % 1280;
    const y = 240 + (i * 67) % 260 + Math.cos(t * 0.8 + i) * 16;
    c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.6 + i * 1.3));
    blob(c, x, y, 2.6, 2.6, '#b8ffd9');
  }
  c.globalAlpha = 1;
  grainAndVignette(c);
}

// ---- Room 4: the lamp room at the top of the tower
export function paintLamp(c, t, st) {
  c.fillStyle = grad(c, 0, SCENE_TOP, 0, SCENE_BOT, [[0, '#101a30'], [1, '#0a1220']]);
  c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
  // glass panes all round: night sea beyond
  c.fillStyle = grad(c, 0, 90, 0, 430, [[0, '#14294e'], [1, '#1d4a73']]);
  c.fillRect(40, 90, 1200, 340);
  stars(c, t, 23, 300); moon(c, 1130, 150, 26);
  sea(c, t, 330);
  ship(c, 250 + Math.sin(t * 0.1) * 18, 366, 0.85, st.lit);
  c.strokeStyle = '#0c1424'; c.lineWidth = 12;
  c.strokeRect(40, 90, 1200, 340);
  c.lineWidth = 7;
  for (let x = 240; x < 1240; x += 200) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 430); c.stroke(); }
  c.beginPath(); c.moveTo(40, 260); c.lineTo(1240, 260); c.stroke();
  poly(c, [[0, 430], [1280, 430], [1280, SCENE_BOT], [0, SCENE_BOT]], '#1a2233');
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3;
  for (let x = 60; x < W; x += 110) { c.beginPath(); c.moveTo(x, 432); c.lineTo(x - 20, SCENE_BOT); c.stroke(); }
  // the great lens on its pedestal
  if (st.lit) glow(c, 640, 296, 330, 'rgba(255,214,120,0.55)');
  else glow(c, 640, 296, 170, 'rgba(160,190,230,0.16)');
  c.fillStyle = '#2b3448'; c.fillRect(566, 408, 148, 78);
  c.fillStyle = '#39445e'; c.fillRect(546, 392, 188, 20);
  c.fillStyle = '#22293a'; c.fillRect(600, 486, 80, 34);
  const lensCol = st.lit ? '#ffe3a1' : (st.lensClean ? '#bcd6f2' : '#7d8aa0');
  for (let i = 0; i < 5; i++) {
    const wdt = 150 - Math.abs(i - 2) * 26, y = 196 + i * 40;
    blob(c, 640, y + 20, wdt / 2, 21, lensCol);
    c.strokeStyle = 'rgba(20,28,44,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(640, y + 20, wdt / 2, 21, 0, 0, Math.PI * 2); c.stroke();
  }
  if (!st.lensClean) { // salt film smears
    c.globalAlpha = 0.4; blob(c, 606, 268, 44, 26, '#e6e2d2'); blob(c, 682, 330, 36, 20, '#e6e2d2');
    c.globalAlpha = 1;
  }
  if (st.lit) {
    const a = Math.sin(t * 0.5) * 0.3;
    c.save(); c.translate(640, 296); c.rotate(a);
    const bg = c.createLinearGradient(0, 0, -700, 0);
    bg.addColorStop(0, 'rgba(255,224,150,0.55)'); bg.addColorStop(1, 'rgba(255,224,150,0)');
    poly(c, [[0, -26], [-700, -150], [-700, 150], [0, 26]], bg);
    c.restore();
    blob(c, 640, 296, 30, 44, '#fff3cf');
  }
  // crank socket on the pedestal side
  blob(c, 892, 478, 30, 30, '#39445e');
  c.strokeStyle = '#141a28'; c.lineWidth = 5;
  c.beginPath(); c.arc(892, 478, 30, 0, Math.PI * 2); c.stroke();
  if (st.crankIn) {
    const a = st.lit ? t * 0.9 : 0.7;
    c.strokeStyle = '#c8ccd4'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(892, 478);
    c.lineTo(892 + Math.cos(a) * 52, 478 + Math.sin(a) * 52); c.stroke();
    blob(c, 892 + Math.cos(a) * 60, 478 + Math.sin(a) * 60, 10, 10, '#8c4a2d');
  } else {
    blob(c, 892, 478, 11, 11, '#0c1424');
  }
  // stairs door + keeper's log desk
  c.fillStyle = '#120d08'; c.fillRect(1128, 330, 74, 150);
  c.strokeStyle = '#0a0705'; c.lineWidth = 6; c.strokeRect(1128, 330, 74, 150);
  c.fillStyle = '#4a3524'; c.fillRect(96, 452, 150, 14); c.fillRect(108, 466, 12, 44); c.fillRect(222, 466, 12, 44);
  poly(c, [[132, 452], [168, 434], [204, 452], [168, 444]], '#e8ddc2');
  grainAndVignette(c);
}

// ---- Room 5: dawn harbor, the ending backdrop
export function paintHarbor(c, t, st) {
  c.fillStyle = grad(c, 0, SCENE_TOP, 0, 400, [[0, '#2a3a6e'], [0.55, '#7a5a7d'], [1, '#e89a5e']]);
  c.fillRect(0, SCENE_TOP, W, SCENE_BOT - SCENE_TOP);
  glow(c, 640, 392, 300, 'rgba(255,190,110,0.5)');
  blob(c, 640, 398, 52, 52, '#ffd98a');
  sea(c, t, 398, '#274a6e', '#c97e52');
  ship(c, st.ending === 1 ? 640 : 880, 420, 1.5, true);
  // dock
  poly(c, [[0, 500], [760, 486], [760, SCENE_BOT], [0, SCENE_BOT]], '#2c2118');
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 4;
  for (let x = 30; x < 760; x += 74) { c.beginPath(); c.moveTo(x, 494); c.lineTo(x - 14, SCENE_BOT); c.stroke(); }
  for (const x of [120, 330, 560, 716]) { c.fillStyle = '#1d150e'; c.fillRect(x, 470, 16, 70); }
  // lighthouse silhouette far right, lamp still turning
  poly(c, [[1150, 500], [1166, 300], [1214, 300], [1230, 500]], '#232038');
  poly(c, [[1166, 300], [1214, 300], [1210, 268], [1170, 268]], '#ffd98a');
  glow(c, 1190, 284, 90, 'rgba(255,214,120,0.55)');
  poly(c, [[1158, 268], [1190, 238], [1222, 268]], '#17142a');
  // gulls at dawn
  c.strokeStyle = 'rgba(30,26,48,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 190 + Math.sin(t * 0.7 + i * 2) * 24, y = 150 + (i % 3) * 44 + Math.cos(t + i) * 8;
    const f = Math.sin(t * 6 + i * 1.8) * 7;
    c.beginPath(); c.moveTo(x - 16, y + f); c.quadraticCurveTo(x, y - 7, x + 2, y);
    c.quadraticCurveTo(x + 10, y - 7, x + 20, y + f); c.stroke();
  }
  grainAndVignette(c);
}

// Mira the keeper: yellow raincoat, red scarf, lantern in hand.
export function paintKeeper(c, x, y, s, face, walkPhase, moving) {
  c.save(); c.translate(x, y); c.scale(s * face, s);
  blob(c, 0, 2, 30, 7, 'rgba(0,0,0,0.4)');
  const swing = moving ? Math.sin(walkPhase) * 15 : 0;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * -4 : Math.sin(walkPhase * 0.4) * 1.5;
  c.translate(0, bob);
  c.strokeStyle = '#26304a'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-4, -52); c.lineTo(-4 + swing, -4); c.stroke();
  c.beginPath(); c.moveTo(6, -52); c.lineTo(6 - swing, -4); c.stroke();
  c.fillStyle = '#171d2e';
  c.fillRect(-13 + swing, -9, 19, 9); c.fillRect(-3 - swing, -9, 19, 9);
  // coat
  poly(c, [[-21, -118], [21, -118], [27, -46], [-27, -46]], '#e8a33d');
  poly(c, [[-21, -118], [0, -118], [2, -46], [-27, -46]], '#d18f2e');
  c.fillStyle = '#b97a24'; c.fillRect(-27, -58, 54, 8);
  blob(c, 8, -96, 3.4, 3.4, '#7a5416'); blob(c, 8, -78, 3.4, 3.4, '#7a5416');
  // arms; front arm holds the lantern out
  c.strokeStyle = '#d18f2e'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(-16, -108); c.lineTo(-26 - swing * 0.5, -66); c.stroke();
  c.beginPath(); c.moveTo(16, -108); c.lineTo(38, -80); c.stroke();
  glow(c, 46, -58, 62, 'rgba(255,200,110,0.5)');
  c.strokeStyle = '#3a2c1e'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(38, -80); c.lineTo(46, -76); c.stroke();
  c.fillStyle = '#2b2b33'; c.fillRect(34, -76, 24, 34);
  c.fillStyle = '#ffd98a'; c.fillRect(39, -70, 14, 22);
  blob(c, 46, -59, 5, 8, '#fff3cf');
  // head, hair bun, scarf
  blob(c, 2, -136, 19, 21, '#e8b48c');
  c.beginPath(); c.arc(0, -142, 20, Math.PI * 0.95, Math.PI * 2.05); c.fillStyle = '#3a2418'; c.fill();
  blob(c, -18, -150, 9, 9, '#3a2418');
  blob(c, 12, -134, 2.6, 3.2, '#241a12');
  c.strokeStyle = '#a86a48'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(10, -124, 6, 0.3, 1.7); c.stroke();
  blob(c, 14, -126, 4.5, 3, 'rgba(230,120,90,0.55)');
  c.fillStyle = '#b3402f'; c.fillRect(-16, -120, 38, 11);
  poly(c, [[-14, -110], [2, -110], [-4, -82], [-18, -86]], '#9c3628');
  c.restore();
}

// Inventory icons, drawn in a 54x54 box centred on (x, y).
export function paintItem(c, id, x, y) {
  c.save(); c.translate(x, y);
  if (id === 'key') {
    c.strokeStyle = '#d9a84e'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(-12, -8, 11, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(18, 20); c.stroke();
    c.beginPath(); c.moveTo(10, 12); c.lineTo(20, 6); c.moveTo(16, 18); c.lineTo(26, 12); c.stroke();
  } else if (id === 'rope') {
    c.strokeStyle = '#c9a86a'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(0, 6, 20, 11, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(0, -2, 15, 8, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(14, 10); c.quadraticCurveTo(26, 20, 18, 26); c.stroke();
  } else if (id === 'oil') {
    c.fillStyle = '#8c4a2d'; c.fillRect(-15, -6, 30, 30);
    poly(c, [[15, -2], [27, -18], [31, -12], [15, 8]], '#a85a36');
    c.strokeStyle = '#6e3a22'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, -8, 12, Math.PI, 0); c.stroke();
    c.fillStyle = '#f2e3c2'; c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.fillText('OIL', 0, 14);
  } else if (id === 'matches') {
    c.fillStyle = '#c8452c'; c.fillRect(-22, -12, 44, 26);
    c.fillStyle = '#f2e3c2'; c.fillRect(-16, -6, 32, 8);
    c.strokeStyle = '#e8c98a'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(8, -12); c.lineTo(20, -28); c.stroke();
    blob(c, 21, -30, 4.5, 6, '#ff9a3d');
  } else if (id === 'cloth') {
    poly(c, [[-22, -14], [14, -20], [24, 8], [-8, 22], [-24, 10]], '#bcd6f2');
    poly(c, [[-22, -14], [0, -4], [-8, 22], [-24, 10]], '#9dbfdd');
    c.strokeStyle = 'rgba(70,100,140,0.6)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-14, -8); c.lineTo(8, 12); c.stroke();
  } else if (id === 'crank') {
    c.strokeStyle = '#c8ccd4'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-18, 18); c.lineTo(-18, -12); c.lineTo(14, -12); c.stroke();
    c.fillStyle = '#8c4a2d'; c.fillRect(10, -24, 13, 26);
    blob(c, -18, 20, 7, 7, '#8a8f99');
  } else if (id === 'conch') {
    blob(c, 2, 2, 22, 15, '#e8c9b0');
    poly(c, [[-16, 2], [-30, -8], [-22, 14]], '#d9ae8c');
    c.strokeStyle = '#b98a66'; c.lineWidth = 3;
    c.beginPath(); c.arc(8, 0, 10, 0.4, 5.4); c.stroke();
    c.beginPath(); c.arc(8, 0, 5, 0.4, 5.4); c.stroke();
  } else if (id === 'shell') {
    poly(c, [[0, 20], [-24, -8], [-12, -20], [12, -20], [24, -8]], '#e8a8b8');
    c.strokeStyle = 'rgba(150,70,95,0.7)'; c.lineWidth = 2.4;
    for (const dx of [-14, -6, 2, 10]) { c.beginPath(); c.moveTo(0, 18); c.lineTo(dx, -16); c.stroke(); }
  }
  c.restore();
}
