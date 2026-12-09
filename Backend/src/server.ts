import express, { Request, Response } from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import { ADMOB_TEST_IDS, NEXTAI_BRAND, PATHS, discoverAvailablePort } from './config';
import { initDatabase, queryAll, queryOne, executeSql } from './db';
import { generateAllBundleDescriptors } from './bundles';
import { renderCmsDashboardHtml } from './cms';

// Exact UI2_RECOMMEND_WEIGHT action weights from decompiled Main logic
const RECOMMEND_ACTION_WEIGHTS: Record<string, number> = {
  classify: 4,
  game: 30,
  topSort5: 1,
  colloct: 5,
  unlock: 2,
  click: 2,
  clickSelf: 1,
};

// Exact LIST_UNLOCK_RES lookup table
const LIST_UNLOCK_RES = [
  0, 3, 6, 12, 20, 28, 37, 46, 55, 66, 77, 88, 99, 110, 120, 130, 140, 150, 160, 170,
  180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330, 340,
  350, 360, 370, 380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480,
];

// Daily Task definitions with exact [g0, g1, step] gradients
interface DailyTaskChain {
  taskId: number;
  code: string;
  title: string;
  g0: number;
  g1: number;
  claimedStage: number;
  progress: number;
}

const dailyTasksState: DailyTaskChain[] = [
  { taskId: 1, code: 'play_any_game', title: 'Play Any Toy or Mini-game', g0: 1, g1: 0, claimedStage: 1, progress: 5 },
  { taskId: 2, code: 'win_levels', title: 'Win Challenge Levels', g0: 2, g1: 1, claimedStage: 1, progress: 10 },
  { taskId: 3, code: 'collect_cards', title: 'Draw Collectible Cards', g0: 1, g1: 1, claimedStage: 1, progress: 6 },
  { taskId: 4, code: 'earn_coins', title: 'Earn Coins in Mini-games', g0: 15, g1: 10, claimedStage: 1, progress: 120 },
  { taskId: 5, code: 'unlock_toys', title: 'Unlock New Toys with Keys', g0: 1, g1: 1, claimedStage: 1, progress: 4 },
];

// In-memory Gacha Pity & Collection state per user
interface UserGachaState {
  ownedCardIds: Set<number>;
  wildCardTokens: number;
  wildCardsCount: number;
  pityNewCounter: number;
  pityGoldCounter: number;
  totalDraws: number;
}

const gachaStateByUser: Record<string, UserGachaState> = {};

function getUserGachaState(userId: string): UserGachaState {
  if (!gachaStateByUser[userId]) {
    gachaStateByUser[userId] = {
      ownedCardIds: new Set<number>([0, 1]),
      wildCardTokens: 0,
      wildCardsCount: 0,
      pityNewCounter: 0,
      pityGoldCounter: 0,
      totalDraws: 2,
    };
  }
  return gachaStateByUser[userId];
}

// DrawMaster Tournament AI Leaderboard State
interface DrawMasterCompetitor {
  rank: number;
  userId: string;
  displayName: string;
  score: number;
  tier: string;
  isPlayer: boolean;
}

const drawMasterLeaderboard: DrawMasterCompetitor[] = [
  { rank: 1, userId: 'ai_bot_01', displayName: 'NextAI_Master_Alpha', score: 2450, tier: 'GrandMaster', isPlayer: false },
  { rank: 2, userId: 'ai_bot_02', displayName: 'SketchKing_99', score: 2180, tier: 'Master', isPlayer: false },
  { rank: 3, userId: 'ai_bot_03', displayName: 'LineWizard_X', score: 1940, tier: 'Diamond', isPlayer: false },
  { rank: 4, userId: 'usr_003_challenger', displayName: 'Challenger_Player', score: 1820, tier: 'Diamond', isPlayer: true },
  { rank: 5, userId: 'ai_bot_04', displayName: 'PuzzleFox_Pro', score: 1650, tier: 'Platinum', isPlayer: false },
  { rank: 6, userId: 'ai_bot_05', displayName: 'DogeSaver_AI', score: 1490, tier: 'Gold', isPlayer: false },
  { rank: 7, userId: 'ai_bot_06', displayName: 'NeonBrush_77', score: 1210, tier: 'Silver', isPlayer: false },
  { rank: 8, userId: 'ai_bot_07', displayName: 'CasualDrawer', score: 980, tier: 'Bronze', isPlayer: false },
];

/**
 * Exact Daily Task target formula:
 * target(e) = e * g0 + (max(0, e - 2) * (max(0, e - 2) + 1) / 2) * g1
 * Exact Coin reward formula:
 * reward(e) = 30 + 30 * (e - 1)
 */
export function computeTaskTarget(stageE: number, g0: number, g1: number): number {
  const e = Math.max(1, Math.floor(stageE));
  const m = Math.max(0, e - 2);
  return e * g0 + ((m * (m + 1)) / 2) * g1;
}

export function computeTaskRewardCoins(stageE: number): number {
  const e = Math.max(1, Math.floor(stageE));
  return 30 + 30 * (e - 1);
}

/**
 * Exact Recommendation Weight Delta formula:
 * deltaW = round_0.1(W_action / k)
 */
export function computeRecommendationDelta(action: string, categoryCountK: number): number {
  const wAction = RECOMMEND_ACTION_WEIGHTS[action] ?? 2;
  const k = Math.max(1, categoryCountK);
  return Math.round((wAction / k) * 10) / 10;
}

export async function createServerApp(): Promise<{ app: express.Express; activePort: number }> {
  await initDatabase();
  generateAllBundleDescriptors();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  let boundPort = 3188;

  // Static routes for Android Assets, Web Games Hub, and 48 Standalone Games
  if (fs.existsSync(PATHS.androidAssetsDir)) {
    app.use('/src', express.static(path.join(PATHS.androidAssetsDir, 'src')));
    app.use('/assets', express.static(path.join(PATHS.androidAssetsDir, 'assets')));
    app.use('/assets', express.static(PATHS.androidAssetsDir));
    app.use('/web-games/src', express.static(path.join(PATHS.androidAssetsDir, 'src')));
    app.use('/web-games/assets', express.static(path.join(PATHS.androidAssetsDir, 'assets')));
  }
  if (fs.existsSync(PATHS.webGamesDir)) {
    app.use('/web-games', express.static(PATHS.webGamesDir));
    app.use('/apps/web', express.static(PATHS.webGamesDir));
  }
  if (fs.existsSync(PATHS.androidAssetsDir)) {
    app.use('/web-games', express.static(PATHS.androidAssetsDir));
  }
  if (fs.existsSync(PATHS.standaloneGamesDir)) {
    app.use('/games', express.static(PATHS.standaloneGamesDir));
  }

  // Favicon handler to prevent browser 404 console noise
  app.get('/favicon.ico', (_req: Request, res: Response) => {
    res.status(204).end();
  });

  // Root & /cms -> HTML5 Admin CMS & OLAP Dashboard
  app.get('/', (_req: Request, res: Response) => {
    res.redirect('/cms');
  });

  app.get('/cms', (_req: Request, res: Response) => {
    const html = renderCmsDashboardHtml(boundPort);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  });

  // 1. GET /api/v1/health
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    const gamesCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM toys_and_minigames')?.c ?? 0;
    const bundlesCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM asset_bundles')?.c ?? 0;
    const cardsCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM collectible_cards')?.c ?? 0;
    const iapCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM iap_products')?.c ?? 0;
    const adCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM sdk_ad_placements')?.c ?? 0;

    res.json({
      status: 'ok',
      service: 'nextai-antistress-backend',
      vendor: NEXTAI_BRAND.vendor,
      version: NEXTAI_BRAND.version,
      port: boundPort,
      timestamp: new Date().toISOString(),
      database: {
        engine: 'sql.js (SQLite OLTP + OLAP)',
        gamesCount,
        bundlesCount,
        cardsCount,
        iapCount,
        adPlacementsCount: adCount,
      },
    });
  });

  // 2. GET /api/v1/config/remote
  app.get('/api/v1/config/remote', (_req: Request, res: Response) => {
    const rows = queryAll<any>('SELECT * FROM remote_config_params ORDER BY param_key ASC');
    const configMap: Record<string, string> = {};
    for (const r of rows) {
      configMap[r.param_key] = r.default_value;
    }
    res.json({
      status: 'ok',
      vendor: NEXTAI_BRAND.vendor,
      layer: 'NextAI_Core_Config',
      count: rows.length,
      params: rows,
      configMap,
      admobTestIds: ADMOB_TEST_IDS,
    });
  });

  // 3. GET /api/v1/games & GET /api/v1/catalog/games
  const handleGetGames = (req: Request, res: Response) => {
    const category = req.query.category as string | undefined;
    let rows = queryAll<any>('SELECT * FROM toys_and_minigames ORDER BY default_sort ASC, play_id ASC');
    if (category) {
      rows = rows.filter((g) =>
        String(g.categories)
          .toLowerCase()
          .split('|')
          .includes(category.toLowerCase())
      );
    }
    res.json({
      status: 'ok',
      total: rows.length,
      playableCount: rows.filter((r) => r.play_id <= 48).length,
      crossPromoCount: rows.filter((r) => r.play_id > 48).length,
      games: rows,
    });
  };
  app.get('/api/v1/games', handleGetGames);
  app.get('/api/v1/catalog/games', handleGetGames);

  // 4. GET /api/v1/games/:code
  app.get('/api/v1/games/:code', (req: Request, res: Response) => {
    const { code } = req.params;
    const game = queryOne<any>(
      'SELECT * FROM toys_and_minigames WHERE code = ? OR CAST(play_id AS TEXT) = ?',
      [code, code]
    );
    if (!game) {
      res.status(404).json({
        errorCode: 'NEXTAI-ERR-4001',
        message: `Game not found for code: ${code}`,
      });
      return;
    }
    const categories = String(game.categories).split('|').filter(Boolean);
    const sortIdx = Math.max(1, Number(game.default_sort) - 30 + 3);
    const unlockKeyCost =
      game.default_unlocked === 1
        ? 0
        : LIST_UNLOCK_RES[Math.min(sortIdx, LIST_UNLOCK_RES.length - 1)] ?? 10;

    res.json({
      status: 'ok',
      game: {
        ...game,
        categoryList: categories,
        unlockKeyCost,
        standaloneUrl: game.play_id <= 48 ? `/games/${game.code}/index.html` : null,
      },
    });
  });

  // 5. POST /api/v1/games/:code/recommend & POST /api/v1/economy/recommend-weight
  const handleRecommend = (req: Request, res: Response) => {
    const code = req.params.code || req.body.code || 'saveDoge';
    const action = req.body.action || 'game';
    const game = queryOne<any>('SELECT * FROM toys_and_minigames WHERE code = ?', [code]);
    if (!game) {
      res.status(404).json({
        errorCode: 'NEXTAI-ERR-4001',
        message: `Game not found: ${code}`,
      });
      return;
    }

    const categories = String(game.categories).split('|').filter(Boolean);
    const k = req.body.k ? Number(req.body.k) : categories.length;
    const deltaW = computeRecommendationDelta(action, k);
    const previousWeight = Number(game.recommend_weight ?? 10.0);
    const newWeight = Math.round((previousWeight + deltaW) * 10) / 10;

    executeSql(
      'UPDATE toys_and_minigames SET recommend_weight = ? WHERE code = ?',
      [newWeight, code],
      true
    );

    res.json({
      status: 'ok',
      code,
      action,
      actionBaseWeight: RECOMMEND_ACTION_WEIGHTS[action] ?? 2,
      categoryCountK: Math.max(1, k),
      deltaW,
      previousWeight,
      newWeight,
      categories,
    });
  };
  app.post('/api/v1/games/:code/recommend', handleRecommend);
  app.post('/api/v1/economy/recommend-weight', handleRecommend);

  // POST /api/v1/economy/unlock-game
  app.post('/api/v1/economy/unlock-game', (req: Request, res: Response) => {
    const code = req.body.code || 'tictactoe';
    const game = queryOne<any>('SELECT * FROM toys_and_minigames WHERE code = ?', [code]);
    if (!game) {
      res.status(404).json({ errorCode: 'NEXTAI-ERR-4001', message: `Game not found: ${code}` });
      return;
    }
    const sortIdx = Math.max(1, Number(game.default_sort) - 30 + 3);
    const keyCost = LIST_UNLOCK_RES[Math.min(sortIdx, LIST_UNLOCK_RES.length - 1)] ?? 3;
    executeSql('UPDATE toys_and_minigames SET default_unlocked = 1 WHERE code = ?', [code], true);
    res.json({
      status: 'ok',
      code,
      unlocked: true,
      keyCostSpent: keyCost,
    });
  });

  // 6. GET /api/v1/cards/packs & POST /api/v1/cards/draw (6-layer Pity & Wild Card token conversion)
  app.get('/api/v1/cards/packs', (req: Request, res: Response) => {
    const userId = (req.query.userId as string) || 'usr_002_relaxer';
    const packs = queryAll<any>('SELECT * FROM collectible_card_packs ORDER BY sort_order ASC');
    const cards = queryAll<any>('SELECT * FROM collectible_cards ORDER BY card_id ASC');
    const state = getUserGachaState(userId);

    const packsWithCards = packs.map((p) => ({
      ...p,
      cards: cards
        .filter((c) => c.pack_id === p.pack_id)
        .map((c) => ({
          ...c,
          owned: state.ownedCardIds.has(c.card_id),
        })),
    }));

    res.json({
      status: 'ok',
      userId,
      totalPacks: packs.length,
      totalCards: cards.length,
      ownedCount: state.ownedCardIds.size,
      wildCardTokens: state.wildCardTokens,
      wildCardsCount: state.wildCardsCount,
      pityNewCounter: state.pityNewCounter,
      pityGoldCounter: state.pityGoldCounter,
      packs: packsWithCards,
    });
  });

  const handleCardDraw = (req: Request, res: Response) => {
    const userId = req.body.userId || 'usr_002_relaxer';
    const unlockedGamesCount = Number(req.body.unlockedGamesCount ?? 25);
    const forceDuplicate = Boolean(req.body.forceDuplicate);
    const forceQuality = req.body.forceQuality ? Number(req.body.forceQuality) : null;
    const state = getUserGachaState(userId);

    const allPacks = queryAll<any>('SELECT * FROM collectible_card_packs ORDER BY sort_order ASC');
    const allCards = queryAll<any>('SELECT * FROM collectible_cards ORDER BY card_id ASC');

    // Layer 1 & 2: Filter unlocked packs by unlock_games_needed and card_limit_threshold
    const eligiblePacks = allPacks.filter(
      (p) =>
        unlockedGamesCount >= p.unlock_games_needed ||
        state.ownedCardIds.size >= p.card_limit_threshold ||
        p.pack_id === 0
    );
    const eligiblePackIds = new Set(eligiblePacks.map((p) => p.pack_id));
    let pool = allCards.filter((c) => eligiblePackIds.has(c.pack_id));
    if (pool.length === 0) pool = allCards;

    // Layer 3 & 4: 6-Layer Pity thresholds (pityNew >= 6 forces unowned card; pityGold >= 6 forces Quality 2 Gold card)
    state.totalDraws += 1;
    state.pityNewCounter += 1;
    state.pityGoldCounter += 1;

    const mustBeGold = forceQuality === 2 || state.pityGoldCounter >= 6;
    const mustBeNew = !forceDuplicate && state.pityNewCounter >= 6;

    let candidatePool = [...pool];
    if (forceDuplicate) {
      const ownedPool = candidatePool.filter((c) => state.ownedCardIds.has(c.card_id));
      if (ownedPool.length > 0) candidatePool = ownedPool;
    } else if (mustBeNew) {
      const unownedPool = candidatePool.filter((c) => !state.ownedCardIds.has(c.card_id));
      if (unownedPool.length > 0) candidatePool = unownedPool;
    }

    if (mustBeGold) {
      const goldPool = candidatePool.filter((c) => Number(c.quality) === 2);
      if (goldPool.length > 0) candidatePool = goldPool;
    } else if (forceQuality === 1) {
      const normalPool = candidatePool.filter((c) => Number(c.quality) === 1);
      if (normalPool.length > 0) candidatePool = normalPool;
    }

    // Deterministic selection from candidate pool
    const chosenCard = candidatePool[state.totalDraws % candidatePool.length];
    const isDuplicate = state.ownedCardIds.has(chosenCard.card_id);
    const quality = Number(chosenCard.quality);

    // Layer 5 & 6: Duplicate Wild Card Token conversion (+10 for Q1, +25 for Q2; 100 tokens -> 1 MCard)
    let tokensAdded = 0;
    let mCardConverted = 0;

    if (isDuplicate) {
      tokensAdded = quality === 2 ? 25 : 10;
      state.wildCardTokens += tokensAdded;
      while (state.wildCardTokens >= 100) {
        state.wildCardTokens -= 100;
        state.wildCardsCount += 1;
        mCardConverted += 1;
      }
    } else {
      state.ownedCardIds.add(chosenCard.card_id);
      state.pityNewCounter = 0;
    }

    if (quality === 2) {
      state.pityGoldCounter = 0;
    }

    executeSql(
      `INSERT INTO fact_gacha_draws (date_key, user_id, draw_source, card_id, pack_id, quality, is_new_card, tokens_granted, pity_new_counter, pity_gold_counter, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        20261016,
        userId,
        req.body.source || 'api_draw',
        chosenCard.card_id,
        chosenCard.pack_id,
        quality,
        isDuplicate ? 0 : 1,
        tokensAdded,
        state.pityNewCounter,
        state.pityGoldCounter,
        new Date().toISOString(),
      ],
      false
    );

    res.json({
      status: 'ok',
      userId,
      card: chosenCard,
      isNew: !isDuplicate,
      isDuplicate,
      quality,
      tokensAdded,
      wildCardTokens: state.wildCardTokens,
      mCardConverted,
      wildCardsCount: state.wildCardsCount,
      pityState: {
        pityNewCounter: state.pityNewCounter,
        pityGoldCounter: state.pityGoldCounter,
        totalDraws: state.totalDraws,
      },
    });
  };
  app.post('/api/v1/cards/draw', handleCardDraw);
  app.post('/api/v1/gacha/draw', handleCardDraw);

  // 7. GET /api/v1/tasks & POST /api/v1/tasks/claim
  app.get('/api/v1/tasks', (_req: Request, res: Response) => {
    const tasks = dailyTasksState.map((t) => {
      const target = computeTaskTarget(t.claimedStage, t.g0, t.g1);
      const rewardCoins = computeTaskRewardCoins(t.claimedStage);
      return {
        ...t,
        stage: t.claimedStage,
        target,
        rewardCoins,
        claimable: t.progress >= target,
      };
    });

    res.json({
      status: 'ok',
      tasks,
      milestoneBoxes: [
        { need: 2, keyReward: 6 },
        { need: 6, keyReward: 12 },
        { need: 10, keyReward: 21 },
      ],
    });
  });

  app.post('/api/v1/tasks/claim', (req: Request, res: Response) => {
    const taskId = Number(req.body.taskId ?? 1);
    const stageOverride = req.body.stage !== undefined ? Number(req.body.stage) : undefined;
    const g0Override = req.body.g0 !== undefined ? Number(req.body.g0) : undefined;
    const g1Override = req.body.g1 !== undefined ? Number(req.body.g1) : undefined;

    const task = dailyTasksState.find((t) => t.taskId === taskId) || dailyTasksState[0];
    const stageE = stageOverride ?? task.claimedStage;
    const g0 = g0Override ?? task.g0;
    const g1 = g1Override ?? task.g1;

    const targetRequired = computeTaskTarget(stageE, g0, g1);
    const rewardCoins = computeTaskRewardCoins(stageE);

    if (stageOverride === undefined) {
      task.claimedStage += 1;
    }

    res.json({
      status: 'ok',
      taskId: task.taskId,
      code: task.code,
      claimedStage: stageE,
      g0,
      g1,
      targetRequired,
      rewardCoins,
      nextStage: stageE + 1,
      nextTarget: computeTaskTarget(stageE + 1, g0, g1),
      nextRewardCoins: computeTaskRewardCoins(stageE + 1),
    });
  });

  // 8. GET /api/v1/tournament/drawmaster & POST /api/v1/tournament/update
  app.get('/api/v1/tournament/drawmaster', (_req: Request, res: Response) => {
    const sorted = [...drawMasterLeaderboard].sort((a, b) => b.score - a.score);
    sorted.forEach((entry, idx) => {
      entry.rank = idx + 1;
    });
    res.json({
      status: 'ok',
      tournament: 'NextAI DrawMaster Global Cup',
      seasonId: 'S2026_10',
      leaderboard: sorted,
    });
  });

  app.post('/api/v1/tournament/update', (req: Request, res: Response) => {
    const userId = req.body.userId || 'usr_003_challenger';
    const scoreDelta = Number(req.body.scoreDelta ?? 150);

    let playerEntry = drawMasterLeaderboard.find((e) => e.userId === userId);
    if (!playerEntry) {
      playerEntry = {
        rank: drawMasterLeaderboard.length + 1,
        userId,
        displayName: req.body.displayName || `Player_${userId}`,
        score: 1000,
        tier: 'Gold',
        isPlayer: true,
      };
      drawMasterLeaderboard.push(playerEntry);
    }

    playerEntry.score += scoreDelta;
    drawMasterLeaderboard.sort((a, b) => b.score - a.score);
    drawMasterLeaderboard.forEach((entry, idx) => {
      entry.rank = idx + 1;
    });

    res.json({
      status: 'ok',
      updatedEntry: playerEntry,
      leaderboard: drawMasterLeaderboard,
    });
  });

  // 9. GET /api/v1/ads/config
  app.get('/api/v1/ads/config', (_req: Request, res: Response) => {
    const placements = queryAll<any>('SELECT * FROM sdk_ad_placements ORDER BY id ASC');
    res.json({
      status: 'ok',
      vendor: NEXTAI_BRAND.vendor,
      testMode: true,
      admobOfficialTestIds: ADMOB_TEST_IDS,
      waterfallTiers: ADMOB_TEST_IDS.waterfallTiers,
      placementsCount: placements.length,
      placements,
    });
  });

  // 10. POST /api/v1/iap/verify
  app.post('/api/v1/iap/verify', (req: Request, res: Response) => {
    const userId = req.body.userId || 'usr_004_vip_whale';
    const productId = req.body.productId || req.body.sku || 'iap.coins_a';
    const receiptToken = req.body.receiptToken || `rcpt_nextai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const product = queryOne<any>('SELECT * FROM iap_products WHERE product_id = ?', [productId]);
    if (!product) {
      res.status(404).json({
        errorCode: 'NEXTAI-ERR-4003',
        message: `IAP SKU not found: ${productId}`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    executeSql(
      `INSERT OR IGNORE INTO iap_transactions
       (user_id, product_id, billing_type, receipt_token, status, coins_granted, cards_granted, keys_granted, games_unlocked, verified_at)
       VALUES (?, ?, ?, ?, 'VERIFIED', ?, ?, ?, ?, ?)`,
      [
        userId,
        product.product_id,
        product.billing_type,
        receiptToken,
        product.coin_amount,
        product.card_amount,
        product.key_amount,
        product.game_unlock_amount,
        nowIso,
      ],
      true
    );

    res.json({
      status: 'ok',
      verified: true,
      sandbox: true,
      userId,
      productId: product.product_id,
      billingType: product.billing_type,
      receiptToken,
      entitlementsGranted: {
        coins: product.coin_amount,
        cards: product.card_amount,
        keys: product.key_amount,
        gamesUnlocked: product.game_unlock_amount,
        noAds:
          product.product_id === 'iap.no_popup_ad' ||
          product.product_id === 'iap.res_pack' ||
          product.billing_type === 'subscription',
        vipActive: product.billing_type === 'subscription',
      },
      verifiedAt: nowIso,
    });
  });

  // 11. POST /api/v1/telemetry/event & POST /api/v1/telemetry/batch & GET /api/v1/olap/summary
  const handleTelemetry = (req: Request, res: Response) => {
    const events = Array.isArray(req.body.events) ? req.body.events : [req.body];
    const nowIso = new Date().toISOString();
    let inserted = 0;

    for (const ev of events) {
      const userId = ev.userId || ev.user_id || 'usr_001_newbie';
      const eventType = ev.eventType || ev.event_type || 'UE';
      const gameCode = ev.gameCode || ev.game_code || 'thinkingChess';
      const payloadStr = JSON.stringify(ev.payload || ev);

      executeSql(
        `INSERT INTO telemetry_events (user_id, event_type, game_code, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, eventType, gameCode, payloadStr, nowIso],
        false
      );
      inserted++;
    }

    res.json({
      status: 'ok',
      ingestedCount: inserted,
      timestamp: nowIso,
    });
  };
  app.post('/api/v1/telemetry/event', handleTelemetry);
  app.post('/api/v1/telemetry/batch', handleTelemetry);

  app.get('/api/v1/olap/summary', (_req: Request, res: Response) => {
    const dailyGameMetrics = queryAll<any>('SELECT * FROM olap_daily_game_metrics');
    const adWaterfallRevenue = queryAll<any>('SELECT * FROM olap_ad_waterfall_revenue');
    const gachaCardEconomy = queryAll<any>('SELECT * FROM olap_gacha_card_economy');
    const iapVipFunnel = queryAll<any>('SELECT * FROM olap_iap_vip_funnel');

    res.json({
      status: 'ok',
      vendor: NEXTAI_BRAND.vendor,
      views: {
        olap_daily_game_metrics: dailyGameMetrics,
        olap_ad_waterfall_revenue: adWaterfallRevenue,
        olap_gacha_card_economy: gachaCardEconomy,
        olap_iap_vip_funnel: iapVipFunnel,
      },
    });
  });

  // 12. GET /api/v1/bundles & GET /api/v1/catalog/bundles & GET /api/v1/bundles/:bundleName
  const handleGetBundles = (_req: Request, res: Response) => {
    const rows = queryAll<any>('SELECT * FROM asset_bundles ORDER BY bundle_name ASC');
    res.json({
      status: 'ok',
      totalBundles: rows.length,
      bundles: rows,
    });
  };
  app.get('/api/v1/bundles', handleGetBundles);
  app.get('/api/v1/catalog/bundles', handleGetBundles);

  app.get('/api/v1/bundles/:bundleName', (req: Request, res: Response) => {
    const { bundleName } = req.params;
    const jsonFile = path.join(PATHS.bundlesDir, `${bundleName}.json`);
    if (fs.existsSync(jsonFile)) {
      const descriptor = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
      res.json({ status: 'ok', bundle: descriptor });
      return;
    }
    const row = queryOne<any>('SELECT * FROM asset_bundles WHERE bundle_name = ?', [bundleName]);
    if (!row) {
      res.status(404).json({
        errorCode: 'NEXTAI-ERR-4041',
        message: `Bundle not found: ${bundleName}`,
      });
      return;
    }
    res.json({ status: 'ok', bundle: row });
  });

  // Profile endpoints for OpenAPI compatibility
  app.get('/api/v1/profile/:userId', (req: Request, res: Response) => {
    const { userId } = req.params;
    const profile =
      queryOne<any>('SELECT * FROM simulated_player_profiles WHERE user_id = ?', [userId]) ||
      queryOne<any>('SELECT * FROM simulated_player_profiles LIMIT 1');
    res.json({ status: 'ok', profile });
  });

  app.post('/api/v1/profile/:userId/sync', (req: Request, res: Response) => {
    const { userId } = req.params;
    res.json({
      status: 'ok',
      userId,
      syncedKeys: Object.keys(req.body || {}),
      syncedAt: new Date().toISOString(),
    });
  });

  // CMS Live Management Endpoints
  app.post('/api/v1/cms/games/:code/toggle-unlock', (req: Request, res: Response) => {
    const { code } = req.params;
    const game = queryOne<any>('SELECT * FROM toys_and_minigames WHERE code = ?', [code]);
    if (!game) {
      res.status(404).json({ errorCode: 'NEXTAI-ERR-4001', message: `Game not found: ${code}` });
      return;
    }
    const nextUnlocked = game.default_unlocked ? 0 : 1;
    executeSql('UPDATE toys_and_minigames SET default_unlocked = ? WHERE code = ?', [nextUnlocked, code]);
    res.json({
      status: 'ok',
      code,
      default_unlocked: nextUnlocked,
    });
  });

  app.post('/api/v1/cms/config/update', (req: Request, res: Response) => {
    const { param_key, default_value } = req.body || {};
    if (!param_key || default_value === undefined) {
      res.status(400).json({ errorCode: 'NEXTAI-ERR-4000', message: 'Missing param_key or default_value' });
      return;
    }
    executeSql('UPDATE remote_config_params SET default_value = ? WHERE param_key = ?', [
      String(default_value),
      String(param_key),
    ]);
    res.json({
      status: 'ok',
      param_key,
      default_value: String(default_value),
    });
  });

  return {
    app,
    get activePort() {
      return boundPort;
    },
    set activePort(val: number) {
      boundPort = val;
    },
  };
}

export async function startServer(preferredPort = 3188): Promise<{ server: http.Server; port: number }> {
  const srv = await createServerApp();
  const port = await discoverAvailablePort(preferredPort, 1000, 10000);
  srv.activePort = port;

  return new Promise((resolve) => {
    const server = srv.app.listen(port, () => {
      console.log(`[NextAI Backend] Listening on http://localhost:${port} (Dual-Stack IPv4 + IPv6)`);
      console.log(`[NextAI CMS]     Dashboard at http://localhost:${port}/cms`);
      resolve({ server, port });
    });
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[NextAI Backend] Fatal startup error:', err);
    process.exit(1);
  });
}
