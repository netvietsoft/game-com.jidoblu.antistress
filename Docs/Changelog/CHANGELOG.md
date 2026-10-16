# Changelog (`Docs/Changelog/CHANGELOG.md`)

## [5.4.0-nextai] — 2026-10-16
### Added
- **Android Native Client (`apps/android/`)**: Built with Kotlin + Jetpack Compose under `com.nextai.technology.antistress` (`minSdk 24`, `targetSdk 35`).
- **Modular Games Directory (`games/`)**: 48 standalone, self-contained game packages (`01_thinkingChess` .. `48_gunSimulator`).
- **Unified HTML5 Web Game Portal (`apps/web/`)**: Full browser-based game hub aggregating all 48 games, Gacha Collection, Tasks, and DrawMaster Tournament.
- **TypeScript + Node.js Backend (`Backend/`)**: Auto-port discovery (`1000..10000`, default `4173`), REST APIs, CMS Dashboard (`/cms`), 9 Relational OLTP tables, and 9 OLAP Star-Schema tables.
### Changed
- **100% NextAI Rebranding**: Replaced all legacy package, class, method, and config identifiers with `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`.
- **100% Google AdMob Official Test IDs**: Bound all 23 ad placements to official Google AdMob test units (`ca-app-pub-3940256099942544~3347511713`).
### Fixed
- Fixed `ERR-20261016-001` (Duplicate TaskEnum `994` collision between `WORLD_UNLOCK_COUNT` and `PLAYED_GAME_COUNT`).
- Fixed `ERR-20261016-002` (Category filter returning empty array and causing `NaN` in `setGameRecommendWeight`).
- Fixed `ERR-20261016-003` (Hardcoded expired VIP subscription timestamps).
- Fixed `ERR-20261016-004` (`minSdk 24` & lazy sub-bundle memory management for smooth 60 FPS on Samsung Galaxy A50).
