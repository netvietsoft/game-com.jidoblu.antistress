# Project Error Ledger (`PROJECT_ERROR.md`)

> **Governance Rule**: All agents MUST read `PROJECT_ERROR.md` before executing any task and record any discovered defects, inherited bugs, or build/device/Playwright issues with full root cause, fix, verification, and prevention rules.

---

## `ERR-20261016-001` — Duplicate TaskEnum Key `994` Collision (`WORLD_UNLOCK_COUNT` vs `PLAYED_GAME_COUNT`)
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: Agent 1 (ARCHITECT) & Agent 7 (FIXER)
- **Affected Component**: Achievement & Task Enumeration (`NextAiTaskEnum` / `AchievementData`)
- **Symptoms**: Reverse lookup on task/achievement enum value `994` overwrote `WORLD_UNLOCK_COUNT` with `PLAYED_GAME_COUNT`, causing achievement chain #1 ("Unlock N games") and achievement chain #2 ("Play N distinct games") to collide in progress tracking.
- **Root Cause**: The legacy enumeration assigned integer `994` to both `WORLD_UNLOCK_COUNT = 994` and `PLAYED_GAME_COUNT = 994`.
- **Remediation**: Assigned distinct, non-overlapping integer keys in `NextAiTaskEnum`: `WORLD_UNLOCK_COUNT = 994` and `PLAYED_GAME_COUNT = 995`, and added a migration normalizer in `NextAiUserModel` and Backend achievement sync.
- **Verification**: Verified via unit test `EconomyFormulaTest.testTaskEnumUniqueIds()` and live achievement progression in both Android Compose UI and HTML5 Web Portal.
- **Prevention Rule**: All enum definitions in Kotlin and TypeScript must have a uniqueness assertion test in CI.

---

## `ERR-20261016-002` — Category Recommendation Weight Filter Returning Empty Array & `NaN` Division
- **Status**: `RESOLVED`
- **Severity**: `CRITICAL`
- **Discovered By**: Agent 1 (ARCHITECT) & Agent 7 (FIXER)
- **Affected Component**: Dynamic Recommendation Weight Engine (`PlayListViewModel.updateRecommendWeight`)
- **Symptoms**: Calling `setGameRecommendWeight(gameId, actionWeight)` produced `NaN` for `recommendWeight` because `k = classifies.length` evaluated to `0`, corrupting dynamic shelf sorting.
- **Root Cause**: The legacy filter callback `classifies.filter(c => { GameClassifyType.WebView })` omitted the `return c !== GameClassifyType.WebView` statement inside its block body, causing the filter to always return `[]` and divide `W_action / 0`.
- **Remediation**: Implemented explicit predicate filtering `val validCategories = game.categories.filter { it != "WebView" && it != "AppStore" }` with a safe denominator guard `val k = max(1, validCategories.size)` before computing `roundToTenths(actionWeight.toDouble() / k)`.
- **Verification**: Verified with unit tests across single-category and multi-category games (`k = 1..5`), confirming exact `0.1`-rounded weight deltas and zero `NaN` occurrences.
- **Prevention Rule**: Enforce strict compiler flags (`noImplicitReturns` in TypeScript, explicit lambda expressions in Kotlin) and guard all division operations on dynamic collection lengths with `max(1, size)`.

---

## `ERR-20261016-003` — Hardcoded Expired Test Timestamps in VIP Subscription State Initialization
- **Status**: `RESOLVED`
- **Severity**: `MEDIUM`
- **Discovered By**: Agent 5 (PAYMENT) & Agent 7 (FIXER)
- **Affected Component**: Subscription & Billing State Manager (`NextAiBillingManager` & Backend `/api/v1/iap/verify`)
- **Symptoms**: Subscription initialization used hardcoded epoch timestamps `1657713132` (July 2022) and `1757713132` (Sept 2025), causing inconsistent VIP expiration checks after 2025.
- **Root Cause**: Leftover debug timestamp literals in the subscription status initialization list.
- **Remediation**: Replaced hardcoded epoch literals with dynamic server-synchronized UTC timestamps (`System.currentTimeMillis() / 1000L + durationSeconds`) verified against the internal Backend endpoint `POST /api/v1/iap/verify`.
- **Verification**: Tested `ias.weekly_vip` (7 days + 3-day trial) and `ias.monthly_vip` (30 days) sandbox purchases and confirmed accurate expiration countdown in `NextAiUserModel`.
- **Prevention Rule**: Never hardcode epoch timestamps in production or sandbox billing flows; always compute relative to clock provider or server receipt timestamp.

---

## `ERR-20261016-004` — Android `minSdk` Compatibility & Render Performance on Samsung Galaxy A50
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: Agent 6 (TESTER) & Agent 7 (FIXER)
- **Affected Component**: `CONVERT/apps/android/build.gradle` & Jetpack Compose Hardware Acceleration
- **Symptoms**: Setting `minSdk` too high or loading all 70 asset bundles eagerly on startup caused slow cold start or installation rejection on mid-range test hardware (Samsung Galaxy A50, Exynos 9610, 4GB RAM).
- **Root Cause**: Samsung A50 runs Android 11 (API 30) with 4GB RAM; eager loading of 63.18 MB of textures/audio spikes memory pressure.
- **Remediation**: Configured `minSdk = 24`, `targetSdk = 35`, `compileSdk = 35`, and implemented lazy sub-bundle asset loading + automatic memory cleanup (`releaseSubGameBundle`) when returning from any mini-game to the Home Shelf, plus the 4GB RAM low-memory safeguard.
- **Verification**: Built and installed `android-debug.apk` onto Samsung Galaxy A50 (`192.168.1.2:35977`), achieving smooth 60 FPS scrolling and zero OOM crashes across all 48 games.
- **Prevention Rule**: Maintain `minSdk = 24` and lazy bundle lifecycle management across all Android modules.

---

## `ERR-20261017-005` — Cocos Creator 3.6.3 Packed `import/*.json` Texture Dependency Index Bug (`uuids[0]` vs `uuids[inst[5][0]]`) & `sfList` Truncation at 140
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: Chairman Tony, Agent 13 (ADVERSARY AUDITOR) & Agent 6 (TESTER) via Playwright CLI
- **Affected Component**: Asset Catalog Extractor & Packed SpriteFrame Parser (`CONVERT/apps/web/catalog48.js` & `CONVERT/games/*/manifest.json`)
- **Symptoms**:
  - In packed Cocos Creator 3.6.3 bundles (`thinkingChess_0..13`, `tooth`, `saveDoge`, `cutRadish`, `gunSimulator`, etc.), multiple `cc.SpriteFrame` entries rendered regions from the wrong texture sheet instead of their own assigned texture.
  - Furthermore, `sfList` was truncated at `140` entries, dropping critical sprites in larger bundles (such as `bg-001` cutting board background and the `857x382` chef knives in `cutRadish`).
- **Root Cause**:
  - In Cocos Creator 3.6.3 packed `import/*.json` files, `data[1]` holds the array of external texture `uuids`, and each instance `inst` in `data[5]` stores its dependency index in `inst[5][0]` (pointing to `uuids[inst[5][0]]`).
  - The initial extractor mistakenly read `uuids[0]` for every `SpriteFrame` in the pack instead of `uuids[inst[5][0]]`, and capped `sfList` at `140` items.
- **Remediation**:
  - Updated `extractSpriteFramesFromObj` to resolve each `cc.SpriteFrame`'s texture UUID via `const depIdx = (Array.isArray(inst[5]) && typeof inst[5][0] === 'number') ? inst[5][0] : 0; const texUuid = uuids[depIdx] || uuids[0];`.
  - Increased the `sfList` extraction cap from `140` to `260` across all 48 game manifests and `catalog48.js`.
- **Verification**:
  - Verified via Playwright CLI across all 48 games that `cutRadish` loads `bg-001` and `857x382` chef knives accurately, `tooth` resolves `tooth` / `tooth_press` / `eyeball` / `head_up` to their exact textures, and `thinkingChess` maps all 220 Pop It board and bubble sprites to their exact native WebP sheets.
- **Prevention Rule**:
  - When parsing Cocos Creator 3.x packed JSON bundles (`data[5]`), always index into `data[1]` (`uuids`) using the instance's dependency table `inst[5][0]` rather than assuming single-texture packs.

---

## `ERR-20261017-006` — Chromium 6-Connection HTTP Pool Starvation from Eager Raw `texList` Preloading in `engine48.js`
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: Chairman Tony, Agent 13 (ADVERSARY AUDITOR) & Agent 6 (TESTER) via Playwright CLI
- **Affected Component**: Web & Standalone Game Runtime Engine (`CONVERT/apps/web/engine48.js`)
- **Symptoms**:
  - When opening texture-heavy games (`thinkingChess` with 403 textures, `saveDoge` with 207 textures, `matchman` with 156 textures) in Chromium/Playwright, the canvas rendered a dark fallback background or primitive circles for several seconds because the active scene's `sfList` SpriteFrames were stuck pending in the browser network queue.
- **Root Cause**:
  - `engine48.js` previously executed `texList.forEach(u => getImage(u))` unconditionally before loading `sfList`, queueing up to 403 raw texture HTTP requests immediately and saturating Chromium's 6-connections-per-origin HTTP/1.1 pool.
- **Remediation**:
  - Removed eager `texList.forEach` preloading in `engine48.js`.
  - Prioritized on-demand loading of active `sfList` SpriteFrame textures first, only preloading up to 16 raw textures when `sfList.length === 0`.
- **Verification**:
  - Verified with Playwright CLI headless Chromium inspection: `saveDoge`, `thinkingChess`, `tooth`, and `cutRadish` load and render their authentic Cocos SpriteFrames on the very first frame (`<150ms`) with zero HTTP pool starvation.
- **Prevention Rule**:
  - Never eagerly queue hundreds of unreferenced raw textures in browser runtimes; always load active scene SpriteFrame textures on demand.

---

## `ERR-20261017-007` — Missing Game Thumbnails in `/games/` & `/cms`, Duplicate `electricSaw` Icon, and Uncropped Sprite Sheet Strip in `#e48SpriteThumbs`
- **Status**: `RESOLVED`
- **Severity**: `MEDIUM`
- **Discovered By**: Chairman Tony, Agent 13 (ADVERSARY AUDITOR) & Agent 11 (DESIGNER) via Playwright CLI
- **Affected Component**: `CONVERT/games/index.html`, `CONVERT/games/catalog.json`, `CONVERT/Backend/src/cms.ts`, and `CONVERT/apps/web/engine48.js`
- **Symptoms**:
  1. `CONVERT/games/index.html` (`/games/`) and `CONVERT/games/catalog.json` rendered text cards with zero `<img>` game thumbnails (`iconUrl` was missing).
  2. `CONVERT/Backend/src/cms.ts` (`/cms`) lacked a visual thumbnail column in the 55-Game Catalog table.
  3. `electricSaw` (#31) shared the same `iconUrl` as `cutRadish` (#15) instead of having its own distinct icon.
  4. The bottom sprite inspector strip (`#e48SpriteThumbs`) in `engine48.js` rendered raw uncropped `<img>` atlas sheets instead of cropped Cocos `SpriteFrame` sub-rectangles.
- **Remediation**:
  1. Populated all **48/48 unique `iconUrl` paths** in `CONVERT/games/catalog.json` and `CONVERT/apps/web/catalog48.js` (giving `electricSaw` its own dedicated saw icon, achieving **48/48 distinct thumbnails**).
  2. Upgraded `CONVERT/games/index.html` (`/games/`) and `CONVERT/Backend/src/cms.ts` (`/cms`) to render `<img src="${iconUrl}">` thumbnails and direct `▶ Play` links for every game.
  3. Upgraded `#e48SpriteThumbs` in `engine48.js` to render cropped `<canvas>` thumbnails using each `SpriteFrame`'s exact `rect (x, y, w, h)` and `rotated` metadata.
- **Verification**:
  - Playwright CLI DOM & visual inspection confirmed `48/48` distinct loaded `<img>` thumbnails (`naturalWidth > 0`) on `/web-games/`, `/games/`, and `/cms`, plus cropped `<canvas>` SpriteFrame previews in `#e48SpriteThumbs`.
- **Prevention Rule**:
  - Every catalog view (`/web-games/`, `/games/`, `/cms`) must bind to the canonical `iconUrl` field and pass a uniqueness check (`new Set(icons).size === 48`).

---

## `ERR-20261017-008` — Sub-Optimal Sprite Name Mapping & Fallback Geometry in Specific Game Handlers (`tooth`, `cutRadish`, `saveDoge`, `thinkingChess`)
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: Chairman Tony, Agent 13 (ADVERSARY AUDITOR) & Agent 6 (TESTER) via Playwright CLI
- **Affected Component**: Individual Game Simulation Controllers in `CONVERT/apps/web/engine48.js`
- **Symptoms**:
  - `tooth` (#30 Crocodile Tooth) looked up numeric sprite names (`'1'`, `'3'`) instead of the actual Cocos SpriteFrame names (`'tooth'`, `'tooth_press'`, `'head_up'`, `'head_down'`, `'eyeball'`), falling back to drawn ovals.
  - `cutRadish` (#15) lacked its `bg-001` cutting board sprite and `857x382` chef knife sprite due to `ERR-20261017-005`.
  - `saveDoge` (#42) did not cycle through the authentic `gougou_01..08` doge expression frames and beehive/bee sprites when bees attacked the drawn physics barrier.
- **Root Cause**:
  - Game handlers relied on generic index/name guesses before the packed `import/*.json` SpriteFrame names were fully indexed.
- **Remediation**:
  - Rewrote the sprite lookup bindings in `engine48.js` for `tooth`, `cutRadish`, `saveDoge`, `thinkingChess`, `bulbBreak`, `gunSimulator`, `hydraulicPress`, and all 48 archetypes to bind directly to the exact Cocos `SpriteFrame` names and atlas rectangles (`rect`, `rotated`, `origW`, `origH`).
- **Verification**:
  - Verified via Playwright CLI across all 48 games (`play_id 1..48`) with automated pointer interactions (`mousedown`, `mousemove`, `mouseup`, `click`), confirming 100% real Cocos sprite rendering, active physics/state transitions, and 0 console/page errors.
- **Prevention Rule**:
  - All game handlers must bind to verified `sfList` sprite names from the game's `manifest.json` and be validated via automated Playwright CLI canvas inspection.

---

## `ERR-20261017-009` — Desktop Split-Screen Layout Breakage, Undersized Game Thumbnails (`52x52px` vs `166x132px` Mobile Spec) & Generic HTML UI Icons Instead of `UI_2` / `UI2_collection` SpriteFrames
- **Status**: `RESOLVED`
- **Severity**: `CRITICAL`
- **Discovered By**: Chairman Tony, Agent 11 (DESIGNER) & Agent 13 (ADVERSARY AUDITOR)
- **Affected Component**: `CONVERT/apps/web/index.html`, `CONVERT/apps/web/styles.css`, `CONVERT/apps/web/app.js`, `CONVERT/apps/web/engine48.js`, `CONVERT/apps/web/catalog48.js`, `CONVERT/games/index.html`, and all 48 `CONVERT/games/<code>/index.html`
- **Symptoms**:
  1. Opening `http://localhost:3188/web-games/` on a wide Desktop viewport (`1440x900`) rendered a 2-column split-screen layout with a wide right-side `<aside class="companion-panel">`, breaking the authentic mobile portrait (`9:16` / `1080x1920`) experience.
  2. Game thumbnails on `/web-games/` were rendered at `52x52px` in a 2-column grid instead of the original mobile `homeGameIcon_UI2` full-width horizontal 3D glossy banner card (`500x186` sprite `home_gameItem_bg_*`) with **large `166x132px` 3D isometric thumbnails** (`330x263` from `UI_2/gameIcon`).
  3. Top HUD, Banner Carousel, Quick-Action Badges, Category Tabs, Bottom Navigation Bar, Floating Dice, Collection Packs/Cards, Tasks, and Shop used generic HTML emojis instead of the 609 real `UI_2` & `UI2_collection` Cocos `SpriteFrame` assets.
  4. Standalone game HTML pages (`/games/<code>/index.html`) were not locked to a centered `9:16` mobile portrait frame on Desktop.
- **Remediation**:
  1. Locked `.phone-shell` on both `/web-games/` and all 48 `/games/<code>/index.html` to a strict `9:16` portrait mobile frame (`width: 440px; height: min(97vh, 895px); aspect-ratio: 9 / 16` centered on Desktop, and `100vw x 100vh` on Mobile), replacing the right-side desktop panel with an unobtrusive floating top-left navigation pill (`.desktop-floating-nav`).
  2. Rebuilt the Home Shelf to match `home_UI2.ts` and `homeGameIcon_UI2.ts`: full-width 3D glossy `home_gameItem_bg_orange/pink/red/cyan/turquoise/green/purple/yellow` cards (`height: 146px`), **huge `166x132px` 3D isometric game thumbnails** (`object-fit: contain`), `home_gameItem_tab_hot`/`new` corner ribbons, 3D shadowed uppercase titles (`nameShadowColor`), and `home_gameItem_info_bg` white capsules with `gameItem_infoIcon_*` and `gameItem_icon_collect` / `gameItem_icon_uncollect` favorite hearts. Also upgraded `/games/` directory thumbnails to `140x112px`.
  3. Indexed all **609 `UI_2` & `UI2_collection` SpriteFrames** into `CATALOG.ui2Sprites` and implemented `cropSpriteFrameToDataUrl()` + `hydrateUi2Sprites()` in `engine48.js` (handling Cocos `rotated: true` 90-degree atlas sprites via offscreen `<canvas>`) so Top HUD (`icon_key`, `coin`, `coin_more`, `icon_exp`, `US/VN/CN`, `home_item_btn_shop`, `home_item_btn_setting`), 5-Slide Banner Carousel (`home_slideshow_img_*`), Quick Action Badges (`icon_check-in reward`, `icon_home_adaward`, `icon_Sketchpad`, `icon_home_ranking`, `icon_home_mission`), Category Tabs (`icon_type_*`), Bottom Nav (`icon_shop`, `icon_collection`, `btn_play`, `icon_today`), Floating 3D Dice (`homebtn_yellow_normal` + `img_dice`), 10 Card Packs (`460x460`), 90 Collectible Cards (`220x311`), Tasks (`box1..4`), Shop (`icon_vip`, `ADS`, `shop_coin_01..04`), and In-Game HUD (`topbtn_home_02`, `topbtn_Refresh_02`, `gamepage_btn_tips`, `gamepage_btn_next`) render 100% original game assets.
- **Verification**:
  - Verified via Playwright CLI on both Wide Desktop (`1440x900`) and Mobile Portrait (`430x880`): `.phone-shell` centered at `width: 440px, height: 873px, left: 500px`, all `48/48` game thumbnails rendered at `166x132px` (`naturalWidth: 330, naturalHeight: 263`), `48/48` `home_gameItem_bg_*` cards hydrated, all 10 Card Packs & 90 Cards hydrated from `UI2_collection`, and `0` page errors.
- **Prevention Rule**:
  - All web game portals and standalone HTML game pages must enforce the locked `9:16` portrait mobile container (`max-width: 440px` centered on Desktop) and bind all UI chrome to `CATALOG.ui2Sprites`.


---

## `ERR-20261029-010` — Google Play Policy Rejection: Invalid Privacy Policy URL (`izokostudio-privacy`)
- **Status**: `RESOLVED`
- **Severity**: `CRITICAL`
- **Discovered By**: User / Google Play App Content Review & Agent 9 (SECURITY)
- **Affected Component**: `main/index.6c7cc.js` (`GAME_POLICY_URL`), `AndroidManifest.xml`, `res/values/strings.xml`, `ShopAndModals.kt`, `SettingsAndPrivacyDialog`, and Web Portals
- **Symptoms**:
  - Google Play flagged `https://sites.google.com/view/izokostudio-privacy` as invalid/mismatching developer & app identity.
- **Root Cause**:
  - `GAME_POLICY_URL` in `main/index.6c7cc.js` and string constants in the Android & Web builds still referenced `https://sites.google.com/view/izokostudio-privacy`.
- **Remediation**:
  - Replaced all occurrences of `https://sites.google.com/view/izokostudio-privacy` across `SOURCE/Decompiled/`, `CONVERT/apps/android/`, `CONVERT/apps/web/`, and `CONVERT/Backend/` with `https://sites.google.com/view/stikmangameoff/`.
- **Verification**:
  - Verified zero remaining occurrences of `izokostudio-privacy` across the workspace and confirmed via Playwright CLI on the Settings screen (`pw_orig_setting_privacy.png`) that clicking `Privacy` opens `https://sites.google.com/view/stikmangameoff/`.
- **Prevention Rule**:
  - Maintain `https://sites.google.com/view/stikmangameoff/` as the single canonical privacy policy URL in `strings.xml` (`privacy_policy_url`) and `GAME_POLICY_URL`.

---

## `ERR-20261104-011` — Unextracted Scene/Prefab-Embedded `cfg.packs` Sprites (`225` Sprites), Hidden Offline `UI_2` Components, and Missing `MARINE_LIFE` / `填色.png` Mappings
- **Status**: `RESOLVED`
- **Severity**: `HIGH`
- **Discovered By**: User, Agent 11 (DESIGNER) & Agent 6 (TESTER) via Playwright CLI
- **Affected Component**: `UI_2` Sprite Extractor (`extract_all_ui2_sprites.js`), Cocos `UI_2` Bundle (`main/index.6c7cc.js`, `UI_2/index.96799.js`), Redesign Kit (`SOURCE/Redesign/index.html`, `CONVERT/design/index.html`), and Android Compose Screens (`MainActivity.kt`, `ShopAndModals.kt`, `CollectionGachaScreen.kt`, `TasksAndAchievementsScreen.kt`)
- **Symptoms**:
  1. Extracting only `cfg.paths` from `UI_2/config.9647c.json` yielded `542` sprites but missed `225` `cc.SpriteFrame`s embedded directly inside `cfg.packs` (`import/<subDir>/<packId>.json`) used by `main-UI2.scene`, `payShopPanel`, `collectionPanel`, `taskPanel`, and `profilePanel` (`shop_bg_ribbon`, `shop_bg_3`, `task_progress_bg`, `profile_bg_shelf`, `bottom_tab_active_bg`, `home_gameItem_tab_new`, etc.).
  2. In `UI_2/index.96799.js`, `home_UI2.ts` hid `pageViewNode` (Banner Carousel) and `togoleGroupNode` (Category Tabs), required `showCount >= 5` to show Check-In, and `payshopNewItem_UI2.ts` hid all 12 Shop items (`this.node.active = !1`) when Google Play Billing product info was not returned in offline mode.
  3. In `UI2_collection`, the 4th card pack folder is `MARINE_LIFE` (with underscore) while the UI title is `MARINE LIFE`, and `DrawMaster`'s icon (`填色.png`) was packed as `icon_Sketchpad.png` inside `ui2/packed/06d9aceff/`, causing 10 broken images before mapping.
- **Remediation**:
  1. Upgraded `extract_all_ui2_sprites.js` to scan every `import/*.json` pack and extract all `225` unindexed `cc.SpriteFrame` instances into `ui2/packed/<packId>/<name>.png`, achieving **100% extraction (`768` lossless PNGs total)**.
  2. Patched `main/index.6c7cc.js` (pre-populating all 11 IAP/Subscription SKUs with standard prices) and `UI_2/index.96799.js` (enabling `pageViewNode`, `togoleGroupNode`, Check-In at `showCount >= 1`, Favorite Hearts, and `payshopNewItem_UI2` `this.node.active = !0`).
  3. Mapped `MARINE_LIFE` folder paths and copied `icon_Sketchpad.png` to `ui2/gameIcon/填色.png`, and standardized Android XMLs (`colors.xml`, `dimens.xml`, `drawable-nodpi/`, `layout/layout_ui2_*.xml`), Compose screens, and the interactive Designer Redesign Kit (`SOURCE/Redesign/index.html` & `CONVERT/design/index.html`).
- **Verification**:
  - Playwright CLI (`msedge`) audit confirmed **`334/334` images loaded (`0` broken images)** across all 6 screens (`pw_redesign_100pct_home.png`, `pw_redesign_100pct_shop.png`, `pw_redesign_100pct_packs.png`, `pw_redesign_100pct_cards_detail.png`, `pw_redesign_100pct_tasks.png`, `pw_redesign_100pct_profile.png`) and Gradle 8.9 + JDK 17 built `NextAI_Antistress_v5.3.93_Reconstructed.apk` (`BUILD SUCCESSFUL`).
- **Prevention Rule**:
  - Always extract both `cfg.paths` and `cfg.packs` when unpacking Cocos Creator 3.6.3 bundles so scene/prefab-only `SpriteFrame`s are 100% preserved.
