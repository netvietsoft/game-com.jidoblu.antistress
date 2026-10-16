# ADR-004: Dedicated 48-Game Modular Directory (`games/`) & Unified HTML5 Web Portal (`apps/web/`)

- **Status**: `ACCEPTED`
- **Date**: `2026-10-16`
- **Context**: Requirements #9 and #10 of `VAN-HANH/Task.txt` require placing individual games in a dedicated games aggregation directory and building a unified HTML5 web game portal aggregating all available games.
- **Decision**:
  1. Create `CONVERT/games/` containing 48 modular directories (`01_thinkingChess` .. `48_gunSimulator`) + `games_registry.json`, where each game can be launched standalone or embedded.
  2. Create `CONVERT/apps/web/` as a unified HTML5 Web Game Portal that loads `games_registry.json`, provides the complete UI2 Shelf, Category Tabs, 90-Card Gacha, Tasks, DrawMaster Tournament, and embeds all 48 games seamlessly.
- **Consequences**: Every mini-game is independently testable, reusable across Android and Web, and verifiable by the 6-Gate Adversarial Auditor.
