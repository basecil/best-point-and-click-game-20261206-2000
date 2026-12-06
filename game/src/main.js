// The Lantern Keeper's Last Night — a complete point-and-click adventure.
// 5 rooms, 18 hotspots, 8 inventory items, a 7-step puzzle chain and
// 2 endings. Mira keeps the lighthouse one last night: find the brass key,
// open the cottage, gather oil, matches and a lens cloth, haul the crank
// out of the tide cave with a rope, clean and light the great lens, and
// decide how to signal the ship feeling her way through the dark.
import { W, H, SCENE_TOP, SCENE_BOT, paintCliff, paintCottage, paintCave, paintLamp, paintHarbor, paintKeeper, paintItem } from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const ITEM_NAMES = {
  key: 'Brass key', rope: 'Coil of rope', shell: 'Pink shell', oil: 'Oil can',
  matches: 'Matches', cloth: 'Lens cloth', crank: 'Crank handle', conch: 'Conch shell',
};

let st;
function freshState() {
  return {
    room: 'cliff', x: 640, targetX: 640, face: 1, walkPhase: 0, moving: false,
    queue: null, inventory: [], selected: null, clicks: 0, startedAt: performance.now(),
    tookRope: false, tookShell: false, gotKey: false, cottageOpen: false, towerOpen: false,
    tookOil: false, tookMatches: false, tookCloth: false, tookCrank: false, tookConch: false,
    readLog: false, oiled: false, lensClean: false, crankIn: false, lit: false,
    ending: 0, choices: null, hover: null, muted: false, showLabels: !!shotMode,
    dialogue: { who: 'Mira', text: 'Last night on the light. The supply ship is due through the reef — and the great lamp is dark. Not on my watch.', shown: 0 },
  };
}
st = freshState();

function say(who, text) {
  st.dialogue = { who, text, shown: shotMode ? text.length : 0 };
  statusEl.textContent = who + ': ' + text;
}
function give(id) { if (!st.inventory.includes(id)) st.inventory.push(id); chime(880); }
function has(id) { return st.inventory.includes(id); }
function objective() {
  if (st.ending) return 'Dawn. The light kept its promise.';
  if (st.lit) return 'Signal the ship: click her lights through the glass.';
  if (!st.gotKey) return 'Find a way into the cottage. Keepers hide keys close.';
  if (!st.cottageOpen) return 'Unlock the cottage door with the brass key.';
  if (!st.tookOil || !st.tookMatches || !st.tookCloth) return 'Gather what the lamp needs: oil, matches, and a clean lens cloth.';
  if (!st.tookCrank) return 'The lens will not turn without its crank. Try the tide cave.';
  if (!st.towerOpen) return 'Climb the tower: unlock the lighthouse door.';
  if (!st.lensClean) return 'Clean the salt film off the great lens.';
  if (!st.oiled) return 'Fill the lamp with oil.';
  if (!st.crankIn) return 'Fit the crank into its socket.';
  return 'Light the lamp.';
}

// ---- Hotspots: 18 across 4 playable rooms. act() runs when Mira arrives.
const HOTSPOTS = {
  cliff: [
    { id: 'cottage-door', name: 'Cottage door', x: 218, y: 346, w: 78, h: 112, walkX: 300, act() {
      if (st.cottageOpen) return go('cottage', 170);
      if (st.selected === 'key' || has('key')) {
        st.cottageOpen = true; st.selected = null; chime(660);
        say('Mira', 'There. Forty years that key has slept under the stone, and it still turns sweet.');
      } else say('Mira', 'Locked. My own cottage, locked against me. The spare key sleeps somewhere close — keepers always hide it close.');
    } },
    { id: 'tower-door', name: 'Lighthouse door', x: 1000, y: 362, w: 76, h: 98, walkX: 960, act() {
      if (st.towerOpen) return go('lamp', 1080);
      if (st.selected === 'key' || has('key')) {
        st.towerOpen = true; st.selected = null; chime(660);
        say('Mira', 'One key for cottage and tower. Old Tomas cut it that way, bless him.');
      } else say('Mira', 'Locked fast. The lamp room might as well be the moon without the brass key.');
    } },
    { id: 'cave-mouth', name: 'Tide cave', x: 452, y: 322, w: 128, h: 134, walkX: 540, act() { go('cave', 300); } },
    { id: 'stone', name: 'Flat stone', x: 516, y: 492, w: 104, h: 52, walkX: 580, act() {
      if (!st.gotKey) {
        st.gotKey = true; give('key');
        say('Mira', 'Under the flat stone, same as always. Hello, old friend.');
      } else say('Mira', 'Just cold earth and a beetle with opinions.');
    } },
    { id: 'rope', name: 'Coil of rope', x: 668, y: 508, w: 92, h: 48, walkX: 700, act() {
      if (!st.tookRope) { st.tookRope = true; give('rope'); say('Mira', 'Good rope. A keeper never walks past good rope.'); }
      else say('Mira', 'The gulls have claimed the rest of the jetty.');
    } },
    { id: 'tide-pool', name: 'Tide pool', x: 356, y: 516, w: 146, h: 44, walkX: 440, act() {
      if (!st.tookShell) { st.tookShell = true; give('shell'); say('Mira', 'A pink shell, still warm from the day. For luck, then.'); }
      else say('Mira', 'A crab is conducting an orchestra of one. I shall not interrupt.');
    } },
    { id: 'gull', name: 'Gull', x: 606, y: 378, w: 80, h: 52, walkX: 620, act() {
      say('Gull', st.lit ? 'Kreee! (Translation: fine work, keeper.)' : 'Kreee. (Translation: the ship is coming, and your lamp is dark.)');
    } },
    { id: 'signpost', name: 'Signpost', x: 784, y: 398, w: 104, h: 76, walkX: 800, act() {
      say('Mira', '“Cottage. Cave. Light.” Forty years, and I still read it like the tide table.');
    } },
  ],
  cottage: [
    { id: 'door-out', name: 'Door to the cliff', x: 48, y: 292, w: 92, h: 180, walkX: 170, act() { go('cliff', 330); } },
    { id: 'stove', name: 'Stove', x: 188, y: 344, w: 144, h: 128, walkX: 300, act() {
      say('Mira', 'Warm as a held hand. Whoever keeps this light next, I hope the stove is kind to them.');
    } },
    { id: 'matches', name: 'Matches on the mantel', x: 282, y: 300, w: 56, h: 40, walkX: 330, act() {
      if (!st.tookMatches) { st.tookMatches = true; give('matches'); say('Mira', 'Dry matches. The whole night turns on small dry things.'); }
      else say('Mira', 'Mantel’s bare but for the kettle.');
    } },
    { id: 'logbook', name: 'Keeper’s logbook', x: 530, y: 396, w: 104, h: 44, walkX: 580, act() {
      st.readLog = true;
      say('Logbook', '“Lens cloth in the dresser drawer. Crank handle left in the tide cave, wedged in the black rock — take a rope to haul it free.”');
    } },
    { id: 'drawer', name: 'Dresser drawer', x: 724, y: 380, w: 168, h: 112, walkX: 790, act() {
      if (!st.tookCloth) { st.tookCloth = true; give('cloth'); say('Mira', 'The lens cloth, folded like a flag. Salt film does not stand a chance.'); }
      else say('Mira', 'Spare wicks, twine, and forty years of buttons.');
    } },
    { id: 'oil', name: 'Oil can', x: 936, y: 440, w: 96, h: 84, walkX: 940, act() {
      if (!st.tookOil) { st.tookOil = true; give('oil'); say('Mira', 'Full to the brim. Enough oil to argue with the dark all night.'); }
      else say('Mira', 'A ring of oil on the boards, shaped like a small moon.');
    } },
    { id: 'cat', name: 'Cat', x: 1024, y: 478, w: 130, h: 66, walkX: 1010, act() {
      say('Cat', st.lit ? 'Mrrp. (Translation: you may retire now.)' : 'Mrrp. (Translation: the lamp, Mira. The lamp.)');
    } },
  ],
  cave: [
    { id: 'cave-exit', name: 'Cave mouth', x: 84, y: 262, w: 148, h: 210, walkX: 280, act() { go('cliff', 560); } },
    { id: 'crank-rock', name: 'Crank in the black rock', x: 764, y: 398, w: 150, h: 110, walkX: 760, act() {
      if (st.tookCrank) return say('Mira', 'The rock keeps the shape of it, like a held breath let go.');
      if (st.selected === 'rope' || has('rope')) {
        st.tookCrank = true; st.selected = null; give('crank'); chime(740);
        say('Mira', 'Rope round the handle, lean back… there she comes! The crank, free at last.');
      } else say('Mira', 'The crank handle, wedged fast in the black rock. Bare hands will not shift it — I need leverage. A rope, say.');
    } },
    { id: 'conch', name: 'Conch shell', x: 360, y: 506, w: 104, h: 52, walkX: 440, act() {
      if (!st.tookConch) { st.tookConch = true; give('conch'); say('Mira', 'Hold it up and the whole sea is in your ear. I will keep this one.'); }
      else say('Mira', 'The pool keeps its own counsel now.');
    } },
    { id: 'pool', name: 'Glowing pool', x: 448, y: 492, w: 304, h: 66, walkX: 620, act() {
      say('Mira', 'Sea-fire, the old keepers called it. Tiny lives, making their own light. We are not so different.');
    } },
    { id: 'crystals', name: 'Violet crystals', x: 1000, y: 380, w: 140, h: 100, walkX: 960, act() {
      say('Mira', 'Violet as dusk trapped in stone. Leave them be — the cave wears them better than I would.');
    } },
  ],
  lamp: [
    { id: 'lens', name: 'Great lens', x: 540, y: 186, w: 200, h: 222, walkX: 560, act() {
      if (st.selected === 'cloth' || (!st.lensClean && has('cloth'))) {
        st.lensClean = true; st.selected = null; chime(980);
        say('Mira', 'Round and round, gentle as washing a face. There — clear as spring water.');
      } else if (!st.lensClean) say('Mira', 'Salt film over every prism. A lit lamp behind that would only glow like a fogged window. I need the lens cloth.');
      else say('Mira', st.lit ? 'It turns, and the whole sea takes notes.' : 'Clear and ready. It only wants fire now.');
    } },
    { id: 'lamp-base', name: 'Lamp', x: 546, y: 392, w: 188, h: 96, walkX: 660, act() {
      if (st.lit) return say('Mira', 'Burning steady. Forty years, and it still feels like a small sun agreeing with me.');
      if (st.selected === 'oil' || (!st.oiled && has('oil'))) {
        st.oiled = true; st.selected = null; chime(700);
        say('Mira', 'Oil in, wick trimmed. The lamp drinks deep.');
        return;
      }
      if (st.selected === 'matches' || (st.oiled && has('matches'))) {
        const missing = [];
        if (!st.lensClean) missing.push('a clean lens');
        if (!st.crankIn) missing.push('the crank fitted, so the beam can turn');
        if (missing.length) return say('Mira', 'Not yet. Light it now and it wastes the night: it still needs ' + missing.join(' and ') + '.');
        st.lit = true; st.selected = null; chime(1180); setTimeout(() => chime(1480), 180);
        say('Mira', 'There she burns! Now — the ship. How shall I speak to her?');
        st.choices = [
          { label: 'Flash three times: “Follow me in”', ending: 1 },
          { label: 'Hold the beam steady on the reef', ending: 2 },
        ];
        return;
      }
      say('Mira', st.oiled ? 'Oiled and waiting. Matches, Mira. Where did I put— ah. In my pocket, like always.' : 'Dry as a bone. No oil, no light, and a ship feeling for the reef in the dark.');
    } },
    { id: 'socket', name: 'Crank socket', x: 852, y: 438, w: 84, h: 84, walkX: 850, act() {
      if (st.crankIn) return say('Mira', st.lit ? 'Turning sweet and slow, sweeping the reef clean.' : 'Fitted. Once she burns, this is what makes the beam sweep.');
      if (st.selected === 'crank' || has('crank')) {
        st.crankIn = true; st.selected = null; chime(760);
        say('Mira', 'In it goes, snug as a key in a lock. The lens can turn again.');
      } else say('Mira', 'An empty socket where the crank handle belongs. Without it the beam cannot sweep.');
    } },
    { id: 'ship', name: 'Ship through the glass', x: 150, y: 300, w: 210, h: 96, walkX: 300, act() {
      if (!st.lit) return say('Mira', 'There she is — one small light, feeling for the channel. Hold on, love. Hold on.');
      st.choices = [
        { label: 'Flash three times: “Follow me in”', ending: 1 },
        { label: 'Hold the beam steady on the reef', ending: 2 },
      ];
      say('Mira', 'She is watching for my word. How shall I speak to her?');
    } },
    { id: 'stairs', name: 'Stairs down', x: 1120, y: 322, w: 90, h: 160, walkX: 1080, act() { go('cliff', 960); } },
    { id: 'log-desk', name: 'Log desk', x: 88, y: 426, w: 166, h: 70, walkX: 220, act() {
      say('Logbook', '“Last night. Wind NW, sea moderate. One ship due. Lamp to be lit by hand, as always. — M.”');
    } },
  ],
  harbor: [],
};
const ROOM_PAINT = { cliff: paintCliff, cottage: paintCottage, cave: paintCave, lamp: paintLamp, harbor: paintHarbor };
const ROOM_WALK_Y = { cliff: 548, cottage: 542, cave: 548, lamp: 550, harbor: 540 };

function go(room, x) {
  st.room = room; st.x = x; st.targetX = x; st.queue = null; st.hover = null;
  const lines = {
    cottage: 'Home. Kettle, cat, and everything the lamp needs, if I remember where I put it.',
    cave: 'The tide cave. Mind the pool — it glows, and it bites ankles with cold.',
    lamp: 'The lamp room. The whole sea is out there, waiting to see if I still remember how.',
    cliff: 'The cliff path. Wind, gulls, and one dark lamp above me.',
  };
  if (lines[room]) say('Mira', lines[room]);
}
function finish(ending) {
  st.ending = ending; st.choices = null; st.room = 'harbor'; st.x = 430; st.targetX = 430;
  chime(880); setTimeout(() => chime(1100), 220); setTimeout(() => chime(1320), 440);
  say('Mira', ending === 1
    ? 'Three flashes, and she turned like she trusted me. She is in, safe past the reef. Last night, and the light kept its promise.'
    : 'I held the beam on the reef till dawn, and she read the water by it, slow and sure. Safe. Last night, and the light kept its promise.');
}

// ---- Audio: waves and chimes from oscillators/noise, no files, M mutes.
let audio = null;
function ensureAudio() {
  if (audio || shotMode) return;
  try {
    const AC = new (window.AudioContext || window.webkitAudioContext)();
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = AC.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 480;
    const gain = AC.createGain(); gain.gain.value = 0.05;
    const lfo = AC.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = AC.createGain(); lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    src.connect(filt); filt.connect(gain); gain.connect(AC.destination);
    src.start(); lfo.start();
    audio = { AC, gain };
  } catch { audio = null; }
}
function chime(freq) {
  if (!audio || st.muted) return;
  const { AC } = audio, o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.12, AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.9);
  o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.95);
}

// ---- Shot modes: real renders staged for the screenshots, each showing a
// painted scene, Mira, labelled hotspots, a dialogue line and inventory.
if (shotMode) {
  const stage = {
    cliff: () => { st.x = 585; st.inventory = ['key', 'rope'];
      say('Mira', 'Last night on the light. The ship is due through the reef — and the great lamp is dark.'); },
    cottage: () => { st.room = 'cottage'; st.cottageOpen = true; st.gotKey = true; st.x = 425; st.inventory = ['key', 'oil', 'matches'];
      say('Logbook', '“Lens cloth in the dresser drawer. Crank in the tide cave — take a rope to haul it free.”'); },
    cave: () => { st.room = 'cave'; st.gotKey = true; st.cottageOpen = true; st.tookOil = st.tookMatches = st.tookCloth = true; st.x = 465; st.inventory = ['rope', 'conch'];
      say('Mira', 'Sea-fire in the pool, and the crank wedged in the black rock. Rope round it, then — heave.'); },
    lamp: () => { st.room = 'lamp'; st.gotKey = true; st.cottageOpen = true; st.tookOil = st.tookMatches = st.tookCloth = st.tookCrank = true; st.towerOpen = true; st.x = 500; st.lensClean = true; st.oiled = true; st.crankIn = true; st.lit = true;
      st.inventory = ['key', 'matches'];
      say('Mira', 'There she burns! Now — the ship. How shall I speak to her?'); },
  };
  (stage[shotMode] || stage.cliff)();
  st.targetX = st.x;
}

// ---- Input
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
function hotspotAt(p) {
  return (HOTSPOTS[st.room] || []).find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) || null;
}
const INV_Y = 648, INV_X0 = 600, INV_SLOT = 66;
function inventoryAt(p) {
  if (p.y < INV_Y - 32 || p.y > INV_Y + 32) return null;
  const i = Math.floor((p.x - INV_X0 + 33) / INV_SLOT);
  return i >= 0 && i < st.inventory.length ? st.inventory[i] : null;
}
canvas.addEventListener('pointermove', (e) => { st.hover = hotspotAt(toGame(e)); });
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (audio && audio.AC.state === 'suspended') audio.AC.resume();
  const p = toGame(e);
  st.clicks++;
  if (st.choices) {
    st.choices.forEach((ch, i) => {
      const bx = 340, by = 452 + i * 52;
      if (p.x >= bx && p.x <= bx + 600 && p.y >= by && p.y <= by + 44) finish(ch.ending);
    });
    return;
  }
  if (st.ending) {
    if (p.x >= 520 && p.x <= 760 && p.y >= 500 && p.y <= 548) restart();
    return;
  }
  const item = inventoryAt(p);
  if (item) {
    st.selected = st.selected === item ? null : item;
    say('Mira', st.selected ? ITEM_NAMES[item] + '. Now — where does it belong? Click a hotspot to use it.' : 'Back in the pocket it goes.');
    return;
  }
  const h = hotspotAt(p);
  if (h) { st.targetX = h.walkX; st.queue = h; return; }
  if (p.y > SCENE_TOP && p.y < SCENE_BOT) { st.targetX = Math.max(60, Math.min(1220, p.x)); st.queue = null; }
});
function restart() { const muted = st.muted; st = freshState(); st.muted = muted; }
window.addEventListener('keydown', (e) => {
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') { st.targetX = Math.max(60, st.x - 180); st.queue = null; }
  if (k === 'arrowright' || k === 'd') { st.targetX = Math.min(1220, st.x + 180); st.queue = null; }
  if (k === 'h') say('Hint', objective());
  if (k === 'r') restart();
  if (k === 'm') { st.muted = !st.muted; if (audio) audio.gain.gain.value = st.muted ? 0 : 0.05; }
  if (k === 'l') st.showLabels = !st.showLabels;
});

// ---- Rendering: objective bar, painted room, Mira, hotspot labels,
// dialogue box, inventory strip.
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function wrap(text, maxWidth) {
  const words = text.split(' '), lines = [];
  let line = '';
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxWidth && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  return lines;
}
function draw(t) {
  ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
  ROOM_PAINT[st.room](ctx, t, st);
  // hotspot affordances: soft glow dots, nameplates on hover / in shots
  for (const h of HOTSPOTS[st.room] || []) {
    const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
    const active = st.hover === h;
    const pulse = 0.55 + 0.35 * Math.sin(t * 3 + cx * 0.01);
    ctx.globalAlpha = active ? 0.95 : pulse * 0.7;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(cx, h.y + 14, active ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (active || st.showLabels) {
      ctx.font = '600 19px Georgia';
      const label = (st.selected && active ? 'Use ' + ITEM_NAMES[st.selected] + ' on ' : '') + h.name;
      const tw = ctx.measureText(label).width + 24;
      const lx = Math.max(8, Math.min(W - tw - 8, cx - tw / 2)), ly = Math.max(SCENE_TOP + 6, h.y - 40);
      ctx.fillStyle = 'rgba(10,14,28,0.88)'; roundRect(lx, ly, tw, 32, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center'; ctx.fillText(label, lx + tw / 2, ly + 22);
    }
  }
  paintKeeper(ctx, st.x, ROOM_WALK_Y[st.room], 1.06, st.face, st.walkPhase, st.moving);
  // objective bar
  ctx.fillStyle = 'rgba(8,12,24,0.94)'; ctx.fillRect(0, 0, W, SCENE_TOP);
  ctx.fillStyle = '#ffd98a'; ctx.font = '700 21px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('✦ The Lantern Keeper’s Last Night', 20, 35);
  ctx.fillStyle = '#cfe0f4'; ctx.font = '19px Georgia'; ctx.textAlign = 'right';
  ctx.fillText(objective(), W - 20, 35);
  // bottom panel: dialogue left, inventory right
  ctx.fillStyle = 'rgba(8,12,24,0.96)'; ctx.fillRect(0, SCENE_BOT, W, H - SCENE_BOT);
  ctx.strokeStyle = 'rgba(255,217,138,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, SCENE_BOT); ctx.lineTo(W, SCENE_BOT); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = '700 19px Georgia';
  ctx.fillText(st.dialogue.who, 24, SCENE_BOT + 34);
  ctx.fillStyle = '#eef3fb'; ctx.font = '20px Georgia';
  const shownText = st.dialogue.text.slice(0, Math.floor(st.dialogue.shown));
  wrap(shownText, 520).slice(0, 4).forEach((line, i) => ctx.fillText(line, 24, SCENE_BOT + 64 + i * 25));
  // inventory strip
  ctx.fillStyle = '#9db4d4'; ctx.font = '600 15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an item, then a hotspot', INV_X0 - 33, SCENE_BOT + 28);
  for (let i = 0; i < 8; i++) {
    const cx = INV_X0 + i * INV_SLOT;
    ctx.fillStyle = 'rgba(30,42,68,0.85)'; roundRect(cx - 30, INV_Y - 32, 60, 64, 10); ctx.fill();
    const id = st.inventory[i];
    if (id && st.selected === id) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(140,170,215,0.35)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (id) {
      paintItem(ctx, id, cx, INV_Y - 4);
      ctx.fillStyle = '#dbe7f7'; ctx.font = '12.5px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[id].split(' ').pop(), cx, INV_Y + 26);
    }
  }
  ctx.fillStyle = '#7d92b5'; ctx.font = '15px Georgia'; ctx.textAlign = 'right';
  ctx.fillText('H hint · L labels · M ' + (st.muted ? 'unmute' : 'mute') + ' · R restart', W - 18, H - 14);
  // finale choices
  if (st.choices) {
    st.choices.forEach((ch, i) => {
      const bx = 340, by = 452 + i * 52;
      ctx.fillStyle = 'rgba(10,16,32,0.92)'; roundRect(bx, by, 600, 44, 12); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffe9b8'; ctx.font = '600 21px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(ch.label, bx + 300, by + 29);
    });
  }
  if (st.ending) {
    const mins = Math.max(1, Math.round((performance.now() - st.startedAt) / 60000));
    ctx.fillStyle = 'rgba(10,14,28,0.82)'; roundRect(390, 150, 500, 150, 16); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '700 34px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('✦ THE END ✦', 640, 205);
    ctx.fillStyle = '#eef3fb'; ctx.font = '20px Georgia';
    ctx.fillText('Ending ' + st.ending + ' of 2 · ' + st.clicks + ' clicks · about ' + mins + ' min', 640, 242);
    ctx.fillText('Carried home: ' + (st.inventory.map((i) => ITEM_NAMES[i].split(' ').pop()).join(', ') || 'none'), 640, 272);
    ctx.fillStyle = 'rgba(10,16,32,0.92)'; roundRect(520, 500, 240, 48, 12); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.stroke();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '600 21px Georgia';
    ctx.fillText('↻ Play again (R)', 640, 531);
  }
}

let last = performance.now(), frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dx = st.targetX - st.x;
  st.moving = Math.abs(dx) > 4 && !st.ending;
  if (st.moving) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
    st.x += step; st.face = step > 0 ? 1 : -1; st.walkPhase += dt * 11;
  } else if (st.queue) {
    const h = st.queue; st.queue = null;
    const USES = { 'cottage-door': ['key'], 'tower-door': ['key'], 'crank-rock': ['rope'],
      lens: ['cloth'], 'lamp-base': ['oil', 'matches'], socket: ['crank'] };
    if (st.selected && !(USES[h.id] || []).includes(st.selected)) {
      say('Mira', 'The ' + ITEM_NAMES[st.selected].toLowerCase() + ' does not belong there. Think, Mira.');
      st.selected = null;
    } else h.act();
  }
  if (st.dialogue.shown < st.dialogue.text.length) st.dialogue.shown += dt * 55;
  // letterbox the 1280x720 stage into the window
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(now / 1000);
  frames++;
  if (shotMode && frames > 12) window.__shotReady = true;
  requestAnimationFrame(frame);
}
function resize() { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; }
addEventListener('resize', resize); resize();
window.__state = () => st;
requestAnimationFrame(frame);
