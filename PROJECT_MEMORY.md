# Project Memory (`PROJECT_MEMORY.md`)

## 1. Identity & Brand Mapping
- **Target Application Name**: `NextAI Antistress Toy Shelf & Puzzle Hub`
- **Target Android Application ID**: `com.nextai.technology.antistress`
- **Allowed Brand Namespace Tokens**: `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`.
- **Target Version**: `5.4.0-nextai` (`versionCode = 10400`), `minSdk = 24`, `targetSdk = 35`, `compileSdk = 35`.

## 2. Core Quantitative Invariants
- **Total Catalog Entries**: `55` (`play_id 1..48` playable Antistress Toys & Casual/Challenge Mini-Games + `play_id 49..55` NextAI internal discovery cards).
- **Total Asset Bundles**: `70` bundles (`47` Toy/Minigame sub-bundles, `9` Core UI/Audio/Localization bundles, `14` Push Pop level bundles `thinkingChess_0..13`), totaling **`4,642` files (`63.18 MB`: `1,575` textures, `342` audio files)**.
- **Initial Unlocked Games**: First `8` games in `GAME_SORT` (`UI2_NEWSER_UNLOCK_GAMES_NUM = [8, 30]`).
- **Key Unlock Cost Formula**: `KeyCost(game) = LIST_UNLOCK_RES[max(1, game.sort - 30 + 3)]`.
- **Collectible Card Album**: `10` Packs (`PUPPET`, `FOOD`, `FURNITURE`, `MARINE_LIFE`, `PLANT`, `CAR`, `ANIMAL`, `PRODUCE`, `GUN`, `BALL`) $\times$ `9` Cards = `90` Cards total. Pity `[6, 6, 4]`, Wild Card at `100` tokens.
- **Monetization SKUs**: `20` total (`15` IAP consumables, `2` VIP subscriptions `ias.weekly_vip` & `ias.monthly_vip`, `3` rewarded ad/coin shop items).
- **Ad Placements**: `23` placements mapped 100% to Google AdMob Official Test IDs (`ca-app-pub-3940256099942544~3347511713`).
- **Backend Server**: TypeScript + Node.js in `CONVERT/Backend/`, auto-selecting free port in `1000..10000` (default `4173`), SQLite Relational + OLAP database.
- **Real Test Device**: **SAMSUNG Galaxy A50** at `192.168.1.2:35977` (pairing port `28721`, pairing code `741742`).
