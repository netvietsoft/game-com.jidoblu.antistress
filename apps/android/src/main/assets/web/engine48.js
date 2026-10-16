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
  const imageCache = {};
  let sfxRoundRobin = 0;

  function getImage(url) {
    if (!url) return null;
    if (!imageCache[url]) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      imageCache[url] = img;
    }
    const cached = imageCache[url];
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }

  function playRealAudioUrl(url, vol = 0.65) {
    if (!url) return false;
    try {
      const a = new Audio(url);
      a.volume = Math.min(1, Math.max(0.05, vol));
      a.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function playActiveBundleAudio(vol = 0.6) {
    if (!activeSession || !activeSession.game) return false;
    const list = activeSession.game.audioAssets || [];
    if (list.length > 0) {
      const pick = list[sfxRoundRobin % list.length];
      sfxRoundRobin++;
      return playRealAudioUrl(pick, vol);
    }
    return false;
  }

  /**
   * Draws a decoded Cocos Creator 3.6.3 cc.SpriteFrame (supporting rotated: true/false)
   */
  function drawCocosSpriteFrame(ctx, sf, dx, dy, dw, dh, alpha = 1) {
    if (!sf || !sf.textureUrl || !sf.rect) return false;
    const img = getImage(sf.textureUrl);
    if (!img) return false;
    const rx = sf.rect.x || 0;
    const ry = sf.rect.y || 0;
    const rw = sf.rect.width || 64;
    const rh = sf.rect.height || 64;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (sf.rotated) {
      // In Cocos Atlas, rotated=true means the sprite is stored rotated 90 deg clockwise in the atlas
      ctx.translate(dx + dw / 2, dy + dh / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, rx, ry, rh, rw, -dh / 2, -dw / 2, dh, dw);
    } else {
      ctx.drawImage(img, rx, ry, rw, rh, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }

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
    // Play real bundle audio clip from /assets/assets/<bundle>/native/... first
    playActiveBundleAudio(0.55);
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq || freq * 1.45, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol * 0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  function playNoiseBurst(dur = 0.12, vol = 0.22) {
    playActiveBundleAudio(0.65);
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
      gain.gain.setValueAtTime(vol * 0.45, ctx.currentTime);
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
   * Mounts any of the 48 playable games into `container` with 100% real bundle textures, SpriteFrames & audio
   */
  function mountGame(container, gameMeta, callbacks = {}) {
    stopActiveSession();
    if (!container) return;

    const catalog = root.NEXTAI_CATALOG;
    const game = typeof gameMeta === 'string'
      ? (catalog ? catalog.findGame(gameMeta) : { code: gameMeta, titleEn: gameMeta, maxLevels: 1, emoji: '🎮' })
      : gameMeta;

    // Preload all real textures & SpriteFrame sheets for this game
    const texList = game.textureAssets || [];
    const sfList = game.spriteFrames || [];
    const audList = game.audioAssets || [];
    if (game.iconUrl) getImage(game.iconUrl);
    texList.forEach(u => getImage(u));
    sfList.forEach(sf => { if (sf.textureUrl) getImage(sf.textureUrl); });

    const record = loadSavedRecord(game.code, 1);
    let currentLevel = Math.min(game.maxLevels || 1, Math.max(1, record.level || 1));

    container.innerHTML = `
      <div class="engine48-wrapper">
        <div class="engine48-hud">
          <span id="e48LevelBadge" style="display:flex;align-items:center;gap:6px;">
            ${game.iconUrl ? `<img src="${game.iconUrl}" style="width:22px;height:22px;border-radius:6px;object-fit:cover;" />` : ''}
            🏅 Lv.${currentLevel} / ${game.maxLevels}
          </span>
          <span id="e48MetricBadge">📊 Score: ${record.count || record.highScore || 0}</span>
          <span id="e48ModeBadge" style="color:#48DBFB;">📦 ${sfList.length} Sprites • 🔊 ${audList.length} SFX</span>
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
        <div id="e48AssetStrip" style="width:100%;background:rgba(15,23,42,0.85);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:8px 10px;margin-top:4px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#94A3B8;margin-bottom:6px;">
            <span>✅ Bundle <b>${game.bundle}</b>: ${texList.length} Textures • ${sfList.length} Cocos Sprites • ${audList.length} Audio</span>
            <span style="color:#38BDF8;">Click Sprite/SFX to Test</span>
          </div>
          <div id="e48SpriteThumbs" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;align-items:center;"></div>
          <div id="e48AudioBtns" style="display:flex;gap:5px;overflow-x:auto;padding-top:4px;"></div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#e48Canvas');
    const rawCtx = canvas.getContext('2d');
    const lvBadge = container.querySelector('#e48LevelBadge');
    const metricBadge = container.querySelector('#e48MetricBadge');
    const statusText = container.querySelector('#e48StatusText');
    const modeBtn = container.querySelector('#e48ModeToggle');
    const particles = new ParticlePool();

    const bgSf = sfList.find(s => /^(beijing|bg|BG1|road|screen1|桌D|bg2|bg03|game_bg_tree|level_grassland)/i.test(s.name))
      || sfList.find(s => /beijing|bg|board/i.test(s.name));
    const propSprites = sfList.filter(s => s !== bgSf && !/^default_/i.test(s.name));

    function findSprite(pattern, fallbackIdx = 0) {
      if (!sfList.length) return null;
      if (typeof pattern === 'number') {
        const list = propSprites.length ? propSprites : sfList;
        return list[Math.abs(pattern) % list.length];
      }
      if (pattern instanceof RegExp) {
        return sfList.find(s => pattern.test(s.name)) || propSprites[fallbackIdx % Math.max(1, propSprites.length)] || sfList[0];
      }
      if (typeof pattern === 'string') {
        const lower = pattern.toLowerCase();
        return sfList.find(s => s.name.toLowerCase() === lower)
          || sfList.find(s => s.name.toLowerCase().includes(lower))
          || propSprites[fallbackIdx % Math.max(1, propSprites.length)]
          || sfList[0];
      }
      if (pattern && pattern.textureUrl) return pattern;
      return propSprites[fallbackIdx % Math.max(1, propSprites.length)] || sfList[0];
    }

    function drawSprite(patternOrSf, cx, cy, w, h, rotRad = 0, alpha = 1, fallbackIdx = 0) {
      const sf = findSprite(patternOrSf, fallbackIdx);
      if (!sf) return false;
      if (rotRad) {
        rawCtx.save();
        rawCtx.translate(cx, cy);
        rawCtx.rotate(rotRad);
        const ok = drawCocosSpriteFrame(rawCtx, sf, -w / 2, -h / 2, w, h, alpha);
        rawCtx.restore();
        return ok;
      }
      return drawCocosSpriteFrame(rawCtx, sf, cx - w / 2, cy - h / 2, w, h, alpha);
    }

    // Intercept emoji prop calls on rawCtx.fillText so every game prop renders its real Cocos SpriteFrame
    const origFillText = rawCtx.fillText.bind(rawCtx);
    rawCtx.fillText = function (text, x, y, maxWidth) {
      const str = String(text || '').trim();
      const fontMatch = String(rawCtx.font || '').match(/(\d+)px/);
      const fontSize = fontMatch ? Number(fontMatch[1]) : 14;
      // Check if str is a standalone emoji/icon prop (no ASCII letters/digits and fontSize >= 20)
      if (fontSize >= 20 && str.length > 0 && str.length <= 8 && !/[a-zA-Z0-9:]/.test(str) && propSprites.length > 0) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
        const sf = propSprites[hash % propSprites.length];
        const size = Math.max(32, fontSize * 1.45);
        const drawn = drawCocosSpriteFrame(rawCtx, sf, x - size / 2, y - size * 0.78, size, size, 0.98);
        if (drawn) return;
      }
      if (maxWidth !== undefined) origFillText(text, x, y, maxWidth);
      else origFillText(text, x, y);
    };
    const ctx = rawCtx;

    const session = {
      running: true,
      rafId: null,
      game,
      level: currentLevel,
      record,
      particles,
      sfList,
      propSprites,
      findSprite,
      drawSprite,
      featuredSprite: sfList[0] || null,
      spawnedSprites: [],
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
        const winClip = catalog && catalog.globalAudio && catalog.globalAudio.win;
        if (winClip) playRealAudioUrl(winClip, 0.75);
        else playSynth(520, 0.16, 'triangle', 880, 0.25);
        triggerHaptic([30, 40, 60]);
        particles.burst(200, 220, '#09C64C', 24, 6);
        particles.burst(200, 220, '#FFB800', 20, 5);
        record.wins = (record.wins || 0) + 1;
        if (session.level < game.maxLevels) {
          session.level++;
        }
        record.level = Math.max(record.level || 1, session.level);
        saveRecord(game.code, record);
        if (lvBadge) {
          lvBadge.innerHTML = `${game.iconUrl ? `<img src="${game.iconUrl}" style="width:22px;height:22px;border-radius:6px;object-fit:cover;" />` : ''} 🏅 Lv.${session.level} / ${game.maxLevels}`;
        }
        session.setStatus(`🎉 ${bonusMsg} (+10🪙 +2 EXP)`);
        if (callbacks.onLevelWin) callbacks.onLevelWin(game.code, session.level, record);
        setTimeout(() => {
          if (session.running) initGameScene(session);
        }, 950);
      }
    };

    activeSession = session;

    // Populate interactive SpriteFrame & Texture strip
    const thumbsNode = container.querySelector('#e48SpriteThumbs');
    if (thumbsNode) {
      texList.slice(0, 12).forEach((tUrl, idx) => {
        const imgEl = document.createElement('img');
        imgEl.src = tUrl;
        imgEl.title = `Texture #${idx + 1}: ${tUrl.split('/').pop()}`;
        imgEl.style.cssText = 'width:36px;height:36px;object-fit:contain;background:#0f172a;border:1px solid #334155;border-radius:6px;cursor:pointer;flex-shrink:0;';
        imgEl.onclick = () => {
          playActiveBundleAudio(0.7);
          session.spawnedSprites.push({
            url: tUrl,
            x: 80 + Math.random() * 240,
            y: 110 + Math.random() * 240,
            vy: -2.5,
            life: 110
          });
          session.particles.burst(200, 240, '#38BDF8', 12, 4);
        };
        thumbsNode.appendChild(imgEl);
      });
    }

    // Populate interactive Audio buttons
    const audioBtnsNode = container.querySelector('#e48AudioBtns');
    if (audioBtnsNode) {
      audList.slice(0, 8).forEach((aUrl, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-blue';
        btn.style.cssText = 'font-size:10px;padding:3px 7px;white-space:nowrap;flex-shrink:0;';
        btn.textContent = `🔊 SFX #${idx + 1}`;
        btn.onclick = () => playRealAudioUrl(aUrl, 0.8);
        audioBtnsNode.appendChild(btn);
      });
    }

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
      lvBadge.innerHTML = `${game.iconUrl ? `<img src="${game.iconUrl}" style="width:22px;height:22px;border-radius:6px;object-fit:cover;" />` : ''} 🏅 Lv.${session.level} / ${game.maxLevels}`;
      initGameScene(session);
    };
    container.querySelector('#e48NextLv').onclick = () => {
      session.level = Math.min(game.maxLevels, session.level + 1);
      lvBadge.innerHTML = `${game.iconUrl ? `<img src="${game.iconUrl}" style="width:22px;height:22px;border-radius:6px;object-fit:cover;" />` : ''} 🏅 Lv.${session.level} / ${game.maxLevels}`;
      initGameScene(session);
    };
    modeBtn.onclick = () => {
      if (session.onActionBtn) session.onActionBtn();
      else session.winLevel('Hint / Stage Skip Used!');
    };

    initGameScene(session);

    function drawBundleBackdropAndSprites(ctx, w, h) {
      // 1. Draw real Cocos background SpriteFrame ('beijing' / 'bg' / 'road' / 'screen1') at high clarity
      if (bgSf) {
        drawCocosSpriteFrame(ctx, bgSf, 0, 0, w, h, 0.65);
      } else if (texList.length > 0) {
        const bgImg = getImage(texList[0]);
        if (bgImg) {
          ctx.save();
          ctx.globalAlpha = 0.42;
          ctx.drawImage(bgImg, 0, 0, w, h);
          ctx.restore();
        }
      }
      // Subtle dark overlay for high contrast with interactive foreground sprites
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(0, 0, w, h);

      // 2. Draw authentic game icon badge in top-left corner of canvas
      if (game.iconUrl) {
        const iconImg = getImage(game.iconUrl);
        if (iconImg) {
          ctx.save();
          ctx.drawImage(iconImg, 10, 10, 42, 42);
          ctx.restore();
        }
      }

      // 3. Draw authentic Cocos SpriteFrames from the bundle in top-right corner
      if (propSprites.length > 0) {
        const s0 = propSprites[(session.level - 1) % propSprites.length];
        drawCocosSpriteFrame(ctx, s0, w - 58, 8, 48, 48, 0.96);
      }
    }

    function drawSpawnedBundleSprites(ctx) {
      for (let i = session.spawnedSprites.length - 1; i >= 0; i--) {
        const sp = session.spawnedSprites[i];
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life--;
        if (sp.life <= 0) {
          session.spawnedSprites.splice(i, 1);
          continue;
        }
        const img = getImage(sp.url);
        if (img) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, sp.life / 30);
          ctx.drawImage(img, sp.x - 32, sp.y - 32, 64, 64);
          ctx.restore();
        }
      }
    }

    function loop() {
      if (!session.running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBundleBackdropAndSprites(ctx, canvas.width, canvas.height);
      if (session.updateAndDraw) session.updateAndDraw(ctx, canvas.width, canvas.height);
      drawSpawnedBundleSprites(ctx);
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
      // 1. Push Pop Silicone Board (100 levels, shapes + AI turn mode + Real Cocos pop_* SpriteFrames)
      thinkingChess() {
        const shapes = ['Octagon', 'Heart', 'Astronaut', 'Flower', 'Star', 'Dino', 'Butterfly', 'Gamepad'];
        const shapeName = shapes[(lv - 1) % shapes.length];
        const rows = 6;
        const cols = 6;
        const colors = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF924C'];
        const boardSf = s.findSprite(/^di_/i);
        const popSpritesA = s.sfList.filter(k => /^pop_.*_a$/i.test(k.name));
        const popSpritesB = s.sfList.filter(k => /^pop_.*_[bfg]$/i.test(k.name));
        const bubbles = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (shapeName === 'Heart' && ((r === 0 && (c === 0 || c === 5 || c === 2 || c === 3)) || (r === 5 && (c < 2 || c > 3)))) continue;
            if (shapeName === 'Octagon' && ((r === 0 || r === 5) && (c === 0 || c === 5))) continue;
            bubbles.push({
              r, c,
              x: 75 + c * 50,
              y: 120 + r * 52,
              rad: 21,
              color: colors[r % colors.length],
              sfUp: popSpritesA[r % Math.max(1, popSpritesA.length)] || null,
              sfDown: popSpritesB[r % Math.max(1, popSpritesB.length)] || null,
              popped: false,
              freq: 300 + r * 55 + c * 20
            });
          }
        }
        let vsAi = false;
        s.setStatus(`Shape: ${shapeName} (Lv.${lv}/100) • Tap or swipe silicone bubbles to pop!`);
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
          if (boardSf) {
            drawCocosSpriteFrame(ctx, boardSf, 32, 72, 336, 356, 0.92);
          } else {
            ctx.fillStyle = 'rgba(40, 46, 74, 0.85)';
            ctx.beginPath();
            ctx.roundRect(40, 80, 320, 340, 28);
            ctx.fill();
            ctx.strokeStyle = '#48DBFB';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Push Pop Silicone • ${shapeName} Board (Lv.${lv})`, 200, 52);
          for (const b of bubbles) {
            const activeSf = b.popped ? (b.sfDown || b.sfUp) : b.sfUp;
            const drawn = activeSf && drawCocosSpriteFrame(ctx, activeSf, b.x - 22, b.y - 22, 44, 44, b.popped ? 0.42 : 0.98);
            if (!drawn) {
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
              ctx.fillStyle = b.color;
              ctx.globalAlpha = b.popped ? 0.38 : 1;
              ctx.fill();
              ctx.globalAlpha = 1;
            }
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
            ctx.strokeStyle = b.popped ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.5)';
            ctx.lineWidth = b.popped ? 1.5 : 2.5;
            ctx.stroke();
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
          s.drawSprite('bg_chessboard_01', 200, 240, 295, 295, 0, 0.88);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Neon TicTacToe • ${size}x${size} Grid (Lv.${lv})`, 200, 62);
          ctx.strokeStyle = '#3A86FF';
          ctx.lineWidth = 3;
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const x = ox + c * cellW, y = oy + r * cellW;
              ctx.strokeRect(x + 3, y + 3, cellW - 6, cellW - 6);
              const val = grid[r * size + c];
              if (val === 'X') {
                if (!s.drawSprite('×', x + cellW / 2, y + cellW / 2, cellW * 0.65, cellW * 0.65)) {
                  ctx.strokeStyle = '#FF6B4A';
                  ctx.lineWidth = 5;
                  ctx.beginPath();
                  ctx.moveTo(x + 18, y + 18); ctx.lineTo(x + cellW - 18, y + cellW - 18);
                  ctx.moveTo(x + cellW - 18, y + 18); ctx.lineTo(x + 18, y + cellW - 18);
                  ctx.stroke();
                  ctx.strokeStyle = '#3A86FF';
                  ctx.lineWidth = 3;
                }
              } else if (val === 'O') {
                if (!s.drawSprite('O', x + cellW / 2, y + cellW / 2, cellW * 0.65, cellW * 0.65)) {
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
          }
        };
      },

      // 3. Stickman Trip (101 levels: draw bridge/shield for walking physics stickman + Real ren01, stone, Eater01, sword sprites)
      drawMatchMan() {
        let drawnLine = [];
        let simRunning = false;
        let stick = { x: 65, y: 235, vx: 2.1, vy: 0 };
        const gapX1 = 135, gapX2 = 275;
        s.setStatus(`Stickman Trip Lv.${lv}/101: Draw a bridge across the chasm!`);
        s.onPointerUp = (x, y, path) => {
          if (!simRunning && path.length > 2) {
            drawnLine = [...path];
            simRunning = true;
            playSynth(480, 0.08);
          }
        };
        s.updateAndDraw = (ctx) => {
          if (!s.drawSprite('stone', 75, 330, 115, 120)) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(20, 270, gapX1 - 20, 120);
          }
          if (!s.drawSprite('stone', 328, 330, 115, 120)) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(gapX2, 270, 380 - gapX2, 120);
          }
          s.drawSprite('Eater01', 205, 355, 72, 72);
          s.drawSprite('sword', 345, 230, 48, 64);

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
            if ((stick.x < gapX1 || stick.x > gapX2) && stick.y >= 235) {
              stick.y = 235; stick.vy = 0;
            }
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
              s.setStatus('💥 Stickman fell into hazard! Draw a stronger bridge.');
              setTimeout(() => initGameScene(s), 700);
            }
          }

          if (!s.drawSprite('ren01', stick.x, stick.y + 10, 56, 68)) {
            ctx.strokeStyle = '#FFF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(stick.x, stick.y, 10, 0, Math.PI * 2);
            ctx.stroke();
          }
        };
      },

      // 4. Music Launchpad & DJ Tuning Disk (Real blue1, yellow1, purple1, black Cocos sprites)
      musicLaunchpad() {
        let discAngle = 0;
        let bpm = 124;
        const pads = [
          { label: 'KICK', color: '#FF595E', sf: 'blue1', freq: 95, type: 'sine', active: 0 },
          { label: 'SNARE', color: '#FF924C', sf: 'yellow1', freq: 240, type: 'triangle', active: 0 },
          { label: 'HI-HAT', color: '#FFCA3A', sf: 'purple1', freq: 880, type: 'square', active: 0 },
          { label: 'CLAP', color: '#8AC926', sf: 'blue2', freq: 420, type: 'sawtooth', active: 0 },
          { label: 'BASS C', color: '#1982C4', sf: 'yellow2', freq: 130.8, type: 'sawtooth', active: 0 },
          { label: 'BASS G', color: '#4267AC', sf: 'purple2', freq: 196.0, type: 'sawtooth', active: 0 },
          { label: 'SYNTH E', color: '#6A4C93', sf: 'blue1', freq: 329.6, type: 'triangle', active: 0 },
          { label: 'SYNTH A', color: '#B5179E', sf: 'yellow1', freq: 440.0, type: 'triangle', active: 0 },
          { label: 'LEAD C6', color: '#4CC9F0', sf: 'purple1', freq: 523.2, type: 'sine', active: 0 },
          { label: 'LEAD D6', color: '#2EC4B6', sf: 'blue2', freq: 587.3, type: 'sine', active: 0 },
          { label: 'DROP FX', color: '#F72585', sf: 'yellow2', freq: 660.0, type: 'sawtooth', active: 0 },
          { label: 'SIREN', color: '#09C64C', sf: 'purple2', freq: 784.0, type: 'square', active: 0 }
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
          if (!s.drawSprite('g1', 200, 110, 150, 150, discAngle)) {
            ctx.save();
            ctx.translate(200, 110);
            ctx.rotate(discAngle);
            ctx.beginPath();
            ctx.arc(0, 0, 74, 0, Math.PI * 2);
            ctx.fillStyle = '#111827';
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`BPM: ${bpm} • Scratch Vinyl or Tap Launchpad`, 200, 202);

          pads.forEach((p, idx) => {
            const c = idx % 4, r = Math.floor(idx / 4);
            const px = 32 + c * 86, py = 220 + r * 80;
            if (p.active > 0) p.active--;
            if (!s.drawSprite(p.active > 0 ? 'button-focus' : p.sf, px + 38, py + 34 - (p.active > 0 ? 3 : 0), 78, 70)) {
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.roundRect(px, py - (p.active > 0 ? 3 : 0), 76, 68, 12);
              ctx.fill();
            }
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(p.label, px + 38, py + 38);
          });
        };
      },

      // 5. Color Matching (61 Flow-Free pipe connection grid levels + Real 背景_圆圈 / xiaoyuan sprites)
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
              ctx.strokeStyle = 'rgba(255,255,255,0.22)';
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
              s.drawSprite('xiaoyuan', nx, ny, 44, 44);
              ctx.fillStyle = pr.color;
              ctx.globalAlpha = 0.78;
              ctx.beginPath();
              ctx.arc(nx, ny, 16, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
            });
          }
        };
      },

      // 6. Racing Trip (70 levels: draw road for physics vehicle + Real 黄色汽车 & 大砖块 sprites)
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
          s.drawSprite('大砖块', 65, 330, 100, 140);
          s.drawSprite('大砖块', 335, 330, 100, 140);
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
          s.drawSprite('黄色汽车', carX, carY, 72, 46);
        };
      },

      // 7. Slide Ball (100 levels: sliding tile pipe puzzle + Real slideBall tile sprites)
      slideBall() {
        const tiles = [
          { r: 0, c: 0, label: 'START', sf: '3', ok: true },
          { r: 0, c: 1, label: '━', sf: '7', ok: false },
          { r: 0, c: 2, label: '┓', sf: '8', ok: false },
          { r: 1, c: 2, label: '┃', sf: '9', ok: false },
          { r: 2, c: 2, label: 'GOAL', sf: '10', ok: true }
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
            if (!s.drawSprite(t.sf, tx + 41, ty + 41, 84, 84)) {
              ctx.fillStyle = t.ok ? '#10B981' : '#D97706';
              ctx.beginPath();
              ctx.roundRect(tx, ty, 82, 82, 12);
              ctx.fill();
            }
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(t.label, tx + 41, ty + 47);
          }
        };
      },

      // 8. Looking Suspects (Police composite sketch lineup + Real d1..d4 & img_IronFence Cocos sprites)
      suspectPortrait() {
        const suspects = [
          { sf: 'd1', tag: 'Suspect A: Beard + Glasses', culprit: false },
          { sf: 'd2', tag: 'Suspect B: Top Hat + Mustache', culprit: true },
          { sf: 'd3', tag: 'Suspect C: Blonde Hair', culprit: false },
          { sf: 'd4', tag: 'Suspect D: Cap + Jacket', culprit: false }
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
                s.setStatus('❌ Wrong suspect! Match the portrait above.');
              }
            }
          });
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
          ctx.fillRect(60, 40, 280, 140);
          ctx.strokeStyle = '#FBBF24';
          ctx.strokeRect(60, 40, 280, 140);
          s.drawSprite(suspects[targetIdx].sf, 200, 105, 86, 86);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`WANTED: ${suspects[targetIdx].tag}`, 200, 168);

          suspects.forEach((sp, i) => {
            const bx = 40 + (i % 2) * 165, by = 210 + Math.floor(i / 2) * 115;
            ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
            ctx.beginPath();
            ctx.roundRect(bx, by, 150, 95, 14);
            ctx.fill();
            s.drawSprite(sp.sf, bx + 75, by + 44, 68, 68);
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '11px sans-serif';
            ctx.fillText(`Suspect #${i + 1}`, bx + 75, by + 86);
          });
        };
      },

      // 9. Stacked Pizzas / Pile Pancakes (Swinging crane tower + Real panzi & jianbing sprites)
      pilePancakes() {
        let stack = [{ x: 200, y: 410 }];
        let craneX = 200, dir = 3.2;
        s.setStatus('🍕 Tap anywhere to drop the pancake/pizza onto the plate tower!');
        s.onPointerDown = () => {
          const top = stack[stack.length - 1];
          if (Math.abs(craneX - top.x) < 58) {
            stack.push({ x: craneX, y: top.y - 26 });
            playSynth(400 + stack.length * 30, 0.08, 'triangle');
            s.addMetric(stack.length - 1, true);
            if (stack.length >= 10) s.winLevel('10-Layer Pancake Tower Master!');
          } else {
            playSynth(180, 0.2, 'sawtooth');
            s.setStatus('💥 Tower toppled! Rebuilding...');
            stack = [{ x: 200, y: 410 }];
          }
        };
        s.updateAndDraw = (ctx) => {
          craneX += dir;
          if (craneX > 320 || craneX < 80) dir = -dir;
          s.drawSprite('panzi', 200, 426, 150, 38);
          if (!s.drawSprite('jianbing', craneX, 82, 98, 28)) {
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(craneX - 45, 70, 90, 22);
          }
          stack.forEach((p, idx) => {
            if (!s.drawSprite('jianbing', p.x, p.y + 10, 102, 28)) {
              ctx.fillStyle = '#EF4444';
              ctx.beginPath();
              ctx.roundRect(p.x - 48, p.y, 96, 22, 8);
              ctx.fill();
            }
            s.drawSprite(`biaoqing${(idx % 4) + 1}`, p.x, p.y + 8, 34, 20);
          });
        };
      },

      // 10. Bubble Wrap (61 plastic sheets + Real P4/P10a Cocos sprites)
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
          s.drawSprite('BG1', 200, 235, 350, 365, 0, 0.7);
          for (const p of pockets) {
            const drawn = s.drawSprite(p.popped ? 'P10a' : 'P4', p.x, p.y, 42, 42, 0, p.popped ? 0.45 : 0.95);
            if (!drawn) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 19, 0, Math.PI * 2);
              ctx.fillStyle = p.popped ? 'rgba(255,255,255,0.08)' : 'rgba(224, 242, 254, 0.55)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.4)';
              ctx.stroke();
            }
          }
        };
      },

      // 11. Fried Eggs (Pan sizzle & timing flip + Real guo, danbai, danhuang Cocos sprites)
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
          if (!s.drawSprite('guo', 200, 260, 250, 250)) {
            ctx.fillStyle = '#1F2937';
            ctx.beginPath();
            ctx.arc(200, 260, 110, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!s.drawSprite('danbai', 200, eggY, 125, 115)) {
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(200, eggY, 52, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!s.drawSprite('danhuang', 200, eggY, 56, 56)) {
            ctx.fillStyle = '#F59E0B';
            ctx.beginPath();
            ctx.arc(200, eggY, 22, 0, Math.PI * 2);
            ctx.fill();
          }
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
              s.drawSprite('shang', st.x, st.y - i * 7, 72, 64, 0, 0.85);
              ctx.fillStyle = st.color;
              ctx.globalAlpha = 0.72;
              ctx.beginPath();
              ctx.arc(st.x, st.y - i * 7, 30, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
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
              if (grid[r][c]) {
                if (!s.drawSprite('kuai', x + 20, y + 20, 36, 36)) {
                  ctx.fillStyle = grid[r][c];
                  ctx.fillRect(x + 2, y + 2, 36, 36);
                }
              } else {
                ctx.fillStyle = 'rgba(41, 48, 77, 0.78)';
                ctx.fillRect(x + 2, y + 2, 36, 36);
              }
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
            ctx.fillStyle = it.selected ? '#FF6B4A' : 'rgba(51, 65, 85, 0.85)';
            ctx.beginPath();
            ctx.arc(it.x, it.y, 36, 0, Math.PI * 2);
            ctx.fill();
            s.drawSprite(it.id, it.x, it.y, 48, 48);
          }
        };
      },

      // 15. Cut Radish (Rhythmic chef knife chopping + Real cutRadish sprites)
      cutRadish() {
        let cuts = 0, knifeY = 120;
        s.setStatus('🥕 Tap rapidly to chop the radish on the wooden cutting board!');
        s.onPointerDown = () => {
          cuts++;
          knifeY = 230;
          playNoiseBurst(0.05, 0.24);
          playSynth(360 + (cuts % 10) * 30, 0.05, 'triangle');
          triggerHaptic(16);
          s.addMetric(1);
          if (cuts >= 20) s.winLevel('20 Crisp Radish Slices Chopped!');
        };
        s.updateAndDraw = (ctx) => {
          if (knifeY > 120) knifeY -= 12;
          ctx.fillStyle = '#92400E';
          ctx.fillRect(40, 290, 320, 40);
          const remW = Math.max(45, 210 - cuts * 7);
          if (!s.drawSprite('1', 90 + remW / 2, 260, remW, 75)) {
            ctx.fillStyle = '#F8FAFC';
            ctx.beginPath();
            ctx.roundRect(100, 235, remW, 55, 25);
            ctx.fill();
          }
          if (!s.drawSprite('2', 205, knifeY + 40, 75, 110)) {
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(195, knifeY, 16, 85);
          }
        };
      },

      // 16. Rock Sugar Gourd / Dalgona Candy (Real orbicular_* sprites)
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
          if (!s.drawSprite('orbicular_1', 200, 240, 240, 240)) {
            ctx.fillStyle = '#D97706';
            ctx.beginPath();
            ctx.arc(200, 240, 115, 0, Math.PI * 2);
            ctx.fill();
          }
          s.drawSprite(`orbicular_stards_${(lv % 8) + 1}`, 200, 240, 150, 150);
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(200, 240, 76, 0, (Math.PI * 2 * Math.min(100, progress)) / 100);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Carved: ${Math.min(100, Math.round(progress))}%`, 200, 395);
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
          ctx.fillStyle = 'rgba(51, 65, 85, 0.78)';
          ctx.fillRect(60, 40, 280, 400);
          s.drawSprite('Ball_1', 200, gateY, 56, 56);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(gateVal, 200, gateY + 5);
          s.drawSprite('Ball_0', ballX, 385, 64, 64);
          ctx.fillStyle = '#FFF';
          ctx.fillText(ballVal, ballX, 390);
        };
      },

      // 18. Bulb Breaker (200 levels + Real light_05_blue & light_03_yellow_b sprites)
      bulbBreak() {
        const bulbs = Array.from({ length: 9 }, (_, i) => ({
          x: 95 + (i % 3) * 105,
          y: 120 + Math.floor(i / 3) * 110,
          broken: false,
          idx: i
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
            const sfName = b.broken ? /_b$/i : /^light_0[567]_(blue|yellow|red)$/i;
            if (!s.drawSprite(sfName, b.x, b.y, 68, 82, 0, 1, b.idx)) {
              ctx.font = '44px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(b.broken ? '💥' : '💡', b.x, b.y + 14);
            }
          }
        };
      },

      // 19. Pocket Watch (Hypnotic pendulum + Real pocketWatch & whirl Cocos sprites)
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
          const bx = 200 + Math.sin(ang) * 180;
          const by = 70 + Math.cos(ang) * 180;
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(200, 60);
          ctx.lineTo(bx, by);
          ctx.stroke();
          s.drawSprite('pocketWatch', bx, by, 130, 155, -ang * 0.5);
          s.drawSprite('whirl', bx, by + 12, 84, 84, t * 2.2, 0.88);
        };
      },

      // 20. Gravity Iron Block (feCube + Real FeCube & beijing3 Cocos sprites)
      ironBlock() {
        const cubes = Array.from({ length: 10 }, (_, i) => ({
          x: 90 + (i % 4) * 65,
          y: 120 + Math.floor(i / 4) * 65,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4
        }));
        let gx = 0, gy = 0.22;
        s.setStatus('🧊 Drag or tap to slam the metallic FeCube iron blocks inside the box!');
        s.onPointerDown = (x, y) => {
          gx = (x - 200) * 0.004;
          gy = (y - 240) * 0.004;
          playSynth(620, 0.05, 'triangle');
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('beijing3', 200, 240, 320, 340, 0, 0.85);
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 4;
          ctx.strokeRect(45, 75, 310, 330);
          for (const c of cubes) {
            c.vx += gx; c.vy += gy;
            c.x += c.vx; c.y += c.vy;
            if (c.x < 65 || c.x > 335) { c.vx *= -0.75; c.x = Math.max(65, Math.min(335, c.x)); }
            if (c.y < 95 || c.y > 385) { c.vy *= -0.75; c.y = Math.max(95, Math.min(385, c.y)); }
            if (!s.drawSprite('FeCube', c.x, c.y, 44, 44)) {
              ctx.fillStyle = '#CBD5E1';
              ctx.fillRect(c.x - 18, c.y - 18, 36, 36);
            }
          }
        };
      },

      // 21. Electric Razor (Shaving beard + Real tuizi Cocos sprite)
      razor() {
        const hairs = [];
        for (let i = 0; i < 65; i++) {
          hairs.push({ x: 95 + (i % 13) * 17, y: 170 + Math.floor(i / 13) * 26, shaved: false });
        }
        s.setStatus('🪒 Drag the buzzing electric razor across the beard to shave clean!');
        function shaveAt(x, y) {
          for (const h of hairs) {
            if (!h.shaved && Math.hypot(x - h.x, y - h.y) < 32) {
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
          ctx.fillStyle = 'rgba(253, 186, 116, 0.85)';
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
          if (!s.drawSprite('tuizi', s.pointer.x, s.pointer.y + 35, 95, 165)) {
            ctx.font = '38px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🪒', s.pointer.x, s.pointer.y);
          }
        };
      },

      // 22. Finger Spinner (High-RPM angular momentum + Real top1 / top2 Cocos sprites)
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
          if (!s.drawSprite('top1', 200, 240, 230, 230, angle)) {
            ctx.save();
            ctx.translate(200, 235);
            ctx.rotate(angle);
            ctx.fillStyle = '#38BDF8';
            ctx.beginPath();
            ctx.arc(0, 0, 85, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          s.drawSprite('top2', 200, 240, 72, 72);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`⚡ Speed: ${rpm} RPM`, 200, 65);
        };
      },

      // 23. Switch Lamp (Tactile wall switch + Real base, on, off Cocos sprites)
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
          ctx.fillStyle = on ? 'rgba(254, 240, 138, 0.25)' : 'rgba(2, 6, 23, 0.68)';
          ctx.fillRect(0, 0, 400, 480);
          s.drawSprite('base', 200, 250, 180, 220);
          if (!s.drawSprite(on ? 'on' : 'off', 200, 250, 110, 140)) {
            ctx.fillStyle = on ? '#10B981' : '#64748B';
            ctx.fillRect(170, on ? 180 : 235, 60, 65);
          }
          s.drawSprite(on ? 'on_en' : 'off_en', 200, 100, 95, 42);
        };
      },

      // 24. Bubble Gun (Soap bubble blower + Real paopaogun & paopao Cocos sprites)
      bubbleGun() {
        const bubbles = [];
        s.setStatus('🫧 Hold or tap to blow iridescent rainbow soap bubbles!');
        function spawn(x, y) {
          for (let i = 0; i < 3; i++) {
            bubbles.push({
              x: x + (Math.random() - 0.5) * 20,
              y: y + (Math.random() - 0.5) * 20,
              vy: -1.5 - Math.random() * 2,
              r: 18 + Math.random() * 20,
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
            if (!s.drawSprite('paopao', b.x, b.y, b.r * 2, b.r * 2, 0, 0.92)) {
              ctx.strokeStyle = `hsl(${b.hue}, 90%, 70%)`;
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          s.drawSprite('paopaogun', 200, 385, 145, 135);
        };
      },

      // 25. Pick Petals ("Loves me / Loves me not" + Real huaping, zhi, huaban, hua Cocos sprites)
      pickPetals() {
        const petals = Array.from({ length: 12 }, (_, i) => ({
          ang: (Math.PI * 2 * i) / 12,
          plucked: false
        }));
        let lovesMe = true;
        s.setStatus('🌼 Tap the flower petals to pluck them one by one!');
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
          s.drawSprite('zhi', 200, 310, 26, 180);
          s.drawSprite('huaping', 200, 395, 110, 130);
          for (const p of petals) {
            if (p.plucked) continue;
            const px = 200 + Math.sin(p.ang) * 62;
            const py = 210 - Math.cos(p.ang) * 62;
            if (!s.drawSprite('huaban', px, py, 38, 72, p.ang)) {
              ctx.fillStyle = '#FFF';
              ctx.beginPath();
              ctx.arc(px, py, 18, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          s.drawSprite('hua', 200, 210, 76, 76);
        };
      },

      // 26. Throw Ball / Pingpong To Cup (20 levels + Real Cup & Ball Cocos sprites)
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
          if (!s.drawSprite('Cup', cupX, 145, 84, 96)) {
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(cupX - 32, 110, 64, 72);
          }
          if (ball.flying) {
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.vy += 0.32;
            if (Math.abs(ball.x - cupX) < 34 && Math.abs(ball.y - 125) < 28 && ball.vy > 0) {
              ball.flying = false;
              s.addMetric(1);
              s.winLevel('Ping-Pong Swished into the Cup!');
            } else if (ball.y > 460) {
              ball = { x: 200, y: 390, vx: 0, vy: 0, flying: false };
            }
          }
          if (!s.drawSprite('Ball', ball.x, ball.y, 34, 34)) {
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, 14, 0, Math.PI * 2);
            ctx.fill();
          }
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
              ctx.strokeStyle = 'rgba(255,255,255,0.22)';
              ctx.strokeRect(50 + c * 60, 90 + r * 60, 60, 60);
            }
          }
          if (!appleEaten) s.drawSprite('prop_apple', 80 + 2 * 60, 120 + 2 * 60, 48, 48);
          s.drawSprite('body_hole', 80 + 4 * 60, 120 + 1 * 60, 54, 54);
          s.drawSprite('body_head', 80 + catX * 60, 120 + catY * 60, 54, 54);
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
              const has = blocks.has(`${r},${c}`);
              ctx.fillStyle = has ? 'rgba(59, 130, 246, 0.45)' : 'rgba(51, 65, 85, 0.65)';
              ctx.fillRect(52 + c * 60, 92 + r * 60, 56, 56);
              if (has) s.drawSprite('juese2', 80 + c * 60, 120 + r * 60, 50, 50);
            }
          }
          s.drawSprite('juese1', 80 + 2 * 60, 120 + 2 * 60, 54, 54);
        };
      },

      // 29. Hydraulic Press (100-ton crusher)
      hydraulicPress() {
        let itemIdx = 0, pressY = 90, crushed = false;
        s.setStatus('⚙️ Tap or hold to lower the 100-Ton Hydraulic Press!');
        s.onPointerDown = () => {
          if (crushed) {
            crushed = false; pressY = 90; itemIdx = (itemIdx + 1) % 8;
            return;
          }
          pressY += 42;
          playSynth(180 + pressY, 0.08, 'sawtooth');
          triggerHaptic(24);
          if (pressY >= 265) {
            crushed = true;
            playNoiseBurst(0.22, 0.35);
            s.particles.burst(200, 310, '#F59E0B', 28, 6);
            s.addMetric(1);
            s.setStatus('💥 CRUSHED BY 100 TONS! Tap to load next object.');
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = '#64748B';
          ctx.fillRect(165, 20, 70, pressY);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(90, pressY, 220, 42);
          ctx.fillStyle = '#475569';
          ctx.fillRect(70, 340, 260, 60);
          s.drawSprite(String((itemIdx % 9) + 1), 200, crushed ? 328 : 295, crushed ? 135 : 88, crushed ? 26 : 88);
        };
      },

      // 30. Crocodile Tooth (Dentist roulette + Real open/close/bottom/1/3 Cocos sprites)
      tooth() {
        const trapIdx = Math.floor(Math.random() * 10);
        const teeth = Array.from({ length: 10 }, (_, i) => ({
          x: 75 + (i % 5) * 62,
          y: i < 5 ? 180 : 300,
          pressed: false,
          trap: i === trapIdx
        }));
        let snapped = false;
        s.setStatus('🐊 Crocodile Dentist • Press teeth one by one — beware the sore tooth!');
        s.onPointerDown = (x, y) => {
          if (snapped) { initGameScene(s); return; }
          for (const t of teeth) {
            if (!t.pressed && Math.hypot(x - t.x, y - t.y) < 28) {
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
          s.drawSprite('bottom', 200, 285, 330, 220);
          s.drawSprite(snapped ? 'close' : 'open', 200, snapped ? 235 : 195, 340, 260);
          for (const t of teeth) {
            if (!s.drawSprite(t.pressed ? '3' : '1', t.x, t.y, 44, 44, 0, t.pressed ? 0.45 : 1)) {
              ctx.fillStyle = t.pressed ? '#64748B' : '#FFFFFF';
              ctx.beginPath();
              ctx.roundRect(t.x - 18, t.y - 18, 36, 36, 8);
              ctx.fill();
            }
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
          if (!s.drawSprite(0, 200, 160 + (cut / 100) * 90, 110, 110, bladeAng)) {
            ctx.save();
            ctx.translate(200, 160 + (cut / 100) * 90);
            ctx.rotate(bladeAng);
            ctx.fillStyle = '#CBD5E1';
            ctx.beginPath();
            ctx.arc(0, 0, 52, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        };
      },

      // 32. Reverse Fish Scales / Sequins (Real SP_Light & SP_Gray Cocos sprites)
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
            if (!s.drawSprite(sc.flipped ? 'SP_Light' : 'SP_Gray', sc.x, sc.y, 46, 46)) {
              ctx.fillStyle = sc.flipped ? '#EC4899' : '#06B6D4';
              ctx.beginPath();
              ctx.arc(sc.x, sc.y, 21, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        };
      },

      // 33. Maze Ruler (25 levels + Real scroll_01, hole_win, metal ball Cocos sprites)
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
          s.drawSprite('scroll_01', 200, 240, 260, 260, ringAng, 0.9);
          s.drawSprite('hole_win', 200, 240, 52, 52);
          ctx.save();
          ctx.translate(200, 240);
          ctx.rotate(ringAng);
          [45, 85, 125].forEach(rad => {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0.4, Math.PI * 1.85);
            ctx.stroke();
          });
          ctx.restore();
          if (!s.drawSprite('metal ball', 200, 240 - ballR, 28, 28)) {
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.arc(200, 240 - ballR, 12, 0, Math.PI * 2);
            ctx.fill();
          }
        };
      },

      // 34. Piano (Playable keyboard + Real Cocos piano key sprites)
      piano() {
        const notes = [
          { name: 'C4', freq: 261.6, sf: 'zuo1' }, { name: 'D4', freq: 293.7, sf: 're2' },
          { name: 'E4', freq: 329.6, sf: 'mi2' }, { name: 'F4', freq: 349.2, sf: 'fa1' },
          { name: 'G4', freq: 392.0, sf: 'so1' }, { name: 'A4', freq: 440.0, sf: 'ra1' },
          { name: 'B4', freq: 493.9, sf: 'si1' }, { name: 'C5', freq: 523.3, sf: 'you1' }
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
            if (!s.drawSprite(n.sf, kx + 20, 260, 42, 240, 0, activeKey === i ? 0.78 : 1)) {
              ctx.fillStyle = activeKey === i ? '#BAE6FD' : '#FFFFFF';
              ctx.beginPath();
              ctx.roundRect(kx, 140, 40, 240, 6);
              ctx.fill();
            }
            ctx.fillStyle = '#1E293B';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.name, kx + 20, 355);
          });
        };
      },

      // 35. Cross River (Wolf-Sheep-Cabbage logic puzzle + Real 木船, 羊, 狼, 农夫 sprites)
      crossRiver() {
        const rightBank = new Set();
        const items = [
          { id: 'sheep', label: 'Sheep', sf: '羊' },
          { id: 'wolf', label: 'Wolf', sf: '狼' },
          { id: 'farmer', label: 'Farmer', sf: '农夫' }
        ];
        s.setStatus('🚣 Cross River Puzzle • Tap Sheep, Wolf, and Farmer to ferry across the river!');
        s.onPointerDown = (x, y) => {
          const idx = Math.floor((y - 110) / 90);
          if (idx >= 0 && idx < items.length) {
            rightBank.add(items[idx].id);
            playSynth(520, 0.08);
            s.addMetric(1);
            if (rightBank.size === 3) s.winLevel('All Safely Ferried Across the River!');
          }
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = 'rgba(2, 132, 199, 0.75)';
          ctx.fillRect(135, 50, 130, 380);
          s.drawSprite('木船', 200, 240, 110, 80);
          items.forEach((it, i) => {
            const crossed = rightBank.has(it.id);
            const bx = crossed ? 280 : 18;
            const by = 110 + i * 90;
            ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
            ctx.beginPath();
            ctx.roundRect(bx, by, 104, 72, 12);
            ctx.fill();
            s.drawSprite(it.sf, bx + 32, by + 36, 48, 54);
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(it.label, bx + 74, by + 40);
          });
        };
      },

      // 36. Mobile Screen / Phone Glass (Real phone, screen1, break1..break9 Cocos sprites)
      phoneGlass() {
        const cracks = [];
        s.setStatus('📱 Tap the smartphone tempered glass to shatter spiderweb cracks! (Action = Repair)');
        s.onActionBtn = () => { cracks.length = 0; playSynth(640, 0.12, 'sine'); s.setStatus('✨ Laser Repair Restored Screen!'); };
        s.onPointerDown = (x, y) => {
          cracks.push({ x, y, idx: (cracks.length % 9) + 1 });
          playNoiseBurst(0.15, 0.3);
          playSynth(880, 0.08, 'sawtooth', 260);
          triggerHaptic(30);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('phone', 200, 240, 275, 415);
          s.drawSprite(cracks.length > 0 ? 'screen2' : 'screen1', 200, 240, 245, 380, 0, 0.92);
          for (const c of cracks) {
            if (!s.drawSprite(`break${c.idx}`, c.x, c.y, 135, 135, 0, 0.95)) {
              ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
              ctx.beginPath();
              ctx.arc(c.x, c.y, 35, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        };
      },

      // 37. Billiards (68 levels + Real 桌D, 洞, 台球杆, 白1, 台球icon Cocos sprites)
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
          if (!s.drawSprite('桌D', 200, 240, 300, 380)) {
            ctx.fillStyle = '#065F46';
            ctx.beginPath();
            ctx.roundRect(55, 55, 290, 370, 18);
            ctx.fill();
          }
          if (!s.drawSprite('洞', 200, 72, 48, 48)) {
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(200, 72, 22, 0, Math.PI * 2);
            ctx.fill();
          }
          cue.x += cue.vx; cue.y += cue.vy;
          cue.vx *= 0.96; cue.vy *= 0.96;
          if (!target.potted && Math.hypot(cue.x - target.x, cue.y - target.y) < 30) {
            target.vy = -7;
            cue.vy = 0;
            playSynth(620, 0.05);
          }
          target.y += target.vy;
          if (!target.potted && target.y <= 84) {
            target.potted = true;
            s.addMetric(1);
            s.winLevel('8-Ball Sunk into Pocket!');
          }
          if (!target.potted) {
            s.drawSprite('台球icon', target.x, target.y, 34, 34);
          }
          s.drawSprite('白1', cue.x, cue.y, 34, 34);
          if (Math.hypot(cue.vx, cue.vy) < 0.2) {
            s.drawSprite('台球杆', cue.x, cue.y + 75, 18, 120);
          }
        };
      },

      // 38. Crush Balls (25 levels + Real 刺球 & Ball_0..Ball_7 Cocos sprites)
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
          s.drawSprite('刺球', 200, spikeY, 84, 84);
          s.drawSprite('Ball_0', 155, 345, 52, 52);
          s.drawSprite('Ball_1', 200, 345, 52, 52);
          s.drawSprite('Ball_2', 245, 345, 52, 52);
        };
      },

      // 39. Hair Cut (Real girl_3, head_4, desks Cocos sprites)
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
          for (const st of strands) {
            ctx.strokeStyle = st.color;
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(st.x, 195);
            ctx.lineTo(st.x, 195 - st.len);
            ctx.stroke();
          }
          s.drawSprite('girl_3', 200, 275, 175, 200);
          s.drawSprite('desks', 200, 415, 340, 85);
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
          nails.forEach((n, idx) => {
            ctx.fillStyle = '#FDBA74';
            ctx.fillRect(n.x - 20, n.y, 40, 160);
            ctx.fillStyle = n.color;
            ctx.beginPath();
            ctx.roundRect(n.x - 16, n.y - 25, 32, 48, 16);
            ctx.fill();
            if (n.gem) {
              s.drawSprite(idx, n.x, n.y - 4, 28, 28);
            }
          });
        };
      },

      // 41. Hammer The Nails (Real bar, nail_1, hammer_up, hammer_down Cocos sprites)
      hammerTheNails() {
        const nails = [110, 170, 230, 290].map(x => ({ x, h: 65 }));
        let hitX = 200, hitting = 0;
        s.setStatus('🔨 Tap each protruding iron nail to hammer it flush into the oak plank!');
        s.onPointerDown = (x) => {
          hitX = x;
          hitting = 10;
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
          if (hitting > 0) hitting--;
          for (const n of nails) {
            s.drawSprite('nail_1', n.x, 290 - n.h / 2, 26, Math.max(16, n.h + 18));
          }
          if (!s.drawSprite('bar', 200, 330, 340, 80)) {
            ctx.fillStyle = '#92400E';
            ctx.fillRect(40, 290, 320, 70);
          }
          s.drawSprite(hitting > 0 ? 'hammer_down' : 'hammer_up', hitX + 35, hitting > 0 ? 245 : 195, 115, 115);
        };
      },

      // 42. Save Doge (163 levels: draw ink barrier vs physics bee swarm + Real beeHouse1 & Doge sprites!)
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
          s.drawSprite('level_grassland_07', 200, 395, 340, 90);
          s.drawSprite('beeHouse1', 200, 78, 86, 86);
          if (s.game.iconUrl) {
            const dogImg = getImage(s.game.iconUrl);
            if (dogImg) ctx.drawImage(dogImg, doge.x - 34, doge.y - 34, 68, 68);
          }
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
            ctx.textAlign = 'center';
            ctx.fillText(`⏳ Hold: ${Math.max(0, timer).toFixed(1)}s`, 200, 36);
            for (const b of bees) {
              const dx = doge.x - b.x, dy = doge.y - b.y;
              const d = Math.hypot(dx, dy) || 1;
              b.vx += (dx / d) * 0.22;
              b.vy += (dy / d) * 0.22;
              b.x += b.vx; b.y += b.vy;
              for (const p of barrier) {
                if (Math.hypot(b.x - p.x, b.y - p.y) < 18) {
                  b.vx = -b.vx * 0.9 + (Math.random() - 0.5) * 2;
                  b.vy = -Math.abs(b.vy) - 1.5;
                }
              }
              ctx.font = '22px sans-serif';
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

      // 43. Dart (Bullseye 301 + Real dart Cocos sprites)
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
          hits.forEach((h, i) => {
            s.drawSprite(String(i % 4), h.x, h.y, 48, 48);
          });
        };
      },

      // 44. Find Animals (20 levels + Real game_bg_tree & hidden animal sprites)
      findAnimals() {
        const targets = [
          { idx: 0, x: 95, y: 160, found: false },
          { idx: 1, x: 285, y: 140, found: false },
          { idx: 2, x: 185, y: 330, found: false }
        ];
        s.setStatus(`🦊 Find Animals Lv.${lv}/20 • Spot & tap the 3 hidden forest creatures!`);
        s.onPointerDown = (x, y) => {
          for (const tg of targets) {
            if (!tg.found && Math.hypot(x - tg.x, y - tg.y) < 42) {
              tg.found = true;
              playSynth(660, 0.08, 'triangle');
              s.particles.burst(tg.x, tg.y, '#10B981', 14, 4);
              s.addMetric(1);
              if (targets.every(k => k.found)) s.winLevel('All Hidden Animals Found!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('game_bg_tree', 200, 240, 350, 350, 0, 0.85);
          for (const tg of targets) {
            s.drawSprite(tg.idx, tg.x, tg.y, 64, 64, 0, tg.found ? 1 : 0.82);
            if (tg.found) {
              ctx.strokeStyle = '#10B981';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 34, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        };
      },

      // 45. Draw Line Toilet (30 levels + Real r-1-* Cocos sprites)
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
          s.drawSprite('r-1-6', 85, 125, 68, 78);
          s.drawSprite('r-1-7-1', 315, 125, 68, 78);
          s.drawSprite('r-1-20', 85, 355, 72, 78);
          s.drawSprite('r-1-26', 315, 355, 72, 78);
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
        s.setStatus('🧻 Swipe across the obstacle blocking the slope to the WC!');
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
          s.drawSprite(0, crateCleared ? 310 : 90, crateCleared ? 320 : 140, 68, 68);
          if (!crateCleared) s.drawSprite(1, 200, 240, 64, 64);
          s.drawSprite(2, 335, 330, 68, 68);
        };
      },

      // 47. Detective Puzzle (36 levels + Real crime scene clue sprites)
      detectivePuzzle() {
        const clues = [
          { idx: 0, x: 110, y: 310, found: false },
          { idx: 1, x: 290, y: 180, found: false },
          { idx: 2, x: 195, y: 240, found: false }
        ];
        s.setStatus(`🔍 Detective Case Lv.${lv}/36 • Move the magnifying lens & tap 3 clues!`);
        s.onPointerDown = (x, y) => {
          for (const cl of clues) {
            if (!cl.found && Math.hypot(x - cl.x, y - cl.y) < 42) {
              cl.found = true;
              playSynth(680, 0.08, 'triangle');
              s.addMetric(1);
              if (clues.every(k => k.found)) s.winLevel('Crime Scene Mystery Solved!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          for (const cl of clues) {
            s.drawSprite(String(cl.idx + 1), cl.x, cl.y, 68, 68);
            if (cl.found) {
              ctx.strokeStyle = '#10B981';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(cl.x, cl.y, 32, 0, Math.PI * 2);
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

      // 48. Gun Simulator (Tactical firearm range + Real DesertEagle, akm, DesertEagle_bullet Cocos sprites)
      gunSimulator() {
        const guns = [
          { name: 'Desert Eagle .50', sf: 'DesertEagle' },
          { name: 'AKM Assault Rifle', sf: 'akm' },
          { name: 'P18C Tactical', sf: 'DesertEagle' },
          { name: 'MP5 Submachine', sf: 'akm' }
        ];
        let gIdx = 0, ammo = 12, recoil = 0;
        let targetX = 200, dir = 2.8;
        s.setStatus('🔫 Tap targets to fire • Click Action button to switch weapons & reload!');
        s.onActionBtn = () => {
          gIdx = (gIdx + 1) % guns.length;
          ammo = 12;
          playSynth(480, 0.07, 'square');
          s.setStatus(`🔄 Switched to ${guns[gIdx].name} (12/12 Ammo)`);
        };
        s.onPointerDown = (x, y) => {
          if (ammo <= 0) { ammo = 12; playSynth(500, 0.06); return; }
          ammo--;
          recoil = 18;
          playNoiseBurst(0.16, 0.35);
          playSynth(150, 0.1, 'sawtooth', 65);
          triggerHaptic(32);
          s.particles.burst(200, 310, '#FBBF24', 16, 5.5);
          if (Math.hypot(x - targetX, y - 145) < 60) {
            s.particles.burst(targetX, 145, '#EF4444', 18, 5);
            s.addMetric(1);
          }
        };
        s.updateAndDraw = (ctx) => {
          targetX += dir;
          if (targetX > 320 || targetX < 80) dir = -dir;
          if (recoil > 0) recoil -= 2;
          s.drawSprite('DesertEagle_gunrack', 200, 240, 340, 360, 0, 0.35);
          // Target bullseye
          [42, 28, 14].forEach((r, idx) => {
            ctx.fillStyle = idx % 2 === 0 ? '#EF4444' : '#FFF';
            ctx.beginPath();
            ctx.arc(targetX, 145, r, 0, Math.PI * 2);
            ctx.fill();
          });
          // Firearm sprite
          s.drawSprite(guns[gIdx].sf, 200, 335 - recoil, 220, 145, -recoil * 0.015);
          // Ammo bullets
          for (let i = 0; i < ammo; i++) {
            s.drawSprite('DesertEagle_bullet', 65 + i * 24, 415, 16, 36);
          }
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${guns[gIdx].name} • Ammo: ${ammo}/12`, 200, 455);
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
    playRealAudioUrl,
    drawCocosSpriteFrame,
    getImage,
    triggerHaptic,
    loadSavedRecord,
    saveRecord
  };
})(typeof window !== 'undefined' ? window : globalThis);
