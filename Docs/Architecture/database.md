# Relational (OLTP) & Analytical (OLAP) Database Architecture (`Docs/Architecture/database.md`)

## 1. Dual-Schema SQLite Engine (`data/nextai_antistress_olap.db`)
Powered by `better-sqlite3` with WAL mode enabled (`PRAGMA journal_mode = WAL`) for concurrent transactional writes and sub-millisecond OLAP aggregations.

## 2. Relational OLTP Schema (9 Tables)
1. `toys_and_minigames` (55 rows: `play_id 1..48` playable games + `49..55` NextAI internal discovery items)
2. `asset_bundles` (70 rows: `4,642` files, `63.18 MB`)
3. `iap_products` (20 rows: 15 consumables, 2 VIP subscriptions, 3 ad/coin shop items)
4. `sdk_ad_placements` (23 rows: 100% Google AdMob Official Test IDs + 9-tier eCPM waterfall metadata)
5. `collectible_card_packs` (10 rows: `PUPPET`, `FOOD`, `FURNITURE`, `MARINE_LIFE`, `PLANT`, `CAR`, `ANIMAL`, `PRODUCE`, `GUN`, `BALL`)
6. `collectible_cards` (90 rows: 9 cards per pack, Quality 1 Normal & Quality 2 Gold)
7. `player_level_curve` (60 rows: Levels `1..60` EXP thresholds, Coin rewards, Key rewards)
8. `player_profiles` (Stores serialized 60-field `NextAiUserModel` JSON state, Coins, Keys, VIP expiry, and recommend weights)
9. `remote_config` (31 remote configuration parameters)

## 3. Analytical OLAP Star Schema (4 Dimension Tables + 5 Fact Tables)
- **Dimensions**:
  - `dim_date` (`date_key`, `full_date`, `day_of_week`, `month`, `quarter`, `year`)
  - `dim_game` (`game_key`, `play_id`, `code`, `title_en`, `primary_category`, `bundle`, `max_levels`)
  - `dim_user_cohort` (`cohort_key`, `cohort_name`, `device_tier`, `country_code`, `is_vip`)
  - `dim_ad_placement` (`placement_key`, `placement_id`, `ad_format`, `test_ad_unit_id`, `ecpm_floor`)
- **Facts**:
  - `fact_telemetry_events` (Ingests all 11 event types: `level`, `Load`, `game_error`, `in_app_product`, `UE`, `Res`, `JS_DEBUG`, `DownAssets`, `card`, `peripheral`, `pad`)
  - `fact_level_sessions` (Tracks play duration, level win/loss, score/press count, and dynamic weight delta)
  - `fact_iap_transactions` (Tracks sandbox & verified SKU purchases, revenue USD, and coin/key grants)
  - `fact_ad_impressions` (Tracks test ad impressions, waterfall tier matched, and rewarded completions)
  - `fact_gacha_draws` (Tracks card draw outcomes, pity state `[p0, p1, p2]`, duplicate token conversion, and WildCard minting)
