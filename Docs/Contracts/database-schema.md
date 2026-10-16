# Relational (OLTP) & Star-Schema (OLAP) Database Contract (`Docs/Contracts/database-schema.md`)

## 1. Relational OLTP Tables (9 Tables)
```sql
CREATE TABLE IF NOT EXISTS toys_and_minigames (
  play_id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_cn TEXT NOT NULL,
  bundle TEXT NOT NULL,
  default_unlocked INTEGER NOT NULL DEFAULT 0,
  default_sort INTEGER NOT NULL,
  max_levels INTEGER NOT NULL DEFAULT 1,
  record_type TEXT NOT NULL,
  categories TEXT NOT NULL,
  unlock_key_cost INTEGER NOT NULL DEFAULT 3
);

CREATE TABLE IF NOT EXISTS asset_bundles (
  bundle_name TEXT PRIMARY KEY,
  bundle_category TEXT NOT NULL,
  file_count INTEGER NOT NULL,
  total_bytes INTEGER NOT NULL,
  total_kb REAL NOT NULL,
  js_bytes INTEGER NOT NULL,
  texture_files INTEGER NOT NULL,
  audio_files INTEGER NOT NULL,
  json_files INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS iap_products (
  sku TEXT PRIMARY KEY,
  product_type TEXT NOT NULL,
  title TEXT NOT NULL,
  price_usd REAL NOT NULL,
  coins_granted INTEGER NOT NULL DEFAULT 0,
  keys_granted INTEGER NOT NULL DEFAULT 0,
  cards_granted INTEGER NOT NULL DEFAULT 0,
  removes_ads INTEGER NOT NULL DEFAULT 0,
  unlocks_all_games INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sdk_ad_placements (
  placement_id TEXT PRIMARY KEY,
  network TEXT NOT NULL,
  ad_format TEXT NOT NULL,
  ad_unit_id TEXT NOT NULL,
  ecpm_tier INTEGER NOT NULL DEFAULT 0,
  ecpm_floor REAL NOT NULL DEFAULT 0.0,
  is_test_key INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS collectible_card_packs (
  pack_id INTEGER PRIMARY KEY,
  pack_code TEXT NOT NULL UNIQUE,
  pack_name_en TEXT NOT NULL,
  shadow_color_hex TEXT NOT NULL,
  unlock_games_required INTEGER NOT NULL,
  card_count INTEGER NOT NULL DEFAULT 9
);

CREATE TABLE IF NOT EXISTS collectible_cards (
  card_id INTEGER PRIMARY KEY,
  pack_id INTEGER NOT NULL,
  card_index_in_pack INTEGER NOT NULL,
  card_name_en TEXT NOT NULL,
  quality INTEGER NOT NULL CHECK (quality IN (1, 2)),
  duplicate_tokens INTEGER NOT NULL,
  FOREIGN KEY (pack_id) REFERENCES collectible_card_packs(pack_id)
);

CREATE TABLE IF NOT EXISTS player_level_curve (
  level INTEGER PRIMARY KEY,
  exp_required INTEGER NOT NULL,
  reward_coins INTEGER NOT NULL,
  reward_keys INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS player_profiles (
  user_id TEXT PRIMARY KEY,
  cohort_name TEXT NOT NULL DEFAULT 'normal_casual',
  level INTEGER NOT NULL DEFAULT 1,
  exp INTEGER NOT NULL DEFAULT 0,
  coins INTEGER NOT NULL DEFAULT 160,
  keys INTEGER NOT NULL DEFAULT 0,
  wild_card_tokens INTEGER NOT NULL DEFAULT 0,
  wild_cards INTEGER NOT NULL DEFAULT 0,
  pay_for_no_ad INTEGER NOT NULL DEFAULT 0,
  vip_expire_utc INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS remote_config (
  config_key TEXT PRIMARY KEY,
  config_value TEXT NOT NULL,
  value_type TEXT NOT NULL,
  description TEXT NOT NULL
);
```

## 2. Analytical OLAP Star-Schema Tables (4 Dimensions + 5 Facts)
```sql
CREATE TABLE IF NOT EXISTS dim_date (
  date_key INTEGER PRIMARY KEY,
  full_date TEXT NOT NULL UNIQUE,
  day_of_week INTEGER NOT NULL,
  month INTEGER NOT NULL,
  quarter INTEGER NOT NULL,
  year INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dim_game (
  game_key INTEGER PRIMARY KEY,
  play_id INTEGER NOT NULL UNIQUE,
  code TEXT NOT NULL,
  title_en TEXT NOT NULL,
  primary_category TEXT NOT NULL,
  bundle TEXT NOT NULL,
  max_levels INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dim_user_cohort (
  cohort_key INTEGER PRIMARY KEY AUTOINCREMENT,
  cohort_name TEXT NOT NULL UNIQUE,
  device_tier INTEGER NOT NULL,
  country_code TEXT NOT NULL,
  is_vip INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dim_ad_placement (
  placement_key INTEGER PRIMARY KEY AUTOINCREMENT,
  placement_id TEXT NOT NULL UNIQUE,
  ad_format TEXT NOT NULL,
  test_ad_unit_id TEXT NOT NULL,
  ecpm_floor REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS fact_telemetry_events (
  event_id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  game_play_id INTEGER,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fact_level_sessions (
  session_id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key INTEGER NOT NULL,
  game_key INTEGER NOT NULL,
  cohort_key INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  level_number INTEGER NOT NULL,
  is_win INTEGER NOT NULL,
  duration_sec INTEGER NOT NULL,
  score_or_presses INTEGER NOT NULL,
  recommend_weight_delta REAL NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fact_iap_transactions (
  tx_id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key INTEGER NOT NULL,
  cohort_key INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  price_usd REAL NOT NULL,
  is_sandbox INTEGER NOT NULL DEFAULT 1,
  verified_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fact_ad_impressions (
  impression_id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key INTEGER NOT NULL,
  placement_key INTEGER NOT NULL,
  cohort_key INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  ad_format TEXT NOT NULL,
  ecpm_tier INTEGER NOT NULL,
  reward_granted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fact_gacha_draws (
  draw_id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_key INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  draw_source TEXT NOT NULL,
  card_id INTEGER NOT NULL,
  pack_id INTEGER NOT NULL,
  quality INTEGER NOT NULL,
  is_new_card INTEGER NOT NULL,
  tokens_granted INTEGER NOT NULL,
  pity_new_counter INTEGER NOT NULL,
  pity_gold_counter INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
```
