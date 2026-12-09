/**
 * Antistress 48 Toys & Mini-Games Hub — Exact Original Cocos Creator 3.6.3 UI_2 Controller
 * Implements exact home_UI2, homeGameIcon_UI2, bottomUI_UI2, game_UI2, SubGameVIewModel & playListData specs.
 */
(function (root) {
  'use strict';

  const CATALOG = root.NEXTAI_CATALOG;
  const Engine = root.NextAIEngine48;
  const STATE_KEY = 'nextai_ee/user_model_v1';

  // Exact 8 card background sprites & 3D title shadow colors from home_UI2.ts:
  // Se.nameShadowColor = ["#31A4D9","#22B262","#4C9F16","#D78900","#CE6508","#E84E68","#F656AD","#BF50DE"]
  // Se.bgSort = [4, 2, 0, 7, 5, 3, 1, 6]
  const UI2_CARD_BGS = [
    { sf: 'home_gameItem_bg_cyan', shadow: '#31A4D9' },      // 0
    { sf: 'home_gameItem_bg_turquoise', shadow: '#22B262' }, // 1
    { sf: 'home_gameItem_bg_green', shadow: '#4C9F16' },     // 2
    { sf: 'home_gameItem_bg_yellow', shadow: '#D78900' },    // 3
    { sf: 'home_gameItem_bg_orange', shadow: '#CE6508' },    // 4
    { sf: 'home_gameItem_bg_red', shadow: '#E84E68' },       // 5
    { sf: 'home_gameItem_bg_pink', shadow: '#F656AD' },      // 6
    { sf: 'home_gameItem_bg_purple', shadow: '#BF50DE' }     // 7
  ];
  const BG_SORT = [4, 2, 0, 7, 5, 3, 1, 6];

  // Exact recordIconUrl and exUIs per game extracted from decompiled playListData.ts
  const PLAYLIST_EXUIS = {
    thinkingChess: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: ['REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'] },
    tictactoe: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['RECOMMEND_ICON', 'FAIL_RECOMMEND', 'EXP'] },
    drawMatchMan: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'FAIL_RECOMMEND', 'LEVEL_LABEL', 'EXP'] },
    musicLaunchpad: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECORD_PROGRESS', 'RECOMMEND_ICON'] },
    colorDrawLink: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    carDrawLine: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'FAIL_RECOMMEND', 'LEVEL_LABEL', 'EXP'] },
    slideBall: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'PASS_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    suspectPortrait: { recordIconUrl: 'gameItem_infoIcon_badge', exUIs: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    pilePancakes: { recordIconUrl: 'gameItem_infoIcon_hamburger', exUIs: ['REPLAY_BTN', 'FAIL_RECOMMEND', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    bubblePlastic: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: ['RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'] },
    friedEggs: { recordIconUrl: 'gameItem_infoIcon_egg', exUIs: ['FAIL_RECOMMEND', 'REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    hexaSort: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['FAIL_RECOMMEND', 'EXP', 'RECORD_PROGRESS', 'RECOMMEND_ICON'] },
    blockBlast: { recordIconUrl: 'gameItem_infoIcon_crown', exUIs: ['EXP'] },
    matching3D: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['LEVEL_LABEL', 'FAIL_RECOMMEND', 'EXP'] },
    cutRadish: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: ['REPLAY_BTN'] },
    rockSugarGourd: { recordIconUrl: 'gameItem_infoIcon_win', exUIs: ['REPLAY_BTN'] },
    azBallRun: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['EXP'] },
    bulbBreak: { recordIconUrl: 'gameItem_infoIcon_broken', exUIs: ['RECORD_PROGRESS', 'RECOMMEND_ICON', 'EXP'] },
    pocketWatch: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    ironBlock: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECOMMEND_ICON'] },
    razor: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECOMMEND_ICON'] },
    fingerSpinner: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECOMMEND_ICON'] },
    switchLamp: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: ['RECOMMEND_ICON'] },
    bubbleGun: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECOMMEND_ICON'] },
    pickPetals: { recordIconUrl: 'gameItem_infoIcon_flower', exUIs: ['REPLAY_BTN', 'RECORD_PROGRESS', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    pingpongToCup: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['PASS_BTN', 'REPLAY_BTN', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    appleSnake: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'SKIN_BTN', 'TIP_BTN', 'PASS_BTN', 'FAIL_RECOMMEND', 'REPLAY_RECOMMEND', 'EXP'] },
    policeGame: { recordIconUrl: 'gameItem_infoIcon_badge', exUIs: ['REPLAY_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    hydraulicPress: { recordIconUrl: 'gameItem_infoIcon_broken', exUIs: [] },
    tooth: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: [] },
    electricSaw: { recordIconUrl: 'gameItem_infoIcon_broken', exUIs: [] },
    reverse: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['REPLAY_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    mazeRuler: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['PASS_BTN', 'REPLAY_BTN', 'FAIL_RECOMMEND', 'EXP', 'LEVEL_LABEL', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    piano: { recordIconUrl: 'gameItem_infoIcon_time', exUIs: ['RECOMMEND_ICON'] },
    crossRiver: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'LEVEL_LABEL', 'FAIL_RECOMMEND', 'EXP', 'REPLAY_RECOMMEND'] },
    phoneGlass: { recordIconUrl: 'gameItem_infoIcon_broken', exUIs: ['RECORD_PROGRESS', 'RECOMMEND_ICON'] },
    billiards: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['PASS_BTN', 'REPLAY_BTN', 'LEVEL_LABEL', 'EXP', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND'] },
    crushBall: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['FAIL_RECOMMEND', 'PASS_BTN', 'EXP', 'LEVEL_LABEL', 'RECOMMEND_ICON'] },
    haircut: { recordIconUrl: 'gameItem_infoIcon_win', exUIs: ['REPLAY_BTN'] },
    manicure: { recordIconUrl: 'gameItem_infoIcon_win', exUIs: ['REPLAY_BTN'] },
    hammerTheNails: { recordIconUrl: 'gameItem_infoIcon_press', exUIs: [] },
    saveDoge: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'LEVEL_LABEL', 'EXP', 'FAIL_RECOMMEND', 'SKIN_BTN', 'TIP_BTN', 'PASS_BTN', 'RECOMMEND_ICON'] },
    dart: { recordIconUrl: 'gameItem_infoIcon_win', exUIs: [] },
    findAnimals: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['REPLAY_BTN', 'TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    drawLineToilet: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    cutRoadToilet: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['TIP_BTN', 'LEVEL_LABEL', 'PASS_BTN', 'RECOMMEND_ICON', 'REPLAY_RECOMMEND', 'EXP'] },
    detectivePuzzle: { recordIconUrl: 'gameItem_infoIcon_level', exUIs: ['EXP'] },
    gunSimulator: { recordIconUrl: 'gameItem_infoIcon_win', exUIs: [] }
  };
  root.NEXTAI_PLAYLIST_EXUIS = PLAYLIST_EXUIS;

  const LANG_CYCLE = ['en', 'vi', 'cn'];
  let currentBannerSlide = 0;
  let bannerTimer = null;

  function createDefaultUserModel() {
    const defaultUnlocked = {};
    const defaultWeights = {};
    CATALOG.games.forEach(g => {
      defaultUnlocked[g.code] = true;
      defaultWeights[g.code] = (g.defaultSort <= 5 ? 2.0 : 1.0) + 1.5;
    });
    return {
      lang: 'en',
      tab: 'home',
      category: 'ALL',
      searchQuery: '',
      lastPlayedGame: '',
      lv: 1,
      curExp: 3,
      coins: 1600,
      keys: 50,
      checkInDay: 1,
      videoAdCount: 0,
      adChestProgress: 0,
      noAds: false,
      vipWeekly: false,
      wildCardTokens: 35,
      wildCards: 1,
      pityNew: 0,
      pityGold: 0,
      pityPack: 0,
      ownedCards: [0, 1, 9, 18, 27, 36, 45, 54],
      unlockedGames: defaultUnlocked,
      favGames: { saveDoge: true, thinkingChess: true },
      gameWeights: defaultWeights,
      dailyTasksClaimed: 0,
      claimedTaskBoxes: {},
      dailyTaskTiers: { login: 1, play_mins: 1, pass_levels: 1, get_keys: 1, watch_ads: 1 },
      achievementTiers: {},
      drawMasterRank: 11,
      drawMasterScore: 100,
      bgmEnabled: false,
      backendUrl: (typeof location !== 'undefined' && location.origin && location.origin.startsWith('http')) ? location.origin : 'http://localhost:3188'
    };
  }

  function loadUserModel() {
    const base = createDefaultUserModel();
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const mergedUnlocked = Object.assign({}, parsed.unlockedGames || {}, base.unlockedGames);
        return Object.assign(base, parsed, {
          unlockedGames: mergedUnlocked,
          favGames: Object.assign(base.favGames, parsed.favGames || {}),
          gameWeights: Object.assign(base.gameWeights, parsed.gameWeights || {}),
          dailyTaskTiers: Object.assign(base.dailyTaskTiers, parsed.dailyTaskTiers || {}),
          backendUrl: base.backendUrl
        });
      }
    } catch (e) {}
    return base;
  }

  let saveTimer = null;
  function schedulePersist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(rawModel));
      } catch (e) {}
    }, 80);
  }

  const rawModel = loadUserModel();
  const state = new Proxy(rawModel, {
    set(target, prop, value) {
      target[prop] = value;
      schedulePersist();
      return true;
    }
  });

  function t(key) {
    const dict = CATALOG.i18n[state.lang] || CATALOG.i18n.en;
    return dict[key] || CATALOG.i18n.en[key] || key;
  }

  function gameTitle(g) {
    if (state.lang === 'vi') return g.titleVi || g.titleEn;
    if (state.lang === 'cn') return g.titleCn || g.titleEn;
    return g.titleEn;
  }

  function cardName(c) {
    if (state.lang === 'vi') return c.nameVi || c.nameEn;
    if (state.lang === 'cn') return c.nameCn || c.nameEn;
    return c.nameEn;
  }

  function packName(p) {
    if (state.lang === 'vi') return `${p.nameVi} (${p.nameEn})`;
    if (state.lang === 'cn') return `${p.nameCn} (${p.nameEn})`;
    return p.nameEn;
  }

  function showToast(msg) {
    const node = document.getElementById('toast');
    if (!node) return;
    node.textContent = msg;
    node.style.display = 'block';
    clearTimeout(root._toastTimer);
    root._toastTimer = setTimeout(() => {
      node.style.display = 'none';
    }, 2300);
  }

  function getLevelConfig(lv) {
    const idx = Math.min(CATALOG.levelCurve.length - 1, Math.max(0, lv - 1));
    return CATALOG.levelCurve[idx];
  }

  function adjustCategoryWeights(game, actionWeight, clickSelfBonus = 0) {
    const cats = game.categories || ['Lv'];
    const k = Math.max(1, cats.length);
    const delta = Math.round((actionWeight / k) * 10) / 10;
    CATALOG.games.forEach(g => {
      const shared = g.categories.some(c => cats.includes(c));
      if (shared) {
        const cur = state.gameWeights[g.code] || 1.0;
        state.gameWeights[g.code] = Math.max(0.1, Math.round((cur + delta) * 10) / 10);
      }
    });
    if (clickSelfBonus !== 0) {
      state.gameWeights[game.code] = Math.round(((state.gameWeights[game.code] || 1.0) + clickSelfBonus) * 10) / 10;
    }
    schedulePersist();
  }

  function addExp(amount) {
    state.curExp += amount;
    let cfg = getLevelConfig(state.lv);
    while (state.curExp >= cfg.expNeeded && state.lv < 60) {
      state.curExp -= cfg.expNeeded;
      state.coins += cfg.coinReward;
      state.keys += cfg.keyReward;
      state.lv++;
      cfg = getLevelConfig(state.lv);
      Engine.playSynth(680, 0.16, 'triangle', 980);
    }
    updateHUD();
  }

  function cycleLanguage() {
    const curIdx = LANG_CYCLE.indexOf(state.lang);
    state.lang = LANG_CYCLE[(curIdx + 1) % LANG_CYCLE.length];
    Engine.playSynth(520, 0.06);
    updateHUD();
    renderViewport();
  }

  function setBannerSlide(idx) {
    currentBannerSlide = ((idx % 5) + 5) % 5;
    const track = document.getElementById('bannerTrack');
    if (track) {
      track.style.transform = `translateX(-${currentBannerSlide * 20}%)`;
    }
    const dots = document.querySelectorAll('#bannerDots .b-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentBannerSlide));
  }

  function updateHUD() {
    const elCoin = document.getElementById('coinVal');
    const elKey = document.getElementById('keyVal');
    if (elCoin) elCoin.textContent = state.coins;
    if (elKey) elKey.textContent = state.keys;

    // Bottom nav 5 tabs (SHOP, COLLECTON, PLAY, TASK, PROFILE) matching bottomUI_UI2.ts
    ['shop', 'collection', 'home', 'tasks'].forEach(id => {
      const node = document.getElementById(`nav-${id}`);
      if (node) {
        node.classList.toggle('active', state.tab === id);
      }
    });

    const heroPlay = document.getElementById('navPlayHeroImg');
    const smallPlay = document.getElementById('navPlaySmallImg');
    const textPlay = document.getElementById('navPlayText');
    const onHome = state.tab === 'home';
    if (heroPlay) heroPlay.style.display = onHome ? 'block' : 'none';
    if (smallPlay) smallPlay.style.display = onHome ? 'none' : 'block';
    if (textPlay) textPlay.style.display = onHome ? 'none' : 'block';

    if (Engine && Engine.hydrateUi2Sprites) {
      Engine.hydrateUi2Sprites(document.querySelector('.top-hud'));
      Engine.hydrateUi2Sprites(document.querySelector('.bottom-nav'));
    }
  }

  function getRecordInfoIconSf(g) {
    const spec = PLAYLIST_EXUIS[g.code];
    if (spec && spec.recordIconUrl) return spec.recordIconUrl;
    if (g.maxLevels > 1) return 'gameItem_infoIcon_level';
    if (g.recordType === 'high_score') return 'gameItem_infoIcon_win';
    return 'gameItem_infoIcon_press';
  }

  // Exact SubGameVIewModel.getGameInfoUI() formatting from assets/UI_2/index.96799.js:
  // - gameItem_infoIcon_level -> "${playedLevel}/${maxLevels}" (NO "Lv." prefix!)
  // - gameItem_infoIcon_time  -> "00:00:00"
  // - all other icons         -> "${record}" (NO "Best:" prefix!)
  function formatRecordText(g) {
    const rec = Engine.loadSavedRecord(g.code, 1);
    const iconSf = getRecordInfoIconSf(g);
    if (iconSf === 'gameItem_infoIcon_level') {
      return `${rec.level || 1}/${g.maxLevels}`;
    }
    if (iconSf === 'gameItem_infoIcon_time') {
      const sec = Math.max(0, Math.floor(rec.count || 0));
      const hh = String(Math.floor(sec / 3600)).padStart(2, '0');
      const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      return `${hh}:${mm}:${ss}`;
    }
    return `${rec.count || rec.highScore || 0}`;
  }

  function renderViewport() {
    const vp = document.getElementById('mainViewport');
    if (!vp) return;

    if (state.tab === 'home') {
      renderHomeShelf(vp);
    } else if (state.tab === 'collection') {
      renderCollectionTab(vp);
    } else if (state.tab === 'tasks') {
      renderTasksTab(vp);
    } else if (state.tab === 'shop') {
      renderShopTab(vp);
    }

    if (Engine && Engine.hydrateUi2Sprites) {
      Engine.hydrateUi2Sprites(vp);
    }
  }

  /**
   * Renders the Exact Original Cocos home_UI2 ScrollView (#3 view -> #16 content):
   * 1. #4 PageView (5-slide 540x216 banner carousel + #11 indicator)
   * 2. #5 ToggleGroup (4 text-only tabs: TOP CHARTS, CASUAL, ANTISTRESS, CHALLENGE + #15 home_classify_line)
   * 3. #2 gameItem stack (1000x372 cards with Se.bgSort, 1.2x 330x263 3D icon, uppercase title, white info capsule)
   */
  function renderHomeShelf(vp) {
    let list = CATALOG.games.filter(g => {
      if (state.category !== 'ALL' && !g.categories.includes(state.category)) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      const favA = state.favGames[a.code] ? 1000 : 0;
      const favB = state.favGames[b.code] ? 1000 : 0;
      const wA = state.gameWeights[a.code] || 1.0;
      const wB = state.gameWeights[b.code] || 1.0;
      const scoreA = favA + wA - a.defaultSort * 0.01;
      const scoreB = favB + wB - b.defaultSort * 0.01;
      return scoreB - scoreA;
    });

    const catTabs = [
      { cat: 'ALL', label: 'TOP CHARTS' },
      { cat: 'Lv', label: 'CASUAL' },
      { cat: 'Antistress', label: 'ANTISTRESS' },
      { cat: 'Challenge', label: 'CHALLENGE' }
    ];

    let html = `
      <div class="banner-section">
        <div class="banner-carousel" id="bannerCarousel">
          <div class="banner-track" id="bannerTrack" style="transform: translateX(-${currentBannerSlide * 20}%);">
            <div class="banner-slide" onclick="NextAIApp.launchGame('saveDoge')">
              <img data-ui-sf="home_slideshow_img_savedoge" class="banner-img" alt="Save Doge" />
            </div>
            <div class="banner-slide" onclick="NextAIApp.switchTab('shop')">
              <img data-ui-sf="home_slideshow_img_VIP" class="banner-img" alt="VIP" />
            </div>
            <div class="banner-slide" onclick="NextAIApp.launchGame('thinkingChess')">
              <img data-ui-sf="home_slideshow_img_thinkingChess" class="banner-img" alt="Push Pop Toys" />
            </div>
            <div class="banner-slide" onclick="NextAIApp.launchGame('drawMatchMan')">
              <img data-ui-sf="home_slideshow_img_matchman" class="banner-img" alt="Stickman" />
            </div>
            <div class="banner-slide" onclick="NextAIApp.launchGame('carDrawLine')">
              <img data-ui-sf="home_slideshow_img_racingtrip" class="banner-img" alt="Racing Trip" />
            </div>
          </div>
        </div>
        <div class="banner-dots" id="bannerDots">
          ${[0, 1, 2, 3, 4].map(i => `<span class="b-dot ${i === currentBannerSlide ? 'active' : ''}" onclick="NextAIApp.setBannerSlide(${i})"></span>`).join('')}
        </div>
      </div>

      <div class="category-tabs" id="catTabsBar">
        ${catTabs.map(t => `
          <button class="cat-tab ${state.category === t.cat ? 'active' : ''}" data-cat="${t.cat}" onclick="NextAIApp.filterCategory('${t.cat}')">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>
      <div class="classify-line"></div>

      <div class="shelf-stack">
    `;

    list.forEach((g, idx) => {
      const isFav = !!state.favGames[g.code];
      const bgSpec = UI2_CARD_BGS[BG_SORT[idx % BG_SORT.length]];
      const infoIconSf = getRecordInfoIconSf(g);
      const favIconSf = isFav ? 'gameItem_icon_collect' : 'gameItem_icon_uncollect';

      // Exact homeGameIcon_UI2 ribbon rule: LAST if last played, else HOT for top 2
      let ribbonSf = '';
      let ribbonLabel = '';
      if (state.lastPlayedGame === g.code) {
        ribbonSf = 'home_gameItem_tab_last';
        ribbonLabel = 'LAST';
      } else if (idx < 2) {
        ribbonSf = 'home_gameItem_tab_hot';
        ribbonLabel = 'HOT';
      }

      html += `
        <div class="ui2-game-card" data-ui-bg="${bgSpec.sf}" onclick="NextAIApp.unlockOrOpenGame('${g.code}')">
          ${ribbonSf ? `<div class="ui2-ribbon-wrap"><img data-ui-sf="${ribbonSf}" class="ui2-corner-ribbon" alt="${ribbonLabel}" /><span class="ui2-ribbon-text">${ribbonLabel}</span></div>` : ''}
          <div class="ui2-thumb-wrap">
            <img src="${g.iconUrl}" class="ui2-game-thumb" alt="${gameTitle(g)}" loading="eager" />
          </div>
          <div class="ui2-card-right">
            <div class="ui2-game-title" style="text-shadow: 0 3px 0 ${bgSpec.shadow};">
              ${gameTitle(g)}
            </div>
            <div class="ui2-info-pill">
              <img data-ui-sf="${infoIconSf}" class="ui2-info-icon" alt="Info" />
              <span class="ui2-info-label">${formatRecordText(g)}</span>
              <img data-ui-sf="home_gameItem_info_line" class="ui2-info-divider" alt="|" />
              <button class="ui2-fav-btn" onclick="NextAIApp.toggleFav(event, '${g.code}')" title="Favorite">
                <img data-ui-sf="${favIconSf}" class="ui2-fav-icon" alt="Fav" />
              </button>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    vp.innerHTML = html;
  }

  function renderCollectionTab(vp) {
    const ownedSet = new Set(state.ownedCards);
    let html = `
      <div class="subtab-pad">
        <div style="background:#4114C5;border-radius:20px;padding:12px;margin-bottom:12px;color:#FFF;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <img data-ui-sf="WildCard" style="width:44px;height:56px;object-fit:contain;" alt="WildCard" />
              <div>
                <div style="font-weight:900;font-size:14px;color:#FDE047;">CARD COLLECTION</div>
                <div style="font-size:11px;color:#E2E8F0;">Album: <b>${ownedSet.size} / 90</b> • Tokens: <b>${state.wildCardTokens}/100</b></div>
              </div>
            </div>
            <button class="btn-primary" onclick="NextAIApp.useWildCard()">Wild (${state.wildCards})</button>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="btn-green" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;" onclick="NextAIApp.drawGachaCard(false)">
              <img data-ui-sf="icon_home_adaward" style="width:20px;height:20px;object-fit:contain;" alt="Ad" /> Free Draw
            </button>
            <button class="btn-primary" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;" onclick="NextAIApp.drawGachaCard(true)">
              <img data-ui-sf="coin" style="width:20px;height:20px;object-fit:contain;" alt="Coin" /> 400 Draw
            </button>
          </div>
        </div>
        <div class="pack-grid-2col">
    `;

    CATALOG.cardPacks.forEach(p => {
      const packCards = CATALOG.cards.filter(c => c.packId === p.packId);
      const ownedInPack = packCards.filter(c => ownedSet.has(c.cardId)).length;
      const packSfName = (p.spriteFrame && p.spriteFrame.name) || p.nameEn;
      html += `
        <div class="ui2-pack-card" onclick="NextAIApp.openPackModal(${p.packId})">
          <img data-ui-sf="${packSfName}" class="ui2-pack-cover" alt="${packName(p)}" />
          <div style="font-weight:900;font-size:13.5px;margin-top:6px;color:#1E293B;">${packName(p)}</div>
          <div style="font-size:11.5px;font-weight:900;color:#7334DF;margin-top:2px;">
            ${ownedInPack} / 9
          </div>
        </div>
      `;
    });

    html += `</div></div>`;
    vp.innerHTML = html;
  }

  function renderTasksTab(vp) {
    let html = `
      <div class="subtab-pad">
        <div style="background:#4114C5;border-radius:20px;padding:12px;margin-bottom:12px;color:#FFF;">
          <div style="font-weight:900;font-size:14px;color:#FDE047;">${t('dailyTasksHeader')} (${state.dailyTasksClaimed})</div>
          <div style="display:flex;justify-content:space-between;margin-top:10px;gap:8px;">
            <button class="btn-green" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;" onclick="NextAIApp.claimTaskBox(2, 6)">
              <img data-ui-sf="box1" style="width:42px;height:42px;object-fit:contain;" alt="Box 1" />
              <span>2 Tasks</span>
            </button>
            <button class="btn-green" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;" onclick="NextAIApp.claimTaskBox(6, 12)">
              <img data-ui-sf="box2" style="width:42px;height:42px;object-fit:contain;" alt="Box 2" />
              <span>6 Tasks</span>
            </button>
            <button class="btn-green" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;" onclick="NextAIApp.claimTaskBox(10, 21)">
              <img data-ui-sf="box4" style="width:42px;height:42px;object-fit:contain;" alt="Box 3" />
              <span>10 Tasks</span>
            </button>
          </div>
        </div>
    `;

    CATALOG.dailyTaskChains.forEach(chain => {
      const tier = state.dailyTaskTiers[chain.id] || 1;
      const target = CATALOG.getDailyTaskTarget(tier, chain.grad);
      const rewardCoins = CATALOG.getDailyTaskCoinReward(tier);
      const rawTitle = state.lang === 'vi' ? chain.titleVi : state.lang === 'cn' ? chain.titleCn : chain.titleEn;
      const title = rawTitle.replace('{0}', target);
      html += `
        <div style="background:#FFFFFF;border-radius:16px;padding:10px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;color:#1E293B;box-shadow:0 2px 6px rgba(0,0,0,0.06);">
          <div style="display:flex;align-items:center;gap:10px;">
            <img data-ui-sf="progeress_reward_box" style="width:38px;height:38px;object-fit:contain;" alt="Task" />
            <div>
              <div style="font-weight:900;font-size:13px;">${title}</div>
              <div style="font-size:11px;color:#64748B;">+${rewardCoins} Coins</div>
            </div>
          </div>
          <button class="btn-primary" onclick="NextAIApp.claimDailyTask('${chain.id}', ${rewardCoins})">+${rewardCoins}</button>
        </div>
      `;
    });

    html += `</div>`;
    vp.innerHTML = html;
  }

  function renderShopTab(vp) {
    const coinSprites = ['shop_coin_01', 'shop_coin_02', 'shop_coin_03', 'shop_coin_04', 'icon_GamePackages_01', 'icon_GamePackages_02'];
    let html = `
      <div class="subtab-pad">
        <div style="background:#4114C5;border-radius:22px;padding:14px;margin-bottom:12px;color:#FFF;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img data-ui-sf="icon_vip" style="width:68px;height:68px;object-fit:contain;" alt="VIP" />
            <div>
              <div style="color:#FDE047;font-weight:900;font-size:15px;">WEEKLY VIP PASS</div>
              <div style="font-size:11px;color:#E2E8F0;margin-top:3px;line-height:1.35;">
                • Unlock All 48 Toys & Mini-Games<br/>
                • Remove All Ads
              </div>
            </div>
          </div>
          <button class="btn-primary" style="width:100%;margin-top:10px;font-size:13px;" onclick="NextAIApp.buySku('ias.weekly_vip')">
            ${state.vipWeekly ? 'VIP ACTIVE' : 'ACTIVATE VIP • $2.99'}
          </button>
        </div>
        <div class="pack-grid-2col">
    `;

    CATALOG.iapProducts.forEach((sku, idx) => {
      if (sku.productId === 'ias.weekly_vip') return;
      const sf = sku.productId.includes('ad') ? 'ADS' : coinSprites[idx % coinSprites.length];
      html += `
        <div class="ui2-pack-card" onclick="NextAIApp.buySku('${sku.productId}')">
          <img data-ui-sf="${sf}" style="width:72px;height:72px;object-fit:contain;" alt="${sku.productId}" />
          <div style="font-weight:900;font-size:12px;margin-top:6px;text-align:center;">${sku.rewardSummary}</div>
          <button class="${sku.billingType === 'rewarded_ad' ? 'btn-green' : 'btn-primary'}" style="width:100%;margin-top:8px;">
            ${sku.priceUsd}
          </button>
        </div>
      `;
    });

    html += `</div></div>`;
    vp.innerHTML = html;
  }

  function openGameOverlay(codeOrId) {
    const g = CATALOG.findGame(codeOrId);
    if (!g) return;
    if (CATALOG.globalAudio && CATALOG.globalAudio.gameClick && Engine.playRealAudioUrl) {
      Engine.playRealAudioUrl(CATALOG.globalAudio.gameClick, 0.7);
    }
    state.lastPlayedGame = g.code;
    adjustCategoryWeights(g, 2, 1);

    const overlay = document.getElementById('gameOverlay');
    overlay.classList.add('open');

    const stage = document.getElementById('gameStage');
    Engine.mountGame(stage, g, {
      onHome() {
        closeGameOverlay();
      },
      onLevelWin() {
        state.coins += 10;
        addExp(2);
        adjustCategoryWeights(g, 1, 0);
        advanceDrawMasterTournament(true);
      },
      onMetric() {
        updateHUD();
      }
    });
  }

  function closeGameOverlay() {
    Engine.stopActiveSession();
    const overlay = document.getElementById('gameOverlay');
    if (overlay) overlay.classList.remove('open');
    renderViewport();
  }

  function unlockOrOpenGame(code) {
    const g = CATALOG.findGame(code);
    if (!g) return;
    state.unlockedGames[g.code] = true;
    schedulePersist();
    openGameOverlay(g.code);
  }

  function toggleFav(ev, code) {
    if (ev) ev.stopPropagation();
    const g = CATALOG.findGame(code);
    if (!g) return;
    const nextFav = !state.favGames[code];
    state.favGames[code] = nextFav;
    adjustCategoryWeights(g, nextFav ? 5 : -5, 0);
    Engine.playSynth(nextFav ? 660 : 320, 0.08);
    renderViewport();
  }

  function drawGachaCard(costCoins = false, count = 1) {
    if (costCoins) {
      if (state.coins < 400) {
        showToast('Need 400 Coins!');
        return;
      }
      state.coins -= 400;
    } else {
      state.videoAdCount++;
    }

    const ownedSet = new Set(state.ownedCards);
    for (let cIdx = 0; cIdx < count; cIdx++) {
      const forceNew = ownedSet.size < 3 || state.pityNew >= 6;
      const forceGold = state.pityGold >= 6;

      let pool = CATALOG.cards;
      if (forceGold) pool = pool.filter(c => c.quality === 2);
      if (forceNew) {
        const missing = pool.filter(c => !ownedSet.has(c.cardId));
        if (missing.length > 0) pool = missing;
      }

      const picked = pool[Math.floor(Math.random() * pool.length)] || CATALOG.cards[0];
      if (ownedSet.has(picked.cardId)) {
        state.pityNew++;
        const tok = picked.duplicateWildTokens;
        state.wildCardTokens += tok;
        if (state.wildCardTokens >= 100) {
          state.wildCardTokens -= 100;
          state.wildCards++;
        }
      } else {
        ownedSet.add(picked.cardId);
        state.ownedCards = Array.from(ownedSet);
        state.pityNew = 0;
        state.pityGold = picked.quality === 2 ? 0 : state.pityGold + 1;
      }
    }
    Engine.playSynth(720, 0.12, 'triangle');
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function useWildCard() {
    if (state.wildCards <= 0) return;
    const ownedSet = new Set(state.ownedCards);
    const missing = CATALOG.cards.find(c => !ownedSet.has(c.cardId));
    if (!missing) return;
    ownedSet.add(missing.cardId);
    state.ownedCards = Array.from(ownedSet);
    state.wildCards--;
    Engine.playSynth(820, 0.14, 'triangle');
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function claimDailyCheckIn() {
    const day = state.checkInDay;
    if (day === 1 || day === 5) drawGachaCard(false, day === 1 ? 2 : 4);
    else if (day === 2) state.keys += 10;
    else if (day === 3) state.coins += 300;
    else if (day === 4) state.keys += 50;
    else if (day === 6) state.coins += 600;
    else if (day === 7) { state.coins += 3000; state.keys += 200; drawGachaCard(false, 3); }
    state.checkInDay = (state.checkInDay % 7) + 1;
    Engine.playSynth(660, 0.12, 'triangle');
    updateHUD();
    renderViewport();
  }

  function watchVideoReward() {
    state.coins += 300;
    state.videoAdCount++;
    state.adChestProgress++;
    if (state.adChestProgress >= 3) {
      state.adChestProgress = 0;
      state.keys += 10;
    }
    Engine.playSynth(700, 0.12, 'triangle');
    updateHUD();
  }

  function claimDailyTask(chainId, rewardCoins) {
    state.coins += rewardCoins;
    state.dailyTasksClaimed++;
    state.dailyTaskTiers[chainId] = (state.dailyTaskTiers[chainId] || 1) + 1;
    if (Math.random() < 0.65) {
      drawGachaCard(false, 1);
    }
    addExp(3);
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function claimTaskBox(needTasks, keyReward) {
    if (state.dailyTasksClaimed < needTasks || state.claimedTaskBoxes[needTasks]) return;
    state.claimedTaskBoxes[needTasks] = true;
    state.keys += keyReward;
    Engine.playSynth(760, 0.14, 'triangle');
    updateHUD();
  }

  function claimAchievement(achCode, cardCount) {
    state.achievementTiers[achCode] = (state.achievementTiers[achCode] || 0) + 1;
    drawGachaCard(false, cardCount);
    addExp(4);
    schedulePersist();
  }

  function buySku(productId) {
    const sku = CATALOG.iapProducts.find(s => s.productId === productId);
    if (!sku) return;
    if (productId === 'coin.card') { drawGachaCard(true, 1); return; }
    if (productId === 'video.coin') { watchVideoReward(); return; }
    if (productId === 'video.card') { drawGachaCard(false, 1); return; }
    if (productId === 'ias.weekly_vip' || productId === 'ias.monthly_vip' || productId === 'iap.all_game') {
      state.vipWeekly = true;
      state.noAds = true;
      CATALOG.games.forEach(g => (state.unlockedGames[g.code] = true));
    }
    if (productId === 'iap.no_popup_ad' || productId === 'iap.res_pack') {
      state.noAds = true;
    }
    if (sku.coinAmount > 0) state.coins += sku.coinAmount;
    if (sku.keyAmount > 0) state.keys += sku.keyAmount;
    if (sku.cardAmount > 0) drawGachaCard(false, sku.cardAmount);
    Engine.playSynth(780, 0.14, 'triangle');
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function advanceDrawMasterTournament(playerWon) {
    if (playerWon && state.drawMasterRank > 1) {
      state.drawMasterRank = Math.max(1, state.drawMasterRank - 1);
      state.drawMasterScore += 85;
      if (state.drawMasterRank === 1) {
        state.coins += 200;
        state.keys += 20;
      }
    }
    updateHUD();
  }

  function openModal(html) {
    const bd = document.getElementById('modalBackdrop');
    const box = document.getElementById('modalBox');
    if (!bd || !box) return;
    box.innerHTML = html;
    bd.classList.add('open');
    if (Engine && Engine.hydrateUi2Sprites) {
      Engine.hydrateUi2Sprites(box);
    }
  }

  function closeModal() {
    const bd = document.getElementById('modalBackdrop');
    if (bd) bd.classList.remove('open');
  }

  function openPackModal(packId) {
    const pack = CATALOG.cardPacks.find(p => p.packId === packId);
    if (!pack) return;
    const cards = CATALOG.cards.filter(c => c.packId === packId);
    const ownedSet = new Set(state.ownedCards);
    if (CATALOG.ui2Audio && CATALOG.ui2Audio.Achi_crad_open_04 && Engine.playRealAudioUrl) {
      Engine.playRealAudioUrl(CATALOG.ui2Audio.Achi_crad_open_04, 0.7);
    }
    const packSfName = (pack.spriteFrame && pack.spriteFrame.name) || pack.nameEn;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <img data-ui-sf="${packSfName}" style="width:42px;height:42px;object-fit:contain;" alt="${packName(pack)}" />
          <div style="font-weight:900;font-size:16px;color:#FDE047;">${packName(pack)}</div>
        </div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">Close</button>
      </div>
      <div class="ui2-card-grid-3col">
        ${cards.map(c => {
          const owned = ownedSet.has(c.cardId);
          const cardSfName = (c.spriteFrame && c.spriteFrame.name) || c.nameEn;
          return `
            <div class="ui2-collect-card ${owned ? 'owned' : ''}" style="opacity:${owned ? 1 : 0.65};">
              <img data-ui-sf="${cardSfName}" class="ui2-collect-img" alt="${cardName(c)}" />
              <div style="font-size:11px;font-weight:900;margin-top:4px;color:#FFF;">${cardName(c)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `);
  }

  function openDrawMasterModal() {
    const list = [
      ...CATALOG.drawMasterOpponents,
      { id: 'player', name: 'YOU', rank: state.drawMasterRank, score: state.drawMasterScore, isPlayer: true }
    ].sort((a, b) => a.rank - b.rank);

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-weight:900;font-size:15px;color:#FDE047;">RANKING</div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">Close</button>
      </div>
      ${list.map(row => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin-bottom:6px;border-radius:12px;background:${row.isPlayer ? 'rgba(250,204,21,0.25)' : 'rgba(15,23,42,0.65)'};">
          <span style="font-weight:900;font-size:13px;color:#FFF;">#${row.rank} ${row.name}</span>
          <span style="font-weight:900;font-size:12px;color:#38BDF8;">${row.score}</span>
        </div>
      `).join('')}
    `);
  }

  function openSettingsModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <img data-ui-sf="icon_profile" style="width:34px;height:34px;object-fit:contain;" alt="Profile" />
          <div style="font-weight:900;font-size:16px;color:#FDE047;">SETTINGS</div>
        </div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">Close</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn-blue" onclick="NextAIApp.cycleLanguage();NextAIApp.closeModal();">Language (${state.lang.toUpperCase()})</button>
        <button class="btn-green" onclick="NextAIApp.unlockAllDebug()">+5000 Coins</button>
        <button class="btn-primary" onclick="NextAIApp.resetProfile()">Reset</button>
      </div>
    `);
  }

  function unlockAllDebug() {
    CATALOG.games.forEach(g => (state.unlockedGames[g.code] = true));
    state.keys += 200;
    state.coins += 5000;
    schedulePersist();
    closeModal();
    updateHUD();
    renderViewport();
  }

  async function syncBackendNow() {
    try {
      await fetch(`${state.backendUrl}/api/v1/health`, { method: 'GET' });
    } catch (e) {}
  }

  function resetProfile() {
    localStorage.removeItem(STATE_KEY);
    location.reload();
  }

  function launchRandomGame() {
    const unlocked = CATALOG.games.filter(g => state.unlockedGames[g.code] || state.vipWeekly);
    const pick = unlocked[Math.floor(Math.random() * unlocked.length)] || CATALOG.games[0];
    openGameOverlay(pick.code);
  }

  function onCenterPlayClick() {
    if (state.tab === 'home') {
      launchRandomGame();
    } else {
      state.tab = 'home';
      Engine.playSynth(400, 0.05);
      updateHUD();
      renderViewport();
    }
  }

  function triggerCrossPromo() {}

  function init() {
    updateHUD();
    renderViewport();

    clearInterval(bannerTimer);
    bannerTimer = setInterval(() => {
      if (state.tab === 'home') {
        setBannerSlide(currentBannerSlide + 1);
      }
    }, 4200);

    if (location.hash && location.hash.startsWith('#game=')) {
      const code = location.hash.replace('#game=', '').trim();
      if (code) openGameOverlay(code);
    }
  }

  root.NextAIApp = {
    init,
    switchTab(tab) { state.tab = tab; Engine.playSynth(400, 0.05); updateHUD(); renderViewport(); },
    onCenterPlayClick,
    filterCategory(cat) { state.category = cat; Engine.playSynth(440, 0.05); updateHUD(); renderViewport(); },
    cycleLanguage,
    setBannerSlide,
    launchGame: openGameOverlay,
    unlockOrOpenGame,
    openGameOverlay,
    closeGameOverlay,
    toggleFav,
    drawGachaCard,
    useWildCard,
    claimDailyCheckIn,
    watchVideoReward,
    claimDailyTask,
    claimTaskBox,
    claimAchievement,
    buySku,
    openPackModal,
    openDrawMasterModal,
    openSettingsModal,
    closeModal,
    unlockAllDebug,
    syncBackendNow,
    resetProfile,
    launchRandomGame,
    triggerCrossPromo,
    addExp
  };

  window.addEventListener('DOMContentLoaded', init);
})(typeof window !== 'undefined' ? window : globalThis);
