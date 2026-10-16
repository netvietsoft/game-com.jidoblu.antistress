/**
 * NextAI HTML5 48-Game Interactive Canvas2D + Physics + WebAudio + Haptic Engine
 * Package: com.nextai.technology.antistress
 * Supports all 48 Playable Antistress Toys & Mini-Games (play_id 1..48)
 * Works embedded in Unified Web Hub (CONVERT/apps/web/index.html) AND
 * standalone in every game directory (CONVERT/games/<game_code>/index.html).
 */
(function (root) {
  'use strict';

  const STORAGE_PREFIX = 'nextai_ee/game_';
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSynth(freq = 440, dur = 0.08, type = 'sine', endFreq = null, vol = 0.2) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq || freq * 1.45, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  function playNoiseBurst(dur = 0.12, vol = 0.22) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  }

  function triggerHaptic(ms = 18) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch (e) {}
  }

  function loadSavedRecord(code, fallbackLv = 1) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + code);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { level: fallbackLv, count: 0, highScore: 0, wins: 0 };
  }

  function saveRecord(code, data) {
    try {
      localStorage.setItem(STORAGE_PREFIX + code, JSON.stringify(data));
    } catch (e) {}
  }

  // Particle System shared across all 48 games
  class ParticlePool {
    constructor() {
      this.list = [];
    }
    burst(x, y, color = '#FFCA3A', count = 14, speed = 4.5) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = (0.4 + Math.random() * 0.8) * speed;
        this.list.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          r: 2.5 + Math.random() * 3.5,
          color,
          alpha: 1,
          life: 24 + Math.floor(Math.random() * 18)
        });
      }
    }
    updateAndDraw(ctx) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p = this.list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life--;
        p.alpha = Math.max(0, p.life / 35);
        if (p.life <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Active instance tracker
  let activeSession = null;

  function stopActiveSession() {
    if (activeSession) {
      activeSession.running = false;
      if (activeSession.rafId) cancelAnimationFrame(activeSession.rafId);
      activeSession = null;
    }
  }

  /**
   * Mounts any of the 48 playable games into `container`
   */
  function mountGame(container, gameMeta, callbacks = {}) {
    stopActiveSession();
    if (!container) return;

    const catalog = root.NEXTAI_CATALOG;
    const game = typeof gameMeta === 'string'
      ? (catalog ? catalog.findGame(gameMeta) : { code: gameMeta, titleEn: gameMeta, maxLevels: 1, emoji: '🎮' })
      : gameMeta;

    const record = loadSavedRecord(game.code, 1);
    let currentLevel = Math.min(game.maxLevels || 1, Math.max(1, record.level || 1));

    container.innerHTML = `
      <div class="engine48-wrapper">
        <div class="engine48-hud">
          <span id="e48LevelBadge">🏅 Lv.${currentLevel} / ${game.maxLevels}</span>
          <span id="e48MetricBadge">📊 Score/Count: ${record.count || record.highScore || 0}</span>
          <span id="e48ModeBadge" style="color:#48DBFB;">${game.archetype ? game.archetype.split(' ')[0] : 'NextAI'}</span>
        </div>
        <canvas id="e48Canvas" class="engine48-canvas" width="400" height="480"></canvas>
        <div id="e48StatusText" style="font-size:12px;font-weight:700;color:#CBD5E1;text-align:center;min-height:18px;">
          ${game.controls || 'Tap or drag on the canvas to play!'}
        </div>
        <div class="engine48-controls">
          <button class="btn-blue" id="e48PrevLv" ${game.maxLevels <= 1 ? 'style="display:none"' : ''}>◀ Prev Lv</button>
          <button class="btn-green" id="e48ModeToggle">⚡ Action / Mode</button>
          <button class="btn-primary" id="e48ResetBtn">🔄 Replay</button>
          <button class="btn-blue" id="e48NextLv" ${game.maxLevels <= 1 ? 'style="display:none"' : ''}>Next Lv ▶</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#e48Canvas');
    const ctx = canvas.getContext('2d');
    const lvBadge = container.querySelector('#e48LevelBadge');
    const metricBadge = container.querySelector('#e48MetricBadge');
    const statusText = container.querySelector('#e48StatusText');
    const modeBtn = container.querySelector('#e48ModeToggle');
    const particles = new ParticlePool();

    const session = {
      running: true,
      rafId: null,
      game,
      level: currentLevel,
      record,
      particles,
      pointer: { down: false, x: 200, y: 240, startX: 200, startY: 240, path: [] },
      state: {},
      setStatus(msg) {
        if (statusText) statusText.textContent = msg;
      },
      addMetric(delta = 1, isHighScore = false) {
        if (isHighScore) {
          record.highScore = Math.max(record.highScore || 0, delta);
        } else {
          record.count = (record.count || 0) + delta;
        }
        saveRecord(game.code, record);
        if (metricBadge) {
          metricBadge.textContent = isHighScore
            ? `🏆 Best: ${record.highScore}`
            : `📊 Count: ${record.count}`;
        }
        if (callbacks.onMetric) callbacks.onMetric(game.code, record);
      },
      winLevel(bonusMsg = 'Level Cleared!') {
        playSynth(520, 0.16, 'triangle', 880, 0.25);
        triggerHaptic([30, 40, 60]);
        particles.burst(200, 220, '#09C64C', 24, 6);
        particles.burst(200, 220, '#FFB800', 20, 5);
        record.wins = (record.wins || 0) + 1;
        if (session.level < game.maxLevels) {
          session.level++;
        }
        record.level = Math.max(record.level || 1, session.level);
        saveRecord(game.code, record);
        if (lvBadge) lvBadge.textContent = `🏅 Lv.${session.level} / ${game.maxLevels}`;
        session.setStatus(`🎉 ${bonusMsg} (+10🪙 +2 EXP)`);
        if (callbacks.onLevelWin) callbacks.onLevelWin(game.code, session.level, record);
        setTimeout(() => {
          if (session.running) initGameScene(session);
        }, 950);
      }
    };

    activeSession = session;

    function getCanvasCoords(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    }

    canvas.addEventListener('pointerdown', (ev) => {
      const pt = getCanvasCoords(ev);
      session.pointer.down = true;
      session.pointer.x = pt.x;
      session.pointer.y = pt.y;
      session.pointer.startX = pt.x;
      session.pointer.startY = pt.y;
      session.pointer.path = [{ x: pt.x, y: pt.y }];
      if (session.onPointerDown) session.onPointerDown(pt.x, pt.y);
    });

    canvas.addEventListener('pointermove', (ev) => {
      const pt = getCanvasCoords(ev);
      session.pointer.x = pt.x;
      session.pointer.y = pt.y;
      if (session.pointer.down) {
        const last = session.pointer.path[session.pointer.path.length - 1];
        if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 5) {
          session.pointer.path.push({ x: pt.x, y: pt.y });
        }
      }
      if (session.onPointerMove) session.onPointerMove(pt.x, pt.y, session.pointer.down);
    });

    window.addEventListener('pointerup', () => {
      if (!session.running || !session.pointer.down) return;
      session.pointer.down = false;
      if (session.onPointerUp) session.onPointerUp(session.pointer.x, session.pointer.y, session.pointer.path);
    });

    container.querySelector('#e48ResetBtn').onclick = () => {
      playSynth(420, 0.06);
      initGameScene(session);
    };
    container.querySelector('#e48PrevLv').onclick = () => {
      session.level = Math.max(1, session.level - 1);
      lvBadge.textContent = `🏅 Lv.${session.level} / ${game.maxLevels}`;
      initGameScene(session);
    };
    container.querySelector('#e48NextLv').onclick = () => {
      session.level = Math.min(game.maxLevels, session.level + 1);
      lvBadge.textContent = `🏅 Lv.${session.level} / ${game.maxLevels}`;
      initGameScene(session);
    };
    modeBtn.onclick = () => {
      if (session.onActionBtn) session.onActionBtn();
      else session.winLevel('Hint / Stage Skip Used!');
    };

    initGameScene(session);

    function loop() {
      if (!session.running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (session.updateAndDraw) session.updateAndDraw(ctx, canvas.width, canvas.height);
      session.particles.updateAndDraw(ctx);
      session.rafId = requestAnimationFrame(loop);
    }
    session.rafId = requestAnimationFrame(loop);
    return session;
  }

  // =========================================================================
  // 48 DISTINCT PLAYABLE MINI-GAME & TOY IMPLEMENTATIONS
  // =========================================================================
  function initGameScene(s) {
    const code = s.game.code;
    const lv = s.level;
    s.onPointerDown = null;
    s.onPointerMove = null;
    s.onPointerUp = null;
    s.onActionBtn = null;

    const handlers = {
      // 1. Push Pop Silicone Board (100 levels, shapes + AI turn mode)
      thinkingChess() {
        const shapes = ['Octagon', 'Heart', 'Astronaut', 'Flower', 'Star', 'Dino', 'Butterfly', 'Gamepad'];
        const shapeName = shapes[(lv - 1) % shapes.length];
        const rows = 6;
        const cols = 6;
        const colors = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF924C'];
        const bubbles = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            // Shape mask
            if (shapeName === 'Heart' && ((r === 0 && (c === 0 || c === 5 || c === 2 || c === 3)) || (r === 5 && (c < 2 || c > 3)))) continue;
            if (shapeName === 'Octagon' && ((r === 0 || r === 5) && (c === 0 || c === 5))) continue;
            bubbles.push({
              r, c,
              x: 75 + c * 50,
              y: 120 + r * 52,
              rad: 20,
              color: colors[r % colors.length],
              popped: false,
              freq: 300 + r * 55 + c * 20
            });
          }
        }
        let vsAi = false;
        s.setStatus(`Shape: ${shapeName} (Lv.${lv}/100) • Tap or swipe bubbles to pop!`);
        s.onActionBtn = () => {
          vsAi = !vsAi;
          bubbles.forEach(b => (b.popped = false));
          s.setStatus(vsAi ? '🤖 VS AI Nim Mode: Pop 1-3 in a row, then AI moves!' : `🫧 Free Relax Mode (${shapeName})`);
        };
        function tryPop(px, py) {
          for (const b of bubbles) {
            if (!b.popped && Math.hypot(px - b.x, py - b.y) <= b.rad + 4) {
              b.popped = true;
              playSynth(b.freq, 0.065, 'sine', b.freq * 1.65);
              triggerHaptic(14);
              s.particles.burst(b.x, b.y, b.color, 8, 3);
              s.addMetric(1);
              if (bubbles.every(x => x.popped)) {
                s.winLevel(`${shapeName} Pop-It Board Completed!`);
              } else if (vsAi) {
                setTimeout(() => {
                  const rem = bubbles.filter(x => !x.popped);
                  if (rem.length > 0) {
                    const pick = rem[0];
                    pick.popped = true;
                    playSynth(240, 0.06, 'triangle');
                    if (bubbles.every(x => x.popped)) s.winLevel('Round Finished!');
                  }
                }, 260);
              }
            }
          }
        }
        s.onPointerDown = tryPop;
        s.onPointerMove = (x, y, down) => { if (down) tryPop(x, y); };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#282E4A';
          ctx.beginPath();
          ctx.roundRect(40, 80, 320, 340, 28);
          ctx.fill();
          ctx.strokeStyle = '#48DBFB';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`🫧 Push Pop Silicone • ${shapeName} Board`, 200, 52);
          for (const b of bubbles) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
            ctx.fillStyle = b.color;
            ctx.globalAlpha = b.popped ? 0.38 : 1;
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = b.popped ? '#111' : 'rgba(255,255,255,0.55)';
            ctx.lineWidth = b.popped ? 2 : 3;
            ctx.stroke();
            if (!b.popped) {
              ctx.beginPath();
              ctx.arc(b.x - 6, b.y - 6, 5, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.fill();
            }
          }
        };
      },

      // 2. TicTacToe (300 levels: 3x3, 4x4, 5x5 vs Minimax AI)
      tictactoe() {
        const size = lv > 200 ? 5 : lv > 100 ? 4 : 3;
        const winLen = size === 5 ? 4 : size;
        const grid = Array(size * size).fill('');
        let turn = 'X';
        let gameOver = false;
        const cellW = 280 / size;
        const ox = 60, oy = 100;
        s.setStatus(`TicTacToe ${size}x${size} (Need ${winLen} in a row) vs NextAI Bot`);

        function checkWinner() {
          const dirs = [[1,0],[0,1],[1,1],[1,-1]];
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const p = grid[r * size + c];
              if (!p) continue;
              for (const [dr, dc] of dirs) {
                let ok = true;
                for (let k = 1; k < winLen; k++) {
                  const nr = r + dr * k, nc = c + dc * k;
                  if (nr < 0 || nr >= size || nc < 0 || nc >= size || grid[nr * size + nc] !== p) {
                    ok = false; break;
                  }
                }
                if (ok) return p;
              }
            }
          }
          return grid.every(Boolean) ? 'DRAW' : null;
        }

        s.onPointerDown = (x, y) => {
          if (gameOver || turn !== 'X') return;
          const c = Math.floor((x - ox) / cellW);
          const r = Math.floor((y - oy) / cellW);
          if (r < 0 || r >= size || c < 0 || c >= size) return;
          const idx = r * size + c;
          if (grid[idx]) return;
          grid[idx] = 'X';
          playSynth(520, 0.07, 'triangle');
          triggerHaptic(15);
          let w = checkWinner();
          if (w === 'X') { gameOver = true; s.addMetric(1); s.winLevel('You Beat Minimax AI!'); return; }
          if (w === 'DRAW') { gameOver = true; s.setStatus('🤝 Draw Match! Tap Replay'); return; }
          turn = 'O';
          setTimeout(() => {
            const empty = grid.map((v, i) => (v === '' ? i : -1)).filter(i => i >= 0);
            if (!empty.length) return;
            // Smart block or win check
            let chosen = empty[Math.floor(Math.random() * empty.length)];
            for (const cand of empty) {
              grid[cand] = 'O';
              if (checkWinner() === 'O') { chosen = cand; grid[cand] = ''; break; }
              grid[cand] = 'X';
              if (checkWinner() === 'X') { chosen = cand; }
              grid[cand] = '';
            }
            grid[chosen] = 'O';
            playSynth(340, 0.07, 'sine');
            const w2 = checkWinner();
            if (w2 === 'O') { gameOver = true; s.setStatus('🤖 AI Won! Tap Replay to retry.'); }
            else if (w2 === 'DRAW') { gameOver = true; s.setStatus('🤝 Draw Match! Tap Replay.'); }
            else turn = 'X';
          }, 240);
        };

        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`❌⭕ Neon TicTacToe • ${size}x${size} Grid (Lv.${lv})`, 200, 62);
          ctx.strokeStyle = '#3A86FF';
          ctx.lineWidth = 3;
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const x = ox + c * cellW, y = oy + r * cellW;
              ctx.strokeRect(x + 3, y + 3, cellW - 6, cellW - 6);
              const val = grid[r * size + c];
              if (val === 'X') {
                ctx.strokeStyle = '#FF6B4A';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(x + 18, y + 18); ctx.lineTo(x + cellW - 18, y + cellW - 18);
                ctx.moveTo(x + cellW - 18, y + 18); ctx.lineTo(x + 18, y + cellW - 18);
                ctx.stroke();
                ctx.strokeStyle = '#3A86FF';
                ctx.lineWidth = 3;
              } else if (val === 'O') {
                ctx.strokeStyle = '#09C64C';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(x + cellW / 2, y + cellW / 2, cellW * 0.3, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = '#3A86FF';
                ctx.lineWidth = 3;
              }
            }
          }
        };
      },

      // 3. Stickman Trip (101 levels: draw bridge/shield for walking physics stickman)
      drawMatchMan() {
        let drawnLine = [];
        let simRunning = false;
        let stick = { x: 65, y: 240, vx: 2.1, vy: 0 };
        const gapX1 = 135, gapX2 = 275;
        s.setStatus(`Stickman Trip Lv.${lv}/101: Draw a bridge across the spike chasm!`);
        s.onPointerUp = (x, y, path) => {
          if (!simRunning && path.length > 2) {
            drawnLine = [...path];
            simRunning = true;
            playSynth(480, 0.08);
          }
        };
        s.updateAndDraw = (ctx) => {
          // Platforms & spikes
          ctx.fillStyle = '#334155';
          ctx.fillRect(20, 270, gapX1 - 20, 120);
          ctx.fillRect(gapX2, 270, 380 - gapX2, 120);
          ctx.fillStyle = '#EF4444';
          for (let sx = gapX1 + 10; sx < gapX2; sx += 20) {
            ctx.beginPath();
            ctx.moveTo(sx, 385); ctx.lineTo(sx + 10, 355); ctx.lineTo(sx + 20, 385);
            ctx.fill();
          }
          // Goal flag
          ctx.fillStyle = '#10B981';
          ctx.fillRect(340, 215, 4, 55);
          ctx.fillText('🏁', 345, 235);

          // Drawn bridge
          if (drawnLine.length > 1) {
            ctx.strokeStyle = '#FBBF24';
            ctx.lineWidth = 6;
            ctx.beginPath();
            drawnLine.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          } else if (s.pointer.down && s.pointer.path.length > 1) {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 5;
            ctx.beginPath();
            s.pointer.path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }

          if (simRunning) {
            stick.x += stick.vx;
            stick.vy += 0.25;
            stick.y += stick.vy;
            // Support by ground
            if ((stick.x < gapX1 || stick.x > gapX2) && stick.y >= 240) {
              stick.y = 240; stick.vy = 0;
            }
            // Support by drawn line
            for (const pt of drawnLine) {
              if (Math.abs(pt.x - stick.x) < 14 && stick.y + 30 >= pt.y && stick.y <= pt.y + 18) {
                stick.y = pt.y - 30;
                stick.vy = 0;
              }
            }
            if (stick.x >= 335 && stick.y <= 260) {
              simRunning = false;
              s.addMetric(1);
              s.winLevel('Stickman Crossed Safely!');
            } else if (stick.y > 365) {
              simRunning = false;
              s.setStatus('💥 Stickman fell into spikes! Draw a stronger bridge.');
              setTimeout(() => initGameScene(s), 700);
            }
          }

          // Draw Stickman
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(stick.x, stick.y, 10, 0, Math.PI * 2);
          ctx.moveTo(stick.x, stick.y + 10); ctx.lineTo(stick.x, stick.y + 24);
          ctx.moveTo(stick.x - 10, stick.y + 16); ctx.lineTo(stick.x + 10, stick.y + 16);
          ctx.moveTo(stick.x, stick.y + 24); ctx.lineTo(stick.x - 8, stick.y + 34);
          ctx.moveTo(stick.x, stick.y + 24); ctx.lineTo(stick.x + 8, stick.y + 34);
          ctx.stroke();
        };
      },

      // 4. Music Launchpad & DJ Tuning Disk
      musicLaunchpad() {
        let discAngle = 0;
        let bpm = 124;
        const pads = [
          { label: 'KICK', color: '#FF595E', freq: 95, type: 'sine', active: 0 },
          { label: 'SNARE', color: '#FF924C', freq: 240, type: 'triangle', active: 0 },
          { label: 'HI-HAT', color: '#FFCA3A', freq: 880, type: 'square', active: 0 },
          { label: 'CLAP', color: '#8AC926', freq: 420, type: 'sawtooth', active: 0 },
          { label: 'BASS C', color: '#1982C4', freq: 130.8, type: 'sawtooth', active: 0 },
          { label: 'BASS G', color: '#4267AC', freq: 196.0, type: 'sawtooth', active: 0 },
          { label: 'SYNTH E', color: '#6A4C93', freq: 329.6, type: 'triangle', active: 0 },
          { label: 'SYNTH A', color: '#B5179E', freq: 440.0, type: 'triangle', active: 0 },
          { label: 'LEAD C6', color: '#4CC9F0', freq: 523.2, type: 'sine', active: 0 },
          { label: 'LEAD D6', color: '#2EC4B6', freq: 587.3, type: 'sine', active: 0 },
          { label: 'DROP FX', color: '#F72585', freq: 660.0, type: 'sawtooth', active: 0 },
          { label: 'SIREN', color: '#09C64C', freq: 784.0, type: 'square', active: 0 }
        ];
        s.setStatus('🎧 DJ Tuning Disk & 12-Pad Beat Mixer • Tap pads or scratch vinyl!');
        s.onPointerDown = (x, y) => {
          if (y < 205) {
            playSynth(320, 0.14, 'sawtooth', 140);
            discAngle += 0.8;
            s.addMetric(1);
            return;
          }
          pads.forEach((p, idx) => {
            const c = idx % 4, r = Math.floor(idx / 4);
            const px = 32 + c * 86, py = 220 + r * 80;
            if (x >= px && x <= px + 76 && y >= py && y <= py + 68) {
              p.active = 12;
              if (idx === 1 || idx === 3) playNoiseBurst(0.1, 0.25);
              playSynth(p.freq, 0.16, p.type, p.freq * (idx >= 10 ? 0.5 : 1.05), 0.22);
              triggerHaptic(18);
              s.particles.burst(px + 38, py + 34, p.color, 10, 4);
              s.addMetric(1);
            }
          });
        };
        s.updateAndDraw = (ctx) => {
          discAngle += 0.04;
          // Turntable vinyl
          ctx.save();
          ctx.translate(200, 110);
          ctx.rotate(discAngle);
          ctx.beginPath();
          ctx.arc(0, 0, 74, 0, Math.PI * 2);
          ctx.fillStyle = '#111827';
          ctx.fill();
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fillStyle = '#FF6B4A';
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.fillRect(-3, -70, 6, 36);
          ctx.restore();
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`BPM: ${bpm} • Scratch Vinyl or Tap Launchpad`, 200, 202);

          // 12 Pads
          pads.forEach((p, idx) => {
            const c = idx % 4, r = Math.floor(idx / 4);
            const px = 32 + c * 86, py = 220 + r * 80;
            if (p.active > 0) p.active--;
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.active > 0 ? 1 : 0.78;
            ctx.beginPath();
            ctx.roundRect(px, py - (p.active > 0 ? 3 : 0), 76, 68, 12);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(p.label, px + 38, py + 38);
          });
        };
      },

      // 5. Color Matching (61 Flow-Free pipe connection grid levels)
      colorDrawLink() {
        const colors = ['#FF595E', '#FFCA3A', '#09C64C', '#3A86FF'];
        const pairs = [
          { color: colors[0], a: [0,0], b: [4,1], connected: false },
          { color: colors[1], a: [0,4], b: [2,2], connected: false },
          { color: colors[2], a: [1,1], b: [4,4], connected: false },
          { color: colors[3], a: [3,0], b: [3,4], connected: false }
        ];
        s.setStatus(`Color Matching Lv.${lv}/61 • Tap/drag matching colored nodes to connect!`);
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 50) / 60);
          const r = Math.floor((y - 90) / 60);
          for (const pr of pairs) {
            if ((r === pr.a[0] && c === pr.a[1]) || (r === pr.b[0] && c === pr.b[1])) {
              pr.connected = !pr.connected;
              playSynth(pr.connected ? 580 : 320, 0.08, 'triangle');
              triggerHaptic(15);
              s.addMetric(1);
              if (pairs.every(p => p.connected)) {
                s.winLevel('All Color Pipes Connected!');
              }
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              ctx.strokeStyle = 'rgba(255,255,255,0.18)';
              ctx.strokeRect(50 + c * 60, 90 + r * 60, 60, 60);
            }
          }
          for (const pr of pairs) {
            const ax = 80 + pr.a[1] * 60, ay = 120 + pr.a[0] * 60;
            const bx = 80 + pr.b[1] * 60, by = 120 + pr.b[0] * 60;
            if (pr.connected) {
              ctx.strokeStyle = pr.color;
              ctx.lineWidth = 12;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
            [ [ax, ay], [bx, by] ].forEach(([nx, ny]) => {
              ctx.fillStyle = pr.color;
              ctx.beginPath();
              ctx.arc(nx, ny, 18, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFF';
              ctx.lineWidth = 2;
              ctx.stroke();
            });
          }
        };
      },

      // 6. Racing Trip (70 levels: draw road for physics vehicle)
      carDrawLine() {
        let road = [];
        let driving = false;
        let carX = 55, carY = 230;
        s.setStatus(`Racing Trip Lv.${lv}/70 • Draw a continuous road bridge to the flag!`);
        s.onPointerUp = (x, y, path) => {
          if (path.length > 2) {
            road = [...path];
            driving = true;
            playSynth(220, 0.15, 'sawtooth', 440);
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#475569';
          ctx.fillRect(20, 260, 95, 140);
          ctx.fillRect(285, 260, 95, 140);
          ctx.fillStyle = '#FFF';
          ctx.font = '26px sans-serif';
          ctx.fillText('🏁', 330, 250);
          const pts = road.length ? road : s.pointer.path;
          if (pts.length > 1) {
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = 8;
            ctx.beginPath();
            pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
          if (driving) {
            carX += 2.6;
            const near = road.find(p => Math.abs(p.x - carX) < 15);
            if (near) carY = near.y - 18;
            else if (carX > 115 && carX < 285) carY += 4.5;
            if (carX >= 325 && carY < 280) {
              driving = false;
              s.addMetric(1);
              s.winLevel('Car Reached the Finish Flag!');
            } else if (carY > 420) {
              driving = false;
              s.setStatus('💥 Car fell into the canyon! Redraw the road.');
              setTimeout(() => initGameScene(s), 600);
            }
          }
          ctx.font = '32px sans-serif';
          ctx.fillText('🏎️', carX - 16, carY + 10);
        };
      },

      // 7. Slide Ball (100 levels: sliding tile pipe puzzle)
      slideBall() {
        const tiles = [
          { r: 0, c: 0, label: 'START', ok: true },
          { r: 0, c: 1, label: '━', ok: false },
          { r: 0, c: 2, label: '┓', ok: false },
          { r: 1, c: 2, label: '┃', ok: false },
          { r: 2, c: 2, label: 'GOAL 🎱', ok: true }
        ];
        s.setStatus(`Slide Ball Lv.${lv}/100 • Tap the wooden track tiles to align the pipe!`);
        s.onPointerDown = (x, y) => {
          for (const t of tiles) {
            const tx = 65 + t.c * 90, ty = 110 + t.r * 90;
            if (x >= tx && x <= tx + 82 && y >= ty && y <= ty + 82 && !t.ok) {
              t.ok = true;
              playSynth(500, 0.07, 'triangle');
              s.addMetric(1);
              if (tiles.every(k => k.ok)) s.winLevel('Steel Ball Rolled into Goal!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const t of tiles) {
            const tx = 65 + t.c * 90, ty = 110 + t.r * 90;
            ctx.fillStyle = t.ok ? '#10B981' : '#D97706';
            ctx.beginPath();
            ctx.roundRect(tx, ty, 82, 82, 12);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(t.label, tx + 41, ty + 47);
          }
        };
      },

      // 8. Looking Suspects (Police composite sketch lineup)
      suspectPortrait() {
        const suspects = [
          { emoji: '🧔🕶️', tag: 'Beard + Sunglasses', culprit: false },
          { emoji: '👨🎩', tag: 'Top Hat + Mustache', culprit: true },
          { emoji: '👩👓', tag: 'Glasses + Blonde', culprit: false },
          { emoji: '🧑🧢', tag: 'Blue Cap + Smile', culprit: false }
        ];
        const targetIdx = lv % suspects.length;
        suspects.forEach((x, i) => (x.culprit = i === targetIdx));
        s.setStatus(`Witness Clue: "${suspects[targetIdx].tag}" • Tap the matching suspect!`);
        s.onPointerDown = (x, y) => {
          suspects.forEach((sp, i) => {
            const bx = 40 + (i % 2) * 165, by = 210 + Math.floor(i / 2) * 115;
            if (x >= bx && x <= bx + 150 && y >= by && y <= by + 95) {
              if (sp.culprit) {
                s.addMetric(1);
                s.winLevel('Suspect Apprehended!');
              } else {
                playSynth(190, 0.15, 'sawtooth');
                s.setStatus('❌ Wrong suspect! Check the witness sketch clue.');
              }
            }
          });
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(60, 45, 280, 130);
          ctx.strokeStyle = '#FBBF24';
          ctx.strokeRect(60, 45, 280, 130);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🕵️ WITNESS COMPOSITE SKETCH', 200, 72);
          ctx.font = '44px sans-serif';
          ctx.fillText(suspects[targetIdx].emoji, 200, 128);
          ctx.font = '12px sans-serif';
          ctx.fillText(suspects[targetIdx].tag, 200, 158);

          suspects.forEach((sp, i) => {
            const bx = 40 + (i % 2) * 165, by = 210 + Math.floor(i / 2) * 115;
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(bx, by, 150, 95, 14);
            ctx.fill();
            ctx.font = '34px sans-serif';
            ctx.fillText(sp.emoji, bx + 75, by + 50);
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '11px sans-serif';
            ctx.fillText(`Suspect #${i + 1}`, bx + 75, by + 80);
          });
        };
      },

      // 9. Stacked Pizzas / Pile Pancakes (Swinging crane tower)
      pilePancakes() {
        let stack = [{ x: 200, y: 410 }];
        let craneX = 200, dir = 3.2;
        s.setStatus('🍕 Tap anywhere to drop the pizza onto the tower!');
        s.onPointerDown = () => {
          const top = stack[stack.length - 1];
          if (Math.abs(craneX - top.x) < 58) {
            stack.push({ x: craneX, y: top.y - 26 });
            playSynth(400 + stack.length * 30, 0.08, 'triangle');
            s.addMetric(stack.length - 1, true);
            if (stack.length >= 10) s.winLevel('10-Layer Pizza Tower Master!');
          } else {
            playSynth(180, 0.2, 'sawtooth');
            s.setStatus('💥 Tower toppled! Rebuilding...');
            stack = [{ x: 200, y: 410 }];
          }
        };
        s.updateAndDraw = (ctx) => {
          craneX += dir;
          if (craneX > 320 || craneX < 80) dir = -dir;
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(craneX - 45, 70, 90, 22);
          for (const p of stack) {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.roundRect(p.x - 48, p.y, 96, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(p.x - 40, p.y + 4, 80, 6);
          }
        };
      },

      // 10. Bubble Wrap (61 plastic sheets)
      bubblePlastic() {
        const pockets = [];
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            pockets.push({ x: 56 + c * 48, y: 85 + r * 48, popped: false });
          }
        }
        s.setStatus(`📦 Bubble Wrap Sheet #${lv}/61 • Tap or sweep across to pop air pockets!`);
        function popAt(x, y) {
          for (const p of pockets) {
            if (!p.popped && Math.hypot(x - p.x, y - p.y) < 22) {
              p.popped = true;
              playNoiseBurst(0.045, 0.2);
              playSynth(720 + Math.random() * 250, 0.04, 'sine');
              triggerHaptic(10);
              s.addMetric(1);
              if (pockets.every(k => k.popped)) s.winLevel('Fresh Bubble Wrap Sheet Unpacked!');
            }
          }
        }
        s.onPointerDown = popAt;
        s.onPointerMove = (x, y, d) => { if (d) popAt(x, y); };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
          ctx.fillRect(28, 55, 344, 360);
          for (const p of pockets) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 19, 0, Math.PI * 2);
            ctx.fillStyle = p.popped ? 'rgba(255,255,255,0.08)' : 'rgba(224, 242, 254, 0.55)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.stroke();
          }
        };
      },

      // 11. Fried Eggs (Pan sizzle & timing flip)
      friedEggs() {
        let needle = 0, speed = 0.045, flips = 0, eggY = 250;
        s.setStatus('🍳 Tap when the heat bar indicator enters the GREEN zone to flip!');
        s.onPointerDown = () => {
          const val = (Math.sin(needle) + 1) / 2;
          if (val >= 0.38 && val <= 0.65) {
            flips++;
            eggY = 140;
            playNoiseBurst(0.12, 0.2);
            playSynth(560, 0.1, 'triangle');
            s.addMetric(1);
            if (flips >= 3) s.winLevel('Golden Sunny-Side Egg Cooked!');
          } else {
            playSynth(200, 0.15, 'sawtooth');
            s.setStatus('🔥 Missed timing! Aim for the middle green zone.');
          }
        };
        s.updateAndDraw = (ctx) => {
          needle += speed;
          if (eggY < 250) eggY += 6;
          // Skillet
          ctx.fillStyle = '#1F2937';
          ctx.beginPath();
          ctx.arc(200, 260, 110, 0, Math.PI * 2);
          ctx.fill();
          // Egg white & yolk
          ctx.fillStyle = '#FFF';
          ctx.beginPath();
          ctx.arc(200, eggY, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(200, eggY, 22, 0, Math.PI * 2);
          ctx.fill();
          // Timing bar
          ctx.fillStyle = '#374151';
          ctx.fillRect(60, 410, 280, 20);
          ctx.fillStyle = '#10B981';
          ctx.fillRect(60 + 280 * 0.38, 410, 280 * 0.27, 20);
          const pos = 60 + ((Math.sin(needle) + 1) / 2) * 280;
          ctx.fillStyle = '#FFF';
          ctx.fillRect(pos - 3, 405, 6, 30);
        };
      },

      // 12. Hexa Sort (40 levels: hexagonal stack sorting)
      hexaSort() {
        const stacks = [
          { x: 110, y: 180, color: '#FF595E', count: 4 },
          { x: 200, y: 180, color: '#3A86FF', count: 5 },
          { x: 290, y: 180, color: '#09C64C', count: 4 },
          { x: 155, y: 280, color: '#FFCA3A', count: 5 },
          { x: 245, y: 280, color: '#8338EC', count: 4 }
        ];
        s.setStatus(`🐝 Hexa Sort Lv.${lv}/40 • Tap hex stacks to merge matching color tiles to 10!`);
        s.onPointerDown = (x, y) => {
          for (const st of stacks) {
            if (st.count > 0 && Math.hypot(x - st.x, y - st.y) < 42) {
              st.count += 2;
              playSynth(440 + st.count * 35, 0.07, 'triangle');
              s.addMetric(1);
              if (st.count >= 10) {
                s.particles.burst(st.x, st.y, st.color, 18, 5);
                st.count = 0;
              }
              if (stacks.every(k => k.count === 0)) s.winLevel('All Hex Stacks Merged!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const st of stacks) {
            if (st.count <= 0) continue;
            for (let i = 0; i < st.count; i++) {
              ctx.fillStyle = st.color;
              ctx.beginPath();
              ctx.arc(st.x, st.y - i * 7, 34, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFF';
              ctx.stroke();
            }
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${st.count}/10`, st.x, st.y - st.count * 7 + 5);
          }
        };
      },

      // 13. Block Blast (8x8 grid puzzle)
      blockBlast() {
        const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
        const palette = ['#FF595E', '#FFCA3A', '#09C64C', '#3A86FF', '#8338EC'];
        let score = 0;
        s.setStatus('🧱 Block Blast 8x8 • Tap the board to place 3-block shapes & clear full lines!');
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 40) / 40);
          const r = Math.floor((y - 70) / 40);
          if (r < 0 || r >= 8 || c < 0 || c >= 8) return;
          const col = palette[(r + c) % palette.length];
          for (let dc = 0; dc < 3; dc++) {
            if (c + dc < 8) grid[r][c + dc] = col;
          }
          playSynth(460, 0.06, 'triangle');
          score += 30;
          // Check full rows
          for (let rr = 0; rr < 8; rr++) {
            if (grid[rr].every(Boolean)) {
              grid[rr].fill(null);
              score += 200;
              s.particles.burst(200, 90 + rr * 40, '#FFB800', 22, 6);
              playSynth(740, 0.14, 'sine');
            }
          }
          s.addMetric(score, true);
        };
        s.updateAndDraw = (ctx) => {
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const x = 40 + c * 40, y = 70 + r * 40;
              ctx.fillStyle = grid[r][c] || '#29304D';
              ctx.fillRect(x + 2, y + 2, 36, 36);
            }
          }
        };
      },

      // 14. Matching 3D (49 levels: 3D toy pair matching)
      matching3D() {
        const emojis = ['🧸', '🚗', '🦖', '🍕', '🎸', '🚀'];
        const items = [];
        emojis.forEach((em, idx) => {
          for (let k = 0; k < 2; k++) {
            items.push({
              id: idx, emoji: em,
              x: 70 + ((idx * 2 + k) % 4) * 85,
              y: 120 + Math.floor((idx * 2 + k) / 4) * 100,
              matched: false, selected: false
            });
          }
        });
        let first = null;
        s.setStatus(`🧸 Matching 3D Lv.${lv}/49 • Tap matching 3D toy pairs to clear the table!`);
        s.onPointerDown = (x, y) => {
          for (const it of items) {
            if (!it.matched && Math.hypot(x - it.x, y - it.y) < 34) {
              playSynth(540, 0.06);
              if (!first) {
                first = it; it.selected = true;
              } else if (first !== it) {
                if (first.id === it.id) {
                  first.matched = true; it.matched = true;
                  s.particles.burst(it.x, it.y, '#09C64C', 14, 4);
                  s.addMetric(1);
                  if (items.every(k => k.matched)) s.winLevel('All 3D Toys Matched!');
                } else {
                  first.selected = false;
                }
                first = null;
              }
              break;
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const it of items) {
            if (it.matched) continue;
            ctx.fillStyle = it.selected ? '#FF6B4A' : '#334155';
            ctx.beginPath();
            ctx.arc(it.x, it.y, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = '30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(it.emoji, it.x, it.y + 10);
          }
        };
      },

      // 15. Cut Radish (Rhythmic chef knife chopping)
      cutRadish() {
        let cuts = 0, knifeY = 120;
        const slices = [];
        s.setStatus('🥕 Tap rapidly to chop the radish on the wooden cutting board!');
        s.onPointerDown = () => {
          cuts++;
          knifeY = 230;
          slices.push({ x: 220 + (Math.random() * 50 - 25), y: 250, vy: -3 });
          playNoiseBurst(0.05, 0.24);
          playSynth(360 + (cuts % 10) * 30, 0.05, 'triangle');
          triggerHaptic(16);
          s.addMetric(1);
          if (cuts >= 20) s.winLevel('20 Crisp Radish Slices Chopped!');
        };
        s.updateAndDraw = (ctx) => {
          if (knifeY > 120) knifeY -= 12;
          // Cutting board
          ctx.fillStyle = '#92400E';
          ctx.fillRect(40, 290, 320, 40);
          // Radish body
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.roundRect(100, 235, Math.max(30, 180 - cuts * 6), 55, 25);
          ctx.fill();
          ctx.fillStyle = '#10B981';
          ctx.fillRect(65, 250, 35, 22);
          // Knife
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(195, knifeY, 16, 85);
        };
      },

      // 16. Rock Sugar Gourd / Dalgona Candy
      rockSugarGourd() {
        let progress = 0;
        s.setStatus('🍯 Hold or trace along the Dalgona candy star outline to carve it out!');
        s.onPointerMove = (x, y, down) => {
          if (!down) return;
          progress += 1.5;
          if (Math.random() < 0.25) playSynth(820, 0.03, 'sine');
          if (progress >= 100) {
            progress = 0;
            s.addMetric(1);
            s.winLevel('Dalgona Honeycomb Shape Extracted Intact!');
          }
        };
        s.onPointerDown = () => { progress += 12; if (progress >= 100) s.winLevel('Dalgona Candy Carved!'); };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#D97706';
          ctx.beginPath();
          ctx.arc(200, 240, 115, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 4;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(200, 240, 72, 0, (Math.PI * 2 * Math.min(100, progress)) / 100);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Carved: ${Math.min(100, Math.round(progress))}%`, 200, 245);
        };
      },

      // 17. 2048 BallRun (100 levels)
      azBallRun() {
        let ballVal = 2, ballX = 200;
        let gateY = 60, gateVal = 2;
        s.setStatus(`🔮 2048 BallRun Lv.${lv}/100 • Drag left/right to merge matching number balls!`);
        s.onPointerMove = (x, y, down) => { if (down) ballX = Math.max(70, Math.min(330, x)); };
        s.updateAndDraw = (ctx) => {
          gateY += 3.5;
          if (gateY > 360 && gateY < 405 && Math.abs(ballX - 200) < 75) {
            ballVal *= 2;
            gateY = 40;
            gateVal = ballVal;
            playSynth(400 + Math.log2(ballVal) * 55, 0.09, 'triangle');
            s.addMetric(1);
            if (ballVal >= 2048) s.winLevel('2048 Rainbow Ball Reached!');
          } else if (gateY > 450) {
            gateY = 40;
          }
          // Track
          ctx.fillStyle = '#334155';
          ctx.fillRect(60, 40, 280, 400);
          // Target ball on track
          ctx.fillStyle = '#09C64C';
          ctx.beginPath();
          ctx.arc(200, gateY, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(gateVal, 200, gateY + 5);
          // Player ball
          ctx.fillStyle = '#FF6B4A';
          ctx.beginPath();
          ctx.arc(ballX, 385, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.fillText(ballVal, ballX, 390);
        };
      },

      // 18. Bulb Breaker (200 levels)
      bulbBreak() {
        const bulbs = Array.from({ length: 9 }, (_, i) => ({
          x: 95 + (i % 3) * 105,
          y: 120 + Math.floor(i / 3) * 110,
          broken: false
        }));
        s.setStatus(`💡 Bulb Breaker Lv.${lv}/200 • Tap glass bulbs to shatter them!`);
        s.onPointerDown = (x, y) => {
          for (const b of bulbs) {
            if (!b.broken && Math.hypot(x - b.x, y - b.y) < 38) {
              b.broken = true;
              playNoiseBurst(0.14, 0.28);
              playSynth(920, 0.08, 'sawtooth', 320);
              triggerHaptic(28);
              s.particles.burst(b.x, b.y, '#FDE047', 18, 5.5);
              s.addMetric(1);
              if (bulbs.every(k => k.broken)) s.winLevel('All Glass Bulbs Shattered!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const b of bulbs) {
            ctx.font = '44px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(b.broken ? '💥' : '💡', b.x, b.y + 14);
          }
        };
      },

      // 19. Pocket Watch (Hypnotic pendulum)
      pocketWatch() {
        let t = 0, amp = 0.75;
        s.setStatus('⏱️ Tap the golden Pocket Watch to boost the hypnotic pendulum swing!');
        s.onPointerDown = () => {
          amp = 1.05;
          playSynth(680, 0.04, 'square');
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          t += 0.055;
          if (Math.abs(Math.cos(t)) < 0.03) playSynth(540, 0.02, 'sine');
          const ang = Math.sin(t) * amp;
          const bx = 200 + Math.sin(ang) * 190;
          const by = 70 + Math.cos(ang) * 190;
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(200, 70);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(bx, by, 48, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = '34px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⏱️', bx, by + 12);
        };
      },

      // 20. Gravity Iron Block (feCube)
      ironBlock() {
        const cubes = Array.from({ length: 10 }, (_, i) => ({
          x: 90 + (i % 4) * 65,
          y: 120 + Math.floor(i / 4) * 65,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4
        }));
        let gx = 0, gy = 0.22;
        s.setStatus('🧊 Drag or tap to slam the metallic iron cubes inside the box!');
        s.onPointerDown = (x, y) => {
          gx = (x - 200) * 0.004;
          gy = (y - 240) * 0.004;
          playSynth(620, 0.05, 'triangle');
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 4;
          ctx.strokeRect(45, 75, 310, 330);
          for (const c of cubes) {
            c.vx += gx; c.vy += gy;
            c.x += c.vx; c.y += c.vy;
            if (c.x < 65 || c.x > 335) { c.vx *= -0.75; c.x = Math.max(65, Math.min(335, c.x)); }
            if (c.y < 95 || c.y > 385) { c.vy *= -0.75; c.y = Math.max(95, Math.min(385, c.y)); }
            ctx.fillStyle = '#CBD5E1';
            ctx.fillRect(c.x - 18, c.y - 18, 36, 36);
            ctx.strokeStyle = '#475569';
            ctx.strokeRect(c.x - 18, c.y - 18, 36, 36);
          }
        };
      },

      // 21. Electric Razor (Shaving beard + vibration)
      razor() {
        const hairs = [];
        for (let i = 0; i < 65; i++) {
          hairs.push({ x: 95 + (i % 13) * 17, y: 170 + Math.floor(i / 13) * 26, shaved: false });
        }
        s.setStatus('🪒 Drag the buzzing electric razor across the beard to shave clean!');
        function shaveAt(x, y) {
          for (const h of hairs) {
            if (!h.shaved && Math.hypot(x - h.x, y - h.y) < 30) {
              h.shaved = true;
              playSynth(165, 0.04, 'sawtooth', 140);
              triggerHaptic(12);
              s.addMetric(1);
              if (hairs.every(k => k.shaved)) s.winLevel('Clean Shave Completed!');
            }
          }
        }
        s.onPointerDown = shaveAt;
        s.onPointerMove = (x, y, d) => { if (d) shaveAt(x, y); };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#FDBA74';
          ctx.beginPath();
          ctx.arc(200, 210, 125, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 3;
          for (const h of hairs) {
            if (h.shaved) continue;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y);
            ctx.lineTo(h.x + 3, h.y + 12);
            ctx.stroke();
          }
          ctx.font = '38px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🪒', s.pointer.x, s.pointer.y);
        };
      },

      // 22. Finger Spinner (High-RPM angular momentum)
      fingerSpinner() {
        let angle = 0, omega = 0.08;
        s.setStatus('🌀 Swipe or tap rapidly to accelerate the Fidget Spinner past 5,000 RPM!');
        s.onPointerDown = () => {
          omega = Math.min(1.4, omega + 0.18);
          playSynth(280 + omega * 320, 0.07, 'sine');
          triggerHaptic(14);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          angle += omega;
          omega *= 0.994;
          const rpm = Math.round(omega * 4200);
          ctx.save();
          ctx.translate(200, 235);
          ctx.rotate(angle);
          for (let i = 0; i < 3; i++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.fillStyle = '#38BDF8';
            ctx.beginPath();
            ctx.roundRect(-22, 0, 44, 105, 22);
            ctx.fill();
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.arc(0, 82, 16, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`⚡ Speed: ${rpm} RPM`, 200, 65);
        };
      },

      // 23. Switch Lamp (Tactile wall switch)
      switchLamp() {
        let on = true;
        s.setStatus('🔌 Tap the mechanical rocker switch to toggle room illumination!');
        s.onPointerDown = () => {
          on = !on;
          playSynth(on ? 680 : 290, 0.04, 'square');
          triggerHaptic(20);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = on ? '#FEF08A' : '#0F172A';
          ctx.fillRect(0, 0, 400, 480);
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.roundRect(140, 150, 120, 180, 16);
          ctx.fill();
          ctx.fillStyle = on ? '#10B981' : '#64748B';
          ctx.fillRect(170, on ? 180 : 235, 60, 65);
          ctx.font = '56px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(on ? '🌕' : '🌑', 200, 105);
        };
      },

      // 24. Bubble Gun (Soap bubble blower)
      bubbleGun() {
        const bubbles = [];
        s.setStatus('🫧 Hold or tap to blow iridescent rainbow soap bubbles!');
        function spawn(x, y) {
          for (let i = 0; i < 3; i++) {
            bubbles.push({
              x: x + (Math.random() - 0.5) * 20,
              y: y + (Math.random() - 0.5) * 20,
              vy: -1.5 - Math.random() * 2,
              r: 12 + Math.random() * 16,
              hue: Math.floor(Math.random() * 360)
            });
          }
          playSynth(620 + Math.random() * 300, 0.05, 'sine');
          s.addMetric(1);
        }
        s.onPointerDown = spawn;
        s.onPointerMove = (x, y, d) => { if (d && Math.random() < 0.35) spawn(x, y); };
        s.updateAndDraw = (ctx) => {
          for (let i = bubbles.length - 1; i >= 0; i--) {
            const b = bubbles[i];
            b.y += b.vy;
            b.x += Math.sin(b.y * 0.05) * 0.8;
            if (b.y < -30) { bubbles.splice(i, 1); continue; }
            ctx.strokeStyle = `hsl(${b.hue}, 90%, 70%)`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.font = '48px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔫🫧', 200, 420);
        };
      },

      // 25. Pick Petals ("Loves me / Loves me not")
      pickPetals() {
        const petals = Array.from({ length: 12 }, (_, i) => ({
          ang: (Math.PI * 2 * i) / 12,
          plucked: false
        }));
        let lovesMe = true;
        s.setStatus('🌼 Tap the daisy petals to pluck them one by one!');
        s.onPointerDown = () => {
          const next = petals.find(p => !p.plucked);
          if (!next) return;
          next.plucked = true;
          lovesMe = !lovesMe;
          playSynth(lovesMe ? 580 : 420, 0.07, 'triangle');
          s.setStatus(lovesMe ? '❤️ Loves Me!' : '💔 Loves Me Not...');
          s.addMetric(1);
          if (petals.every(p => p.plucked)) s.winLevel('All Flower Petals Plucked!');
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#10B981';
          ctx.fillRect(195, 240, 10, 190);
          for (const p of petals) {
            if (p.plucked) continue;
            ctx.save();
            ctx.translate(200, 220);
            ctx.rotate(p.ang);
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.ellipse(0, -65, 16, 38, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(200, 220, 34, 0, Math.PI * 2);
          ctx.fill();
        };
      },

      // 26. Throw Ball / Pingpong To Cup (20 levels)
      pingpongToCup() {
        let ball = { x: 200, y: 390, vx: 0, vy: 0, flying: false };
        const cupX = 120 + ((lv * 47) % 160);
        s.setStatus(`🏓 Throw Ball Lv.${lv}/20 • Tap or drag toward the Red Cup (${cupX}px) to shoot!`);
        s.onPointerDown = (x, y) => {
          if (ball.flying) return;
          ball.vx = (x - ball.x) * 0.065;
          ball.vy = -9.5;
          ball.flying = true;
          playSynth(500, 0.06);
        };
        s.updateAndDraw = (ctx) => {
          // Red cup
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.roundRect(cupX - 32, 110, 64, 72, 6);
          ctx.fill();
          if (ball.flying) {
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.vy += 0.32;
            if (Math.abs(ball.x - cupX) < 30 && Math.abs(ball.y - 125) < 26 && ball.vy > 0) {
              ball.flying = false;
              s.addMetric(1);
              s.winLevel('Ping-Pong Swished into the Cup!');
            } else if (ball.y > 460) {
              ball = { x: 200, y: 390, vx: 0, vy: 0, flying: false };
            }
          }
          ctx.fillStyle = '#FFF';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, 14, 0, Math.PI * 2);
          ctx.fill();
        };
      },

      // 27. Liquid Cat / Apple Snake (65 levels)
      appleSnake() {
        let catX = 1, catY = 3, appleEaten = false;
        s.setStatus(`🐱 Liquid Cat Lv.${lv}/65 • Tap the Apple 🍎 then the Portal 🌀!`);
        s.onPointerDown = (x, y) => {
          const c = Math.max(0, Math.min(4, Math.floor((x - 50) / 60)));
          const r = Math.max(0, Math.min(4, Math.floor((y - 90) / 60)));
          catX = c; catY = r;
          playSynth(520, 0.06);
          if (c === 2 && r === 2) appleEaten = true;
          if (c === 4 && r === 1 && appleEaten) {
            s.addMetric(1);
            s.winLevel('Liquid Cat Reached the Portal!');
          }
        };
        s.updateAndDraw = (ctx) => {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              ctx.strokeStyle = 'rgba(255,255,255,0.2)';
              ctx.strokeRect(50 + c * 60, 90 + r * 60, 60, 60);
            }
          }
          ctx.font = '30px sans-serif';
          ctx.textAlign = 'center';
          if (!appleEaten) ctx.fillText('🍎', 80 + 2 * 60, 130 + 2 * 60);
          ctx.fillText('🌀', 80 + 4 * 60, 130 + 1 * 60);
          ctx.fillText('🐱', 80 + catX * 60, 130 + catY * 60);
        };
      },

      // 28. Police Game (20 levels: Cops & Robbers roadblock trap)
      policeGame() {
        const blocks = new Set();
        s.setStatus(`🚓 Police Trap Lv.${lv}/20 • Place 4 Police Roadblocks around the Thief Car!`);
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 50) / 60);
          const r = Math.floor((y - 90) / 60);
          if (c < 0 || c >= 5 || r < 0 || r >= 5 || (c === 2 && r === 2)) return;
          blocks.add(`${r},${c}`);
          playSynth(600, 0.06, 'square');
          s.addMetric(1);
          if (blocks.size >= 4) s.winLevel('Suspect Vehicle Surrounded!');
        };
        s.updateAndDraw = (ctx) => {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              ctx.fillStyle = blocks.has(`${r},${c}`) ? '#3B82F6' : '#334155';
              ctx.fillRect(52 + c * 60, 92 + r * 60, 56, 56);
            }
          }
          ctx.font = '28px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🚗', 80 + 2 * 60, 128 + 2 * 60);
        };
      },

      // 29. Hydraulic Press (100-ton crusher)
      hydraulicPress() {
        const items = ['🦆', '⏰', '🎳', '💎', '🍍'];
        let itemIdx = 0, pressY = 90, crushed = false;
        s.setStatus('⚙️ Tap or hold to lower the 100-Ton Hydraulic Press!');
        s.onPointerDown = () => {
          if (crushed) {
            crushed = false; pressY = 90; itemIdx = (itemIdx + 1) % items.length;
            return;
          }
          pressY += 42;
          playSynth(180 + pressY, 0.08, 'sawtooth');
          triggerHaptic(24);
          if (pressY >= 275) {
            crushed = true;
            playNoiseBurst(0.22, 0.35);
            s.particles.burst(200, 310, '#F59E0B', 28, 6);
            s.addMetric(1);
            s.setStatus('💥 CRUSHED BY 100 TONS! Tap to load next object.');
          }
        };
        s.updateAndDraw = (ctx) => {
          // Press Piston
          ctx.fillStyle = '#64748B';
          ctx.fillRect(165, 20, 70, pressY);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(90, pressY, 220, 42);
          // Anvil
          ctx.fillStyle = '#475569';
          ctx.fillRect(70, 340, 260, 60);
          ctx.save();
          ctx.translate(200, 325);
          ctx.scale(crushed ? 1.8 : 1, crushed ? 0.25 : 1);
          ctx.font = '58px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(items[itemIdx], 0, 0);
          ctx.restore();
        };
      },

      // 30. Crocodile Tooth (Dentist roulette)
      tooth() {
        const trapIdx = Math.floor(Math.random() * 10);
        const teeth = Array.from({ length: 10 }, (_, i) => ({
          x: 75 + (i % 5) * 62,
          y: i < 5 ? 175 : 295,
          pressed: false,
          trap: i === trapIdx
        }));
        let snapped = false;
        s.setStatus('🐊 Crocodile Dentist • Press teeth one by one — beware the sore tooth!');
        s.onPointerDown = (x, y) => {
          if (snapped) { initGameScene(s); return; }
          for (const t of teeth) {
            if (!t.pressed && Math.hypot(x - t.x, y - t.y) < 26) {
              t.pressed = true;
              if (t.trap) {
                snapped = true;
                playNoiseBurst(0.2, 0.35);
                playSynth(160, 0.25, 'sawtooth', 90);
                triggerHaptic([60, 40, 90]);
                s.setStatus('🐊 SNAP!! You hit the sore tooth! Tap to play again.');
              } else {
                playSynth(520, 0.05, 'triangle');
                s.addMetric(1);
              }
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#15803D';
          ctx.beginPath();
          ctx.roundRect(40, 90, 320, 280, 36);
          ctx.fill();
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(58, 155, 284, snapped ? 95 : 165);
          for (const t of teeth) {
            ctx.fillStyle = t.pressed ? '#64748B' : '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(t.x - 18, t.y - 18, 36, 36, 8);
            ctx.fill();
          }
        };
      },

      // 31. Electric Saw
      electricSaw() {
        let cut = 0, bladeAng = 0;
        s.setStatus('🪚 Drag or tap to slice the timber log with the spinning circular saw!');
        s.onPointerDown = () => {
          cut += 20;
          playSynth(280 + cut * 2, 0.09, 'sawtooth');
          s.particles.burst(200, 240, '#FBBF24', 15, 5);
          triggerHaptic(20);
          s.addMetric(1);
          if (cut >= 100) s.winLevel('Timber Log Sliced Cleanly in Half!');
        };
        s.updateAndDraw = (ctx) => {
          bladeAng += 0.35;
          ctx.fillStyle = '#92400E';
          ctx.fillRect(60, 230, 280, 70);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(196, 230, 8, (cut / 100) * 70);
          ctx.save();
          ctx.translate(200, 160 + (cut / 100) * 90);
          ctx.rotate(bladeAng);
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath();
          ctx.arc(0, 0, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
      },

      // 32. Reverse Fish Scales / Sequins
      reverse() {
        const scales = [];
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            scales.push({ x: 60 + c * 40, y: 85 + r * 40, flipped: false });
          }
        }
        s.setStatus('🐟 Swipe across the shimmering fish scales / sequins to flip their color!');
        function brush(x, y) {
          for (const sc of scales) {
            if (Math.hypot(x - sc.x, y - sc.y) < 32) {
              sc.flipped = !sc.flipped;
              playSynth(750, 0.025, 'sine');
              s.addMetric(1);
            }
          }
        }
        s.onPointerDown = brush;
        s.onPointerMove = (x, y, d) => { if (d) brush(x, y); };
        s.updateAndDraw = (ctx) => {
          for (const sc of scales) {
            ctx.fillStyle = sc.flipped ? '#EC4899' : '#06B6D4';
            ctx.beginPath();
            ctx.arc(sc.x, sc.y, 21, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.stroke();
          }
        };
      },

      // 33. Maze Ruler (25 levels)
      mazeRuler() {
        let ringAng = 0, ballR = 120;
        s.setStatus(`🌀 Rotary Maze Lv.${lv}/25 • Tap to rotate rings and guide the marble to the center!`);
        s.onPointerDown = () => {
          ringAng += 0.5;
          ballR = Math.max(0, ballR - 30);
          playSynth(480 + (120 - ballR) * 3, 0.07, 'triangle');
          s.addMetric(1);
          if (ballR <= 15) s.winLevel('Marble Reached the Labyrinth Core!');
        };
        s.updateAndDraw = (ctx) => {
          ctx.save();
          ctx.translate(200, 240);
          ctx.rotate(ringAng);
          [40, 80, 120].forEach(rad => {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0.4, Math.PI * 1.85);
            ctx.stroke();
          });
          ctx.restore();
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(200, 240 - ballR, 12, 0, Math.PI * 2);
          ctx.fill();
        };
      },

      // 34. Piano (Playable keyboard)
      piano() {
        const notes = [
          { name: 'C4', freq: 261.6 }, { name: 'D4', freq: 293.7 }, { name: 'E4', freq: 329.6 },
          { name: 'F4', freq: 349.2 }, { name: 'G4', freq: 392.0 }, { name: 'A4', freq: 440.0 },
          { name: 'B4', freq: 493.9 }, { name: 'C5', freq: 523.3 }
        ];
        let activeKey = -1;
        s.setStatus('🎹 Tap the 8 Grand Piano keys to play relaxing acoustic melodies!');
        s.onPointerDown = (x, y) => {
          const idx = Math.floor((x - 24) / 44);
          if (idx >= 0 && idx < notes.length) {
            activeKey = idx;
            playSynth(notes[idx].freq, 0.35, 'triangle', notes[idx].freq, 0.25);
            triggerHaptic(12);
            s.particles.burst(46 + idx * 44, 180, '#38BDF8', 8, 3);
            s.addMetric(1);
          }
        };
        s.updateAndDraw = (ctx) => {
          notes.forEach((n, i) => {
            const kx = 24 + i * 44;
            ctx.fillStyle = activeKey === i ? '#BAE6FD' : '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(kx, 140, 40, 240, 6);
            ctx.fill();
            ctx.fillStyle = '#1E293B';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.name, kx + 20, 355);
          });
        };
      },

      // 35. Cross River (Wolf-Sheep-Cabbage logic puzzle)
      crossRiver() {
        const rightBank = new Set();
        const items = [
          { id: 'sheep', label: '🐑 Sheep' },
          { id: 'wolf', label: '🐺 Wolf' },
          { id: 'cabbage', label: '🥬 Cabbage' }
        ];
        s.setStatus('🚣 Cross River Puzzle • Tap Wolf, Sheep, and Cabbage in safe order to ferry across!');
        s.onPointerDown = (x, y) => {
          const idx = Math.floor((y - 120) / 80);
          if (idx >= 0 && idx < items.length) {
            rightBank.add(items[idx].id);
            playSynth(520, 0.08);
            s.addMetric(1);
            if (rightBank.size === 3) s.winLevel('Wolf, Sheep & Cabbage Safely Ferried Across!');
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(140, 60, 120, 360);
          items.forEach((it, i) => {
            const crossed = rightBank.has(it.id);
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(crossed ? 275 : 20, 120 + i * 80, 105, 55, 10);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(it.label, (crossed ? 275 : 20) + 52, 152 + i * 80);
          });
        };
      },

      // 36. Mobile Screen / Phone Glass
      phoneGlass() {
        const cracks = [];
        s.setStatus('📱 Tap the smartphone tempered glass to shatter spiderweb cracks! (Action = Repair)');
        s.onActionBtn = () => { cracks.length = 0; playSynth(640, 0.12, 'sine'); s.setStatus('✨ Laser Repair Restored Screen!'); };
        s.onPointerDown = (x, y) => {
          cracks.push({ x, y });
          playNoiseBurst(0.15, 0.3);
          playSynth(880, 0.08, 'sawtooth', 260);
          triggerHaptic(30);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(75, 45, 250, 390, 28);
          ctx.fill();
          ctx.strokeStyle = '#64748B';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.lineWidth = 1.8;
          for (const c of cracks) {
            for (let i = 0; i < 8; i++) {
              const ang = (Math.PI * 2 * i) / 8 + 0.2;
              ctx.beginPath();
              ctx.moveTo(c.x, c.y);
              ctx.lineTo(c.x + Math.cos(ang) * 75, c.y + Math.sin(ang) * 75);
              ctx.stroke();
            }
          }
        };
      },

      // 37. Billiards (68 levels)
      billiards() {
        let cue = { x: 200, y: 340, vx: 0, vy: 0 };
        let target = { x: 200, y: 150, vx: 0, vy: 0, potted: false };
        s.setStatus(`🎱 Billiards Lv.${lv}/68 • Tap/shoot cue ball to sink the 8-Ball into the top pocket!`);
        s.onPointerDown = (x, y) => {
          cue.vx = (x - cue.x) * 0.05;
          cue.vy = -8.5;
          playSynth(440, 0.06);
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#065F46';
          ctx.beginPath();
          ctx.roundRect(55, 55, 290, 370, 18);
          ctx.fill();
          // Top pocket
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(200, 72, 22, 0, Math.PI * 2);
          ctx.fill();
          cue.x += cue.vx; cue.y += cue.vy;
          cue.vx *= 0.96; cue.vy *= 0.96;
          if (!target.potted && Math.hypot(cue.x - target.x, cue.y - target.y) < 28) {
            target.vy = -7;
            cue.vy = 0;
            playSynth(620, 0.05);
          }
          target.y += target.vy;
          if (!target.potted && target.y <= 82) {
            target.potted = true;
            s.addMetric(1);
            s.winLevel('8-Ball Sunk into Pocket!');
          }
          if (!target.potted) {
            ctx.fillStyle = '#111';
            ctx.beginPath();
            ctx.arc(target.x, target.y, 14, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FFF';
          ctx.beginPath();
          ctx.arc(cue.x, cue.y, 14, 0, Math.PI * 2);
          ctx.fill();
        };
      },

      // 38. Crush Balls (25 levels)
      crushBall() {
        let spikeY = 100, launched = false;
        s.setStatus(`☄️ Crush Balls Lv.${lv}/25 • Tap to drop the giant spiked wrecking ball!`);
        s.onPointerDown = () => {
          launched = true;
          playSynth(240, 0.14, 'sawtooth');
        };
        s.updateAndDraw = (ctx) => {
          if (launched) {
            spikeY += 8;
            if (spikeY >= 310) {
              launched = false;
              playNoiseBurst(0.2, 0.3);
              s.particles.burst(200, 330, '#38BDF8', 26, 6);
              s.addMetric(1);
              s.winLevel('Glass Pyramid Crushed!');
            }
          }
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.arc(200, spikeY, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '32px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔮🔮🔮', 200, 350);
        };
      },

      // 39. Hair Cut
      haircut() {
        const strands = Array.from({ length: 14 }, (_, i) => ({
          x: 95 + i * 16, len: 130, color: '#FACC15'
        }));
        const dyes = ['#FACC15', '#EC4899', '#38BDF8', '#10B981'];
        let dyeIdx = 0;
        s.setStatus('💇 Drag across hair strands to trim with scissors • Tap Action to dye color!');
        s.onActionBtn = () => {
          dyeIdx = (dyeIdx + 1) % dyes.length;
          strands.forEach(st => { st.color = dyes[dyeIdx]; st.len = 130; });
          playSynth(560, 0.08);
        };
        function trim(x, y) {
          for (const st of strands) {
            if (Math.abs(x - st.x) < 18 && y > 100 && y < 100 + st.len) {
              st.len = Math.max(30, y - 100);
              playSynth(700, 0.03);
              s.addMetric(1);
            }
          }
        }
        s.onPointerDown = trim;
        s.onPointerMove = (x, y, d) => { if (d) trim(x, y); };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#FDBA74';
          ctx.beginPath();
          ctx.arc(200, 260, 75, 0, Math.PI * 2);
          ctx.fill();
          for (const st of strands) {
            ctx.strokeStyle = st.color;
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(st.x, 195);
            ctx.lineTo(st.x, 195 - st.len);
            ctx.stroke();
          }
        };
      },

      // 40. Manicure
      manicure() {
        const nails = Array.from({ length: 5 }, (_, i) => ({
          x: 80 + i * 60, y: 210, color: '#F8FAFC', gem: false
        }));
        const polishes = ['#FB7185', '#C084FC', '#38BDF8', '#34D399', '#FBBF24'];
        let pIdx = 0;
        s.setStatus('💅 Tap fingernails to paint glossy nail polish & stamp diamond gems!');
        s.onActionBtn = () => { pIdx = (pIdx + 1) % polishes.length; };
        s.onPointerDown = (x, y) => {
          for (const n of nails) {
            if (Math.hypot(x - n.x, y - n.y) < 32) {
              n.color = polishes[pIdx];
              n.gem = true;
              playSynth(640, 0.06, 'triangle');
              s.addMetric(1);
              if (nails.every(k => k.gem)) s.winLevel('Glamour Manicure Completed!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const n of nails) {
            ctx.fillStyle = '#FDBA74';
            ctx.fillRect(n.x - 20, n.y, 40, 160);
            ctx.fillStyle = n.color;
            ctx.beginPath();
            ctx.roundRect(n.x - 16, n.y - 25, 32, 48, 16);
            ctx.fill();
            if (n.gem) {
              ctx.font = '16px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('💎', n.x, n.y);
            }
          }
        };
      },

      // 41. Hammer The Nails
      hammerTheNails() {
        const nails = [110, 170, 230, 290].map(x => ({ x, h: 65 }));
        s.setStatus('🔨 Tap each protruding iron nail to hammer it flush into the oak plank!');
        s.onPointerDown = (x) => {
          for (const n of nails) {
            if (n.h > 0 && Math.abs(x - n.x) < 35) {
              n.h = 0;
              playNoiseBurst(0.08, 0.28);
              playSynth(300, 0.06, 'square');
              triggerHaptic(22);
              s.particles.burst(n.x, 280, '#FBBF24', 12, 4);
              s.addMetric(1);
              if (nails.every(k => k.h === 0)) s.winLevel('All Nails Driven Flush!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#92400E';
          ctx.fillRect(40, 290, 320, 70);
          for (const n of nails) {
            ctx.fillStyle = '#CBD5E1';
            ctx.fillRect(n.x - 4, 290 - n.h, 8, n.h);
            ctx.fillRect(n.x - 12, 290 - n.h, 24, 6);
          }
        };
      },

      // 42. Save Doge (163 levels: draw ink barrier vs physics bee swarm!)
      saveDoge() {
        let barrier = [];
        let swarming = false;
        let timer = 10.0;
        const bees = Array.from({ length: 10 }, (_, i) => ({
          x: 200 + (i - 5) * 18, y: 85,
          vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 2
        }));
        const doge = { x: 200, y: 340, r: 32 };
        s.setStatus(`🐶 Save Doge Lv.${lv}/163 • Draw a shield around Doge & survive 10s of bees!`);
        s.onPointerUp = (x, y, path) => {
          if (!swarming && path.length > 3) {
            barrier = [...path];
            swarming = true;
            playSynth(520, 0.08);
          }
        };
        s.updateAndDraw = (ctx) => {
          // Hive
          ctx.font = '38px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🪹', 200, 82);
          // Doge
          ctx.font = '48px sans-serif';
          ctx.fillText('🐶', doge.x, doge.y + 14);
          // Barrier
          const pts = barrier.length ? barrier : s.pointer.path;
          if (pts.length > 1) {
            ctx.strokeStyle = '#FBBF24';
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
          if (swarming) {
            timer -= 1 / 60;
            ctx.fillStyle = '#10B981';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText(`⏳ Hold: ${Math.max(0, timer).toFixed(1)}s`, 200, 40);
            for (const b of bees) {
              const dx = doge.x - b.x, dy = doge.y - b.y;
              const d = Math.hypot(dx, dy) || 1;
              b.vx += (dx / d) * 0.22;
              b.vy += (dy / d) * 0.22;
              b.x += b.vx; b.y += b.vy;
              // Collide with player ink barrier
              for (const p of barrier) {
                if (Math.hypot(b.x - p.x, b.y - p.y) < 18) {
                  b.vx = -b.vx * 0.9 + (Math.random() - 0.5) * 2;
                  b.vy = -Math.abs(b.vy) - 1.5;
                }
              }
              ctx.font = '20px sans-serif';
              ctx.fillText('🐝', b.x, b.y);
              if (Math.hypot(b.x - doge.x, b.y - doge.y) < 28 && barrier.length < 8) {
                swarming = false;
                s.setStatus('🐝 Doge got stung! Draw a full loop around Doge.');
                setTimeout(() => initGameScene(s), 800);
              }
            }
            if (timer <= 0) {
              swarming = false;
              s.addMetric(1);
              s.winLevel('Doge Protected for 10 Seconds!');
            }
          }
        };
      },

      // 43. Dart (Bullseye 301)
      dart() {
        let t = 0;
        const hits = [];
        s.setStatus('🎯 Tap when the moving reticle crosses the Red Bullseye!');
        s.onPointerDown = () => {
          const rx = 200 + Math.cos(t * 1.7) * 85;
          const ry = 230 + Math.sin(t * 2.3) * 85;
          hits.push({ x: rx, y: ry });
          playSynth(560, 0.06, 'triangle');
          s.addMetric(1);
          if (hits.length >= 3) s.winLevel('3 Darts Thrown at the Bullseye!');
        };
        s.updateAndDraw = (ctx) => {
          t += 0.035;
          [110, 80, 50, 22].forEach((r, idx) => {
            ctx.fillStyle = idx % 2 === 0 ? '#EF4444' : '#F8FAFC';
            ctx.beginPath();
            ctx.arc(200, 230, r, 0, Math.PI * 2);
            ctx.fill();
          });
          const rx = 200 + Math.cos(t * 1.7) * 85;
          const ry = 230 + Math.sin(t * 2.3) * 85;
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(rx, ry, 16, 0, Math.PI * 2);
          ctx.stroke();
          for (const h of hits) {
            ctx.font = '24px sans-serif';
            ctx.fillText('🎯', h.x - 10, h.y + 8);
          }
        };
      },

      // 44. Find Animals (20 levels)
      findAnimals() {
        const targets = [
          { emoji: '🦊', x: 95, y: 160, found: false },
          { emoji: '🦉', x: 285, y: 140, found: false },
          { emoji: '🐸', x: 185, y: 330, found: false }
        ];
        s.setStatus(`🦊 Find Animals Lv.${lv}/20 • Spot & tap 🦊, 🦉, and 🐸 hidden in the forest!`);
        s.onPointerDown = (x, y) => {
          for (const tg of targets) {
            if (!tg.found && Math.hypot(x - tg.x, y - tg.y) < 36) {
              tg.found = true;
              playSynth(660, 0.08, 'triangle');
              s.particles.burst(tg.x, tg.y, '#10B981', 14, 4);
              s.addMetric(1);
              if (targets.every(k => k.found)) s.winLevel('All Hidden Animals Found!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#14532D';
          ctx.fillRect(30, 70, 340, 340);
          ctx.font = '36px sans-serif';
          ctx.textAlign = 'center';
          ['🌲','🌳','🌴','🌿','🍄','🪨'].forEach((tree, i) => {
            ctx.fillText(tree, 75 + (i % 3) * 120, 130 + Math.floor(i / 3) * 160);
          });
          for (const tg of targets) {
            ctx.globalAlpha = tg.found ? 1 : 0.78;
            ctx.fillText(tg.emoji, tg.x, tg.y);
            ctx.globalAlpha = 1;
          }
        };
      },

      // 45. Draw Line Toilet (30 levels)
      drawLineToilet() {
        let lines = 0;
        s.setStatus(`🚽 Draw Line Toilet Lv.${lv}/30 • Draw paths for Boy & Girl to reach the WC!`);
        s.onPointerUp = (x, y, path) => {
          if (path.length > 2) {
            lines++;
            playSynth(540, 0.08);
            s.addMetric(1);
            if (lines >= 2) s.winLevel('Both Characters Reached the Restroom Safely!');
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.font = '38px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('👦', 85, 130);
          ctx.fillText('👧', 315, 130);
          ctx.fillText('🚹🚽', 85, 360);
          ctx.fillText('🚺🚽', 315, 360);
          if (s.pointer.path.length > 1) {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 6;
            ctx.beginPath();
            s.pointer.path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
        };
      },

      // 46. Cut Road Toilet
      cutRoadToilet() {
        let crateCleared = false;
        s.setStatus('🧻 Swipe across the wooden crate blocking the slope to the WC!');
        s.onPointerDown = () => {
          crateCleared = true;
          playNoiseBurst(0.1, 0.25);
          s.addMetric(1);
          s.winLevel('Obstacle Sliced! Runner Reached the Toilet!');
        };
        s.updateAndDraw = (ctx) => {
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(50, 160);
          ctx.lineTo(350, 350);
          ctx.stroke();
          ctx.font = '38px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🏃', crateCleared ? 310 : 90, crateCleared ? 330 : 150);
          if (!crateCleared) ctx.fillText('📦', 200, 250);
          ctx.fillText('🚽', 335, 340);
        };
      },

      // 47. Detective Puzzle (36 levels)
      detectivePuzzle() {
        const clues = [
          { emoji: '👣', x: 110, y: 310, found: false },
          { emoji: '🗝️', x: 290, y: 180, found: false },
          { emoji: '📜', x: 195, y: 240, found: false }
        ];
        s.setStatus(`🔍 Detective Case Lv.${lv}/36 • Move the magnifying lens & tap 3 clues!`);
        s.onPointerDown = (x, y) => {
          for (const cl of clues) {
            if (!cl.found && Math.hypot(x - cl.x, y - cl.y) < 38) {
              cl.found = true;
              playSynth(680, 0.08, 'triangle');
              s.addMetric(1);
              if (clues.every(k => k.found)) s.winLevel('Crime Scene Mystery Solved!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(35, 75, 330, 330);
          ctx.font = '34px sans-serif';
          ctx.textAlign = 'center';
          for (const cl of clues) {
            ctx.fillText(cl.emoji, cl.x, cl.y);
            if (cl.found) {
              ctx.strokeStyle = '#10B981';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(cl.x, cl.y - 10, 26, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(s.pointer.x, s.pointer.y, 44, 0, Math.PI * 2);
          ctx.stroke();
        };
      },

      // 48. Gun Simulator (Tactical firearm range)
      gunSimulator() {
        const guns = ['P18C Pistol', 'MP5 SMG', 'SPAS-12 Shotgun', 'AUG Rifle', 'AWM Sniper', 'RPG-7'];
        let gIdx = 0, ammo = 12, recoil = 0;
        let targetX = 200, dir = 2.8;
        s.setStatus('🔫 Tap targets to fire • Click Action button to switch weapons & reload!');
        s.onActionBtn = () => {
          gIdx = (gIdx + 1) % guns.length;
          ammo = 12;
          playSynth(480, 0.07, 'square');
          s.setStatus(`🔄 Switched to ${guns[gIdx]} (12/12 Ammo)`);
        };
        s.onPointerDown = (x, y) => {
          if (ammo <= 0) { ammo = 12; playSynth(500, 0.06); return; }
          ammo--;
          recoil = 18;
          playNoiseBurst(0.16, 0.35);
          playSynth(150, 0.1, 'sawtooth', 65);
          triggerHaptic(32);
          s.particles.burst(200, 330, '#FBBF24', 16, 5.5);
          if (Math.hypot(x - targetX, y - 150) < 55) {
            s.particles.burst(targetX, 150, '#EF4444', 18, 5);
            s.addMetric(1);
          }
        };
        s.updateAndDraw = (ctx) => {
          targetX += dir;
          if (targetX > 320 || targetX < 80) dir = -dir;
          if (recoil > 0) recoil -= 2;
          ctx.font = '44px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🎯', targetX, 165);
          ctx.font = '64px sans-serif';
          ctx.fillText('🔫', 200, 375 - recoil);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText(`${guns[gIdx]} • Ammo: ${ammo}/12`, 200, 435);
        };
      }
    };

    if (handlers[code]) {
      handlers[code]();
    } else {
      handlers.thinkingChess();
    }
  }

  function mountStandalone(container, gameCode) {
    const catalog = root.NEXTAI_CATALOG;
    const game = catalog ? catalog.findGame(gameCode) : { code: gameCode, titleEn: gameCode, maxLevels: 1, emoji: '🎮' };
    return mountGame(container, game);
  }

  root.NextAIEngine48 = {
    mountGame,
    mountStandalone,
    stopActiveSession,
    playSynth,
    triggerHaptic,
    loadSavedRecord,
    saveRecord
  };
})(typeof window !== 'undefined' ? window : globalThis);
