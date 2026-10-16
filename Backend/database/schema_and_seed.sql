-- ============================================================================
-- NextAI Antistress Simulator (com.nextai.technology.antistress v5.4.0)
-- Engine: NextAI Hybrid Engine | SDK: NextAI Core SDK 5.4.0
-- SQLite OLTP Relational Schema, OLAP Star-Schema & 4 Analytical Views
-- ============================================================================
PRAGMA foreign_keys = ON;

DROP VIEW IF EXISTS olap_iap_vip_funnel;
DROP VIEW IF EXISTS olap_gacha_card_economy;
DROP VIEW IF EXISTS olap_ad_waterfall_revenue;
DROP VIEW IF EXISTS olap_daily_game_metrics;

DROP TABLE IF EXISTS fact_gacha_draws;
DROP TABLE IF EXISTS fact_ad_impressions;
DROP TABLE IF EXISTS fact_iap_transactions;
DROP TABLE IF EXISTS fact_level_sessions;
DROP TABLE IF EXISTS fact_telemetry_events;
DROP TABLE IF EXISTS dim_ad_placement;
DROP TABLE IF EXISTS dim_user_cohort;
DROP TABLE IF EXISTS dim_game;
DROP TABLE IF EXISTS dim_date;

DROP TABLE IF EXISTS iap_transactions;
DROP TABLE IF EXISTS telemetry_events;
DROP TABLE IF EXISTS remote_config_params;
DROP TABLE IF EXISTS simulated_player_profiles;
DROP TABLE IF EXISTS collectible_cards;
DROP TABLE IF EXISTS collectible_card_packs;
DROP TABLE IF EXISTS player_level_curve;
DROP TABLE IF EXISTS sdk_ad_placements;
DROP TABLE IF EXISTS iap_products;
DROP TABLE IF EXISTS asset_bundles;
DROP TABLE IF EXISTS toys_and_minigames;

CREATE TABLE toys_and_minigames (
    play_id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    title_en TEXT NOT NULL,
    title_cn TEXT NOT NULL,
    bundle TEXT NOT NULL,
    max_levels INTEGER NOT NULL,
    categories TEXT NOT NULL,
    record_type TEXT NOT NULL,
    default_sort INTEGER NOT NULL,
    default_unlocked INTEGER NOT NULL,
    recommend_weight REAL NOT NULL DEFAULT 10.0
);

CREATE TABLE asset_bundles (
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

CREATE TABLE iap_products (
    product_id TEXT PRIMARY KEY,
    billing_type TEXT NOT NULL,
    auto_finish TEXT NOT NULL,
    discount REAL NOT NULL,
    reward_summary TEXT NOT NULL,
    coin_amount INTEGER NOT NULL,
    card_amount INTEGER NOT NULL,
    key_amount INTEGER NOT NULL,
    game_unlock_amount INTEGER NOT NULL
);

CREATE TABLE sdk_ad_placements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    key_type TEXT NOT NULL,
    key_name TEXT NOT NULL,
    key_value TEXT NOT NULL,
    source_location TEXT NOT NULL,
    simulated_impressions INTEGER NOT NULL DEFAULT 1000,
    simulated_ecpm REAL NOT NULL DEFAULT 5.0
);

CREATE TABLE collectible_card_packs (
    pack_id INTEGER PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    pack_code TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_cn TEXT NOT NULL,
    shadow_color TEXT NOT NULL,
    unlock_games_needed INTEGER NOT NULL,
    card_limit_threshold INTEGER NOT NULL,
    card_count INTEGER NOT NULL
);

CREATE TABLE collectible_cards (
    card_id INTEGER PRIMARY KEY,
    pack_id INTEGER NOT NULL REFERENCES collectible_card_packs(pack_id),
    icon_name TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_cn TEXT NOT NULL,
    quality INTEGER NOT NULL,
    duplicate_wild_tokens INTEGER NOT NULL
);

CREATE TABLE player_level_curve (
    level_id INTEGER PRIMARY KEY,
    exp_needed INTEGER NOT NULL,
    coin_reward INTEGER NOT NULL,
    key_reward INTEGER NOT NULL
);

CREATE TABLE simulated_player_profiles (
    user_id TEXT PRIMARY KEY,
    cohort TEXT NOT NULL,
    personal_type TEXT NOT NULL,
    login_day INTEGER NOT NULL,
    online_minutes INTEGER NOT NULL,
    player_level INTEGER NOT NULL,
    coins INTEGER NOT NULL,
    keys INTEGER NOT NULL,
    unlocked_games_count INTEGER NOT NULL,
    collected_cards_count INTEGER NOT NULL,
    wild_card_tokens INTEGER NOT NULL,
    is_vip_weekly INTEGER NOT NULL,
    pay_for_no_ad INTEGER NOT NULL,
    draw_master_rank INTEGER NOT NULL
);

CREATE TABLE remote_config_params (
    param_key TEXT PRIMARY KEY,
    layer TEXT NOT NULL,
    description TEXT NOT NULL,
    default_value TEXT NOT NULL
);

CREATE TABLE telemetry_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    game_code TEXT,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE iap_transactions (
    tx_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    product_id TEXT NOT NULL REFERENCES iap_products(product_id),
    billing_type TEXT NOT NULL,
    receipt_token TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    coins_granted INTEGER NOT NULL,
    cards_granted INTEGER NOT NULL,
    keys_granted INTEGER NOT NULL,
    games_unlocked INTEGER NOT NULL,
    verified_at TEXT NOT NULL
);

-- ============================================================================
-- OLAP Star-Schema Tables (4 Dimensions + 5 Facts)
-- ============================================================================
CREATE TABLE dim_date (
    date_key INTEGER PRIMARY KEY,
    full_date TEXT NOT NULL UNIQUE,
    day_of_week INTEGER NOT NULL,
    month INTEGER NOT NULL,
    quarter INTEGER NOT NULL,
    year INTEGER NOT NULL
);

CREATE TABLE dim_game (
    game_key INTEGER PRIMARY KEY,
    play_id INTEGER NOT NULL UNIQUE,
    code TEXT NOT NULL,
    title_en TEXT NOT NULL,
    primary_category TEXT NOT NULL,
    bundle TEXT NOT NULL,
    max_levels INTEGER NOT NULL
);

CREATE TABLE dim_user_cohort (
    cohort_key INTEGER PRIMARY KEY AUTOINCREMENT,
    cohort_name TEXT NOT NULL UNIQUE,
    device_tier INTEGER NOT NULL,
    country_code TEXT NOT NULL,
    is_vip INTEGER NOT NULL
);

CREATE TABLE dim_ad_placement (
    placement_key INTEGER PRIMARY KEY AUTOINCREMENT,
    placement_id TEXT NOT NULL UNIQUE,
    ad_format TEXT NOT NULL,
    test_ad_unit_id TEXT NOT NULL,
    ecpm_floor REAL NOT NULL
);

CREATE TABLE fact_telemetry_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    date_key INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    game_play_id INTEGER,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE fact_level_sessions (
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

CREATE TABLE fact_iap_transactions (
    tx_id INTEGER PRIMARY KEY AUTOINCREMENT,
    date_key INTEGER NOT NULL,
    cohort_key INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    sku TEXT NOT NULL,
    price_usd REAL NOT NULL,
    is_sandbox INTEGER NOT NULL DEFAULT 1,
    verified_at TEXT NOT NULL
);

CREATE TABLE fact_ad_impressions (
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

CREATE TABLE fact_gacha_draws (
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

BEGIN TRANSACTION;

-- 55 Catalog Items (48 Playable Toys/Mini-games + 7 NextAI Discovery Cross-Promo Entries)
INSERT INTO toys_and_minigames (play_id, code, title_en, title_cn, bundle, max_levels, categories, record_type, default_sort, default_unlocked) VALUES
(1, 'thinkingChess', 'Push Pop Toys', '指压泡泡', 'thinkingChess_0..13', 100, 'Antistress|Ball|Press', 'press_count', 2, 1),
(2, 'tictactoe', 'TicTacToe', '井字棋', 'tictactoe', 300, 'Challenge|Battle', 'win_lose', 13, 0),
(3, 'drawMatchMan', 'Stickman Trip', '画线火柴人', 'matchman', 101, 'Lv|DrawLine|Medium', 'level', 11, 0),
(4, 'musicLaunchpad', 'Tuning Disk', '音乐打击器', 'musicDisc', 1, 'Antistress|Music', 'piece_count', 27, 0),
(5, 'colorDrawLink', 'Color Matching', '颜色配对', 'colorDrawLink', 61, 'Lv|DrawLine|Manipulate|Color', 'level', 22, 0),
(6, 'carDrawLine', 'Racing Trip', '画线汽车', 'carDrawLine', 70, 'Lv|DrawLine|Medium', 'level', 3, 1),
(7, 'slideBall', 'Slide Ball', '滑动球球', 'slideBall', 100, 'Lv|Ball|Medium', 'level', 7, 1),
(8, 'suspectPortrait', 'Looking Suspects', '寻找嫌疑犯', 'suspect', 1, 'Challenge|Cops', 'catch_count', 12, 0),
(9, 'pilePancakes', 'Stacked Pizzas', '披萨塔', 'flodCake', 1, 'Challenge|Manipulate|HighScore', 'high_score', 15, 0),
(10, 'bubblePlastic', 'Bubble Wrap', '按压泡泡膜', 'bubblePlastic', 61, 'Antistress|Simulation|Press', 'press_count', 24, 0),
(11, 'friedEggs', 'Fried Eggs', '煎蛋', 'friedEggs', 1, 'Challenge|Antistress|Manipulate|Simulation', 'success_count', 30, 0),
(12, 'hexaSort', 'Hexa Sort', '六边形消除', 'hexaSort', 40, 'Lv|Eliminate|Medium', 'level', 16, 0),
(13, 'blockBlast', 'Block Blast', '方块消除', 'blockBlast', 1, 'Challenge|Eliminate|HighScore', 'high_score', 17, 0),
(14, 'matching3D', 'Matching 3D', '3D消消消', 'matching3D', 49, 'Lv|Antistress|Eliminate', 'level', 99, 0),
(15, 'cutRadish', 'Cut Radish', '切萝卜', 'cutRadish', 1, 'Antistress|Broken|Simulation', 'press_count', 9, 0),
(16, 'rockSugarGourd', 'Rock Sugar Gourd', '抠糖饼', 'rockSugarGourd', 1, 'Challenge|Simulation|Manipulate', 'win_count', 10, 0),
(17, 'azBallRun', '2048 BallRun', '2048球球跑酷', 'webView', 100, 'WebView|Lv', 'level', 99, 0),
(18, 'bulbBreak', 'Bulb Breaker', '灯泡爆破者', 'bulbBreak', 200, 'Antistress|Simulation|Broken', 'break_count', 20, 0),
(19, 'pocketWatch', 'Pocket Watch', '催眠怀表', 'pocketWatch', 1, 'Antistress|Simulation|Release', 'time_seconds', 38, 0),
(20, 'ironBlock', 'Iron Block', '重力方块', 'feCube', 1, 'Antistress|Simulation|Release', 'time_seconds', 39, 0),
(21, 'razor', 'Razor', '剃须刀', 'razor', 1, 'Antistress|Simulation|Release', 'time_seconds', 33, 0),
(22, 'fingerSpinner', 'Finger Spinner', '指尖陀螺', 'fingerSpinner', 1, 'Antistress|Simulation|Release', 'time_seconds', 37, 0),
(23, 'switchLamp', 'Switch Lamp', '开关', 'switchLamp', 1, 'Antistress|Simulation|Release', 'switch_count', 34, 0),
(24, 'bubbleGun', 'Bubble Gun', '泡泡枪', 'bubbleGun', 1, 'Antistress|Simulation|Release', 'time_seconds', 40, 0),
(25, 'pickPetals', 'Pick Petals', '摘花瓣', 'pickPetals', 1, 'Antistress|Challenge|Broken|Release', 'play_count', 35, 0),
(26, 'pingpongToCup', 'Throw Ball', '投中小球', 'pingpongToCup', 20, 'Lv|Challenge|Ball|Manipulate|ShootOff', 'level', 28, 0),
(27, 'appleSnake', 'Liquid Cat', '液体的猫', 'appleSnake', 65, 'Lv|Brainstorm|Animal', 'level', 21, 0),
(28, 'policeGame', 'Police Game', '警匪游戏', 'policeGame', 20, 'Lv|Brainstorm|Cops', 'catch_count', 26, 0),
(29, 'hydraulicPress', 'Hydraulic Press', '液压机', 'hydraulicPress', 1, 'Antistress|Simulation|Broken', 'broken_count', 19, 0),
(30, 'tooth', 'Tooth', '咬手指', 'tooth', 1, 'Antistress|Simulation|Toys', 'press_count', 4, 1),
(31, 'electricSaw', 'Electric Saw', '电锯', 'electricSaw', 1, 'Antistress|Broken|Simulation', 'broken_count', 99, 0),
(32, 'reverse', 'Reverse', '逆鳞', 'reverse', 1, 'Antistress|Simulation|Release', 'time_seconds', 41, 0),
(33, 'mazeRuler', 'Maze', '迷宫', 'mazeRuler', 25, 'Lv|Manipulate|Simulation', 'level', 25, 0),
(34, 'piano', 'Piano', '钢琴', 'piano', 1, 'Antistress|Music|Simulation', 'time_seconds', 31, 0),
(35, 'crossRiver', 'Cross River', '过河高手', 'crossRiver', 2, 'Challenge|Brainstorm', 'level', 32, 0),
(36, 'phoneGlass', 'Mobile Screen', '手机屏幕', 'phoneGlass', 1, 'Antistress|Simulation|Broken', 'broken_screens', 29, 0),
(37, 'billiards', 'Billiards', '台球', 'billiards', 68, 'Lv|Ball|Manipulate|ShootOff', 'level', 14, 0),
(38, 'crushBall', 'Crush Balls', '粉碎球球', 'crushBall', 25, 'Lv|Ball|ShootOff|Broken', 'level', 23, 0),
(39, 'haircut', 'Hair Cut', '理发', 'haircut', 1, 'Antistress|Simulation|Manipulate', 'win_count', 99, 0),
(40, 'manicure', 'Manicure', '美甲', 'manicure', 1, 'Antistress|Simulation', 'win_count', 99, 0),
(41, 'hammerTheNails', 'Hammer The Nails', '钉钉子', 'hammerTheNails', 1, 'Antistress|Simulation|Press', 'press_count', 36, 0),
(42, 'saveDoge', 'Save Doge', '拯救神烦狗', 'saveDoge', 163, 'Lv|DrawLine|Medium|Animal', 'level', 1, 1),
(43, 'dart', 'Dart', '飞镖', 'dart', 1, 'Antistress|Simulation|ShootOff|Challenge', 'win_count', 8, 1),
(44, 'findAnimals', 'Find Animals', '找动物', 'findAnimals', 20, 'Lv|Brainstorm|Animal', 'level', 5, 1),
(45, 'drawLineToilet', 'Draw Line Toilet', '画线找厕所', 'drawLineToilet', 30, 'Lv|DrawLine', 'level', 6, 1),
(46, 'cutRoadToilet', 'Cut Road Toilet', '切路找厕所', 'none', 1, 'Lv', 'level', 99, 0),
(47, 'detectivePuzzle', 'Detective Puzzle', '小侦探', 'detectivePuzzle', 36, 'Lv|Release', 'level', 18, 0),
(48, 'gunSimulator', 'Gun Simulator', '枪支模拟', 'gunSimulator', 1, 'Antistress|Simulation|ShootOff', 'win_count', 42, 0),
(49, 'app_vehicle', 'NextAI Vehicle Masters 3D', '交叉推广:驾驶3D', 'com.nextai.global.vehicle3d', 1, 'AppStore', 'cross_promo', 44, 1),
(50, 'app_brain2', 'NextAI Brain Puzzles Offline', '交叉推广:脑洞合集', 'com.nextai.solution.brainpuzzle', 1, 'AppStore', 'cross_promo', 43, 1),
(51, 'app_makeup', 'NextAI Fashion Makeover', '交叉推广:美妆', 'com.nextai.technology.makeup', 1, 'AppStore', 'cross_promo', 99, 1),
(52, 'app_drawing', 'NextAI Drawing Line', '交叉推广:一笔画', 'com.nextai.global.drawline', 1, 'AppStore', 'cross_promo', 47, 1),
(53, 'app_vehicle2', 'NextAI Driving Simulator 3D', '交叉推广:模拟驾驶2', 'com.nextai.solution.driving3d', 1, 'AppStore', 'cross_promo', 45, 1),
(54, 'app_tictactoe', 'NextAI Tic Tac Toe Arena', '交叉推广:井字棋', 'com.nextai.technology.tictactoe', 1, 'AppStore', 'cross_promo', 46, 1),
(55, 'app_castledefense', 'NextAI Castle Defense', '交叉推广:城堡防卫', 'com.nextai.global.castledefense', 1, 'AppStore', 'cross_promo', 99, 1);

-- 70 Asset Bundles
INSERT INTO asset_bundles VALUES ('appleSnake', 'SubBundle_ToyMinigame', 57, 635117, 620.23, 37707, 13, 12, 29);
INSERT INTO asset_bundles VALUES ('audio', 'Core_UI_System', 22, 146874, 143.43, 606, 0, 10, 11);
INSERT INTO asset_bundles VALUES ('basketBattle', 'SubBundle_ToyMinigame', 71, 962698, 940.13, 46083, 24, 7, 30);
INSERT INTO asset_bundles VALUES ('billiards', 'SubBundle_ToyMinigame', 25, 143425, 140.06, 12935, 7, 4, 13);
INSERT INTO asset_bundles VALUES ('blockBlast', 'SubBundle_ToyMinigame', 210, 1223368, 1194.7, 49544, 67, 24, 96);
INSERT INTO asset_bundles VALUES ('bubbleGun', 'SubBundle_ToyMinigame', 7, 61581, 60.14, 2915, 2, 1, 2);
INSERT INTO asset_bundles VALUES ('bubblePlastic', 'SubBundle_ToyMinigame', 70, 1071603, 1046.49, 4764, 1, 1, 67);
INSERT INTO asset_bundles VALUES ('bulbBreak', 'SubBundle_ToyMinigame', 211, 2527243, 2468.01, 4813, 1, 3, 206);
INSERT INTO asset_bundles VALUES ('carDrawLine', 'SubBundle_ToyMinigame', 10, 170219, 166.23, 16668, 1, 2, 4);
INSERT INTO asset_bundles VALUES ('cn', 'Core_UI_System', 2, 803, 0.78, 597, 0, 0, 1);
INSERT INTO asset_bundles VALUES ('colorDrawLink', 'SubBundle_ToyMinigame', 17, 293611, 286.73, 15922, 10, 2, 3);
INSERT INTO asset_bundles VALUES ('crossRiver', 'SubBundle_ToyMinigame', 12, 144561, 141.17, 12633, 3, 1, 7);
INSERT INTO asset_bundles VALUES ('crushBall', 'SubBundle_ToyMinigame', 46, 1221167, 1192.55, 9632, 1, 8, 34);
INSERT INTO asset_bundles VALUES ('cutRadish', 'SubBundle_ToyMinigame', 52, 1026885, 1002.82, 12662, 18, 1, 31);
INSERT INTO asset_bundles VALUES ('dart', 'SubBundle_ToyMinigame', 48, 601555, 587.46, 12302, 12, 5, 25);
INSERT INTO asset_bundles VALUES ('detectivePuzzle', 'SubBundle_ToyMinigame', 57, 2495388, 2436.9, 19336, 22, 10, 22);
INSERT INTO asset_bundles VALUES ('drawLineToilet', 'SubBundle_ToyMinigame', 163, 1699816, 1659.98, 81716, 89, 8, 65);
INSERT INTO asset_bundles VALUES ('electricSaw', 'SubBundle_ToyMinigame', 2, 839, 0.82, 624, 0, 0, 1);
INSERT INTO asset_bundles VALUES ('en', 'Core_UI_System', 2, 803, 0.78, 597, 0, 0, 1);
INSERT INTO asset_bundles VALUES ('feCube', 'SubBundle_ToyMinigame', 10, 40452, 39.5, 4163, 1, 1, 7);
INSERT INTO asset_bundles VALUES ('findAnimals', 'SubBundle_ToyMinigame', 194, 1849405, 1806.06, 31996, 64, 9, 110);
INSERT INTO asset_bundles VALUES ('fingerSpinner', 'SubBundle_ToyMinigame', 5, 60238, 58.83, 3853, 1, 1, 2);
INSERT INTO asset_bundles VALUES ('flodCake', 'SubBundle_ToyMinigame', 11, 70927, 69.26, 10026, 1, 2, 7);
INSERT INTO asset_bundles VALUES ('friedEggs', 'SubBundle_ToyMinigame', 11, 286980, 280.25, 6978, 2, 4, 3);
INSERT INTO asset_bundles VALUES ('gameEditor', 'Core_UI_System', 170, 4724205, 4613.48, 210881, 114, 0, 43);
INSERT INTO asset_bundles VALUES ('gunSimulator', 'SubBundle_ToyMinigame', 97, 611623, 597.29, 9721, 23, 15, 48);
INSERT INTO asset_bundles VALUES ('haircut', 'SubBundle_ToyMinigame', 305, 2041758, 1993.9, 20346, 142, 5, 148);
INSERT INTO asset_bundles VALUES ('hammerTheNails', 'SubBundle_ToyMinigame', 36, 146496, 143.06, 11146, 12, 4, 14);
INSERT INTO asset_bundles VALUES ('hexaSort', 'SubBundle_ToyMinigame', 117, 2022862, 1975.45, 61266, 17, 13, 72);
INSERT INTO asset_bundles VALUES ('hydraulicPress', 'SubBundle_ToyMinigame', 55, 683944, 667.91, 15797, 8, 12, 27);
INSERT INTO asset_bundles VALUES ('internal', 'Core_UI_System', 3, 1251580, 1222.25, 615, 0, 0, 2);
INSERT INTO asset_bundles VALUES ('main', 'Core_UI_System', 18, 1237330, 1208.33, 520391, 2, 0, 10);
INSERT INTO asset_bundles VALUES ('manicure', 'SubBundle_ToyMinigame', 2, 827, 0.81, 615, 0, 0, 1);
INSERT INTO asset_bundles VALUES ('matching3D', 'SubBundle_ToyMinigame', 463, 5283285, 5159.46, 90557, 18, 6, 232);
INSERT INTO asset_bundles VALUES ('matchman', 'SubBundle_ToyMinigame', 184, 2378310, 2322.57, 50068, 155, 9, 9);
INSERT INTO asset_bundles VALUES ('mazeRuler', 'SubBundle_ToyMinigame', 42, 406540, 397.01, 6359, 3, 1, 34);
INSERT INTO asset_bundles VALUES ('musicDisc', 'SubBundle_ToyMinigame', 200, 3060113, 2988.39, 8949, 6, 91, 100);
INSERT INTO asset_bundles VALUES ('parkingJam', 'SubBundle_ToyMinigame', 48, 918351, 896.83, 8736, 18, 0, 28);
INSERT INTO asset_bundles VALUES ('phoneGlass', 'SubBundle_ToyMinigame', 16, 367772, 359.15, 3967, 5, 2, 7);
INSERT INTO asset_bundles VALUES ('piano', 'SubBundle_ToyMinigame', 34, 245098, 239.35, 4064, 3, 12, 18);
INSERT INTO asset_bundles VALUES ('pickPetals', 'SubBundle_ToyMinigame', 7, 80558, 78.67, 4303, 1, 1, 3);
INSERT INTO asset_bundles VALUES ('pingpongToCup', 'SubBundle_ToyMinigame', 10, 58348, 56.98, 6437, 1, 1, 7);
INSERT INTO asset_bundles VALUES ('pocketWatch', 'SubBundle_ToyMinigame', 11, 49476, 48.32, 2733, 1, 1, 5);
INSERT INTO asset_bundles VALUES ('policeGame', 'SubBundle_ToyMinigame', 35, 353296, 345.02, 13168, 2, 1, 30);
INSERT INTO asset_bundles VALUES ('razor', 'SubBundle_ToyMinigame', 7, 45212, 44.15, 3192, 1, 1, 3);
INSERT INTO asset_bundles VALUES ('resources', 'Core_UI_System', 35, 384342, 375.33, 618, 9, 0, 25);
INSERT INTO asset_bundles VALUES ('reverse', 'SubBundle_ToyMinigame', 9, 55631, 54.33, 6600, 1, 1, 6);
INSERT INTO asset_bundles VALUES ('rockSugarGourd', 'SubBundle_ToyMinigame', 53, 1025927, 1001.88, 12036, 17, 0, 35);
INSERT INTO asset_bundles VALUES ('saveDoge', 'SubBundle_ToyMinigame', 247, 2539176, 2479.66, 234821, 92, 11, 121);
INSERT INTO asset_bundles VALUES ('slideBall', 'SubBundle_ToyMinigame', 54, 252243, 246.33, 27560, 8, 4, 31);
INSERT INTO asset_bundles VALUES ('suspect', 'SubBundle_ToyMinigame', 21, 269109, 262.8, 5649, 6, 3, 10);
INSERT INTO asset_bundles VALUES ('switchLamp', 'SubBundle_ToyMinigame', 6, 92932, 90.75, 3263, 2, 1, 2);
INSERT INTO asset_bundles VALUES ('thinkingChess_0', 'SubBundle_PushPopLevels', 48, 1238664, 1209.63, 6238, 35, 9, 2);
INSERT INTO asset_bundles VALUES ('thinkingChess_1', 'SubBundle_PushPopLevels', 39, 482713, 471.4, 636, 29, 0, 9);
INSERT INTO asset_bundles VALUES ('thinkingChess_10', 'SubBundle_PushPopLevels', 66, 725563, 708.56, 639, 52, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_11', 'SubBundle_PushPopLevels', 59, 541698, 529, 639, 45, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_12', 'SubBundle_PushPopLevels', 79, 709288, 692.66, 639, 65, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_13', 'SubBundle_PushPopLevels', 68, 703971, 687.47, 639, 54, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_2', 'SubBundle_PushPopLevels', 23, 581627, 568, 636, 10, 0, 12);
INSERT INTO asset_bundles VALUES ('thinkingChess_3', 'SubBundle_PushPopLevels', 25, 753618, 735.96, 636, 10, 0, 14);
INSERT INTO asset_bundles VALUES ('thinkingChess_4', 'SubBundle_PushPopLevels', 24, 576431, 562.92, 636, 10, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_5', 'SubBundle_PushPopLevels', 25, 619173, 604.66, 636, 10, 0, 14);
INSERT INTO asset_bundles VALUES ('thinkingChess_6', 'SubBundle_PushPopLevels', 25, 739589, 722.25, 636, 10, 0, 14);
INSERT INTO asset_bundles VALUES ('thinkingChess_7', 'SubBundle_PushPopLevels', 24, 734079, 716.87, 636, 10, 0, 13);
INSERT INTO asset_bundles VALUES ('thinkingChess_8', 'SubBundle_PushPopLevels', 26, 500988, 489.25, 636, 13, 0, 12);
INSERT INTO asset_bundles VALUES ('thinkingChess_9', 'SubBundle_PushPopLevels', 63, 744793, 727.34, 636, 49, 0, 13);
INSERT INTO asset_bundles VALUES ('tictactoe', 'SubBundle_ToyMinigame', 9, 349204, 341.02, 23902, 2, 2, 3);
INSERT INTO asset_bundles VALUES ('tooth', 'SubBundle_ToyMinigame', 23, 528616, 516.23, 6285, 7, 2, 13);
INSERT INTO asset_bundles VALUES ('UI_2', 'Core_UI_System', 391, 7579677, 7402.03, 343962, 147, 18, 191);
INSERT INTO asset_bundles VALUES ('UI2_collection', 'Core_UI_System', 25, 812243, 793.21, 633, 10, 0, 14);

-- 20 IAP SKUs
INSERT INTO iap_products VALUES ('iap.no_popup_ad', 'consumable', 'true', 1, 'Remove Popup/Interstitial/Banner Ads', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.coins_a', 'consumable', 'true', 0.9, '2,000 Coins (BASE_COIN 100 * POW 20)', 2000, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.coins_b', 'consumable', 'true', 0.75, '4,000 Coins (BASE_COIN 100 * POW 40)', 4000, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.coins_c', 'consumable', 'true', 0.6, '14,800 Coins (BASE_COIN 100 * POW 148)', 14800, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.card_a', 'consumable', 'true', 1, '4 Collectible Cards', 0, 4, 0, 0);
INSERT INTO iap_products VALUES ('iap.res_pack', 'consumable', 'true', 1, 'Starter Bundle: No Popup Ads + 20 Keys + 1,000 Coins', 1000, 0, 20, 0);
INSERT INTO iap_products VALUES ('iap.game_a', 'consumable', 'true', 1, 'Unlock 10 Toys/Mini-games Pack', 0, 0, 0, 10);
INSERT INTO iap_products VALUES ('iap.game_b', 'consumable', 'true', 1, 'Unlock 5 Toys/Mini-games Pack', 0, 0, 0, 5);
INSERT INTO iap_products VALUES ('iap.game_pack', 'consumable', 'true', 1, 'Legacy Game Pack Unlock', 0, 0, 0, 10);
INSERT INTO iap_products VALUES ('iap.all_game', 'consumable', 'true', 1, 'Unlock All Toys & Mini-games', 0, 0, 0, 48);
INSERT INTO iap_products VALUES ('iap.star_a', 'consumable', 'true', 1, 'Star Pack A (UI1 Legacy)', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.star_b', 'consumable', 'true', 1, 'Star Pack B (UI1 Legacy)', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.star_c', 'consumable', 'true', 1, 'Star Pack C (UI1 Legacy)', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.star_d', 'consumable', 'true', 1, 'Star Pack D (UI1 Legacy)', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('iap.star_e', 'consumable', 'true', 1, 'Star Pack E (UI1 Legacy)', 0, 0, 0, 0);
INSERT INTO iap_products VALUES ('ias.weekly_vip', 'subscription', 'false', 1, 'Weekly Premium VIP (3-Day Free Trial, Unlock All Games, No Ads)', 0, 0, 0, 48);
INSERT INTO iap_products VALUES ('ias.monthly_vip', 'subscription', 'false', 1, 'Monthly Premium VIP (Unlock All Games, No Ads)', 0, 0, 0, 48);
INSERT INTO iap_products VALUES ('video.coin', 'rewarded_ad', 'true', 1, 'Watch Rewarded Video for 300 Coins (Max 10/day)', 300, 0, 0, 0);
INSERT INTO iap_products VALUES ('video.card', 'rewarded_ad', 'true', 1, 'Watch Rewarded Video for 1 Collectible Card', 0, 1, 0, 0);
INSERT INTO iap_products VALUES ('coin.card', 'virtual_currency', 'true', 1, 'Buy 1 Collectible Card for 400 Coins', -400, 1, 0, 0);

-- 23 Sanitized Google AdMob Official Test Placements & NextAI 9-Tier Waterfall
INSERT INTO sdk_ad_placements (provider, key_type, key_name, key_value, source_location, simulated_impressions, simulated_ecpm) VALUES
('Google AdMob Test', 'APPLICATION_ID', 'nextai.admob.app_id', 'ca-app-pub-3940256099942544~3347511713', 'AndroidManifest.xml', 25000, 0.0),
('Google AdMob Test', 'AD_UNIT_BANNER', 'nextai.admob.banner', 'ca-app-pub-3940256099942544/6300978111', 'nextai_ads_config.json', 18400, 1.85),
('Google AdMob Test', 'AD_UNIT_INTERSTITIAL', 'nextai.admob.interstitial', 'ca-app-pub-3940256099942544/1033173712', 'nextai_ads_config.json', 9200, 8.40),
('Google AdMob Test', 'AD_UNIT_NATIVE', 'nextai.admob.native', 'ca-app-pub-3940256099942544/2247696110', 'nextai_ads_config.json', 11500, 4.20),
('Google AdMob Test', 'AD_UNIT_REWARDED', 'nextai.admob.rewarded', 'ca-app-pub-3940256099942544/5224354917', 'nextai_ads_config.json', 6400, 16.50),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-1', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 1200, 25.00),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-2', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 1500, 20.00),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-3', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 1850, 16.00),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-4', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 2100, 12.50),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-5', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 2600, 9.50),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-6', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 3100, 7.00),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-7', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 3800, 5.00),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-8', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 4200, 3.20),
('NextAI Waterfall', 'INTERSTITIAL_WATERFALL', 'nextai-tier-9', 'ca-app-pub-3940256099942544/1033173712', 'nextai_waterfall.json', 5100, 1.50),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-1', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 1400, 14.00),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-2', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 1750, 11.50),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-3', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 2200, 9.00),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-4', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 2500, 7.20),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-5', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 2950, 5.50),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-6', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 3400, 4.10),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-7', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 4000, 2.90),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-8', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 4600, 1.90),
('NextAI Waterfall', 'NATIVE_WATERFALL', 'nextai-tier-9', 'ca-app-pub-3940256099942544/2247696110', 'nextai_waterfall.json', 5400, 1.10);

-- 10 Collectible Card Packs
INSERT INTO collectible_card_packs VALUES (0, 1, 'PUPPET', 'PUPPET', '玩偶', '#69CCE4', 1, 6, 9);
INSERT INTO collectible_card_packs VALUES (1, 2, 'FOOD', 'FOOD', '美食', '#db485e', 4, 14, 9);
INSERT INTO collectible_card_packs VALUES (2, 3, 'FURNITURE', 'FURNITURE', '过家家', '#09c64c', 5, 20, 9);
INSERT INTO collectible_card_packs VALUES (3, 4, 'MARINE_LIFE', 'MARINE LIFE', '海洋宝宝', '#e71bba', 7, 28, 9);
INSERT INTO collectible_card_packs VALUES (4, 5, 'PLANT', 'PLANT', '绿植', '#d96f1a', 10, 36, 9);
INSERT INTO collectible_card_packs VALUES (5, 6, 'CAR', 'CAR', '车车', '#ea765c', 12, 45, 9);
INSERT INTO collectible_card_packs VALUES (6, 7, 'ANIMAL', 'ANIMAL', '动物', '#d25a0e', 15, 55, 9);
INSERT INTO collectible_card_packs VALUES (7, 8, 'PRODUCE', 'PRODUCE', '蔬果', '#1bbf00', 17, 65, 9);
INSERT INTO collectible_card_packs VALUES (8, 9, 'GUN', 'GUN', '武器', '#e1871d', 20, 75, 9);
INSERT INTO collectible_card_packs VALUES (9, 10, 'BALL', 'BALL', '圆滚滚', '#e43732', 23, 90, 9);

-- 90 Collectible Cards (60 Normal Q1 = +10 tokens, 30 Gold Q2 = +25 tokens)
INSERT INTO collectible_cards VALUES (0, 0, 'bear', 'BEAR', '小熊', 1, 10);
INSERT INTO collectible_cards VALUES (1, 0, 'bird', 'BIRD', '小鸟', 1, 10);
INSERT INTO collectible_cards VALUES (2, 0, 'cat', 'CAT', '猫咪', 1, 10);
INSERT INTO collectible_cards VALUES (3, 0, 'hippo', 'HIPPO', '河马', 1, 10);
INSERT INTO collectible_cards VALUES (4, 0, 'koala', 'KOALA', '考拉', 1, 10);
INSERT INTO collectible_cards VALUES (5, 0, 'rabbit', 'RABBIT', '兔子', 1, 10);
INSERT INTO collectible_cards VALUES (6, 0, 'dinosaur', 'DINOSAUR', '恐龙', 2, 25);
INSERT INTO collectible_cards VALUES (7, 0, 'unicorn', 'UNICORN', '独角兽', 2, 25);
INSERT INTO collectible_cards VALUES (8, 0, 'whale', 'WHALE', '鲸', 2, 25);
INSERT INTO collectible_cards VALUES (9, 1, 'cake', 'CAKE', '咖啡', 1, 10);
INSERT INTO collectible_cards VALUES (10, 1, 'friedfood', 'FRIED FOOD', '炸食', 1, 10);
INSERT INTO collectible_cards VALUES (11, 1, 'hotdog', 'HOT DOG', '热狗', 1, 10);
INSERT INTO collectible_cards VALUES (12, 1, 'noodles', 'NOODLES', '面条', 1, 10);
INSERT INTO collectible_cards VALUES (13, 1, 'Popsicle', 'POPSICLE', '冰棍', 1, 10);
INSERT INTO collectible_cards VALUES (14, 1, 'tortilla', 'TORTILLA', '玉米卷', 1, 10);
INSERT INTO collectible_cards VALUES (15, 1, 'pizza', 'PIZZA', '披萨', 2, 25);
INSERT INTO collectible_cards VALUES (16, 1, 'Hamburger', 'HAMBURGER', '汉堡包', 2, 25);
INSERT INTO collectible_cards VALUES (17, 1, 'icecream', 'ICE CREAM', '冰淇淋', 2, 25);
INSERT INTO collectible_cards VALUES (18, 2, 'Bedside_table', 'BEDSIDE', '床头柜', 1, 10);
INSERT INTO collectible_cards VALUES (19, 2, 'bookshelf', 'BOOKSHELF', '书架', 1, 10);
INSERT INTO collectible_cards VALUES (20, 2, 'coffee_table', 'COFFEE', '咖啡桌', 1, 10);
INSERT INTO collectible_cards VALUES (21, 2, 'desk', 'DESK', '桌子', 1, 10);
INSERT INTO collectible_cards VALUES (22, 2, 'Small_stool', 'STOOL', '小凳', 1, 10);
INSERT INTO collectible_cards VALUES (23, 2, 'sofa', 'SOFA', '沙发', 1, 10);
INSERT INTO collectible_cards VALUES (24, 2, 'pavilion', 'PAVILION', '亭子', 2, 25);
INSERT INTO collectible_cards VALUES (25, 2, 'Pet_nest', 'PET NEST', '宠物窝', 2, 25);
INSERT INTO collectible_cards VALUES (26, 2, 'dining_table', 'DINING', '餐桌', 2, 25);
INSERT INTO collectible_cards VALUES (27, 3, 'Clownfish', 'CLOWNFISH', '小丑鱼', 1, 10);
INSERT INTO collectible_cards VALUES (28, 3, 'Lanternfish', 'LANTERNFISH', '灯笼鱼', 1, 10);
INSERT INTO collectible_cards VALUES (29, 3, 'lobster', 'LOBSTER', '龙虾', 1, 10);
INSERT INTO collectible_cards VALUES (30, 3, 'squid', 'SQUID', '鱿鱼', 1, 10);
INSERT INTO collectible_cards VALUES (31, 3, 'Turtle', 'TURTLE', '海龟', 1, 10);
INSERT INTO collectible_cards VALUES (32, 3, 'wrasse', 'WRASSE', '鲷鱼', 1, 10);
INSERT INTO collectible_cards VALUES (33, 3, 'jellyfish', 'JELLYFISH', '水母', 2, 25);
INSERT INTO collectible_cards VALUES (34, 3, 'Manta', 'MANTA', '蝠尾鲸', 2, 25);
INSERT INTO collectible_cards VALUES (35, 3, 'shark', 'SHARK', '鲨鱼', 2, 25);
INSERT INTO collectible_cards VALUES (36, 4, 'Aloe_vera', 'ALOE VERA', '芦荟', 1, 10);
INSERT INTO collectible_cards VALUES (37, 4, 'Callalily', 'CALLALILY', '马蹄莲', 1, 10);
INSERT INTO collectible_cards VALUES (38, 4, 'Camellia', 'CAMELLIA', '山茶花', 1, 10);
INSERT INTO collectible_cards VALUES (39, 4, 'Epipremnum_aureum', 'GREEN POTHOS', '绿萝', 1, 10);
INSERT INTO collectible_cards VALUES (40, 4, 'Pachira_macrocarpa', 'MONEY TREE', '发财树', 1, 10);
INSERT INTO collectible_cards VALUES (41, 4, 'rose', 'ROSE', '玫瑰', 1, 10);
INSERT INTO collectible_cards VALUES (42, 4, 'Monstera_deliciosa', 'MONSTERA', '龟背竹', 2, 25);
INSERT INTO collectible_cards VALUES (43, 4, 'Hoya_carnosa', 'SPIDER PLANT', '吊兰', 2, 25);
INSERT INTO collectible_cards VALUES (44, 4, 'Catharanthus_roseus', 'VINCA', '长春花', 2, 25);
INSERT INTO collectible_cards VALUES (45, 5, 'coupe', 'COUPE', '轿车', 1, 10);
INSERT INTO collectible_cards VALUES (46, 5, 'Ambulance', 'AMBULANCE', '救护车', 1, 10);
INSERT INTO collectible_cards VALUES (47, 5, 'van', 'VAN', '面包车', 1, 10);
INSERT INTO collectible_cards VALUES (48, 5, 'school_bus', 'SCHOOL BUS', '校车', 1, 10);
INSERT INTO collectible_cards VALUES (49, 5, 'taxi', 'TAXI', '计程车', 1, 10);
INSERT INTO collectible_cards VALUES (50, 5, 'Fire_Truck', 'FIRE TRUCK', '消防车', 1, 10);
INSERT INTO collectible_cards VALUES (51, 5, 'police_car', 'POLICE CAR', '警车', 2, 25);
INSERT INTO collectible_cards VALUES (52, 5, 'truck', 'TRUCK', '卡车', 2, 25);
INSERT INTO collectible_cards VALUES (53, 5, 'IceCream _truck', 'ICE CREAM TRUCK', '冰淇淋车', 2, 25);
INSERT INTO collectible_cards VALUES (54, 6, 'bison', 'BISON', '野牛', 1, 10);
INSERT INTO collectible_cards VALUES (55, 6, 'elephant', 'ELEPHANT', '大象', 1, 10);
INSERT INTO collectible_cards VALUES (56, 6, 'fox', 'FOX', '狐狸', 1, 10);
INSERT INTO collectible_cards VALUES (57, 6, 'giraffe', 'GIRAFFE', '长颈鹿', 1, 10);
INSERT INTO collectible_cards VALUES (58, 6, 'owl', 'OWL', '猫头鹰', 1, 10);
INSERT INTO collectible_cards VALUES (59, 6, 'walrus', 'WALRUS', '海象', 1, 10);
INSERT INTO collectible_cards VALUES (60, 6, 'tiger', 'TIGER', '老虎', 2, 25);
INSERT INTO collectible_cards VALUES (61, 6, 'panda', 'PANDA', '熊猫', 2, 25);
INSERT INTO collectible_cards VALUES (62, 6, 'peacock', 'PEACOCK', '孔雀', 2, 25);
INSERT INTO collectible_cards VALUES (63, 7, 'apple', 'APPLE', '苹果', 1, 10);
INSERT INTO collectible_cards VALUES (64, 7, 'cantaloupe', 'CANTALOUPE', '哈密瓜', 1, 10);
INSERT INTO collectible_cards VALUES (65, 7, 'carrot', 'CARROT', '萝卜', 1, 10);
INSERT INTO collectible_cards VALUES (66, 7, 'eggplant', 'EGGPLANT', '茄子', 1, 10);
INSERT INTO collectible_cards VALUES (67, 7, 'grape', 'GRAPE', '葡萄', 1, 10);
INSERT INTO collectible_cards VALUES (68, 7, 'chili', 'CHILI', '辣椒', 1, 10);
INSERT INTO collectible_cards VALUES (69, 7, 'mangosteen', 'MANGOSTEEN', '山竹', 2, 25);
INSERT INTO collectible_cards VALUES (70, 7, 'raspberry', 'RASPBERRY', '覆盆果', 2, 25);
INSERT INTO collectible_cards VALUES (71, 7, 'strawberry', 'STRAWBERRY', '草莓', 2, 25);
INSERT INTO collectible_cards VALUES (72, 8, 'aug', 'AUG', '突击步枪', 1, 10);
INSERT INTO collectible_cards VALUES (73, 8, 'dbs', 'DBS', '双管霰弹枪', 1, 10);
INSERT INTO collectible_cards VALUES (74, 8, 'mgl40', 'MGL140', '榴弹发射器', 1, 10);
INSERT INTO collectible_cards VALUES (75, 8, 'mp5', 'MP5', '冲锋枪', 1, 10);
INSERT INTO collectible_cards VALUES (76, 8, 'p18c', 'P18C', '手枪', 1, 10);
INSERT INTO collectible_cards VALUES (77, 8, 'spas', 'SPAS', '霰弹枪', 1, 10);
INSERT INTO collectible_cards VALUES (78, 8, 'mg3', 'MG3', '通用机枪', 2, 25);
INSERT INTO collectible_cards VALUES (79, 8, 'rpg', 'RPG', '火箭筒', 2, 25);
INSERT INTO collectible_cards VALUES (80, 8, 'awm', 'AWM', '狙击步枪', 2, 25);
INSERT INTO collectible_cards VALUES (81, 9, 'basketball', 'BASKETBALL', '篮球', 1, 10);
INSERT INTO collectible_cards VALUES (82, 9, 'bowling', 'BOWLING', '保龄球', 1, 10);
INSERT INTO collectible_cards VALUES (83, 9, 'FOOTBALL', 'FOOTBALL', '足球', 1, 10);
INSERT INTO collectible_cards VALUES (84, 9, 'softball', 'SOFTBALL', '垒球', 1, 10);
INSERT INTO collectible_cards VALUES (85, 9, 'tennis', 'TENNIS', '乒乓球', 1, 10);
INSERT INTO collectible_cards VALUES (86, 9, 'volleyball', 'VOLLEYBALL', '排球', 1, 10);
INSERT INTO collectible_cards VALUES (87, 9, 'billiard', 'BILLIARD', '桌球', 2, 25);
INSERT INTO collectible_cards VALUES (88, 9, 'RUGBY', 'RUGBY', '橄榄球', 2, 25);
INSERT INTO collectible_cards VALUES (89, 9, 'golf', 'GOLF', '高尔夫', 2, 25);

-- 60 Player Level Curve Rows
INSERT INTO player_level_curve VALUES (1, 10, 12, 2);
INSERT INTO player_level_curve VALUES (2, 6, 20, 4);
INSERT INTO player_level_curve VALUES (3, 6, 30, 5);
INSERT INTO player_level_curve VALUES (4, 6, 20, 4);
INSERT INTO player_level_curve VALUES (5, 8, 40, 5);
INSERT INTO player_level_curve VALUES (6, 8, 22, 6);
INSERT INTO player_level_curve VALUES (7, 8, 36, 5);
INSERT INTO player_level_curve VALUES (8, 8, 44, 6);
INSERT INTO player_level_curve VALUES (9, 10, 26, 7);
INSERT INTO player_level_curve VALUES (10, 10, 40, 6);
INSERT INTO player_level_curve VALUES (11, 10, 46, 7);
INSERT INTO player_level_curve VALUES (12, 10, 24, 8);
INSERT INTO player_level_curve VALUES (13, 12, 40, 7);
INSERT INTO player_level_curve VALUES (14, 12, 48, 8);
INSERT INTO player_level_curve VALUES (15, 12, 40, 9);
INSERT INTO player_level_curve VALUES (16, 12, 24, 8);
INSERT INTO player_level_curve VALUES (17, 14, 52, 9);
INSERT INTO player_level_curve VALUES (18, 14, 40, 9);
INSERT INTO player_level_curve VALUES (19, 14, 24, 10);
INSERT INTO player_level_curve VALUES (20, 14, 56, 10);
INSERT INTO player_level_curve VALUES (21, 16, 40, 10);
INSERT INTO player_level_curve VALUES (22, 16, 24, 10);
INSERT INTO player_level_curve VALUES (23, 16, 60, 10);
INSERT INTO player_level_curve VALUES (24, 16, 44, 10);
INSERT INTO player_level_curve VALUES (25, 18, 24, 10);
INSERT INTO player_level_curve VALUES (26, 18, 60, 10);
INSERT INTO player_level_curve VALUES (27, 18, 44, 10);
INSERT INTO player_level_curve VALUES (28, 18, 24, 10);
INSERT INTO player_level_curve VALUES (29, 20, 60, 10);
INSERT INTO player_level_curve VALUES (30, 20, 44, 10);
INSERT INTO player_level_curve VALUES (31, 20, 24, 10);
INSERT INTO player_level_curve VALUES (32, 20, 60, 10);
INSERT INTO player_level_curve VALUES (33, 20, 44, 10);
INSERT INTO player_level_curve VALUES (34, 20, 24, 10);
INSERT INTO player_level_curve VALUES (35, 20, 60, 10);
INSERT INTO player_level_curve VALUES (36, 20, 44, 10);
INSERT INTO player_level_curve VALUES (37, 20, 24, 10);
INSERT INTO player_level_curve VALUES (38, 20, 60, 10);
INSERT INTO player_level_curve VALUES (39, 20, 44, 10);
INSERT INTO player_level_curve VALUES (40, 20, 24, 10);
INSERT INTO player_level_curve VALUES (41, 20, 60, 10);
INSERT INTO player_level_curve VALUES (42, 20, 44, 10);
INSERT INTO player_level_curve VALUES (43, 20, 24, 10);
INSERT INTO player_level_curve VALUES (44, 20, 60, 10);
INSERT INTO player_level_curve VALUES (45, 20, 44, 10);
INSERT INTO player_level_curve VALUES (46, 20, 24, 10);
INSERT INTO player_level_curve VALUES (47, 20, 60, 10);
INSERT INTO player_level_curve VALUES (48, 20, 44, 10);
INSERT INTO player_level_curve VALUES (49, 20, 24, 10);
INSERT INTO player_level_curve VALUES (50, 20, 60, 10);
INSERT INTO player_level_curve VALUES (51, 30, 40, 10);
INSERT INTO player_level_curve VALUES (52, 30, 50, 10);
INSERT INTO player_level_curve VALUES (53, 30, 60, 10);
INSERT INTO player_level_curve VALUES (54, 30, 40, 10);
INSERT INTO player_level_curve VALUES (55, 30, 50, 10);
INSERT INTO player_level_curve VALUES (56, 30, 60, 10);
INSERT INTO player_level_curve VALUES (57, 30, 40, 10);
INSERT INTO player_level_curve VALUES (58, 30, 50, 10);
INSERT INTO player_level_curve VALUES (59, 30, 60, 10);
INSERT INTO player_level_curve VALUES (60, 30, 60, 10);

-- 4 Simulated Player Profiles
INSERT INTO simulated_player_profiles VALUES
('usr_001_newbie', 'Day1_NewUser', 'NO_PERSONAL', 1, 12, 1, 160, 0, 8, 2, 0, 0, 0, 11),
('usr_002_relaxer', 'D7_F2P_Antistress', 'ANTISTRESS', 7, 185, 14, 1420, 38, 19, 34, 65, 0, 0, 4),
('usr_003_challenger', 'D14_DrawMaster_Grinder', 'CHALLENGE', 14, 410, 29, 3890, 92, 28, 62, 90, 0, 1, 1),
('usr_004_vip_whale', 'D30_Weekly_VIP', 'CASUAL_PUZZLE', 30, 920, 60, 18500, 340, 48, 90, 0, 1, 1, 1);

-- 18 Remote Config Params (Sanitized to NextAI_Core_Config)
INSERT INTO remote_config_params VALUES
('INTERS_INTERVALS', 'NextAI_Core_Config', 'Interstitial cooldown intervals per UI scene (seconds, -1=disabled)', '{baseInterval:0,gamePanel:-1,levelLose:-1,backHome:-1,homePanel:-1}'),
('INTERS_DELAY', 'NextAI_Core_Config', 'Delay in seconds before showing interstitial ad', '0'),
('INTERS_FIRST', 'NextAI_Core_Config', 'First interstitial gate on Day 1 vs subsequent days', '{day_app_start_first:0,day_app_start_more:0}'),
('INTERS_GRAD', 'NextAI_Core_Config', 'Graduated interstitial pacing curve', '{switch:-1,after_num:1,start_sec:30,grad_sec:10}'),
('INTERS_AFTER_GAME_SHOW', 'NextAI_Core_Config', 'Interstitial trigger threshold after N games played', '[0,0]'),
('NO_THANK_DELAY', 'NextAI_Core_Config', 'Delay before No Thanks button appears on ad/offer modals', '0'),
('VIDEO_REARD', 'NextAI_Core_Config', 'Video ad count milestones for bonus chest on Home UI', '[3,5]'),
('GAME_SORT', 'NextAI_Core_Config', 'Home screen game order per PersonalType (0:Default, 1:Casual, 2:Antistress, 3:Challenge)', '4 weighted arrays of 42 PlayName IDs'),
('LIST_UNLOCK_RES', 'NextAI_Core_Config', 'Key requirement lookup table to unlock locked games by sort index', '[0,3,6,12,20,28,37,46,55,66,77,88,99,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250,260,270,280,290,300,310,320,330,340,350,360,370,380,390,400,410,420,430,440,450,460,470,480]'),
('PROGRESS_REWARD', 'NextAI_Core_Config', 'Player EXP level-up curve and Coin/Key rewards', '60 levels (exp:6..30, coin:12..60, key:2..10)'),
('CHECK_IN', 'NextAI_Core_Config', '7-day check-in reward table', '7-day rewards (Day1:2 cards, Day2:10 keys, Day3:300 coins.. Day7:3 cards+200 keys+3000 coins)'),
('UI2_COIN_CONFIG', 'NextAI_Core_Config', 'Economy multiplier config for coins, tips, skips, and IAP packs', '{BASE_COIN:100, NEW_USER_POW:1.6, LEVEL_WIN_POW:0.1, SHOP_VIDEO_POW:3}'),
('UI2_NEWSER_UNLOCK_GAMES_NUM', 'NextAI_Core_Config', 'Initial unlocked games count (8) and key-offset baseline (30)', '[8,30]'),
('UI2_RECOMMEND_WEIGHT', 'NextAI_Core_Config', 'Dynamic recommendation weight adjustments per user action', '{classify:4,game:30,topSort5:1,colloct:5,unlock:2,click:2,clickSelf:1}'),
('UI2_TASK_LIST', 'NextAI_Core_Config', 'Daily task progression formulas', '5 daily task chains (grad:[1,0,1]..[15,10,3])'),
('UI2_TASK_BOX', 'NextAI_Core_Config', 'Daily task milestone chest rewards', '[{need:2,key:6},{need:6,key:12},{need:10,key:21}]'),
('SUB_PANEL_DALIY_MAX', 'NextAI_Core_Config', 'Max daily auto-popups for Weekly VIP Subscription modal', '1'),
('AD_CONFIG', 'NextAI_Core_Config', 'Remote override for NextAI SDK ad mediation rules', 'JSON ad waterfall & placement overrides');

-- Sample Telemetry Events (11 standardized categories)
INSERT INTO telemetry_events (user_id, event_type, game_code, payload_json, created_at) VALUES
('usr_001_newbie', 'Load', 'saveDoge', '{"coldStartMs":410,"bundleLoadMs":95}', '2026-10-16T08:00:00Z'),
('usr_001_newbie', 'level', 'saveDoge', '{"level":1,"win":true,"durationSec":18}', '2026-10-16T08:01:00Z'),
('usr_002_relaxer', 'level', 'thinkingChess', '{"level":5,"win":true,"pressCount":64}', '2026-10-16T08:05:00Z'),
('usr_002_relaxer', 'card', 'thinkingChess', '{"cardId":6,"quality":2,"isNew":true}', '2026-10-16T08:06:00Z'),
('usr_003_challenger', 'UE', 'carDrawLine', '{"action":"favorite_toggle","value":true}', '2026-10-16T08:10:00Z'),
('usr_003_challenger', 'Res', 'carDrawLine', '{"currency":"coin","delta":160,"reason":"level_win"}', '2026-10-16T08:12:00Z'),
('usr_004_vip_whale', 'in_app_product', 'blockBlast', '{"sku":"ias.weekly_vip","verified":true}', '2026-10-16T08:15:00Z'),
('usr_004_vip_whale', 'DownAssets', 'matching3D', '{"bundle":"matching3D","kb":5159.46}', '2026-10-16T08:16:00Z'),
('usr_002_relaxer', 'peripheral', 'razor', '{"haptic":true,"audio":true}', '2026-10-16T08:18:00Z'),
('usr_003_challenger', 'pad', 'hexaSort', '{"status":"mounted"}', '2026-10-16T08:20:00Z'),
('usr_001_newbie', 'JS_DEBUG', 'azBallRun', '{"fps":60,"heapMb":34.2}', '2026-10-16T08:22:00Z');

-- Sample Verified IAP Transactions
INSERT INTO iap_transactions (user_id, product_id, billing_type, receipt_token, status, coins_granted, cards_granted, keys_granted, games_unlocked, verified_at) VALUES
('usr_003_challenger', 'iap.no_popup_ad', 'consumable', 'rcpt_nextai_001', 'VERIFIED', 0, 0, 0, 0, '2026-10-15T12:00:00Z'),
('usr_003_challenger', 'iap.coins_b', 'consumable', 'rcpt_nextai_002', 'VERIFIED', 4000, 0, 0, 0, '2026-10-15T14:30:00Z'),
('usr_004_vip_whale', 'ias.weekly_vip', 'subscription', 'rcpt_nextai_003', 'VERIFIED', 0, 0, 0, 48, '2026-10-16T08:15:00Z'),
('usr_004_vip_whale', 'iap.coins_c', 'consumable', 'rcpt_nextai_004', 'VERIFIED', 14800, 0, 0, 0, '2026-10-16T09:00:00Z'),
('usr_002_relaxer', 'iap.res_pack', 'consumable', 'rcpt_nextai_005', 'VERIFIED', 1000, 0, 20, 0, '2026-10-16T09:30:00Z');

-- Seed OLAP Dimensions & Facts
INSERT INTO dim_date VALUES
(20261015, '2026-10-15', 4, 10, 4, 2026),
(20261016, '2026-10-16', 5, 10, 4, 2026);

INSERT INTO dim_game (game_key, play_id, code, title_en, primary_category, bundle, max_levels)
SELECT play_id, play_id, code, title_en,
       CASE WHEN instr(categories, '|') > 0 THEN substr(categories, 1, instr(categories, '|') - 1) ELSE categories END,
       bundle, max_levels
FROM toys_and_minigames;

INSERT INTO dim_user_cohort (cohort_name, device_tier, country_code, is_vip) VALUES
('Day1_NewUser', 2, 'US', 0),
('D7_F2P_Antistress', 2, 'VN', 0),
('D14_DrawMaster_Grinder', 3, 'JP', 0),
('D30_Weekly_VIP', 3, 'US', 1);

INSERT INTO dim_ad_placement (placement_id, ad_format, test_ad_unit_id, ecpm_floor) VALUES
('nextai.admob.banner', 'BANNER', 'ca-app-pub-3940256099942544/6300978111', 1.85),
('nextai.admob.interstitial', 'INTERSTITIAL', 'ca-app-pub-3940256099942544/1033173712', 8.40),
('nextai.admob.native', 'NATIVE', 'ca-app-pub-3940256099942544/2247696110', 4.20),
('nextai.admob.rewarded', 'REWARDED', 'ca-app-pub-3940256099942544/5224354917', 16.50);

INSERT INTO fact_telemetry_events (date_key, user_id, event_type, game_play_id, payload_json, created_at)
SELECT 20261016, t.user_id, t.event_type, g.play_id, t.payload_json, t.created_at
FROM telemetry_events t
LEFT JOIN toys_and_minigames g ON g.code = t.game_code;

INSERT INTO fact_level_sessions (date_key, game_key, cohort_key, user_id, level_number, is_win, duration_sec, score_or_presses, recommend_weight_delta, created_at) VALUES
(20261016, 42, 1, 'usr_001_newbie', 1, 1, 18, 100, 7.5, '2026-10-16T08:01:00Z'),
(20261016, 1, 2, 'usr_002_relaxer', 5, 1, 45, 64, 10.0, '2026-10-16T08:05:00Z'),
(20261016, 6, 3, 'usr_003_challenger', 12, 1, 32, 1, 10.0, '2026-10-16T08:10:00Z'),
(20261016, 13, 4, 'usr_004_vip_whale', 1, 1, 120, 2450, 10.0, '2026-10-16T08:15:00Z');

INSERT INTO fact_iap_transactions (date_key, cohort_key, user_id, sku, price_usd, is_sandbox, verified_at) VALUES
(20261015, 3, 'usr_003_challenger', 'iap.no_popup_ad', 2.99, 1, '2026-10-15T12:00:00Z'),
(20261015, 3, 'usr_003_challenger', 'iap.coins_b', 3.99, 1, '2026-10-15T14:30:00Z'),
(20261016, 4, 'usr_004_vip_whale', 'ias.weekly_vip', 4.99, 1, '2026-10-16T08:15:00Z'),
(20261016, 4, 'usr_004_vip_whale', 'iap.coins_c', 9.99, 1, '2026-10-16T09:00:00Z'),
(20261016, 2, 'usr_002_relaxer', 'iap.res_pack', 1.99, 1, '2026-10-16T09:30:00Z');

INSERT INTO fact_ad_impressions (date_key, placement_key, cohort_key, user_id, ad_format, ecpm_tier, reward_granted, created_at) VALUES
(20261016, 1, 1, 'usr_001_newbie', 'BANNER', 1, 0, '2026-10-16T08:00:30Z'),
(20261016, 2, 2, 'usr_002_relaxer', 'INTERSTITIAL', 3, 0, '2026-10-16T08:05:45Z'),
(20261016, 3, 2, 'usr_002_relaxer', 'NATIVE', 2, 0, '2026-10-16T08:07:00Z'),
(20261016, 4, 3, 'usr_003_challenger', 'REWARDED', 1, 300, '2026-10-16T08:14:00Z');

INSERT INTO fact_gacha_draws (date_key, user_id, draw_source, card_id, pack_id, quality, is_new_card, tokens_granted, pity_new_counter, pity_gold_counter, created_at) VALUES
(20261016, 'usr_001_newbie', 'free_starter', 0, 0, 1, 1, 0, 0, 1, '2026-10-16T08:02:00Z'),
(20261016, 'usr_002_relaxer', 'coin_400', 6, 0, 2, 1, 0, 0, 0, '2026-10-16T08:06:00Z'),
(20261016, 'usr_003_challenger', 'rewarded_video', 1, 0, 1, 0, 10, 1, 1, '2026-10-16T08:11:00Z');

COMMIT;

-- ============================================================================
-- 4 OLAP Analytical Views
-- ============================================================================

-- 1. olap_daily_game_metrics: Aggregates game count, unlocked count, total max levels by category
CREATE VIEW olap_daily_game_metrics AS
SELECT
    categories AS category_group,
    COUNT(play_id) AS game_count,
    SUM(default_unlocked) AS unlocked_count,
    SUM(max_levels) AS total_max_levels,
    ROUND(AVG(recommend_weight), 2) AS avg_recommend_weight
FROM toys_and_minigames
GROUP BY categories
ORDER BY game_count DESC, total_max_levels DESC;

-- 2. olap_ad_waterfall_revenue: Aggregates placement count, simulated impressions & eCPM by provider/key_type
CREATE VIEW olap_ad_waterfall_revenue AS
SELECT
    provider,
    key_type,
    COUNT(id) AS placement_count,
    SUM(simulated_impressions) AS total_impressions,
    ROUND(AVG(simulated_ecpm), 2) AS avg_ecpm_usd,
    ROUND(SUM(simulated_impressions * simulated_ecpm / 1000.0), 2) AS estimated_revenue_usd
FROM sdk_ad_placements
GROUP BY provider, key_type
ORDER BY estimated_revenue_usd DESC;

-- 3. olap_gacha_card_economy: Aggregates card pack completion thresholds, quality-1 vs quality-2 card counts, wild card token yields
CREATE VIEW olap_gacha_card_economy AS
SELECT
    p.pack_id,
    p.pack_code,
    p.name_en,
    p.unlock_games_needed,
    p.card_limit_threshold,
    COUNT(c.card_id) AS total_cards,
    SUM(CASE WHEN c.quality = 1 THEN 1 ELSE 0 END) AS quality_1_normal_cards,
    SUM(CASE WHEN c.quality = 2 THEN 1 ELSE 0 END) AS quality_2_gold_cards,
    SUM(c.duplicate_wild_tokens) AS total_duplicate_wild_token_yield
FROM collectible_card_packs p
JOIN collectible_cards c ON p.pack_id = c.pack_id
GROUP BY p.pack_id
ORDER BY p.sort_order ASC;

-- 4. olap_iap_vip_funnel: Aggregates SKU count, total coin/card/key rewards by billing_type
CREATE VIEW olap_iap_vip_funnel AS
SELECT
    billing_type,
    COUNT(product_id) AS sku_count,
    SUM(coin_amount) AS total_coin_rewards,
    SUM(card_amount) AS total_card_rewards,
    SUM(key_amount) AS total_key_rewards,
    SUM(game_unlock_amount) AS total_game_unlock_rewards
FROM iap_products
GROUP BY billing_type
ORDER BY sku_count DESC;
