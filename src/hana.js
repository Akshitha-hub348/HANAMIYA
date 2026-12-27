// Handcrafted original Hana the Fox character — SVG (DOM) + Canvas (Phaser)
// Exact palette matches our vermilion, washi cream, sumi ink & gold woodblock world.

const ACC_SVG = {
  ribbon: `
    <g class="acc acc-cap" transform="translate(0,-6)">
      <path d="M68 68 Q110 26 152 68 Z" fill="#faf0df" stroke="#2a1f1b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M60 70 Q110 56 160 70 Q156 81 110 77 Q64 81 60 70Z" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="110" cy="41" r="7.5" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="3.5"/>
      <path d="M104 68 L110 62 L116 68 L110 74Z" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="2.2"/>
    </g>`,
  mask: `
    <g class="acc acc-mask" transform="translate(132,38) rotate(22) scale(0.56)">
      <path d="M12 34 L24 6 L42 25 L54 25 L72 6 L84 34 Q86 68 48 80 Q10 68 12 34Z" fill="#faf0df" stroke="#2a1f1b" stroke-width="6" stroke-linejoin="round"/>
      <path d="M22 40 Q34 48 42 41 M54 41 Q62 48 74 40" fill="none" stroke="#cf2d2a" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M48 26 L53 36 L48 42 L43 36Z" fill="#cf2d2a"/>
      <circle cx="48" cy="59" r="5" fill="#2a1f1b"/>
    </g>`,
  lantern: `
    <g class="acc acc-lantern-wrap">
      <g class="acc acc-lantern" transform="translate(52,130)">
        <line x1="0" y1="-16" x2="0" y2="2" stroke="#2a1f1b" stroke-width="3"/>
        <rect x="-8" y="0" width="16" height="5" rx="2" fill="#2a1f1b"/>
        <ellipse cx="0" cy="18" rx="12" ry="15" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="3"/>
        <ellipse cx="-2" cy="16" rx="5" ry="11" fill="#faf0df" opacity="0.55"/>
        <path d="M-11 13 Q0 18 11 13 M-11 23 Q0 28 11 23" fill="none" stroke="#cf2d2a" stroke-width="2"/>
        <rect x="-7" y="31" width="14" height="5" rx="2" fill="#2a1f1b"/>
        <line x1="0" y1="36" x2="0" y2="46" stroke="#cf2d2a" stroke-width="3.5" stroke-linecap="round"/>
      </g>
    </g>`,
  chef: `
    <g class="acc acc-chef" transform="translate(128,46) rotate(12) scale(0.62)">
      <line x1="-10" y1="54" x2="54" y2="-10" stroke="#6b5134" stroke-width="6" stroke-linecap="round"/>
      <circle cx="42" cy="2" r="14" fill="#f7b2c4" stroke="#2a1f1b" stroke-width="4"/>
      <circle cx="25" cy="19" r="14" fill="#faf0df" stroke="#2a1f1b" stroke-width="4"/>
      <circle cx="8" cy="36" r="14" fill="#89a870" stroke="#2a1f1b" stroke-width="4"/>
    </g>`,
  crown: `
    <g class="acc acc-crown" transform="translate(76,18) scale(0.68)">
      <path d="M8 54 L16 14 L38 36 L50 4 L62 36 L84 14 L92 54 Z" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="5" stroke-linejoin="round"/>
      <rect x="8" y="48" width="84" height="12" rx="4" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="4.5"/>
      <circle cx="50" cy="34" r="6.5" fill="#faf0df" stroke="#2a1f1b" stroke-width="3"/>
      <circle cx="27" cy="44" r="4" fill="#faf0df"/>
      <circle cx="73" cy="44" r="4" fill="#faf0df"/>
    </g>`,
};

function eyesFor(pose) {
  if (pose === 'wink') {
    return `
      <g class="hana-eyes">
        <ellipse cx="91" cy="108" rx="9" ry="10.5" fill="#2a1f1b"/>
        <ellipse cx="91" cy="112" rx="5.5" ry="5" fill="#cf2d2a"/>
        <circle cx="88" cy="104" r="3.4" fill="#faf0df"/>
        <circle cx="95" cy="111" r="1.7" fill="#faf0df"/>
        <path d="M120 109 Q129 98 139 109" fill="none" stroke="#2a1f1b" stroke-width="4.5" stroke-linecap="round"/>
      </g>`;
  }
  if (pose === 'happy' || pose === 'excited') {
    return `
      <g class="hana-eyes">
        <path d="M81 109 Q91 96 101 109" fill="none" stroke="#2a1f1b" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M119 109 Q129 96 139 109" fill="none" stroke="#2a1f1b" stroke-width="4.6" stroke-linecap="round"/>
      </g>`;
  }
  if (pose === 'pout') {
    return `
      <g class="hana-eyes">
        <path d="M81 95 L98 90" stroke="#2a1f1b" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M139 95 L122 90" stroke="#2a1f1b" stroke-width="3.4" stroke-linecap="round"/>
        <ellipse cx="91" cy="109" rx="8.5" ry="9.5" fill="#2a1f1b"/>
        <ellipse cx="91" cy="113" rx="5" ry="4.5" fill="#a61f1e"/>
        <circle cx="88" cy="105" r="3" fill="#faf0df"/>
        <ellipse cx="129" cy="109" rx="8.5" ry="9.5" fill="#2a1f1b"/>
        <ellipse cx="129" cy="113" rx="5" ry="4.5" fill="#a61f1e"/>
        <circle cx="126" cy="105" r="3" fill="#faf0df"/>
      </g>`;
  }
  return `
    <g class="hana-eyes blink">
      <ellipse cx="91" cy="108" rx="9" ry="10.5" fill="#2a1f1b"/>
      <ellipse cx="91" cy="112" rx="5.5" ry="5" fill="#cf2d2a"/>
      <circle cx="88" cy="104" r="3.4" fill="#faf0df"/>
      <circle cx="95" cy="111" r="1.7" fill="#faf0df"/>
      <ellipse cx="129" cy="108" rx="9" ry="10.5" fill="#2a1f1b"/>
      <ellipse cx="129" cy="112" rx="5.5" ry="5" fill="#cf2d2a"/>
      <circle cx="126" cy="104" r="3.4" fill="#faf0df"/>
      <circle cx="133" cy="111" r="1.7" fill="#faf0df"/>
    </g>`;
}

function mouthFor(pose) {
  if (pose === 'pout') {
    return `<path d="M101 128 Q110 122 119 128" fill="none" stroke="#2a1f1b" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  if (pose === 'happy' || pose === 'excited' || pose === 'wink') {
    return `
      <path d="M100 122 Q110 137 120 122 Z" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M104 128 Q110 133 116 128" fill="#f7a8b0"/>`;
  }
  return `<path d="M101 123 Q106 128 110 123 Q114 128 119 123" fill="none" stroke="#2a1f1b" stroke-width="3" stroke-linecap="round"/>`;
}

export function renderHanaSVG(pose = 'idle', equipped = [], className = '') {
  const accs = equipped.filter(id => ACC_SVG[id]).map(id => ACC_SVG[id]).join('');
  const leftEarRot = pose === 'pout' ? -24 : -4;
  const rightEarRot = pose === 'pout' ? 24 : 4;

  return `
    <svg viewBox="0 0 220 220" class="hana-svg pose-${pose} ${className}" role="img" aria-label="Hana the festival fox">
      <defs>
        <radialGradient id="h-fur" cx="42%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#fffaf0"/>
          <stop offset="68%" stop-color="#f7ebd6"/>
          <stop offset="100%" stop-color="#e8d0b3"/>
        </radialGradient>
        <radialGradient id="h-tail" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#fff9ee"/>
          <stop offset="72%" stop-color="#f5e3c9"/>
          <stop offset="100%" stop-color="#e4c3a3"/>
        </radialGradient>
        <linearGradient id="h-scarf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e03a34"/>
          <stop offset="100%" stop-color="#a61f1e"/>
        </linearGradient>
      </defs>

      <!-- Fluffy Wagging Tail -->
      <g class="hana-tail" style="transform-origin:140px 168px">
        <path d="M134 166 C168 158 198 128 188 94 C180 76 156 80 144 98 C132 114 130 142 134 166Z"
              fill="url(#h-tail)" stroke="#2a1f1b" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Vermilion brush-dipped tail tip -->
        <path d="M170 86 C182 84 192 94 188 110 C180 100 172 106 164 114 C162 102 164 92 170 86Z"
              fill="#cf2d2a" stroke="#2a1f1b" stroke-width="3" stroke-linejoin="round"/>
        <!-- Subtle blossom crest on tail -->
        <g transform="translate(160,132) scale(0.75)" opacity="0.8">
          <circle cx="0" cy="-7" r="4.8" fill="#f3a8b8"/>
          <circle cx="6.5" cy="-2" r="4.8" fill="#f3a8b8"/>
          <circle cx="4" cy="5.5" r="4.8" fill="#f3a8b8"/>
          <circle cx="-4" cy="5.5" r="4.8" fill="#f3a8b8"/>
          <circle cx="-6.5" cy="-2" r="4.8" fill="#f3a8b8"/>
          <circle cx="0" cy="0" r="2.6" fill="#cf2d2a"/>
        </g>
      </g>

      <!-- Body -->
      <g class="hana-body">
        <ellipse cx="110" cy="176" rx="41" ry="33" fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="4.5"/>
        <!-- Soft chest tuft -->
        <ellipse cx="110" cy="166" rx="22" ry="18" fill="#fffaf0"/>
        <!-- Paws -->
        <g class="hana-paw-l" style="transform-origin:88px 198px">
          <ellipse cx="88" cy="200" rx="14" ry="9" fill="#faf0df" stroke="#2a1f1b" stroke-width="4"/>
          <path d="M84 199 v5 M92 199 v5" stroke="#2a1f1b" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="hana-paw-r" style="transform-origin:132px 198px">
          <ellipse cx="132" cy="200" rx="14" ry="9" fill="#faf0df" stroke="#2a1f1b" stroke-width="4"/>
          <path d="M128 199 v5 M136 199 v5" stroke="#2a1f1b" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <!-- Little excited waving arm -->
        ${pose === 'excited' || pose === 'wink' ? `
          <g class="hana-arm-wave" style="transform-origin:72px 158px">
            <ellipse cx="64" cy="144" rx="13" ry="18" transform="rotate(-32 64 144)" fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="4"/>
            <circle cx="60" cy="138" r="4" fill="#e8949e"/>
          </g>` : ''}
      </g>

      <!-- Scarf trailing ends -->
      <g class="hana-scarf-tail" style="transform-origin:82px 148px">
        <path d="M82 146 L46 164 L56 172 L48 182 L88 156Z" fill="url(#h-scarf)" stroke="#2a1f1b" stroke-width="3.8" stroke-linejoin="round"/>
        <circle cx="66" cy="164" r="3" fill="#faf0df"/>
      </g>

      <!-- Head & Ears -->
      <g class="hana-head" style="transform-origin:110px 136px">
        <!-- Left Ear -->
        <g class="hana-ear-l" style="transform-origin:78px 72px;transform:rotate(${leftEarRot}deg)">
          <path d="M62 84 C52 46 58 26 70 22 C84 20 96 42 100 66Z" fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M70 72 C64 48 67 36 73 34 C81 34 88 48 91 66Z" fill="#f0979b"/>
          <path d="M58 46 Q61 28 70 22 Q79 22 86 38 L78 44 Q71 36 64 46Z" fill="#2a1f1b" opacity="0.88"/>
        </g>
        <!-- Right Ear -->
        <g class="hana-ear-r" style="transform-origin:142px 72px;transform:rotate(${rightEarRot}deg)">
          <path d="M158 84 C168 46 162 26 150 22 C136 20 124 42 120 66Z" fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M150 72 C156 48 153 36 147 34 C139 34 132 48 129 66Z" fill="#f0979b"/>
          <path d="M162 46 Q159 28 150 22 Q141 22 134 38 L142 44 Q149 36 156 46Z" fill="#2a1f1b" opacity="0.88"/>
        </g>

        <!-- Head shape (soft cute fox cheeks!) -->
        <path d="M110 56 C140 56 162 74 166 102 C170 116 172 124 162 128 C154 132 142 142 110 142 C78 142 66 132 58 128 C48 124 50 116 54 102 C58 74 80 56 110 56Z"
              fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="4.5" stroke-linejoin="round"/>

        <!-- Tiny forehead fur tuft -->
        <path d="M100 58 Q106 46 112 56 Q118 48 122 59" fill="url(#h-fur)" stroke="#2a1f1b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Rosy cheeks -->
        <ellipse cx="75" cy="118" rx="10" ry="6" fill="#f29aa0" opacity="0.65"/>
        <ellipse cx="145" cy="118" rx="10" ry="6" fill="#f29aa0" opacity="0.65"/>

        <!-- Little forehead vermilion kitsune petal mark -->
        <path d="M110 73 L114 82 L110 86 L106 82Z" fill="#cf2d2a"/>

        <!-- Eyes, Nose & Mouth -->
        ${eyesFor(pose)}
        <path d="M105 117 Q110 114 115 117 Q113 122 110 123 Q107 122 105 117Z" fill="#2a1f1b"/>
        ${mouthFor(pose)}

        <!-- Cute tiny sakura ear pin (default signature charm!) -->
        ${!equipped.includes('mask') && !equipped.includes('chef') ? `
          <g transform="translate(142,66) rotate(14) scale(0.9)">
            <circle cx="0" cy="-7" r="5" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.2"/>
            <circle cx="6.8" cy="-2" r="5" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.2"/>
            <circle cx="4" cy="6" r="5" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.2"/>
            <circle cx="-4" cy="6" r="5" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.2"/>
            <circle cx="-6.8" cy="-2" r="5" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.2"/>
            <circle cx="0" cy="0" r="3" fill="#cf2d2a"/>
          </g>` : ''}

        <!-- Equipped Wearable Accessories (anchored precisely to head/neck) -->
        ${accs}
      </g>

      <!-- Signature Vermilion Scarf Collar & Gold Bell -->
      <path d="M74 137 Q110 156 146 137 Q152 146 142 154 Q110 168 78 154 Q68 146 74 137Z"
            fill="url(#h-scarf)" stroke="#2a1f1b" stroke-width="4" stroke-linejoin="round"/>
      <g class="hana-bell" style="transform-origin:110px 154px">
        <circle cx="110" cy="159" r="9.5" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="3.5"/>
        <path d="M101 159 H119" stroke="#2a1f1b" stroke-width="2"/>
        <circle cx="110" cy="161" r="2.6" fill="#2a1f1b"/>
        <circle cx="107" cy="154" r="2" fill="#fffaf0"/>
      </g>
    </svg>
  `;
}

// Draw procedural Hana frame onto a Canvas 2D context for Phaser games (100% unified art!)
export function drawHanaCanvas(ctx, cx, cy, s = 1, stride = 0, equipped = []) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  const bob = Math.sin(stride * 2) * 4;
  const tailWag = Math.sin(stride * 1.5) * 0.22;
  const legSwing = Math.sin(stride) * 7;

  // Tail
  ctx.save();
  ctx.translate(28, 30 + bob * 0.5);
  ctx.rotate(tailWag);
  ctx.fillStyle = '#f7ebd6';
  ctx.strokeStyle = '#2a1f1b';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(38, -8, 62, -38, 52, -68);
  ctx.bezierCurveTo(42, -84, 18, -76, 8, -58);
  ctx.bezierCurveTo(-4, -40, -4, -18, 0, 0);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cf2d2a';
  ctx.beginPath();
  ctx.arc(44, -62, 11, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // Back paws
  ctx.fillStyle = '#faf0df'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(-20 - legSwing * 0.6, 56, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(20 + legSwing * 0.6, 56, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Body
  ctx.translate(0, bob);
  ctx.fillStyle = '#faf0df';
  ctx.beginPath(); ctx.ellipse(0, 34, 38, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Ears
  const drawEar = (side) => {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#faf0df'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-42, -24);
    ctx.quadraticCurveTo(-54, -74, -34, -78);
    ctx.quadraticCurveTo(-18, -78, -10, -42);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0979b';
    ctx.beginPath();
    ctx.moveTo(-36, -34);
    ctx.quadraticCurveTo(-44, -64, -32, -66);
    ctx.quadraticCurveTo(-24, -64, -18, -42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawEar(1); drawEar(-1);

  // Head
  ctx.fillStyle = '#faf0df'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.bezierCurveTo(34, -52, 54, -34, 56, -4);
  ctx.bezierCurveTo(60, 12, 54, 22, 0, 26);
  ctx.bezierCurveTo(-54, 22, -60, 12, -56, -4);
  ctx.bezierCurveTo(-54, -34, -34, -52, 0, -52);
  ctx.fill(); ctx.stroke();

  // Cheeks + mark
  ctx.fillStyle = 'rgba(242,154,160,0.68)';
  ctx.beginPath(); ctx.ellipse(-32, 6, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(32, 6, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cf2d2a';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(4, -26); ctx.lineTo(0, -22); ctx.lineTo(-4, -26); ctx.closePath(); ctx.fill();

  // Sparkling happy eyes
  ctx.fillStyle = '#2a1f1b';
  ctx.beginPath(); ctx.ellipse(-18, -4, 8, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -4, 8, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cf2d2a';
  ctx.beginPath(); ctx.ellipse(-18, 0, 4.5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, 0, 4.5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#faf0df';
  ctx.beginPath(); ctx.arc(-20, -7, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -7, 3, 0, Math.PI * 2); ctx.fill();

  // Nose & joyful smile
  ctx.fillStyle = '#2a1f1b';
  ctx.beginPath(); ctx.arc(0, 5, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cf2d2a'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(-9, 10); ctx.quadraticCurveTo(0, 22, 9, 10); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Scarf & bell
  ctx.fillStyle = '#cf2d2a'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.roundRect(-34, 18, 68, 16, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f3cb6e';
  ctx.beginPath(); ctx.arc(0, 32, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a1f1b';
  ctx.beginPath(); ctx.arc(0, 34, 2.2, 0, Math.PI * 2); ctx.fill();

  // Accessories (Explorer Cap or Golden Crest or Dango Pin)
  if (equipped.includes('ribbon')) {
    ctx.fillStyle = '#faf0df'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-36, -40); ctx.quadraticCurveTo(0, -82, 36, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cf2d2a';
    ctx.beginPath(); ctx.roundRect(-40, -44, 80, 10, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3cb6e';
    ctx.beginPath(); ctx.arc(0, -64, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (equipped.includes('crown')) {
    ctx.fillStyle = '#f3cb6e'; ctx.strokeStyle = '#2a1f1b'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, -48); ctx.lineTo(-22, -74); ctx.lineTo(-8, -58);
    ctx.lineTo(0, -80); ctx.lineTo(8, -58); ctx.lineTo(22, -74); ctx.lineTo(26, -48);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  ctx.restore();
}

export function registerHanaFrames(scene, equipped = []) {
  const key = 'hana_custom_anim';
  if (scene.anims.exists(key)) scene.anims.remove(key);
  const frameKeys = [];
  const total = 8;
  for (let i = 0; i < total; i++) {
    const fk = `hana_f_${i}`;
    if (scene.textures.exists(fk)) scene.textures.remove(fk);
    const cv = document.createElement('canvas');
    cv.width = 180; cv.height = 180;
    const ctx = cv.getContext('2d');
    drawHanaCanvas(ctx, 90, 96, 0.92, (i / total) * Math.PI * 2, equipped);
    scene.textures.addCanvas(fk, cv);
    frameKeys.push({ key: fk });
  }
  scene.anims.create({ key, frames: frameKeys, frameRate: 12, repeat: -1 });
  return { animKey: key, firstKey: 'hana_f_0' };
}
