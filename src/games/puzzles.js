import { sfx, perfectSfx, oopsSfx } from '../audio.js';

export function lanterns(el, level, done) {
  const count = level <= 2 ? 4 : level <= 4 ? 5 : 6;
  const CRESTS = [
    { ch: '花', col: '#cf2d2a', f: 523.25 },
    { ch: '月', col: '#d99a2b', f: 587.33 },
    { ch: '波', col: '#2f6573', f: 659.25 },
    { ch: '風', col: '#5e7354', f: 783.99 },
    { ch: '火', col: '#b53a2a', f: 880.00 },
    { ch: '鈴', col: '#7a4558', f: 1046.50 },
  ].slice(0, count);

  const goal = 3 + level;
  const gap = Math.max(360, 620 - level * 52);
  const seq = [];
  let at = 0;
  let round = 0;
  let charms = 3;
  let score = 0;
  let busy = true;
  let turnStart = 0;
  let ended = false;
  let disposed = false;
  const timers = [];

  el.innerHTML = `
    <div class="panel lantern-panel">
      <div class="puzzle-head">
        <h2>Lantern Master</h2>
        <div class="charms" aria-label="Festival Charms"></div>
      </div>
      <p class="puzzle-status"></p>
      <div class="lantern-row">
        ${CRESTS.map((c, i) => `
          <button type="button" class="lamp" data-i="${i}" aria-label="Lantern ${c.ch}" style="--lc:${c.col};--d:${(i * -0.45).toFixed(2)}s">
            <i>${c.ch}</i>
          </button>
        `).join('')}
      </div>
      <div class="puzzle-foot">
        <span id="l-score">Score 0</span>
        <span id="l-round">Round 1 / ${goal}</span>
      </div>
    </div>
  `;

  const lamps = [...el.querySelectorAll('.lamp')];
  const status = el.querySelector('.puzzle-status');
  const charmsEl = el.querySelector('.charms');
  const scoreEl = el.querySelector('#l-score');
  const roundEl = el.querySelector('#l-round');

  const renderMeta = () => {
    charmsEl.innerHTML = Array.from({ length: 3 }, (_, i) =>
      `<span class="${i < charms ? 'charm on' : 'charm'}">❤</span>`
    ).join('');
    scoreEl.textContent = `Score ${score}`;
    roundEl.textContent = `Round ${Math.min(goal, round + 1)} / ${goal}`;
  };

  const later = (fn, ms) => {
    const id = setTimeout(() => { if (!disposed) fn(); }, ms);
    timers.push(id);
  };

  const flash = (i, dur = 330) => {
    lamps[i].classList.add('on');
    sfx(CRESTS[i].f);
    later(() => lamps[i].classList.remove('on'), dur);
  };

  const replaySequence = (msg) => {
    busy = true;
    at = 0;
    status.textContent = msg;
    seq.forEach((i, k) => later(() => flash(i), 550 + k * gap));
    later(() => {
      busy = false;
      turnStart = performance.now();
      status.textContent = 'Your turn! Tap the crests in order.';
    }, 550 + seq.length * gap);
  };

  const nextRound = () => {
    seq.push(Math.floor(Math.random() * count));
    renderMeta();
    replaySequence(`Watch closely · ${seq.length} chime${seq.length > 1 ? 's' : ''}`);
  };

  lamps.forEach((btn, i) => {
    btn.onclick = () => {
      if (busy || ended) return;
      flash(i, 240);
      if (seq[at] !== i) {
        charms--;
        oopsSfx();
        renderMeta();
        if (charms <= 0) {
          ended = true;
          status.textContent = 'All charms used — try again!';
          later(() => done(false, score, 0), 500);
        } else {
          replaySequence(`Oops! ${charms} charm${charms > 1 ? 's' : ''} left — watch again!`);
        }
        return;
      }

      const speed = Math.max(0, 1200 - (performance.now() - turnStart));
      score += 10 + Math.round(speed / 120);
      turnStart = performance.now();
      at++;
      renderMeta();

      if (at === seq.length) {
        busy = true;
        round++;
        score += 25;
        perfectSfx();
        renderMeta();
        if (round === goal) {
          ended = true;
          status.textContent = 'Lantern Master! Brilliant rhythm!';
          later(() => done(true, score, charms), 620);
        } else {
          status.textContent = 'Lovely! Next lantern lit…';
          later(nextRound, 650);
        }
      }
    };
  });

  renderMeta();
  nextRound();
  return () => { disposed = true; ended = true; timers.forEach(clearTimeout); };
}

export function koi(el, level, done) {
  const N = 4 + Math.min(level - 1, 2);
  const turn = m => ((m << 1) | (m >> 3)) & 15;
  const cells = Array.from({ length: N * N }, () => [5, 3, 10, 6][Math.floor(Math.random() * 4)]);

  // Carve a guaranteed solvable path from left col to right col
  let y = Math.floor(Math.random() * N), x = 0, from = 8, vertical = false;
  const start = y * N;
  const path = [];
  while (x < N) {
    let to = 2, ny = y;
    if (!vertical && Math.random() < 0.5) {
      const d = Math.random() < 0.5 ? -1 : 1;
      if (y + d >= 0 && y + d < N) { to = d < 0 ? 1 : 4; ny = y + d; }
    }
    cells[y * N + x] = from | to;
    path.push(y * N + x);
    if (to === 2) { x++; from = 8; vertical = false; }
    else { y = ny; from = to === 1 ? 4 : 1; vertical = true; }
  }
  const exit = y * N + N - 1;

  // Place 1–2 bonus lotus pearls on interior path tiles
  const innerPath = path.slice(1, -1);
  const lotus = new Set();
  if (innerPath.length >= 2) {
    lotus.add(innerPath[Math.floor(innerPath.length * 0.4)]);
    if (level >= 2 && innerPath.length >= 4) lotus.add(innerPath[Math.floor(innerPath.length * 0.78)]);
  }

  // Scramble tiles along the guaranteed path
  let need = 0;
  path.forEach(i => {
    const r = 1 + Math.floor(Math.random() * 3);
    for (let k = 0; k < r; k++) cells[i] = turn(cells[i]);
    need += 4 - r;
  });

  let moves = need + Math.max(5, 11 - level);
  const startMoves = moves;
  let over = false;
  let swimming = false;
  const startRow = Math.floor(start / N);
  const exitRow = Math.floor(exit / N);

  el.innerHTML = `
    <div class="panel koi-panel">
      <div class="puzzle-head">
        <h2>Koi Carnival</h2>
        <span class="koi-moves" id="k-moves">Moves ${moves}</span>
      </div>
      <p class="puzzle-status" id="k-status"></p>
      <div class="koi-stage">
        <div class="koi-grid" style="--n:${N}"></div>
        <div class="koi-fish" id="koi-fish" hidden>🐟</div>
      </div>
      <div class="puzzle-foot">
        <span id="k-lotus"></span>
        <span>Row ${startRow + 1} → Row ${exitRow + 1}</span>
      </div>
    </div>
  `;

  const grid = el.querySelector('.koi-grid');
  const movesEl = el.querySelector('#k-moves');
  const statusEl = el.querySelector('#k-status');
  const lotusEl = el.querySelector('#k-lotus');
  const fishEl = el.querySelector('#koi-fish');

  const computeWet = () => {
    const wet = new Set();
    const prev = new Map();
    const q = (cells[start] & 8) ? [start] : [];
    while (q.length) {
      const i = q.shift();
      if (wet.has(i)) continue;
      wet.add(i);
      [[1, -N, 4, i >= N], [2, 1, 8, i % N < N - 1], [4, N, 1, i < N * N - N], [8, -1, 2, i % N > 0]].forEach(([b, d, o, ok]) => {
        const next = i + d;
        if (ok && !wet.has(next) && (cells[i] & b) && (cells[next] & o)) {
          if (!prev.has(next)) prev.set(next, i);
          q.push(next);
        }
      });
    }
    return { wet, prev };
  };

  const swimPath = (route, onFinish) => {
    swimming = true;
    fishEl.hidden = false;
    statusEl.textContent = 'Splash! Watch the koi swim home!';
    const stageRect = el.querySelector('.koi-stage').getBoundingClientRect();
    let idx = 0;

    const hop = () => {
      if (over && idx >= route.length) return;
      const cellEl = grid.children[route[idx]];
      if (!cellEl) return onFinish();
      const r = cellEl.getBoundingClientRect();
      fishEl.style.left = `${r.left - stageRect.left + r.width / 2}px`;
      fishEl.style.top = `${r.top - stageRect.top + r.height / 2}px`;
      if (lotus.has(route[idx])) {
        perfectSfx();
        cellEl.classList.add('pearl-pop');
      } else {
        sfx(500 + idx * 35);
      }
      idx++;
      if (idx < route.length) setTimeout(hop, 190);
      else setTimeout(onFinish, 360);
    };
    hop();
  };

  const draw = () => {
    const { wet, prev } = computeWet();
    const litLotus = [...lotus].filter(i => wet.has(i)).length;
    movesEl.textContent = `Moves ${moves}`;
    lotusEl.textContent = lotus.size ? `Lotus ${litusCount(litLotus, lotus.size)}` : 'Bonus: Quick clear!';

    grid.replaceChildren(...cells.map((m, i) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.className = 'tile' + (wet.has(i) ? ' wet' : '') + (i === start ? ' is-start' : '') + (i === exit ? ' is-exit' : '');
      t.setAttribute('aria-label', `Turn tile ${i + 1}`);
      t.innerHTML = '<i></i>' +
        [0, 1, 2, 3].filter(d => (m >> d) & 1).map(d => `<i class="d${d}"></i>`).join('') +
        (lotus.has(i) ? `<span class="lotus ${wet.has(i) ? 'lit' : ''}">🪷</span>` : '') +
        (i === start ? `<span class="gate gate-l">IN</span>` : '') +
        (i === exit ? `<span class="gate gate-r">OUT</span>` : '');
      t.onclick = () => {
        if (over || swimming) return;
        cells[i] = turn(cells[i]);
        moves--;
        sfx(470);
        draw();
      };
      return t;
    }));

    const won = wet.has(exit) && !!(cells[exit] & 2);
    if (!over && won) {
      over = true;
      // Reconstruct winning shortest route for the koi swim finale!
      const route = [];
      let cur = exit;
      while (cur !== undefined) {
        route.unshift(cur);
        if (cur === start) break;
        cur = prev.get(cur);
      }
      const stars = (moves >= Math.floor(startMoves * 0.3) || litLotus === lotus.size) ? 3 : moves >= 2 ? 2 : 1;
      const score = 100 + moves * 15 + litLotus * 40;
      setTimeout(() => swimPath(route, () => done(true, score, stars)), 180);
    } else if (!over && moves <= 0) {
      over = true;
      oopsSfx();
      statusEl.textContent = 'Out of moves — try another route!';
      setTimeout(() => done(false, litLotus * 25, 0), 650);
    } else if (!over) {
      statusEl.textContent = `Connect the stream from left row ${startRow + 1} to right row ${exitRow + 1}.`;
    }
  };

  const litusCount = (a, b) => `${a} / ${b}`;
  draw();
  return () => { over = true; };
}
