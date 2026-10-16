# NextAI UI2 Screen Specifications & Layout Architecture (`com.nextai.technology.antistress` v5.4.0-nextai)

## 1. Dual-Layer UI Architecture Overview
The NextAI Antistress application uses a unified **2-Layer UI Architecture** implemented in **Kotlin + Jetpack Compose** (`apps/android/`) and mirrored in the **Unified HTML5 Web Game Portal** (`apps/web/`):
1. **Android Jetpack Compose & Test Ad Overlay Layer**:
   - Hosted by `com.nextai.technology.antistress.MainActivity`.
   - Renders the NextAI UI2 Toy Shelf, Category Tabs, Gacha Card Album, Tasks, DrawMaster Tournament, VIP Shop, and Google AdMob Official Test Native Ad Cards (`ca-app-pub-3940256099942544/2247696110`).
2. **Interactive Toy & Mini-Game Simulation Layer (`UI_2` & 70 Asset Bundles)**:
   - Reference Design Resolution: `1080x1920` portrait (`fitWidth = true`).
   - Managed by the reactive NextAI MVVM + UI Stack framework with **56 registered `ViewType` states** and **48 playable games** (`play_id 1..48`).

---

## 2. Core NextAI UI2 Screens & Components

### 2.1. Home Toy Shelf & Mini-Game Lobby (`ToyShelfScreen.kt` / `ViewType.MAIN_PANEL = 1`)
- **Top Bar (`top_bar_height_px = 180px`)**:
  - Displays Player Level Progress Bar (Levels 1..60 EXP curve, next level Coin & Key reward preview), Coin balance (`ResType.COIN`), Key balance (`ResType.KEY`), Settings button, and VIP/Shop button.
  - Floating side action buttons: **7-Day Check-In**, **Watch Video Bonus Chest (0/3 milestone)**, **DrawMaster Tournament Banner**, and **Quick Scroll Jump** buttons.
- **Featured Banner Carousel**:
  - Collapses smoothly during vertical scrolling.
- **Category Filter Tabs (4 Horizontal Tabs with 15% Swipe Threshold)**:
  1. **`ALL` (`GameListEnum.ALL`)**: AllPlayable toys/mini-games + NextAI Discovery cards sorted by `GAME_SORT` and dynamic `recommendWeight`.
  2. **`CASUAL` (`PersonalType.CASUAL_PUZZLE`)**: Level-based puzzles (`Save Doge`, `Racing Trip`, `Slide Ball`, `Stickman Trip`, `Color Matching`, `Hexa Sort`, `Liquid Cat`, etc.).
  3. **`RELAX` (`PersonalType.ANTISTRESS`)**: Tactile ASMR & fidget toys (`Push Pop Toys`, `Tooth`, `Cut Radish`, `Hydraulic Press`, `Bulb Breaker`, `Bubble Wrap`, `Piano`, `Mobile Screen`, `Razor`, `Switch Lamp`, `Finger Spinner`, `Pocket Watch`, `Iron Block`, `Bubble Gun`).
  4. **`CHALLENGE` (`PersonalType.CHALLENGE`)**: High-score & AI battle games (`Dart`, `Rock Sugar Gourd`, `Looking Suspects`, `TicTacToe`, `Stacked Pizzas`, `Block Blast`, `Throw Ball`, `Fried Eggs`, `Cross River`).
- **Game Grid Cards (`game_item_card_height_px = 450px`, `gap = 35px`)**:
  - Staggered `backOut` entrance animation (`delay = 0.08s * index`, `duration = 0.35s`).
  - Dynamic background palette from `game_card_color_sort = [6, 0, 2, 4, 7, 3, 1, 5]`, game icon, localized title, favorite heart button, live record badge, and key unlock cost badge (`LIST_UNLOCK_RES[max(1, sort - 30 + 3)]`).

### 2.2. Bottom Navigation Bar (`ViewType.BOTTOM_UI = 18`)
- Persistent 4-tab dock: **1. Shop**, **2. Home / Toys (+ Random Game Dice)**, **3. Collection (90 Cards)**, **4. Tasks (Dailies + 29 Achievements)**.

### 2.3. In-Game HUD & Toy Gameplay Container (`GamePlayScreen.kt` / `ViewType.GAME_PANEL = 4`)
- Dynamically mounts any of the 48 playable games with contextual HUD buttons: `Replay`, `Skip Level (Test Rewarded Video)`, `Hint`, `Skin`, `Level Label`, `Live Record Progress`, `Recommended Switcher`, and `EXP Bar`.

### 2.4. Collectible Card Album & Gacha (`CardCollectionScreen.kt`)
- **Wild Card Token Bar**: `0/100` tokens (`WILD_CARD_TOKEN_NEED = 100`). Duplicate Quality-1 grants `+10`, Duplicate Quality-2 grants `+25`. At `100`, mints 1 **Wild Card (`MCard`)**.
- **10 Card Packs Grid**: `PUPPET`, `FOOD`, `FURNITURE`, `MARINE_LIFE`, `PLANT`, `CAR`, `ANIMAL`, `PRODUCE`, `GUN`, `BALL` (9 cards per pack = 90 cards total).

### 2.5. Daily Tasks & Achievements (`TaskAndAchievementScreen.kt`)
- **Dailies Tab**: Milestone Chest Bar (`2 Tasks -> 6 Keys`, `6 Tasks -> 12 Keys`, `10 Tasks -> 21 Keys`) + 5 tiered daily task chains rewarding `30 + 30*(tier-1)` Coins.
- **Achievements Tab**: 29 multi-tier achievement chains with distinct `WORLD_UNLOCK_COUNT = 994` and `PLAYED_GAME_COUNT = 995` keys.

### 2.6. Pay Shop & Weekly VIP Subscription (`VipShopScreen.kt`)
- Displays Weekly Premium VIP (`ias.weekly_vip`), Monthly VIP (`ias.monthly_vip`), No Popup Ads (`iap.no_popup_ad`), Starter Pack (`iap.res_pack`), Game Unlock Packs, and Coin/Card Packs verified via Backend `POST /api/v1/iap/verify`.
