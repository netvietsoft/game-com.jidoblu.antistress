/**
 * NextAI Antistress 48 Toys & Mini-Games Hub — Reactive MVVM Lobby Controller
 * Package: com.nextai.technology.antistress
 * Implements VueObserver/modelUnit Proxy persistence ('nextai_ee/*'),
 * PlayListViewModel recommendation weight math, CardModel_UI2 [6,6,4] pity gacha,
 * TaskModel_UI2 progression formulas, DrawMaster 10-Player AI Tournament,
 * and full 48-Game embedded + standalone directory launching.
 */
(function (root) {
  'use strict';

  const CATALOG = root.NEXTAI_CATALOG;
  const Engine = root.NextAIEngine48;
  const STATE_KEY = 'nextai_ee/user_model_v1';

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
        // Ensure all 48 games are unlocked so every game is immediately playable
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
        localStorage.setItem(STATE_KEY, JSON.stringify( rawModel ));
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

  function gameDesc(g) {
    if (state.lang === 'vi') return g.descriptionVi || g.descriptionEn;
    if (state.lang === 'cn') return g.descriptionCn || g.descriptionEn;
    return g.descriptionEn;
  }

  function cardName(c) {
    if (state.lang === 'vi') return c.nameVi || c.nameEn;
    if (state.lang === 'cn') return c.nameCn || c.nameEn;
    return c.nameEn;
  }

  function packName(p) {
    if (state.lang === 'vi') return `${p.nameVi} (${p.nameEn})`;
    if (state.lang === 'cn') return `${p.nameCn} (${p.nameEn})`;
    return `${p.nameEn} (${p.nameCn})`;
  }

  function showToast(msg) {
    const node = document.getElementById('toast');
    if (!node) return;
    node.textContent = msg;
    node.classList.add('show');
    clearTimeout(root._toastTimer);
    root._toastTimer = setTimeout(() => node.classList.remove('show'), 2300);
  }

  function getLevelConfig(lv) {
    const idx = Math.min(CATALOG.levelCurve.length - 1, Math.max(0, lv - 1));
    return CATALOG.levelCurve[idx];
  }

  // PlayListViewModel.ts Dynamic Recommendation Weight Formula:
  // delta_W = round_0.1(W_action / k) across all games sharing those categories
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
      showToast(`🎉 EXP Level Up -> Lv.${state.lv}! +${cfg.coinReward}🪙 +${cfg.keyReward}🔑`);
    }
    updateHUD();
  }

  function updateHUD() {
    const cfg = getLevelConfig(state.lv);
    const pct = Math.min(100, Math.round((state.curExp / cfg.expNeeded) * 100));
    const elLv = document.getElementById('lvBadge');
    const elBar = document.getElementById('expBarFill');
    const elExp = document.getElementById('expText');
    if (elLv) elLv.textContent = `Lv.${state.lv}`;
    if (elBar) elBar.style.width = `${pct}%`;
    if (elExp) elExp.textContent = `${state.curExp}/${cfg.expNeeded}`;

    const elCoin = document.getElementById('coinVal');
    const elKey = document.getElementById('keyVal');
    if (elCoin) elCoin.textContent = state.coins;
    if (elKey) elKey.textContent = state.keys;

    const elCheck = document.getElementById('checkInLabel');
    if (elCheck) elCheck.textContent = `📅 ${t('checkInBtn')} (D${state.checkInDay})`;

    const elDm = document.getElementById('drawMasterLabel');
    if (elDm) elDm.textContent = `🏆 ${t('drawMasterBtn')}${state.drawMasterRank}`;

    const elVid = document.getElementById('vidChestLabel');
    if (elVid) elVid.textContent = `🎬 +300🪙 (${state.adChestProgress}/3)`;

    const searchInput = document.getElementById('gameSearchInput');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');

    // Category tabs localized labels
    const catMap = { ALL: t('catAll'), Lv: t('catLevel'), Antistress: t('catRelax'), Challenge: t('catChallenge') };
    document.querySelectorAll('.cat-tab').forEach(tab => {
      const cat = tab.getAttribute('data-cat');
      if (cat && catMap[cat]) tab.textContent = catMap[cat];
      tab.classList.toggle('active', cat === state.category);
    });

    // Bottom nav localized labels
    const navLabels = { shop: t('tabShop'), home: t('tabHome'), collection: t('tabCards'), tasks: t('tabTasks') };
    ['shop', 'home', 'collection', 'tasks'].forEach(id => {
      const node = document.getElementById(`nav-${id}`);
      if (node) {
        node.classList.toggle('active', state.tab === id);
        const span = node.querySelector('.nav-text');
        if (span) span.textContent = navLabels[id];
      }
    });

    const fab = document.getElementById('fabRandom');
    if (fab) {
      fab.textContent = t('randomGameBtn');
      fab.style.display = state.tab === 'home' ? 'flex' : 'none';
    }

    const cardDot = document.getElementById('cardDot');
    if (cardDot) {
      cardDot.textContent = state.wildCards;
      cardDot.style.display = state.wildCards > 0 ? 'flex' : 'none';
    }
  }

  function formatRecordText(g) {
    const rec = Engine.loadSavedRecord(g.code, 1);
    if (g.maxLevels > 1) return `Lv.${rec.level || 1}/${g.maxLevels}`;
    if (g.recordType === 'high_score') return `Best: ${rec.highScore || 0}`;
    return `Count: ${rec.count || 0}`;
  }

  function renderViewport() {
    const vp = document.getElementById('mainViewport');
    if (!vp) return;

    const searchRow = document.getElementById('searchRowBar');
    const catTabs = document.getElementById('catTabsBar');
    if (searchRow) searchRow.style.display = state.tab === 'home' ? 'flex' : 'none';
    if (catTabs) catTabs.style.display = state.tab === 'home' ? 'flex' : 'none';

    if (state.tab === 'home') {
      renderHomeShelf(vp);
    } else if (state.tab === 'collection') {
      renderCollectionTab(vp);
    } else if (state.tab === 'tasks') {
      renderTasksTab(vp);
    } else if (state.tab === 'shop') {
      renderShopTab(vp);
    }
    renderCompanionDirectory();
  }

  function renderHomeShelf(vp) {
    const q = (state.searchQuery || '').trim().toLowerCase();
    let list = CATALOG.games.filter(g => {
      if (state.category !== 'ALL' && !g.categories.includes(state.category)) return false;
      if (q) {
        const hay = `${g.code} ${g.titleEn} ${g.titleVi} ${g.titleCn} ${g.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort by Favorite (+1000), Unlocked (+100), Recommendation Weight, then defaultSort
    list = [...list].sort((a, b) => {
      const favA = state.favGames[a.code] ? 1000 : 0;
      const favB = state.favGames[b.code] ? 1000 : 0;
      const unlA = (state.unlockedGames[a.code] || state.vipWeekly) ? 100 : 0;
      const unlB = (state.unlockedGames[b.code] || state.vipWeekly) ? 100 : 0;
      const wA = state.gameWeights[a.code] || 1.0;
      const wB = state.gameWeights[b.code] || 1.0;
      const scoreA = favA + unlA + wA - a.defaultSort * 0.01;
      const scoreB = favB + unlB + wB - b.defaultSort * 0.01;
      return scoreB - scoreA;
    });

    let html = `<div class="game-grid">`;
    list.forEach((g, idx) => {
      const isFav = !!state.favGames[g.code];
      const weight = (state.gameWeights[g.code] || 1.0).toFixed(1);
      const delay = Math.min(idx * 0.03, 0.45).toFixed(2);
      const sfCount = (g.spriteFrames || []).length;
      const audCount = (g.audioAssets || []).length;
      html += `
        <div class="game-card palette-${g.paletteIndex}" style="animation-delay:${delay}s" onclick="NextAIApp.unlockOrOpenGame('${g.code}')">
          <div class="card-top">
            ${g.iconUrl
              ? `<img src="${g.iconUrl}" alt="${gameTitle(g)}" style="width:52px;height:52px;border-radius:12px;object-fit:cover;box-shadow:0 4px 10px rgba(0,0,0,0.28);border:2px solid rgba(255,255,255,0.75);" />`
              : `<span class="game-emoji">${g.emoji}</span>`
            }
            <div class="card-actions">
              <a class="standalone-mini-btn" href="${g.standaloneUrl}" onclick="event.stopPropagation()" title="Open Standalone Game Folder">↗</a>
              <button class="fav-btn" onclick="NextAIApp.toggleFav(event, '${g.code}')" title="Favorite">${isFav ? '❤️' : '🤍'}</button>
            </div>
          </div>
          <div>
            <div class="game-title">${gameTitle(g)}</div>
            <div class="game-sub-code">#${g.playId} • ${g.code} • 🧩${sfCount} 🔊${audCount}</div>
            <div class="game-meta">
              <span>${formatRecordText(g)}</span>
              <span>W:${weight}</span>
            </div>
          </div>
        </div>
      `;

      // Native Test Ad Card after 4th item if No-Ads / VIP not active
      if (idx === 3 && !state.noAds && !state.vipWeekly) {
        const promo = CATALOG.crossPromoApps[0];
        html += `
          <div class="native-ad-card">
            <div class="ad-row">
              <div class="ad-icon">${promo.emoji}</div>
              <div class="ad-info">
                <div class="ad-headline">${gameTitle(promo)}</div>
                <div class="ad-sub">
                  <span class="ad-badge">Test Ad</span>
                  <span>⭐⭐⭐⭐⭐</span>
                  <span>AdMob Test ID: ${CATALOG.meta.adConfig.nativeAdvancedUnitId.slice(-10)}</span>
                </div>
              </div>
            </div>
            <button class="ad-cta" onclick="NextAIApp.triggerCrossPromo('${promo.code}')">
              Install • ${promo.packageName}
            </button>
          </div>
        `;
      }
    });
    html += `</div>`;
    vp.innerHTML = html;
  }

  function renderCollectionTab(vp) {
    const unlockedCount = CATALOG.games.length;
    const ownedSet = new Set(state.ownedCards);
    let html = `
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:13.5px;">🃏 Wild Card Token Bar (Pity [6, 6, 4])</div>
            <div style="font-size:11px;color:var(--text-secondary);">Duplicates -> +10 (Normal) / +25 (Gold ⭐) Tokens</div>
          </div>
          <button class="btn-primary" onclick="NextAIApp.useWildCard()">✨ MCard: ${state.wildCards}</button>
        </div>
        <div class="exp-bar-wrap" style="margin-top:8px;height:13px;">
          <div class="exp-bar-fill" style="width:${Math.min(100, state.wildCardTokens)}%;background:linear-gradient(90deg,#FF6B4A,#FFB800);"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:5px;">
          <span>Wild Tokens: ${state.wildCardTokens} / 100</span>
          <span>Pity [New:${state.pityNew}/6 | Gold:${state.pityGold}/6]</span>
          <span>Album: ${ownedSet.size} / 90</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button class="btn-green" style="flex:1;" onclick="NextAIApp.drawGachaCard(false)">🎬 Test Ad Draw (+1 🃏)</button>
          <button class="btn-primary" style="flex:1;" onclick="NextAIApp.drawGachaCard(true)">🪙 400 Coins Draw (+1 🃏)</button>
        </div>
      </div>
      <div class="section-title">
        <span>10 Collectible Card Packs (90 Cards • UI2_collection)</span>
        <span>Unlocked Games: ${unlockedCount}/48</span>
      </div>
      <div class="pack-grid">
    `;

    CATALOG.cardPacks.forEach(p => {
      const packOpen = unlockedCount >= p.unlockGamesNeeded;
      const packCards = CATALOG.cards.filter(c => c.packId === p.packId);
      const ownedInPack = packCards.filter(c => ownedSet.has(c.cardId)).length;
      html += `
        <div class="pack-card" style="border-left-color:${p.shadowColor};opacity:${packOpen ? 1 : 0.68};" onclick="NextAIApp.openPackModal(${p.packId})">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="font-weight:800;font-size:12.5px;">${packName(p)}</span>
            ${p.textureUrl
              ? `<img src="${p.textureUrl}" style="width:34px;height:34px;border-radius:6px;object-fit:cover;border:1px solid ${p.shadowColor};" />`
              : `<span style="font-size:14px;">${packCards[0] ? packCards[0].emoji : '🃏'}</span>`
            }
          </div>
          <div style="font-size:10.5px;color:var(--text-secondary);margin:4px 0;">
            🔓 Pack Active (Tap to inspect 9 real UI2_collection cards)
          </div>
          <div style="font-size:11.5px;font-weight:800;color:${p.shadowColor};">
            Collected: ${ownedInPack} / 9 Cards
          </div>
        </div>
      `;
    });

    html += `</div>`;
    vp.innerHTML = html;
  }

  function renderTasksTab(vp) {
    let html = `
      <div class="panel-card">
        <div style="font-weight:800;font-size:13.5px;">🎁 ${t('dailyTasksHeader')}</div>
        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">
          Completed Today: <b>${state.dailyTasksClaimed}</b> • Claim milestone key chests:
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:8px;gap:6px;">
          <button class="btn-green" style="flex:1;" onclick="NextAIApp.claimTaskBox(2, 6)">2 Tasks: +6 🔑</button>
          <button class="btn-green" style="flex:1;" onclick="NextAIApp.claimTaskBox(6, 12)">6 Tasks: +12 🔑</button>
          <button class="btn-green" style="flex:1;" onclick="NextAIApp.claimTaskBox(10, 21)">10 Tasks: +21 🔑</button>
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
        <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:13px;">${title} <span style="color:#8338EC;">(Tier ${tier})</span></div>
            <div style="font-size:11px;color:var(--text-secondary);">Reward: +${rewardCoins} 🪙 + 65% Card Draw</div>
          </div>
          <button class="btn-primary" onclick="NextAIApp.claimDailyTask('${chain.id}', ${rewardCoins})">Claim +${rewardCoins}🪙</button>
        </div>
      `;
    });

    html += `<div class="section-title"><span>🏆 ${t('achievementsHeader')}</span><span>Total: 29</span></div>`;
    CATALOG.achievements.forEach(ach => {
      const curTierIdx = state.achievementTiers[ach.code] || 0;
      const finished = curTierIdx >= ach.tiers.length;
      const targetVal = ach.tiers[Math.min(curTierIdx, ach.tiers.length - 1)];
      const cardReward = ach.cardsReward[Math.min(curTierIdx, ach.cardsReward.length - 1)];
      const rawTitle = state.lang === 'vi' ? ach.titleVi : state.lang === 'cn' ? ach.titleCn : ach.titleEn;
      const title = rawTitle.replace('{0}', targetVal);
      html += `
        <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:12.5px;">#${ach.id} ${title}</div>
            <div style="font-size:10.5px;color:var(--text-secondary);">
              Tier ${Math.min(5, curTierIdx + 1)}/5 • Tiers: [${ach.tiers.join(', ')}]
            </div>
          </div>
          <button class="btn-green" ${finished ? 'disabled style="opacity:0.5"' : ''} onclick="NextAIApp.claimAchievement('${ach.code}', ${cardReward})">
            ${finished ? 'MAXED ✅' : `Claim +${cardReward} 🃏`}
          </button>
        </div>
      `;
    });

    vp.innerHTML = html;
  }

  function renderShopTab(vp) {
    let html = `
      <div class="panel-card" style="background:linear-gradient(135deg,#2B2D42,#141726);color:#fff;">
        <div style="color:#FFB800;font-weight:900;font-size:14.5px;">👑 WEEKLY PREMIUM VIP (ias.weekly_vip)</div>
        <div style="font-size:11px;color:#CBD5E1;margin-top:4px;line-height:1.4;">
          • Unlock All 48 Toys & Mini-Games Immediately<br/>
          • Remove All Interstitial, Banner & Native Ads<br/>
          • 3-Day Free Trial (NextAI Sandbox Billing)
        </div>
        <button class="btn-primary" style="width:100%;margin-top:10px;background:linear-gradient(135deg,#FFB800,#FF6B4A);color:#141726;font-size:12.5px;" onclick="NextAIApp.buySku('ias.weekly_vip')">
          ${state.vipWeekly ? '✅ WEEKLY VIP ACTIVE (All 48 Unlocked)' : 'TRY 3 DAYS FREE • $2.99/wk'}
        </button>
      </div>
      <div class="section-title"><span>All 20 NextAI Sandbox IAP & Ad SKUs</span><span>Test Mode</span></div>
      <div class="pack-grid">
    `;

    CATALOG.iapProducts.forEach(sku => {
      if (sku.productId === 'ias.weekly_vip') return;
      html += `
        <div class="panel-card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
          <div>
            <div style="font-weight:800;font-size:12px;">${sku.productId}</div>
            <div style="font-size:10.5px;color:var(--text-secondary);margin-top:2px;">${sku.rewardSummary}</div>
          </div>
          <button class="${sku.billingType === 'rewarded_ad' ? 'btn-green' : 'btn-primary'}" style="width:100%;" onclick="NextAIApp.buySku('${sku.productId}')">
            ${sku.priceUsd}
          </button>
        </div>
      `;
    });

    html += `</div>`;
    vp.innerHTML = html;
  }

  function renderCompanionDirectory() {
    const grid = document.getElementById('companionGameGrid');
    if (!grid) return;
    grid.innerHTML = CATALOG.games.map(g => {
      const sfCount = (g.spriteFrames || []).length;
      const audCount = (g.audioAssets || []).length;
      return `
        <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:7px 9px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <div style="display:flex;align-items:center;gap:8px;cursor:pointer;overflow:hidden;" onclick="NextAIApp.openGameOverlay('${g.code}')">
            ${g.iconUrl
              ? `<img src="${g.iconUrl}" style="width:32px;height:32px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.4);" />`
              : `<span style="font-size:18px;">${g.emoji}</span>`
            }
            <div style="overflow:hidden;">
              <div style="font-size:11.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                #${g.playId} ${gameTitle(g)}
              </div>
              <div style="font-size:9.5px;color:#94a3b8;">${g.code} • 🧩${sfCount} • 🔊${audCount}</div>
            </div>
          </div>
          <a href="${g.standaloneUrl}" style="background:#3A86FF;color:#fff;text-decoration:none;font-size:10px;font-weight:800;padding:4px 7px;border-radius:6px;white-space:nowrap;">Folder ↗</a>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // INTERACTIVE ACTIONS & MODALS
  // =========================================================================
  function openGameOverlay(codeOrId) {
    const g = CATALOG.findGame(codeOrId);
    if (!g) return;
    if (CATALOG.globalAudio && CATALOG.globalAudio.gameClick && Engine.playRealAudioUrl) {
      Engine.playRealAudioUrl(CATALOG.globalAudio.gameClick, 0.7);
    }
    // PlayListViewModel.setGameRecommendWeight(CLICK_GAME = +2, clickSelf = +1)
    adjustCategoryWeights(g, 2, 1);

    const overlay = document.getElementById('gameOverlay');
    document.getElementById('activeGameTitle').innerHTML = `${g.iconUrl ? `<img src="${g.iconUrl}" style="width:20px;height:20px;border-radius:5px;vertical-align:middle;margin-right:4px;" />` : g.emoji} #${g.playId} ${gameTitle(g)}`;
    document.getElementById('activeGameSub').textContent = `${g.namespace} • Bundle: ${g.bundle} (${(g.textureAssets||[]).length} Tex, ${(g.spriteFrames||[]).length} Sprites, ${(g.audioAssets||[]).length} SFX)`;
    const folderLink = document.getElementById('activeGameStandaloneLink');
    if (folderLink) folderLink.href = g.standaloneUrl;

    overlay.classList.add('open');
    const stage = document.getElementById('gameStage');
    Engine.mountGame(stage, g, {
      onLevelWin() {
        state.coins += 10; // LEVEL_WIN_POW = 0.1 * 100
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
    document.getElementById('gameOverlay').classList.remove('open');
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
    // PlayListViewModel: COLLECT = +5, UNCOLLECT = -5
    adjustCategoryWeights(g, nextFav ? 5 : -5, 0);
    Engine.playSynth(nextFav ? 660 : 320, 0.08);
    showToast(`${gameTitle(g)}: ${nextFav ? '❤️ Added to Favorites' : 'Removed'} (W: ${state.gameWeights[code]})`);
    renderViewport();
  }

  // CardModel_UI2 Multi-Layer Pity [6, 6, 4] Gacha System
  function drawGachaCard(costCoins = false, count = 1) {
    if (costCoins) {
      if (state.coins < 400) {
        showToast('⚠️ Need 400 Coins to draw a card!');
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
          showToast(`🃏 Duplicate ${cardName(picked)} -> +${tok} Tokens -> Minted 1 ✨ Wild Card!`);
        } else {
          showToast(`🃏 Duplicate ${cardName(picked)} -> +${tok} Wild Card Tokens (${state.wildCardTokens}/100)`);
        }
      } else {
        ownedSet.add(picked.cardId);
        state.ownedCards = Array.from(ownedSet);
        state.pityNew = 0;
        state.pityGold = picked.quality === 2 ? 0 : state.pityGold + 1;
        showToast(`🎉 NEW ${picked.quality === 2 ? '⭐ GOLD' : 'Normal'} Card: ${picked.emoji} ${cardName(picked)}!`);
      }
    }
    Engine.playSynth(720, 0.12, 'triangle');
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function useWildCard() {
    if (state.wildCards <= 0) {
      showToast('Collect 100 Duplicate Tokens to mint a Wild Card (MCard)!');
      return;
    }
    const ownedSet = new Set(state.ownedCards);
    const missing = CATALOG.cards.find(c => !ownedSet.has(c.cardId));
    if (!missing) {
      showToast('🏆 You already own all 90 Collectible Cards!');
      return;
    }
    ownedSet.add(missing.cardId);
    state.ownedCards = Array.from(ownedSet);
    state.wildCards--;
    Engine.playSynth(820, 0.14, 'triangle');
    showToast(`✨ Used Wild Card -> Unlocked ${missing.emoji} ${cardName(missing)} (#${missing.cardId})!`);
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
    showToast(`📅 Day ${day} Check-In Reward Claimed!`);
    updateHUD();
    renderViewport();
  }

  function watchVideoReward() {
    state.coins += 300;
    state.videoAdCount++;
    state.adChestProgress++;
    let msg = `🎬 Test Ad (${CATALOG.meta.adConfig.rewardedUnitId.slice(-10)}): +300 Coins!`;
    if (state.adChestProgress >= 3) {
      state.adChestProgress = 0;
      state.keys += 10;
      msg = '🎁 3/3 Video Milestone Chest Opened: +300 Coins & +10 Keys 🔑!';
    }
    Engine.playSynth(700, 0.12, 'triangle');
    showToast(msg);
    updateHUD();
  }

  function claimDailyTask(chainId, rewardCoins) {
    state.coins += rewardCoins;
    state.dailyTasksClaimed++;
    state.dailyTaskTiers[chainId] = (state.dailyTaskTiers[chainId] || 1) + 1;
    // 65% TASK_CARD_RATE bonus card draw
    if (Math.random() < 0.65) {
      drawGachaCard(false, 1);
    } else {
      showToast(`✅ Task Tier Claimed: +${rewardCoins} Coins!`);
    }
    addExp(3);
    schedulePersist();
    updateHUD();
    renderViewport();
  }

  function claimTaskBox(needTasks, keyReward) {
    if (state.dailyTasksClaimed < needTasks) {
      showToast(`Complete ${needTasks} Daily Tasks first (Current: ${state.dailyTasksClaimed})!`);
      return;
    }
    if (state.claimedTaskBoxes[needTasks]) {
      showToast(`Milestone Box (${needTasks} Tasks) already claimed today!`);
      return;
    }
    state.claimedTaskBoxes[needTasks] = true;
    state.keys += keyReward;
    Engine.playSynth(760, 0.14, 'triangle');
    showToast(`🎁 Milestone Box Claimed: +${keyReward} Keys 🔑!`);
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
    if (productId === 'coin.card') {
      drawGachaCard(true, 1);
      return;
    }
    if (productId === 'video.coin') {
      watchVideoReward();
      return;
    }
    if (productId === 'video.card') {
      drawGachaCard(false, 1);
      return;
    }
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
    if (sku.gameUnlockAmount > 0 && sku.gameUnlockAmount < 48) {
      let left = sku.gameUnlockAmount;
      for (const g of CATALOG.games) {
        if (!state.unlockedGames[g.code] && left > 0) {
          state.unlockedGames[g.code] = true;
          left--;
        }
      }
    }
    Engine.playSynth(780, 0.14, 'triangle');
    showToast(`✅ NextAI Sandbox Purchase: ${sku.productId} Activated!`);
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
        showToast('🏆 DrawMaster Rank #1 Champion! +200🪙 +20🔑 Chest!');
      }
    }
    updateHUD();
  }

  // Modals: Pack Inspector, DrawMaster Tournament, Settings & API Sync
  function openModal(html) {
    const bd = document.getElementById('modalBackdrop');
    const box = document.getElementById('modalBox');
    if (!bd || !box) return;
    box.innerHTML = html;
    bd.classList.add('open');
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
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-weight:900;font-size:16px;color:${pack.shadowColor};">🃏 ${packName(pack)}</div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">✖ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
        ${cards.map(c => {
          const owned = ownedSet.has(c.cardId);
          return `
            <div style="background:${owned ? '#FFF8EB' : '#F1F5F9'};border:2px solid ${owned ? (c.quality === 2 ? '#FFB800' : pack.shadowColor) : '#CBD5E1'};border-radius:12px;padding:8px;text-align:center;opacity:${owned ? 1 : 0.72};">
              <canvas id="card-canvas-${c.cardId}" width="72" height="96" style="width:60px;height:80px;border-radius:8px;background:#1e293b;margin:0 auto;display:block;"></canvas>
              <div style="font-size:11px;font-weight:800;margin-top:4px;">${cardName(c)}</div>
              <div style="font-size:9.5px;color:#64748B;">#${c.cardId} • ${c.quality === 2 ? '⭐ GOLD' : 'Normal'}</div>
              <div style="font-size:10px;font-weight:800;margin-top:3px;color:${owned ? '#09C64C' : '#EF4444'};">
                ${owned ? '✔ Owned' : 'Missing'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `);

    // Draw real UI2_collection SpriteFrames onto each card canvas
    cards.forEach(c => {
      if (!c.spriteFrame || !c.spriteFrame.textureUrl) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const cvs = document.getElementById(`card-canvas-${c.cardId}`);
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        const sf = c.spriteFrame;
        const rx = sf.rect.x || 0, ry = sf.rect.y || 0, rw = sf.rect.width || 64, rh = sf.rect.height || 64;
        if (sf.rotated) {
          ctx.save();
          ctx.translate(cvs.width / 2, cvs.height / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.drawImage(img, rx, ry, rh, rw, -cvs.height / 2, -cvs.width / 2, cvs.height, cvs.width);
          ctx.restore();
        } else {
          ctx.drawImage(img, rx, ry, rw, rh, 0, 0, cvs.width, cvs.height);
        }
      };
      img.src = c.spriteFrame.textureUrl;
    });
  }

  function openDrawMasterModal() {
    const list = [
      ...CATALOG.drawMasterOpponents,
      { id: 'player', name: 'YOU (NextAI Player)', emoji: '👑', rank: state.drawMasterRank, score: state.drawMasterScore, isPlayer: true }
    ].sort((a, b) => a.rank - b.rank);

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <div style="font-weight:900;font-size:16px;">🏆 DrawMaster 10-Player AI Tournament</div>
          <div style="font-size:11px;color:var(--text-secondary);">Win any game level to climb ranks & claim the #1 Champion Chest!</div>
        </div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">✖</button>
      </div>
      ${list.map(row => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin-bottom:6px;border-radius:10px;background:${row.isPlayer ? '#FFF0EC' : '#F8FAFC'};border:1px solid ${row.isPlayer ? '#FF6B4A' : '#E2E8F0'};">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-weight:900;font-size:13px;width:28px;">#${row.rank}</span>
            <span style="font-size:20px;">${row.emoji}</span>
            <span style="font-weight:800;font-size:12.5px;">${row.name}</span>
          </div>
          <span style="font-weight:800;font-size:12px;color:#8338EC;">${row.score} pts</span>
        </div>
      `).join('')}
    `);
  }

  function openSettingsModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-weight:900;font-size:16px;">⚙️ NextAI System & Backend Sync</div>
        <button class="btn-primary" onclick="NextAIApp.closeModal()">✖</button>
      </div>
      <div style="font-size:12px;line-height:1.6;margin-bottom:12px;">
        <div><b>Brand Package:</b> <code>${CATALOG.meta.packageName}</code></div>
        <div><b>Version:</b> <code>${CATALOG.meta.versionName} (${CATALOG.meta.versionCode})</code></div>
        <div><b>AdMob Test App ID:</b> <code>${CATALOG.meta.adConfig.appId}</code></div>
        <div><b>Rewarded Test Unit:</b> <code>${CATALOG.meta.adConfig.rewardedUnitId}</code></div>
        <div><b>Modular Games Folder:</b> <a href="../../games/catalog.json" target="_blank"><code>CONVERT/games/catalog.json</code></a></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn-green" onclick="NextAIApp.unlockAllDebug()">🔓 Unlock All 48 Games</button>
        <button class="btn-blue" onclick="NextAIApp.syncBackendNow()">☁️ Sync NextAI Backend API</button>
        <button class="btn-primary" onclick="NextAIApp.resetProfile()">🗑️ Reset Local Save</button>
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
    showToast('🔓 All 48 Playable Toys & Mini-Games Unlocked!');
  }

  async function syncBackendNow() {
    try {
      const res = await fetch(`${state.backendUrl}/api/v1/health`, { method: 'GET' });
      if (res.ok) {
        showToast('☁️ Synced with NextAI Local Backend Server!');
      } else {
        showToast('ℹ️ Local Offline Persistence Active (nextai_ee/*)');
      }
    } catch (e) {
      showToast('ℹ️ Local Offline Persistence Active (nextai_ee/*)');
    }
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

  function triggerCrossPromo(code) {
    const app = CATALOG.crossPromoApps.find(a => a.code === code) || CATALOG.crossPromoApps[0];
    showToast(`🚀 NextAI Cross-Promo: ${app.packageName}`);
  }

  function init() {
    const langSel = document.getElementById('langSelect');
    if (langSel) {
      langSel.value = state.lang;
      langSel.onchange = (e) => {
        state.lang = e.target.value;
        updateHUD();
        renderViewport();
      };
    }
    const searchInput = document.getElementById('gameSearchInput');
    if (searchInput) {
      searchInput.oninput = (e) => {
        state.searchQuery = e.target.value;
        renderViewport();
      };
    }

    updateHUD();
    renderViewport();

    // Check URL hash `#game=<code >` for direct deep-link launch
    if (location.hash && location.hash.startsWith('#game=')) {
      const code = location.hash.replace('#game=', '').trim();
      if (code) openGameOverlay(code);
    }
  }

  root.NextAIApp = {
    init,
    switchTab(tab) { state.tab = tab; Engine.playSynth(400, 0.05); updateHUD(); renderViewport(); },
    filterCategory(cat) { state.category = cat; Engine.playSynth(440, 0.05); updateHUD(); renderViewport(); },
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
