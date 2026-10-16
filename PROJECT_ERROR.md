# Project Error Ledger (`PROJECT_ERROR.md`)

> **Governance Rule**: All agents MUST read `PROJECT_ERROR.md` before executing any task and record any discovered defects, inherited bugs, or build/device issues with full root cause, fix, verification, and prevention rules.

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
