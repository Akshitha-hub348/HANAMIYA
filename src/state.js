export const GAMES = {
  catch: {
    name: 'Petal Dash',
    jp: '花びら',
    host: 'Kitsune Runner Kaze',
    stamp: '疾',
    tagline: 'Sprint through the festival lane collecting drifting blossoms.',
    accessory: 'mask',
    accent: '#cf2d2a',
    boothX: 0.16,
    steps: [
      ['🏃', 'Slide mouse, touch, or use ← → to dash left and right'],
      ['🌸', 'Collect cream petals & golden wishes. Grab fans for a Petal Magnet'],
      ['⚡', 'Press Space (or Dash button) for a speedy burst & hit Festival Fever'],
    ],
  },
  lantern: {
    name: 'Lantern Master',
    jp: '提灯',
    host: 'Master Hoshi',
    stamp: '灯',
    tagline: 'Repeat the glowing lantern melody with sharp festival rhythm.',
    accessory: 'lantern',
    accent: '#b83227',
    boothX: 0.37,
    steps: [
      ['👀', 'Watch the hanging lanterns light up with chimes & crests'],
      ['👆', 'Tap them back in the same order — fast taps earn bonus points'],
      ['❤', 'You have 3 Festival Charms, so one slip never stops the fun'],
    ],
  },
  dango: {
    name: 'Dango Tower',
    jp: '団子',
    host: 'Granny Mochi',
    stamp: '甘',
    tagline: 'Stack sweet skewers high without letting the tower wobble over.',
    accessory: 'chef',
    accent: '#5e7354',
    boothX: 0.64,
    steps: [
      ['🍡', 'Sweets swing smoothly over the stall plate'],
      ['👆', 'Tap or press Space to drop each mochi onto the top'],
      ['✨', 'Center drops trigger PERFECT rings that steady the wobble'],
    ],
  },
  koi: {
    name: 'Koi Carnival',
    jp: '鯉池',
    host: 'Captain Koi',
    stamp: '鯉',
    tagline: 'Guide the lucky koi through flowing water channels and lotus pearls.',
    accessory: 'crown',
    accent: '#2f6573',
    boothX: 0.85,
    steps: [
      ['👆', 'Tap stone tiles to turn the stream channels'],
      ['🪷', 'Route golden water through bonus lotus pearls if you can'],
      ['🐟', 'Connect start to the exit gate and watch the koi swim through'],
    ],
  },
};

export const ACCESSORIES = {
  ribbon: {
    name: 'Explorer Cap',
    unlockHint: 'Starter gift',
    svg: `<svg viewBox="0 0 120 70" class="acc-svg acc-cap"><path d="M18 46 Q60 12 102 46 Z" fill="#faf0df" stroke="#2a1f1b" stroke-width="4" stroke-linejoin="round"/><path d="M12 48 Q60 36 108 48 Q106 58 60 54 Q14 58 12 48Z" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="4"/><circle cx="60" cy="24" r="7" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="3"/><circle cx="60" cy="46" r="4.5" fill="#f3cb6e"/></svg>`,
  },
  mask: {
    name: 'Matsuri Mask',
    unlockHint: 'Stamp: Petal Dash',
    svg: `<svg viewBox="0 0 90 80" class="acc-svg acc-mask"><path d="M15 30 L24 8 L40 24 L50 24 L66 8 L75 30 Q78 62 45 72 Q12 62 15 30Z" fill="#faf0df" stroke="#2a1f1b" stroke-width="4" stroke-linejoin="round"/><path d="M23 36 Q33 44 40 38 M50 38 Q57 44 67 36" fill="none" stroke="#cf2d2a" stroke-width="4" stroke-linecap="round"/><path d="M45 26 L49 34 L45 38 L41 34 Z" fill="#cf2d2a"/><circle cx="45" cy="54" r="4" fill="#2a1f1b"/></svg>`,
  },
  lantern: {
    name: 'Starlight Charm',
    unlockHint: 'Stamp: Lantern Master',
    svg: `<svg viewBox="0 0 70 90" class="acc-svg acc-lantern"><line x1="35" y1="0" x2="35" y2="16" stroke="#2a1f1b" stroke-width="3.5"/><rect x="22" y="14" width="26" height="8" rx="2" fill="#2a1f1b"/><ellipse cx="35" cy="44" rx="20" ry="26" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="3.5"/><ellipse cx="35" cy="44" rx="11" ry="24" fill="#faf0df" opacity=".45"/><path d="M17 34 Q35 40 53 34 M17 54 Q35 60 53 54" fill="none" stroke="#cf2d2a" stroke-width="2.5"/><rect x="24" y="68" width="22" height="7" rx="2" fill="#2a1f1b"/><line x1="35" y1="75" x2="35" y2="88" stroke="#cf2d2a" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
  chef: {
    name: 'Dango Pin',
    unlockHint: 'Stamp: Dango Tower',
    svg: `<svg viewBox="0 0 90 90" class="acc-svg acc-chef"><line x1="16" y1="76" x2="74" y2="14" stroke="#6b5134" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="28" r="13" fill="#f5a9bc" stroke="#2a1f1b" stroke-width="3.5"/><circle cx="45" cy="44" r="13" fill="#faf0df" stroke="#2a1f1b" stroke-width="3.5"/><circle cx="30" cy="60" r="13" fill="#89a870" stroke="#2a1f1b" stroke-width="3.5"/></svg>`,
  },
  crown: {
    name: 'Golden Crest',
    unlockHint: 'Stamp: Koi Carnival',
    svg: `<svg viewBox="0 0 110 70" class="acc-svg acc-crown"><path d="M14 54 L22 18 L44 38 L55 10 L66 38 L88 18 L96 54 Z" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="4" stroke-linejoin="round"/><rect x="14" y="50" width="82" height="10" rx="3" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="3.5"/><circle cx="55" cy="36" r="6" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.5"/><circle cx="33" cy="46" r="3.5" fill="#faf0df"/><circle cx="77" cy="46" r="3.5" fill="#faf0df"/></svg>`,
  },
};

export const FOOD_QUOTES = [
  'Ooh! Warm dango!',
  'Smells so sweet!',
  'One skewer please!',
  'My tail is wagging!',
  'Best festival ever!',
];

export const IDLE_QUOTES = [
  'Hear those chimes?',
  'Where next?',
  'So many petals!',
  'Explorer time!',
  'Find all 4 stamps!',
  'Ooh, shiny bridge!',
];

const KEY = 'hanamiya_v2';
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        scores: parsed.scores || {},
        equipped: Array.isArray(parsed.equipped) ? parsed.equipped : ['ribbon'],
        seenStory: !!parsed.seenStory,
        darkMode: !!parsed.darkMode,
        hanabiBest: Number(parsed.hanabiBest) || 0,
      };
    }
    const old = localStorage.getItem('hanamiya');
    if (old) {
      return { scores: JSON.parse(old) || {}, equipped: ['ribbon'], seenStory: false, darkMode: false, hanabiBest: 0 };
    }
  } catch {}
  return { scores: {}, equipped: ['ribbon'], seenStory: false, darkMode: false, hanabiBest: 0 };
}

export const state = load();

export function applyTheme() {
  document.body?.classList.toggle('dark-theme', !!state.darkMode);
}

export function setDarkMode(on) {
  state.darkMode = !!on;
  applyTheme();
  persist();
  window.dispatchEvent(new CustomEvent('hanamiya-theme', { detail: state.darkMode }));
}

export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

export function totalStars() {
  return Object.values(state.scores).flatMap(Object.values).reduce((a, b) => a + b, 0);
}

export function nextLevel(k) {
  return Math.min(5, Object.keys(state.scores[k] || {}).length + 1);
}

export function stampCount() {
  return Object.keys(GAMES).filter(k => Object.keys(state.scores[k] || {}).length > 0).length;
}

export function hasStamp(k) {
  return Object.keys(state.scores[k] || {}).length > 0;
}

export function unlockedAccessories() {
  const list = ['ribbon'];
  Object.entries(GAMES).forEach(([k, g]) => {
    if (hasStamp(k)) list.push(g.accessory);
  });
  return list;
}

export function recordWin(key, lv, stars) {
  const before = stampCount();
  (state.scores[key] ||= {})[lv] = Math.max(1, Math.min(3, stars), state.scores[key][lv] || 0);
  const acc = GAMES[key]?.accessory;
  let newAccessory = null;
  if (acc && !state.equipped.includes(acc) && Object.keys(state.scores[key]).length === 1) {
    state.equipped.push(acc);
    newAccessory = acc;
  }
  persist();
  return {
    stars: state.scores[key][lv],
    newStamp: before < stampCount(),
    newAccessory,
    becameExplorer: before < 4 && stampCount() === 4,
  };
}

export function toggleAccessory(id) {
  if (!unlockedAccessories().includes(id)) return;
  const idx = state.equipped.indexOf(id);
  if (idx >= 0) state.equipped.splice(idx, 1);
  else state.equipped.push(id);
  persist();
}

export function renderAccessoriesMarkup() {
  return state.equipped
    .filter(id => ACCESSORIES[id])
    .map(id => ACCESSORIES[id].svg)
    .join('');
}

export function resetProgress() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem('hanamiya');
  } catch {}
  state.scores = {};
  state.equipped = ['ribbon'];
  state.seenStory = false;
  state.hanabiBest = 0;
}
