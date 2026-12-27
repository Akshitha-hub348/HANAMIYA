import { state } from './state.js';

const rnd = (a, b) => a + Math.random() * (b - a);

// Shared live cursor breeze tracker (makes leaves, tree branches & petals genuinely react to mouse!)
export const breeze = { x: -999, y: -999, vx: 0, vy: 0, speed: 0 };
let lastPtr = { x: 0, y: 0, t: 0, init: false };

function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth 3D-like multi-plane parallax camera controlled by mouse + village walking
const cam = { x: 0, y: 0, tx: 0, ty: 0 };
export function setWorldCamera(nx = 0.5) {
  cam.tx = (0.5 - nx) * 2.2; // ranges roughly -1.1 .. 1.1
}

export const petals = { on: true };
const sparks = [];

export function burstConfetti(x, y, count = 28) {
  const palette = ['#faf0df', '#f3cb6e', '#ffcbd6', '#cf2d2a', '#89a870'];
  for (let i = 0; i < count; i++) {
    const a = rnd(0, Math.PI * 2);
    const sp = rnd(70, 290);
    sparks.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 90,
      life: 1,
      r: rnd(4, 9),
      rot: rnd(0, 6.28),
      vr: rnd(-6, 6),
      col: palette[i % palette.length],
      kind: i % 2 ? 'petal' : 'diamond',
      grav: 260,
    });
  }
}

// Draw a slender, authentic single Japanese sakura petal (NOT a heart!)
function drawSakuraPetalShape(c, len, col, ink = true) {
  const w = len * 0.42;
  c.beginPath();
  c.moveTo(0, len * 0.58); // narrow tapered base
  c.bezierCurveTo(-w * 0.9, len * 0.25, -w * 1.1, -len * 0.25, -w * 0.32, -len * 0.54);
  c.lineTo(0, -len * 0.41); // crisp tiny sakura tip notch
  c.lineTo(w * 0.32, -len * 0.54);
  c.bezierCurveTo(w * 1.1, -len * 0.25, w * 0.9, len * 0.25, 0, len * 0.58);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  if (ink) {
    c.strokeStyle = 'rgba(42, 31, 27, 0.55)';
    c.lineWidth = 0.85;
    c.stroke();
    // Delicate center vein line
    c.beginPath();
    c.moveTo(0, len * 0.42);
    c.lineTo(0, -len * 0.14);
    c.strokeStyle = 'rgba(142, 31, 35, 0.28)';
    c.lineWidth = 0.7;
    c.stroke();
  }
}

// Pre-render crisp woodblock 5-petal cream blossoms (3 tones for 3D volumetric canopy shading!)
function buildBloomSprites() {
  const tones = [
    { petal: '#ebd1bc', edge: '#33241f', center: '#8e1f23' }, // shaded lower blossom
    { petal: '#f7e9d6', edge: '#2a1f1b', center: '#9b2226' }, // warm mid blossom
    { petal: '#fffaf1', edge: '#2a1f1b', center: '#cf2d2a' }, // bright sunlit top blossom
    { petal: '#f8d2da', edge: '#33241f', center: '#9b2226' }, // soft blush accent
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
    // Fine crimson woodblock stamens
    x.strokeStyle = t.center;
    x.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5);
      x.stroke();
      x.fillStyle = t.center;
      x.beginPath();
      x.arc(Math.cos(a) * 9, Math.sin(a) * 9, 1.35, 0, Math.PI * 2);
      x.fill();
    }
    return o;
  });
}

// Build a deterministic 3D-layered procedural Sakura tree skeleton once per resize
function buildTree(x, y, s, tilt, depth, trunkLen, seed) {
  const rand = mulberry32(seed);
  const rr = (a, b) => a + rand() * (b - a);
  const segments = [];
  const clusters = [];

  const branch = (x1, y1, ang, len, lw, d) => {
    const bend = rr(-24, 24) * s;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;
    const cx = (x1 + x2) / 2 + bend;
    const cy = (y1 + y2) / 2 + rr(-8, 8) * s;
    segments.push({ x1, y1, cx, cy, x2, y2, lw, d });

    if (d <= 2) {
      const r = rr(d === 0 ? 44 : 32, d === 0 ? 68 : 50) * s;
      const items = [];
      const count = d === 0 ? 28 : 16;
      for (let i = 0; i < count; i++) {
        const a = rr(0, Math.PI * 2);
        const dist = Math.sqrt(rand()) * r;
        const ox = Math.cos(a) * dist;
        const oy = Math.sin(a) * dist * 0.72;
        const sz = rr(18, 36) * s * (d === 0 ? 1.04 : 0.88);
        const tone = oy > r * 0.16 ? 0 : oy < -r * 0.24 ? 2 : (i % 4 === 0 ? 3 : 1);
        items.push({ ox, oy, sz, tone, rot: rr(0, 6.28), phase: rr(0, 6.28) });
      }
      clusters.push({ x: x2, y: y2, r, items, d });
    }

    if (d > 0) {
      const spreads = d === depth ? [-0.52, 0.04, 0.56] : [-0.62, 0.56];
      for (const sp of spreads) {
        branch(x2, y2, ang + sp + rr(-0.16, 0.16), len * rr(0.70, 0.80), lw * 0.60, d - 1);
      }
    }
  };

  branch(x, y, tilt, trunkLen * s, 38 * s, depth);
  clusters.sort((a, b) => b.d - a.d);

  // Two-layer pre-bake for ultra-smooth 60/120fps + REAL individual leaf cluster breeze waves!
  // 1) Solid grounded trunk + branches sprite (stays firmly rooted to the earth)
  let minX = x - 160 * s, maxX = x + 160 * s;
  let minY = y - 240 * s, maxY = y + 36 * s;
  for (const seg of segments) {
    minX = Math.min(minX, seg.x1 - 40, seg.x2 - 40, seg.cx - 40);
    maxX = Math.max(maxX, seg.x1 + 40, seg.x2 + 40, seg.cx + 40);
    minY = Math.min(minY, seg.y1 - 40, seg.y2 - 40, seg.cy - 40);
    maxY = Math.max(maxY, seg.y1 + 24, seg.y2 + 24);
  }
  const trunkSprite = document.createElement('canvas');
  trunkSprite.width = Math.ceil(maxX - minX);
  trunkSprite.height = Math.ceil(maxY - minY);
  const tc = trunkSprite.getContext('2d');
  tc.translate(-minX, -minY);
  tc.lineCap = 'round';
  for (const seg of segments) {
    tc.strokeStyle = '#261b17';
    tc.lineWidth = seg.lw + 4;
    tc.beginPath(); tc.moveTo(seg.x1, seg.y1); tc.quadraticCurveTo(seg.cx, seg.cy, seg.x2, seg.y2); tc.stroke();
    tc.strokeStyle = seg.d > 2 ? '#504538' : '#6c6050';
    tc.lineWidth = seg.lw;
    tc.beginPath(); tc.moveTo(seg.x1, seg.y1); tc.quadraticCurveTo(seg.cx, seg.cy, seg.x2, seg.y2); tc.stroke();
    tc.strokeStyle = 'rgba(250, 240, 223, 0.24)';
    tc.lineWidth = Math.max(1.2, seg.lw * 0.16);
    tc.beginPath(); tc.moveTo(seg.x1, seg.y1 - seg.lw * 0.2); tc.quadraticCurveTo(seg.cx, seg.cy - seg.lw * 0.18, seg.x2, seg.y2 - seg.lw * 0.12); tc.stroke();
  }

  // 2) Pre-bake EACH blossom canopy cluster as its own lightweight sprite with spring state!
  const leaves = clusters.map((cl, idx) => {
    const pad = Math.ceil(cl.r * 1.25 + 32);
    const size = pad * 2;
    const lc = document.createElement('canvas');
    lc.width = lc.height = size;
    const oc = lc.getContext('2d');
    oc.translate(pad, pad);

    const sr = cl.r * 1.1;
    const sg = oc.createRadialGradient(3 * s, 8 * s, cl.r * 0.12, 3 * s, 8 * s, sr);
    sg.addColorStop(0, 'rgba(42, 20, 18, 0.18)');
    sg.addColorStop(0.55, 'rgba(42, 20, 18, 0.06)');
    sg.addColorStop(1, 'rgba(42, 20, 18, 0)');
    oc.fillStyle = sg;
    oc.beginPath(); oc.arc(3 * s, 8 * s, sr, 0, Math.PI * 2); oc.fill();

    for (const b of cl.items) {
      const spr = bloomSprites[b.tone];
      oc.save();
      oc.translate(b.ox, b.oy);
      oc.rotate(b.rot);
      oc.drawImage(spr, -b.sz / 2, -b.sz / 2, b.sz, b.sz);
      oc.restore();
    }

    return {
      sprite: lc,
      half: pad,
      lx: cl.x - x,
      ly: cl.y - y,
      r: cl.r,
      ox: 0, oy: 0, rot: 0,
      vx: 0, vy: 0, vr: 0,
      ph: idx * 0.9 + x * 0.01,
    };
  });

  return {
    x, y, s,
    trunkSprite,
    trunkOffX: minX - x,
    trunkOffY: minY - y,
    leaves,
  };
}

let sceneCache = null;
const bloomSprites = buildBloomSprites();

function rebuildScene(W, H) {
  const hz = H * 0.74;
  const k = Math.max(0.55, Math.min(1.18, W / 1080)) * Math.max(0.72, H / 820);
  sceneCache = {
    W, H, hz, k,
    // Handcrafted midground trees framing the bridge shoreline
    midTrees: [
      buildTree(W * 0.17, hz + 10 * k, k * 0.64, -1.48, 3, 108, 101),
      buildTree(W * 0.83, hz + 10 * k, k * 0.60, -1.66, 3, 102, 202),
    ],
    // Grand foreground hero Sakura trees arching across left & right borders
    heroTrees: [
      buildTree(W * -0.01, H * 1.01, k * 1.44, -1.18, 4, 154, 303),
      buildTree(W * 1.01, H * 1.02, k * 1.36, -1.96, 4, 146, 404),
    ],
    clouds: Array.from({ length: 6 }, (_, i) => ({
      x: i * (W / 5) - 60,
      y: H * (0.14 + (i % 3) * 0.11),
      w: (130 + (i % 3) * 45) * k,
      sp: 8 + (i % 3) * 4,
    })),
    lanterns: Array.from({ length: 9 }, (_, i) => ({
      t: i / 8,
      depth: 0.4 + (i % 3) * 0.3,
      phase: i * 0.9,
    })),
  };
}

// Rooted trunk + silky individual canopy leaf-cluster springs responding to your moving arrow!
function drawTree(c, tree, offX, offY, t, alpha = 1, dt = 0.016) {
  const tx = tree.x + offX;
  const ty = tree.y + offY;
  c.save();
  c.globalAlpha = alpha;
  c.drawImage(tree.trunkSprite, tx + tree.trunkOffX, ty + tree.trunkOffY);

  const springK = 22;
  const damp = 5.4;
  for (const lf of tree.leaves) {
    const cx = tx + lf.lx;
    const cy = ty + lf.ly;

    // Local cursor breeze wave affects ONLY the clusters near the arrow!
    const dx = cx - breeze.x;
    const dy = cy - breeze.y;
    const rad = Math.max(210, lf.r * 3.1);
    const dist = Math.hypot(dx, dy);
    let targetX = Math.sin(t * 0.0014 + lf.ph) * 6.5 * tree.s;
    let targetY = Math.cos(t * 0.0011 + lf.ph * 1.2) * 3.2 * tree.s;
    let targetRot = Math.sin(t * 0.0013 + lf.ph) * 0.045;

    if (dist < rad) {
      const w = (1 - dist / rad);
      const w2 = w * w;
      const pushX = Math.max(-28, Math.min(28, breeze.vx * 0.075));
      const pushY = Math.max(-18, Math.min(18, breeze.vy * 0.055));
      targetX += pushX * w2 + (dx / (dist + 1)) * 10 * w;
      targetY += pushY * w2 + (dy / (dist + 1)) * 7 * w;
      targetRot += Math.max(-0.14, Math.min(0.14, breeze.vx * 0.00028 * w2));
    }

    lf.vx += ((targetX - lf.ox) * springK - lf.vx * damp) * dt;
    lf.vy += ((targetY - lf.oy) * springK - lf.vy * damp) * dt;
    lf.vr += ((targetRot - lf.rot) * springK - lf.vr * damp) * dt;
    lf.ox += lf.vx * dt;
    lf.oy += lf.vy * dt;
    lf.rot += lf.vr * dt;

    c.save();
    c.translate(cx + lf.ox, cy + lf.oy);
    c.rotate(lf.rot);
    c.drawImage(lf.sprite, -lf.half, -lf.half);
    c.restore();
  }
  c.restore();
}

function drawPagoda3D(c, x, baseY, k) {
  c.save();
  for (let i = 0; i < 5; i++) {
    const y = baseY - i * 44 * k;
    const w = (98 - i * 12) * k;
    const wallH = 32 * k;
    // Left lit face & right shaded face for real 3D form
    c.fillStyle = '#faf0df';
    c.strokeStyle = '#2a1f1b';
    c.lineWidth = 2 * k;
    c.fillRect(x - w * 0.44, y - wallH, w * 0.56, wallH);
    c.strokeRect(x - w * 0.44, y - wallH, w * 0.56, wallH);
    c.fillStyle = '#e4cfb0';
    c.fillRect(x + w * 0.12, y - wallH, w * 0.32, wallH);
    c.strokeRect(x + w * 0.12, y - wallH, w * 0.32, wallH);

    // Warm lit shoji window accents
    c.fillStyle = '#cf2d2a';
    c.fillRect(x - w * 0.24, y - wallH * 0.72, w * 0.20, wallH * 0.48);

    // Sweeping dark sumi-tiled eaves
    const eaveY = y - wallH + 3 * k;
    const eaveW = w * 1.02;
    const ridgeY = eaveY - 22 * k;
    c.fillStyle = '#2e2420';
    c.strokeStyle = '#1b1412';
    c.lineWidth = 2 * k;
    c.beginPath();
    c.moveTo(x - eaveW, eaveY);
    c.quadraticCurveTo(x - eaveW * 0.52, eaveY - 6 * k, x - eaveW * 0.32, ridgeY);
    c.lineTo(x + eaveW * 0.32, ridgeY);
    c.quadraticCurveTo(x + eaveW * 0.52, eaveY - 6 * k, x + eaveW, eaveY);
    c.quadraticCurveTo(x, eaveY + 6 * k, x - eaveW, eaveY);
    c.closePath();
    c.fill();
    c.stroke();

    // Gold ridge highlight
    c.strokeStyle = '#f3cb6e';
    c.lineWidth = 2 * k;
    c.beginPath();
    c.moveTo(x - eaveW * 0.32, ridgeY);
    c.lineTo(x + eaveW * 0.32, ridgeY);
    c.stroke();
  }
  // Golden spire
  const spireY = baseY - 5 * 44 * k - 14 * k;
  c.strokeStyle = '#f3cb6e';
  c.lineWidth = 3 * k;
  c.beginPath();
  c.moveTo(x, spireY);
  c.lineTo(x, spireY - 40 * k);
  c.stroke();
  c.restore();
}

function drawBridge3D(c, W, hz, k, px, t) {
  const bL = W * 0.10 + px * 26;
  const bR = W * 0.90 + px * 26;
  const bSpan = bR - bL;
  const bBaseY = hz + 44 * k;
  const bLift = Math.min(108 * k, hz * 0.24);
  const bx = u => bL + bSpan * u;
  const by = u => bBaseY - 4 * bLift * u * (1 - u);

  // Rippling inverted bridge reflection in water
  c.save();
  c.globalAlpha = 0.28;
  c.strokeStyle = '#8e1f23';
  c.lineWidth = 14 * k;
  c.beginPath();
  for (let i = 0; i <= 32; i++) {
    const u = i / 32;
    const rx = bx(u) + Math.sin(t * 0.002 + i * 0.9) * 3;
    const ry = bBaseY + 12 * k + 4 * bLift * 0.45 * u * (1 - u);
    if (i === 0) c.moveTo(rx, ry);
    else c.lineTo(rx, ry);
  }
  c.stroke();
  c.restore();

  // Dimensional stone masonry piers dropping into pond water
  for (const pu of [0.22, 0.78]) {
    const x = bx(pu), y = by(pu) + 12 * k;
    c.fillStyle = '#4a3f37';
    c.strokeStyle = '#2a1f1b';
    c.lineWidth = 2.2 * k;
    c.fillRect(x - 10 * k, y, 20 * k, bBaseY - y + 36 * k);
    c.strokeRect(x - 10 * k, y, 20 * k, bBaseY - y + 36 * k);
    // Lit stone side highlight
    c.fillStyle = '#736557';
    c.fillRect(x - 8 * k, y, 7 * k, bBaseY - y + 34 * k);
  }

  // Deep 3D bridge underside thickness (gives real volume!)
  c.fillStyle = '#5c1416';
  c.strokeStyle = '#2a1f1b';
  c.lineWidth = 2.4 * k;
  c.beginPath();
  c.moveTo(bx(0), by(0) + 18 * k);
  for (let i = 1; i <= 40; i++) c.lineTo(bx(i / 40), by(i / 40) + 20 * k);
  for (let i = 40; i >= 0; i--) c.lineTo(bx(i / 40), by(i / 40) - 8 * k);
  c.closePath();
  c.fill();
  c.stroke();

  // Vermilion front arch fascia
  const deckGrad = c.createLinearGradient(0, by(0.5) - 10 * k, 0, bBaseY + 12 * k);
  deckGrad.addColorStop(0, '#e03c36');
  deckGrad.addColorStop(1, '#a61f1e');
  c.fillStyle = deckGrad;
  c.beginPath();
  c.moveTo(bx(0), by(0) + 10 * k);
  for (let i = 1; i <= 40; i++) c.lineTo(bx(i / 40), by(i / 40) + 10 * k);
  for (let i = 40; i >= 0; i--) c.lineTo(bx(i / 40), by(i / 40) - 9 * k);
  c.closePath();
  c.fill();
  c.stroke();

  // Plank slat marks & gold rivets
  for (let i = 1; i < 28; i++) {
    const u = i / 28;
    const x = bx(u), y = by(u);
    c.strokeStyle = 'rgba(42, 31, 27, 0.35)';
    c.lineWidth = 1.4 * k;
    c.beginPath(); c.moveTo(x, y - 8 * k); c.lineTo(x, y + 9 * k); c.stroke();
    if (i % 3 === 0) {
      c.fillStyle = '#f3cb6e';
      c.beginPath(); c.arc(x, y + 1 * k, 1.8 * k, 0, Math.PI * 2); c.fill();
    }
  }

  // Cream top deck rim
  c.strokeStyle = '#faf0df';
  c.lineWidth = 3 * k;
  c.beginPath();
  c.moveTo(bx(0), by(0) - 8 * k);
  for (let i = 1; i <= 40; i++) c.lineTo(bx(i / 40), by(i / 40) - 8 * k);
  c.stroke();

  // Posts + Gold Giboshi finials + double sweeping curved rails
  const railH1 = 16 * k;
  const railH2 = 34 * k;
  c.strokeStyle = '#2a1f1b';
  c.lineWidth = 4.5 * k;
  c.beginPath();
  c.moveTo(bx(0), by(0) - 8 * k - railH1);
  for (let i = 1; i <= 36; i++) c.lineTo(bx(i / 36), by(i / 36) - 8 * k - railH1);
  c.stroke();

  const posts = 14;
  for (let i = 0; i <= posts; i++) {
    const u = i / posts;
    const x = bx(u), y = by(u) - 8 * k;
    const major = i === 0 || i === posts || i % 2 === 0;
    const pw = major ? 7.5 * k : 4.5 * k;
    const ph = major ? railH2 + 10 * k : railH2;
    c.fillStyle = major ? '#a61f1e' : '#c82b29';
    c.strokeStyle = '#2a1f1b';
    c.lineWidth = 2 * k;
    c.fillRect(x - pw / 2, y - ph, pw, ph);
    c.strokeRect(x - pw / 2, y - ph, pw, ph);
    if (major) {
      c.fillStyle = '#f3cb6e';
      c.beginPath();
      c.arc(x, y - ph - 3.5 * k, 4.8 * k, 0, Math.PI * 2);
      c.fill(); c.stroke();
    }
  }

  // Sweeping handrail
  c.strokeStyle = '#2a1f1b';
  c.lineWidth = 8.5 * k;
  c.beginPath();
  c.moveTo(bx(0) - 8 * k, by(0) - 8 * k - railH2);
  for (let i = 1; i <= 40; i++) c.lineTo(bx(i / 40), by(i / 40) - 8 * k - railH2);
  c.lineTo(bx(1) + 8 * k, by(1) - 8 * k - railH2);
  c.stroke();
  c.strokeStyle = '#faf0df';
  c.lineWidth = 3.6 * k;
  c.beginPath();
  c.moveTo(bx(0) - 8 * k, by(0) - 8 * k - railH2);
  for (let i = 1; i <= 40; i++) c.lineTo(bx(i / 40), by(i / 40) - 8 * k - railH2);
  c.lineTo(bx(1) + 8 * k, by(1) - 8 * k - railH2);
  c.stroke();

  // Warm swaying lanterns on entrance posts
  for (const lx of [bx(0.02), bx(0.98)]) {
    const ly = bBaseY - 62 * k;
    const sway = Math.sin(t * 0.002 + lx) * 0.1;
    c.save();
    c.translate(lx, ly - 10 * k);
    c.rotate(sway);
    const glow = c.createRadialGradient(0, 14 * k, 2, 0, 14 * k, 32 * k);
    glow.addColorStop(0, 'rgba(243, 203, 110, 0.55)');
    glow.addColorStop(1, 'rgba(243, 203, 110, 0)');
    c.fillStyle = glow;
    c.beginPath(); c.arc(0, 14 * k, 32 * k, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#faf0df';
    c.strokeStyle = '#2a1f1b';
    c.lineWidth = 2 * k;
    c.beginPath(); c.ellipse(0, 14 * k, 9 * k, 12 * k, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#2a1f1b';
    c.fillRect(-5 * k, 1 * k, 10 * k, 3 * k);
    c.fillRect(-5 * k, 25 * k, 10 * k, 3 * k);
    c.restore();
  }
}

let bgLoopStarted = false;
let bgCanvas = null;

export function paintWorld(cv) {
  bgCanvas = cv;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = innerWidth, H = innerHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  rebuildScene(W, H);

  if (bgLoopStarted) return;
  bgLoopStarted = true;

  let lastBg = 0;
  const renderFrame = t => {
    const dt = Math.min(0.05, Math.max(0.004, (t - lastBg) / 1000));
    lastBg = t;
    if (!bgCanvas || !sceneCache) return requestAnimationFrame(renderFrame);
    // Pause background canvas work when full-screen Festival Street covers it
    if (document.getElementById('ui')?.classList.contains('street-mode')) {
      return requestAnimationFrame(renderFrame);
    }
    const { W, H, hz, k, midTrees, heroTrees, clouds } = sceneCache;
    const c = bgCanvas.getContext('2d');
    const curDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    c.setTransform(curDpr, 0, 0, curDpr, 0, 0);

    // Frame-rate-independent smooth camera easing
    const camLerp = 1 - Math.exp(-5.5 * dt);
    cam.x += (cam.tx - cam.x) * camLerp;
    cam.y += (cam.ty - cam.y) * camLerp;

    // 0. Rich Vermilion Sky Gradient (automatically deepens in Dark/Night theme!)
    const isDark = !!state.darkMode;
    const sky = c.createLinearGradient(0, 0, 0, hz);
    if (isDark) {
      sky.addColorStop(0, '#17070c');
      sky.addColorStop(0.55, '#3b121b');
      sky.addColorStop(1, '#7a2524');
    } else {
      sky.addColorStop(0, '#c12423');
      sky.addColorStop(0.55, '#d6332d');
      sky.addColorStop(1, '#e86f4c');
    }
    c.fillStyle = sky;
    c.fillRect(0, 0, W, hz + 4);

    if (isDark) {
      for (let i = 0; i < 64; i++) {
        const sx0 = ((i * 197) % 1000) / 1000 * W;
        const sy0 = ((i * 89) % 580) / 1000 * hz;
        const tw = 0.35 + 0.65 * Math.sin(t * 0.002 + i);
        c.fillStyle = `rgba(250,240,223,${tw * 0.8})`;
        c.beginPath(); c.arc(sx0, sy0, 1 + (i % 3) * 0.5, 0, Math.PI * 2); c.fill();
      }
    }

    // Subtle Rotating Geometric Poster Sun (Far plane parallax)
    const sx = W * 0.5 + cam.x * 8, sy = H * 0.35 + cam.y * 5;
    const sr = Math.min(W, H) * 0.25;
    c.save();
    c.fillStyle = '#faf0df';
    c.globalAlpha = 0.90;
    c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.35;
    c.strokeStyle = '#faf0df';
    c.lineWidth = 2;
    c.beginPath(); c.arc(sx, sy, sr + 14, 0, Math.PI * 2); c.stroke();
    c.translate(sx, sy);
    c.rotate(t * 0.00008);
    c.strokeStyle = '#f3cb6e';
    c.setLineDash([8, 12]);
    c.beginPath(); c.arc(0, 0, sr + 28, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();

    // Stylized drifting Japanese clouds
    for (const cl of clouds) {
      const cx = ((cl.x + t * 0.001 * cl.sp) % (W + cl.w * 2)) - cl.w + cam.x * 14;
      const cy = cl.y + cam.y * 6;
      c.fillStyle = 'rgba(250, 240, 223, 0.24)';
      c.beginPath();
      c.roundRect(cx, cy, cl.w, 16 * k, 8 * k);
      c.roundRect(cx + cl.w * 0.18, cy - 11 * k, cl.w * 0.58, 16 * k, 8 * k);
      c.fill();
    }

    // 1. Layered 3D-shaded Mountains (Far parallax plane)
    c.fillStyle = '#99201f';
    c.beginPath();
    c.moveTo(-40, hz + 2);
    c.quadraticCurveTo(W * 0.18 + cam.x * 16, hz - 125 * k, W * 0.42 + cam.x * 16, hz - 32 * k);
    c.quadraticCurveTo(W * 0.68 + cam.x * 16, hz - 140 * k, W + 40, hz - 16 * k);
    c.lineTo(W + 40, hz + 2);
    c.closePath();
    c.fill();

    // Hero mountain ridge with cream snow crest
    const fx = W * 0.5 + cam.x * 18, peakY = hz - 178 * k;
    c.fillStyle = '#73191a';
    c.beginPath();
    c.moveTo(fx - W * 0.36, hz + 2);
    c.quadraticCurveTo(fx - W * 0.11, hz - 80 * k, fx - 24 * k, peakY);
    c.lineTo(fx + 24 * k, peakY);
    c.quadraticCurveTo(fx + W * 0.11, hz - 80 * k, fx + W * 0.36, hz + 2);
    c.closePath();
    c.fill();
    // Lit cream snow peak
    c.fillStyle = '#faf0df';
    c.beginPath();
    c.moveTo(fx - 24 * k, peakY);
    c.lineTo(fx + 24 * k, peakY);
    c.lineTo(fx + 62 * k, peakY + 56 * k);
    c.lineTo(fx + 24 * k, peakY + 38 * k);
    c.lineTo(fx, peakY + 56 * k);
    c.lineTo(fx - 26 * k, peakY + 38 * k);
    c.lineTo(fx - 60 * k, peakY + 54 * k);
    c.closePath();
    c.fill();

    // Distant Pagoda on right cliff (mid-far plane)
    drawPagoda3D(c, W * 0.80 + cam.x * 22, hz + 6 * k, k * 0.92);

    // 2. Midground Handcrafted Sakura Grove
    for (const tr of midTrees) {
      drawTree(c, tr, cam.x * 28, cam.y * 8, t, 0.94, dt);
    }

    // 3. Dimensional Washi-Cream River (deepens warmly in Dark/Night theme!)
    const waterGrad = c.createLinearGradient(0, hz, 0, H);
    if (isDark) {
      waterGrad.addColorStop(0, '#3a161e');
      waterGrad.addColorStop(0.5, '#200b11');
      waterGrad.addColorStop(1, '#12060a');
    } else {
      waterGrad.addColorStop(0, '#f8ecda');
      waterGrad.addColorStop(0.5, '#edd9bc');
      waterGrad.addColorStop(1, '#dfc49f');
    }
    c.fillStyle = waterGrad;
    c.fillRect(0, hz, W, H - hz);
    c.strokeStyle = isDark ? 'rgba(243,203,110,0.45)' : '#2a1f1b';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, hz); c.lineTo(W, hz); c.stroke();

    // Animated seigaiha / sunlit water bands receding in 3D perspective
    c.strokeStyle = 'rgba(182, 58, 48, 0.22)';
    for (let i = 0; i < 8; i++) {
      const p = i / 8;
      const wy = hz + 14 + p * p * (H - hz - 10);
      const drift = Math.sin(t * 0.001 + i) * 18 + cam.x * (24 + p * 30);
      c.lineWidth = 1.2 + p * 1.4;
      c.beginPath();
      for (let rx = -60; rx < W + 80; rx += 92) {
        c.moveTo(rx + drift, wy);
        c.lineTo(rx + drift + 48 + p * 26, wy);
      }
      c.stroke();
    }

    // 3D Arched Taiko-bashi Bridge spanning river
    drawBridge3D(c, W, hz, k, cam.x, t);

    // 4. Foreground Hero Handcrafted Sakura Trees (strongest parallax!)
    for (const tr of heroTrees) {
      drawTree(c, tr, cam.x * 46, cam.y * 14, t, 1.0, dt);
    }

    // Crisp poster border framing viewport
    c.strokeStyle = 'rgba(250, 240, 223, 0.65)';
    c.lineWidth = 1.5;
    c.strokeRect(10, 10, W - 20, H - 20);

    requestAnimationFrame(renderFrame);
  };
  requestAnimationFrame(renderFrame);
}

export function petalRain(cv) {
  const c = cv.getContext('2d');
  // Normal, calm, gentle falling sakura petals (zero sideways chaos!)
  const p = Array.from({ length: 44 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    len: rnd(9, 16),
    vy: rnd(0.032, 0.082),
    sway: rnd(0, 6.28),
    rot: rnd(0, 6.28),
    spin: rnd(-1.1, 1.1),
    tint: Math.random(),
    idx: i,
  }));

  // Silky-smooth cursor breeze ribbon + evenly spaced floating arrow petals
  const trail = [];
  let spawnDist = 0;

  const spawnArrowPetal = (x, y, vx, vy) => {
    if (sparks.length > 72) sparks.shift();
    const ang = Math.atan2(vy, vx);
    sparks.push({
      x,
      y,
      vx: Math.cos(ang) * 28 + rnd(-16, 16),
      vy: Math.sin(ang) * 18 + rnd(6, 26),
      life: 1,
      r: rnd(4.5, 6.8),
      rot: ang + rnd(-0.6, 0.6),
      vr: rnd(-1.8, 1.8),
      col: Math.random() < 0.65 ? '#faf0df' : Math.random() < 0.5 ? '#fbd6dd' : '#f3cb6e',
      kind: 'petal',
      grav: 24,
      smooth: true,
    });
  };

  addEventListener('pointermove', e => {
    const now = performance.now();
    if (lastPtr.init) {
      const dt = Math.max(8, now - lastPtr.t) / 1000;
      const dx = e.clientX - lastPtr.x;
      const dy = e.clientY - lastPtr.y;
      const rvx = dx / dt;
      const rvy = dy / dt;
      breeze.vx = breeze.vx * 0.68 + Math.max(-520, Math.min(520, rvx)) * 0.32;
      breeze.vy = breeze.vy * 0.68 + Math.max(-420, Math.min(420, rvy)) * 0.32;

      // Distance-spaced petals feel buttery smooth instead of random jitter!
      spawnDist += Math.hypot(dx, dy);
      if (spawnDist >= 26) {
        spawnDist = 0;
        spawnArrowPetal(e.clientX, e.clientY, breeze.vx, breeze.vy);
      }
    }
    lastPtr = { x: e.clientX, y: e.clientY, t: now, init: true };
    breeze.x = e.clientX;
    breeze.y = e.clientY;
    breeze.speed = Math.hypot(breeze.vx, breeze.vy);

    trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trail.length > 18) trail.shift();

    cam.tx = (0.5 - e.clientX / innerWidth) * 1.4;
    cam.ty = (0.5 - e.clientY / innerHeight) * 0.8;
  }, true);

  addEventListener('pointerdown', e => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rnd(-0.2, 0.2);
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(a) * rnd(55, 115),
        vy: Math.sin(a) * rnd(45, 95) - 12,
        life: 1,
        r: rnd(4.2, 6.8),
        rot: a,
        vr: rnd(-2.4, 2.4),
        col: i % 3 === 0 ? '#f3cb6e' : i % 2 === 0 ? '#faf0df' : '#fbd6dd',
        kind: 'petal',
        grav: 36,
        smooth: true,
      });
    }
  }, true);

  let last = 0;
  requestAnimationFrame(function draw(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    c.clearRect(0, 0, cv.width, cv.height);

    // Gentle decay for tree breeze spring
    breeze.vx *= Math.pow(0.10, dt);
    breeze.vy *= Math.pow(0.10, dt);
    breeze.speed = Math.hypot(breeze.vx, breeze.vy);

    // 1. Peaceful, normal falling sakura petals
    if (petals.on) {
      for (const q of p) {
        q.y = (q.y + q.vy * dt) % 1;
        const px = (q.x + Math.sin(t / 1600 + q.idx) * 0.032) * cv.width;
        const py = q.y * cv.height;
        const col = q.tint < 0.60 ? '#faf0df' : q.tint < 0.88 ? '#fbd6dd' : '#f3cb6e';
        c.save();
        c.translate(px, py);
        c.rotate(t / 1050 + q.idx);
        c.scale(1, 0.36 + Math.abs(Math.sin(t / 680 + q.idx)) * 0.64);
        drawSakuraPetalShape(c, q.len, col, true);
        c.restore();
      }
    }

    // 2. Silky tapering breeze ribbon behind moving arrow
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt * 3.2;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    if (trail.length > 2) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const a = Math.max(0, curr.life);
        c.strokeStyle = `rgba(250, 240, 223, ${a * 0.38})`;
        c.lineWidth = a * 3.4;
        c.beginPath();
        c.moveTo(prev.x, prev.y);
        c.lineTo(curr.x, curr.y);
        c.stroke();
      }
      c.restore();
    }

    // 3. Smoothly gliding arrow petals & confetti bursts
    for (let i = sparks.length - 1; i >= 0; i--) {
      const k = sparks[i];
      k.life -= dt * (k.smooth ? 1.05 : (k.grav > 50 ? 0.92 : 1.9));
      if (k.life <= 0) { sparks.splice(i, 1); continue; }
      const drag = k.smooth ? Math.pow(0.45, dt) : 1;
      k.vx *= drag;
      k.vy = k.vy * drag + k.grav * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += k.vr * dt;
      const easeLife = k.smooth ? k.life * k.life : k.life;
      const r = k.r * (k.smooth ? (0.72 + 0.28 * k.life) : Math.min(1, k.life * 1.25));
      c.save();
      c.globalAlpha = Math.max(0, easeLife);
      c.translate(k.x, k.y);
      c.rotate(k.rot);
      if (k.kind === 'petal') {
        drawSakuraPetalShape(c, r * 2.1, k.col, true);
      } else {
        c.fillStyle = k.col;
        c.beginPath();
        c.moveTo(0, -r * 1.7);
        c.lineTo(r * 0.8, 0);
        c.lineTo(0, r * 1.7);
        c.lineTo(-r * 0.8, 0);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    requestAnimationFrame(draw);
  });
}
