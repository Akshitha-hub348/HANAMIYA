import { state, persist } from '../state.js';
import { renderHanaSVG } from '../hana.js';
import {
  fireworkLaunch, fireworkBoom, perfectSfx, oopsSfx, shrineBell, winFanfare, sfx,
} from '../audio.js';

const SHELL_COLORS = [
  { id: 0, key: '1', name: 'Champagne', rgb: [248, 206, 142], c1: '#fffdf7', c2: '#f6d294', c3: '#c9884c', hex: '#f3cb6e' },
  { id: 1, key: '2', name: 'Pearl Rose', rgb: [246, 204, 214], c1: '#ffffff', c2: '#f5d2dc', c3: '#d898ac', hex: '#f2bfd0' },
  { id: 2, key: '3', name: 'Crimson', rgb: [232, 92, 82], c1: '#fff2e8', c2: '#e86858', c3: '#b8322a', hex: '#d9483b' },
];

// Soft volumetric pre-baked smoke cloud puff (illuminated from inside by real bursts!)
function makeSmokeSprite(rgb) {
  const o = document.createElement('canvas');
  o.width = o.height = 180;
  const c = o.getContext('2d');
  const puffs = [
    [90, 92, 74], [64, 102, 54], [116, 86, 56], [86, 66, 48], [108, 108, 46],
  ];
  for (const [px, py, pr] of puffs) {
    const g = c.createRadialGradient(px, py, 4, px, py, pr);
    g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.22)`);
    g.addColorStop(0.5, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.09)`);
    g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
  }
  return o;
}

// Pre-baked lush radial burst halo sprite (zero GC lag!)
function makeGlowSprite(rgb) {
  const o = document.createElement('canvas');
  o.width = o.height = 240;
  const c = o.getContext('2d');
  const g = c.createRadialGradient(120, 120, 2, 120, 120, 120);
  g.addColorStop(0, 'rgba(255,252,240,0.94)');
  g.addColorStop(0.22, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.52)`);
  g.addColorStop(0.55, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.16)`);
  g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 240, 240);
  return o;
}

export function mountHanabi(container, { onBack, onReplay }) {
  container.innerHTML = `
    <section class="hanabi-wrap" aria-label="Grand Hanabi Fireworks Festival">
      <canvas id="hanabi-cv" class="hanabi-cv"></canvas>

      <div class="hanabi-hud">
        <button class="btn-util" id="hb-back">Back to Street</button>
        <div class="hanabi-meter">
          <span id="hb-stage">Act 1 / 3</span>
          <div class="hb-bar"><i id="hb-fill"></i></div>
          <strong id="hb-count">0 / 12</strong>
        </div>
        <div class="street-hud-right">
          <span class="hud-pill" id="hb-lives">✦✦✦</span>
          <span class="hud-pill gold" id="hb-score">0</span>
        </div>
      </div>

      <div class="hanabi-intro" id="hb-intro">
        <div class="panel hanabi-intro-card">
          <span class="story-badge">Grand Hanabi Festival</span>
          <h2>Sky Choreographer</h2>
          <p>Choreograph realistic golden chrysanthemums, pearl brocades & crimson starbursts across the night sky.</p>
          <div class="hb-guide">
            <div class="hb-rule">
              <span class="hb-dot gold"></span>
              <div><strong>1 · Pick Shell</strong><small>Select <b>Champagne (1)</b>, <b>Pearl Rose (2)</b>, or <b>Crimson (3)</b> from the viewing dock.</small></div>
            </div>
            <div class="hb-rule">
              <span class="hb-dot twin"></span>
              <div><strong>2 · Match Sky Rings</strong><small>Click each glowing sky ring with the matching shell to fire triple-mortar launches.</small></div>
            </div>
            <div class="hb-rule">
              <span class="hb-dot shadow"></span>
              <div><strong>3 · Ignite the Finale</strong><small>Hit <b>12 matches</b> to launch a full-sky photographic Hanabi symphony & save a postcard!</small></div>
            </div>
          </div>
          <div class="row">
            <button class="btn-primary on-street" id="hb-start">Ignite the Night ✦</button>
            <button class="btn-secondary" id="hb-intro-back">Back</button>
          </div>
        </div>
      </div>

      <div class="hb-palette" id="hb-palette">
        ${SHELL_COLORS.map((col, idx) => `
          <button type="button" class="hb-shell ${idx === 0 ? 'selected' : ''}" data-sc="${idx}" style="--sc:${col.hex}">
            <span class="hb-swatch"></span>
            <strong>${col.name}</strong>
            <small>Key ${col.key}</small>
          </button>
        `).join('')}
        <button type="button" class="hb-shell hb-bomb" id="hb-bomb" disabled title="Clear every ring with a massive salvo!">
          <span class="hb-swatch" style="background:#f3cb6e"></span>
          <strong id="hb-bomb-lbl">Salvo 0/4</strong>
          <small>Key F</small>
        </button>
      </div>

      <div class="hanabi-hana" id="hb-hana">
        <div class="hana-bubble show excited" id="hb-bubble">Look up at the stars!</div>
        ${renderHanaSVG('excited', state.equipped, 'hanabi-hana-svg')}
      </div>

      <div class="hanabi-done" id="hb-done" hidden>
        <div class="panel">
          <span class="story-badge">Hanabi Masterpiece</span>
          <h2 id="hb-end-title">Grand Hanabi Master!</h2>
          <div class="stars-row" id="hb-stars">★★★</div>
          <p id="hb-summary"></p>
          <div class="row">
            <button class="btn-primary on-street" id="hb-again">Encore Show</button>
            <button class="btn-secondary" id="hb-photo">Save Photo</button>
            <button class="btn-secondary" id="hb-exit">Back to Street</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const cv = container.querySelector('#hanabi-cv');
  const introEl = container.querySelector('#hb-intro');
  const fillEl = container.querySelector('#hb-fill');
  const countEl = container.querySelector('#hb-count');
  const stageEl = container.querySelector('#hb-stage');
  const livesEl = container.querySelector('#hb-lives');
  const scoreEl = container.querySelector('#hb-score');
  const bubbleEl = container.querySelector('#hb-bubble');
  const doneEl = container.querySelector('#hb-done');
  const endTitleEl = container.querySelector('#hb-end-title');
  const starsEl = container.querySelector('#hb-stars');
  const sumEl = container.querySelector('#hb-summary');
  const shellBtns = [...container.querySelectorAll('[data-sc]')];
  const bombBtn = container.querySelector('#hb-bomb');
  const bombLbl = container.querySelector('#hb-bomb-lbl');

  const glowCache = SHELL_COLORS.map(c => makeGlowSprite(c.rgb));
  const smokeCache = SHELL_COLORS.map(c => makeSmokeSprite(c.rgb));
  const warmSmoke = makeSmokeSprite([215, 192, 168]);

  const GOAL = 12;
  let selected = 0;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  let lives = 3;
  let charge = 0; // charges Grand Salvo Bomb at 4
  let pairSeq = 1;
  let bonusTimer = 5.5;
  let phase = 'intro'; // intro | playing | finale | done
  let spawnTimer = 0.5;
  let finaleTimer = 0;
  let finaleShots = 0;
  let ambientTimer = 1.6;
  let shake = 0;
  let flash = { r: 248, g: 206, b: 142, a: 0 };
  let alive = true;
  let rafId = 0;

  const targets = [];
  const rockets = [];
  const bursts = [];
  const smokes = [];
  const bonusLanterns = [];
  const stars = Array.from({ length: 82 }, (_, i) => ({
    x: ((i * 197) % 1000) / 1000,
    y: ((i * 103) % 580) / 1000,
    r: 0.55 + (i % 3) * 0.45,
    ph: i * 0.9,
  }));

  // Crowd silhouette peaks along bottom viewing railing (echoing the festival viewing atmosphere!)
  const crowd = Array.from({ length: 28 }, (_, i) => ({
    x: i / 27,
    w: 24 + (i % 4) * 9,
    h: 34 + ((i * 19) % 34),
    cam: i === 22 || i === 11,
  }));

  const selectColor = idx => {
    selected = idx;
    shellBtns.forEach((b, i) => b.classList.toggle('selected', i === idx));
    sfx([587.33, 659.25, 783.99][idx]);
  };
  shellBtns.forEach((b, i) => b.onclick = () => selectColor(i));

  const say = msg => {
    bubbleEl.textContent = msg;
    bubbleEl.classList.add('show');
  };

  const renderHUD = () => {
    const act = hits < 4 ? 1 : hits < 8 ? 2 : 3;
    stageEl.textContent = phase === 'finale' ? 'FINALE!' : combo >= 4 ? 'FEVER ×2' : `Act ${act} / 3`;
    fillEl.style.width = `${Math.min(100, (hits / GOAL) * 100)}%`;
    countEl.textContent = `${Math.min(GOAL, hits)} / ${GOAL}`;
    livesEl.textContent = '✦'.repeat(Math.max(0, lives)) + '·'.repeat(Math.max(0, 3 - lives));
    scoreEl.textContent = `${score}`;
    const ready = charge >= 4;
    bombBtn.disabled = !ready || phase !== 'playing';
    bombBtn.classList.toggle('ready', ready && phase === 'playing');
    bombLbl.textContent = ready ? 'BOOM! Salvo' : `Salvo ${charge}/4`;
  };

  const triggerBombSalvo = () => {
    if (phase !== 'playing' || charge < 4) return;
    charge = 0;
    renderHUD();
    shrineBell();
    say('MEGA BOMB SALVO!! ✦');
    const W = innerWidth, H = innerHeight;
    // Clear every waiting target ring immediately with giant thunderous bursts!
    const clearing = targets.filter(t => !t.matched);
    clearing.forEach((tg, i) => {
      tg.matched = true;
      setTimeout(() => {
        if (!alive) return;
        const ti = targets.indexOf(tg);
        if (ti >= 0) targets.splice(ti, 1);
        hits++;
        score += 220;
        detonate(tg.x, tg.y, tg.colorId, 1.38, 'BOOM +220!');
        renderHUD();
        if (hits >= GOAL && phase === 'playing') {
          phase = 'finale'; finaleTimer = 0.25; shrineBell(); say('GRAND FINALE!! ✦');
        }
      }, i * 110);
    });
    // Plus 3 massive horizon mortar fans!
    [0.24, 0.50, 0.76].forEach((fx, i) => {
      setTimeout(() => { if (alive) fireMortarFan(W * fx, i); }, i * 140);
    });
    if (!clearing.length) {
      detonate(W * 0.5, H * 0.28, 0, 1.45, 'SUPER BOOM!');
      fireworkBoom(1.45);
    }
  };
  bombBtn.onclick = triggerBombSalvo;

  const addSmoke = (x, y, size, colorIdx = -1, vx = 8, vy = -12) => {
    if (smokes.length > 34) smokes.shift();
    smokes.push({
      x, y, size, vx, vy,
      life: 1,
      rot: Math.random() * 6.28,
      sprite: colorIdx >= 0 ? smokeCache[colorIdx] : warmSmoke,
    });
  };

  // Photographic Japanese Hanabi Burst Generator:
  // Combines razor-thin golden chrysanthemum needles, pearl brocade glitter spheres & crimson ruby inner bursts!
  const detonate = (x, y, colorId, scale = 1, label = '', silent = false) => {
    const col = SHELL_COLORS[colorId];
    if (!silent) {
      fireworkBoom(scale > 1.15 ? 1.28 : 0.96);
      shake = Math.max(shake, scale > 1.15 ? 5.5 : 2.8);
    }
    flash = { r: col.rgb[0], g: col.rgb[1], b: col.rgb[2], a: Math.min(0.24, flash.a + 0.14 * scale) };
    addSmoke(x, y, 220 * scale, colorId, (Math.random() - 0.5) * 16, -14);

    const needles = [];
    const pearls = [];

    if (colorId === 0) {
      // Giant Golden Chrysanthemum — dense razor-thin curved needles with white-hot tips!
      const rays = Math.round(92 * scale);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
        const speed = (180 + Math.random() * 62) * scale;
        needles.push({
          x, y,
          hist: [{ x, y }],
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          col: i % 5 === 0 ? col.c1 : col.c2,
          tailCol: col.c3,
          w: 1.45 + Math.random() * 0.7,
          drag: 0.962,
          grav: 64,
          life: 1.35 + Math.random() * 0.45,
          maxLife: 1.8,
        });
      }
      // Subtle overlapping delicate gold pearl crackle ring
      for (let i = 0; i < 64; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (40 + Math.random() * 145) * scale;
        pearls.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 1.1 + Math.random() * 1.4,
          col: i % 3 === 0 ? '#fffdf7' : col.c2,
          drag: 0.955,
          grav: 42,
          life: 1.55 + Math.random() * 0.65,
          ph: Math.random() * 6.28,
        });
      }
    } else if (colorId === 1) {
      // Dense Pearl-Glitter Brocade Peony (blush ivory speckled sphere like the photo!)
      const count = Math.round(145 * scale);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = Math.sqrt(Math.random()) * 175 * scale;
        pearls.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 1.1 + Math.random() * 1.85,
          col: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? col.c2 : '#f8d8c2',
          drag: 0.948,
          grav: 36,
          life: 1.45 + Math.random() * 0.75,
          ph: Math.random() * 6.28,
        });
      }
      // Delicate outer blush ring of short crisp filaments
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2;
        const sp = 185 * scale;
        needles.push({
          x, y,
          hist: [{ x, y }],
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          col: '#fff7fa',
          tailCol: col.c3,
          w: 1.2,
          drag: 0.96,
          grav: 56,
          life: 1.15,
          maxLife: 1.15,
        });
      }
    } else {
      // Crisp Crimson-Ruby Starburst (dense radiating red-gold needles!)
      const rays = Math.round(78 * scale);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.03;
        const sp = (115 + Math.random() * 88) * scale;
        needles.push({
          x, y,
          hist: [{ x, y }],
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          col: i % 4 === 0 ? '#ffe5c8' : col.c2,
          tailCol: col.c3,
          w: 1.35 + Math.random() * 0.65,
          drag: 0.958,
          grav: 52,
          life: 1.25 + Math.random() * 0.35,
          maxLife: 1.6,
        });
      }
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = Math.random() * 95 * scale;
        pearls.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          r: 1.1 + Math.random() * 1.1, col: '#ffdfd6',
          drag: 0.95, grav: 32, life: 1.35, ph: Math.random() * 6.28,
        });
      }
    }

    bursts.push({ needles, pearls, x, y, coreLife: 1, glow: glowCache[colorId], scale, label, labelLife: label ? 1 : 0 });
  };

  // Triple angled mortar fan blast straight out of illuminated horizon smoke clouds!
  const fireMortarFan = (baseX, colorId) => {
    const H = innerHeight;
    const by = H * 0.85;
    addSmoke(baseX, by - 14, 150, -1, (Math.random() - 0.5) * 14, -22);
    [-0.18, 0, 0.18].forEach((ang, i) => {
      rockets.push({
        x: baseX + i * 10 - 10,
        y: by,
        sx: baseX + i * 10 - 10,
        sy: by,
        tx: baseX + Math.sin(ang) * 150,
        ty: H * (0.20 + Math.random() * 0.18),
        t: 0,
        dur: 0.52 + i * 0.08,
        colorId,
        targetObj: i === 1 ? { auto: true } : { fanOnly: true },
        hist: [],
      });
    });
  };

  const spawnTarget = () => {
    const W = innerWidth, H = innerHeight;
    const maxColors = hits < 3 ? 2 : 3;
    // Starting at Act 2, spawn thrilling Twin Linked Pairs for SYNC bonus!
    if (hits >= 3 && Math.random() < 0.36) {
      const pid = pairSeq++;
      const cx = W * (0.30 + Math.random() * 0.40);
      const gap = Math.min(155, W * 0.14);
      const cid = Math.floor(Math.random() * maxColors);
      const ty = H * (0.18 + Math.random() * 0.24);
      targets.push({ x: cx - gap, y: ty, colorId: cid, t: 0, dur: 4.5, r: 36, pairId: pid, matched: false });
      targets.push({ x: cx + gap, y: ty + 18, colorId: cid, t: 0, dur: 4.5, r: 36, pairId: pid, matched: false });
      return;
    }
    const colorId = Math.floor(Math.random() * maxColors);
    targets.push({
      x: W * (0.19 + Math.random() * 0.62),
      y: H * (0.15 + Math.random() * 0.34),
      colorId,
      t: 0,
      dur: hits < 4 ? 4.8 : hits < 8 ? 4.1 : 3.5,
      r: 36,
      pairId: 0,
      matched: false,
    });
  };

  const loseLife = (msg, x, y, tag = 'MISSED') => {
    lives = Math.max(0, lives - 1);
    combo = 0;
    oopsSfx();
    say(msg);
    if (x !== undefined) {
      bursts.push({ needles: [], pearls: [], x, y, coreLife: 0, glow: null, scale: 1, label: tag, labelLife: 1, bad: true });
    }
    renderHUD();
    if (lives <= 0 && phase === 'playing') {
      phase = 'done';
      endTitleEl.textContent = 'Show Paused!';
      starsEl.textContent = '★☆☆';
      sumEl.innerHTML = `Score <b>${score}</b> · Matched <b>${hits} / ${GOAL}</b> shells. Try again to reach the Grand Finale!`;
      doneEl.hidden = false;
    }
  };

  const launchAt = (tx, ty, colorId, targetObj = null) => {
    const W = innerWidth, H = innerHeight;
    const sx = W * (colorId === 0 ? 0.28 : colorId === 1 ? 0.50 : 0.72);
    const sy = H * 0.84;
    addSmoke(sx, sy - 8, 130, -1, 0, -18);
    fireworkLaunch();
    rockets.push({ x: sx, y: sy, sx, sy, tx, ty, t: 0, dur: 0.44, colorId, targetObj, hist: [] });
  };

  const onCanvasClick = e => {
    if (phase !== 'playing') return;
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;

    // Check bonus drifting Golden Lantern (+1 life & mini golden boom with ANY color!)
    for (let i = bonusLanterns.length - 1; i >= 0; i--) {
      const bl = bonusLanterns[i];
      if (Math.hypot(bl.x - x, (bl.curY ?? bl.y) - y) < 42) {
        bonusLanterns.splice(i, 1);
        lives = Math.min(3, lives + 1);
        charge = Math.min(4, charge + 2);
        score += 250;
        perfectSfx();
        detonate(bl.x, bl.y, 0, 1.15, '+1 LIFE · +250!');
        say('Golden Lantern blessed you! ✦');
        renderHUD();
        return;
      }
    }

    let hit = -1, bestD = 92;
    targets.forEach((tg, i) => {
      if (tg.matched) return;
      const d = Math.hypot(tg.x - x, tg.y - y);
      if (d < bestD) { bestD = d; hit = i; }
    });
    if (hit >= 0) {
      const tg = targets[hit];
      if (tg.colorId === selected) {
        const ratio = tg.t / tg.dur;
        tg.isSweet = ratio > 0.38 && ratio < 0.80;
        tg.matched = true;
        launchAt(tg.x, tg.y, selected, tg);
      } else {
        loseLife(`Switch to ${SHELL_COLORS[tg.colorId].name} (Key ${SHELL_COLORS[tg.colorId].key})!`, tg.x, tg.y, 'WRONG COLOR');
      }
      return;
    }
    if (y < innerHeight * 0.74) launchAt(x, y, selected, null);
  };

  const onKey = e => {
    if (e.key === '1' || e.key === '2' || e.key === '3') selectColor(Number(e.key) - 1);
    if (e.key === 'f' || e.key === 'F' || e.key === 'b' || e.key === 'B') triggerBombSalvo();
  };

  // Export crisp photographic postcard PNG directly from the canvas!
  container.querySelector('#hb-photo').onclick = () => {
    try {
      const link = document.createElement('a');
      link.download = 'hanamiya-hanabi-postcard.png';
      link.href = cv.toDataURL('image/png');
      link.click();
      perfectSfx();
      say('Saved your Hanabi postcard! ✦');
    } catch {}
  };

  container.querySelector('#hb-start').onclick = () => {
    introEl.hidden = true;
    phase = 'playing';
    shrineBell();
    renderHUD();
    spawnTarget();
    // Dramatic opening triple launch!
    fireMortarFan(innerWidth * 0.30, 0);
  };
  container.querySelector('#hb-intro-back').onclick = () => { sfx(620); onBack(); };
  container.querySelector('#hb-back').onclick = () => { sfx(620); onBack(); };
  container.querySelector('#hb-exit').onclick = () => { sfx(620); onBack(); };
  container.querySelector('#hb-again').onclick = () => { sfx(660); onReplay(); };
  cv.addEventListener('click', onCanvasClick);
  addEventListener('keydown', onKey);

  let last = performance.now();
  const loop = now => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const W = innerWidth, H = innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const horizonY = H * 0.84;

    // Gentle living preview fireworks on intro screen so the sky looks jaw-dropping immediately!
    if (phase === 'intro') {
      ambientTimer -= dt;
      if (ambientTimer <= 0) {
        detonate(W * (0.22 + Math.random() * 0.56), H * (0.18 + Math.random() * 0.28), Math.floor(Math.random() * 3), 0.95, '', true);
        ambientTimer = 1.65;
      }
    } else if (phase === 'playing') {
      spawnTimer -= dt;
      const activeCount = targets.filter(t => !t.matched).length;
      if (spawnTimer <= 0 && activeCount < (hits < 4 ? 2 : 3)) {
        spawnTarget();
        spawnTimer = hits < 4 ? 1.55 : hits < 8 ? 1.25 : 1.05;
      }
      bonusTimer -= dt;
      if (bonusTimer <= 0 && bonusLanterns.length < 1) {
        bonusLanterns.push({
          x: -24,
          y: H * (0.20 + Math.random() * 0.24),
          vx: 85 + Math.random() * 35,
          ph: Math.random() * 6.28,
        });
        bonusTimer = 8.5 + Math.random() * 4;
      }
    } else if (phase === 'finale') {
      finaleTimer -= dt;
      if (finaleTimer <= 0 && finaleShots < 14) {
        const cid = finaleShots % 3;
        if (finaleShots % 4 === 0) fireMortarFan(W * (0.25 + Math.random() * 0.5), cid);
        else launchAt(W * (0.18 + Math.random() * 0.64), H * (0.14 + Math.random() * 0.34), cid, { auto: true });
        finaleShots++;
        finaleTimer = 0.32;
      } else if (finaleShots >= 14 && rockets.length === 0 && bursts.length === 0) {
        phase = 'done';
        winFanfare();
        if (score > state.hanabiBest) { state.hanabiBest = score; persist(); }
        const starNum = maxCombo >= 6 ? 3 : maxCombo >= 3 ? 2 : 1;
        endTitleEl.textContent = starNum === 3 ? 'Grand Hanabi Master!' : 'Hanabi Artist!';
        starsEl.textContent = '★'.repeat(starNum) + '☆'.repeat(3 - starNum);
        sumEl.innerHTML = `Score <b>${score}</b> (Best <b>${state.hanabiBest}</b>) · Max Streak <b>${maxCombo}</b>`;
        doneEl.hidden = false;
      }
    }

    shake = Math.max(0, shake - dt * 20);
    flash.a = Math.max(0, flash.a - dt * 0.45);

    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake > 0.2) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    // 1. Deep Photographic Obsidian-Warm Night Sky (maximum contrast for golden filaments!)
    const sky = c.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#050406');
    sky.addColorStop(0.58, '#0c080a');
    sky.addColorStop(1, '#241312');
    c.fillStyle = sky;
    c.fillRect(-12, -12, W + 24, H + 24);

    if (flash.a > 0.004) {
      const fg = c.createRadialGradient(W * 0.5, horizonY * 0.42, 40, W * 0.5, horizonY * 0.5, Math.max(W, H) * 0.72);
      fg.addColorStop(0, `rgba(${flash.r},${flash.g},${flash.b},${flash.a})`);
      fg.addColorStop(1, `rgba(${flash.r},${flash.g},${flash.b},0)`);
      c.fillStyle = fg;
      c.fillRect(0, 0, W, horizonY + 40);
    }

    // Subtle distant stars
    for (const st of stars) {
      const a = 0.22 + 0.58 * Math.sin(now * 0.002 + st.ph);
      c.fillStyle = `rgba(255,248,236,${a})`;
      c.beginPath(); c.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); c.fill();
    }

    // 2. Volumetric Illuminated Smoke Plumes drifting softly behind the bursts!
    for (let i = smokes.length - 1; i >= 0; i--) {
      const sm = smokes[i];
      sm.life -= dt * 0.22;
      if (sm.life <= 0) { smokes.splice(i, 1); continue; }
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.size += dt * 16;
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, sm.life * 0.95));
      c.translate(sm.x, sm.y);
      c.rotate(sm.rot);
      c.drawImage(sm.sprite, -sm.size / 2, -sm.size / 2, sm.size, sm.size);
      c.restore();
    }

    // 3. Additive Photographic Firework Bursts (Razor-Thin Needles + Pearl Glitter!)
    c.save();
    c.globalCompositeOperation = 'lighter';
    const frameScale = dt * 60;

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.t += dt;
      const u = Math.min(1, rk.t / rk.dur);
      const ease = 1 - Math.pow(1 - u, 1.9);
      rk.x = rk.sx + (rk.tx - rk.sx) * u;
      rk.y = rk.sy + (rk.ty - rk.sy) * ease;
      rk.hist.push({ x: rk.x, y: rk.y });
      if (rk.hist.length > 14) rk.hist.shift();

      for (let j = 1; j < rk.hist.length; j++) {
        const a = j / rk.hist.length;
        c.strokeStyle = `rgba(255,222,162,${a * 0.9})`;
        c.lineWidth = a * 2.8;
        c.beginPath(); c.moveTo(rk.hist[j - 1].x, rk.hist[j - 1].y); c.lineTo(rk.hist[j].x, rk.hist[j].y); c.stroke();
      }
      c.fillStyle = '#fffdf7';
      c.beginPath(); c.arc(rk.x, rk.y, 2.8, 0, Math.PI * 2); c.fill();

      if (u >= 1) {
        rockets.splice(i, 1);
        if (rk.targetObj?.fanOnly) {
          detonate(rk.tx, rk.ty, rk.colorId, 0.72, '', true);
        } else if (rk.targetObj && !rk.targetObj.auto) {
          const ti = targets.indexOf(rk.targetObj);
          if (ti >= 0) targets.splice(ti, 1);
          combo++;
          charge = Math.min(4, charge + 1);
          maxCombo = Math.max(maxCombo, combo);
          const fever = combo >= 4;
          const sweet = !!rk.targetObj.isSweet;
          const isTwin = !!rk.targetObj.pairId;
          const pts = (120 + combo * 25 + (sweet ? 80 : 0) + (isTwin ? 60 : 0)) * (fever ? 2 : 1);
          score += pts;
          hits++;
          perfectSfx();
          const tag = fever ? `FEVER +${pts}!` : isTwin ? `SYNC +${pts}!` : sweet ? `PERFECT +${pts}!` : combo > 1 ? `×${combo}` : '';
          detonate(rk.tx, rk.ty, rk.colorId, fever || sweet ? 1.28 : 1.0, tag);
          if (combo > 0 && combo % 3 === 0) fireMortarFan(W * (0.28 + Math.random() * 0.44), (rk.colorId + 1) % 3);
          say(charge >= 4 ? 'SALVO READY! Press F! ✦' : fever ? 'UNREAL!! ✦' : sweet ? 'PERFECT BOOM!' : 'Nice shot!');
          renderHUD();
          if (hits >= GOAL && phase === 'playing') {
            phase = 'finale';
            finaleTimer = 0.22;
            shrineBell();
            say('GRAND FINALE!! ✦');
          }
        } else {
          detonate(rk.tx, rk.ty, rk.colorId, 1.08, '');
        }
      }
    }

    for (let bi = bursts.length - 1; bi >= 0; bi--) {
      const b = bursts[bi];
      if (b.coreLife > 0) {
        b.coreLife -= dt * 2.4;
        if (b.glow && b.coreLife > 0) {
          c.globalAlpha = Math.max(0, b.coreLife * 0.88);
          const sz = (230 + (1 - b.coreLife) * 100) * b.scale;
          c.drawImage(b.glow, b.x - sz / 2, b.y - sz / 2, sz, sz);
        }
      }

      let aliveCount = 0;

      // Long-exposure razor-thin golden chrysanthemum needle filaments!
      for (const n of b.needles) {
        n.life -= dt * 0.92;
        if (n.life <= 0) continue;
        aliveCount++;
        const dp = Math.pow(n.drag, frameScale);
        n.vx *= dp;
        n.vy = n.vy * dp + n.grav * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.hist.push({ x: n.x, y: n.y });
        if (n.hist.length > 14) n.hist.shift();

        const a = Math.max(0, Math.min(1, n.life / n.maxLife));
        if (n.hist.length > 1) {
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(n.hist[0].x, n.hist[0].y);
          for (let j = 1; j < n.hist.length; j++) c.lineTo(n.hist[j].x, n.hist[j].y);
          c.strokeStyle = n.tailCol;
          c.globalAlpha = a * 0.72;
          c.lineWidth = n.w;
          c.stroke();

          // White-hot leading filament tip
          const prev = n.hist[n.hist.length - 2];
          c.beginPath();
          c.moveTo(prev.x, prev.y);
          c.lineTo(n.x, n.y);
          c.strokeStyle = n.col;
          c.globalAlpha = a;
          c.lineWidth = n.w * 1.15;
          c.stroke();
        }
      }

      // Dense twinkling pearl-glitter brocade cloud!
      for (const p of b.pearls) {
        p.life -= dt * 0.65;
        if (p.life <= 0) continue;
        aliveCount++;
        const dp = Math.pow(p.drag, frameScale);
        p.vx *= dp;
        p.vy = p.vy * dp + p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(now * 0.022 + p.ph));
        c.globalAlpha = Math.max(0, Math.min(1, p.life)) * tw;
        c.fillStyle = p.col;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
      }

      if (b.labelLife > 0) {
        aliveCount++;
        b.labelLife -= dt * 0.95;
      }

      if (!aliveCount && b.coreLife <= 0) bursts.splice(bi, 1);
    }
    c.restore();

    // 4. Waiting Colored Target Rings + Twin Connectors + Drifting Bonus Lanterns!
    const pairMap = new Map();
    targets.forEach(tg => { if (tg.pairId && !tg.matched) (pairMap.get(tg.pairId) || pairMap.set(tg.pairId, []).get(tg.pairId)).push(tg); });
    pairMap.forEach(list => {
      if (list.length === 2) {
        c.save();
        c.strokeStyle = 'rgba(243, 203, 110, 0.55)';
        c.setLineDash([6, 6]);
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(list[0].x, list[0].y); c.lineTo(list[1].x, list[1].y); c.stroke();
        c.restore();
      }
    });

    for (let i = bonusLanterns.length - 1; i >= 0; i--) {
      const bl = bonusLanterns[i];
      bl.x += bl.vx * dt;
      const by = bl.y + Math.sin(now * 0.003 + bl.ph) * 14;
      bl.curY = by;
      if (bl.x > W + 40) { bonusLanterns.splice(i, 1); continue; }
      c.save();
      c.translate(bl.x, by);
      const lg = c.createRadialGradient(0, 0, 4, 0, 0, 34);
      lg.addColorStop(0, 'rgba(243,203,110,0.85)');
      lg.addColorStop(1, 'rgba(243,203,110,0)');
      c.fillStyle = lg; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f3cb6e'; c.strokeStyle = '#faf0df'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 0, 14, 18, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#2a1f1b'; c.font = '800 13px "Plus Jakarta Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('+✦', 0, 1);
      c.restore();
    }

    for (let i = targets.length - 1; i >= 0; i--) {
      const tg = targets[i];
      if (tg.matched) continue;
      tg.t += dt;
      const prog = tg.t / tg.dur;
      const ratio = Math.max(0, 1 - prog);
      const sweetNow = prog > 0.38 && prog < 0.80;
      const col = SHELL_COLORS[tg.colorId];
      const pulse = 1 + Math.sin(now * 0.007 + i) * 0.07;

      c.save();
      c.translate(tg.x, tg.y);
      c.scale(pulse, pulse);
      // Outer shrinking apex timing ring (turns bright gold in sweet spot!)
      c.strokeStyle = sweetNow ? '#f3cb6e' : 'rgba(255,253,247,0.52)';
      c.lineWidth = sweetNow ? 3.4 : 1.8;
      c.beginPath(); c.arc(0, 0, tg.r + ratio * 22, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = col.hex;
      c.lineWidth = 3.2;
      c.setLineDash([7, 5]);
      c.beginPath(); c.arc(0, 0, tg.r, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.strokeStyle = '#fffdf7';
      c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, tg.r - 8, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2); c.stroke();
      c.fillStyle = col.hex;
      c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b0f0d';
      c.font = '800 12.5px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(col.key, 0, 1);
      c.restore();

      if (tg.t >= tg.dur) {
        targets.splice(i, 1);
        loseLife(`Missed ${col.name}!`, tg.x, tg.y);
      }
    }

    // 5. Backlit Festival Viewing Crowd & Riverbank Railing Silhouette (authentic Hanabi photo framing!)
    c.fillStyle = '#080506';
    c.fillRect(0, horizonY + 12, W, H - horizonY);
    c.strokeStyle = 'rgba(246, 210, 148, 0.25)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, horizonY + 14); c.lineTo(W, horizonY + 14); c.stroke();

    for (const p of crowd) {
      const px = p.x * W;
      const py = H - p.h + 12;
      c.fillStyle = '#0a0708';
      c.beginPath(); c.arc(px, py - 12, p.w * 0.34, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(px, py + 18, p.w * 0.62, p.h * 0.68, 0, 0, Math.PI * 2); c.fill();
      if (p.cam) {
        // Tiny silhouette of a festival viewer raising a camera to capture the fireworks!
        c.fillStyle = '#0c090a';
        c.fillRect(px - 10, py - 34, 20, 13);
        c.fillStyle = 'rgba(248, 224, 178, 0.65)';
        c.fillRect(px - 7, py - 31, 14, 7);
      }
    }

    // Crisp floating rating labels
    for (const b of bursts) {
      if (b.labelLife > 0 && b.label) {
        c.save();
        c.globalAlpha = Math.max(0, b.labelLife);
        c.font = '800 20px "Cinzel", serif';
        c.textAlign = 'center';
        c.strokeStyle = '#090506';
        c.lineWidth = 5;
        c.strokeText(b.label, b.x, b.y - (1 - b.labelLife) * 34);
        c.fillStyle = b.bad ? '#ff8f92' : '#f3cb6e';
        c.fillText(b.label, b.x, b.y - (1 - b.labelLife) * 34);
        c.restore();
      }
    }

    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return () => {
    alive = false;
    cancelAnimationFrame(rafId);
    cv.removeEventListener('click', onCanvasClick);
    removeEventListener('keydown', onKey);
  };
}
