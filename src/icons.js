// Bespoke woodblock-styled SVG icons strictly in our vermilion, washi cream, sumi ink & gold palette.

export const GAME_ICONS = {
  catch: `
    <svg viewBox="0 0 64 64" class="g-icon" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#faf0df" stroke="#2a1f1b" stroke-width="3"/>
      <path d="M12 41 Q32 10 52 41 L32 49 Z" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M18 39 Q32 19 46 39 L32 45 Z" fill="#faf0df" opacity="0.28"/>
      <path d="M32 49 L20 26 M32 49 L32 21 M32 49 L44 26" stroke="#f3cb6e" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M22 14 C18 19 18 23 22 25 L23 22 L25 25 C28 22 27 17 22 14Z" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="1.5"/>
      <path d="M46 15 C42 20 43 24 46 25 L47 22 L49 24 C51 21 50 17 46 15Z" fill="#ffccd6" stroke="#2a1f1b" stroke-width="1.4"/>
    </svg>`,
  lantern: `
    <svg viewBox="0 0 64 64" class="g-icon" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#2a1f1b" stroke="#f3cb6e" stroke-width="3"/>
      <circle cx="32" cy="32" r="19" fill="#f3cb6e" opacity="0.24"/>
      <line x1="32" y1="7" x2="32" y2="15" stroke="#f3cb6e" stroke-width="2.6"/>
      <rect x="23" y="14" width="18" height="5" rx="2" fill="#f3cb6e"/>
      <ellipse cx="32" cy="32" rx="14" ry="16" fill="#cf2d2a" stroke="#faf0df" stroke-width="2.2"/>
      <ellipse cx="32" cy="32" rx="7" ry="14" fill="#f3cb6e" opacity="0.55"/>
      <path d="M19 26 Q32 30 45 26 M19 38 Q32 42 45 38" fill="none" stroke="#2a1f1b" stroke-width="1.6"/>
      <rect x="24" y="46" width="16" height="5" rx="2" fill="#f3cb6e"/>
      <line x1="32" y1="51" x2="32" y2="57" stroke="#f3cb6e" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
  dango: `
    <svg viewBox="0 0 64 64" class="g-icon" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#faf0df" stroke="#2a1f1b" stroke-width="3"/>
      <ellipse cx="32" cy="49" rx="20" ry="6" fill="#cf2d2a" stroke="#2a1f1b" stroke-width="2.4"/>
      <line x1="16" y1="44" x2="48" y2="12" stroke="#6c5138" stroke-width="4" stroke-linecap="round"/>
      <circle cx="40" cy="20" r="8.5" fill="#f6b3c2" stroke="#2a1f1b" stroke-width="2.4"/>
      <circle cx="31" cy="29" r="8.5" fill="#fffaf0" stroke="#2a1f1b" stroke-width="2.4"/>
      <circle cx="22" cy="38" r="8.5" fill="#7d9868" stroke="#2a1f1b" stroke-width="2.4"/>
      <circle cx="37" cy="17" r="2.2" fill="#fff" opacity="0.8"/>
      <circle cx="28" cy="26" r="2.2" fill="#fff" opacity="0.85"/>
    </svg>`,
  koi: `
    <svg viewBox="0 0 64 64" class="g-icon" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#234e5a" stroke="#2a1f1b" stroke-width="3"/>
      <path d="M12 36 Q22 28 32 36 T52 36" fill="none" stroke="#faf0df" stroke-width="2" opacity="0.38" stroke-linecap="round"/>
      <path d="M14 44 Q24 38 34 44 T50 44" fill="none" stroke="#f3cb6e" stroke-width="1.8" opacity="0.45" stroke-linecap="round"/>
      <path d="M18 32 C22 18 38 16 48 25 C44 35 32 42 18 32Z" fill="#faf0df" stroke="#2a1f1b" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M30 21 C36 20 42 22 45 26 C40 30 34 30 30 26Z" fill="#cf2d2a"/>
      <path d="M18 32 L10 24 L12 32 L10 40 Z" fill="#f3cb6e" stroke="#2a1f1b" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="42" cy="26" r="2.2" fill="#2a1f1b"/>
    </svg>`,
};

export const UI_ICONS = {
  musicOn: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M9 17.5V6l11-2v11.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.8" fill="currentColor"/><circle cx="17.5" cy="15.5" r="2.8" fill="currentColor"/></svg>`,
  musicOff: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M9 17.5V6l11-2v11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.42"/><circle cx="6.5" cy="17.5" r="2.6" fill="currentColor" opacity="0.42"/><circle cx="17.5" cy="15.5" r="2.6" fill="currentColor" opacity="0.42"/><line x1="3" y1="3" x2="21" y2="21" stroke="#cf2d2a" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor" opacity="0.45"/><line x1="16" y1="9" x2="21" y2="15" stroke="#cf2d2a" stroke-width="2.4" stroke-linecap="round"/><line x1="21" y1="9" x2="16" y2="15" stroke="#cf2d2a" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  full: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5V4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" fill="currentColor"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  hanabi: `<svg viewBox="0 0 24 24" class="u-ico" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};
