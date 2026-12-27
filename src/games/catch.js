import * as Phaser from 'phaser';
import { sfx, perfectSfx, oopsSfx } from '../audio.js';
import { registerHanaFrames } from '../hana.js';
import { state } from '../state.js';

export default class Catch extends Phaser.Scene {
  constructor() { super('catch'); }
  preload() {}

  create({ level, done }) {
    const { width: W, height: H } = this.scale;
    this.level = level;
    this.done = done;
    this.score = 0;
    this.combo = 0;
    this.left = 30;
    this.over = false;
    this.goal = 80 + level * 42;
    this.items = [];
    this.dashCd = 0;
    this.dashActive = 0;
    this.magnetTime = 0;
    this.scrollX = 0;

    // Textured festival runner floor & lanterns
    const floorY = H - 86;
    this.add.rectangle(W / 2, H - 43, W, 86, 0xf6e7cf).setStrokeStyle(3, 0x2a1f1b);
    this.stones = [];
    for (let i = 0; i < Math.ceil(W / 90) + 2; i++) {
      this.stones.push(this.add.rectangle(i * 90, H - 43, 64, 18, 0xe8d3b3).setStrokeStyle(2, 0x2a1f1b, 0.35));
    }

    // Generate crisp woodblock petal, gold wish, fan & smoke textures
    const mkTex = (key, fn, w = 44, h = 44) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ add: false });
      fn(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    mkTex('p_cream', g => {
      // Slender notched single Japanese sakura petal (no heart shape!)
      g.fillStyle(0xfaf0df);
      g.beginPath();
      g.moveTo(22, 38);
      g.lineTo(13, 24);
      g.lineTo(15, 11);
      g.lineTo(22, 16);
      g.lineTo(29, 11);
      g.lineTo(31, 24);
      g.closePath();
      g.fillPath();
      g.lineStyle(2.5, 0x2a1f1b).strokePath();
    });
    mkTex('p_gold', g => {
      g.fillStyle(0xf3cb6e).fillCircle(22, 22, 17);
      g.lineStyle(3, 0x2a1f1b).strokeCircle(22, 22, 17);
      g.fillStyle(0xfaf0df).fillCircle(17, 17, 5);
    });
    mkTex('p_fan', g => {
      g.fillStyle(0xcf2d2a).fillCircle(22, 28, 18);
      g.lineStyle(3, 0x2a1f1b).strokeCircle(22, 28, 18);
      g.fillStyle(0xfaf0df).fillCircle(22, 32, 9);
      g.fillStyle(0xf3cb6e).fillRect(19, 10, 6, 20);
    }, 44, 48);
    mkTex('p_bad', g => {
      g.fillStyle(0x2a1f1b).fillCircle(22, 22, 16);
      g.fillStyle(0x6b5b4f).fillCircle(15, 18, 9);
      g.fillStyle(0xcf2d2a).fillCircle(17, 20, 3).fillCircle(27, 20, 3);
    });

    // Overhead drifting festival lanterns for motion parallax
    this.lamps = [];
    for (let i = 0; i < 6; i++) {
      const lx = (W / 5) * i;
      const l = this.add.ellipse(lx, 128 + (i % 2) * 18, 22, 28, i % 2 ? 0xf3cb6e : 0xfaf0df).setStrokeStyle(2, 0x2a1f1b);
      this.lamps.push(l);
    }

    // Hana sprite (100% handcrafted procedural fox wearing her equipped accessories!)
    this.aura = this.add.circle(W / 2, floorY - 38, 66, 0xf3cb6e, 0).setStrokeStyle(3, 0xfaf0df, 0);
    const { animKey, firstKey } = registerHanaFrames(this, state.equipped);
    this.hana = this.add.sprite(W / 2, floorY - 40, firstKey).setScale(0.72).play(animKey);
    this.tx = W / 2;

    // HUD (responsive for phones & desktop)
    const isNarrow = W < 560;
    const fontSz = Math.min(24, Math.max(13, Math.floor(W / 25)));
    this.info = this.add.text(W / 2, isNarrow ? 66 : 74, '', {
      fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: `${fontSz}px`,
      color: '#faf0df', stroke: '#2a1f1b', strokeThickness: isNarrow ? 4 : 6,
    }).setOrigin(0.5);

    this.badge = this.add.text(W / 2, isNarrow ? 94 : 108, '', {
      fontFamily: 'Cinzel', fontSize: isNarrow ? '14px' : '18px', color: '#f3cb6e',
      stroke: '#2a1f1b', strokeThickness: 4,
    }).setOrigin(0.5);

    this.dashLabel = isNarrow ? 'DASH' : 'SPACE: DASH';
    this.dashText = this.add.text(W - 18, H - (isNarrow ? 66 : 104), this.dashLabel, {
      fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: isNarrow ? '14px' : '13px',
      color: '#2a1f1b', backgroundColor: '#faf0df', padding: isNarrow ? { x: 16, y: 11 } : { x: 12, y: 7 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });

    const triggerDash = () => {
      if (this.over || this.dashCd > 0) return;
      this.dashActive = 0.28;
      this.dashCd = 1.8;
      sfx(880);
      this.tweens.add({ targets: this.hana, scaleX: 0.86, scaleY: 0.62, duration: 120, yoyo: true });
    };
    this.dashText.on('pointerdown', triggerDash);

    this.keys = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey('A');
    this.keyD = this.input.keyboard.addKey('D');
    this.input.keyboard.on('keydown-SPACE', triggerDash);
    this.input.keyboard.on('keydown-SHIFT', triggerDash);
    this.input.on('pointermove', p => this.tx = p.x).on('pointerdown', p => this.tx = p.x);

    // Spawner
    this.time.addEvent({
      delay: Math.max(250, 500 - level * 50),
      loop: true,
      callback: () => {
        if (this.over) return;
        const r = Math.random();
        const type = r < 0.06 ? 'fan' : r < 0.19 ? 'gold' : r < 0.19 + Math.min(0.24, level * 0.045) ? 'bad' : 'cream';
        const tex = { fan: 'p_fan', gold: 'p_gold', bad: 'p_bad', cream: 'p_cream' }[type];
        const s = this.add.image(Phaser.Math.Between(42, W - 42), -32, tex);
        s.kind = type;
        s.sway = Math.random() * Math.PI * 2;
        s.vy = 0.20 + level * 0.042 + (type === 'gold' ? 0.05 : 0);
        this.items.push(s);
      },
    });

    // 30s Timer
    this.time.addEvent({
      delay: 1000, repeat: 29,
      callback: () => {
        if (this.over) return;
        if (!--this.left) {
          this.over = true;
          const won = this.score >= this.goal;
          const stars = !won ? 0 : this.score >= this.goal * 1.6 ? 3 : this.score >= this.goal * 1.25 ? 2 : 1;
          done(won, this.score, stars);
        }
      },
    });
  }

  update(time, ms) {
    if (this.over) return;
    const dt = ms / 1000;
    const h = this.hana;
    const { width: W, height: H } = this.scale;

    this.dashCd = Math.max(0, this.dashCd - dt);
    this.dashActive = Math.max(0, this.dashActive - dt);
    this.magnetTime = Math.max(0, this.magnetTime - dt);

    const fever = this.combo >= 8;
    const speedFactor = this.dashActive > 0 ? 1.8 : 1;

    // Scroll ground stones & lanterns for lively running feel
    this.stones.forEach(st => {
      st.x -= ms * 0.14 * speedFactor;
      if (st.x < -70) st.x += (this.stones.length) * 90;
    });
    this.lamps.forEach(l => {
      l.x -= ms * 0.045 * speedFactor;
      if (l.x < -40) l.x = W + 40;
    });

    if (this.keys.left.isDown || this.keyA.isDown) this.tx = h.x - 95 * speedFactor;
    if (this.keys.right.isDown || this.keyD.isDown) this.tx = h.x + 95 * speedFactor;
    const target = Phaser.Math.Clamp(this.tx, 58, W - 58);
    const nx = Phaser.Math.Linear(h.x, target, this.dashActive > 0 ? 0.34 : 0.16);
    if (Math.abs(nx - h.x) > 0.8) h.setFlipX(nx < h.x);
    h.x = nx;

    this.aura.setPosition(h.x, h.y);
    if (fever || this.magnetTime > 0 || this.dashActive > 0) {
      const col = this.magnetTime > 0 ? 0xfaf0df : fever ? 0xf3cb6e : 0xffbbc9;
      this.aura.setFillStyle(col, 0.22 + Math.sin(time / 120) * 0.06);
      this.aura.setStrokeStyle(3, col, 0.72);
    } else {
      this.aura.setFillStyle(0xf3cb6e, 0).setStrokeStyle(0);
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const s = this.items[i];
      s.y += ms * s.vy;
      s.sway += dt * 3;
      s.x += Math.sin(s.sway) * 0.45;
      s.angle += s.kind === 'bad' ? 1.5 : 2.6;

      // Magnet pulls good items toward Hana
      if (this.magnetTime > 0 && s.kind !== 'bad') {
        const dx = h.x - s.x, dy = h.y - s.y;
        if (Math.hypot(dx, dy) < 260) {
          s.x += dx * 0.14;
          s.y += dy * 0.14;
        }
      }

      const hit = Math.abs(s.x - h.x) < (this.dashActive > 0 ? 94 : 76) && Math.abs(s.y - h.y) < 62;
      if (hit) {
        if (s.kind === 'bad') {
          if (this.dashActive > 0) {
            // Dashing blasts right through smoke puffs safely!
            const pop = this.add.text(s.x, s.y - 26, 'POOF!', {
              fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: '20px',
              color: '#faf0df', stroke: '#2a1f1b', strokeThickness: 5,
            }).setOrigin(0.5);
            this.tweens.add({ targets: pop, y: pop.y - 48, alpha: 0, duration: 550, onComplete: () => pop.destroy() });
            sfx(720);
          } else {
            this.combo = 0;
            this.score = Math.max(0, this.score - 12);
            this.cameras.main.shake(180, 0.011);
            oopsSfx();
          }
        } else if (s.kind === 'fan') {
          this.magnetTime = 4.5;
          this.score += 6;
          perfectSfx();
          const pop = this.add.text(s.x, s.y - 30, 'MAGNET!', {
            fontFamily: 'Cinzel', fontSize: '22px', color: '#f3cb6e', stroke: '#2a1f1b', strokeThickness: 5,
          }).setOrigin(0.5);
          this.tweens.add({ targets: pop, y: pop.y - 68, alpha: 0, duration: 850, onComplete: () => pop.destroy() });
        } else {
          this.combo++;
          const base = s.kind === 'gold' ? 10 : 2;
          const bonus = Math.floor(this.combo / 5);
          const pts = (base + bonus) * (fever ? 2 : 1);
          this.score += pts;
          if (s.kind === 'gold') perfectSfx();
          else sfx(520 + (this.combo % 10) * 55);
          const pop = this.add.text(s.x, s.y - 26, `${s.kind === 'gold' ? '★ ' : ''}+${pts}`, {
            fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: s.kind === 'gold' ? '26px' : '20px',
            color: s.kind === 'gold' ? '#f3cb6e' : '#faf0df', stroke: '#2a1f1b', strokeThickness: 5,
          }).setOrigin(0.5);
          this.tweens.add({ targets: pop, y: pop.y - 64, alpha: 0, duration: 680, onComplete: () => pop.destroy() });
          this.tweens.add({ targets: h, scaleX: 0.78, scaleY: 0.67, yoyo: true, duration: 85 });
        }
      }
      if (hit || s.y > H + 46) {
        if (!hit && s.kind === 'cream') this.combo = 0;
        s.destroy();
        this.items.splice(i, 1);
      }
    }

    this.info.setText(W < 500
      ? `${this.score}/${this.goal}  ·  ×${this.combo}  ·  ${this.left}s`
      : `Score ${this.score} / ${this.goal}   ·   Combo ${this.combo}   ·   ${this.left}s`);
    const badges = [];
    if (fever) badges.push('✦ FEVER ×2');
    if (this.magnetTime > 0) badges.push(`MAGNET ${this.magnetTime.toFixed(1)}s`);
    this.badge.setText(badges.join('   '));
    this.dashText.setText(this.dashCd > 0 ? `${this.dashCd.toFixed(1)}s` : this.dashLabel);
    this.dashText.setAlpha(this.dashCd > 0 ? 0.55 : 1);
  }
}
