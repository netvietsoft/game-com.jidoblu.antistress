import { queryAll } from './db';
import { ADMOB_TEST_IDS, NEXTAI_BRAND } from './config';

export function renderCmsDashboardHtml(port: number): string {
  const games = queryAll<any>('SELECT * FROM toys_and_minigames ORDER BY play_id ASC');
  const bundles = queryAll<any>('SELECT * FROM asset_bundles ORDER BY bundle_name ASC');
  const packs = queryAll<any>('SELECT * FROM collectible_card_packs ORDER BY sort_order ASC');
  const cards = queryAll<any>('SELECT * FROM collectible_cards ORDER BY card_id ASC');
  const iaps = queryAll<any>('SELECT * FROM iap_products ORDER BY product_id ASC');
  const ads = queryAll<any>('SELECT * FROM sdk_ad_placements ORDER BY id ASC');
  const remoteConfigs = queryAll<any>('SELECT * FROM remote_config_params ORDER BY param_key ASC');

  const olapGameMetrics = queryAll<any>('SELECT * FROM olap_daily_game_metrics');
  const olapAdWaterfall = queryAll<any>('SELECT * FROM olap_ad_waterfall_revenue');
  const olapGachaEconomy = queryAll<any>('SELECT * FROM olap_gacha_card_economy');
  const olapIapFunnel = queryAll<any>('SELECT * FROM olap_iap_vip_funnel');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextAI Antistress CMS & OLAP Dashboard (Port ${port})</title>
  <style>
    :root {
      --bg: #0f172a;
      --panel: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --emerald: #10b981;
      --amber: #f59e0b;
      --purple: #a855f7;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 24px;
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
      margin-bottom: 24px;
    }
    .brand h1 { font-size: 1.5rem; color: var(--accent); }
    .brand p { font-size: 0.875rem; color: var(--muted); }
    .actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .btn {
      display: inline-block;
      padding: 10px 18px;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.9rem;
      transition: opacity 0.2s;
    }
    .btn:hover { opacity: 0.9; }
    .btn-primary { background: var(--accent); color: #0f172a; }
    .btn-success { background: var(--emerald); color: #052e16; }
    .btn-outline { border: 1px solid var(--accent); color: var(--accent); }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .kpi-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    .kpi-card .label { font-size: 0.8rem; color: var(--muted); text-transform: uppercase; }
    .kpi-card .val { font-size: 1.75rem; font-weight: 700; color: var(--accent); margin-top: 4px; }
    .kpi-card .sub { font-size: 0.78rem; color: var(--emerald); margin-top: 2px; }
    section {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
      overflow-x: auto;
    }
    section h2 {
      font-size: 1.15rem;
      color: var(--accent);
      margin-bottom: 14px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.84rem;
    }
    th, td {
      text-align: left;
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
    }
    th { color: var(--muted); font-weight: 600; background: rgba(15, 23, 42, 0.5); }
    code {
      background: rgba(56, 189, 248, 0.12);
      color: var(--accent);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.8rem;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge-ok { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .badge-gold { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
    .olap-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(460px, 1fr));
      gap: 20px;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1>NextAI Antistress Admin CMS & OLAP Warehouse</h1>
      <p>${NEXTAI_BRAND.vendor} &bull; Package: <code>${NEXTAI_BRAND.packageId}</code> &bull; Active Port: <code>${port}</code></p>
    </div>
    <div class="actions">
      <a class="btn btn-primary" href="/web-games">Launch Web Games Portal (/web-games)</a>
      <a class="btn btn-success" href="/games">Browse Standalone Games (/games)</a>
      <a class="btn btn-outline" href="/api/v1/health">Health Check JSON</a>
      <a class="btn btn-outline" href="/api/v1/olap/summary">OLAP Summary JSON</a>
    </div>
  </header>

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

  <div class="olap-grid">
    <section>
      <h2>OLAP View 1: Daily Game Metrics (olap_daily_game_metrics)</h2>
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
      <h2>OLAP View 2: Ad Waterfall Revenue (olap_ad_waterfall_revenue)</h2>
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
      <h2>OLAP View 3: Gacha Card Economy (olap_gacha_card_economy)</h2>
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
      <h2>OLAP View 4: IAP & VIP Funnel (olap_iap_vip_funnel)</h2>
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

  <section>
    <h2>55 Games & Cross-Promo Catalog (toys_and_minigames)</h2>
    <table>
      <thead>
        <tr><th>ID</th><th>Code</th><th>Title (EN)</th><th>Bundle</th><th>Max Levels</th><th>Categories</th><th>Sort</th><th>Unlocked</th><th>Weight</th><th>Play</th></tr>
      </thead>
      <tbody>
        ${games
          .map(
            (g) =>
              `<tr>
                <td>${g.play_id}</td>
                <td><code>${g.code}</code></td>
                <td>${g.title_en}</td>
                <td><code>${g.bundle}</code></td>
                <td>${g.max_levels}</td>
                <td>${g.categories}</td>
                <td>${g.default_sort}</td>
                <td><span class="badge ${g.default_unlocked ? 'badge-ok' : 'badge-gold'}">${g.default_unlocked ? 'YES' : 'LOCKED'}</span></td>
                <td>${g.recommend_weight}</td>
                <td>${g.play_id <= 48 ? `<a href="/games/${g.code}/index.html" style="color:var(--accent)">Play</a>` : 'NextAI Promo'}</td>
              </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>Google AdMob Official Test Placements & NextAI 9-Tier Waterfall (${ads.length} Rows)</h2>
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

  <section>
    <h2>20 In-App Purchase SKUs & Subscriptions (iap_products)</h2>
    <table>
      <thead>
        <tr><th>Product ID</th><th>Billing Type</th><th>Auto Finish</th><th>Discount</th><th>Reward Summary</th><th>Coins</th><th>Cards</th><th>Keys</th><th>Unlocks</th></tr>
      </thead>
      <tbody>
        ${iaps
          .map(
            (i) =>
              `<tr><td><code>${i.product_id}</code></td><td>${i.billing_type}</td><td>${i.auto_finish}</td><td>${i.discount}</td><td>${i.reward_summary}</td><td>${i.coin_amount}</td><td>${i.card_amount}</td><td>${i.key_amount}</td><td>${i.game_unlock_amount}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>18 Remote Config Parameters (remote_config_params)</h2>
    <table>
      <thead>
        <tr><th>Param Key</th><th>Layer</th><th>Description</th><th>Default Value</th></tr>
      </thead>
      <tbody>
        ${remoteConfigs
          .map(
            (rc) =>
              `<tr><td><code>${rc.param_key}</code></td><td><code>${rc.layer}</code></td><td>${rc.description}</td><td><code>${rc.default_value}</code></td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>70 Asset Bundles Inventory (asset_bundles)</h2>
    <table>
      <thead>
        <tr><th>Bundle Name</th><th>Category</th><th>Files</th><th>Size (KB)</th><th>JS Bytes</th><th>Textures</th><th>Audio</th><th>JSON</th><th>Descriptor</th></tr>
      </thead>
      <tbody>
        ${bundles
          .map(
            (b) =>
              `<tr><td><code>${b.bundle_name}</code></td><td>${b.bundle_category}</td><td>${b.file_count}</td><td>${b.total_kb} KB</td><td>${b.js_bytes}</td><td>${b.texture_files}</td><td>${b.audio_files}</td><td>${b.json_files}</td><td><a href="/api/v1/bundles/${b.bundle_name}" style="color:var(--accent)">JSON</a></td></tr>`
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>10 Collectible Card Packs & 90 Cards Summary</h2>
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
</body>
</html>`;
}
