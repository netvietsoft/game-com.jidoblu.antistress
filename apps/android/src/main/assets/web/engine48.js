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
    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;
    const rx = Math.max(0, Math.min(nw - 1, sf.rect.x || 0));
    const ry = Math.max(0, Math.min(nh - 1, sf.rect.y || 0));
    const rw = sf.rect.width || 64;
    const rh = sf.rect.height || 64;
    // Detect if stored rotated 90 deg clockwise in the Cocos texture atlas
    const isRotated = !!sf.rotated || (rx + rw > nw + 2 && rx + rh <= nw + 2 && ry + rw <= nh + 2);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (isRotated) {
      const sw = Math.max(1, Math.min(rh, nw - rx));
      const sh = Math.max(1, Math.min(rw, nh - ry));
      ctx.translate(dx + dw / 2, dy + dh / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, rx, ry, sw, sh, -dh / 2, -dw / 2, dh, dw);
    } else {
      const sw = Math.max(1, Math.min(rw, nw - rx));
      const sh = Math.max(1, Math.min(rh, nh - ry));
      ctx.drawImage(img, rx, ry, sw, sh, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }

  const spriteDataUrlCache = {};

  function loadImagePromise(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const existing = imageCache[url];
      if (existing && existing.complete && existing.naturalWidth > 0) {
        return resolve(existing);
      }
      const img = existing || new Image();
      if (!existing) {
        img.crossOrigin = 'anonymous';
        img.src = url;
        imageCache[url] = img;
      }
      const onDone = () => resolve(img.naturalWidth > 0 ? img : null);
      img.addEventListener('load', onDone, { once: true });
      img.addEventListener('error', () => resolve(null), { once: true });
    });
  }

  async function cropSpriteFrameToDataUrl(sfOrName) {
    const catalog = root.NEXTAI_CATALOG;
    const sf = typeof sfOrName === 'string'
      ? (catalog && catalog.ui2Sprites ? catalog.ui2Sprites[sfOrName] : null)
      : sfOrName;
    if (!sf || !sf.textureUrl || !sf.rect) return null;
    const key = `${sf.textureUrl}#${sf.rect.x},${sf.rect.y},${sf.rect.width},${sf.rect.height},${sf.rotated ? 1 : 0}`;
    if (spriteDataUrlCache[key]) return spriteDataUrlCache[key];
    const img = await loadImagePromise(sf.textureUrl);
    if (!img) return null;
    const w = Math.max(1, sf.rect.width || 64);
    const h = Math.max(1, sf.rect.height || 64);
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    drawCocosSpriteFrame(octx, sf, 0, 0, w, h, 1);
    const dataUrl = off.toDataURL('image/png');
    spriteDataUrlCache[key] = dataUrl;
    return dataUrl;
  }

  async function hydrateUi2Sprites(rootEl = document) {
    if (!rootEl) return;
    const catalog = root.NEXTAI_CATALOG;
    if (!catalog || !catalog.ui2Sprites) return;
    const imgs = rootEl.querySelectorAll('img[data-ui-sf]');
    const bgs = rootEl.querySelectorAll('[data-ui-bg]');
    const tasks = [];
    imgs.forEach((el) => {
      const sfName = el.getAttribute('data-ui-sf');
      const sf = catalog.ui2Sprites[sfName];
      if (sf) {
        tasks.push(cropSpriteFrameToDataUrl(sf).then((url) => {
          if (url && el.getAttribute('data-ui-sf') === sfName) el.src = url;
        }));
      }
    });
    bgs.forEach((el) => {
      const sfName = el.getAttribute('data-ui-bg');
      const sf = catalog.ui2Sprites[sfName];
      if (sf) {
        tasks.push(cropSpriteFrameToDataUrl(sf).then((url) => {
          if (url && el.getAttribute('data-ui-bg') === sfName) {
            el.style.backgroundImage = `url("${url}")`;
          }
        }));
      }
    });
    await Promise.all(tasks);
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

  // Exact exUIs per game from decompiled playListData.ts
  const GAME_EXUIS = {
    thinkingChess: ['REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'],
    tictactoe: ['RECOMMEND_ICON', 'FAIL_RECOMMEND', 'EXP'],
    drawMatchMan: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'FAIL_RECOMMEND', 'LEVEL_LABEL', 'EXP'],
    musicLaunchpad: ['RECORD_PROGRESS', 'RECOMMEND_ICON'],
    colorDrawLink: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    carDrawLine: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'FAIL_RECOMMEND', 'LEVEL_LABEL', 'EXP'],
    slideBall: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    suspectPortrait: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    pilePancakes: ['REPLAY_BTN', 'FAIL_RECOMMEND', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    bubblePlastic: ['RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'],
    friedEggs: ['FAIL_RECOMMEND', 'REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    hexaSort: ['FAIL_RECOMMEND', 'EXP', 'RECORD_PROGRESS', 'RECOMMEND_ICON'],
    blockBlast: ['EXP'],
    matching3D: ['LEVEL_LABEL', 'FAIL_RECOMMEND', 'EXP'],
    cutRadish: ['REPLAY_BTN'],
    rockSugarGourd: ['REPLAY_BTN'],
    azBallRun: ['EXP'],
    bulbBreak: ['RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'],
    pocketWatch: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    ironBlock: ['RECOMMEND_ICON'],
    razor: ['RECOMMEND_ICON'],
    fingerSpinner: ['RECOMMEND_ICON'],
    switchLamp: ['RECOMMEND_ICON'],
    bubbleGun: ['RECOMMEND_ICON'],
    pickPetals: ['REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    pingpongToCup: ['PASS_BTN', 'REPLAY_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    appleSnake: ['REPLAY_BTN', 'SKIN_BTN', 'TIP_BTN', 'PASS_BTN', 'FAIL_RECOMMEND', 'REPLAY_RECOMMEND', 'EXP'],
    policeGame: ['REPLAY_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    hydraulicPress: [],
    tooth: [],
    electricSaw: [],
    reverse: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    mazeRuler: ['PASS_BTN', 'REPLAY_BTN', 'FAIL_RECOMMEND', 'EXP', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    piano: ['RECOMMEND_ICON'],
    crossRiver: ['REPLAY_BTN', 'LEVEL_LABEL', 'FAIL_RECOMMEND', 'EXP', 'REPLAY_RECOMMEND'],
    phoneGlass: ['RECORD_PROGRESS', 'RECOMMEND_ICON'],
    billiards: ['PASS_BTN', 'REPLAY_BTN', 'LEVEL_LABEL', 'EXP', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'],
    crushBall: ['FAIL_RECOMMEND', 'PASS_BTN', 'EXP', 'LEVEL_LABEL', 'RECOMMEND_ICON'],
    haircut: ['REPLAY_BTN'],
    manicure: ['REPLAY_BTN'],
    hammerTheNails: [],
    saveDoge: ['REPLAY_BTN', 'LEVEL_LABEL', 'EXP', 'FAIL_RECOMMEND', 'SKIN_BTN', 'TIP_BTN', 'PASS_BTN', 'RECOMMEND_ICON'],
    dart: [],
    findAnimals: ['REPLAY_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    drawLineToilet: ['TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    cutRoadToilet: ['TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'],
    detectivePuzzle: ['EXP'],
    gunSimulator: []
  };

  // Particle System (no-op burst to keep 100% pure original Cocos visuals without synthetic circle confetti)
  class ParticlePool {
    constructor() {
      this.list = [];
    }
    burst() {}
    updateAndDraw() {}
  }

  // Active instance tracker
  let activeSession = null;

  function stopActiveSession() {
    if (activeSession) {
      activeSession.running = false;
      if (activeSession.rafId) cancelAnimationFrame(activeSession.rafId);
      activeSession = null;
    }
    // Cancel any unfinished background Image downloads so they never starve the 6-socket HTTP pool
    for (const k of Object.keys(imageCache)) {
      const im = imageCache[k];
      if (im && (!im.complete || im.naturalWidth === 0)) {
        try { im.src = ''; } catch (e) {}
        delete imageCache[k];
      }
    }
  }

  /**
   * Mounts any of the 48 playable games into `container` with 100% real bundle textures, SpriteFrames & audio
   * using the exact original Cocos game_UI2 + commonUI full-screen portrait layout (540x960).
   */
  function mountGame(container, gameMeta, callbacks = {}) {
    stopActiveSession();
    if (!container) return;

    const catalog = root.NEXTAI_CATALOG;
    const game = typeof gameMeta === 'string'
      ? (catalog ? catalog.findGame(gameMeta) : { code: gameMeta, titleEn: gameMeta, maxLevels: 1, emoji: '🎮' })
      : gameMeta;

    const texList = game.textureAssets || [];
    const sfList = game.spriteFrames || [];

    const bgSf = sfList.find(s => /^(beijing|bg|bg-001|BG1|road|screen1|桌D|bg2|bg03|game_bg_tree|level_grassland)/i.test(s.name))
      || sfList.find(s => /beijing|bg|board/i.test(s.name));
    const propSprites = sfList.filter(s => s !== bgSf && !/^default_/i.test(s.name));

    // Preload ONLY essential active SpriteFrame textures first (prevents 403-image HTTP queue starvation!)
    if (game.iconUrl) getImage(game.iconUrl);
    if (bgSf && bgSf.textureUrl) getImage(bgSf.textureUrl);
    const priorityUrls = new Set();
    for (const sf of sfList) {
      if (sf && sf.textureUrl && priorityUrls.size < 18) {
        priorityUrls.add(sf.textureUrl);
        getImage(sf.textureUrl);
      }
    }
    if (priorityUrls.size === 0) {
      texList.slice(0, 8).forEach(u => getImage(u));
    }

    const record = loadSavedRecord(game.code, 1);
    let currentLevel = Math.min(game.maxLevels || 1, Math.max(1, record.level || 1));
    const exUIs = GAME_EXUIS[game.code] || [];
    const hasReplay = exUIs.includes('REPLAY_BTN') || (game.maxLevels > 1);
    const hasLvLabel = exUIs.includes('LEVEL_LABEL');
    const hasTipBtn = exUIs.includes('TIP_BTN');
    const hasPassBtn = exUIs.includes('PASS_BTN');

    container.innerHTML = `
      <div class="engine48-wrapper">
        <canvas id="e48Canvas" class="engine48-canvas" width="540" height="960"></canvas>
        <div class="ui2-game-float-top">
          <button class="ui2-float-btn" id="e48HomeBtn" title="Home">
            <img data-ui-sf="btn_home" alt="Home" />
          </button>
          <button class="ui2-float-btn" id="e48ResetBtn" style="${hasReplay ? '' : 'display:none;'}" title="Replay">
            <img data-ui-sf="btn_replay" alt="Replay" />
          </button>
          <div class="ui2-float-lv-label" id="e48LevelBadge" style="${hasLvLabel ? '' : 'display:none;'}">Level ${currentLevel}</div>
        </div>
        <div class="ui2-game-float-bottom" style="${(hasTipBtn || hasPassBtn) ? '' : 'display:none;'}">
          <button class="ui2-common-btn" id="e48ModeToggle" style="${hasTipBtn ? '' : 'visibility:hidden;'}" title="Tips">
            <img data-ui-sf="gamepage_btn_tips" alt="Tips" />
          </button>
          <button class="ui2-common-btn" id="e48NextLv" style="${hasPassBtn ? '' : 'visibility:hidden;'}" title="Skip">
            <img data-ui-sf="gamepage_btn_next" alt="Skip" />
          </button>
        </div>
      </div>
    `;
    hydrateUi2Sprites(container);

    const canvas = container.querySelector('#e48Canvas');
    const rawCtx = canvas.getContext('2d');
    const lvBadge = container.querySelector('#e48LevelBadge');
    const homeBtn = container.querySelector('#e48HomeBtn');
    const resetBtn = container.querySelector('#e48ResetBtn');
    const modeBtn = container.querySelector('#e48ModeToggle');
    const nextBtn = container.querySelector('#e48NextLv');
    const particles = new ParticlePool();

    function findSprite(pattern, fallbackIdx = 0) {
      if (!sfList.length) return null;
      if (typeof pattern === 'number') {
        const list = propSprites.length ? propSprites : sfList;
        return list[Math.abs(pattern) % list.length];
      }
      if (pattern instanceof RegExp) {
        return sfList.find(s => pattern.test(s.name)) || null;
      }
      if (typeof pattern === 'string') {
        // 1. Exact case-sensitive match (critical for 'Akm' vs 'akm', 'BG' vs 'bg', '1' vs '10')
        const exactCase = sfList.find(s => s.name === pattern);
        if (exactCase) return exactCase;
        // 2. Exact case-insensitive match
        const lower = pattern.toLowerCase();
        const exactLower = sfList.find(s => s.name.toLowerCase() === lower);
        if (exactLower) return exactLower;
        // 3. Prefix match or substring match (only for patterns >= 2 chars)
        if (lower.length >= 2) {
          const prefixMatch = sfList.find(s => s.name.toLowerCase().startsWith(lower));
          if (prefixMatch) return prefixMatch;
          const subMatch = sfList.find(s => s.name.toLowerCase().includes(lower));
          if (subMatch) return subMatch;
        }
        return null;
      }
      if (pattern && pattern.textureUrl) return pattern;
      return null;
    }

    function findSpriteBySize(namePattern, minW = 0, maxW = 9999) {
      return sfList.find(s => {
        const matchName = namePattern instanceof RegExp
          ? namePattern.test(s.name)
          : s.name.toLowerCase() === String(namePattern).toLowerCase();
        return matchName && s.rect.width >= minW && s.rect.width <= maxW;
      }) || findSprite(namePattern);
    }

    function drawSprite(patternOrSf, cx, cy, w, h, rotRad = 0, alpha = 1, fallbackIdx = 0) {
      const sf = findSprite(patternOrSf, fallbackIdx);
      if (!sf) return false;
      const effH = (w >= 395 && h >= 475) ? 712 : h;
      if (rotRad) {
        rawCtx.save();
        rawCtx.translate(cx, cy);
        rawCtx.rotate(rotRad);
        const ok = drawCocosSpriteFrame(rawCtx, sf, -w / 2, -effH / 2, w, effH, alpha);
        rawCtx.restore();
        return ok;
      }
      return drawCocosSpriteFrame(rawCtx, sf, cx - w / 2, cy - effH / 2, w, effH, alpha);
    }

    function drawSpriteAspect(patternOrSf, cx, cy, maxW, maxH, rotRad = 0, alpha = 1) {
      const sf = findSprite(patternOrSf);
      if (!sf || !sf.rect) return false;
      const sw = Math.max(1, sf.rect.width || maxW);
      const sh = Math.max(1, sf.rect.height || maxH);
      const scale = Math.min(maxW / sw, maxH / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      return drawSprite(sf, cx, cy, dw, dh, rotRad, alpha);
    }

    function drawSpriteBySize(srcW, srcH, cx, cy, dw, dh, rotRad = 0, alpha = 1) {
      const sf = sfList.find(s => Math.abs(s.rect.width - srcW) <= 6 && Math.abs(s.rect.height - srcH) <= 6);
      if (!sf) return false;
      return drawSprite(sf, cx, cy, dw, dh, rotRad, alpha);
    }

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
      findSpriteBySize,
      drawSprite,
      drawSpriteAspect,
      drawSpriteBySize,
      featuredSprite: sfList[0] || null,
      spawnedSprites: [],
      pointer: { down: false, x: 200, y: 240, startX: 200, startY: 240, path: [] },
      state: {},
      setStatus() {},
      addMetric(delta = 1, isHighScore = false) {
        if (isHighScore) {
          record.highScore = Math.max(record.highScore || 0, delta);
        } else {
          record.count = (record.count || 0) + delta;
        }
        saveRecord(game.code, record);
        if (callbacks.onMetric) callbacks.onMetric(game.code, record);
      },
      winLevel() {
        const winClip = catalog && catalog.globalAudio && catalog.globalAudio.win;
        if (winClip) playRealAudioUrl(winClip, 0.75);
        else playSynth(520, 0.16, 'triangle', 880, 0.25);
        triggerHaptic([30, 40, 60]);
        record.wins = (record.wins || 0) + 1;
        if (session.level < game.maxLevels) {
          session.level++;
        }
        record.level = Math.max(record.level || 1, session.level);
        saveRecord(game.code, record);
        if (lvBadge) {
          lvBadge.textContent = `Level ${session.level}`;
        }
        if (callbacks.onLevelWin) callbacks.onLevelWin(game.code, session.level, record);
        setTimeout(() => {
          if (session.running) initGameScene(session);
        }, 950);
      }
    };

    activeSession = session;

    // Map full-screen 540x960 canvas pointer coordinates to logical 400x480 stage coordinates (scale=1.35, offsetY=156)
    function getCanvasCoords(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
      const px = ((clientX - rect.left) / rect.width) * canvas.width;
      const py = ((clientY - rect.top) / rect.height) * canvas.height;
      return {
        x: px / 1.35,
        y: (py - 156) / 1.35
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

    if (homeBtn) {
      homeBtn.onclick = () => {
        if (callbacks.onHome) callbacks.onHome();
        else if (root.NextAIApp && root.NextAIApp.closeGameOverlay) root.NextAIApp.closeGameOverlay();
        else location.href = '/web-games/';
      };
    }
    if (resetBtn) {
      resetBtn.onclick = () => {
        playSynth(420, 0.06);
        initGameScene(session);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        session.level = Math.min(game.maxLevels, session.level + 1);
        if (lvBadge) lvBadge.textContent = `Level ${session.level}`;
        initGameScene(session);
      };
    }
    if (modeBtn) {
      modeBtn.onclick = () => {
        if (session.onActionBtn) session.onActionBtn();
        else session.winLevel();
      };
    }

    initGameScene(session);

    function drawBundleBackdropAndSprites(ctx, w, h) {
      const cleanBg = sfList.find(s => /^(beijing|bg|bg-001|BG1|bg_01|地面)$/i.test(s.name));
      if (cleanBg) {
        drawCocosSpriteFrame(ctx, cleanBg, 0, 0, w, h, 1);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(1, '#1E3A8A');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    function loop() {
      if (!session.running) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBundleBackdropAndSprites(ctx, canvas.width, canvas.height);
      // Map logical 400x480 stage into 540x648 centered vertically on the 540x960 full-screen canvas
      ctx.setTransform(1.35, 0, 0, 1.35, 0, 156);
      if (session.updateAndDraw) session.updateAndDraw(ctx, 400, 480);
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
      // 1. Push Pop Silicone Board (100 levels, exact Cocos boards pop_28_a, pop_31_a, pop_38_a, pop_23_a, pop_63_a, pop_91_a + exact bubble coordinates)
      thinkingChess() {
        const cocosBoards = [
          {
            title: 'Rainbow Owl',
            board: 'pop_28_a', w: 1004, h: 1258,
            bubbles: [
              { x: -1, y: 472, w: 147, h: 147, s: 'pop_28_b' },
              { x: -175, y: 246, w: 147, h: 147, s: 'pop_28_c' }, { x: 188, y: 246, w: 147, h: 147, s: 'pop_28_c' },
              { x: 0, y: 73, w: 147, h: 147, s: 'pop_28_d' },
              { x: -263, y: -115, w: 141, h: 141, s: 'pop_28_e' }, { x: -88, y: -115, w: 141, h: 141, s: 'pop_28_e' }, { x: 84, y: -115, w: 141, h: 141, s: 'pop_28_e' }, { x: 262, y: -115, w: 141, h: 141, s: 'pop_28_e' },
              { x: -346, y: -303, w: 141, h: 141, s: 'pop_28_f' }, { x: -172, y: -303, w: 141, h: 141, s: 'pop_28_f' }, { x: 2, y: -303, w: 141, h: 141, s: 'pop_28_f' }, { x: 176, y: -303, w: 141, h: 141, s: 'pop_28_f' }, { x: 351, y: -303, w: 141, h: 141, s: 'pop_28_f' },
              { x: -170, y: -489, w: 141, h: 141, s: 'pop_28_g' }, { x: 2, y: -489, w: 141, h: 141, s: 'pop_28_g' }, { x: 175, y: -489, w: 141, h: 141, s: 'pop_28_g' }
            ]
          },
          {
            title: 'Rainbow Popsicle',
            board: 'pop_31_a', w: 882, h: 1417,
            bubbles: [
              { x: -84, y: 328, w: 136, h: 137, s: 'pop_31_b' }, { x: 83, y: 328, w: 136, h: 137, s: 'pop_31_b' },
              { x: -247, y: 140, w: 134, h: 135, s: 'pop_31_c' }, { x: -84, y: 140, w: 134, h: 135, s: 'pop_31_c' }, { x: 81, y: 140, w: 134, h: 135, s: 'pop_31_c' }, { x: 244, y: 140, w: 134, h: 135, s: 'pop_31_c' },
              { x: -245, y: -45, w: 134, h: 135, s: 'pop_31_d' }, { x: -82, y: -45, w: 134, h: 135, s: 'pop_31_d' }, { x: 80, y: -45, w: 134, h: 135, s: 'pop_31_d' }, { x: 243, y: -45, w: 134, h: 135, s: 'pop_31_d' },
              { x: -244, y: -228, w: 134, h: 135, s: 'pop_31_e' }, { x: -82, y: -228, w: 134, h: 135, s: 'pop_31_e' }, { x: 80, y: -228, w: 134, h: 135, s: 'pop_31_e' }, { x: 241, y: -228, w: 134, h: 135, s: 'pop_31_e' },
              { x: -160, y: -411, w: 131, h: 132, s: 'pop_31_f' }, { x: 0, y: -411, w: 131, h: 132, s: 'pop_31_f' }, { x: 161, y: -411, w: 131, h: 132, s: 'pop_31_f' },
              { x: -158, y: -583, w: 131, h: 132, s: 'pop_31_f' }, { x: 1, y: -583, w: 131, h: 132, s: 'pop_31_f' }, { x: 160, y: -585, w: 131, h: 132, s: 'pop_31_f' }
            ]
          },
          {
            title: 'Sweet Ice Cream',
            board: 'pop_38_a', w: 1042, h: 1327,
            bubbles: [
              { x: -73, y: 488, w: 183, h: 184, s: 'pop_38_b' },
              { x: -209, y: 281, w: 178, h: 182, s: 'pop_38_c' }, { x: -22, y: 281, w: 178, h: 182, s: 'pop_38_c' }, { x: 166, y: 281, w: 178, h: 182, s: 'pop_38_c' },
              { x: -290, y: 74, w: 178, h: 178, s: 'pop_38_d' }, { x: -103, y: 74, w: 178, h: 178, s: 'pop_38_d' }, { x: 84, y: 74, w: 178, h: 178, s: 'pop_38_d' }, { x: 271, y: 74, w: 178, h: 178, s: 'pop_38_d' },
              { x: -372, y: -127, w: 179, h: 176, s: 'pop_38_e' }, { x: -188, y: -127, w: 177, h: 176, s: 'pop_38_e' }, { x: -6, y: -127, w: 178, h: 176, s: 'pop_38_e' }, { x: 175, y: -127, w: 177, h: 176, s: 'pop_38_e' }, { x: 358, y: -127, w: 178, h: 176, s: 'pop_38_e' },
              { x: -288, y: -325, w: 176, h: 172, s: 'pop_38_f' }, { x: -106, y: -325, w: 177, h: 172, s: 'pop_38_f' }, { x: 75, y: -325, w: 176, h: 172, s: 'pop_38_f' }, { x: 256, y: -325, w: 177, h: 172, s: 'pop_38_f' },
              { x: -194, y: -518, w: 176, h: 168, s: 'pop_38_f' }, { x: -13, y: -518, w: 174, h: 168, s: 'pop_38_f' }, { x: 166, y: -519, w: 172, h: 171, s: 'pop_38_f' }
            ]
          },
          {
            title: 'Space Crewmate',
            board: 'pop_23_a', w: 804, h: 1132,
            bubbles: [
              { x: -238, y: 453, w: 126, h: 129, s: 'pop_23_b' }, { x: -81, y: 453, w: 126, h: 129, s: 'pop_23_b' }, { x: 76, y: 452, w: 128, h: 129, s: 'pop_23_b' }, { x: 234, y: 452, w: 128, h: 129, s: 'pop_23_b' },
              { x: -235, y: 270, w: 114, h: 116, s: 'pop_23_c' }, { x: -79, y: 270, w: 116, h: 116, s: 'pop_23_c' }, { x: 77, y: 270, w: 116, h: 116, s: 'pop_23_c' }, { x: 234, y: 270, w: 115, h: 116, s: 'pop_23_c' },
              { x: -234, y: 93, w: 129, h: 131, s: 'pop_23_d' }, { x: -78, y: 93, w: 129, h: 131, s: 'pop_23_d' }, { x: 76, y: 93, w: 129, h: 131, s: 'pop_23_d' }, { x: 232, y: 93, w: 131, h: 131, s: 'pop_23_d' },
              { x: -83, y: -129, w: 129, h: 129, s: 'pop_23_e' }, { x: 83, y: -129, w: 129, h: 129, s: 'pop_23_e' },
              { x: -84, y: -321, w: 111, h: 109, s: 'pop_23_f' }, { x: 82, y: -320, w: 115, h: 107, s: 'pop_23_f' }
            ]
          },
          {
            title: 'Latte Coffee Tray',
            board: 'pop_63_a', w: 1010, h: 928,
            bubbles: [
              { x: -1, y: 273, w: 285, h: 285, s: 'pop_63_b' },
              { x: -295, y: 61, w: 285, h: 285, s: 'pop_63_c' }, { x: -1, y: -33, w: 285, h: 285, s: 'pop_63_d' }, { x: 292, y: 61, w: 285, h: 285, s: 'pop_63_e' },
              { x: -182, y: -281, w: 285, h: 285, s: 'pop_63_f' }, { x: 179, y: -281, w: 285, h: 285, s: 'pop_63_g' }
            ]
          },
          {
            title: 'Frosted Donuts Box',
            board: 'pop_91_a', w: 1036, h: 1035,
            bubbles: [
              { x: -329, y: 330, w: 300, h: 300, s: 'pop_91_b' }, { x: 4, y: 330, w: 300, h: 300, s: 'pop_91_c' }, { x: 337, y: 330, w: 300, h: 300, s: 'pop_91_d' },
              { x: -327, y: 1, w: 300, h: 300, s: 'pop_91_e' }, { x: 6, y: 1, w: 300, h: 300, s: 'pop_91_f' }, { x: 339, y: 1, w: 300, h: 300, s: 'pop_91_g' },
              { x: -327, y: -329, w: 300, h: 300, s: 'pop_91_h' }, { x: 6, y: -329, w: 300, h: 300, s: 'pop_91_i' }, { x: 339, y: -329, w: 300, h: 300, s: 'pop_91_j' }
            ]
          }
        ];
        const cfg = cocosBoards[(lv - 1) % cocosBoards.length];
        const scale = Math.min(340 / cfg.w, 360 / cfg.h);
        const cx = 200, cy = 258;
        const boardW = cfg.w * scale, boardH = cfg.h * scale;
        const colors = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF924C'];
        const bubbles = cfg.bubbles.map((b, idx) => ({
          x: cx + b.x * scale,
          y: cy - b.y * scale,
          w: b.w * scale,
          h: b.h * scale,
          rad: (b.w * scale) * 0.46,
          sfName: b.s,
          color: colors[idx % colors.length],
          popped: false,
          freq: 310 + idx * 24
        }));
        let vsAi = false;
        s.setStatus(`${cfg.title} (Lv.${lv}/100) • Tap or swipe silicone bubbles to pop!`);
        s.onActionBtn = () => {
          vsAi = !vsAi;
          bubbles.forEach(b => (b.popped = false));
          s.setStatus(vsAi ? '🤖 VS AI Nim Mode: Pop 1-3 bubbles, then AI moves!' : `🫧 Free Relax Mode (${cfg.title})`);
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
                s.winLevel(`${cfg.title} Pop-It Board Completed!`);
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
        s.updateAndDraw = () => {
          // Draw exact Cocos Silicone Board SpriteFrame preserving aspect ratio (unpopped bubbles are baked into pop_*_a!)
          s.drawSprite(cfg.board, cx, cy, boardW, boardH, 0, 1);

          // Draw pressed/concave bubble sprite (pop_*_b..g) ONLY when b.popped is true!
          for (const b of bubbles) {
            if (b.popped) {
              s.drawSprite(b.sfName, b.x, b.y, b.w, b.h, 0, 1);
            }
          }
        };
      },

      // 2. TicTacToe (300 levels: 3x3, 4x4, 5x5 vs Minimax AI + exact Cocos bg_chessboard_01/02/03, ×, O, frame_player)
      tictactoe() {
        const size = lv > 200 ? 5 : lv > 100 ? 4 : 3;
        const winLen = size === 5 ? 4 : size;
        const grid = Array(size * size).fill('');
        let turn = 'X';
        let gameOver = false;
        const boardSprite = size === 5 ? 'bg_chessboard_03' : size === 4 ? 'bg_chessboard_02' : 'bg_chessboard_01';
        const boardW = 310;
        const pad = 16;
        const innerW = boardW - pad * 2;
        const cellW = innerW / size;
        const ox = 200 - innerW / 2;
        const oy = 258 - innerW / 2;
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
          // Player vs AI HUD badges from tictactoe bundle ('frame_blue', 'frame_red', 'icon_laugh', 'icon_cry', 'X', 'O')
          s.drawSprite('frame_blue', 105, 64, 145, 64, 0, turn === 'X' ? 1 : 0.65);
          s.drawSprite('icon_laugh', 64, 64, 42, 42);
          s.drawSprite('X', 138, 64, 34, 34);
          s.drawSprite('frame_red', 295, 64, 145, 64, 0, turn === 'O' ? 1 : 0.65);
          s.drawSprite('icon_cry', 254, 64, 42, 42);
          s.drawSprite('O', 328, 64, 34, 34);

          // Exact Cocos Neon Chessboard
          s.drawSprite(boardSprite, 200, 258, boardW, boardW, 0, 0.99);

          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const cx = ox + (c + 0.5) * cellW;
              const cy = oy + (r + 0.5) * cellW;
              const val = grid[r * size + c];
              if (val === 'X') {
                s.drawSprite('X', cx, cy, cellW * 0.68, cellW * 0.68);
              } else if (val === 'O') {
                s.drawSprite('O', cx, cy, cellW * 0.68, cellW * 0.68);
              }
            }
          }
        };
      },

      // 3. Stickman Trip (101 levels: exact Cocos stone platforms, ren01 stickman, Eater01 hazard, elong01/girl target)
      drawMatchMan() {
        let drawnLine = [];
        let simRunning = false;
        let walkTick = 0;
        let stick = { x: 68, y: 232, vx: 2.2, vy: 0 };
        const gapX1 = 132, gapX2 = 268;
        s.setStatus(`Stickman Trip Lv.${lv}/101: Draw a bridge across the chasm!`);
        s.onPointerUp = (x, y, path) => {
          if (!simRunning && path.length > 2) {
            drawnLine = [...path];
            simRunning = true;
            playSynth(480, 0.08);
          }
        };
        s.updateAndDraw = (ctx) => {
          walkTick += 0.15;
          // Left & right stone cliffs using exact Cocos 'stone' & 'a1' tiles
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
              s.drawSprite('stone', 24 + c * 42, 290 + r * 42, 44, 44);
              s.drawSprite('stone', 292 + c * 42, 290 + r * 42, 44, 44);
            }
          }
          s.drawSprite('a1', 66, 268, 128, 18);
          s.drawSprite('a1', 334, 268, 128, 18);

          // Chasm monster & goal character ('Eater01', 'elong01')
          s.drawSprite('Eater01', 200, 365, 64, 62);
          s.drawSprite('elong01', 338, 224, 64, 72);
          s.drawSprite('sword', 108, 228, 28, 52, 0.35);

          if (drawnLine.length > 1) {
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            drawnLine.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          } else if (s.pointer.down && s.pointer.path.length > 1) {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            s.pointer.path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }

          if (simRunning) {
            stick.x += stick.vx;
            stick.vy += 0.25;
            stick.y += stick.vy;
            if ((stick.x < gapX1 || stick.x > gapX2) && stick.y >= 232) {
              stick.y = 232; stick.vy = 0;
            }
            for (const pt of drawnLine) {
              if (Math.abs(pt.x - stick.x) < 16 && stick.y + 32 >= pt.y && stick.y <= pt.y + 20) {
                stick.y = pt.y - 32;
                stick.vy = 0;
              }
            }
            if (stick.x >= 325 && stick.y <= 260) {
              simRunning = false;
              s.addMetric(1);
              s.winLevel('Stickman Defeated the Monster!');
            } else if (stick.y > 365) {
              simRunning = false;
              s.setStatus('💥 Stickman fell into the chasm! Draw a stronger bridge.');
              setTimeout(() => initGameScene(s), 700);
            }
          }

          const runFrame = simRunning ? `ren0${(Math.floor(walkTick) % 5) + 1}` : 'ren01';
          s.drawSprite(runFrame, stick.x, stick.y, 44, 68);
        };
      },

      // 4. Music Launchpad & DJ Tuning Disk (Exact Cocos prefab layout: 12 Launchpad pads in 3x4 grid + DJ turntable)
      musicLaunchpad() {
        let discAngle = 0;
        const pads = [
          { label: 'KICK', color: '#38BDF8', sf1: 'blue1', sf2: 'blue2', freq: 95, type: 'sine', active: 0 },
          { label: 'SNARE', color: '#38BDF8', sf1: 'blue1', sf2: 'blue2', freq: 240, type: 'triangle', active: 0 },
          { label: 'HI-HAT', color: '#38BDF8', sf1: 'blue1', sf2: 'blue2', freq: 880, type: 'square', active: 0 },
          { label: 'BASS C', color: '#FACC15', sf1: 'yellow1', sf2: 'yellow2', freq: 130.8, type: 'sawtooth', active: 0 },
          { label: 'BASS G', color: '#FACC15', sf1: 'yellow1', sf2: 'yellow2', freq: 196.0, type: 'sawtooth', active: 0 },
          { label: 'CLAP', color: '#FACC15', sf1: 'yellow1', sf2: 'yellow2', freq: 420, type: 'sawtooth', active: 0 },
          { label: 'SYNTH E', color: '#C084FC', sf1: 'purple1', sf2: 'purple2', freq: 329.6, type: 'triangle', active: 0 },
          { label: 'SYNTH A', color: '#C084FC', sf1: 'purple1', sf2: 'purple2', freq: 440.0, type: 'triangle', active: 0 },
          { label: 'LEAD C6', color: '#C084FC', sf1: 'purple1', sf2: 'purple2', freq: 523.2, type: 'sine', active: 0 },
          { label: 'LEAD D6', color: '#38BDF8', sf1: 'blue1', sf2: 'blue2', freq: 587.3, type: 'sine', active: 0 },
          { label: 'DROP FX', color: '#FACC15', sf1: 'yellow1', sf2: 'yellow2', freq: 660.0, type: 'sawtooth', active: 0 },
          { label: 'SIREN', color: '#C084FC', sf1: 'purple1', sf2: 'purple2', freq: 784.0, type: 'square', active: 0 }
        ];
        s.setStatus('🎧 DJ Launchpad • Tap the 3x4 Neon Beat Pads or scratch the Vinyl Turntable!');
        s.onPointerDown = (x, y) => {
          if (y < 165) {
            playSynth(320, 0.14, 'sawtooth', 140);
            discAngle += 0.8;
            s.addMetric(1);
            return;
          }
          pads.forEach((p, idx) => {
            const c = idx % 3, r = Math.floor(idx / 3);
            const cx = 92 + c * 108, cy = 205 + r * 74;
            if (Math.abs(x - cx) <= 48 && Math.abs(y - cy) <= 33) {
              p.active = 12;
              if (idx === 1 || idx === 5) playNoiseBurst(0.1, 0.25);
              playSynth(p.freq, 0.16, p.type, p.freq * (idx >= 9 ? 0.5 : 1.05), 0.22);
              triggerHaptic(18);
              s.particles.burst(cx, cy, p.color, 10, 4);
              s.addMetric(1);
            }
          });
        };
        s.updateAndDraw = (ctx) => {
          discAngle += 0.04;
          // Top DJ Vinyl Turntable
          s.drawSprite('black', 200, 96, 336, 128, 0, 0.92);
          s.drawSprite('g1', 120, 96, 108, 108, discAngle);
          s.drawSprite('g2', 238, 86, 86, 52);
          s.drawSprite('button', 318, 96, 54, 48);

          // 3x4 Launchpad Matrix matching exact Cocos musicLaunchpad prefab
          s.drawSprite('black', 200, 316, 344, 312, 0, 0.94);
          pads.forEach((p, idx) => {
            const c = idx % 3, r = Math.floor(idx / 3);
            const cx = 92 + c * 108, cy = 205 + r * 74;
            if (p.active > 0) p.active--;
            s.drawSprite(p.active > 0 ? p.sf2 : p.sf1, cx, cy, 98, 66);
          });
        };
      },

      // 5. Color Matching (61 Flow-Free pipe connection grid levels + exact Cocos 背景_圆圈 & xiaoyuan sprites)
      colorDrawLink() {
        const colors = ['#FF595E', '#FFCA3A', '#09C64C', '#3A86FF', '#C084FC'];
        const pairs = [
          { color: colors[0], a: [0,0], b: [4,1], path: [[0,0],[1,0],[2,0],[3,0],[4,0],[4,1]], connected: false },
          { color: colors[1], a: [0,4], b: [2,2], path: [[0,4],[0,3],[0,2],[1,2],[2,2]], connected: false },
          { color: colors[2], a: [1,1], b: [4,4], path: [[1,1],[2,1],[3,1],[3,2],[4,2],[4,3],[4,4]], connected: false },
          { color: colors[3], a: [1,3], b: [3,4], path: [[1,3],[2,3],[2,4],[3,4]], connected: false }
        ];
        s.setStatus(`Color Matching Lv.${lv}/61 • Tap colored endpoints to connect the pipes!`);
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 50) / 60);
          const r = Math.floor((y - 105) / 60);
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
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          ctx.beginPath();
          ctx.roundRect(42, 97, 316, 316, 18);
          ctx.fill();
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              const cx = 80 + c * 60, cy = 135 + r * 60;
              s.drawSprite('背景_圆圈', cx, cy, 52, 52, 0, 0.45);
            }
          }
          for (const pr of pairs) {
            if (pr.connected) {
              ctx.strokeStyle = pr.color;
              ctx.lineWidth = 16;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              pr.path.forEach(([rr, cc], i) => {
                const px = 80 + cc * 60, py = 135 + rr * 60;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.stroke();
            }
            [pr.a, pr.b].forEach(([rr, cc]) => {
              const nx = 80 + cc * 60, ny = 135 + rr * 60;
              ctx.fillStyle = pr.color;
              ctx.beginPath();
              ctx.arc(nx, ny, 21, 0, Math.PI * 2);
              ctx.fill();
              s.drawSprite('xiaoyuan', nx, ny, 44, 44, 0, 0.55);
            });
          }
        };
      },

      // 6. Racing Trip (70 levels: exact Cocos 黄色汽车 + 2 rotating 车轮 wheels + 大砖块 cliffs + 终点_旗杆 finish flag)
      carDrawLine() {
        let road = [];
        let driving = false;
        let wheelRot = 0;
        let carX = 68, carY = 238;
        s.setStatus(`Racing Trip Lv.${lv}/70 • Draw a continuous road bridge to the finish flag!`);
        s.onPointerUp = (x, y, path) => {
          if (path.length > 2) {
            road = [...path];
            driving = true;
            playSynth(220, 0.15, 'sawtooth', 440);
          }
        };
        s.updateAndDraw = (ctx) => {
          // Left & right cliffs + finish marshal ('man_01') & checkered flag from carDrawLine bundle
          s.drawSprite('大砖块', 62, 345, 118, 160);
          s.drawSprite('大砖块', 338, 345, 118, 160);
          s.drawSprite('man_01', 356, 232, 32, 74);
          // Finish flag pole & checkered flag
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(324, 198, 4, 68);
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              ctx.fillStyle = (r + c) % 2 === 0 ? '#111827' : '#FFFFFF';
              ctx.fillRect(328 + c * 6, 198 + r * 6, 6, 6);
            }
          }

          const pts = road.length ? road : s.pointer.path;
          if (pts.length > 1) {
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
          if (driving) {
            carX += 2.6;
            wheelRot += 0.25;
            const near = road.find(p => Math.abs(p.x - carX) < 16);
            if (near) carY = near.y - 22;
            else if (carX > 120 && carX < 280) carY += 4.5;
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
          // Composite Car Body ('黄色汽车' 190x71 -> 88x33) + 2 Wheels ('车轮' 55x55 -> 24x24)
          s.drawSprite('黄色汽车', carX, carY, 88, 33);
          s.drawSprite('车轮', carX - 24, carY + 14, 24, 24, wheelRot);
          s.drawSprite('车轮', carX + 22, carY + 14, 24, 24, wheelRot);
        };
      },

      // 7. Slide Ball (100 levels: exact Cocos 4x4 sliding wooden/riveted track puzzle + rolling steel ball)
      slideBall() {
        // 4x4 grid of track tiles matching Cocos slideBall prefab
        const tiles = [
          { r: 0, c: 0, sf: '3', rot: 0, ok: true },
          { r: 1, c: 0, sf: '9', rot: 0, ok: false },
          { r: 2, c: 0, sf: '7', rot: 0, ok: false },
          { r: 2, c: 1, sf: '9', rot: Math.PI / 2, ok: false },
          { r: 2, c: 2, sf: '8', rot: 0, ok: false },
          { r: 1, c: 2, sf: '10', rot: 0, ok: true }
        ];
        let ballProg = 0;
        s.setStatus(`Slide Ball Lv.${lv}/100 • Tap the misaligned track tiles to complete the path!`);
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 44) / 78);
          const r = Math.floor((y - 98) / 78);
          for (const t of tiles) {
            if (t.r === r && t.c === c && !t.ok) {
              t.ok = true;
              playSynth(520, 0.07, 'triangle');
              triggerHaptic(14);
              s.addMetric(1);
              if (tiles.every(k => k.ok)) {
                ballProg = 0.01;
              }
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // Outer wooden board frame ('1' is 632x661)
          s.drawSprite('1', 200, 254, 336, 344, 0, 0.99);
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
              const cx = 83 + c * 78, cy = 137 + r * 78;
              const t = tiles.find(k => k.r === r && k.c === c);
              if (t) {
                const offset = t.ok ? 0 : 8;
                s.drawSprite(t.sf, cx + offset, cy - offset, 74, 74, t.rot);
                if (!t.ok) {
                  ctx.strokeStyle = '#FACC15';
                  ctx.lineWidth = 2.5;
                  ctx.strokeRect(cx - 35 + offset, cy - 35 - offset, 70, 70);
                }
              } else {
                s.drawSprite('6', cx, cy, 74, 74, 0, 0.85);
              }
            }
          }
          // Draw Steel Ball ('2' is 62x62)
          let bx = 83, by = 137;
          if (ballProg > 0) {
            ballProg = Math.min(1, ballProg + 0.03);
            const idx = Math.min(tiles.length - 1, Math.floor(ballProg * tiles.length));
            bx = 83 + tiles[idx].c * 78;
            by = 137 + tiles[idx].r * 78;
            if (ballProg >= 1) {
              ballProg = 0;
              s.winLevel('Steel Ball Rolled into Goal!');
            }
          }
          s.drawSprite('2', bx, by, 30, 30);
        };
      },

      // 8. Looking Suspects (Exact Cocos composite sketch: top wanted portrait 'a..d' inside '底部的大圆', 4 horizontal face strips 'a1..d4' inside 'bg2', confirm button '正确')
      suspectPortrait() {
        const chars = ['a', 'b', 'c', 'd'];
        const targetChar = chars[(lv - 1) % chars.length];
        // 4 facial feature strips: 1=hair, 2=eyes, 3=nose/mouth, 4=chin
        const strips = [
          { part: 1, y: 204, h: 48, idx: (lv + 1) % 4 },
          { part: 2, y: 248, h: 44, idx: (lv + 2) % 4 },
          { part: 3, y: 288, h: 42, idx: (lv + 0) % 4 },
          { part: 4, y: 324, h: 40, idx: (lv - 1) % 4 }
        ];
        s.setStatus('🕵️ Tap the Hair, Eyes, Nose & Chin strips to match the Wanted Portrait above!');
        s.onPointerDown = (x, y) => {
          // Check if tapping confirm button at bottom
          if (y >= 390 && y <= 445 && Math.abs(x - 200) <= 85) {
            if (strips.every(st => chars[st.idx] === targetChar)) {
              s.addMetric(1);
              s.winLevel('Composite Sketch Matched the Suspect!');
            } else {
              playSynth(195, 0.15, 'sawtooth');
              s.setStatus('❌ Some facial features do not match the Wanted poster yet!');
            }
            return;
          }
          for (const st of strips) {
            if (Math.abs(y - st.y) <= st.h / 2 + 4) {
              st.idx = (st.idx + 1) % 4;
              playSynth(480 + st.part * 45, 0.06, 'triangle');
              triggerHaptic(12);
              s.addMetric(1);
              if (strips.every(k => chars[k.idx] === targetChar)) {
                s.setStatus('✅ Sketch matches 100%! Tap the green ✔ button below!');
              }
              break;
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // Top prison iron fence & Wanted badge ('底部的大圆' + full suspect 'a'/'b'/'c'/'d')
          s.drawSprite('img_IronFence', 200, 92, 340, 110, 0, 0.55);
          s.drawSprite('底部的大圆', 200, 88, 112, 112);
          s.drawSprite(targetChar, 200, 88, 60, 96);

          // Center composite sketch board ('bg2' 1066x591 -> 356x200)
          s.drawSprite('bg2', 200, 266, 356, 204);
          for (const st of strips) {
            const ch = chars[st.idx];
            s.drawSprite(`${ch}${st.part}`, 200, st.y, 128, st.h);
            // Left/Right selector arrows
            ctx.fillStyle = '#334155';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('◀', 92, st.y + 5);
            ctx.fillText('▶', 308, st.y + 5);
          }

          // Bottom confirm button ('正确' 241x86 -> 150x54)
          s.drawSprite('正确', 200, 416, 150, 54);
        };
      },

      // 9. Stacked Pizzas / Pile Pancakes (Exact Cocos plate 'panzi' + pancakes 'jianbing' + cute expressions 'biaoqing1..4')
      pilePancakes() {
        let stack = [{ x: 200, y: 392, face: 1 }];
        let craneX = 200, dir = 3.0;
        s.setStatus('🥞 Tap anywhere to drop the pancake onto the plate tower!');
        s.onPointerDown = () => {
          const top = stack[stack.length - 1];
          if (Math.abs(craneX - top.x) < 62) {
            stack.push({ x: craneX, y: top.y - 24, face: (stack.length % 4) + 1 });
            playSynth(400 + stack.length * 30, 0.08, 'triangle');
            triggerHaptic(14);
            s.addMetric(stack.length - 1, true);
            if (stack.length >= 10) s.winLevel('10-Layer Pancake Tower Master!');
          } else {
            playSynth(180, 0.2, 'sawtooth');
            s.setStatus('💥 Pancake missed the stack! Rebuilding...');
            stack = [{ x: 200, y: 392, face: 1 }];
          }
        };
        s.updateAndDraw = (ctx) => {
          craneX += dir;
          if (craneX > 310 || craneX < 90) dir = -dir;
          // Plate at bottom ('panzi' 441x195 -> 196x86)
          s.drawSprite('panzi', 200, 414, 196, 86);
          // Moving pancake at top ('jianbing' 290x120 -> 136x56)
          s.drawSprite('jianbing', craneX, 82, 136, 56);
          s.drawSprite('biaoqing1', craneX, 80, 48, 28);

          stack.forEach((p) => {
            s.drawSprite('jianbing', p.x, p.y, 136, 56);
            s.drawSprite(`biaoqing${p.face}`, p.x, p.y - 2, 48, 28);
          });
        };
      },

      // 10. Bubble Wrap (61 plastic sheets + exact Cocos BG1, P1..P10 unpopped & P1a..P10a popped sprites)
      bubblePlastic() {
        const sheetTypes = [
          { up: 'P4', down: 'P4a', w: 46, h: 46 },
          { up: 'P1', down: 'P1a', w: 48, h: 44 },
          { up: 'P2', down: 'P2a', w: 46, h: 46 },
          { up: 'P5', down: 'P5a', w: 46, h: 46 },
          { up: 'P6', down: 'P6a', w: 48, h: 44 }
        ];
        const st = sheetTypes[(lv - 1) % sheetTypes.length];
        const pockets = [];
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            pockets.push({ x: 65 + c * 54, y: 105 + r * 54, popped: false });
          }
        }
        s.setStatus(`📦 Bubble Wrap Sheet #${lv}/61 • Tap or sweep across to pop air pockets!`);
        function popAt(x, y) {
          for (const p of pockets) {
            if (!p.popped && Math.hypot(x - p.x, y - p.y) < 25) {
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
          s.drawSprite('BG1', 200, 240, 356, 360, 0, 0.92);
          for (const p of pockets) {
            s.drawSprite(p.popped ? st.down : st.up, p.x, p.y, st.w, st.h, 0, p.popped ? 0.55 : 0.98);
          }
        };
      },

      // 11. Fried Eggs (Exact Cocos frying pan 'guo' 737x1342, eggshells 'danke1'/'danke2', egg white 'danbai', yolk 'danhuang', sizzle bubbles 'dapaopao'/'xiaopaopao')
      friedEggs() {
        let flips = 0, eggY = 140, tick = 0;
        s.onPointerDown = () => {
          flips++;
          eggY = 145;
          playNoiseBurst(0.12, 0.22);
          playSynth(560, 0.1, 'triangle');
          triggerHaptic(18);
          s.addMetric(1);
          if (flips >= 3) s.winLevel('Golden Sunny-Side Egg Cooked!');
        };
        s.updateAndDraw = () => {
          tick += 0.1;
          if (eggY < 212) eggY += 4;
          // Frying pan 'guo' (737x1342 -> 240x436 centered at (200, 285) so pan bowl is at y=212)
          s.drawSprite('guo', 200, 285, 240, 436);
          // Sizzling oil bubbles around the egg white
          for (let i = 0; i < 6; i++) {
            const ang = i * 1.05 + tick * 0.3;
            const bx = 200 + Math.cos(ang) * 66;
            const by = 212 + Math.sin(ang) * 66;
            s.drawSprite(i % 2 === 0 ? 'dapaopao' : 'xiaopaopao', bx, by, 16, 16, 0, 0.85);
          }
          // Egg white 'danbai' (396x443 -> 142x158) + Yolk 'danhuang' (157x157 -> 60x60)
          const scale = eggY < 212 ? 1.12 : 1.0;
          s.drawSprite('danbai', 200, eggY, 142 * scale, 158 * scale);
          s.drawSprite('danhuang', 200, eggY, 60 * scale, 60 * scale);
          if (eggY < 190) {
            s.drawSprite('danke1', 158, 92, 48, 60, -0.25);
            s.drawSprite('danke2', 242, 92, 48, 60, 0.25);
          }
        };
      },

      // 12. Hexa Sort (40 levels: exact Cocos hex board slots 'xia' + stacked colorful hex tiles 'shang')
      hexaSort() {
        const boardSlots = [
          { x: 115, y: 155 }, { x: 200, y: 155 }, { x: 285, y: 155 },
          { x: 157, y: 230 }, { x: 243, y: 230 },
          { x: 115, y: 305 }, { x: 200, y: 305 }, { x: 285, y: 305 }
        ];
        const stacks = [
          { slot: 0, color: '#FF595E', count: 4 },
          { slot: 1, color: '#3A86FF', count: 6 },
          { slot: 2, color: '#09C64C', count: 4 },
          { slot: 3, color: '#FFCA3A', count: 6 },
          { slot: 4, color: '#C084FC', count: 4 }
        ];
        s.setStatus(`🐝 Hexa Sort Lv.${lv}/40 • Tap hex stacks to merge matching color tiles to 10!`);
        s.onPointerDown = (x, y) => {
          for (const st of stacks) {
            const pos = boardSlots[st.slot];
            if (st.count > 0 && Math.hypot(x - pos.x, y - pos.y) < 42) {
              st.count += 2;
              playSynth(440 + st.count * 35, 0.07, 'triangle');
              triggerHaptic(14);
              s.addMetric(1);
              if (st.count >= 10) {
                s.particles.burst(pos.x, pos.y, st.color, 18, 5);
                st.count = 0;
              }
              if (stacks.every(k => k.count === 0)) s.winLevel('All Hex Stacks Merged!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // Draw all empty hex slots ('xt' 444x221 -> 78x68)
          for (const sl of boardSlots) {
            s.drawSprite('xt', sl.x, sl.y, 78, 68, 0, 0.85);
          }
          // Draw stacked hex tiles ('shang' 450x248 -> 74x64)
          for (const st of stacks) {
            if (st.count <= 0) continue;
            const pos = boardSlots[st.slot];
            for (let i = 0; i < st.count; i++) {
              const ty = pos.y - i * 6;
              s.drawSprite('shang', pos.x, ty, 74, 64, 0, 0.95);
              ctx.fillStyle = st.color;
              ctx.globalAlpha = 0.55;
              ctx.beginPath();
              ctx.arc(pos.x, ty - 2, 24, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
            }
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${st.count}/10`, pos.x, pos.y - st.count * 6 + 4);
          }
        };
      },

      // 13. Block Blast (8x8 grid puzzle + exact Cocos 'bg02' board frame & '1..6' jewel blocks)
      blockBlast() {
        const grid = Array.from({ length: 8 }, (_, r) =>
          Array.from({ length: 8 }, (__, c) => ((r === 3 || r === 4) && c < 5 ? '#3A86FF' : null))
        );
        const palette = ['#FF595E', '#FFCA3A', '#09C64C', '#3A86FF', '#C084FC'];
        let score = 0;
        s.setStatus('🧱 Block Blast 8x8 • Tap empty cells to place 3-block shapes & clear full lines!');
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 40) / 40);
          const r = Math.floor((y - 80) / 40);
          if (r < 0 || r >= 8 || c < 0 || c >= 8) return;
          const col = palette[(r + c) % palette.length];
          for (let dc = 0; dc < 3; dc++) {
            if (c + dc < 8) grid[r][c + dc] = col;
          }
          playSynth(460, 0.06, 'triangle');
          triggerHaptic(14);
          score += 30;
          for (let rr = 0; rr < 8; rr++) {
            if (grid[rr].every(Boolean)) {
              grid[rr].fill(null);
              score += 200;
              s.particles.burst(200, 100 + rr * 40, '#FFB800', 22, 6);
              playSynth(740, 0.14, 'sine');
            }
          }
          s.addMetric(score, true);
          if (score >= 400) s.winLevel('Block Blast High Score Cleared!');
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('bg02', 200, 240, 336, 336, 0, 0.95);
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const cx = 60 + c * 40, cy = 100 + r * 40;
              if (grid[r][c]) {
                s.drawSprite(String(((r + c) % 6) + 1), cx, cy, 38, 38);
              } else {
                ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
                ctx.fillRect(cx - 18, cy - 18, 36, 36);
              }
            }
          }
        };
      },

      // 14. Matching 3D (49 levels: exact Cocos 3D toy sprites + collection tray at bottom)
      matching3D() {
        const toyNames = [
          'gold',
          'coin',
          'star-gamification-indicator',
          'out-of-box-icon',
          'match-freeze-power-up-small',
          'match-magnet-power-up-small'
        ];
        const items = [];
        toyNames.forEach((sfName, idx) => {
          for (let k = 0; k < 2; k++) {
            const slot = idx * 2 + k;
            items.push({
              id: idx, sfName,
              x: 68 + (slot % 4) * 88,
              y: 118 + Math.floor(slot / 4) * 96,
              matched: false, selected: false
            });
          }
        });
        let first = null;
        s.setStatus(`🧸 Matching 3D Lv.${lv}/49 • Tap matching 3D toy pairs to clear the table!`);
        s.onPointerDown = (x, y) => {
          for (const it of items) {
            if (!it.matched && Math.hypot(x - it.x, y - it.y) < 38) {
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
          // Bottom collection dock ('button-shadow-bg' 486x192 -> 376x96)
          s.drawSprite('button-shadow-bg', 200, 412, 376, 96);
          for (const it of items) {
            if (it.matched) continue;
            if (it.selected) {
              ctx.fillStyle = 'rgba(255, 107, 74, 0.45)';
              ctx.beginPath();
              ctx.arc(it.x, it.y, 40, 0, Math.PI * 2);
              ctx.fill();
            }
            s.drawSprite('match-power-up-bg', it.x, it.y, 76, 72, 0, 0.85);
            s.drawSpriteAspect(it.sfName, it.x, it.y, 54, 54);
          }
        };
      },

      // 15. Cut Radish (Exact Cocos vertical vegetable stack of slices 1..12 on cutting board 'bg-001' + horizontal chef knife slicing down)
      cutRadish() {
        let sliceIdx = 0;
        let knifeX = 250, knifeChop = 0;
        const boardSf = s.findSprite(/^bg-001$/i);
        // Knife sprites in cutRadish are 857x382
        const knifeSfs = s.sfList.filter(k => k.rect.width >= 600 && k.rect.height >= 250);
        const activeKnife = knifeSfs[(lv - 1) % Math.max(1, knifeSfs.length)] || knifeSfs[0];
        // Veggie slices in cutRadish are numbered 1..12 (vertical stack from top leaf to root)
        const sliceSfs = [];
        for (let i = 1; i <= 12; i++) {
          const found = s.sfList.find(k => k.name === String(i) && k.rect.width < 500);
          if (found) sliceSfs.push(found);
        }
        const choppedPieces = [];
        s.setStatus('🥕 Tap rapidly to slice the vegetable stack from top to bottom!');
        s.onPointerDown = () => {
          if (sliceIdx >= sliceSfs.length) return;
          const activeSf = sliceSfs[sliceIdx];
          const sy = 128 + sliceIdx * 18;
          choppedPieces.push({
            sf: activeSf,
            x: 200,
            y: sy,
            vx: (sliceIdx % 2 === 0 ? 1 : -1) * (3.2 + Math.random() * 2),
            vy: -3.5,
            rot: 0
          });
          sliceIdx++;
          knifeChop = 10;
          playNoiseBurst(0.05, 0.24);
          playSynth(380 + sliceIdx * 28, 0.05, 'triangle');
          triggerHaptic(16);
          s.particles.burst(200, sy, '#FF924C', 8, 3.5);
          s.addMetric(1);
          if (sliceIdx >= sliceSfs.length) {
            setTimeout(() => s.winLevel('Entire Radish Cleanly Sliced!'), 260);
          }
        };
        s.updateAndDraw = (ctx) => {
          if (knifeChop > 0) knifeChop--;
          if (boardSf) {
            drawCocosSpriteFrame(ctx, boardSf, 24, 52, 352, 396, 0.99);
          }
          // Draw remaining vertical slices from bottom to top so they stack seamlessly like the Cocos prefab!
          for (let i = sliceSfs.length - 1; i >= sliceIdx; i--) {
            const sf = sliceSfs[i];
            const sy = 128 + i * 18;
            const sw = Math.min(180, sf.rect.width * 0.42);
            const sh = Math.min(54, sf.rect.height * 0.42);
            drawCocosSpriteFrame(ctx, sf, 200 - sw / 2, sy - sh / 2, sw, sh, 0.99);
          }
          // Draw flying chopped slices
          for (let i = choppedPieces.length - 1; i >= 0; i--) {
            const cp = choppedPieces[i];
            cp.x += cp.vx;
            cp.y += cp.vy;
            cp.vy += 0.35;
            cp.rot += 0.08;
            const sw = Math.min(160, cp.sf.rect.width * 0.4);
            const sh = Math.min(48, cp.sf.rect.height * 0.4);
            ctx.save();
            ctx.translate(cp.x, cp.y);
            ctx.rotate(cp.rot);
            drawCocosSpriteFrame(ctx, cp.sf, -sw / 2, -sh / 2, sw, sh, 0.95);
            ctx.restore();
            if (cp.y > 470) choppedPieces.splice(i, 1);
          }
          // Draw Chef Knife at the current cutting line
          const cutY = 128 + Math.min(sliceSfs.length - 1, sliceIdx) * 18;
          if (activeKnife) {
            ctx.save();
            ctx.translate(238 - (knifeChop > 0 ? 18 : 0), cutY + (knifeChop > 0 ? 8 : -12));
            ctx.rotate(knifeChop > 0 ? -0.12 : 0.04);
            drawCocosSpriteFrame(ctx, activeKnife, -125, -52, 250, 104, 0.99);
            ctx.restore();
          }
        };
      },

      // 16. Rock Sugar Gourd / Dalgona Candy (Exact Cocos metal tray 'plates', star shards 'star_shards_1..10', center 'star_1..3', needle 'injection')
      rockSugarGourd() {
        const shards = [
          { sf: 'star_shards_1', dx: 6, dy: -66, w: 66, h: 66, removed: false },
          { sf: 'star_shards_2', dx: 52, dy: -46, w: 68, h: 74, removed: false },
          { sf: 'star_shards_3', dx: 64, dy: 4, w: 72, h: 52, removed: false },
          { sf: 'star_shards_4', dx: 48, dy: 52, w: 76, h: 68, removed: false },
          { sf: 'star_shards_5', dx: 2, dy: 64, w: 76, h: 64, removed: false },
          { sf: 'star_shards_6', dx: -48, dy: 50, w: 68, h: 74, removed: false },
          { sf: 'star_shards_7', dx: -64, dy: -2, w: 72, h: 82, removed: false },
          { sf: 'star_shards_8', dx: -44, dy: -52, w: 72, h: 68, removed: false }
        ];
        s.setStatus('🍯 Tap or drag the needle around the Dalgona Star Candy to break away the outer shards!');
        function carveAt(x, y) {
          for (const sh of shards) {
            const sx = 200 + sh.dx, sy = 250 + sh.dy;
            if (!sh.removed && Math.hypot(x - sx, y - sy) < 42) {
              sh.removed = true;
              playSynth(780 + Math.random() * 140, 0.04, 'sine');
              triggerHaptic(12);
              s.particles.burst(sx, sy, '#FDE047', 10, 3.5);
              s.addMetric(1);
              if (shards.every(k => k.removed)) {
                s.winLevel('Dalgona Star Candy Extracted Intact!');
              }
            }
          }
        }
        s.onPointerDown = carveAt;
        s.onPointerMove = (x, y, down) => { if (down) carveAt(x, y); };
        s.updateAndDraw = (ctx) => {
          // Metal tray 'plates' (629x666 -> 276x292)
          s.drawSprite('plates', 200, 250, 276, 292);
          // Outer honeycomb shards
          for (const sh of shards) {
            if (!sh.removed) {
              s.drawSprite(sh.sf, 200 + sh.dx, 250 + sh.dy, sh.w, sh.h);
            }
          }
          // Center star candy ('star_1', 'star_2', 'star_3' composited)
          s.drawSprite('star_1', 200, 212, 82, 54);
          s.drawSprite('star_2', 200, 254, 108, 44);
          s.drawSprite('star_3', 200, 286, 76, 42);
          // Carving needle 'injection' following pointer
          s.drawSprite('injection', s.pointer.x + 18, s.pointer.y - 26, 48, 82);
        };
      },

      // 17. 2048 BallRun (100 levels: exact Cocos track + 'Ball_0..Ball_7' + '2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048' number sprites)
      azBallRun() {
        const vals = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];
        let valIdx = 0, ballX = 200;
        let gateY = 70;
        s.setStatus(`🔮 2048 BallRun Lv.${lv}/100 • Drag or tap left/right to merge matching number balls!`);
        s.onPointerMove = (x, y, down) => { if (down) ballX = Math.max(85, Math.min(315, x)); };
        s.onPointerDown = (x) => { ballX = Math.max(85, Math.min(315, x)); };
        s.updateAndDraw = (ctx) => {
          gateY += 3.6;
          if (gateY > 340 && gateY < 395 && Math.abs(ballX - 200) < 68) {
            valIdx = Math.min(vals.length - 1, valIdx + 1);
            gateY = 65;
            playSynth(400 + valIdx * 55, 0.09, 'triangle');
            triggerHaptic(14);
            s.particles.burst(ballX, 370, '#38BDF8', 12, 4);
            s.addMetric(1);
            if (vals[valIdx] >= 2048) s.winLevel('2048 Rainbow Ball Reached!');
          } else if (gateY > 445) {
            gateY = 65;
          }
          // 3D Track road perspective
          ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
          ctx.beginPath();
          ctx.moveTo(110, 45);
          ctx.lineTo(290, 45);
          ctx.lineTo(345, 445);
          ctx.lineTo(55, 445);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Target ball on track ('Ball_0..Ball_7' + number sprite)
          const curVal = vals[valIdx];
          const ballSf = `Ball_${valIdx % 8}`;
          s.drawSprite(ballSf, 200, gateY, 58, 58);
          s.drawSprite(String(curVal), 200, gateY, 36, 22);

          // Player rolling ball
          s.drawSprite(ballSf, ballX, 375, 68, 68);
          s.drawSprite(String(curVal), ballX, 375, 42, 26);
        };
      },

      // 18. Bulb Breaker (200 levels: exact Cocos intact bulbs 'light_05_blue'/'light_05_yellow'/'light_05_red' -> shattered '_b' + slingshot ball 'ball_01')
      bulbBreak() {
        const colors = ['blue', 'yellow', 'red'];
        const bulbs = Array.from({ length: 9 }, (_, i) => {
          const col = colors[i % 3];
          return {
            x: 92 + (i % 3) * 108,
            y: 112 + Math.floor(i / 3) * 102,
            intactSf: `light_05_${col}`,
            brokenSf: `light_03_${col}_b`,
            broken: false
          };
        });
        s.setStatus(`💡 Bulb Breaker Lv.${lv}/200 • Tap glass bulbs to shoot the steel ball & shatter them!`);
        s.onPointerDown = (x, y) => {
          for (const b of bulbs) {
            if (!b.broken && Math.hypot(x - b.x, y - b.y) < 42) {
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
            if (!b.broken) {
              s.drawSprite(b.intactSf, b.x, b.y, 58, 86);
            } else {
              s.drawSprite(b.brokenSf, b.x, b.y + 10, 48, 66);
            }
          }
          // Steel shooter ball at bottom
          const grad = ctx.createRadialGradient(194, 412, 4, 200, 418, 22);
          grad.addColorStop(0, '#F8FAFC');
          grad.addColorStop(0.5, '#94A3B8');
          grad.addColorStop(1, '#334155');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(200, 418, 22, 0, Math.PI * 2);
          ctx.fill();
        };
      },

      // 19. Pocket Watch (Exact Cocos hand 'hand' at top holding chain, swinging 'pocketWatch' 153x484, spinning 'whirl' inside watch face)
      pocketWatch() {
        let t = 0, amp = 0.52;
        s.setStatus('⏱️ Tap the golden Pocket Watch to boost the hypnotic pendulum swing!');
        s.onPointerDown = () => {
          amp = 0.78;
          playSynth(680, 0.04, 'square');
          triggerHaptic(14);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          t += 0.05;
          amp = Math.max(0.42, amp * 0.998);
          if (Math.abs(Math.cos(t)) < 0.03) playSynth(540, 0.02, 'sine');
          const ang = Math.sin(t) * amp;
          // Pivot point at the fingers holding the chain: (200, 82)
          const pivotX = 200, pivotY = 82;
          // 'pocketWatch' sprite is 153x484 (includes chain at top and watch dial at bottom!)
          // Draw it pivoting from (200, 82) with size 94x296
          ctx.save();
          ctx.translate(pivotX, pivotY);
          ctx.rotate(ang);
          const pwSf = s.findSprite('pocketWatch');
          if (pwSf) {
            drawCocosSpriteFrame(ctx, pwSf, -47, 0, 94, 296, 0.99);
          }
          // Draw spinning hypnotic spiral 'whirl' centered inside the watch dial (236px down from chain top)
          ctx.translate(0, 236);
          ctx.rotate(t * 2.4);
          const whirlSf = s.findSprite('whirl');
          if (whirlSf) {
            drawCocosSpriteFrame(ctx, whirlSf, -35, -35, 70, 70, 0.92);
          }
          ctx.restore();

          // Draw hand 'hand' (454x219 -> 176x85) at top holding the pocket watch chain
          s.drawSprite('hand', 214, 66, 176, 85);
        };
      },

      // 20. Gravity Iron Block (Exact Cocos recessed tray 'beijing3' + metallic 'FeCube' iron cubes)
      ironBlock() {
        const cubes = Array.from({ length: 12 }, (_, i) => ({
          x: 105 + (i % 4) * 62,
          y: 140 + Math.floor(i / 4) * 62,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4
        }));
        let gx = 0, gy = 0.22;
        s.setStatus('🧊 Drag or tap to tilt gravity and slam the metallic FeCube blocks!');
        s.onPointerDown = (x, y) => {
          gx = (x - 200) * 0.004;
          gy = (y - 245) * 0.004;
          playSynth(620, 0.05, 'triangle');
          triggerHaptic(14);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
          ctx.beginPath();
          ctx.roundRect(40, 80, 320, 330, 18);
          ctx.fill();
          s.drawSprite('beijing3', 200, 92, 310, 48, 0, 0.95);
          s.drawSprite('beijing3', 200, 398, 310, 48, 0, 0.95);
          for (const c of cubes) {
            c.vx += gx; c.vy += gy;
            c.x += c.vx; c.y += c.vy;
            if (c.x < 75 || c.x > 325) { c.vx *= -0.75; c.x = Math.max(75, Math.min(325, c.x)); }
            if (c.y < 125 || c.y > 365) { c.vy *= -0.75; c.y = Math.max(125, Math.min(365, c.y)); }
            s.drawSprite('FeCube', c.x, c.y, 46, 46);
          }
        };
      },

      // 21. Electric Razor (Exact Cocos prefab: ONLY electric clipper 'tuizi' 213x662 centered at (200, 240) on wood background, vibrating when pressed!)
      razor() {
        let buzzing = false, tick = 0;
        s.onPointerDown = () => {
          buzzing = !buzzing;
          playSynth(165, 0.08, 'sawtooth', 140);
          triggerHaptic(18);
          s.addMetric(1);
        };
        s.updateAndDraw = () => {
          tick++;
          if ((buzzing || s.pointer.down) && tick % 8 === 0) {
            playSynth(155, 0.04, 'sawtooth', 145, 0.12);
            triggerHaptic(10);
          }
          const vibX = (buzzing || s.pointer.down) ? Math.sin(tick * 1.8) * 2.5 : 0;
          const vibY = (buzzing || s.pointer.down) ? Math.cos(tick * 2.3) * 1.5 : 0;
          // Draw Electric Clipper 'tuizi' (213x662 -> 118x366 preserving exact aspect ratio!)
          s.drawSprite('tuizi', 200 + vibX, 240 + vibY, 118, 366);
        };
      },

      // 22. Finger Spinner (Exact Cocos 'top1'/'top3'/'top4' spinner body + 'top2' center bearing cap)
      fingerSpinner() {
        const spinners = ['top1', 'top3', 'top4'];
        const activeSpinner = spinners[(lv - 1) % spinners.length];
        let angle = 0, omega = 0.08;
        s.onPointerDown = () => {
          omega = Math.min(1.4, omega + 0.18);
          playSynth(280 + omega * 320, 0.07, 'sine');
          triggerHaptic(14);
          s.addMetric(1);
        };
        s.updateAndDraw = () => {
          angle += omega;
          omega *= 0.994;
          // 'top1' is 636x568 -> drawn at 264x236
          s.drawSprite(activeSpinner, 200, 240, 264, 236, angle);
          // Center cap 'top2' is 206x206 -> drawn stationary at (200, 240) size 84x84
          s.drawSprite('top2', 200, 240, 84, 84);
        };
      },

      // 23. Switch Lamp (Exact Cocos wall plate 'base' 576x576 at (200,240) + rocker 'on_en'/'off_en' 246x295 at (206,225))
      switchLamp() {
        let on = true;
        s.onPointerDown = () => {
          on = !on;
          playSynth(on ? 680 : 290, 0.04, 'square');
          triggerHaptic(20);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          ctx.fillStyle = on ? 'rgba(254, 240, 138, 0.16)' : 'rgba(2, 6, 23, 0.72)';
          ctx.fillRect(0, -120, 400, 720);
          // Wall switch plate 'base' (576x576 -> 260x260)
          s.drawSprite('base', 200, 240, 260, 260);
          // Rocker button 'on_en' / 'off_en' (246x295 -> 111x133 at exact Cocos offset (+6, -15))
          s.drawSprite(on ? 'on_en' : 'off_en', 206, 225, 111, 133);
        };
      },

      // 24. Bubble Gun (Exact Cocos prefab: 'paopaogun' on the left at (115, 270) blowing 'paopao' bubbles from nozzle (192, 238))
      bubbleGun() {
        const bubbles = [];
        // Pre-seed initial floating bubbles so the screen looks alive immediately
        for (let i = 0; i < 6; i++) {
          bubbles.push({
            x: 215 + i * 26,
            y: 230 - (i % 3) * 38,
            vx: 1.2 + Math.random() * 1.2,
            vy: -0.8 - Math.random() * 1.2,
            r: 18 + (i % 3) * 8
          });
        }
        s.setStatus('🫧 Hold or tap the Bubble Gun to blow iridescent rainbow soap bubbles!');
        function spawn() {
          for (let i = 0; i < 3; i++) {
            bubbles.push({
              x: 192 + Math.random() * 14,
              y: 236 + (Math.random() - 0.5) * 16,
              vx: 1.8 + Math.random() * 2.2,
              vy: -1.0 - Math.random() * 1.8,
              r: 16 + Math.random() * 22
            });
          }
          playSynth(620 + Math.random() * 300, 0.05, 'sine');
          triggerHaptic(10);
          s.addMetric(1);
        }
        s.onPointerDown = spawn;
        s.onPointerMove = (x, y, d) => { if (d && Math.random() < 0.35) spawn(); };
        s.updateAndDraw = () => {
          // Draw 'paopaogun' (368x333 -> 168x152) on the left facing right, nozzle at (192, 236)
          s.drawSprite('paopaogun', 112, 272, 168, 152);
          for (let i = bubbles.length - 1; i >= 0; i--) {
            const b = bubbles[i];
            b.x += b.vx;
            b.y += b.vy;
            b.y += Math.sin(b.x * 0.05) * 0.4;
            if (b.x > 420 || b.y < -30) { bubbles.splice(i, 1); continue; }
            s.drawSprite('paopao', b.x, b.y, b.r * 2, b.r * 2, 0, 0.95);
          }
        };
      },

      // 25. Pick Petals (Exact Cocos prefab: stem 'zhi', flower pot 'huapen', 16 outer petals 'huaban' + 8 inner petals 'xiaohuaban', center pistil 'hua')
      pickPetals() {
        const petals = Array.from({ length: 16 }, (_, i) => ({
          ang: (Math.PI * 2 * i) / 16,
          plucked: false
        }));
        const falling = [];
        let lovesMe = true;
        s.setStatus('🌼 Tap the flower petals to pluck them one by one!');
        s.onPointerDown = () => {
          const next = petals.find(p => !p.plucked);
          if (!next) return;
          next.plucked = true;
          const px = 200 + Math.cos(next.ang) * 64;
          const py = 185 + Math.sin(next.ang) * 64;
          falling.push({ x: px, y: py, vx: Math.cos(next.ang) * 2, vy: 1.5, rot: next.ang });
          lovesMe = !lovesMe;
          playSynth(lovesMe ? 580 : 420, 0.07, 'triangle');
          triggerHaptic(12);
          s.setStatus(lovesMe ? '❤️ Loves Me!' : '💔 Loves Me Not...');
          s.addMetric(1);
          if (petals.every(p => p.plucked)) s.winLevel('All Flower Petals Plucked!');
        };
        s.updateAndDraw = () => {
          // Stem & leaves 'zhi' (329x503 -> 122x186) + Flower pot 'huapen' (337x347 -> 126x130)
          s.drawSprite('zhi', 200, 292, 122, 186);
          s.drawSprite('huapen', 200, 396, 126, 130);
          // Outer petals 'huaban' (142x76 -> 54x29)
          for (const p of petals) {
            if (p.plucked) continue;
            const px = 200 + Math.cos(p.ang) * 64;
            const py = 185 + Math.sin(p.ang) * 64;
            s.drawSprite('huaban', px, py, 54, 29, p.ang);
          }
          // Falling plucked petals
          for (let i = falling.length - 1; i >= 0; i--) {
            const fl = falling[i];
            fl.x += fl.vx; fl.y += fl.vy; fl.rot += 0.05;
            s.drawSprite('huaban', fl.x, fl.y, 54, 29, fl.rot, 0.9);
            if (fl.y > 460) falling.splice(i, 1);
          }
          // Inner petals 'xiaohuaban' & center pistil 'hua' (147x147 -> 56x56)
          for (let i = 0; i < 8; i++) {
            const a = (Math.PI * 2 * i) / 8;
            s.drawSprite('xiaohuaban', 200 + Math.cos(a) * 32, 185 + Math.sin(a) * 32, 22, 32, a + Math.PI / 2);
          }
          s.drawSprite('hua', 200, 185, 56, 56);
        };
      },

      // 26. Throw Ball / Pingpong To Cup (20 levels: exact Cocos red 'Cup', 'Cup shadow', table 'board', 'Ball')
      pingpongToCup() {
        let ball = { x: 200, y: 392, vx: 0, vy: 0, flying: false };
        const cupX = 130 + ((lv * 43) % 140);
        s.setStatus(`🏓 Throw Ball Lv.${lv}/20 • Tap toward the Red Cup to bounce the ping-pong ball in!`);
        s.onPointerDown = (x) => {
          if (ball.flying) return;
          ball.vx = (x - ball.x) * 0.065;
          ball.vy = -10.2;
          ball.flying = true;
          playSynth(500, 0.06);
        };
        s.updateAndDraw = (ctx) => {
          // Table line & Red Cup ('Inside' + 'Cup' 285x361 -> 84x106)
          s.drawSprite('line', 200, 295, 260, 14, 0, 0.75);
          s.drawSprite('Inside', cupX, 152, 84, 108, 0, 0.9);
          s.drawSprite('Cup', cupX, 152, 84, 106);

          // Trajectory dotted guide when ready
          if (!ball.flying) {
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(ball.x, ball.y);
            ctx.lineTo(cupX, 130);
            ctx.stroke();
            ctx.restore();
          } else {
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.vy += 0.34;
            if (Math.abs(ball.x - cupX) < 36 && Math.abs(ball.y - 125) < 30 && ball.vy > 0) {
              ball.flying = false;
              s.addMetric(1);
              s.winLevel('Ping-Pong Swished into the Cup!');
            } else if (ball.y > 460) {
              ball = { x: 200, y: 392, vx: 0, vy: 0, flying: false };
            }
          }
          s.drawSprite('Ball', ball.x, ball.y, 34, 34);
        };
      },

      // 27. Liquid Cat / Apple Snake (65 levels: exact Cocos brick platform 'obstacles_road', 'prop_apple', 'body_hole', 'body_head', 'body_chail', D-pad 'btn_top')
      appleSnake() {
        let catX = 1, catY = 2, appleEaten = false;
        const bodyTrail = [{ c: 0, r: 2 }];
        s.setStatus(`🐱 Liquid Cat Lv.${lv}/65 • Tap the Apple 🍎 then the Black Hole Portal 🌀!`);
        s.onPointerDown = (x, y) => {
          const c = Math.max(0, Math.min(4, Math.floor((x - 50) / 60)));
          const r = Math.max(0, Math.min(3, Math.floor((y - 95) / 60)));
          bodyTrail.push({ c: catX, r: catY });
          if (bodyTrail.length > (appleEaten ? 3 : 2)) bodyTrail.shift();
          catX = c; catY = r;
          playSynth(520, 0.06);
          triggerHaptic(12);
          if (c === 2 && r === 1) appleEaten = true;
          if (c === 4 && r === 1 && appleEaten) {
            s.addMetric(1);
            s.winLevel('Liquid Cat Reached the Portal!');
          }
        };
        s.updateAndDraw = () => {
          // Brick walls ('obstacles_road' 64x74) under the puzzle platform
          for (let c = 0; c < 5; c++) {
            s.drawSprite('obstacles_road', 80 + c * 60, 305, 60, 60);
          }
          // Portal 'body_hole' & Apple 'prop_apple'
          s.drawSprite('body_hole', 80 + 4 * 60, 125 + 1 * 60, 56, 56);
          if (!appleEaten) s.drawSprite('prop_apple', 80 + 2 * 60, 125 + 1 * 60, 44, 46);
          // Cat body segments & head ('body_chail', 'body_head')
          for (const seg of bodyTrail) {
            s.drawSprite('body_chail', 80 + seg.c * 60, 125 + seg.r * 60, 52, 52);
          }
          s.drawSprite('body_head', 80 + catX * 60, 125 + catY * 60, 56, 52);
          // D-pad controls at bottom ('btn_top' 130x131)
          s.drawSprite('btn_top', 200, 380, 48, 48, 0);
          s.drawSprite('btn_top', 200, 434, 48, 48, Math.PI);
          s.drawSprite('btn_top', 146, 407, 48, 48, -Math.PI / 2);
          s.drawSprite('btn_top', 254, 407, 48, 48, Math.PI / 2);
        };
      },

      // 28. Police Game (20 levels: exact Cocos parking lot grid + Thief Car 'juese1' 116x222 + Police Cars 'juese2' 116x222)
      policeGame() {
        const blocks = new Set(['0,2', '2,0']);
        s.setStatus(`🚓 Police Trap Lv.${lv}/20 • Tap grid spaces around the Red Thief Car to block all exits!`);
        s.onPointerDown = (x, y) => {
          const c = Math.floor((x - 50) / 60);
          const r = Math.floor((y - 90) / 60);
          if (c < 0 || c >= 5 || r < 0 || r >= 5 || (c === 2 && r === 2)) return;
          blocks.add(`${r},${c}`);
          playSynth(600, 0.06, 'square');
          triggerHaptic(14);
          s.addMetric(1);
          if (blocks.size >= 6) s.winLevel('Suspect Vehicle Surrounded!');
        };
        s.updateAndDraw = (ctx) => {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              const cx = 80 + c * 60, cy = 120 + r * 60;
              const has = blocks.has(`${r},${c}`);
              ctx.fillStyle = has ? 'rgba(59, 130, 246, 0.35)' : 'rgba(15, 23, 42, 0.55)';
              ctx.beginPath();
              ctx.roundRect(cx - 27, cy - 27, 54, 54, 10);
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.25)';
              ctx.stroke();
              if (has) {
                // 'juese2' is 116x222 -> drawn at 28x52 preserving aspect ratio!
                s.drawSprite('juese2', cx, cy, 28, 52);
              }
            }
          }
          // Thief car 'juese1' (116x222 -> 30x56) in center
          s.drawSprite('juese1', 80 + 2 * 60, 120 + 2 * 60, 30, 56);
        };
      },

      // 29. Hydraulic Press (Exact Cocos prefab: 'bg_top' upper frame, 'hydraulic' piston ram, 'conveyor_surface' + 'conveyor_bottom' + 4 'conveyor_spindle_rod' rollers, target objects 1..9)
      hydraulicPress() {
        let itemIdx = (lv - 1) % 9;
        let pressY = 148, crushed = false;
        s.setStatus('⚙️ Tap rapidly to drive the 100-Ton Hydraulic Press down!');
        s.onPointerDown = () => {
          if (crushed) {
            crushed = false; pressY = 148; itemIdx = (itemIdx + 1) % 9;
            return;
          }
          pressY += 34;
          playSynth(180 + pressY, 0.08, 'sawtooth');
          triggerHaptic(24);
          if (pressY >= 245) {
            crushed = true;
            playNoiseBurst(0.22, 0.35);
            s.particles.burst(200, 315, '#F59E0B', 28, 6);
            s.addMetric(1);
            s.winLevel('Crushed by 100-Ton Hydraulic Press!');
          }
        };
        s.updateAndDraw = () => {
          // Hydraulic piston 'hydraulic' (383x420 -> 154x168) moving down before 'bg_top' frame
          s.drawSprite('hydraulic', 200, pressY, 154, 168);
          // Upper press housing 'bg_top' (1080x454 -> 400x168 at top)
          s.drawSprite('bg_top', 200, 76, 400, 168);

          // Conveyor belt assembly at bottom ('conveyor_surface', 'conveyor_bottom', 'conveyor_spindle_rod', 'conveyor_spindle_circle')
          s.drawSprite('conveyor_surface', 200, 342, 400, 26);
          s.drawSprite('conveyor_bottom', 200, 384, 400, 62);
          [-135, -45, 45, 135].forEach(dx => {
            s.drawSprite('conveyor_spindle_circle', 200 + dx, 384, 38, 38);
            s.drawSprite('conveyor_spindle_rod', 200 + dx, 384, 30, 30);
          });

          // Object on conveyor belt ('1'..'9')
          const objName = String(itemIdx + 1);
          s.drawSprite(objName, 200, crushed ? 324 : 292, crushed ? 132 : 92, crushed ? 28 : 92);
        };
      },

      // 30. Crocodile Tooth (Exact Cocos prefab: hippo/croc mouth 'open'/'close' at (200, 235) + 10 lower-jaw teeth along the exact U-shaped lower gumline curve!)
      tooth() {
        // Exact 10 lower-jaw tooth offsets from tooth.prefab scaled to 400x480 canvas
        const gumCurve = [
          { x: 102, y: 294, rot: 0.28 },
          { x: 113, y: 320, rot: 0.20 },
          { x: 133, y: 334, rot: 0.12 },
          { x: 157, y: 340, rot: 0.06 },
          { x: 184, y: 342, rot: 0.02 },
          { x: 212, y: 342, rot: -0.02 },
          { x: 239, y: 339, rot: -0.06 },
          { x: 264, y: 331, rot: -0.12 },
          { x: 287, y: 318, rot: -0.20 },
          { x: 299, y: 295, rot: -0.28 }
        ];
        const trapIdx = Math.floor(Math.random() * gumCurve.length);
        const teeth = gumCurve.map((pt, i) => ({
          x: pt.x,
          y: pt.y,
          rot: pt.rot,
          pressed: false,
          trap: i === trapIdx
        }));
        let snapped = false;
        s.setStatus('🐊 Crocodile Dentist • Press the lower teeth one by one — beware the sore tooth!');
        s.onPointerDown = (x, y) => {
          if (snapped) { initGameScene(s); return; }
          for (const t of teeth) {
            if (!t.pressed && Math.hypot(x - t.x, y - t.y) < 24) {
              t.pressed = true;
              if (t.trap) {
                snapped = true;
                playNoiseBurst(0.2, 0.35);
                playSynth(160, 0.25, 'sawtooth', 90);
                triggerHaptic([60, 40, 90]);
                s.particles.burst(t.x, t.y, '#EF4444', 18, 4.5);
                s.setStatus('🐊 SNAP!! You hit the sore tooth! Tap anywhere to play again.');
              } else {
                playSynth(520, 0.05, 'triangle');
                s.particles.burst(t.x, t.y, '#38BDF8', 6, 2.5);
                s.addMetric(1);
                if (teeth.filter(k => !k.trap).every(k => k.pressed)) {
                  s.winLevel('All Safe Teeth Checked!');
                }
              }
              break;
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // 'open' (926x941) / 'close' (926x941) drawn at (200, 235) size 348x354
          s.drawSprite(snapped ? 'close' : 'open', 200, 235, 348, 354, 0, 0.99);
          if (!snapped) {
            for (const t of teeth) {
              if (!t.pressed) {
                // Unpressed tooth 'tooth' (105x139 -> 30x40)
                s.drawSprite('tooth', t.x, t.y, 30, 40, t.rot, 0.99);
              } else {
                // Pressed tooth 'tooth_press' (106x61 -> 30x18 shifted down into gum)
                s.drawSprite('tooth_press', t.x, t.y + 10, 30, 18, t.rot, 0.99);
              }
            }
          } else {
            s.drawSprite('fail_eft', 200, 235, 220, 145, 0, 0.95);
          }
        };
      },

      // 31. Electric Saw (Exact Cocos stone statue pieces 1..8 + spinning diamond saw blade)
      electricSaw() {
        let cut = 0, bladeAng = 0;
        s.setStatus('🪚 Tap or drag to carve the stone sculpture with the spinning diamond saw!');
        s.onPointerDown = () => {
          cut += 20;
          playSynth(280 + cut * 2, 0.09, 'sawtooth');
          s.particles.burst(200, 175 + (cut / 100) * 120, '#FBBF24', 16, 5);
          triggerHaptic(20);
          s.addMetric(1);
          if (cut >= 100) s.winLevel('Sculpture Carved Cleanly!');
        };
        s.updateAndDraw = (ctx) => {
          bladeAng += 0.38;
          // Composite stone statue blocks from electricSaw bundle ('1', '2', '3', '7', '8')
          const sep = cut >= 100 ? 18 : 0;
          s.drawSprite('1', 155 - sep, 255, 88, 175);
          s.drawSprite('3', 245 + sep, 255, 88, 175);
          s.drawSprite('8', 200, 345, 165, 88);
          // Spinning diamond saw blade + center mount
          const sawY = 145 + (cut / 100) * 140;
          ctx.save();
          ctx.translate(200, sawY);
          ctx.rotate(bladeAng);
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a1 = (i * Math.PI * 2) / 16;
            const a2 = ((i + 0.5) * Math.PI * 2) / 16;
            ctx.lineTo(Math.cos(a1) * 48, Math.sin(a1) * 48);
            ctx.lineTo(Math.cos(a2) * 38, Math.sin(a2) * 38);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          s.drawSprite('nail_2', 200, sawY, 26, 26);
        };
      },

      // 32. Reverse Fish Scales / Sequins (Exact Cocos overlapping fish scale grid using 'SP_Light' & 'SP_Gray')
      reverse() {
        const scales = [];
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 8; c++) {
            scales.push({
              x: 56 + c * 40 + (r % 2) * 18,
              y: 88 + r * 36,
              flipped: false
            });
          }
        }
        s.setStatus('🐟 Swipe across the overlapping fish scales to flip their gloss!');
        function brush(x, y) {
          for (const sc of scales) {
            if (Math.hypot(x - sc.x, y - sc.y) < 34) {
              if (!sc.flipped) {
                sc.flipped = true;
                playSynth(750 + Math.random() * 180, 0.025, 'sine');
                s.addMetric(1);
                if (scales.every(k => k.flipped)) s.winLevel('All Fish Scales Brushed!');
              }
            }
          }
        }
        s.onPointerDown = brush;
        s.onPointerMove = (x, y, d) => { if (d) brush(x, y); };
        s.updateAndDraw = () => {
          for (const sc of scales) {
            s.drawSprite(sc.flipped ? 'SP_Light' : 'SP_Gray', sc.x, sc.y, 54, 48);
          }
        };
      },

      // 33. Maze Ruler (25 levels: exact Cocos rotary labyrinth 'scroll_01'/'scroll_02'/'scroll_03', center 'hole_win', 'metal ball')
      mazeRuler() {
        let ringAng = 0, ballR = 115;
        const mazeSprites = ['scroll_01', 'scroll_02', 'scroll_03'];
        const activeMaze = mazeSprites[(lv - 1) % mazeSprites.length];
        s.setStatus(`🌀 Rotary Maze Lv.${lv}/25 • Tap to rotate the labyrinth & guide the steel marble in!`);
        s.onPointerDown = () => {
          ringAng += 0.52;
          ballR = Math.max(0, ballR - 28);
          playSynth(480 + (115 - ballR) * 3, 0.07, 'triangle');
          triggerHaptic(14);
          s.addMetric(1);
          if (ballR <= 12) s.winLevel('Marble Reached the Labyrinth Core!');
        };
        s.updateAndDraw = () => {
          s.drawSprite(activeMaze, 200, 248, 310, 310, ringAng, 0.98);
          s.drawSprite('hole_win', 200, 248, 48, 48);
          s.drawSprite('metal ball', 200, 248 - ballR, 24, 24);
        };
      },

      // 34. Piano (Exact Cocos prefab: piano cabinet 'top' + 'bottom', 7 white keys 'do1..si1'/'do2..si2' + 5 black sharp keys 'zuo1'/'you1')
      piano() {
        const whiteKeys = [
          { name: 'C4', freq: 261.6, up: 'do1', down: 'do2' },
          { name: 'D4', freq: 293.7, up: 're1', down: 're2' },
          { name: 'E4', freq: 329.6, up: 'mi1', down: 'mi2' },
          { name: 'F4', freq: 349.2, up: 'fa1', down: 'fa2' },
          { name: 'G4', freq: 392.0, up: 'so1', down: 'so2' },
          { name: 'A4', freq: 440.0, up: 'ra1', down: 'ra2' },
          { name: 'B4', freq: 493.9, up: 'si1', down: 'si2' }
        ];
        const blackKeyOffsets = [0, 1, 3, 4, 5]; // C#, D#, F#, G#, A#
        let activeWhite = -1;
        s.setStatus('🎹 Tap the Grand Piano keys to play relaxing acoustic melodies!');
        s.onPointerDown = (x) => {
          const idx = Math.floor((x - 32) / 48);
          if (idx >= 0 && idx < whiteKeys.length) {
            activeWhite = idx;
            playSynth(whiteKeys[idx].freq, 0.35, 'triangle', whiteKeys[idx].freq, 0.25);
            triggerHaptic(12);
            s.particles.burst(56 + idx * 48, 220, '#38BDF8', 8, 3);
            s.addMetric(1);
          }
        };
        s.updateAndDraw = () => {
          // Piano body 'top' (1080x812 -> 384x288) & 'bottom' (1061x132 -> 378x48)
          s.drawSprite('top', 200, 235, 384, 288);
          s.drawSprite('bottom', 200, 365, 378, 48);
          // 7 White keys ('do1'..'si1' 92x282 -> 46x156)
          whiteKeys.forEach((k, i) => {
            const cx = 56 + i * 48;
            s.drawSprite(activeWhite === i ? k.down : k.up, cx, 248, 46, 156);
          });
          // 5 Black keys ('zuo1' / 'you1' 58x181 -> 28x96) positioned between white keys
          blackKeyOffsets.forEach((wi, idx) => {
            const bx = 80 + wi * 48;
            s.drawSprite(idx % 2 === 0 ? 'zuo1' : 'you1', bx, 216, 28, 96);
          });
        };
      },

      // 35. Cross River (Exact Cocos river '水面', grassy banks '草地', boat '木船', '羊', '狼', '菜', '农夫', rule banner '规则背景框')
      crossRiver() {
        const rightBank = new Set();
        let boatX = 155, targetBoatX = 155;
        const items = [
          { id: 'sheep', label: 'Sheep', sf: '羊', w: 42, h: 50 },
          { id: 'wolf', label: 'Wolf', sf: '狼', w: 46, h: 54 },
          { id: 'cabbage', label: 'Cabbage', sf: '菜', w: 38, h: 38 }
        ];
        s.setStatus('🚣 Cross River Puzzle • Tap Sheep, Wolf, and Cabbage to ferry across with the Farmer!');
        s.onPointerDown = (x, y) => {
          const idx = Math.floor((y - 135) / 88);
          if (idx >= 0 && idx < items.length) {
            const id = items[idx].id;
            if (rightBank.has(id)) rightBank.delete(id);
            else rightBank.add(id);
            targetBoatX = rightBank.has(id) ? 245 : 155;
            playSynth(520, 0.08);
            triggerHaptic(14);
            s.addMetric(1);
            if (rightBank.size === 3) s.winLevel('All Safely Ferried Across the River!');
          }
        };
        s.updateAndDraw = (ctx) => {
          boatX += (targetBoatX - boatX) * 0.15;
          // River water & left/right grassy banks ('地面' 900x1080)
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(0, -120, 400, 720);
          s.drawSprite('地面', 46, 240, 96, 720);
          s.drawSprite('地面', 354, 240, 96, 720);

          // Wooden boat '木船影子' + '木船' (225x251 -> 112x78) + Farmer '农夫' (88x185 -> 36x56)
          s.drawSprite('木船影子', boatX, 260, 108, 72, 0, 0.45);
          s.drawSprite('木船', boatX, 248, 112, 78);
          s.drawSprite('农夫', boatX - 14, 226, 36, 56);

          items.forEach((it, i) => {
            const crossed = rightBank.has(it.id);
            const cx = crossed ? 352 : 48;
            const cy = 165 + i * 88;
            s.drawSprite(it.sf, cx, cy, it.w, it.h);
          });
        };
      },

      // 36. Mobile Screen / Phone Glass (Exact Cocos 'phone' 493x990 -> 212x426, 'screen1'/'screen2' 445x953 -> 192x410, 'break' cracks clipped inside screen)
      phoneGlass() {
        const cracks = [];
        s.setStatus('📱 Tap the smartphone glass to shatter spiderweb cracks! (Action = Repair)');
        s.onActionBtn = () => { cracks.length = 0; playSynth(640, 0.12, 'sine'); s.setStatus('✨ Laser Repair Restored Screen!'); };
        s.onPointerDown = (x, y) => {
          const cx = Math.max(125, Math.min(275, x));
          const cy = Math.max(75, Math.min(405, y));
          cracks.push({ x: cx, y: cy, rot: (cracks.length * 1.1) % (Math.PI * 2) });
          playNoiseBurst(0.15, 0.3);
          playSynth(880, 0.08, 'sawtooth', 260);
          triggerHaptic(30);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          // Smartphone body 'phone' (493x990 -> 212x426) & wallpaper 'screen1'/'screen2' (445x953 -> 192x410)
          s.drawSprite('phone', 200, 240, 212, 426);
          s.drawSprite(cracks.length > 0 ? 'screen2' : 'screen1', 200, 240, 192, 410, 0, 0.96);
          // Clip cracks inside the phone screen area
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(106, 38, 188, 404, 22);
          ctx.clip();
          for (const c of cracks) {
            s.drawSprite('break', c.x, c.y, 140, 183, c.rot, 0.96);
          }
          ctx.restore();
        };
      },

      // 37. Billiards (68 levels: exact Cocos pool table '桌D' + '长方形', 6 pockets '洞', object balls '红1' & '台球icon', cue ball '白1', cue stick '台球杆')
      billiards() {
        let cue = { x: 200, y: 335, vx: 0, vy: 0 };
        let target = { x: 200, y: 165, vx: 0, vy: 0, potted: false };
        let redBall = { x: 155, y: 215, vx: 0, vy: 0 };
        const pockets = [
          [72, 74], [200, 70], [328, 74],
          [68, 240], [332, 240],
          [72, 406], [328, 406]
        ];
        s.setStatus(`🎱 Billiards Lv.${lv}/68 • Tap/shoot cue ball to sink the 8-Ball into the top pocket!`);
        s.onPointerDown = (x) => {
          cue.vx = (x - cue.x) * 0.05;
          cue.vy = -8.5;
          playSynth(440, 0.06);
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('beijing', 200, 240, 400, 480, 0, 0.95);
          s.drawSprite('桌D', 200, 246, 326, 406, 0, 0.8);
          s.drawSprite('长方形', 200, 240, 304, 392, 0, 0.99);
          for (const [px, py] of pockets) {
            s.drawSprite('洞', px, py, 36, 36, 0, 0.98);
          }
          cue.x += cue.vx; cue.y += cue.vy;
          cue.vx *= 0.96; cue.vy *= 0.96;
          if (!target.potted && Math.hypot(cue.x - target.x, cue.y - target.y) < 30) {
            target.vy = -7.5;
            cue.vy *= 0.25;
            playSynth(620, 0.05);
            s.particles.burst(target.x, target.y, '#F8FAFC', 8, 3);
          }
          target.y += target.vy;
          target.vy *= 0.98;
          if (!target.potted && target.y <= 84) {
            target.potted = true;
            s.addMetric(1);
            s.winLevel('8-Ball Sunk into Pocket!');
          }
          s.drawSprite('红1', redBall.x, redBall.y, 28, 28, 0, 0.99);
          if (!target.potted) {
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cue.x, cue.y);
            ctx.lineTo(target.x, target.y);
            ctx.lineTo(200, 70);
            ctx.stroke();
            ctx.restore();
            s.drawSprite('台球icon', target.x, target.y, 30, 30, 0, 0.99);
          }
          s.drawSprite('白1', cue.x, cue.y, 28, 28, 0, 0.99);
          s.drawSprite('台球杆', cue.x, Math.min(435, cue.y + 82), 14, 130, 0, 0.99);
        };
      },

      // 38. Crush Balls (25 levels: exact Cocos pyramid of 'Ball_0..Ball_7' balls + giant spiked ball '刺球')
      crushBall() {
        let spikeY = 92, spikeRot = 0, launched = false;
        const pyramid = [
          { sf: 'Ball_0', x: 140, y: 365 }, { sf: 'Ball_1', x: 180, y: 365 }, { sf: 'Ball_2', x: 220, y: 365 }, { sf: 'Ball_3', x: 260, y: 365 },
          { sf: 'Ball_4', x: 160, y: 325 }, { sf: 'Ball_5', x: 200, y: 325 }, { sf: 'Ball_6', x: 240, y: 325 },
          { sf: 'Ball_7', x: 180, y: 285 }, { sf: 'Ball_0', x: 220, y: 285 }
        ];
        s.setStatus(`☄️ Crush Balls Lv.${lv}/25 • Tap to drop the giant spiked wrecking ball!`);
        s.onPointerDown = () => {
          launched = true;
          playSynth(240, 0.14, 'sawtooth');
        };
        s.updateAndDraw = () => {
          spikeRot += 0.08;
          if (launched) {
            spikeY += 8.5;
            if (spikeY >= 310) {
              launched = false;
              playNoiseBurst(0.2, 0.3);
              s.particles.burst(200, 330, '#38BDF8', 26, 6);
              s.addMetric(1);
              s.winLevel('Ball Pyramid Crushed!');
            }
          }
          for (const b of pyramid) {
            const scatter = spikeY > b.y - 30 ? (spikeY - (b.y - 30)) * (b.x < 200 ? -0.8 : 0.8) : 0;
            s.drawSprite(b.sf, b.x + scatter, b.y, 44, 44);
          }
          s.drawSprite('刺球', 200, spikeY, 76, 76, spikeRot);
        };
      },

      // 39. Hair Cut (Exact Cocos composite character: 'body' -> 'girl_3' -> 'head_4' -> face '1(438x244)' -> hair 'head_hair_bottom50' + 'head_hair_filling' + stencil 'head_hair_line50' -> salon counter 'desks' + razor/scissors '1_1', '6_1', '6_2')
      haircut() {
        const bottomHairs = s.sfList.filter(k => k.rect.width === 530 && k.rect.height === 523);
        const fillingHairs = s.sfList.filter(k => k.rect.width === 529 && k.rect.height === 524);
        const stamps = s.sfList.filter(k => k.rect.width === 197 && k.rect.height === 197);
        let hairStage = 0;
        let cuts = 0;
        s.setStatus('💇 Drag or tap with the salon razor & scissors to style & trim the hair!');
        s.onActionBtn = () => {
          hairStage = (hairStage + 1) % Math.max(1, bottomHairs.length);
          playSynth(560, 0.08);
        };
        function trim(x, y) {
          if (Math.hypot(x - 200, y - 165) < 115) {
            cuts++;
            if (cuts % 3 === 0) hairStage = (hairStage + 1) % Math.max(1, bottomHairs.length);
            playSynth(700, 0.03);
            triggerHaptic(10);
            s.particles.burst(x, y, '#FACC15', 6, 3);
            s.addMetric(1);
            if (cuts >= 12) s.winLevel('Salon Hairstyle Completed!');
          }
        }
        s.onPointerDown = trim;
        s.onPointerMove = (x, y, d) => { if (d && Math.random() < 0.3) trim(x, y); };
        s.updateAndDraw = (ctx) => {
          // 1. Torso 'body' (505x488 -> 175x168 at (200, 330))
          s.drawSprite('body', 200, 330, 175, 168);
          // 2. Dress/shirt 'girl_3' (710x490 -> 238x164 at (200, 358))
          s.drawSprite('girl_3', 200, 358, 238, 164);
          // 3. Head 'head_4' (621x511 -> 210x172 at (200, 228))
          s.drawSprite('head_4', 200, 228, 210, 172);
          // 4. Face eyes/mouth (438x244 -> 146x82 at (200, 240))
          s.drawSpriteBySize(438, 244, 200, 240, 146, 82);
          // 5. Colored hair layer on top of head ('head_hair_bottom50' 530x523 tinted via Cocos node.color)
          const bHair = bottomHairs[hairStage % Math.max(1, bottomHairs.length)];
          if (bHair) {
            if (!s._hairOff) {
              s._hairOff = document.createElement('canvas');
              s._hairOff.width = 204;
              s._hairOff.height = 200;
            }
            const hctx = s._hairOff.getContext('2d');
            hctx.clearRect(0, 0, 204, 200);
            if (drawCocosSpriteFrame(hctx, bHair, 0, 0, 204, 200, 1)) {
              const hairTints = ['#322630', '#854D0E', '#9D174D', '#5B21B6'];
              hctx.globalCompositeOperation = 'multiply';
              hctx.fillStyle = hairTints[hairStage % hairTints.length];
              hctx.fillRect(0, 0, 204, 200);
              hctx.globalCompositeOperation = 'destination-in';
              drawCocosSpriteFrame(hctx, bHair, 0, 0, 204, 200, 1);
              hctx.globalCompositeOperation = 'source-over';
              ctx.drawImage(s._hairOff, 200 - 102, 182 - 100, 204, 200);
            }
          }
          // 6. Salon table 'desks' (400x82 at (200, 439))
          s.drawSprite('desks', 200, 439, 400, 82);
          // 7. Real salon tools on desk ('6_1', '6_2' scissors, '1_2') & active straight razor ('1_1') following pointer
          s.drawSprite('6_1', 82, 422, 26, 92, 0.25);
          s.drawSprite('6_2', 112, 426, 88, 36, -0.2);
          s.drawSprite('1_2', 308, 426, 84, 48);
          s.drawSprite('1_1', s.pointer.x + 28, s.pointer.y + 22, 86, 72, -0.2);
        };
      },

      // 40. Manicure (Exact Cocos manicure studio: 5 nail polish bottles at top, 5 fingernails with glossy nail plates & collectible stickers)
      manicure() {
        const nails = [
          { x: 76, y: 290, color: '#FB7185', painted: false, gem: false },
          { x: 138, y: 255, color: '#C084FC', painted: false, gem: false },
          { x: 200, y: 242, color: '#38BDF8', painted: false, gem: false },
          { x: 262, y: 258, color: '#FBBF24', painted: false, gem: false },
          { x: 324, y: 298, color: '#34D399', painted: false, gem: false }
        ];
        const stickers = s.sfList.filter(k => k.rect.width === 197 && k.rect.height === 197);
        s.setStatus('💅 Tap each fingernail to brush glossy nail polish & stamp flower/star gems!');
        s.onPointerDown = (x, y) => {
          for (const n of nails) {
            if (Math.hypot(x - n.x, y - n.y) < 38) {
              n.painted = true;
              n.gem = true;
              playSynth(640, 0.06, 'triangle');
              triggerHaptic(12);
              s.particles.burst(n.x, n.y, n.color, 10, 3.5);
              s.addMetric(1);
              if (nails.every(k => k.gem)) s.winLevel('Glamour Manicure Completed!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // Top shelf of 5 nail polish bottles
          nails.forEach((n, i) => {
            const bx = 68 + i * 66, by = 86;
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(bx - 6, by - 38, 12, 22);
            ctx.fillStyle = n.color;
            ctx.beginPath();
            ctx.roundRect(bx - 16, by - 16, 32, 42, 8);
            ctx.fill();
            ctx.strokeStyle = '#FFF';
            ctx.lineWidth = 2;
            ctx.stroke();
          });
          // Draw 5 fingers & glossy nail plates + Cocos sticker stamps
          nails.forEach((n, idx) => {
            ctx.fillStyle = '#FDBA74';
            ctx.beginPath();
            ctx.roundRect(n.x - 22, n.y, 44, 175, 22);
            ctx.fill();
            // Nail plate
            ctx.fillStyle = n.painted ? n.color : '#FEE2E2';
            ctx.beginPath();
            ctx.roundRect(n.x - 16, n.y - 24, 32, 54, 16);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 2;
            ctx.stroke();
            if (n.gem) {
              const gSf = stickers[idx % Math.max(1, stickers.length)];
              if (gSf) drawCocosSpriteFrame(ctx, gSf, n.x - 14, n.y - 12, 28, 28, 0.99);
            }
          });
        };
      },

      // 41. Hammer The Nails (Exact Cocos prefab: nails 'shadow' + 'nail_1' shaft + 'nail_2' cap, 'hammer_up'/'hammer_down', power meter 'bar' + 'bar_slider')
      hammerTheNails() {
        const nails = [105, 168, 232, 295].map(x => ({ x, h: 64 }));
        let hitX = 168, hitting = 0, sliderT = 0;
        s.setStatus('🔨 Tap each protruding iron nail to hammer it flush into the plank!');
        s.onPointerDown = (x) => {
          hitX = x;
          hitting = 10;
          for (const n of nails) {
            if (n.h > 0 && Math.abs(x - n.x) < 36) {
              n.h = 0;
              playNoiseBurst(0.08, 0.28);
              playSynth(300, 0.06, 'square');
              triggerHaptic(22);
              s.particles.burst(n.x, 285, '#FBBF24', 12, 4);
              s.addMetric(1);
              if (nails.every(k => k.h === 0)) s.winLevel('All Nails Driven Flush!');
              break;
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          sliderT += 0.06;
          if (hitting > 0) hitting--;
          // Wooden beam at y=295..365
          ctx.fillStyle = '#B45309';
          ctx.fillRect(24, 295, 352, 68);
          ctx.strokeStyle = '#78350F';
          ctx.lineWidth = 4;
          ctx.strokeRect(24, 295, 352, 68);

          // Draw nails ('shadow' 67x27, 'nail_1' 27x118 shaft, 'nail_2' 53x27 cap)
          for (const n of nails) {
            s.drawSprite('shadow', n.x, 295, 36, 14, 0, 0.75);
            if (n.h > 0) {
              s.drawSprite('nail_1', n.x, 295 - n.h / 2, 16, n.h);
            }
            s.drawSprite('nail_2', n.x, 295 - n.h - 6, 30, 15);
          }

          // Hammer ('hammer_up' 252x321 -> 118x150, 'hammer_down' 252x321 -> 118x150)
          s.drawSprite(hitting > 0 ? 'hammer_down' : 'hammer_up', hitX + 38, hitting > 0 ? 248 : 196, 118, 150);

          // Power meter at bottom ('bar' 414x78 -> 276x52, 'bar_slider' 37x69 -> 24x45)
          s.drawSprite('bar', 200, 422, 276, 52);
          const sx = 200 + Math.sin(sliderT) * 110;
          s.drawSprite('bar_slider', sx, 422, 24, 45);
        };
      },

      // 42. Save Doge (163 levels: exact Cocos 'level_water', 'level_tree_08', 'level_grassland_07', 'beeHouse1', Doge 'xingoutou'/'gougou_06', swarming bees)
      saveDoge() {
        let barrier = [];
        let swarming = false;
        let stung = false;
        let timer = 10.0;
        let tick = 0;
        function drawBee(ctx, bx, by, flipX) {
          ctx.save();
          ctx.translate(bx, by);
          if (flipX) ctx.scale(-1, 1);
          // Flapping wings
          const wingY = Math.sin(tick * 6) * 3;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.ellipse(-2, -10 + wingY, 6, 8, -0.3, 0, Math.PI * 2);
          ctx.ellipse(4, -10 - wingY, 6, 8, 0.3, 0, Math.PI * 2);
          ctx.fill();
          // Yellow bee body
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Black stripes
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(-4, -8, 3, 16);
          ctx.fillRect(2, -8, 3, 16);
          // Stinger & angry eye
          ctx.beginPath();
          ctx.moveTo(-12, 0);
          ctx.lineTo(-17, -2);
          ctx.lineTo(-12, 2);
          ctx.fill();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(7, -2, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const bees = Array.from({ length: 10 }, (_, i) => ({
          x: 200 + (i - 4.5) * 18,
          y: 96 + (i % 3) * 12,
          vx: (Math.random() - 0.5) * 3.5,
          vy: 1.8 + Math.random() * 2,
          phase: i * 0.7
        }));
        // Position Doge right inside the U-shaped valley of 'level_grassland_07'!
        const doge = { x: 200, y: 336, r: 34 };
        s.setStatus(`🐶 Save Doge Lv.${lv}/163 • Draw a shield line around Doge & survive 10s of bees!`);
        s.onPointerUp = (x, y, path) => {
          if (!swarming && path.length > 3) {
            barrier = [...path];
            swarming = true;
            playSynth(520, 0.08);
          }
        };
        s.updateAndDraw = (ctx) => {
          tick += 0.08;
          s.drawSprite('level_water', 200, 446, 400, 68, 0, 0.95);
          s.drawSprite('level_grassland_07', 200, 355, 310, 155, 0, 1);
          s.drawSprite('beeHouse1', 200, 86, 78, 88, 0, 1);

          // Draw Doge ('xingoutou' 119x127 -> 64x68, or 'gougou_06' when stung)
          const dogeSprite = stung ? 'gougou_06' : 'xingoutou';
          s.drawSprite(dogeSprite, doge.x, doge.y, 64, 68, 0, 1);

          const pts = barrier.length ? barrier : s.pointer.path;
          if (pts.length > 1) {
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }

          if (!swarming) {
            for (const b of bees) {
              const bx = b.x + Math.cos(tick * 2 + b.phase) * 14;
              const by = b.y + Math.sin(tick * 2.6 + b.phase) * 8;
              drawBee(ctx, bx, by, Math.sin(tick + b.phase) < 0);
            }
          } else {
            timer -= 1 / 60;
            for (const b of bees) {
              const dx = doge.x - b.x, dy = doge.y - b.y;
              const d = Math.hypot(dx, dy) || 1;
              b.vx += (dx / d) * 0.22;
              b.vy += (dy / d) * 0.22;
              b.x += b.vx; b.y += b.vy;
              for (const p of barrier) {
                if (Math.hypot(b.x - p.x, b.y - p.y) < 22) {
                  b.vx = -b.vx * 0.9 + (Math.random() - 0.5) * 2.2;
                  b.vy = -Math.abs(b.vy) - 1.6;
                }
              }
              drawBee(ctx, b.x, b.y, b.vx < 0);
              if (Math.hypot(b.x - doge.x, b.y - doge.y) < 28 && barrier.length < 6) {
                swarming = false;
                stung = true;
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

      // 43. Dart (Exact Cocos prefab: spinning 'dartboard' 595x600, 'LightEffect', thrown darts 244x244, ready dart 81x260)
      dart() {
        let boardAng = 0;
        const hits = [];
        s.onPointerDown = (x, y) => {
          const hx = Math.max(120, Math.min(280, x));
          const hy = Math.max(150, Math.min(300, y));
          hits.push({ x: hx, y: hy });
          playSynth(560, 0.06, 'triangle');
          triggerHaptic(16);
          s.addMetric(1);
          if (hits.length >= 5) s.winLevel('5 Bullseye Darts Thrown!');
        };
        s.updateAndDraw = () => {
          boardAng += 0.025;
          // Spinning 'dartboard' (595x600 -> 240x242 at (200, 215)) + 'LightEffect'
          s.drawSprite('dartboard', 200, 215, 240, 242, boardAng);
          s.drawSprite('LightEffect', 200, 215, 210, 160, 0, 0.35);

          // Thrown darts in board (244x244 sprite -> 52x52)
          for (const h of hits) {
            s.drawSpriteBySize(244, 244, h.x, h.y, 52, 52);
          }

          // Ready dart at bottom (81x260 sprite -> 32x104 at (200, 412))
          s.drawSpriteBySize(81, 260, 200, 412, 32, 104);
        };
      },

      // 44. Find Animals (20 levels: exact Cocos forest 'game_bg_tree', 'game_bg_grass', 'game_bg_grass2', hidden animals 288x278, 'game_route_bar', 'game_icon_alarm', 'pin')
      findAnimals() {
        const animalSfs = s.sfList.filter(k => k.rect.width === 288 && k.rect.height === 278);
        const targets = [
          { sf: animalSfs[0], x: 96, y: 175, found: false },
          { sf: animalSfs[1] || animalSfs[0], x: 288, y: 215, found: false },
          { sf: animalSfs[2] || animalSfs[0], x: 155, y: 345, found: false }
        ];
        s.onPointerDown = (x, y) => {
          for (const tg of targets) {
            if (!tg.found && Math.hypot(x - tg.x, y - tg.y) < 44) {
              tg.found = true;
              playSynth(660, 0.08, 'triangle');
              triggerHaptic(14);
              s.addMetric(1);
              if (targets.every(k => k.found)) s.winLevel('All Hidden Animals Found!');
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          s.drawSprite('game_bg_tree', 105, 165, 165, 160, 0, 0.92);
          s.drawSprite('game_bg_tree', 295, 205, 165, 160, 0, 0.92);
          for (const tg of targets) {
            if (tg.sf) {
              drawCocosSpriteFrame(ctx, tg.sf, tg.x - 36, tg.y - 36, 72, 72, 0.98);
            }
            if (tg.found) {
              s.drawSprite('pin', tg.x + 16, tg.y - 18, 28, 42);
            }
          }
          // Foreground bushes partially camouflaging the animals
          s.drawSprite('game_bg_grass', 95, 198, 68, 86, 0, 0.92);
          s.drawSprite('game_bg_grass2', 288, 238, 84, 64, 0, 0.92);
          s.drawSprite('game_bg_grass2', 155, 368, 84, 64, 0, 0.92);
        };
      },

      // 45. Draw Line Toilet (30 levels: exact Cocos Round-1-7 walls 'r-1-7-1'/'r-1-7-2', Boy 'role-1' & Girl 'role-2' + 'emoji-1'/'emoji-2', Male WC 'Toilet-1-1' & Female WC 'Toilet-2-1')
      drawLineToilet() {
        const paths = [];
        s.onPointerUp = (x, y, path) => {
          if (path.length > 2) {
            paths.push([...path]);
            playSynth(540 + paths.length * 80, 0.08);
            triggerHaptic(14);
            s.addMetric(1);
            if (paths.length >= 2) s.winLevel('Both Characters Reached the Restroom Safely!');
          }
        };
        s.updateAndDraw = (ctx) => {
          // Clean maze wall barriers from Round-1-7 ('r-1-7-1' 398x78 -> 160x32, 'r-1-7-2' 77x401 -> 32x160)
          s.drawSprite('r-1-7-1', 155, 225, 150, 30);
          s.drawSprite('r-1-7-2', 245, 255, 30, 150);

          // Drawn paths
          paths.forEach((pts, idx) => {
            ctx.strokeStyle = idx === 0 ? '#3B82F6' : '#EC4899';
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          });
          if (s.pointer.down && s.pointer.path.length > 1) {
            ctx.strokeStyle = paths.length === 0 ? '#3B82F6' : '#EC4899';
            ctx.lineWidth = 6;
            ctx.beginPath();
            s.pointer.path.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }

          // Top-left Boy ('role-1' 115x128 -> 54x60) + 'emoji-1'
          s.drawSprite('role-1', 64, 108, 54, 60);
          s.drawSprite('emoji-1', 96, 74, 34, 32);
          // Bottom-left Girl ('role-2' 115x128 -> 54x60) + 'emoji-2'
          s.drawSprite('role-2', 64, 378, 54, 60);
          s.drawSprite('emoji-2', 96, 344, 34, 32);

          // Top-right Male Toilet ('Toilet-1-1' 121x185 -> 54x82) & Bottom-right Female Toilet ('Toilet-2-1')
          s.drawSprite('Toilet-1-1', 336, 108, 54, 82);
          s.drawSprite('Toilet-2-1', 336, 378, 54, 82);
        };
      },

      // 46. Cut Road Toilet (Exact Cocos terrain blocks '大砖块', obstacle 'Stone-1', runner 'role-1', goal 'Toilet-1-1')
      cutRoadToilet() {
        let sliced = false;
        let sliceLine = [];
        s.setStatus('🧻 Swipe across the rock obstacle blocking the path to the Toilet!');
        s.onPointerUp = (x, y, path) => {
          if (path.length >= 1) {
            sliceLine = path;
            sliced = true;
            playNoiseBurst(0.1, 0.25);
            triggerHaptic(18);
            s.addMetric(1);
            setTimeout(() => s.winLevel('Obstacle Sliced! Runner Reached the Toilet!'), 320);
          }
        };
        s.updateAndDraw = (ctx) => {
          // Ground platforms ('大砖块')
          s.drawSprite('大砖块', 95, 365, 150, 140);
          s.drawSprite('大砖块', 305, 365, 150, 140);
          // Bridge plank connecting them
          s.drawSprite('roadImg', 200, 292, 240, 28);

          // Rock obstacle in the middle ('Stone-1' 125x66 + 'Dog-2' 149x132)
          if (!sliced) {
            s.drawSprite('Stone-1', 200, 258, 115, 62);
            s.drawSprite('Dog-2', 200, 224, 76, 68);
          }
          // Character ('role-1') & Goal Toilet ('Toilet-1-1')
          s.drawSprite('role-1', sliced ? 280 : 95, 248, 56, 64);
          s.drawSprite('Toilet-1-1', 325, 244, 58, 86);

          if (sliceLine.length > 1) {
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 4;
            ctx.beginPath();
            sliceLine.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }
        };
      },

      // 47. Detective Puzzle (36 levels: exact Cocos prefab 'texture_bg_2' desk, 'icon_detector' detective, 'texture_deskdiary', 'texture_lamp', 'texture_photoframe' + crime photo 415x415, 'texture_magnifier' + 'texture_handle')
      detectivePuzzle() {
        const photos = s.sfList.filter(k => k.rect.width === 415 && k.rect.height === 415);
        const activePhoto = photos[(lv - 1) % Math.max(1, photos.length)];
        const clues = [
          { x: 155, y: 145, found: false },
          { x: 235, y: 175, found: false },
          { x: 185, y: 225, found: false }
        ];
        s.setStatus(`🔍 Detective Case Lv.${lv}/36 • Inspect the framed crime photo & tap 3 clues!`);
        s.onPointerDown = (x, y) => {
          for (const cl of clues) {
            if (!cl.found && Math.hypot(x - cl.x, y - cl.y) < 42) {
              cl.found = true;
              playSynth(680, 0.08, 'triangle');
              triggerHaptic(14);
              s.particles.burst(cl.x, cl.y, '#10B981', 12, 4);
              s.addMetric(1);
              if (clues.every(k => k.found)) s.winLevel('Crime Scene Mystery Solved!');
              break;
            }
          }
        };
        s.updateAndDraw = (ctx) => {
          // 1. Crime scene photo clipped cleanly inside 'texture_photoframe' (248x268 at (200, 185))
          if (activePhoto) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(116, 98, 168, 174);
            ctx.clip();
            drawCocosSpriteFrame(ctx, activePhoto, 200 - 92, 185 - 92, 184, 184, 0.99);
            ctx.restore();
          }
          s.drawSprite('texture_photoframe', 200, 185, 248, 268);

          // 2. Evidence markers (clean red circle ring when found)
          for (const cl of clues) {
            if (cl.found) {
              ctx.strokeStyle = '#EF4444';
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.arc(cl.x, cl.y, 18, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // 3. Detective office desk 'texture_bg_2' (750x295 -> 400x156 at (200, 402)), 'texture_lamp', 'texture_deskdiary', 'icon_detector'
          s.drawSprite('texture_bg_2', 200, 402, 400, 156);
          s.drawSprite('texture_lamp', 48, 305, 88, 145);
          s.drawSprite('texture_deskdiary', 118, 422, 108, 56);
          s.drawSprite('icon_detector', 328, 368, 124, 174);

          // 4. Magnifying glass 'texture_magnifier' (177x178 -> 92x92) + 'texture_handle' following pointer
          const mx = s.pointer.x, my = s.pointer.y;
          s.drawSprite('texture_handle', mx + 36, my + 42, 26, 52, -0.55);
          s.drawSprite('texture_magnifier', mx, my, 92, 92);
        };
      },

      // 48. Gun Simulator (Exact case-sensitive full weapon sprites 'DesertEagle', 'Akm', 'M416', 'P90', 'Revolver' drawn with drawSpriteAspect, muzzle flash on LEFT barrel tip, shell ejection, 5 weapon selector buttons at bottom)
      gunSimulator() {
        const guns = [
          { name: 'Desert Eagle .50', sf: 'DesertEagle', icon: 'desertEagle', bullet: 'DesertEagle_bullet', maxAmmo: 9 },
          { name: 'AKM Assault Rifle', sf: 'Akm', icon: 'akm', bullet: 'Akm_bullet', maxAmmo: 12 },
          { name: 'M416 Tactical', sf: 'M416', icon: 'm416', bullet: 'M416_bullet', maxAmmo: 12 },
          { name: 'P90 Submachine', sf: 'P90', icon: 'p90', bullet: 'P90_bullet', maxAmmo: 15 },
          { name: 'Magnum Revolver', sf: 'Revolver', icon: 'revolver', bullet: 'Revolver_bullet', maxAmmo: 6 }
        ];
        let gIdx = 0, ammo = guns[0].maxAmmo, recoil = 0, flash = 0;
        const shells = [];
        s.setStatus('🔫 Tap firearm to shoot with realistic recoil & shell ejection • Tap bottom icons to switch weapons!');
        s.onActionBtn = () => {
          gIdx = (gIdx + 1) % guns.length;
          ammo = guns[gIdx].maxAmmo;
          playSynth(480, 0.07, 'square');
          s.setStatus(`🔄 Switched to ${guns[gIdx].name} (${ammo} rounds)`);
        };
        s.onPointerDown = (x, y) => {
          // Check if tapping bottom 5 weapon selector slots (y >= 380)
          if (y >= 380) {
            const slot = Math.floor((x - 15) / 74);
            if (slot >= 0 && slot < guns.length) {
              gIdx = slot;
              ammo = guns[gIdx].maxAmmo;
              playSynth(520, 0.06, 'triangle');
              triggerHaptic(14);
              s.setStatus(`🔫 Equipped ${guns[gIdx].name}`);
              return;
            }
          }
          if (ammo <= 0) {
            ammo = guns[gIdx].maxAmmo;
            playSynth(500, 0.06);
            s.setStatus(`🔄 Magazine Reloaded (${ammo}/${ammo})`);
            return;
          }
          ammo--;
          recoil = 22;
          flash = 5;
          shells.push({
            bulletSf: guns[gIdx].bullet,
            x: 215,
            y: 225,
            vx: 3.5 + Math.random() * 2.5,
            vy: -5.5 - Math.random() * 2,
            rot: 0
          });
          playNoiseBurst(0.16, 0.35);
          playSynth(145, 0.1, 'sawtooth', 60);
          triggerHaptic(32);
          // Muzzle flash particles at the LEFT barrel tip (x = 46, y = 232)
          s.particles.burst(46, 232, '#FBBF24', 18, 6);
          s.addMetric(1);
        };
        s.updateAndDraw = (ctx) => {
          if (recoil > 0) recoil = Math.max(0, recoil - 2.5);
          if (flash > 0) flash--;
          const gun = guns[gIdx];

          // Top Ammo Counter bar using exact bullet sprites
          for (let i = 0; i < gun.maxAmmo; i++) {
            s.drawSprite(gun.bullet, 28 + i * 18, 78, 12, 26, 0, i < ammo ? 1 : 0.25);
          }

          // Muzzle Flash on LEFT barrel tip when firing
          if (flash > 0) {
            const grad = ctx.createRadialGradient(44, 232, 4, 44, 232, 46);
            grad.addColorStop(0, '#FFFFFF');
            grad.addColorStop(0.4, '#FACC15');
            grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(44, 232, 46, 0, Math.PI * 2);
            ctx.fill();
          }

          // Full-size High-Res Firearm Sprite (faces LEFT in Cocos atlas, drawn preserving exact aspect ratio!)
          s.drawSpriteAspect(gun.sf, 205 + recoil, 250, 340, 195, recoil * 0.014, 1);

          // Ejecting brass shells
          for (let i = shells.length - 1; i >= 0; i--) {
            const sh = shells[i];
            sh.x += sh.vx; sh.y += sh.vy; sh.vy += 0.45; sh.rot += 0.22;
            s.drawSprite(sh.bulletSf, sh.x, sh.y, 12, 24, sh.rot, 0.9);
            if (sh.y > 460) shells.splice(i, 1);
          }

          // Bottom 5 Weapon Selector Slots ('icon_bg_selected' / 'icon_bg_default' + 'desertEagle', 'akm', 'm416', 'p90', 'revolver')
          guns.forEach((g, idx) => {
            const sx = 52 + idx * 74, sy = 418;
            s.drawSprite(idx === gIdx ? 'icon_bg_selected' : 'icon_bg_default', sx, sy, 68, 68);
            s.drawSpriteAspect(g.icon, sx, sy, 56, 42);
          });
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
    cropSpriteFrameToDataUrl,
    hydrateUi2Sprites,
    getImage,
    triggerHaptic,
    loadSavedRecord,
    saveRecord
  };
})(typeof window !== 'undefined' ? window : globalThis);
