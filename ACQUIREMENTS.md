# Technical Acquirements & Verified Patterns (`ACQUIREMENTS.md`)

> **Governance Rule**: Validated engineering patterns that passed all quality and adversarial gates are promoted to `STANDARD` here and must be reused across all modules.

---

## `ACQ-20261016-001` — Reactive Dirty-Map Proxy Persistence Pattern (`nextai_ee/*`)
- **Status**: `STANDARD`
- **Owner**: Agent 1 (ARCHITECT) & Agent 3 (FRONTEND)
- **Context**: High-frequency state mutations (bubble presses, coin increments, timer ticks) can bottleneck UI frame rates if written synchronously to disk on every tap.
- **Pattern**:
  - Maintain an in-memory reactive state store (`StateFlow` in Kotlin Jetpack Compose / ES6 `Proxy` in Web Portal) covering all 60 `NextAiUserModel` attributes under namespace `nextai_ee/<field>`.
  - Mark mutated top-level keys in a thread-safe `dirtyMap` and flush asynchronously every `100ms` (and immediately on lifecycle `onPause` / `visibilitychange`) to local SQLite/SharedPreferences and Backend sync.

---

## `ACQ-20261016-002` — Deterministic Multi-Layer Card Gacha & Pity Engine (`PITY_LIST = [6, 6, 4]`)
- **Status**: `STANDARD`
- **Owner**: Agent 1 (ARCHITECT) & Agent 3 (FRONTEND)
- **Context**: The 90-card collectible album (10 packs $\times$ 9 cards: 6 Normal Quality-1 + 3 Gold Quality-2 per pack) requires exact deterministic mathematical parity.
- **Pattern**:
  1. **First 3 Draws Guarantee**: `totalCardsDrawn < 3` $\rightarrow$ 100% New Card.
  2. **End-of-Album Guarantee**: `remainingDraws <= uncollectedCount + 4` $\rightarrow$ 100% New Card.
  3. **Session Time Window Guarantee**: Crossing `[350, 700, 1000, 1400, Infinity]` seconds guarantees a New Card.
  4. **Hard Pity Counters (`[6, 6, 4]`)**: 6 consecutive duplicates force a New Card; 6 consecutive Quality-1 cards force a Quality-2 Gold Card; 4 off-pack draws focus the active pack.
  5. **Wild Card Minting**: Duplicate Quality-1 grants `+10` tokens, Duplicate Quality-2 grants `+25` tokens; `100` tokens mint 1 `MCard` (Wild Card).

---

## `ACQ-20261016-003` — Self-Healing Port Auto-Discovery (`1000..10000`) & Dual Relational/OLAP SQLite Architecture
- **Status**: `STANDARD`
- **Owner**: Agent 2 (BACKEND) & Agent 10 (DEVOPS)
- **Context**: Requirement #5 & #7 in `VAN-HANH/Task.txt` mandate a TypeScript + Node.js Backend with Relational & OLAP schemas running on an available port in `1000..10000`.
- **Pattern**:
  - Probe preferred port `4173` first; if occupied, scan `1000..10000` using `net.createServer()` until a free port is bound, then write the active port to `Backend/.runtime-port`.
  - Maintain both normalized **Relational OLTP tables** (`toys_and_minigames`, `asset_bundles`, `iap_products`, `sdk_ad_placements`, `collectible_card_packs`, `collectible_cards`, `player_level_curve`, `player_profiles`, `remote_config`) and **OLAP Star-Schema analytical tables** (`dim_date`, `dim_game`, `dim_user_cohort`, `dim_ad_placement`, `fact_telemetry_events`, `fact_level_sessions`, `fact_iap_transactions`, `fact_ad_impressions`, `fact_gacha_draws`).

---

## `ACQ-20261016-004` — Modular Standalone Game Packaging (`CONVERT/games/`) + Unified HTML5 Web Portal (`CONVERT/apps/web/`)
- **Status**: `STANDARD`
- **Owner**: Agent 3 (FRONTEND)
- **Context**: Requirement #9 & #10 in `VAN-HANH/Task.txt` require a dedicated folder aggregating individual games and an HTML5 web game portal aggregating all existing games.
- **Pattern**:
  - Package each of the 48 playable games in `CONVERT/games/<01..48>_<code >/` with `manifest.json`, `index.html`, and `game.js` linked directly to its authentic extracted textures and audio tracks, and mount all 48 games inside both the Android Compose hybrid container and the unified `CONVERT/apps/web/` portal.

---

## `ACQ-20261016-005` — Zero Legacy Brand Leakage & Google AdMob Official Test Key Enforcement
- **Status**: `STANDARD`
- **Owner**: Agent 5 (PAYMENT) & Agent 9 (SECURITY)
- **Context**: Requirements #2, #3, and #4 in `VAN-HANH/Task.txt` require complete removal of legacy brand strings and replacement of all ad keys with official test keys.
- **Pattern**:
  - Automated regex gate scans all files in `CONVERT/` to forbid legacy studio/SDK strings and production AdMob publisher IDs, enforcing `com.nextai.technology.antistress` and Google AdMob Test App ID `ca-app-pub-3940256099942544~3347511713`.

---

## `ACQ-20261104-006` — 100% Cocos Creator 3.6.3 `cfg.paths` + `cfg.packs` Lossless Sprite Extraction & XML/Compose/HTML Redesign Kit Standardization
- **Status**: `STANDARD`
- **Owner**: Agent 11 (DESIGNER) & Agent 3 (FRONTEND)
- **Context**: In Cocos Creator 3.6.3, UI scenes and prefabs (`main-UI2.scene`, `payShopPanel`, `collectionPanel`, `taskPanel`, `profilePanel`) embed many `cc.SpriteFrame` instances directly inside `cfg.packs` (`import/<subDir>/<packId>.json`) without listing them in `cfg.paths`.
- **Pattern**:
  1. Parse both `cfg.paths` (`542` named paths) and all `pData[5]` entries inside `import/*.json` packs (`225` packed prefab sprites) to produce the complete **`768`-sprite lossless PNG library** (`sprite_manifest.json`), automatically unrotating `rotated === true` atlas regions (`90° CCW` during crop).
  2. Bind the exact same extracted PNGs, 9-patch frame metrics, `colors.xml` hex tokens, and `dimens.xml` layout dimensions across Android XML (`res/layout/layout_ui2_*.xml`), Android Jetpack Compose (`NextAiAssetLoader.loadUi2PackedSprite`), and the Designer Redesign Kit (`SOURCE/Redesign/index.html` & `CONVERT/design/index.html`).
