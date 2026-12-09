# Project Memory (`PROJECT_MEMORY.md`)

## 1. Identity & Brand Mapping
- **Target Application Name**: `NextAI Antistress Toy Shelf & Puzzle Hub`
- **Target Android Application ID**: `com.nextai.technology.antistress`
- **Allowed Brand Namespace Tokens**: `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`.
- **Target Version**: `5.4.0-nextai` (`versionCode = 10400`), `minSdk = 24`, `targetSdk = 35`, `compileSdk = 35`.
- **Canonical Privacy Policy URL**: `https://sites.google.com/view/stikmangameoff/` (replaces invalid legacy `https://sites.google.com/view/izokostudio-privacy` across all Cocos Creator bundles, Android Native strings/code, Backend API, and Web Portals).

## 2. Core Quantitative Invariants
- **Total Catalog Entries**: `55` (`play_id 1..48` playable Antistress Toys & Casual/Challenge Mini-Games + `play_id 49..55` NextAI internal discovery cards).
- **Total Asset Bundles**: `70` bundles (`47` Toy/Minigame sub-bundles, `9` Core UI/Audio/Localization bundles, `14` Push Pop level bundles `thinkingChess_0..13`), totaling **`4,642` files (`63.18 MB`: `1,575` textures, `342` audio files)**.
- **100% Extracted `UI_2` & `UI2_collection` Lossless Sprite Library**: **`768` individual cropped & unrotated PNGs** (`542` `cfg.paths` sprites + `225` scene/prefab-packed sprites in `ui2/packed/<packId>/<name>.png`) indexed in `sprite_manifest.json` and deployed to:
  - `SOURCE/Redesign/assets/`
  - `CONVERT/design/assets/`
  - `CONVERT/apps/android/src/main/assets/ui2_extracted/`
  - `CONVERT/apps/android/src/main/res/drawable-nodpi/`
- **Initial Unlocked Games**: First `8` games in `GAME_SORT` (`UI2_NEWSER_UNLOCK_GAMES_NUM = [8, 30]`).
- **Key Unlock Cost Formula**: `KeyCost(game) = LIST_UNLOCK_RES[max(1, game.sort - 30 + 3)]`.
- **Collectible Card Album**: `10` Packs (`PUPPET`, `FOOD`, `FURNITURE`, `MARINE_LIFE`, `PLANT`, `CAR`, `ANIMAL`, `PRODUCE`, `GUN`, `BALL`) $\times$ `9` Cards = `90` Cards total. Pity `[6, 6, 4]`, Wild Card at `100` tokens.
- **Monetization SKUs**: `20` total (`15` IAP consumables, `2` VIP subscriptions `ias.weekly_vip` & `ias.monthly_vip`, `3` rewarded ad/coin shop items). All 12 `UI_2` Shop cards (`SPECIAL OFFER`, `GAMES`, `SUPPLY`, `CARDS`) unlocked and active in offline/sandbox mode.
- **Ad Placements**: `23` placements mapped 100% to Google AdMob Official Test IDs (`ca-app-pub-3940256099942544~3347511713`).
- **Backend Server**: TypeScript + Node.js in `CONVERT/Backend/`, auto-selecting free port in `1000..10000` (default `4173`), SQLite Relational + OLAP database.
- **Real Test Devices**:
  - **SAMSUNG Galaxy A50**: `192.168.1.2:35977` (pairing port `28721`, pairing code `741742`).
  - **SAMSUNG Galaxy A07 (`SM-A075F`)**: `192.168.1.12:45921` (pairing port `38389`, pairing code `572931`).

## 3. 100% Standardized XML, Color & Designer Redesign System (`DESIGN-0002`)
- **Android Resource XMLs (`CONVERT/apps/android/src/main/res/` & `SOURCE/Redesign/res/`)**:
  - `values/colors.xml`: Exact `UI_2` scene & prefab colors (`#E8EEF6` canvas, `#332B86` header text, `#FFFFFF` / `#FFF3A3` 9-patch card text, 8 exact `home_gameItem_bg_*` shadow colors, `#FF5A00` / `#555555` bottom nav labels, `#4C6B9E` collection shelves, `#5D9CEC` task cards).
  - `values/dimens.xml`: Exact `1080x1920` Cocos Creator `UI_2` design resolution metrics (`360dp x 640dp` base, `305dp x 113dp` (`914x340px`) 1-column horizontal game card, `110dp x 88dp` (`330x263px`) isometric game icon, `72dp` 5-tab bottom bar).
  - `layout/layout_ui2_*.xml`: 6 drop-in Android XML layouts (`layout_ui2_main.xml`, `layout_ui2_item_game_card.xml`, `layout_ui2_shop.xml`, `layout_ui2_collection.xml`, `layout_ui2_tasks.xml`, `layout_ui2_profile.xml`).
- **Interactive Designer Redesign Kit (`SOURCE/Redesign/index.html` & `CONVERT/design/index.html`)**:
  - Verified via Playwright CLI (`msedge`): **`334/334` images loaded (`0` broken images)** across Home, Shop, Collection Packs, Pack 9-Card Detail, Tasks, and Profile/Settings + live Theme/Color/Asset Inspector for 1-click Designer re-skinning.
- **Reconstructed Android APK**:
  - Built with JDK 17 (`E:\AndroidSDK\jdk17\jdk-17.0.20.1+1`) + Gradle 8.9 at `CONVERT/NextAI_Antistress_v5.3.93_Reconstructed.apk` (`70.79 MB`).
