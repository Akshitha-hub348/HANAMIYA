import * as Phaser from 'phaser';
import { sfx, perfectSfx, oopsSfx } from '../audio.js';
import { registerHanaFrames } from '../hana.js';
import { state } from '../state.js';

export default class Dango extends Phaser.Scene {
  constructor() { super('dango'); }
  preload() {}

  create({ level, done }) {
    const { width: W, height: H } = this.scale;
    const goal = 6 + level * 2;
    let count = 0;
    let perfects = 0;
    let falling = false;
    let over = false;
    let topY = H - 88;
    let lastX = W / 2;
    let lean = 0; // cumulative imbalance (-1..1)
    let wobbleT = 0;
    let swingT = 0;

    // Stall floor
    this.add.rectangle(W / 2, H - 30, W, 60, 0xf6e7cf).setStrokeStyle(3, 0x2a1f1b);

    // Handcrafted Hana cheering beside the stall (tucked neatly on narrow phones!)
    const isNarrow = W < 560;
    const { animKey, firstKey } = registerHanaFrames(this, state.equipped);
    const hanaX = isNarrow ? 48 : Math.max(82, W * 0.16);
    const hanaScale = isNarrow ? 0.42 : 0.62;
    this.hana = this.add.sprite(hanaX, H - (isNarrow ? 90 : 96), firstKey).setScale(hanaScale).play(animKey);
    this.hanaBubble = this.add.text(hanaX, H - (isNarrow ? 148 : 182), 'Stack high!', {
      fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: isNarrow ? '10.5px' : '13px',
      color: '#2a1f1b', backgroundColor: '#faf0df', padding: { x: 7, y: 4 },
    }).setOrigin(0.5);

    const say = txt => {
      this.hanaBubble.setText(txt).setAlpha(1);
      this.tweens.killTweensOf(this.hanaBubble);
      this.tweens.add({ targets: this.hanaBubble, y: H - (isNarrow ? 156 : 190), duration: 180, yoyo: true });
    };

    // Container for the whole wobbling tower
    const tower = this.add.container(W / 2, H - 62);
    const plateW = isNarrow ? Math.min(180, W * 0.52) : 210;
    const plate = this.add.rectangle(0, 0, plateW, 22, 0x2a1f1b).setStrokeStyle(3, 0xf3cb6e);
    const plateTop = this.add.rectangle(0, -10, plateW - 14, 8, 0xcf2d2a);
    tower.add([plate, plateTop]);
    const stackItems = [];

    // Bamboo guide wire hanging from top
    const rope = this.add.line(0, 0, W / 2, 0, W / 2, 160, 0xfaf0df, 0.7).setLineWidth(2.5);

    const info = this.add.text(W / 2, isNarrow ? 66 : 74, `0 / ${goal} stacked`, {
      fontFamily: 'Plus Jakarta Sans', fontWeight: '800', fontSize: isNarrow ? '20px' : '26px',
      color: '#faf0df', stroke: '#2a1f1b', strokeThickness: isNarrow ? 4 : 6,
    }).setOrigin(0.5);

    const sub = this.add.text(W / 2, isNarrow ? 96 : 108, isNarrow ? 'Tap to drop! Center drops steady the tower.' : 'Tap or press Space to drop · Center drops steady the tower!', {
      fontFamily: 'Plus Jakarta Sans', fontWeight: '700', fontSize: isNarrow ? '11.5px' : '13px',
      color: '#f3cb6e', stroke: '#2a1f1b', strokeThickness: 4,
      wordWrap: { width: W - 28 }, align: 'center',
    }).setOrigin(0.5);

    const flavors = [
      { body: 0xf7b2c4, cheek: 0xcf2d2a, name: 'Sakura' },
      { body: 0xfaf0df, cheek: 0xe68fa2, name: 'Mochi' },
      { body: 0x89a870, cheek: 0x526b42, name: 'Matcha' },
      { body: 0xf3cb6e, cheek: 0xcf2d2a, name: 'Yuzu' },
    ];

    const makeSweet = (idx, worldX = W / 2, worldY = 165) => {
      const f = idx > 0 && idx % 4 === 0 ? flavors[3] : flavors[idx % 3];
      const c = this.add.container(worldX, worldY);
      const ball = this.add.circle(0, 0, 31, f.body).setStrokeStyle(4, 0x2a1f1b);
      const shine = this.add.ellipse(-11, -11, 13, 8, 0xffffff, 0.65).setAngle(-25);
      const eyeL = this.add.circle(-9, 2, 3, 0x2a1f1b);
      const eyeR = this.add.circle(9, 2, 3, 0x2a1f1b);
      const smile = this.add.arc(0, 5, 6, 15, 165, false, 0x2a1f1b, 0).setStrokeStyle(2.2, 0x2a1f1b);
      const cheekL = this.add.circle(-16, 7, 4, f.cheek, 0.45);
      const cheekR = this.add.circle(16, 7, 4, f.cheek, 0.45);
      c.add([ball, shine, cheekL, cheekR, eyeL, eyeR, smile]);
      c.flavor = f;
      return c;
    };

    let active = makeSweet(count);

    const drop = () => {
      if (falling || over) return;
      falling = true;
      const ball = active;
      const targetScreenY = topY - 26;
      const targetScreenX = ball.x;

      this.tweens.add({
        targets: ball,
        y: targetScreenY,
        duration: 360,
        ease: 'Quad.in',
        onComplete: () => {
          const off = targetScreenX - lastX;
          const tolerance = Math.max(36, 52 - Math.abs(lean) * 14);
          if (Math.abs(off) > tolerance) {
            over = true;
            oopsSfx();
            say('Whoa! Oops!');
            this.tweens.add({ targets: tower, angle: Math.sign(off) * 28, duration: 520, ease: 'Quad.in' });
            this.tweens.add({
              targets: ball,
              x: ball.x + Math.sign(off) * 220,
              y: H + 80,
              angle: Math.sign(off) * 290,
              duration: 700,
              onComplete: () => done(false, count, 0),
            });
            return;
          }

          // Place into tower container so it wobbles with the whole stack!
          const isPerfect = Math.abs(off) <= 10;
          if (isPerfect) {
            perfects++;
            lean *= 0.45;
            perfectSfx();
            say('PERFECT! ✨');
            const ring = this.add.circle(targetScreenX, targetScreenY, 26, 0xf3cb6e, 0).setStrokeStyle(5, 0xf3cb6e);
            this.tweens.add({ targets: ring, scale: 2.2, alpha: 0, duration: 480, onComplete: () => ring.destroy() });
            const pop = this.add.text(targetScreenX, targetScreenY - 34, 'PERFECT!', {
              fontFamily: 'Cinzel', fontSize: '22px', color: '#f3cb6e', stroke: '#2a1f1b', strokeThickness: 5,
            }).setOrigin(0.5);
            this.tweens.add({ targets: pop, y: pop.y - 54, alpha: 0, duration: 750, onComplete: () => pop.destroy() });
            this.tweens.add({ targets: this.hana, y: H - 122, duration: 140, yoyo: true });
          } else {
            lean = Phaser.Math.Clamp(lean + off / 70, -1, 1);
            sfx(390 + count * 42);
            if (Math.abs(lean) > 0.65) say('Careful, leaning!');
            else say('Yum! Keep going!');
          }

          const localX = targetScreenX - tower.x;
          const localY = -36 - count * 52;
          tower.add(ball);
          ball.setPosition(localX, localY);
          stackItems.push(ball);
          this.tweens.add({ targets: ball, scaleX: 1.24, scaleY: 0.78, yoyo: true, duration: 100 });

          lastX = targetScreenX;
          count++;
          info.setText(`${count} / ${goal} stacked${perfects ? `   ·   ${perfects} Perfect` : ''}`);

          // Scroll tower down smoothly so active drop space always feels roomy
          topY -= 52;
          if (topY < H * 0.50) {
            const shift = 52;
            topY += shift;
            this.tweens.add({ targets: tower, y: tower.y + shift, duration: 240, ease: 'Sine.out' });
          }

          if (count === goal) {
            over = true;
            say('Masterpiece!!');
            const stars = perfects >= Math.ceil(goal * 0.45) ? 3 : perfects >= 2 ? 2 : 1;
            setTimeout(() => done(true, count * 10 + perfects * 15, stars), 450);
            return;
          }

          active = makeSweet(count, W / 2, 165);
          falling = false;
        },
      });
    };

    this.input.on('pointerdown', drop);
    this.input.keyboard.on('keydown-SPACE', drop);

    // Save references for update
    this._state = {
      isMoving: () => !falling && !over,
      getActive: () => active,
      rope,
      tower,
      getSwingSpeed: () => 0.0020 + level * 0.00042 + count * 0.00008,
      getLean: () => lean,
      isOver: () => over,
      tick: ms => {
        wobbleT += ms * 0.004;
        if (!over) {
          tower.angle = lean * 6.5 + Math.sin(wobbleT) * Math.abs(lean) * 3.8;
        }
        if (!falling && !over) {
          swingT += ms * this._state.getSwingSpeed();
          const span = Math.min(220, this.scale.width * 0.36);
          const nx = this.scale.width / 2 + Math.sin(swingT) * span;
          active.setPosition(nx, 165);
          rope.setTo(this.scale.width / 2, 0, nx, 165 - 28);
        } else {
          rope.setTo(this.scale.width / 2, 0, active.x, Math.min(active.y - 28, 165));
        }
      },
    };
  }

  update(_, ms) {
    this._state?.tick(ms);
  }
}
