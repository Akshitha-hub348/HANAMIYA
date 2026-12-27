import { state, GAMES, totalStars, stampCount } from './state.js';
import { renderHanaSVG } from './hana.js';
import { sfx, boop, perfectSfx, oopsSfx, winFanfare, shrineBell } from './audio.js';
import { burstConfetti, breeze } from './world.js';

const WORLD_W = 3200;

function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Same crisp woodblock 5-petal cream blossoms as our home world!
function buildBloomSprites() {
  const tones = [
    { petal: '#ebd1bc', edge: '#33241f', center: '#8e1f23' },
    { petal: '#f7e9d6', edge: '#2a1f1b', center: '#9b2226' },
    { petal: '#fffaf1', edge: '#2a1f1b', center: '#cf2d2a' },
    { petal: '#f8d2da', edge: '#33241f', center: '#9b2226' },
  ];
  return tones.map(t => {
    const o = document.createElement('canvas');
    o.width = o.height = 64;
    const x = o.getContext('2d');
    x.translate(32, 32);
    for (let i = 0; i < 5; i++) {
      x.rotate((Math.PI * 2) / 5);
      x.fillStyle = t.petal;
      x.strokeStyle = t.edge;
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(-11, -7, -12, -23, -4, -26);
      x.lineTo(0, -21);
      x.lineTo(4, -26);
      x.bezierCurveTo(12, -23, 11, -7, 0, 0);
      x.closePath();
      x.fill();
      x.stroke();
    }
    x.strokeStyle = t.center;
    x.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5); x.stroke();
      x.fillStyle = t.center;
      x.beginPath(); x.arc(Math.cos(a) * 9, Math.sin(a) * 9, 1.35, 0, Math.PI * 2); x.fill();
    }
    return o;
  });
}

function buildStreetTree(x, baseY, s, tilt, depth, trunkLen, seed) {
  const rand = mulberry32(seed);
  const rr = (a, b) => a + rand() * (b - a);
  const segments = [];
  const clusters = [];

  const branch = (x1, y1, ang, len, lw, d) => {
    const bend = rr(-22, 22) * s;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;
    segments.push({
      x1, y1,
      cx: (x1 + x2) / 2 + bend,
      cy: (y1 + y2) / 2 + rr(-8, 8) * s,
      x2, y2, lw, d,
    });
    if (d <= 2) {
      const r = rr(d === 0 ? 48 : 34, d === 0 ? 74 : 54) * s;
      const items = [];
      const count = d === 0 ? 28 : 16;
      for (let i = 0; i < count; i++) {
        const a = rr(0, Math.PI * 2);
        const dist = Math.sqrt(rand()) * r;
        const ox = Math.cos(a) * dist;
        const oy = Math.sin(a) * dist * 0.7;
        const sz = rr(20, 38) * s * (d === 0 ? 1.05 : 0.88);
        const tone = oy > r * 0.16 ? 0 : oy < -r * 0.24 ? 2 : (i % 4 === 0 ? 3 : 1);
        items.push({ ox, oy, sz, tone, rot: rr(0, 6.28), phase: rr(0, 6.28) });
      }
      clusters.push({ x: x2, y: y2, r, items, d });
    }
    if (d > 0) {
      const spreads = d === depth ? [-0.54, 0.04, 0.56] : [-0.62, 0.54];
      for (const sp of spreads) {
        branch(x2, y2, ang + sp + rr(-0.16, 0.16), len * rr(0.70, 0.80), lw * 0.60, d - 1);
      }
    }
  };
  branch(x, baseY, tilt, trunkLen * s, 36 * s, depth);
  clusters.sort((a, b) => b.d - a.d);
  return { x, baseY, s, segments, clusters };
}

const LANDMARKS = [
  { id: 'torii', x: 240, icon: '⛩', name: 'Torii Gate', action: 'Ring Blessing', note: 'Salute the sacred Torii and send golden petals swirling.' },
  { id: 'ema', x: 700, icon: '🪵', name: 'Wish Board', action: 'Hang Wish', note: 'Hang a golden ema plaque with a wish for next spring.' },
  { id: 'yatai', x: 1180, icon: '🍡', name: 'Tea & Yatai', action: 'Grab Snack', note: 'Cozy ramen & dango stalls beside the red tea parasol.' },
  { id: 'furin', x: 1640, icon: '🎐', name: 'Chime Arch', action: 'Play Chimes', note: 'Tap individual glass chimes or ring a breezy melody!' },
  { id: 'bridge', x: 2100, icon: '🌉', name: 'Koi Bridge', action: 'Feed Koi', note: 'Climb the arch or tap the pond to toss crumbs to the koi.' },
  { id: 'taiko', x: 2560, icon: '🥁', name: 'Taiko Stage', action: 'Beat Drum', note: 'Tap the drum to build a lively festival rhythm combo!' },
  { id: 'shrine', x: 2960, icon: '✦', name: 'Explorer Shrine', action: 'Fireworks!', note: 'Launch Hanami fireworks across the open sky!' },
];

const MOODS = [
  { id: 'day', label: 'Day', sky: ['#c82c29', '#dc4436', '#f28c63'], mtnFar: '#992422', mtnNear: '#7a1c1d', sun: '#faf0df', haze: 'rgba(250, 224, 198, 0.36)', glow: 0.42 },
  { id: 'dusk', label: 'Dusk', sky: ['#7d1b28', '#c63b33', '#f29f54'], mtnFar: '#5e1720', mtnNear: '#471219', sun: '#ffe3a3', haze: 'rgba(244, 174, 108, 0.34)', glow: 0.72 },
  { id: 'night', label: 'Night', sky: ['#260d14', '#4a1820', '#852b28'], mtnFar: '#2e1017', mtnNear: '#1e0b10', sun: '#faf0df', haze: 'rgba(243, 184, 110, 0.16)', glow: 1.0 },
];

const WISHES = [
  '“Endless warm dango!”',
  '“May every spring bloom bright.”',
  '“More adventures with friends!”',
  '“Clear skies over the bridge!”',
  '“Safe travels, little explorer!”',
  '“Lucky koi & sunny trails!”',
];

const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

export function mountStreet(container, { onBack, onPassport, onHanabi }) {
  container.innerHTML = `
    <section class="street-wrap" aria-label="Grand Sakura Festival Street">
      <canvas id="street-cv" class="street-cv"></canvas>

      <div class="street-top">
        <button class="btn-util" id="st-back">Promenade</button>
        <nav class="street-map" aria-label="Festival Street Landmarks">
          ${LANDMARKS.map(l => `
            <button type="button" class="map-dot" data-jump="${l.x}" data-id="${l.id}" title="${l.name}">
              <span>${l.icon}</span><small>${l.name}</small>
            </button>
          `).join('')}
        </nav>
        <div class="street-hud-right">
          <button class="btn-util street-time" id="st-mood" title="Switch sky mood">☀ Day</button>
          <button class="btn-util" id="st-pass">Passport</button>
        </div>
      </div>

      <div class="street-hana" id="st-hana">
        <div class="hana-bubble" id="st-bubble"></div>
        <div class="hana-hearts" id="st-pops"></div>
        <div class="hana-avatar idle" id="st-avatar">
          ${renderHanaSVG('excited', state.equipped, 'street-hana-svg')}
        </div>
        <div class="hana-shadow"></div>
      </div>

      <div class="street-dock">
        <div class="dock-copy">
          <strong id="st-title">Grand Sakura Festival Street</strong>
          <span id="st-sub">Tap props, chimes, pond, or sky! Collect all 8 golden sakura charms.</span>
        </div>
        <div class="dock-actions">
          <button class="btn-primary btn-sm" id="st-act" hidden>Interact</button>
          <span class="hud-pill" id="st-charms">✿ 0 / 8</span>
          <span class="hud-pill gold">Stamps ${stampCount()}/4 · ★ ${totalStars()}</span>
        </div>
      </div>

      <!-- Landmark-Specific Mini-Puzzle: Ramen Order Dash -->
      <div class="bloom-mini" id="ramen-mini" hidden>
        <div class="bloom-card mini-wide">
          <span class="bloom-tag">Ramen Shop · 拉麺</span>
          <p class="bloom-sub" id="rm-msg">Match the customer’s bowl in exact order!</p>
          <div class="rm-order" id="rm-order"></div>
          <div class="rm-bowl" id="rm-bowl"></div>
          <div class="rm-tray" id="rm-tray"></div>
          <button type="button" class="btn-util" id="rm-close">Close</button>
        </div>
      </div>

      <!-- Landmark-Specific Mini-Puzzle: Feed the Lucky Koi -->
      <div class="bloom-mini" id="koi-mini" hidden>
        <div class="bloom-card mini-wide">
          <span class="bloom-tag">Koi Pond Puzzle · 鯉</span>
          <p class="bloom-sub" id="km-msg">Watch the koi glow, then feed them in the same order!</p>
          <div class="km-pond" id="km-pond">
            <button type="button" class="km-fish" data-kf="0" style="--fc:#cf2d2a">Crimson Koi</button>
            <button type="button" class="km-fish" data-kf="1" style="--fc:#f3cb6e">Golden Koi</button>
            <button type="button" class="km-fish" data-kf="2" style="--fc:#faf0df">Pearl Koi</button>
          </div>
          <div class="row">
            <button type="button" class="btn-util" id="km-replay">Replay</button>
            <button type="button" class="btn-util" id="km-close">Close</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const cv = container.querySelector('#street-cv');
  const hanaEl = container.querySelector('#st-hana');
  const avatar = container.querySelector('#st-avatar');
  const bubble = container.querySelector('#st-bubble');
  const pops = container.querySelector('#st-pops');
  const stTitle = container.querySelector('#st-title');
  const stSub = container.querySelector('#st-sub');
  const stAct = container.querySelector('#st-act');
  const stMood = container.querySelector('#st-mood');
  const stCharms = container.querySelector('#st-charms');
  const mapBtns = [...container.querySelectorAll('[data-jump]')];

  const blooms = buildBloomSprites();
  const streetTrees = [];
  // Big lush sakura trees spanning ALL across the long festival street!
  const treeXs = [80, 420, 760, 1080, 1420, 1780, 2120, 2440, 2760, 3080];
  let groundY = 500;
  let lastH = 0;

  const bakeTreeSprite = tree => {
    // Two-layer pre-bake: rooted trunk sprite + individual spring-swaying blossom clusters!
    let minX = tree.x - 140, maxX = tree.x + 140;
    let minY = tree.baseY - 220, maxY = tree.baseY + 24;
    for (const s of tree.segments) {
      minX = Math.min(minX, s.x1 - 30, s.x2 - 30, s.cx - 30);
      maxX = Math.max(maxX, s.x1 + 30, s.x2 + 30, s.cx + 30);
      minY = Math.min(minY, s.y1 - 30, s.y2 - 30, s.cy - 30);
      maxY = Math.max(maxY, s.y1 + 20, s.y2 + 20);
    }
    const trunkSprite = document.createElement('canvas');
    trunkSprite.width = Math.ceil(maxX - minX);
    trunkSprite.height = Math.ceil(maxY - minY);
    const tc = trunkSprite.getContext('2d');
    tc.translate(-minX, -minY);
    tc.lineCap = 'round';
    for (const s of tree.segments) {
      tc.strokeStyle = '#261b17';
      tc.lineWidth = s.lw + 4;
      tc.beginPath(); tc.moveTo(s.x1, s.y1); tc.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2); tc.stroke();
      tc.strokeStyle = s.d > 2 ? '#504538' : '#6c6050';
      tc.lineWidth = s.lw;
      tc.beginPath(); tc.moveTo(s.x1, s.y1); tc.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2); tc.stroke();
    }

    let boundMinX = minX, boundMaxX = maxX;
    const leaves = tree.clusters.map((cl, idx) => {
      const pad = Math.ceil(cl.r * 1.2 + 28);
      const size = pad * 2;
      const lc = document.createElement('canvas');
      lc.width = lc.height = size;
      const oc = lc.getContext('2d');
      oc.translate(pad, pad);

      const sr = cl.r * 1.1;
      const sg = oc.createRadialGradient(3 * tree.s, 8 * tree.s, cl.r * 0.12, 3 * tree.s, 8 * tree.s, sr);
      sg.addColorStop(0, 'rgba(42, 20, 18, 0.17)');
      sg.addColorStop(0.55, 'rgba(42, 20, 18, 0.06)');
      sg.addColorStop(1, 'rgba(42, 20, 18, 0)');
      oc.fillStyle = sg;
      oc.beginPath(); oc.arc(3 * tree.s, 8 * tree.s, sr, 0, Math.PI * 2); oc.fill();

      for (const b of cl.items) {
        oc.save(); oc.translate(b.ox, b.oy); oc.rotate(b.rot);
        oc.drawImage(blooms[b.tone], -b.sz / 2, -b.sz / 2, b.sz, b.sz);
        oc.restore();
      }
      boundMinX = Math.min(boundMinX, cl.x - pad);
      boundMaxX = Math.max(boundMaxX, cl.x + pad);

      return {
        sprite: lc,
        half: pad,
        wx: cl.x,
        wy: cl.y,
        r: cl.r,
        ox: 0, oy: 0, rot: 0,
        vx: 0, vy: 0, vr: 0,
        ph: idx * 0.9 + tree.x * 0.01,
      };
    });

    tree.trunkSprite = trunkSprite;
    tree.trunkOffX = minX - tree.x;
    tree.trunkOffY = minY - tree.baseY;
    tree.leaves = leaves;
    tree.minX = boundMinX;
    tree.maxX = boundMaxX;
  };

  const TOWN_W = 2100;
  let townSprite = null;

  // Airy, uncrowded distant skyline: spaced-out pavilions, bamboo groves & pagoda with generous open sky!
  const bakeTownscape = () => {
    const th = 270;
    const off = document.createElement('canvas');
    off.width = TOWN_W;
    off.height = th;
    const oc = off.getContext('2d');
    const base = th;

    const drawBambooClump = (bx, count, maxH) => {
      for (let i = 0; i < count; i++) {
        const x = bx + i * 16 + (i % 2) * 5;
        const h = maxH - (i % 3) * 26;
        oc.strokeStyle = '#3d4f38';
        oc.lineWidth = 5;
        oc.beginPath();
        oc.moveTo(x, base);
        oc.quadraticCurveTo(x + (i % 2 ? 8 : -6), base - h * 0.5, x + (i % 2 ? 12 : -10), base - h);
        oc.stroke();
        // Node ticks
        oc.strokeStyle = '#2a1f1b';
        oc.lineWidth = 1.6;
        for (let ny = base - 26; ny > base - h; ny -= 28) {
          oc.beginPath(); oc.moveTo(x - 2, ny); oc.lineTo(x + 7, ny); oc.stroke();
        }
        // Soft sage bamboo leaves
        oc.fillStyle = 'rgba(94, 115, 84, 0.72)';
        const tx = x + (i % 2 ? 12 : -10), ty = base - h;
        oc.beginPath(); oc.ellipse(tx - 10, ty + 8, 12, 4, -0.45, 0, Math.PI * 2); oc.fill();
        oc.beginPath(); oc.ellipse(tx + 12, ty + 14, 13, 4, 0.4, 0, Math.PI * 2); oc.fill();
      }
    };

    const drawPavilion = (x, w, h, dark = false) => {
      oc.fillStyle = dark ? '#5a4337' : '#f3e1c6';
      oc.strokeStyle = '#2a1f1b';
      oc.lineWidth = 2.2;
      oc.fillRect(x, base - h, w, h);
      oc.strokeRect(x, base - h, w, h);
      // Warm shoji screen windows
      const cols = Math.max(2, Math.floor((w - 24) / 36));
      for (let ci = 0; ci < cols; ci++) {
        const wx = x + 14 + ci * ((w - 28) / cols);
        const ww = Math.min(26, (w - 42) / cols);
        oc.fillStyle = '#f6d47d';
        oc.fillRect(wx, base - 46, ww, 30);
        oc.strokeStyle = '#2a1f1b'; oc.lineWidth = 1.4;
        oc.strokeRect(wx, base - 46, ww, 30);
      }
      // Graceful curved gable roof
      const ry = base - h;
      oc.fillStyle = '#2a1f1b';
      oc.beginPath();
      oc.moveTo(x - 18, ry + 5);
      oc.quadraticCurveTo(x + w * 0.25, ry - 12, x + w * 0.5, ry - 28);
      oc.quadraticCurveTo(x + w * 0.75, ry - 12, x + w + 18, ry + 5);
      oc.closePath();
      oc.fill();
      oc.strokeStyle = '#d9a13b'; oc.lineWidth = 2;
      oc.beginPath(); oc.moveTo(x + w * 0.26, ry - 20); oc.lineTo(x + w * 0.74, ry - 20); oc.stroke();
    };

    const drawMiniPagoda = (px, scale) => {
      for (let i = 0; i < 5; i++) {
        const py = th - i * 32 * scale;
        const pw = (76 - i * 9) * scale;
        oc.fillStyle = '#a61f1e'; oc.strokeStyle = '#2a1f1b'; oc.lineWidth = 1.6;
        oc.fillRect(px - pw * 0.42, py - 24 * scale, pw * 0.84, 24 * scale);
        oc.strokeRect(px - pw * 0.42, py - 24 * scale, pw * 0.84, 24 * scale);
        oc.fillStyle = '#f3cb6e';
        oc.fillRect(px - pw * 0.14, py - 18 * scale, pw * 0.28, 13 * scale);
        oc.fillStyle = '#2a1f1b';
        oc.beginPath();
        oc.moveTo(px - pw * 0.92, py - 22 * scale);
        oc.quadraticCurveTo(px, py - 38 * scale, px + pw * 0.92, py - 22 * scale);
        oc.closePath(); oc.fill();
      }
      oc.strokeStyle = '#f3cb6e'; oc.lineWidth = 2.6 * scale;
      const top = th - 5 * 32 * scale - 10 * scale;
      oc.beginPath(); oc.moveTo(px, top); oc.lineTo(px, top - 34 * scale); oc.stroke();
    };

    // Low garden wall segments connecting scenic pockets instead of solid walls of buildings
    const drawGardenWall = (wx, ww) => {
      oc.fillStyle = '#efe0c7'; oc.strokeStyle = '#2a1f1b'; oc.lineWidth = 2;
      oc.fillRect(wx, base - 34, ww, 34); oc.strokeRect(wx, base - 34, ww, 34);
      oc.fillStyle = '#2a1f1b';
      oc.fillRect(wx - 4, base - 40, ww + 8, 8);
    };

    // Left serene temple cluster
    drawBambooClump(60, 4, 150);
    drawGardenWall(128, 120);
    drawMiniPagoda(285, 1.05);
    drawPavilion(346, 126, 86, false);

    // Wide open mountain & sky vista (x = 490 .. 1180 completely airy & free!)
    drawBambooClump(660, 3, 120);

    // Right graceful tea-house pocket
    drawGardenWall(1190, 95);
    drawPavilion(1295, 142, 92, true);
    drawPavilion(1450, 108, 76, false);
    drawBambooClump(1585, 5, 165);

    // Trailing open horizon to wrap seamlessly (x = 1680 .. 2100 mostly sky!)
    drawGardenWall(1820, 110);

    townSprite = off;
  };

  const rebuildTrees = H => {
    lastH = H;
    groundY = H - 148;
    streetTrees.length = 0;
    const k = Math.max(0.72, Math.min(1.16, H / 740));
    treeXs.forEach((tx, idx) => {
      const tilt = idx % 2 === 0 ? -1.48 : -1.66;
      const tr = buildStreetTree(tx, groundY + 12, k * (idx % 3 === 0 ? 1.18 : 1.02), tilt, 4, 134, 900 + idx * 71);
      bakeTreeSprite(tr);
      streetTrees.push(tr);
    });
    bakeTownscape(H);
  };

  // Animated swimming koi, pond crumbs, interactive chimes, fireworks, stars & 8 collectible golden sakuras!
  const kois = Array.from({ length: 6 }, (_, i) => ({
    x: 1940 + i * 62,
    yOff: 18 + (i % 3) * 18,
    sp: 24 + (i % 3) * 10,
    dir: i % 2 === 0 ? 1 : -1,
    col: i % 3 === 0 ? '#cf2d2a' : i % 3 === 1 ? '#f3cb6e' : '#faf0df',
    targetX: null,
    jumpT: 0,
  }));
  const ripples = [];
  const crumbs = [];
  const chimeHits = Array(7).fill(0);
  const fireworks = [];
  const charms = [
    { x: 240, h: 72, got: false },
    { x: 460, h: 98, got: false },
    { x: 700, h: 68, got: false },
    { x: 1180, h: 84, got: false },
    { x: 1435, h: 90, got: false },
    { x: 1640, h: 76, got: false },
    { x: 2100, h: 162, got: false }, // right at the crest of the Koi Bridge arch!
    { x: 2560, h: 92, got: false },
  ];
  const stars = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 197) % 1000 / 1000,
    y: ((i * 89) % 420) / 1000,
    r: 1 + (i % 3) * 0.7,
    phase: i * 1.1,
  }));
  const fireflies = Array.from({ length: 22 }, (_, i) => ({
    x: 140 + i * 138,
    baseH: 38 + (i % 4) * 34,
    phase: i * 0.9,
  }));
  const clouds = [
    { x: 120, y: 110, w: 140, sp: 10 },
    { x: 560, y: 78, w: 190, sp: 7 },
    { x: 1120, y: 132, w: 160, sp: 9 },
    { x: 1640, y: 92, w: 210, sp: 6 },
    { x: 2160, y: 120, w: 150, sp: 11 },
  ];
  let moodIdx = state.darkMode ? 2 : 0;
  let wishCount = 3;
  let drumBounce = 0;
  let drumCombo = 0;
  let drumComboT = 0;
  let garlandBounce = 0;
  let charmCount = 0;
  let activeWishText = '';
  let activeWishT = 0;

  const ramenMini = container.querySelector('#ramen-mini');
  const koiMini = container.querySelector('#koi-mini');

  // --- Ramen Order Dash Micro-Game ---
  const INGREDIENTS = [
    { id: 'noodles', icon: '🍜', label: 'Noodles' },
    { id: 'egg', icon: '🥚', label: 'Egg' },
    { id: 'naruto', icon: '🍥', label: 'Narutomaki' },
    { id: 'nori', icon: '🌿', label: 'Nori' },
    { id: 'chashu', icon: '🥩', label: 'Chashu' },
    { id: 'onion', icon: '🧅', label: 'Scallion' },
  ];
  let ramenOrder = [];
  let ramenBuilt = [];
  const rmOrderEl = container.querySelector('#rm-order');
  const rmBowlEl = container.querySelector('#rm-bowl');
  const rmTrayEl = container.querySelector('#rm-tray');
  const rmMsgEl = container.querySelector('#rm-msg');

  const renderRamen = () => {
    rmOrderEl.innerHTML = ramenOrder.map((ing, i) =>
      `<span class="rm-chip ${i < ramenBuilt.length ? 'done' : i === ramenBuilt.length ? 'next' : ''}">${ing.icon} ${ing.label}</span>`
    ).join('');
    rmBowlEl.innerHTML = ramenBuilt.length
      ? ramenBuilt.map(ing => `<span>${ing.icon}</span>`).join('')
      : '<small>Empty broth bowl — pick the first topping!</small>';
  };

  const openRamenGame = () => {
    const pool = [...INGREDIENTS].sort(() => Math.random() - 0.5);
    ramenOrder = pool.slice(0, 3);
    ramenBuilt = [];
    rmMsgEl.textContent = 'Build the exact 3-topping steaming bowl!';
    rmTrayEl.innerHTML = INGREDIENTS.map(ing =>
      `<button type="button" class="rm-btn" data-ing="${ing.id}"><b>${ing.icon}</b><span>${ing.label}</span></button>`
    ).join('');
    rmTrayEl.querySelectorAll('[data-ing]').forEach(btn => {
      btn.onclick = () => {
        const picked = INGREDIENTS.find(x => x.id === btn.dataset.ing);
        const expect = ramenOrder[ramenBuilt.length];
        if (!expect) return;
        if (picked.id === expect.id) {
          ramenBuilt.push(picked);
          sfx(587 + ramenBuilt.length * 140);
          renderRamen();
          if (ramenBuilt.length === ramenOrder.length) {
            perfectSfx();
            rmMsgEl.textContent = 'Order served! Piping hot & delicious!!';
            const rect = hanaEl.getBoundingClientRect();
            burstConfetti(rect.left + rect.width / 2, rect.top, 26);
            say('Best ramen in the whole town!!', 3.4, true);
            setTimeout(() => { ramenMini.hidden = true; }, 850);
          }
        } else {
          oopsSfx();
          ramenBuilt = [];
          rmMsgEl.textContent = `Oops! Needed ${expect.label} — try again!`;
          renderRamen();
        }
      };
    });
    renderRamen();
    ramenMini.hidden = false;
    boop();
  };
  container.querySelector('#rm-close').onclick = () => { ramenMini.hidden = true; sfx(500); };

  // --- Feed the Lucky Koi Sequence Puzzle ---
  const kmMsgEl = container.querySelector('#km-msg');
  const kmBtns = [...container.querySelectorAll('[data-kf]')];
  let koiSeq = [];
  let koiAt = 0;
  let koiBusy = true;

  const flashKoi = (idx, dur = 360) => {
    const b = kmBtns[idx];
    if (!b) return;
    b.classList.add('lit');
    sfx([523.25, 659.25, 783.99][idx]);
    setTimeout(() => b.classList.remove('lit'), dur);
  };

  const playKoiSeq = () => {
    koiBusy = true;
    koiAt = 0;
    kmMsgEl.textContent = 'Watch which koi shimmer in the pond…';
    koiSeq.forEach((k, i) => setTimeout(() => flashKoi(k), 450 + i * 580));
    setTimeout(() => {
      koiBusy = false;
      kmMsgEl.textContent = 'Your turn! Toss crumbs to the koi in that order.';
    }, 450 + koiSeq.length * 580);
  };

  const openKoiGame = () => {
    koiSeq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 3));
    koiMini.hidden = false;
    playKoiSeq();
  };

  kmBtns.forEach((btn, idx) => {
    btn.onclick = () => {
      if (koiBusy) return;
      flashKoi(idx, 260);
      if (koiSeq[koiAt] === idx) {
        koiAt++;
        if (koiAt === koiSeq.length) {
          koiBusy = true;
          perfectSfx();
          kmMsgEl.textContent = 'Splash! The lucky koi leap with joy!';
          kois.forEach(k => { k.jumpT = 0.7; });
          const rect = hanaEl.getBoundingClientRect();
          burstConfetti(rect.left + rect.width / 2, rect.top, 26);
          say('The koi brought us good luck!', 3.4, true);
          setTimeout(() => { koiMini.hidden = true; }, 850);
        }
      } else {
        oopsSfx();
        kmMsgEl.textContent = 'Wrong order — watch again!';
        setTimeout(playKoiSeq, 650);
      }
    };
  });
  container.querySelector('#km-replay').onclick = playKoiSeq;
  container.querySelector('#km-close').onclick = () => { koiMini.hidden = true; sfx(500); };
  const syncMoodLabel = () => {
    const m = MOODS[moodIdx];
    stMood.textContent = `${m.id === 'day' ? '☀' : m.id === 'dusk' ? '◐' : '☾'} ${m.label}`;
  };
  syncMoodLabel();

  const collectCharm = ch => {
    if (!ch || ch.got) return;
    ch.got = true;
    charmCount++;
    stCharms.textContent = `✿ ${charmCount} / ${charms.length}`;
    perfectSfx();
    hopHana();
    popIcons();
    const rect = hanaEl.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top, 26);
    if (charmCount === charms.length) {
      shrineBell();
      moodIdx = 2;
      syncMoodLabel();
      say('All 8 collected! Visit the Shrine for Night Fireworks! ✦', 4.6, true);
      launchFirework(hx - 140, groundY - 300);
      setTimeout(() => { if (alive) launchFirework(hx + 120, groundY - 320); }, 250);
      setTimeout(() => { if (alive) launchFirework(hx, groundY - 360); }, 520);
    } else {
      say(`Charm ${charmCount}/${charms.length}! ✦`, 2.0, true);
    }
  };

  const launchFirework = (wx, wy) => {
    const palette = ['#faf0df', '#f3cb6e', '#ffcbd6', '#f26a52'];
    const col = palette[Math.floor(Math.random() * palette.length)];
    const parts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + Math.random() * 0.14;
      const sp = 70 + Math.random() * 110;
      parts.push({ x: wx, y: wy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col, r: 2.6 + Math.random() * 2.2 });
    }
    fireworks.push({ life: 1, parts });
    sfx(880 + Math.random() * 260);
  };

  const tossCrumb = (wx, wy) => {
    crumbs.push({ x: wx, y: Math.max(groundY + 14, Math.min(groundY + 86, wy)), life: 4.5 });
    ripples.push({ x: wx, y: Math.max(groundY + 14, Math.min(groundY + 86, wy)), r: 5, life: 1, col: '#f3cb6e' });
    kois.forEach(k => {
      k.targetX = Math.max(1930, Math.min(2270, wx));
      if (Math.random() < 0.45) k.jumpT = 0.55;
    });
    sfx(640);
  };

  const ringChime = idx => {
    chimeHits[idx] = 1.0;
    sfx(CHIME_NOTES[idx % CHIME_NOTES.length]);
    ripples.push({ x: 1640 - 96 + idx * 32, y: groundY - 144, r: 8, life: 0.9, col: '#faf0df' });
  };

  const beatDrum = () => {
    drumBounce = 1;
    garlandBounce = 1;
    drumCombo = drumComboT > 0 ? drumCombo + 1 : 1;
    drumComboT = 2.2;
    sfx(125 + Math.min(40, drumCombo * 5));
    setTimeout(() => sfx(165), 90);
    ripples.push({ x: 2560, y: groundY - 78, r: 18, life: 1, col: '#f3cb6e' });
    ripples.push({ x: 2560, y: groundY - 78, r: 8, life: 1.2, col: '#faf0df' });
    if (drumCombo >= 3) {
      say(`BOOM ×${drumCombo}!`, 1.8, true);
      if (drumCombo % 3 === 0) launchFirework(2560 + (Math.random() - 0.5) * 180, groundY - 260);
    } else {
      say('BOOM! Festival beat!', 2.0, true);
    }
  };

  // Player & silky-smooth scrolling camera with inertia
  let hx = 240;
  let targetX = 240;
  let vx = 0;
  let camX = 0;
  let curClimb = 0;
  let curSlope = 0;
  let facing = 1;
  let moving = false;
  let bubbleT = 0;
  let nearLandmark = null;
  let alive = true;
  let rafId = 0;
  const keys = { left: false, right: false };

  const say = (text, dur = 3.0, excited = false) => {
    bubble.textContent = text;
    bubble.classList.add('show');
    bubble.classList.toggle('excited', excited);
    bubbleT = dur;
  };

  const popIcons = (icons = '<span>✦</span><span>♪</span><span>✿</span>') => {
    pops.innerHTML = icons;
    pops.classList.remove('pop');
    void pops.offsetWidth;
    pops.classList.add('pop');
  };

  const hopHana = () => {
    avatar.classList.remove('joy-hop');
    void avatar.offsetWidth;
    avatar.classList.add('joy-hop');
  };

  const triggerLandmark = lm => {
    const rect = hanaEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 10;
    hopHana();
    popIcons();

    if (lm.id === 'torii') {
      boop();
      say('Blessed spring ahead! ✦', 3.0, true);
      garlandBounce = 0.7;
      burstConfetti(cx, cy, 24);
    } else if (lm.id === 'ema') {
      wishCount = Math.min(8, wishCount + 1);
      activeWishText = WISHES[wishCount % WISHES.length];
      activeWishT = 3.2;
      perfectSfx();
      say(activeWishText, 3.4, true);
      burstConfetti(cx, cy, 20);
    } else if (lm.id === 'yatai') {
      openRamenGame();
    } else if (lm.id === 'furin') {
      CHIME_NOTES.forEach((_, i) => setTimeout(() => { if (alive) ringChime(i); }, i * 110));
      say('So pretty in the breeze!', 3.0, true);
    } else if (lm.id === 'bridge') {
      tossCrumb(lm.x + (Math.random() - 0.5) * 140, groundY + 42);
      openKoiGame();
    } else if (lm.id === 'taiko') {
      beatDrum();
      burstConfetti(cx, cy - 30, 18);
    } else if (lm.id === 'shrine') {
      if (charmCount >= charms.length && onHanabi) {
        shrineBell();
        moodIdx = 2; // switch atmosphere gracefully into Night
        onHanabi();
        return;
      }
      winFanfare();
      say(`Find ${charms.length - charmCount} more charm${charms.length - charmCount === 1 ? '' : 's'} for the Night Finale!`, 3.6, true);
      launchFirework(lm.x - 140, groundY - 290);
      setTimeout(() => { if (alive) launchFirework(lm.x + 120, groundY - 320); }, 240);
      burstConfetti(cx, cy - 40, 32);
    }
  };

  // Grounded static trunk + silky individual canopy leaf-cluster breeze waves!
  const drawTreeOnStreet = (c, tree, t, dt) => {
    // Soft grounded contact shadow beneath the trunk base
    c.fillStyle = 'rgba(42, 24, 18, 0.16)';
    c.beginPath(); c.ellipse(tree.x, tree.baseY - 4, 42 * tree.s, 9 * tree.s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(42, 24, 18, 0.10)';
    c.beginPath(); c.ellipse(tree.x, tree.baseY - 4, 58 * tree.s, 12 * tree.s, 0, 0, Math.PI * 2); c.fill();

    // Firmly rooted trunk & branches (zero rubbery bending!)
    c.drawImage(tree.trunkSprite, tree.x + tree.trunkOffX, tree.baseY + tree.trunkOffY);

    const springK = 22;
    const damp = 5.4;
    for (const lf of tree.leaves) {
      const screenX = lf.wx - camX;
      const dx = screenX - breeze.x;
      const dy = lf.wy - breeze.y;
      const rad = Math.max(210, lf.r * 3.1);
      const dist = Math.hypot(dx, dy);

      let targetX = Math.sin(t * 0.0014 + lf.ph) * 6.5 * tree.s;
      let targetY = Math.cos(t * 0.0011 + lf.ph * 1.2) * 3.0 * tree.s;
      let targetRot = Math.sin(t * 0.0013 + lf.ph) * 0.045;

      if (dist < rad) {
        const w = 1 - dist / rad;
        const w2 = w * w;
        const pushX = Math.max(-28, Math.min(28, breeze.vx * 0.075));
        const pushY = Math.max(-18, Math.min(18, breeze.vy * 0.055));
        targetX += pushX * w2 + (dx / (dist + 1)) * 11 * w;
        targetY += pushY * w2 + (dy / (dist + 1)) * 7 * w;
        targetRot += Math.max(-0.15, Math.min(0.15, breeze.vx * 0.00028 * w2));
      }

      lf.vx += ((targetX - lf.ox) * springK - lf.vx * damp) * dt;
      lf.vy += ((targetY - lf.oy) * springK - lf.vy * damp) * dt;
      lf.vr += ((targetRot - lf.rot) * springK - lf.vr * damp) * dt;
      lf.ox += lf.vx * dt;
      lf.oy += lf.vy * dt;
      lf.rot += lf.vr * dt;

      c.save();
      c.translate(lf.wx + lf.ox, lf.wy + lf.oy);
      c.rotate(lf.rot);
      c.drawImage(lf.sprite, -lf.half, -lf.half);
      c.restore();
    }
  };

  const drawStoneLantern = (c, lx, gy, glowAlpha = 0.42) => {
    c.save();
    // Subtle warm paper glow (brighter at Dusk & Night!)
    const g = c.createRadialGradient(lx, gy - 54, 2, lx, gy - 54, 34 + glowAlpha * 28);
    g.addColorStop(0, `rgba(243,203,110,${glowAlpha})`);
    g.addColorStop(1, 'rgba(243,203,110,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(lx, gy - 54, 34 + glowAlpha * 28, 0, Math.PI * 2); c.fill();

    // Base plinth & column
    c.fillStyle = '#9c8e7c'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
    c.fillRect(lx - 13, gy - 8, 26, 8); c.strokeRect(lx - 13, gy - 8, 26, 8);
    c.fillRect(lx - 6, gy - 42, 12, 34); c.strokeRect(lx - 6, gy - 42, 12, 34);
    // Light chamber
    c.fillStyle = '#faf0df';
    c.fillRect(lx - 10, gy - 62, 20, 20); c.strokeRect(lx - 10, gy - 62, 20, 20);
    c.fillStyle = '#f3cb6e';
    c.fillRect(lx - 6, gy - 58, 12, 12);
    // Curved stone kasa roof & finial
    c.fillStyle = '#7c6f60';
    c.beginPath();
    c.moveTo(lx - 21, gy - 60);
    c.quadraticCurveTo(lx, gy - 78, lx + 21, gy - 60);
    c.closePath();
    c.fill(); c.stroke();
    c.beginPath(); c.arc(lx, gy - 72, 4, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
  };

  const drawFoxStatue = (c, fx, gy) => {
    c.save();
    // Carved stone pedestal
    c.fillStyle = '#9c8e7c'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.4;
    c.fillRect(fx - 20, gy - 30, 40, 30); c.strokeRect(fx - 20, gy - 30, 40, 30);
    // Cute seated Inari fox statue wearing crimson bib!
    c.fillStyle = '#faf0df';
    c.beginPath(); c.ellipse(fx, gy - 46, 15, 18, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(fx, gy - 68, 12, 0, Math.PI * 2); c.fill(); c.stroke();
    // Pointed ears
    c.beginPath(); c.moveTo(fx - 9, gy - 76); c.lineTo(fx - 13, gy - 90); c.lineTo(fx - 2, gy - 80); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(fx + 9, gy - 76); c.lineTo(fx + 13, gy - 90); c.lineTo(fx + 2, gy - 80); c.closePath(); c.fill(); c.stroke();
    // Vermilion bib (yodarekake)
    c.fillStyle = '#cf2d2a';
    c.beginPath(); c.moveTo(fx - 10, gy - 58); c.lineTo(fx + 10, gy - 58); c.lineTo(fx, gy - 43); c.closePath(); c.fill(); c.stroke();
    c.restore();
  };

  const drawTeaParasol = (c, tx, gy) => {
    c.save();
    // Red lacquer bench with cream cloth
    c.fillStyle = '#8b623f'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.4;
    c.fillRect(tx - 46, gy - 18, 92, 10); c.strokeRect(tx - 46, gy - 18, 92, 10);
    c.fillRect(tx - 38, gy - 8, 8, 8); c.fillRect(tx + 30, gy - 8, 8, 8);
    c.fillStyle = '#cf2d2a';
    c.fillRect(tx - 44, gy - 23, 88, 6); c.strokeRect(tx - 44, gy - 23, 88, 6);
    // Tiny teacup & dango plate on bench
    c.fillStyle = '#faf0df';
    c.fillRect(tx + 12, gy - 32, 12, 9); c.strokeRect(tx + 12, gy - 32, 12, 9);
    // Tall bamboo pole & grand vermilion wagasa parasol
    c.strokeStyle = '#5c442d'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(tx - 16, gy - 20); c.lineTo(tx - 16, gy - 118); c.stroke();
    c.fillStyle = '#cf2d2a'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(tx - 78, gy - 102);
    c.quadraticCurveTo(tx - 16, gy - 144, tx + 46, gy - 102);
    c.closePath();
    c.fill(); c.stroke();
    // Delicate cream trim ring
    c.strokeStyle = '#faf0df'; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(tx - 70, gy - 104);
    c.quadraticCurveTo(tx - 16, gy - 134, tx + 38, gy - 104);
    c.stroke();
    c.restore();
  };

  const drawLandmarks = (c, gy, t) => {
    // Stone lanterns spacing the entire avenue (using mood glow intensity)
    const mood = MOODS[moodIdx];
    [480, 920, 1495, 1860, 2340, 2760].forEach(lx => drawStoneLantern(c, lx, gy, mood.glow));
    drawFoxStatue(c, 430, gy);
    drawTeaParasol(c, 1435, gy);

    // 1. Grand Architectural Entrance Torii Gate (x=240)
    c.save();
    const tx = 240;
    // Stone kamebara bases
    c.fillStyle = '#5c5247'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.6;
    c.fillRect(tx - 88, gy - 18, 30, 18); c.strokeRect(tx - 88, gy - 18, 30, 18);
    c.fillRect(tx + 58, gy - 18, 30, 18); c.strokeRect(tx + 58, gy - 18, 30, 18);
    // Vermilion pillars with highlight bevel
    c.fillStyle = '#cf2d2a'; c.lineWidth = 3.2;
    c.fillRect(tx - 82, gy - 208, 18, 192); c.strokeRect(tx - 82, gy - 208, 18, 192);
    c.fillRect(tx + 64, gy - 208, 18, 192); c.strokeRect(tx + 64, gy - 208, 18, 192);
    c.fillStyle = 'rgba(250,240,223,0.22)';
    c.fillRect(tx - 79, gy - 206, 5, 188); c.fillRect(tx + 67, gy - 206, 5, 188);
    // Lower nuki tie beam
    c.fillStyle = '#cf2d2a';
    c.fillRect(tx - 108, gy - 166, 216, 15); c.strokeRect(tx - 108, gy - 166, 216, 15);
    // Sacred braided shimenawa rope + white shide paper zigzags
    c.strokeStyle = '#d9a13b'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(tx - 64, gy - 151); c.quadraticCurveTo(tx, gy - 134, tx + 64, gy - 151); c.stroke();
    c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.5; c.stroke();
    for (const sx of [-38, 0, 38]) {
      c.fillStyle = '#faf0df';
      c.beginPath();
      c.moveTo(tx + sx, gy - 144 + (sx === 0 ? 5 : 0));
      c.lineTo(tx + sx - 5, gy - 130); c.lineTo(tx + sx + 2, gy - 126); c.lineTo(tx + sx - 3, gy - 116);
      c.lineTo(tx + sx + 6, gy - 124); c.lineTo(tx + sx + 1, gy - 130); c.closePath();
      c.fill(); c.stroke();
    }
    // Upper double-tier kasagi curved lintel with gold end caps
    c.fillStyle = '#a61f1e'; c.lineWidth = 3;
    c.fillRect(tx - 108, gy - 196, 216, 11); c.strokeRect(tx - 108, gy - 196, 216, 11);
    c.fillStyle = '#2a1f1b';
    c.beginPath();
    c.moveTo(tx - 128, gy - 212);
    c.quadraticCurveTo(tx, gy - 190, tx + 128, gy - 212);
    c.lineTo(tx + 122, gy - 194);
    c.quadraticCurveTo(tx, gy - 178, tx - 122, gy - 194);
    c.closePath(); c.fill();
    c.fillStyle = '#f3cb6e';
    c.fillRect(tx - 126, gy - 212, 10, 14);
    c.fillRect(tx + 116, gy - 212, 10, 14);
    // Framed shrine crest plaque (gakuzuka)
    c.fillStyle = '#2a1f1b'; c.fillRect(tx - 26, gy - 192, 52, 34);
    c.fillStyle = '#f3cb6e'; c.fillRect(tx - 22, gy - 188, 44, 26); c.strokeRect(tx - 22, gy - 188, 44, 26);
    c.fillStyle = '#2a1f1b'; c.font = '800 17px "Shippori Mincho", serif'; c.textAlign = 'center'; c.fillText('桜祭', tx, gy - 169);
    c.restore();

    // 2. Shrine Ema Wish Board (x=700)
    c.save();
    const ex = 700;
    c.fillStyle = '#5c442d'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.fillRect(ex - 76, gy - 124, 12, 124); c.strokeRect(ex - 76, gy - 124, 12, 124);
    c.fillRect(ex + 64, gy - 124, 12, 124); c.strokeRect(ex + 64, gy - 124, 12, 124);
    c.fillStyle = '#faf0df'; c.fillRect(ex - 64, gy - 114, 128, 76); c.strokeRect(ex - 64, gy - 114, 128, 76);
    // Cross lattice rails
    c.fillStyle = '#8b6a48';
    c.fillRect(ex - 64, gy - 82, 128, 6);
    c.fillRect(ex - 64, gy - 50, 128, 6);
    // Gabled dark cedar roof + gold ridge
    c.fillStyle = '#2a1f1b';
    c.beginPath(); c.moveTo(ex - 96, gy - 120); c.quadraticCurveTo(ex - 40, gy - 134, ex, gy - 150); c.quadraticCurveTo(ex + 40, gy - 134, ex + 96, gy - 120); c.closePath(); c.fill();
    c.strokeStyle = '#f3cb6e'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(ex - 26, gy - 144); c.lineTo(ex + 26, gy - 144); c.stroke();
    // Hanging golden ema plaques with crimson tassels
    for (let i = 0; i < wishCount; i++) {
      const px = ex - 48 + (i % 4) * 32;
      const py = gy - 102 + Math.floor(i / 4) * 30;
      c.save(); c.translate(px, py); c.rotate(Math.sin(t * 0.002 + i) * 0.07);
      c.strokeStyle = '#cf2d2a'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -2); c.stroke();
      c.fillStyle = i % 2 ? '#f3cb6e' : '#f1d6a7'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-10, -2); c.lineTo(0, -7); c.lineTo(10, -2); c.lineTo(10, 15); c.lineTo(-10, 15); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#cf2d2a'; c.fillRect(-5, 3, 10, 2); c.fillRect(-4, 7, 8, 2);
      c.restore();
    }
    if (activeWishT > 0) {
      c.save();
      c.globalAlpha = Math.min(1, activeWishT);
      c.fillStyle = '#faf0df'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(ex - 110, gy - 186, 220, 28, 14); c.fill(); c.stroke();
      c.fillStyle = '#a61f1e'; c.font = '700 12px "Plus Jakarta Sans", sans-serif'; c.textAlign = 'center';
      c.fillText(activeWishText, ex, gy - 168);
      c.restore();
    }
    c.restore();

    // 3. Machiya Ramen & Dango Yatai Alley (x=1090 & 1275)
    const drawStall = (sx, label, norenCol, kanji) => {
      c.save();
      // Main timber frame
      c.fillStyle = '#f5e5cb'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
      c.fillRect(sx - 80, gy - 134, 160, 134); c.strokeRect(sx - 80, gy - 134, 160, 134);
      // Warm amber interior window
      c.fillStyle = '#f3cb6e'; c.fillRect(sx - 68, gy - 116, 136, 56); c.strokeRect(sx - 68, gy - 116, 136, 56);
      // Slatted lower wood counter panel
      c.fillStyle = '#7b593a'; c.fillRect(sx - 80, gy - 54, 160, 54); c.strokeRect(sx - 80, gy - 54, 160, 54);
      c.strokeStyle = '#4e3622'; c.lineWidth = 1.6;
      for (let lx = sx - 68; lx < sx + 74; lx += 12) {
        c.beginPath(); c.moveTo(lx, gy - 44); c.lineTo(lx, gy); c.stroke();
      }
      // Counter ledge
      c.fillStyle = '#a87d52'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.6;
      c.fillRect(sx - 88, gy - 60, 176, 12); c.strokeRect(sx - 88, gy - 60, 176, 12);
      // Tiny wooden stools in front
      for (const ox of [-44, 0, 44]) {
        c.fillStyle = '#8b623f'; c.fillRect(sx + ox - 11, gy - 22, 22, 6); c.strokeRect(sx + ox - 11, gy - 22, 22, 6);
        c.fillRect(sx + ox - 7, gy - 16, 4, 16); c.fillRect(sx + ox + 3, gy - 16, 4, 16);
      }
      // Striped cloth noren curtains with crisp white crest circles
      for (let i = 0; i < 4; i++) {
        const nx = sx - 74 + i * 38;
        c.fillStyle = norenCol;
        c.fillRect(nx, gy - 128, 34, 32); c.strokeRect(nx, gy - 128, 34, 32);
        c.strokeStyle = '#faf0df'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(nx + 17, gy - 112, 7, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      }
      // Vertical paper signboard
      c.fillStyle = '#faf0df'; c.fillRect(sx + 68, gy - 112, 22, 48); c.strokeRect(sx + 68, gy - 112, 22, 48);
      c.fillStyle = '#cf2d2a'; c.font = '800 13px "Shippori Mincho", serif'; c.textAlign = 'center';
      c.fillText(kanji[0], sx + 79, gy - 94);
      if (kanji[1]) c.fillText(kanji[1], sx + 79, gy - 76);
      // Sweeping dark tiled roof + gold label plate
      c.fillStyle = '#2a1f1b';
      c.beginPath(); c.moveTo(sx - 98, gy - 130); c.lineTo(sx - 76, gy - 162); c.lineTo(sx + 76, gy - 162); c.lineTo(sx + 98, gy - 130); c.closePath(); c.fill();
      c.fillStyle = '#faf0df'; c.font = '800 13px "Plus Jakarta Sans", sans-serif'; c.fillText(label, sx, gy - 140);
      // Glowing corner paper lantern
      c.save(); c.translate(sx - 84, gy - 112); c.rotate(Math.sin(t * 0.002 + sx) * 0.08);
      c.fillStyle = '#cf2d2a'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 12, 10, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#faf0df'; c.fillRect(-5, -2, 10, 3); c.fillRect(-5, 23, 10, 3);
      c.restore();
      // Rising steam puffs
      for (let s = 0; s < 3; s++) {
        const sy = gy - 76 - ((t * 0.03 + s * 22) % 44);
        c.fillStyle = `rgba(250,240,223,${Math.max(0, 1 - (gy - 76 - sy) / 48)})`;
        c.beginPath(); c.arc(sx - 24 + s * 24, sy, 6, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    };
    drawStall(1090, 'RAMEN', '#cf2d2a', ['拉', '麺']);
    drawStall(1275, 'DANGO', '#5e7354', ['団', '子']);

    // 4. Ornate Furin Wind Chime Pavilion (x=1640)
    c.save();
    const fx = 1640;
    c.fillStyle = '#6c5138'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.fillRect(fx - 122, gy - 172, 14, 172); c.strokeRect(fx - 122, gy - 172, 14, 172);
    c.fillRect(fx + 108, gy - 172, 14, 172); c.strokeRect(fx + 108, gy - 172, 14, 172);
    c.fillRect(fx - 134, gy - 172, 268, 12); c.strokeRect(fx - 134, gy - 172, 268, 12);
    // Decorative tiled pergola roof
    c.fillStyle = '#2a1f1b';
    c.beginPath(); c.moveTo(fx - 144, gy - 172); c.quadraticCurveTo(fx, gy - 208, fx + 144, gy - 172); c.closePath(); c.fill();
    c.strokeStyle = '#f3cb6e'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(fx - 76, gy - 186); c.quadraticCurveTo(fx, gy - 202, fx + 76, gy - 186); c.stroke();
    // 7 painted glass chimes swaying in the breeze (individually clickable!)
    for (let i = 0; i < 7; i++) {
      const cx = fx - 96 + i * 32;
      const hit = chimeHits[i];
      const sw = Math.sin(t * 0.0028 + i * 0.75) * 0.16 + Math.sin(t * 0.025 + i) * hit * 0.34;
      c.save(); c.translate(cx, gy - 160); c.rotate(sw);
      c.fillStyle = hit > 0.15 ? '#f3cb6e' : (i % 3 === 0 ? '#faf0df' : i % 3 === 1 ? '#f3cb6e' : '#8ed0e6');
      c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 14, 10, Math.PI, 0); c.lineTo(10, 22); c.lineTo(-10, 22); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#cf2d2a'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 30); c.stroke();
      c.fillStyle = i % 2 ? '#cf2d2a' : '#faf0df';
      c.fillRect(-5, 30, 10, 26); c.strokeStyle = '#2a1f1b'; c.strokeRect(-5, 30, 10, 26);
      c.restore();
    }
    c.restore();

    // 5. Grand Architectural Taiko-Bashi Koi Bridge (exact same climbing curve!)
    c.save();
    const bx = 2100;
    const bridgeHalf = 176;
    const archY = u => (gy + 4) - 2 * u * (1 - u) * 82;
    const archX = u => (bx - bridgeHalf) + u * bridgeHalf * 2;

    // Deep teal-slate koi pond carved cleanly into avenue
    const pondGrad = c.createLinearGradient(0, gy - 2, 0, gy + 110);
    pondGrad.addColorStop(0, '#1f4d5c'); pondGrad.addColorStop(1, '#2f6f7f');
    c.fillStyle = pondGrad; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.fillRect(bx - 196, gy - 2, 392, 108); c.strokeRect(bx - 196, gy - 2, 392, 108);

    // Subtle arched reflection on water surface
    c.save(); c.globalAlpha = 0.25; c.strokeStyle = '#8e1f23'; c.lineWidth = 12;
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const rx = archX(u), ry = gy + 26 + 2 * u * (1 - u) * 48;
      if (i === 0) c.moveTo(rx, ry); else c.lineTo(rx, ry);
    }
    c.stroke(); c.restore();

    // Lily pads & delicate cream lotus flowers
    for (const [lx, ly] of [[bx - 132, gy + 64], [bx + 128, gy + 56], [bx - 42, gy + 82]]) {
      c.fillStyle = '#5e7354'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(lx, ly, 16, 7, 0, 0.2, Math.PI * 1.9); c.lineTo(lx, ly); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#faf0df';
      c.beginPath(); c.arc(lx + 4, ly - 3, 4.5, 0, Math.PI * 2); c.fill();
    }

    // Floating golden koi crumbs
    for (const cr of crumbs) {
      c.fillStyle = '#f3cb6e'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(cr.x, cr.y, 4, 0, Math.PI * 2); c.fill(); c.stroke();
    }

    // Swimming animated koi that chase tossed crumbs & happily leap!
    for (const f of kois) {
      if (f.targetX !== null) {
        const dx = f.targetX - f.x;
        if (Math.abs(dx) > 10) {
          f.dir = dx > 0 ? 1 : -1;
          f.x += f.dir * (f.sp * 2.4) * 0.016;
        } else {
          f.targetX = null;
        }
      } else {
        f.x += f.dir * f.sp * 0.016;
        if (f.x > bx + 170) f.dir = -1;
        if (f.x < bx - 170) f.dir = 1;
      }
      const jumpLift = f.jumpT > 0 ? Math.sin((f.jumpT / 0.55) * Math.PI) * 24 : 0;
      c.save(); c.translate(f.x, gy + f.yOff - jumpLift); c.scale(f.dir, 1);
      c.fillStyle = f.col; c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 0, 14, 5.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-12, 0); c.lineTo(-21, -6); c.lineTo(-21, 6); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }

    // Stone masonry bridge abutments & piers
    for (const ax of [bx - 188, bx + 162]) {
      c.fillStyle = '#736557'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.5;
      c.fillRect(ax, gy - 8, 26, 48); c.strokeRect(ax, gy - 8, 26, 48);
    }

    // Under-arch soffit shadow + main lacquered deck fascia
    c.strokeStyle = '#2a1f1b'; c.lineWidth = 24;
    c.beginPath(); c.moveTo(bx - 176, gy + 4); c.quadraticCurveTo(bx, gy - 78, bx + 176, gy + 4); c.stroke();
    c.strokeStyle = '#cf2d2a'; c.lineWidth = 17;
    c.beginPath(); c.moveTo(bx - 176, gy + 4); c.quadraticCurveTo(bx, gy - 78, bx + 176, gy + 4); c.stroke();

    // Balusters + gold giboshi finials along exact curve
    const railH = 30;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = archX(u), y = archY(u) - 8;
      const major = i === 0 || i === 10 || i % 2 === 0;
      c.fillStyle = major ? '#a61f1e' : '#cf2d2a';
      c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      c.fillRect(x - (major ? 4 : 2.5), y - (major ? railH + 8 : railH), major ? 8 : 5, major ? railH + 8 : railH);
      c.strokeRect(x - (major ? 4 : 2.5), y - (major ? railH + 8 : railH), major ? 8 : 5, major ? railH + 8 : railH);
      if (major) {
        c.fillStyle = '#f3cb6e';
        c.beginPath(); c.arc(x, y - railH - 11, 4.8, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    }
    // Sweeping cream-inlaid top handrail
    c.strokeStyle = '#2a1f1b'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(bx - 180, gy - 4 - railH); c.quadraticCurveTo(bx, gy - 86 - railH, bx + 180, gy - 4 - railH); c.stroke();
    c.strokeStyle = '#faf0df'; c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(bx - 180, gy - 4 - railH); c.quadraticCurveTo(bx, gy - 86 - railH, bx + 180, gy - 4 - railH); c.stroke();
    c.restore();

    // 6. Grand Festival Taiko Yagura Stage (x=2560)
    c.save();
    const dx = 2560;
    // Stage platform + red/cream kohaku festival drapery
    c.fillStyle = '#faf0df'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.fillRect(dx - 92, gy - 32, 184, 32); c.strokeRect(dx - 92, gy - 32, 184, 32);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 === 0 ? '#cf2d2a' : '#faf0df';
      c.fillRect(dx - 90 + i * 30, gy - 30, 30, 28);
      c.strokeRect(dx - 90 + i * 30, gy - 30, 30, 28);
    }
    // Timber corner posts & mini roof canopy
    c.fillStyle = '#6c5138';
    c.fillRect(dx - 84, gy - 170, 10, 138); c.strokeRect(dx - 84, gy - 170, 10, 138);
    c.fillRect(dx + 74, gy - 170, 10, 138); c.strokeRect(dx + 74, gy - 170, 10, 138);
    c.fillStyle = '#2a1f1b';
    c.beginPath(); c.moveTo(dx - 110, gy - 168); c.quadraticCurveTo(dx, gy - 208, dx + 110, gy - 168); c.closePath(); c.fill();
    c.strokeStyle = '#f3cb6e'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(dx - 44, gy - 188); c.lineTo(dx + 44, gy - 188); c.stroke();
    // Carved wooden stand & grand Taiko drum with tomoe crest (bounces on beat!)
    const ds = 1 + drumBounce * 0.14;
    c.save();
    c.translate(dx, gy - 78);
    c.scale(ds, 1 / ds);
    c.fillStyle = '#8b4d2e'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(0, 0, 44, 38, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#faf0df'; c.beginPath(); c.arc(0, 0, 31, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#cf2d2a'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a1f1b'; c.beginPath(); c.arc(-12, -10, 4, 0, Math.PI * 2); c.arc(12, 10, 4, 0, Math.PI * 2); c.fill();
    c.restore();
    // Corner hanging gold lanterns
    for (const lx of [dx - 78, dx + 78]) {
      c.fillStyle = '#f3cb6e'; c.beginPath(); c.ellipse(lx, gy - 146, 9, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();

    // 7. Monumental Explorer Celebration Shrine Hall (x=2960)
    c.save();
    const px = 2960;
    // Pulsing golden night-show beacon when all 8 Golden Sakura charms are collected!
    if (charmCount >= charms.length) {
      const pulse = 0.25 + 0.16 * Math.sin(t * 0.004);
      const sg = c.createRadialGradient(px, gy - 110, 18, px, gy - 110, 210);
      sg.addColorStop(0, `rgba(243, 203, 110, ${pulse})`);
      sg.addColorStop(1, 'rgba(243, 203, 110, 0)');
      c.fillStyle = sg;
      c.beginPath(); c.arc(px, gy - 110, 210, 0, Math.PI * 2); c.fill();
    }
    // Stone entry steps
    c.fillStyle = '#8e8070'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.6;
    c.fillRect(px - 110, gy - 12, 220, 12); c.strokeRect(px - 110, gy - 12, 220, 12);
    c.fillRect(px - 96, gy - 24, 192, 12); c.strokeRect(px - 96, gy - 24, 192, 12);
    // Main cream plaster shrine sanctuary
    c.fillStyle = '#faf0df'; c.lineWidth = 3;
    c.fillRect(px - 94, gy - 156, 188, 132); c.strokeRect(px - 94, gy - 156, 188, 132);
    // Vermilion structural pillars with gold collars
    for (const colX of [px - 90, px - 42, px + 32, px + 80]) {
      c.fillStyle = '#cf2d2a'; c.fillRect(colX, gy - 156, 11, 132); c.strokeRect(colX, gy - 156, 11, 132);
      c.fillStyle = '#f3cb6e'; c.fillRect(colX - 1, gy - 148, 13, 6);
    }
    // Warm golden sanctuary placard
    c.fillStyle = '#2a1f1b'; c.fillRect(px - 68, gy - 144, 136, 38);
    c.fillStyle = '#f3cb6e'; c.fillRect(px - 64, gy - 140, 128, 30); c.strokeRect(px - 64, gy - 140, 128, 30);
    c.fillStyle = '#2a1f1b'; c.font = '800 15px "Cinzel", serif'; c.textAlign = 'center';
    c.fillText('EXPLORER', px, gy - 119);
    // Hanging sacred bell rope (suzu-o)
    c.fillStyle = '#d9a13b'; c.beginPath(); c.arc(px, gy - 96, 8, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#faf0df'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(px, gy - 88); c.lineTo(px, gy - 42); c.stroke();
    // Sweeping dark double-curved shrine roof with gold finial crest
    c.fillStyle = '#2a1f1b';
    c.beginPath();
    c.moveTo(px - 134, gy - 154);
    c.quadraticCurveTo(px - 54, gy - 186, px, gy - 224);
    c.quadraticCurveTo(px + 54, gy - 186, px + 134, gy - 154);
    c.closePath(); c.fill();
    c.strokeStyle = '#f3cb6e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(px - 68, gy - 190); c.lineTo(px + 68, gy - 190); c.stroke();
    c.fillStyle = '#f3cb6e'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(px, gy - 224, 10, 0, Math.PI * 2); c.fill(); c.stroke();
    // All 4 earned crimson stamp seals proudly enshrined!
    Object.values(GAMES).forEach((g, idx) => {
      const sx = px - 54 + idx * 36;
      c.fillStyle = '#cf2d2a'; c.beginPath(); c.arc(sx, gy - 54, 14, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#faf0df'; c.font = '800 14px "Shippori Mincho", serif'; c.fillText(g.stamp, sx, gy - 49);
    });
    c.restore();
  };

  const updateHUD = () => {
    let best = null;
    let bestD = 125;
    for (const lm of LANDMARKS) {
      const d = Math.abs(hx - lm.x);
      if (d < bestD) { bestD = d; best = lm; }
    }
    mapBtns.forEach(b => b.classList.toggle('active', best?.id === b.dataset.id));

    if (best !== nearLandmark) {
      nearLandmark = best;
      if (nearLandmark) {
        const shrineReady = nearLandmark.id === 'shrine' && charmCount >= charms.length;
        stTitle.textContent = shrineReady ? 'Hanabi Night Finale Ready! ✦' : nearLandmark.name;
        stSub.textContent = shrineReady
          ? 'All 8 Golden Sakuras collected! Step inside for the Grand Night Fireworks Show.'
          : nearLandmark.note;
        stAct.hidden = false;
        stAct.textContent = shrineReady ? 'Launch Hanabi Show ✦'
          : nearLandmark.id === 'yatai' ? 'Cook Ramen'
          : nearLandmark.id === 'bridge' ? 'Koi Puzzle'
          : nearLandmark.action;
        stAct.classList.toggle('on-street', shrineReady);
        if (nearLandmark.id === 'yatai') {
          hopHana(); popIcons(); boop(); say('Smells delicious!!', 2.4, true);
        }
        if (nearLandmark.id === 'furin') {
          sfx(988); setTimeout(() => sfx(1319), 90);
        }
      } else {
        stTitle.textContent = 'Grand Sakura Festival Street';
        stSub.textContent = 'Tap anywhere, click a landmark above, or use ← → to explore!';
        stAct.hidden = true;
      }
    }
  };

  // Input events
  container.querySelector('#st-back').onclick = () => { sfx(620); onBack(); };
  container.querySelector('#st-pass').onclick = () => { sfx(660); onPassport(); };
  stMood.onclick = () => {
    moodIdx = (moodIdx + 1) % MOODS.length;
    const m = MOODS[moodIdx];
    stMood.textContent = `${m.id === 'day' ? '☀' : m.id === 'dusk' ? '◐' : '☾'} ${m.label}`;
    sfx(m.id === 'night' ? 440 : m.id === 'dusk' ? 587 : 784);
    if (m.id === 'night') launchFirework(hx, groundY - 280);
  };
  stAct.onclick = () => { if (nearLandmark) triggerLandmark(nearLandmark); };
  mapBtns.forEach(b => b.onclick = () => { targetX = Number(b.dataset.jump); sfx(580); });

  const onCanvasClick = e => {
    const rect = cv.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = camX + sx;

    // 0. Direct tap on any floating Golden Sakura Charm glides Hana there & collects seamlessly!
    for (const ch of charms) {
      if (ch.got) continue;
      if (Math.hypot(wx - ch.x, sy - (groundY - ch.h)) < 40) {
        if (Math.abs(hx - ch.x) < 140) {
          collectCharm(ch);
        } else {
          targetX = ch.x;
          sfx(640);
        }
        return;
      }
    }

    // 1. Direct tap on any hanging glass Wind Chime!
    if (wx > 1525 && wx < 1755 && sy > groundY - 175 && sy < groundY - 90) {
      const idx = Math.max(0, Math.min(6, Math.round((wx - (1640 - 96)) / 32)));
      ringChime(idx);
      return;
    }
    // 2. Direct tap on Koi Pond to toss golden crumbs!
    if (wx > 1904 && wx < 2296 && sy > groundY - 2 && sy < groundY + 106) {
      tossCrumb(wx, sy);
      return;
    }
    // 3. Direct tap on Taiko Drum head to beat a live combo!
    if (Math.hypot(wx - 2560, sy - (groundY - 78)) < 54) {
      beatDrum();
      return;
    }
    // 4. Direct tap high in the open sky launches a firework (Night/Dusk) or blossom burst!
    if (sy < groundY - 210) {
      launchFirework(wx, sy);
      return;
    }
    // 5. Otherwise smoothly walk Hana toward the tap point!
    targetX = Math.max(80, Math.min(WORLD_W - 80, wx));
    sfx(460);
  };
  cv.addEventListener('click', onCanvasClick);

  const onKeyDown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if ((e.key === ' ' || e.key === 'Enter') && nearLandmark) {
      e.preventDefault();
      triggerLandmark(nearLandmark);
    }
  };
  const onKeyUp = e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  };
  const onThemeSync = e => {
    moodIdx = e.detail ? 2 : 0;
    syncMoodLabel();
  };
  addEventListener('hanamiya-theme', onThemeSync);

  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);

  setTimeout(() => { if (alive) say('All 4 stamps! Let’s explore!', 3.6, true); }, 260);

  let last = performance.now();
  const loop = now => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const W = innerWidth, H = innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr) || lastH !== H) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      rebuildTrees(H);
    }

    if (bubbleT > 0) {
      bubbleT -= dt;
      if (bubbleT <= 0) bubble.classList.remove('show', 'excited');
    }

    // Silky velocity-based movement (zero start/stop stutter!)
    const maxSpeed = 370;
    let desiredVx = 0;
    if (keys.left && !keys.right) {
      desiredVx = -maxSpeed;
      targetX = hx;
    } else if (keys.right && !keys.left) {
      desiredVx = maxSpeed;
      targetX = hx;
    } else {
      const diff = targetX - hx;
      if (Math.abs(diff) > 3) {
        desiredVx = Math.sign(diff) * Math.min(maxSpeed, Math.abs(diff) * 4.8);
      }
    }

    const velLerp = 1 - Math.exp(-12 * dt);
    vx += (desiredVx - vx) * velLerp;
    if (Math.abs(vx) < 2 && Math.abs(desiredVx) < 2) vx = 0;
    hx = Math.max(80, Math.min(WORLD_W - 80, hx + vx * dt));

    if (Math.abs(vx) > 12) {
      facing = vx > 0 ? 1 : -1;
      moving = true;
    } else {
      moving = false;
    }

    // Frame-rate-independent smooth camera follow
    const desiredCam = Math.max(0, Math.min(WORLD_W - W, hx - W * 0.5));
    camX += (desiredCam - camX) * (1 - Math.exp(-8.5 * dt));

    // Smoothly climb up & down the Koi Bridge arch using GPU translate3d (zero layout thrash!)
    const bridgeX = 2100;
    const bridgeHalf = 176;
    let targetClimb = 0;
    let targetSlope = 0;
    if (hx > bridgeX - bridgeHalf && hx < bridgeX + bridgeHalf) {
      const u = (hx - (bridgeX - bridgeHalf)) / (bridgeHalf * 2);
      targetClimb = 2 * u * (1 - u) * 82 + Math.sin(u * Math.PI) * 5;
      const dyDx = (-2 * (1 - 2 * u) * 82) / (bridgeHalf * 2);
      targetSlope = Math.atan(dyDx) * (180 / Math.PI) * 0.72;
    }
    const arcLerp = 1 - Math.exp(-16 * dt);
    curClimb += (targetClimb - curClimb) * arcLerp;
    curSlope += (targetSlope - curSlope) * arcLerp;

    const screenX = hx - camX;
    hanaEl.style.transform = `translate3d(${(screenX - 64).toFixed(2)}px, ${(-curClimb).toFixed(2)}px, 0) rotate(${curSlope.toFixed(2)}deg)`;
    hanaEl.style.setProperty('--dir', facing);
    avatar.classList.toggle('walking', moving);
    avatar.classList.toggle('idle', !moving);

    updateHUD();

    // Update interactive timers & golden sakura charm collection
    drumBounce = Math.max(0, drumBounce - dt * 5);
    garlandBounce = Math.max(0, garlandBounce - dt * 2.2);
    if (drumComboT > 0) drumComboT -= dt;
    if (activeWishT > 0) activeWishT -= dt;
    for (let i = 0; i < chimeHits.length; i++) chimeHits[i] = Math.max(0, chimeHits[i] - dt * 1.6);
    for (let i = crumbs.length - 1; i >= 0; i--) { crumbs[i].life -= dt; if (crumbs[i].life <= 0) crumbs.splice(i, 1); }
    for (const k of kois) { if (k.jumpT > 0) k.jumpT = Math.max(0, k.jumpT - dt); }

    for (const ch of charms) {
      if (ch.got) continue;
      if (Math.abs(hx - ch.x) < 58) {
        collectCharm(ch);
      }
    }

    // Render full-bleed scrollable Sakura Festival Street
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mood = MOODS[moodIdx];

    // 1. Open, Serene Sky Gradient (Day / Dusk / Night — all within our warm vermilion & gold palette!)
    const sky = c.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, mood.sky[0]);
    sky.addColorStop(0.55, mood.sky[1]);
    sky.addColorStop(1, mood.sky[2]);
    c.fillStyle = sky;
    c.fillRect(0, 0, W, groundY + 2);

    // Subtle twinkling stars at Dusk & Night
    if (mood.id !== 'day') {
      const sa = mood.id === 'night' ? 0.85 : 0.35;
      for (const st of stars) {
        const tw = 0.45 + 0.55 * Math.sin(now * 0.002 + st.phase);
        c.fillStyle = `rgba(250, 240, 223, ${sa * tw})`;
        c.beginPath(); c.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); c.fill();
      }
    }

    // Far parallax Sun / Moon & wispy drifting cream clouds across wide open sky
    const sunX = W * 0.52 - camX * 0.05;
    c.fillStyle = mood.sun;
    c.globalAlpha = mood.id === 'night' ? 0.92 : 0.86;
    c.beginPath(); c.arc(sunX, H * 0.27, Math.min(W, H) * (mood.id === 'night' ? 0.10 : 0.18), 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;

    for (const cl of clouds) {
      const cx = ((cl.x + now * 0.001 * cl.sp - camX * 0.10) % (W + cl.w * 2) + (W + cl.w * 2)) % (W + cl.w * 2) - cl.w;
      c.fillStyle = mood.id === 'night' ? 'rgba(243, 203, 110, 0.10)' : 'rgba(250, 240, 223, 0.24)';
      c.beginPath();
      c.roundRect(cx, cl.y, cl.w, 16, 8);
      c.roundRect(cx + cl.w * 0.18, cl.y - 10, cl.w * 0.54, 15, 8);
      c.fill();
    }

    // Far gentle mountain silhouettes + hero snow-capped peak in open center!
    c.fillStyle = mood.mtnFar;
    c.beginPath();
    c.moveTo(0, groundY);
    for (let sx = -120; sx <= W + 240; sx += 280) {
      const mx = sx - (camX * 0.12) % 280;
      c.quadraticCurveTo(mx + 140, groundY - 140, mx + 280, groundY - 18);
    }
    c.lineTo(W, groundY); c.closePath(); c.fill();

    const fx = W * 0.5 - camX * 0.08, peakY = groundY - 215;
    c.fillStyle = mood.mtnNear;
    c.beginPath();
    c.moveTo(fx - 310, groundY);
    c.quadraticCurveTo(fx - 95, groundY - 96, fx - 24, peakY);
    c.lineTo(fx + 24, peakY);
    c.quadraticCurveTo(fx + 95, groundY - 96, fx + 310, groundY);
    c.closePath(); c.fill();
    c.fillStyle = '#faf0df';
    c.beginPath();
    c.moveTo(fx - 24, peakY); c.lineTo(fx + 24, peakY);
    c.lineTo(fx + 54, peakY + 46); c.lineTo(fx + 18, peakY + 32);
    c.lineTo(fx, peakY + 48); c.lineTo(fx - 22, peakY + 32); c.lineTo(fx - 54, peakY + 46);
    c.closePath(); c.fill();

    // 1b. Airy, spaced-out background pavilions, bamboo groves & pagoda (0.34× parallax!)
    if (townSprite) {
      const townX = -((camX * 0.34) % TOWN_W);
      c.save();
      c.globalAlpha = 0.84;
      c.drawImage(townSprite, townX, groundY - townSprite.height + 6);
      c.drawImage(townSprite, townX + TOWN_W, groundY - townSprite.height + 6);
      if (townX + TOWN_W * 2 < W) {
        c.drawImage(townSprite, townX + TOWN_W * 2, groundY - townSprite.height + 6);
      }
      // Gentle horizon mist separating distant skyline from foreground avenue
      const haze = c.createLinearGradient(0, groundY - 82, 0, groundY);
      haze.addColorStop(0, 'rgba(250, 224, 198, 0)');
      haze.addColorStop(1, mood.haze);
      c.fillStyle = haze;
      c.fillRect(0, groundY - 82, W, 82);
      c.restore();
    }

    // 2. World-space Street Layer
    c.save();
    c.translate(-camX, 0);

    // Lush handcrafted cherry blossom trees spanning ALL across the street!
    for (const tr of streetTrees) {
      if (tr.maxX < camX - 40 || tr.minX > camX + W + 40) continue;
      drawTreeOnStreet(c, tr, now, dt);
    }

    // Overhead glowing lantern garland (bounces joyfully when beating the Taiko drum!)
    const gBounce = Math.sin(now * 0.03) * garlandBounce * 10;
    c.strokeStyle = '#2a1f1b'; c.lineWidth = 2.5;
    c.beginPath();
    for (let lx = 0; lx <= WORLD_W; lx += 80) {
      const ly = 92 + Math.sin(lx * 0.015) * 14 + gBounce;
      if (lx === 0) c.moveTo(lx, ly); else c.lineTo(lx, ly);
    }
    c.stroke();
    for (let lx = 60; lx < WORLD_W; lx += 96) {
      if (lx + 30 < camX || lx - 30 > camX + W) continue;
      const ly = 92 + Math.sin(lx * 0.015) * 14 + gBounce;
      c.save(); c.translate(lx, ly); c.rotate(Math.sin(now * 0.002 + lx) * (0.08 + garlandBounce * 0.14));
      if (mood.id !== 'day') {
        const lg = c.createRadialGradient(0, 14, 2, 0, 14, 34);
        lg.addColorStop(0, `rgba(243,203,110,${mood.glow * 0.65})`);
        lg.addColorStop(1, 'rgba(243,203,110,0)');
        c.fillStyle = lg;
        c.beginPath(); c.arc(0, 14, 34, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = lx % 192 === 60 ? '#faf0df' : '#f3cb6e';
      c.strokeStyle = '#2a1f1b'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 14, 11, 14, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#2a1f1b'; c.fillRect(-6, 0, 12, 3); c.fillRect(-6, 26, 12, 3);
      c.restore();
    }

    // Cream stone festival avenue floor
    c.fillStyle = '#f6e7cf';
    c.fillRect(0, groundY, WORLD_W, H - groundY);
    c.strokeStyle = '#2a1f1b'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, groundY); c.lineTo(WORLD_W, groundY); c.stroke();

    // Paving stones & fallen sakura petals
    for (let px = 0; px < WORLD_W; px += 84) {
      if (px + 90 < camX || px - 20 > camX + W) continue;
      c.fillStyle = '#e8d2b1';
      c.fillRect(px + 6, groundY + 14, 62, 16);
      c.strokeStyle = 'rgba(42,31,27,0.28)'; c.lineWidth = 1.4;
      c.strokeRect(px + 6, groundY + 14, 62, 16);
    }

    // Interactive Festival Landmarks
    drawLandmarks(c, groundY, now);

    // Floating Golden Sakura Collectibles (8 hidden across the festival avenue!)
    for (const ch of charms) {
      if (ch.got) continue;
      if (ch.x + 40 < camX || ch.x - 40 > camX + W) continue;
      const cy = groundY - ch.h + Math.sin(now * 0.003 + ch.x) * 8;
      c.save();
      c.translate(ch.x, cy);
      const cg = c.createRadialGradient(0, 0, 2, 0, 0, 24);
      cg.addColorStop(0, 'rgba(243,203,110,0.75)');
      cg.addColorStop(1, 'rgba(243,203,110,0)');
      c.fillStyle = cg;
      c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.fill();
      c.rotate(now * 0.0012);
      for (let i = 0; i < 5; i++) {
        c.rotate((Math.PI * 2) / 5);
        c.fillStyle = '#f3cb6e'; c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(0, -8, 4.4, 7.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.fillStyle = '#cf2d2a'; c.beginPath(); c.arc(0, 0, 3.2, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // Soft drifting fireflies in Dusk & Night moods
    if (mood.id !== 'day') {
      for (const ff of fireflies) {
        if (ff.x + 30 < camX || ff.x - 30 > camX + W) continue;
        const fx = ff.x + Math.sin(now * 0.0011 + ff.phase) * 24;
        const fy = groundY - ff.baseH + Math.cos(now * 0.0014 + ff.phase) * 14;
        const a = (mood.id === 'night' ? 0.85 : 0.45) * (0.4 + 0.6 * Math.sin(now * 0.004 + ff.phase));
        c.fillStyle = `rgba(255, 228, 146, ${a})`;
        c.beginPath(); c.arc(fx, fy, 3.2, 0, Math.PI * 2); c.fill();
      }
    }

    // Hanami Sky Fireworks
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      fw.life -= dt * 0.72;
      if (fw.life <= 0) { fireworks.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = Math.max(0, fw.life);
      for (const pt of fw.parts) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 90 * dt;
        pt.vx *= 0.985;
        c.fillStyle = pt.col;
        c.beginPath(); c.arc(pt.x, pt.y, pt.r * fw.life, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // Expanding Taiko & Koi Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life -= dt * 1.1;
      rp.r += dt * 120;
      if (rp.life <= 0) { ripples.splice(i, 1); continue; }
      c.save(); c.globalAlpha = rp.life;
      c.strokeStyle = rp.col; c.lineWidth = 4 * rp.life;
      c.beginPath(); c.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    c.restore();

    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return () => {
    alive = false;
    cancelAnimationFrame(rafId);
    cv.removeEventListener('click', onCanvasClick);
    removeEventListener('keydown', onKeyDown);
    removeEventListener('keyup', onKeyUp);
    removeEventListener('hanamiya-theme', onThemeSync);
  };
}
