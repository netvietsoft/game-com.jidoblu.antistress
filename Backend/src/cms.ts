import * as fs from 'fs';
import * as path from 'path';
import { queryAll } from './db';
import { ADMOB_TEST_IDS, NEXTAI_BRAND, PATHS } from './config';

export function renderCmsDashboardHtml(port: number): string {
  const games = queryAll<any>('SELECT * FROM toys_and_minigames ORDER BY play_id ASC');
  const bundles = queryAll<any>('SELECT * FROM asset_bundles ORDER BY bundle_name ASC');
  const packs = queryAll<any>('SELECT * FROM collectible_card_packs ORDER BY sort_order ASC');
  const cards = queryAll<any>('SELECT * FROM collectible_cards ORDER BY card_id ASC');
  const iaps = queryAll<any>('SELECT * FROM iap_products ORDER BY product_id ASC');
  const ads = queryAll<any>('SELECT * FROM sdk_ad_placements ORDER BY id ASC');
  const remoteConfigs = queryAll<any>('SELECT * FROM remote_config_params ORDER BY param_key ASC');

  const gameIconMap: Record<string, string> = {};
  try {
    const catalogPath = path.join(PATHS.standaloneGamesDir, 'catalog.json');
    if (fs.existsSync(catalogPath)) {
      const cat = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      if (Array.isArray(cat.games)) {
        for (const item of cat.games) {
          if (item && item.code && item.iconUrl) {
            gameIconMap[item.code] = item.iconUrl;
          }
        }
      }
    }
  } catch (_err) {
    // Fallback handled per row
  }
  const defaultIconUrl = '/assets/assets/UI_2/native/f6/f68bbe15-5335-4998-a5bc-fc1ed97791da.25959.webp';

  const olapGameMetrics = queryAll<any>('SELECT * FROM olap_daily_game_metrics');
  const olapAdWaterfall = queryAll<any>('SELECT * FROM olap_ad_waterfall_revenue');
  const olapGachaEconomy = queryAll<any>('SELECT * FROM olap_gacha_card_economy');
  const olapIapFunnel = queryAll<any>('SELECT * FROM olap_iap_vip_funnel');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextAI Antistress CMS & OLAP Dashboard (Port ${port})</title>
  <style>
    :root {
      --bg: #0f172a;
      --panel: #1e293b;
      --panel-hover: #26354d;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --emerald: #10b981;
      --amber: #f59e0b;
      --purple: #a855f7;
      --rose: #f43f5e;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 20px 24px 60px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 20px 24px;
      background: linear-gradient(135deg, #1e293b, #0f172a);
      border: 1px solid var(--border);
      border-radius: 14px;
      margin-bottom: 18px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .brand h1 { font-size: 1.45rem; color: var(--accent); display: flex; align-items: center; gap: 10px; }
    .brand p { font-size: 0.86rem; color: var(--muted); margin-top: 4px; }
    .status-dot {
      width: 11px; height: 11px; border-radius: 50%;
      background: var(--emerald);
      box-shadow: 0 0 10px var(--emerald);
      display: inline-block;
    }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 15px;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.85rem;
      cursor: pointer;
      border: none;
      transition: all 0.15s;
    }
    .btn:hover { transform: translateY(-1px); opacity: 0.94; }
    .btn-primary { background: var(--accent); color: #0f172a; }
    .btn-success { background: var(--emerald); color: #052e16; }
    .btn-amber { background: var(--amber); color: #451a03; }
    .btn-purple { background: var(--purple); color: #fff; }
    .btn-outline { background: transparent; border: 1px solid var(--accent); color: var(--accent); }
    .btn-sm { padding: 5px 10px; font-size: 0.76rem; border-radius: 6px; }

    /* Navigation Tabs */
    .nav-tabs {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 20px;
      padding: 8px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .tab-btn {
      background: transparent;
      color: var(--muted);
      border: 1px solid transparent;
      padding: 8px 14px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tab-btn:hover { color: var(--text); background: rgba(255,255,255,0.04); }
    .tab-btn.active {
      background: rgba(56, 189, 248, 0.16);
      color: var(--accent);
      border-color: rgba(56, 189, 248, 0.4);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 14px;
      margin-bottom: 22px;
    }
    .kpi-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 15px;
    }
    .kpi-card .label { font-size: 0.76rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .kpi-card .val { font-size: 1.7rem; font-weight: 800; color: var(--accent); margin-top: 4px; }
    .kpi-card .sub { font-size: 0.76rem; color: var(--emerald); margin-top: 2px; }

    /* Live Interactive Sandbox Bar */
    .sandbox-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }
    .sandbox-card {
      background: linear-gradient(145deg, #1e293b, #172033);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    .sandbox-card h3 { font-size: 0.95rem; color: var(--accent); margin-bottom: 8px; }
    .sandbox-card p { font-size: 0.8rem; color: var(--muted); margin-bottom: 12px; }
    .sandbox-out {
      margin-top: 10px;
      padding: 8px 10px;
      background: #090d16;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.78rem;
      color: #34d399;
      max-height: 110px;
      overflow-y: auto;
      white-space: pre-wrap;
    }

    section {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 22px;
      overflow-x: auto;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 10px;
    }
    section h2 {
      font-size: 1.12rem;
      color: var(--accent);
    }
    .search-input {
      background: #0f172a;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 7px 12px;
      border-radius: 8px;
      font-size: 0.85rem;
      min-width: 240px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.83rem;
    }
    th, td {
      text-align: left;
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
    }
    tr:hover td { background: rgba(255,255,255,0.02); }
    th { color: var(--muted); font-weight: 600; background: rgba(15, 23, 42, 0.5); }
    code {
      background: rgba(56, 189, 248, 0.12);
      color: var(--accent);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.79rem;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 700;
    }
    .badge-ok { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .badge-gold { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
    .olap-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(460px, 1fr));
      gap: 20px;
    }
    #toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #10b981;
      color: #052e16;
      padding: 12px 20px;
      border-radius: 10px;
      font-weight: 700;
      box-shadow: 0 10px 25px rgba(0,0,0,0.4);
      display: none;
      z-index: 9999;
    }
    /* Game Modal Preview */
    #gameModal {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.82);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 9998;
      padding: 20px;
    }
    .modal-box {
      background: var(--panel);
      border: 1px solid var(--accent);
      border-radius: 16px;
      width: 100%;
      max-width: 520px;
      height: 86vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: #0f172a;
      border-bottom: 1px solid var(--border);
    }
    .modal-iframe {
      flex: 1;
      width: 100%;
      border: none;
      background: #000;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1><span class="status-dot"></span> NextAI Antistress Admin CMS & OLAP Warehouse</h1>
      <p>${NEXTAI_BRAND.vendor} &bull; Package: <code>${NEXTAI_BRAND.packageId}</code> &bull; Active Port: <code>${port}</code> (Dual-Stack IPv4/IPv6)</p>
    </div>
    <div class="actions">
      <a class="btn btn-primary" href="/web-games" target="_blank">🎮 Mở Cổng Web 48 Game (/web-games)</a>
      <a class="btn btn-success" href="/games" target="_blank">📁 Duyệt 48 Thư Mục Game Riêng (/games)</a>
      <a class="btn btn-outline" href="/api/v1/health" target="_blank">🩺 Health JSON</a>
      <a class="btn btn-outline" href="/api/v1/olap/summary" target="_blank">📈 OLAP JSON</a>
    </div>
  </header>

  <div class="nav-tabs">
    <button class="tab-btn active" onclick="filterSection('all', this)">Tất Cả Phân Hệ (All)</button>
    <button class="tab-btn" onclick="filterSection('sec-olap', this)">📊 4 OLAP Warehouse Views</button>
    <button class="tab-btn" onclick="filterSection('sec-games', this)">🎮 55 Games Catalog (${games.length})</button>
    <button class="tab-btn" onclick="filterSection('sec-ads', this)">📢 Google AdMob Test (${ads.length})</button>
    <button class="tab-btn" onclick="filterSection('sec-iap', this)">💎 20 IAP & VIP SKUs (${iaps.length})</button>
    <button class="tab-btn" onclick="filterSection('sec-rc', this)">⚙️ 18 Remote Configs (${remoteConfigs.length})</button>
    <button class="tab-btn" onclick="filterSection('sec-bundles', this)">📦 70 Asset Bundles (${bundles.length})</button>
    <button class="tab-btn" onclick="filterSection('sec-cards', this)">🃏 10 Card Packs (90 Cards)</button>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="label">Games Catalog</div>
      <div class="val">${games.length}</div>
      <div class="sub">48 Playable + 7 NextAI Discovery</div>
    </div>
    <div class="kpi-card">
      <div class="label">Asset Bundles</div>
      <div class="val">${bundles.length}</div>
      <div class="sub">4,642 Files &bull; 63.18 MB</div>
    </div>
    <div class="kpi-card">
      <div class="label">Collectible Cards</div>
      <div class="val">${cards.length}</div>
      <div class="sub">${packs.length} Packs (60 Normal, 30 Gold)</div>
    </div>
    <div class="kpi-card">
      <div class="label">IAP Products</div>
      <div class="val">${iaps.length}</div>
      <div class="sub">15 Consumables, 2 VIP, 3 Virtual/Ad</div>
    </div>
    <div class="kpi-card">
      <div class="label">AdMob Test Placements</div>
      <div class="val">${ads.length}</div>
      <div class="sub">100% Google Official Test IDs</div>
    </div>
    <div class="kpi-card">
      <div class="label">Remote Config Keys</div>
      <div class="val">${remoteConfigs.length}</div>
      <div class="sub">NextAI_Core_Config Layer</div>
    </div>
  </div>

  <!-- Live CMS Interactive Control Center -->
  <div class="sandbox-bar">
    <div class="sandbox-card">
      <h3>🃏 Gacha 6-Layer Pity Simulator (Live API)</h3>
      <p>Kiểm thử thuật toán rút thẻ bài 90 lá, bảo hiểm Pity [6,6,4] và quy đổi mảnh Wild Card MCard.</p>
      <button class="btn btn-purple btn-sm" onclick="simulateGachaDraw()">🎲 Rút Thẻ Gacha (POST /api/v1/cards/draw)</button>
      <div id="gachaOut" class="sandbox-out">Sẵn sàng kiểm thử rút thẻ...</div>
    </div>
    <div class="sandbox-card">
      <h3>💎 Sandbox IAP & VIP Verification (Live API)</h3>
      <p>Giả lập xác thực giao dịch Google Play Billing v7.0 cho gói VIP Hàng Tuần / Gói Xu.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-amber btn-sm" onclick="simulateIap('vip.weekly')">👑 Kích Hoạt VIP Weekly</button>
        <button class="btn btn-success btn-sm" onclick="simulateIap('coin.card')">🪙 Mua Gói Coin Card</button>
      </div>
      <div id="iapOut" class="sandbox-out">Sẵn sàng xác thực giao dịch...</div>
    </div>
    <div class="sandbox-card">
      <h3>🏆 DrawMaster 10-AI Tournament (Live API)</h3>
      <p>Cập nhật điểm giải đấu DrawMaster và tính toán thứ hạng trực tiếp với 9 AI đối thủ.</p>
      <button class="btn btn-primary btn-sm" onclick="simulateTournament()">⚔️ Cộng +150 Điểm Giải Đấu</button>
      <div id="tourOut" class="sandbox-out">Sẵn sàng cập nhật bảng xếp hạng...</div>
    </div>
  </div>

  <div class="olap-grid cms-section" data-sec="sec-olap">
    <section>
      <div class="section-header"><h2>OLAP View 1: Daily Game Metrics (olap_daily_game_metrics)</h2></div>
      <table>
        <thead>
          <tr><th>Category Group</th><th>Games</th><th>Unlocked</th><th>Max Levels</th><th>Avg Weight</th></tr>
        </thead>
        <tbody>
          ${olapGameMetrics
            .map(
              (r) =>
                `<tr><td><code>${r.category_group}</code></td><td>${r.game_count}</td><td>${r.unlocked_count}</td><td>${r.total_max_levels}</td><td>${r.avg_recommend_weight}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>

    <section>
      <div class="section-header"><h2>OLAP View 2: Ad Waterfall Revenue (olap_ad_waterfall_revenue)</h2></div>
      <table>
        <thead>
          <tr><th>Provider</th><th>Key Type</th><th>Count</th><th>Impressions</th><th>Avg eCPM</th><th>Est. Rev ($)</th></tr>
        </thead>
        <tbody>
          ${olapAdWaterfall
            .map(
              (r) =>
                `<tr><td>${r.provider}</td><td><code>${r.key_type}</code></td><td>${r.placement_count}</td><td>${r.total_impressions}</td><td>$${r.avg_ecpm_usd}</td><td>$${r.estimated_revenue_usd}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>

    <section>
      <div class="section-header"><h2>OLAP View 3: Gacha Card Economy (olap_gacha_card_economy)</h2></div>
      <table>
        <thead>
          <tr><th>Pack</th><th>Unlock Games</th><th>Limit</th><th>Total</th><th>Q1 Normal</th><th>Q2 Gold</th><th>Token Yield</th></tr>
        </thead>
        <tbody>
          ${olapGachaEconomy
            .map(
              (r) =>
                `<tr><td><strong>${r.pack_code}</strong> (${r.name_en})</td><td>${r.unlock_games_needed}</td><td>${r.card_limit_threshold}</td><td>${r.total_cards}</td><td>${r.quality_1_normal_cards}</td><td>${r.quality_2_gold_cards}</td><td>+${r.total_duplicate_wild_token_yield}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>

    <section>
      <div class="section-header"><h2>OLAP View 4: IAP & VIP Funnel (olap_iap_vip_funnel)</h2></div>
      <table>
        <thead>
          <tr><th>Billing Type</th><th>SKUs</th><th>Total Coins</th><th>Total Cards</th><th>Total Keys</th><th>Game Unlocks</th></tr>
        </thead>
        <tbody>
          ${olapIapFunnel
            .map(
              (r) =>
                `<tr><td><code>${r.billing_type}</code></td><td>${r.sku_count}</td><td>${r.total_coin_rewards}</td><td>${r.total_card_rewards}</td><td>${r.total_key_rewards}</td><td>${r.total_game_unlock_rewards}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>
  </div>

  <section class="cms-section" data-sec="sec-games">
    <div class="section-header">
      <h2>55 Games & Cross-Promo Catalog (toys_and_minigames)</h2>
      <input type="text" id="gameSearch" class="search-input" placeholder="🔍 Tìm kiếm theo mã game, tên, bundle..." oninput="filterGamesTable()" />
    </div>
    <table id="gamesTable">
      <thead>
        <tr><th>ID</th><th>Thumbnail</th><th>Code</th><th>Title (EN)</th><th>Bundle</th><th>Max Levels</th><th>Categories</th><th>Sort</th><th>Unlocked (Click để Đổi)</th><th>Weight</th><th>Thao Tác CMS / Chơi Thử</th></tr>
      </thead>
      <tbody>
        ${games
          .map(
            (g) => {
              const iconSrc = gameIconMap[g.code] || g.icon_url || defaultIconUrl;
              return `<tr data-search="${g.code.toLowerCase()} ${(g.title_en || '').toLowerCase()} ${(g.bundle || '').toLowerCase()}">
                <td>${g.play_id}</td>
                <td>
                  <img class="cms-game-thumb" src="${iconSrc}" alt="${(g.title_en || g.code).replace(/"/g, '&quot;')}" width="44" height="44" style="width:44px;height:44px;border-radius:10px;object-fit:cover;border:1px solid var(--border);background:#0f172a;display:block" />
                </td>
                <td><code>${g.code}</code></td>
                <td><strong>${g.title_en}</strong></td>
                <td><code>${g.bundle}</code></td>
                <td>${g.max_levels}</td>
                <td>${g.categories}</td>
                <td>${g.default_sort}</td>
                <td>
                  <button class="badge ${g.default_unlocked ? 'badge-ok' : 'badge-gold'}" style="border:none;cursor:pointer" id="unlock-badge-${g.code}" onclick="toggleGameUnlock('${g.code}')">
                    ${g.default_unlocked ? 'YES (Mở)' : 'LOCKED (Khóa)'}
                  </button>
                </td>
                <td id="weight-cell-${g.code}">${g.recommend_weight}</td>
                <td style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-outline btn-sm" onclick="boostWeight('${g.code}')">+Weight</button>
                  ${
                    g.play_id <= 48
                      ? `<button class="btn btn-primary btn-sm" onclick="openGameModal('${g.code}', '${(g.title_en || '').replace(/'/g, '')}')">▶ Chơi Ngay</button>
                         <a class="btn btn-success btn-sm" href="/games/${g.code}/index.html" target="_blank">▶ Play</a>`
                      : '<span class="badge badge-gold">NextAI Promo</span>'
                  }
                </td>
              </tr>`;
            }
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="cms-section" data-sec="sec-ads">
    <div class="section-header">
      <h2>Google AdMob Official Test Placements & NextAI 9-Tier Waterfall (${ads.length} Rows)</h2>
    </div>
    <p style="margin-bottom:10px;color:var(--muted)">App ID: <code>${ADMOB_TEST_IDS.appId}</code> &bull; Banner: <code>${ADMOB_TEST_IDS.banner}</code> &bull; Interstitial: <code>${ADMOB_TEST_IDS.interstitial}</code> &bull; Native: <code>${ADMOB_TEST_IDS.native}</code> &bull; Rewarded: <code>${ADMOB_TEST_IDS.rewarded}</code></p>
    <table>
      <thead>
        <tr><th>ID</th><th>Provider</th><th>Format / Type</th><th>Placement Name</th><th>Official Test Unit ID</th><th>Impressions</th><th>eCPM ($)</th></tr>
      </thead>
      <tbody>
        ${ads
          .map(
            (a) =>
              `<tr><td>${a.id}</td><td>${a.provider}</td><td><code>${a.key_type}</code></td><td><code>${a.key_name}</code></td><td><code>${a.key_value}</code></td><td>${a.simulated_impressions}</td><td>$${a.simulated_ecpm}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="cms-section" data-sec="sec-iap">
    <div class="section-header">
      <h2>20 In-App Purchase SKUs & Subscriptions (iap_products)</h2>
    </div>
    <table>
      <thead>
        <tr><th>Product ID</th><th>Billing Type</th><th>Auto Finish</th><th>Discount</th><th>Reward Summary</th><th>Coins</th><th>Cards</th><th>Keys</th><th>Unlocks</th><th>Test</th></tr>
      </thead>
      <tbody>
        ${iaps
          .map(
            (i) =>
              `<tr>
                <td><code>${i.product_id}</code></td>
                <td>${i.billing_type}</td>
                <td>${i.auto_finish}</td>
                <td>${i.discount}</td>
                <td>${i.reward_summary}</td>
                <td>${i.coin_amount}</td>
                <td>${i.card_amount}</td>
                <td>${i.key_amount}</td>
                <td>${i.game_unlock_amount}</td>
                <td><button class="btn btn-amber btn-sm" onclick="simulateIap('${i.product_id}')">Test Buy</button></td>
              </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="cms-section" data-sec="sec-rc">
    <div class="section-header">
      <h2>18 Remote Config Parameters (remote_config_params) — Chỉnh Sửa Trực Tiếp</h2>
    </div>
    <table>
      <thead>
        <tr><th>Param Key</th><th>Layer</th><th>Description</th><th>Current Value</th><th>Cập Nhật</th></tr>
      </thead>
      <tbody>
        ${remoteConfigs
          .map(
            (rc) =>
              `<tr>
                <td><code>${rc.param_key}</code></td>
                <td><code>${rc.layer}</code></td>
                <td>${rc.description}</td>
                <td><input type="text" class="search-input" style="min-width:160px" id="rc-val-${rc.param_key}" value="${String(rc.default_value).replace(/"/g, '&quot;')}" /></td>
                <td><button class="btn btn-success btn-sm" onclick="saveRemoteConfig('${rc.param_key}')">💾 Lưu</button></td>
              </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="cms-section" data-sec="sec-bundles">
    <div class="section-header">
      <h2>70 Asset Bundles Inventory (asset_bundles)</h2>
    </div>
    <table>
      <thead>
        <tr><th>Bundle Name</th><th>Category</th><th>Files</th><th>Size (KB)</th><th>JS Bytes</th><th>Textures</th><th>Audio</th><th>JSON</th><th>Descriptor</th></tr>
      </thead>
      <tbody>
        ${bundles
          .map(
            (b) =>
              `<tr><td><code>${b.bundle_name}</code></td><td>${b.bundle_category}</td><td>${b.file_count}</td><td>${b.total_kb} KB</td><td>${b.js_bytes}</td><td>${b.texture_files}</td><td>${b.audio_files}</td><td>${b.json_files}</td><td><a class="btn btn-outline btn-sm" href="/api/v1/bundles/${b.bundle_name}" target="_blank">JSON</a></td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="cms-section" data-sec="sec-cards">
    <div class="section-header">
      <h2>10 Collectible Card Packs & 90 Cards Summary</h2>
    </div>
    <table>
      <thead>
        <tr><th>Pack ID</th><th>Code</th><th>Name (EN)</th><th>Shadow Color</th><th>Unlock Games Needed</th><th>Card Limit Threshold</th><th>Cards Count</th></tr>
      </thead>
      <tbody>
        ${packs
          .map(
            (p) =>
              `<tr><td>${p.pack_id}</td><td><code>${p.pack_code}</code></td><td>${p.name_en}</td><td><code>${p.shadow_color}</code></td><td>${p.unlock_games_needed}</td><td>${p.card_limit_threshold}</td><td>${p.card_count}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <!-- Embedded Game Preview Modal -->
  <div id="gameModal">
    <div class="modal-box">
      <div class="modal-head">
        <strong id="modalTitle" style="color:var(--accent)">Chơi Thử Game</strong>
        <button class="btn btn-amber btn-sm" onclick="closeGameModal()">✖ Đóng</button>
      </div>
      <iframe id="modalFrame" class="modal-iframe" src="about:blank"></iframe>
    </div>
  </div>

  <div id="toast">Đã cập nhật!</div>

  <script>
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.display = 'block';
      setTimeout(() => { t.style.display = 'none'; }, 2600);
    }

    function filterSection(secId, btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.cms-section').forEach(sec => {
        if (secId === 'all' || sec.getAttribute('data-sec') === secId) {
          sec.style.display = '';
        } else {
          sec.style.display = 'none';
        }
      });
    }

    function filterGamesTable() {
      const q = (document.getElementById('gameSearch').value || '').toLowerCase().trim();
      document.querySelectorAll('#gamesTable tbody tr').forEach(tr => {
        const hay = tr.getAttribute('data-search') || '';
        tr.style.display = (!q || hay.includes(q)) ? '' : 'none';
      });
    }

    async function toggleGameUnlock(code) {
      const res = await fetch('/api/v1/cms/games/' + encodeURIComponent(code) + '/toggle-unlock', { method: 'POST' });
      const data = await res.json();
      if (data.status === 'ok') {
        const badge = document.getElementById('unlock-badge-' + code);
        badge.className = 'badge ' + (data.default_unlocked ? 'badge-ok' : 'badge-gold');
        badge.textContent = data.default_unlocked ? 'YES (Mở)' : 'LOCKED (Khóa)';
        showToast('Đã cập nhật trạng thái mở khóa: ' + code);
      }
    }

    async function boostWeight(code) {
      const res = await fetch('/api/v1/games/' + encodeURIComponent(code) + '/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'game' })
      });
      const data = await res.json();
      if (data.status === 'ok') {
        document.getElementById('weight-cell-' + code).textContent = data.newWeight;
        showToast('Đã tăng Recommend Weight cho ' + code + ' -> ' + data.newWeight);
      }
    }

    async function saveRemoteConfig(paramKey) {
      const val = document.getElementById('rc-val-' + paramKey).value;
      const res = await fetch('/api/v1/cms/config/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ param_key: paramKey, default_value: val })
      });
      const data = await res.json();
      if (data.status === 'ok') {
        showToast('Đã lưu Remote Config: ' + paramKey + ' = ' + val);
      }
    }

    async function simulateGachaDraw() {
      const res = await fetch('/api/v1/cards/draw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'cms_admin', unlockedGamesCount: 48 })
      });
      const data = await res.json();
      document.getElementById('gachaOut').textContent = JSON.stringify(data, null, 2);
      showToast('Đã rút thẻ: ' + (data.drawnCard ? data.drawnCard.name_en : 'OK'));
    }

    async function simulateIap(productId) {
      const res = await fetch('/api/v1/iap/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'cms_admin', productId })
      });
      const data = await res.json();
      document.getElementById('iapOut').textContent = JSON.stringify(data, null, 2);
      showToast('Đã xác thực gói IAP: ' + productId);
    }

    async function simulateTournament() {
      const res = await fetch('/api/v1/tournament/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'usr_003_challenger', scoreDelta: 150 })
      });
      const data = await res.json();
      document.getElementById('tourOut').textContent = JSON.stringify(data, null, 2);
      showToast('Đã cộng +150 điểm DrawMaster Tournament!');
    }

    function openGameModal(code, title) {
      document.getElementById('modalTitle').textContent = '🎮 Đang chơi: ' + title + ' (' + code + ')';
      document.getElementById('modalFrame').src = '/games/' + encodeURIComponent(code) + '/index.html';
      document.getElementById('gameModal').style.display = 'flex';
    }

    function closeGameModal() {
      document.getElementById('modalFrame').src = 'about:blank';
      document.getElementById('gameModal').style.display = 'none';
    }
  </script>
</body>
</html>`;
}
