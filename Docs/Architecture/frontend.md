# Frontend Architecture: Android Jetpack Compose & HTML5 Web Portal (`Docs/Architecture/frontend.md`)

## 1. Android Native Client (`CONVERT/apps/android/`)
- **Application ID**: `com.nextai.technology.antistress`
- **SDK Levels**: `minSdk = 24` (compatible with Android 7.0+ and verified on **SAMSUNG Galaxy A50**), `targetSdk = 35`, `compileSdk = 35`.
- **UI Architecture**:
  - `MainActivity.kt` hosts `NextAiAntistressApp()`, managing top-level navigation across the 4 bottom dock tabs (`Shop`, `Toys/Home`, `Collection`, `Tasks`) plus full-screen overlays for `GamePlayScreen`, `DrawMasterScreen`, and `SettingsModal`.
  - `ToyShelfScreen.kt` implements the `1080x1920` proportional Top Bar (Player EXP Level 1..60 progress bar, Coins, Keys, 7-Day Check-In, Video Bonus Chest, DrawMaster Banner), collapsible Featured Carousel, 4 Category Tabs (`ALL`, `CASUAL`, `RELAX`, `CHALLENGE`), and staggered `backOut` game cards.
  - `GamePlayScreen.kt` mounts all 48 interactive toys & mini-games with native Android `Vibrator` / `VibrationEffect` haptics (`ImpactLight`, `Heavy 400ms`, and continuous waveform patterns for Razor, Electric Saw, and Hydraulic Press), multi-channel audio playback, and contextual HUD controls (`Replay`, `Skip Level`, `Hint`, `Skin`, `Live Record Counter`).

## 2. Dedicated Modular Games Hub (`CONVERT/games/`)
- Contains **48 self-contained game folders** (`01_thinkingChess` through `48_gunSimulator`) plus `games_registry.json`.
- Each folder includes:
  - `manifest.json`: Exact `play_id`, `code`, `title_en`, `title_cn`, `bundle`, `max_levels`, `record_type`, `categories`, unlock key cost formula, and authentic texture/audio file references.
  - `game.js`: Interactive physics/simulation controller (Push Pop bubble matrix, 2D draw-line physics collider for Save Doge / Stickman Trip / Racing Trip / Draw Line Toilet, 3D/2D sorting for Hexa Sort / Matching 3D / Block Blast, multi-track synthesizer for Tuning Disk / Piano, etc.).
  - `index.html`: Standalone playable HTML5 runner.

## 3. Unified HTML5 Web Game Portal (`CONVERT/apps/web/`)
- Provides a full-screen browser & mobile-web experience aggregating all 48 games from `CONVERT/games/`, live search & category filtering, interactive 90-card Gacha pack opening, Daily Tasks & Achievements, and DrawMaster 10-player AI tournament.
