import {
  GAMES, FOOD_QUOTES, IDLE_QUOTES,
  state, hasStamp, nextLevel, stampCount,
} from './state.js';
import { renderHanaSVG } from './hana.js';
import { GAME_ICONS } from './icons.js';
import { boop, sfx } from './audio.js';
import { burstConfetti, setWorldCamera } from './world.js';

export function mountVillage(container, { onPlay, onPassport, onStreet }) {
  const boothList = Object.entries(GAMES).map(([key, g]) => ({ key, ...g }));
  const FOOD_CART_X = 0.50;

  container.innerHTML = `
    <section class="village-wrap" aria-label="Sakura Festival Village">
      <div class="village-string">
        ${Array.from({ length: 12 }, (_, i) =>
          `<span class="v-lantern" style="--d:${(i * -0.45).toFixed(2)}s;--c:${i % 3 === 0 ? '#faf0df' : i % 3 === 1 ? '#f3cb6e' : '#cf2d2a'}"></span>`
        ).join('')}
      </div>

      <div class="promenade" id="promenade">
        <div class="prom-sky-hint">Tap anywhere or use ← → to walk Hana around the festival</div>

        <div class="booths-layer">
          ${boothList.map(b => `
            <button type="button" class="booth" data-booth="${b.key}" style="left:${b.boothX * 100}%">
              <div class="booth-medallion">${GAME_ICONS[b.key] || ''}</div>
              <div class="booth-roof">
                <span class="booth-jp">${b.jp}</span>
              </div>
              <div class="booth-noren" style="--accent:${b.accent}">
                <i></i><i></i><i></i><i></i>
              </div>
              <div class="booth-body">
                <span class="booth-name">${b.name}</span>
                <span class="booth-meta">Lv ${nextLevel(b.key)} / 5</span>
                ${hasStamp(b.key) ? `<span class="booth-stamp" title="Stamp Collected">${b.stamp}</span>` : ''}
              </div>
            </button>
          `).join('')}

          <button type="button" class="food-cart" data-food="1" style="left:${FOOD_CART_X * 100}%" aria-label="Visit Dango Food Stall">
            <div class="steam"><span></span><span></span><span></span></div>
            <div class="cart-awning">🍡</div>
            <div class="cart-body">Yatai Snacks</div>
          </button>
        </div>

        <div class="prom-floor">
          <div class="stone-row"></div>
        </div>

        <div class="hana-actor" id="hana-actor">
          <div class="hana-bubble" id="hana-bubble"></div>
          <div class="hana-hearts" id="hana-hearts"></div>
          <div class="hana-avatar idle" id="hana-avatar">
            ${renderHanaSVG('idle', state.equipped, 'village-hana-svg')}
          </div>
          <div class="hana-shadow"></div>
        </div>
      </div>

      <div class="village-dock" id="village-dock">
        <div class="dock-copy">
          <strong id="dock-title">Festival Promenade</strong>
          <span id="dock-sub">Walk Hana to a booth or visit the snack cart!</span>
        </div>
        <div class="dock-actions">
          <button class="btn-primary btn-sm" id="dock-go" hidden>Enter Booth</button>
          ${stampCount() === 4 ? `<button class="btn-primary btn-sm on-street" id="dock-street">Explore Street ✦</button>` : ''}
          <button class="btn-secondary btn-sm" id="dock-passport">Passport & Closet</button>
        </div>
      </div>
    </section>
  `;

  const prom = container.querySelector('#promenade');
  const actor = container.querySelector('#hana-actor');
  const avatar = container.querySelector('#hana-avatar');
  const bubble = container.querySelector('#hana-bubble');
  const hearts = container.querySelector('#hana-hearts');
  const dockTitle = container.querySelector('#dock-title');
  const dockSub = container.querySelector('#dock-sub');
  const dockGo = container.querySelector('#dock-go');
  const dockPassport = container.querySelector('#dock-passport');
  const boothEls = [...container.querySelectorAll('[data-booth]')];
  const foodEl = container.querySelector('[data-food]');

  let x = 0.50;
  let targetX = 0.50;
  let vx = 0;
  let facing = 1;
  let moving = false;
  let idleTimer = 0;
  let foodCooldown = 0;
  let bubbleTimer = 0;
  let activeBooth = null;
  let rafId = 0;
  let alive = true;
  const keys = { left: false, right: false };

  const say = (text, duration = 2.6, excited = false) => {
    bubble.textContent = text;
    bubble.classList.add('show');
    bubble.classList.toggle('excited', excited);
    bubbleTimer = duration;
  };

  const spawnHearts = () => {
    hearts.innerHTML = '<span>✦</span><span>♪</span><span>✿</span>';
    hearts.classList.remove('pop');
    void hearts.offsetWidth;
    hearts.classList.add('pop');
  };

  const triggerFoodJoy = () => {
    if (foodCooldown > 0) return;
    foodCooldown = 3.2;
    avatar.classList.remove('joy-hop');
    void avatar.offsetWidth;
    avatar.classList.add('joy-hop');
    spawnHearts();
    boop();
    const quote = FOOD_QUOTES[Math.floor(Math.random() * FOOD_QUOTES.length)];
    say(quote, 2.8, true);
    const rect = actor.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top + 10, 12);
  };

  const updateProximity = () => {
    let closest = null;
    let minD = 0.11;
    boothEls.forEach(el => {
      const key = el.dataset.booth;
      const g = GAMES[key];
      const d = Math.abs(x - g.boothX);
      const near = d < 0.105;
      el.classList.toggle('near', near);
      if (d < minD) { minD = d; closest = key; }
    });

    const nearFood = Math.abs(x - FOOD_CART_X) < 0.085;
    foodEl.classList.toggle('near', nearFood);
    if (nearFood) triggerFoodJoy();

    if (closest !== activeBooth) {
      activeBooth = closest;
      if (activeBooth) {
        const g = GAMES[activeBooth];
        dockTitle.textContent = g.name;
        dockSub.textContent = `${g.host} · ${hasStamp(activeBooth) ? 'Stamp earned! Replay for more stars.' : g.tagline}`;
        dockGo.hidden = false;
        dockGo.textContent = `Play ${g.name}`;
        say(`${g.name}!`, 1.8, true);
      } else if (nearFood) {
        dockTitle.textContent = 'Yatai Snack Cart';
        dockSub.textContent = 'Hana absolutely loves warm festival dango and takoyaki!';
        dockGo.hidden = true;
      } else {
        dockTitle.textContent = 'Festival Promenade';
        dockSub.textContent = 'Walk Hana to a booth or click one directly to explore!';
        dockGo.hidden = true;
      }
    }
  };

  // Initial playful welcome
  setTimeout(() => { if (alive) say('Let’s collect all 4 stamps!', 3.2, true); }, 250);

  // Clicking on the promenade moves Hana there
  const onPromClick = e => {
    const boothBtn = e.target.closest('[data-booth]');
    if (boothBtn) {
      const key = boothBtn.dataset.booth;
      const bx = GAMES[key].boothX;
      sfx(620);
      if (Math.abs(x - bx) < 0.085 && activeBooth === key) {
        onPlay(key);
        return;
      }
      targetX = bx;
      return;
    }
    if (e.target.closest('[data-food]')) {
      targetX = FOOD_CART_X;
      foodCooldown = 0;
      return;
    }
    const rect = prom.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
    targetX = nx;
    sfx(460);
  };
  prom.addEventListener('click', onPromClick);

  dockGo.onclick = () => { if (activeBooth) onPlay(activeBooth); };
  dockPassport.onclick = onPassport;
  const dockStreet = container.querySelector('#dock-street');
  if (dockStreet) dockStreet.onclick = onStreet;

  const onKeyDown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; }
    if ((e.key === 'Enter' || e.key === ' ') && activeBooth) {
      e.preventDefault();
      onPlay(activeBooth);
    }
  };
  const onKeyUp = e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);

  let last = performance.now();
  const loop = now => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (foodCooldown > 0) foodCooldown -= dt;
    if (bubbleTimer > 0) {
      bubbleTimer -= dt;
      if (bubbleTimer <= 0) bubble.classList.remove('show', 'excited');
    }

    const maxSpeed = 0.44;
    let desiredVx = 0;
    if (keys.left && !keys.right) {
      desiredVx = -maxSpeed;
      targetX = x;
    } else if (keys.right && !keys.left) {
      desiredVx = maxSpeed;
      targetX = x;
    } else {
      const diff = targetX - x;
      if (Math.abs(diff) > 0.004) {
        desiredVx = Math.sign(diff) * Math.min(maxSpeed, Math.abs(diff) * 4.8);
      }
    }

    vx += (desiredVx - vx) * (1 - Math.exp(-12 * dt));
    if (Math.abs(vx) < 0.003 && Math.abs(desiredVx) < 0.003) vx = 0;
    x = Math.max(0.08, Math.min(0.92, x + vx * dt));

    if (Math.abs(vx) > 0.015) {
      facing = vx > 0 ? 1 : -1;
      moving = true;
      idleTimer = 0;
    } else {
      moving = false;
      idleTimer += dt;
      if (idleTimer > 4.6) {
        idleTimer = 0;
        const wiggle = Math.random() < 0.5;
        avatar.classList.remove('wiggle', 'joy-hop');
        void avatar.offsetWidth;
        avatar.classList.add(wiggle ? 'wiggle' : 'joy-hop');
        say(IDLE_QUOTES[Math.floor(Math.random() * IDLE_QUOTES.length)], 2.5, false);
      }
    }

    const px = x * prom.clientWidth - 59;
    actor.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0)`;
    actor.style.setProperty('--dir', facing);
    avatar.classList.toggle('walking', moving);
    avatar.classList.toggle('idle', !moving);
    setWorldCamera(x);

    updateProximity();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return () => {
    alive = false;
    cancelAnimationFrame(rafId);
    prom.removeEventListener('click', onPromClick);
    removeEventListener('keydown', onKeyDown);
    removeEventListener('keyup', onKeyUp);
  };
}
