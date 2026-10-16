# Workspace Standard V2.1.2 Rules (`.agents/rules/workspace-standard.md`)

1. **Single Source of Truth**:
   - Architecture & Contracts: `Docs/Architecture/`, `Docs/ADR/`, `Docs/Contracts/`
   - Institutional Memory: `PROJECT_ERROR.md`, `ACQUIREMENTS.md`, `PROJECT_MEMORY.md`
   - Machine State & Locks: `.ai/state.json`, `.ai/locks.json`, `.ai/reconstruction/ledger.json`
2. **Brand Cleanliness**:
   - Every package, class, method, table, API endpoint, and comment in `CONVERT/` must use NextAI identifiers (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`).
3. **Ad & Billing Safety**:
   - Only Google AdMob Official Test IDs are allowed in client and server configs.
   - All IAP & Subscription purchases are verified through the internal Backend (`POST /api/v1/iap/verify`).
