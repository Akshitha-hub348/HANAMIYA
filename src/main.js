import * as Phaser from 'phaser';
import gsap from 'gsap';
import './style.css';
import {
  GAMES, ACCESSORIES, state, persist, applyTheme, setDarkMode,
  totalStars, nextLevel, stampCount, hasStamp,
  unlockedAccessories, recordWin, toggleAccessory, resetProgress,
} from './state.js';
import { renderHanaSVG } from './hana.js';
import { GAME_ICONS, UI_ICONS } from './icons.js';
import { paintWorld, petalRain, petals, burstConfetti } from './world.js';
import { sound, sfx, startAudio, syncAudioState, winFanfare, boop } from './audio.js';
import { mountVillage } from './village.js';
import { mountStreet } from './street.js';
import { mountHanabi } from './games/hanabi.js';
import Catch from './games/catch.js';
import Dango from './games/dango.js';
import { lanterns, koi } from './games/puzzles.js';

const ui = document.getElementById('ui');
const stage = document.getElementById('stage');
let phaser = null;
let stopView = null;

function screen(html, actions = {}, mode = '') {
  stopView?.();
  stopView = null;
  phaser?.destroy(true);
  phaser = null;
  stage.innerHTML = '';
  ui.className = mode;
  ui.innerHTML = html;
  ui.querySelectorAll('[data-a]').forEach(btn => {
    btn.onclick = () => {
      const act = btn.dataset.a;
      startAudio();
      if (act !== 'fx' && act !== 'music') sfx(660);
      actions[act]?.();
    };
  });
  if (mode !== 'village-mode') {
    gsap.from(ui.children, { y: 26, opacity: 0, scale: 0.96, stagger: 0.06, duration: 0.42, ease: 'power3.out' });
  }
}

const utilBar = () => `
  <div class="util-bar">
    <button class="btn-util btn-ico ${sound.music ? 'is-on' : 'is-off'}" data-a="music" aria-pressed="${sound.music}">
      ${sound.music ? UI_ICONS.musicOn : UI_ICONS.musicOff}
      <span>Music ${sound.music ? 'On' : 'Off'}</span>
    </button>
    <button class="btn-util btn-ico ${sound.sfx ? 'is-on' : 'is-off'}" data-a="fx" aria-pressed="${sound.sfx}">
      ${sound.sfx ? UI_ICONS.soundOn : UI_ICONS.soundOff}
      <span>Sound ${sound.sfx ? 'On' : 'Off'}</span>
    </button>
    <button class="btn-util btn-ico" data-a="full">
      ${UI_ICONS.full}
      <span>Full Screen</span>
    </button>
    <button class="btn-util btn-ico" data-a="reset">
      ${UI_ICONS.reset}
      <span>Reset</span>
    </button>
  </div>
`;

const utilActions = (refresh) => ({
  music: () => {
    sound.music = !sound.music;
    syncAudioState();
    refresh();
  },
  fx: () => {
    sound.sfx = !sound.sfx;
    syncAudioState();
    if (sound.sfx) boop();
    refresh();
  },
  full: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(),
  reset: () => confirmReset(refresh),
});

function confirmReset(onCancel) {
  screen(`
    ${hanaWithAccessories('pout')}
    <div class="panel">
      <h2>Start Fresh?</h2>
      <p>This will erase all <b>stamps, stars, and unlocked accessories</b> so you can replay Hana’s entire festival adventure from the very beginning.</p>
      <div class="row">
        <button class="btn-primary" data-a="confirm">Yes, Reset All</button>
        <button class="btn-secondary" data-a="cancel">Keep Playing</button>
      </div>
    </div>
  `, {
    confirm: () => { resetProgress(); boop(); title(); },
    cancel: onCancel,
  });
}

const hanaWithAccessories = (pose = 'idle') => `
  <div class="hero-hana">
    ${renderHanaSVG(pose, state.equipped, 'hero-hana-svg')}
  </div>
`;

function title() {
  screen(`
    <div class="logo">
      <div class="logo-top">
        <span class="hanko">花見</span>
        <span class="logo-eyebrow">Sakura Festival</span>
      </div>
      <h1>HANAMIYA</h1>
      <div class="logo-rule">✦</div>
      <p>The Little Fox Explorer’s Festival Adventure</p>
    </div>
    ${hanaWithAccessories('wink')}
    <div class="row">
      <button class="btn-primary on-red" data-a="go">Enter Festival</button>
      <button class="btn-secondary" data-a="how">About</button>
    </div>
    ${utilBar()}
  `, {
    go: () => state.seenStory ? village() : story(),
    how: () => screen(`
      <div class="panel">
        <h2>Four Festival Attractions</h2>
        ${Object.values(GAMES).map(g => `<p><b>${g.name} (${g.jp}):</b> ${g.tagline}</p>`).join('')}
        <p><b>Explore with Hana:</b> Walk around the festival street, visit the snack cart, earn stamps, and dress Hana up in unlocked accessories!</p>
        <div class="row"><button class="btn-primary" data-a="back">Back</button></div>
      </div>
    `, { back: title }),
    ...utilActions(title),
  });
}

function story() {
  screen(`
    ${hanaWithAccessories('excited')}
    <div class="panel story-card">
      <span class="story-badge">Special Invitation</span>
      <h2>Become the Youngest Festival Explorer!</h2>
      <p>Meet <b>HANA</b>, a curious, mischievous little fox who absolutely loves festivals. This spring, she received a golden invitation to explore every corner of the Sakura Festival.</p>
      <p>Sprint beneath drifting petals, solve lantern melodies, stack towering dango sweets, and guide lucky koi to earn all <b>4 Festival Stamps</b> and adorable accessories!</p>
      <div class="row">
        <button class="btn-primary" data-a="go">Let’s Explore!</button>
        <button class="btn-secondary" data-a="back">Menu</button>
      </div>
    </div>
  `, {
    go: () => { state.seenStory = true; persist(); boop(); village(); },
    back: title,
  });
}

function village() {
  screen(`
    <div class="hud">
      <button class="btn-util" data-a="home">Menu</button>
      <div class="hud-right">
        <span class="hud-pill">Stamps ${stampCount()} / 4</span>
        <span class="hud-pill gold">★ ${totalStars()} / 60</span>
      </div>
    </div>
    <div id="village-mount" style="width:100%;height:100%;flex:1;display:flex"></div>
  `, { home: title }, 'village-mode');

  const mount = document.getElementById('village-mount');
  stopView = mountVillage(mount, {
    onPlay: key => start(key),
    onPassport: () => passport(),
    onStreet: () => openStreet(),
  });
}

function openStreet() {
  screen(`<div id="street-mount" style="width:100%;height:100%;flex:1;display:flex"></div>`, {}, 'street-mode');
  const mount = document.getElementById('street-mount');
  stopView = mountStreet(mount, {
    onBack: village,
    onPassport: passport,
    onHanabi: openHanabi,
  });
}

function openHanabi() {
  screen(`<div id="hanabi-mount" style="width:100%;height:100%;flex:1;display:flex"></div>`, {}, 'street-mode');
  const mount = document.getElementById('hanabi-mount');
  stopView = mountHanabi(mount, {
    onBack: openStreet,
    onReplay: openHanabi,
  });
}

function passport() {
  const unlocked = unlockedAccessories();
  screen(`
    <div class="panel" style="max-width:min(660px,95vw)">
      <h2>Festival Explorer Passport</h2>
      <p>${stampCount() === 4 ? 'Official youngest-ever Festival Explorer! Keep earning stars!' : `Collected <b>${stampCount()} of 4</b> festival stamps · <b>★ ${totalStars()} / 60</b>`}</p>
      <div class="passport-grid">
        ${Object.entries(GAMES).map(([k, g]) => `
          <div class="stamp-card ${hasStamp(k) ? 'earned' : ''}">
            <div class="stamp-seal">${g.stamp}</div>
            <strong>${g.name}</strong>
            <small>${hasStamp(k) ? `Level ${Object.keys(state.scores[k] || {}).length} cleared` : 'Unclaimed'}</small>
          </div>
        `).join('')}
      </div>
      <h2>Hana’s Closet</h2>
      ${hanaWithAccessories('wink')}
      <div class="closet-grid">
        ${Object.entries(ACCESSORIES).map(([id, a]) => {
          const isUnlocked = unlocked.includes(id);
          const isOn = state.equipped.includes(id);
          return `
            <button class="acc-btn ${isOn ? 'active' : ''}" data-acc="${id}" ${isUnlocked ? '' : 'disabled'}>
              <div class="acc-thumb">${a.svg}</div>
              <strong>${a.name}</strong>
              <small style="color:var(--bark)">${isUnlocked ? (isOn ? 'Wearing' : 'Equip') : a.unlockHint}</small>
            </button>
          `;
        }).join('')}
      </div>
      <div class="row">
        ${stampCount() === 4 ? `<button class="btn-primary on-street" data-a="street">Explore Festival Street ✦</button>` : ''}
        <button class="btn-primary" data-a="back">Back to Festival</button>
        <button class="btn-secondary" data-a="reset">Reset Progress</button>
      </div>
    </div>
  `, {
    back: village,
    street: openStreet,
    reset: () => confirmReset(passport),
  });

  ui.querySelectorAll('[data-acc]').forEach(btn => {
    btn.onclick = () => {
      toggleAccessory(btn.dataset.acc);
      boop();
      passport();
    };
  });
}

function start(key) {
  const g = GAMES[key];
  screen(`
    <div class="panel">
      <div class="start-emblem">${GAME_ICONS[key] || ''}</div>
      <span class="story-badge">${g.host}</span>
      <h2>${g.name} · Level ${nextLevel(key)}</h2>
      <p>${g.tagline}</p>
      ${g.steps.map(([icon, text]) => `<div class="step"><b>${icon}</b><span>${text}</span></div>`).join('')}
      <div class="row">
        <button class="btn-primary" data-a="play">Start!</button>
        <button class="btn-secondary" data-a="back">Promenade</button>
      </div>
    </div>
  `, {
    play: () => play(key),
    back: village,
  });
}

function play(key) {
  const g = GAMES[key];
  const lv = nextLevel(key);
  let ended = false;

  screen(`
    <div class="hud">
      <button class="btn-util" data-a="back">Promenade</button>
      <span class="hud-pill">${g.name} · Lv ${lv}</span>
    </div>
  `, { back: village }, key === 'lantern' || key === 'koi' ? '' : 'playing');

  const marker = ui.firstElementChild;

  const done = (won, score, earnedStars) => {
    setTimeout(() => {
      if (ended || !marker.isConnected) return;
      ended = true;

      let res = { stars: 0, newStamp: false, newAccessory: null, becameExplorer: false };
      if (won) {
        res = recordWin(key, lv, earnedStars);
        winFanfare();
        burstConfetti(innerWidth * 0.5, innerHeight * 0.35, res.becameExplorer ? 58 : 34);
      }

      const heading = res.becameExplorer
        ? 'Official Festival Explorer!'
        : won ? 'Hanamiya! Bravo!' : 'So close, try again!';

      const badges = [
        res.newStamp ? `<span class="victory-stamp">Stamp Earned: ${g.stamp} ${g.name}</span>` : '',
        res.newAccessory ? `<span class="victory-stamp gold">Unlocked: ${ACCESSORIES[res.newAccessory].name}!</span>` : '',
      ].join('');

      screen(`
        ${won ? hanaWithAccessories('excited') : hanaWithAccessories('pout')}
        <div class="panel">
          <h2>${heading}</h2>
          <div class="stars-row">${won ? '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars) : '☆☆☆'}</div>
          <p><b>Score ${score}</b>${won ? ` · ${g.host} cheers for Hana!` : ' · Hana shakes it off with a giggle.'}</p>
          ${badges ? `<div>${badges}</div>` : ''}
          <div class="row" style="margin-top:12px">
            ${res.becameExplorer ? `<button class="btn-primary on-street" data-a="street">Explore Street ✦</button>` : ''}
            <button class="btn-primary" data-a="again">${won ? (lv < 5 ? 'Next Level' : 'Play Again') : 'Try Again'}</button>
            <button class="btn-secondary" data-a="passport">Passport</button>
            <button class="btn-secondary" data-a="back">Promenade</button>
          </div>
        </div>
      `, {
        street: openStreet,
        again: () => play(key),
        passport,
        back: village,
      });
    }, 320);
  };

  if (key === 'lantern' || key === 'koi') {
    const box = document.createElement('div');
    ui.append(box);
    stopView = (key === 'koi' ? koi : lanterns)(box, lv, done);
    return;
  }

  phaser = new Phaser.Game({
    type: Phaser.AUTO,
    parent: stage,
    transparent: true,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  });
  phaser.events.once('ready', () => {
    phaser.scene.add(key, key === 'catch' ? Catch : Dango, true, { level: lv, done });
  });
}

const paint = () => paintWorld(document.getElementById('bg'));
addEventListener('resize', paint);
applyTheme();
paint();
petalRain(document.getElementById('fx'));
title();

const toggle = document.createElement('button');
toggle.id = 'petals';
toggle.className = 'btn-util';
toggle.textContent = 'Petals on';
toggle.onclick = () => {
  petals.on = !petals.on;
  toggle.textContent = petals.on ? 'Petals on' : 'Petals off';
};
document.body.append(toggle);

// Global Dark / Day Theme Switcher available on every screen in the game!
const themeBtn = document.createElement('button');
themeBtn.id = 'theme-toggle';
themeBtn.className = 'btn-util btn-ico theme-fab';
const syncThemeBtn = () => {
  themeBtn.innerHTML = `${state.darkMode ? UI_ICONS.sun : UI_ICONS.moon}<span>${state.darkMode ? 'Day' : 'Dark'}</span>`;
  themeBtn.setAttribute('aria-pressed', String(!!state.darkMode));
};
syncThemeBtn();
themeBtn.onclick = () => {
  startAudio();
  setDarkMode(!state.darkMode);
  syncThemeBtn();
  boop();
};
document.body.append(themeBtn);
