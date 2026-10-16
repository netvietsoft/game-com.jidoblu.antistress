# Feature, Mathematical & Asset Parity Matrix (`Docs/Reconstruction/parity.md`)

| Subsystem / Metric | Source Baseline | NextAI Reconstruction (`CONVERT/`) | Parity Status |
| :--- | :---: | :---: | :---: |
| **Playable Toys & Mini-Games** | 48 (`play_id 1..48`) | 48 in `apps/android/`, `games/`, and `apps/web/` | ✅ **100% Parity** |
| **Discovery Catalog Cards** | 7 (`play_id 49..55`) | 7 NextAI Ecosystem Discovery Cards | ✅ **100% Rebranded** |
| **Modular Asset Bundles** | 70 bundles (`4,642` files, `63.18 MB`) | 70 bundles (`4,642` files, `63.18 MB`) | ✅ **100% Parity** |
| **Push Pop Level Sub-Bundles** | 14 (`thinkingChess_0..13`, 100 levels) | 14 bundles, 100 silicone board levels | ✅ **100% Parity** |
| **Initial Unlocked Games** | First 8 games in `GAME_SORT` | First 8 games unlocked by default | ✅ **100% Parity** |
| **Key Unlock Cost Formula** | `LIST_UNLOCK_RES[max(1, sort - 30 + 3)]` | Exact formula in Kotlin, TS, and JS | ✅ **100% Parity** |
| **Dynamic Recommend Weight** | `round_0.1(W_action / k)` (had `NaN` bug) | `round_0.1(W_action / max(1, k))` (`NaN` fixed) | ✅ **100% + Fixed** |
| **Collectible Card Album** | 10 Packs $\times$ 9 Cards = 90 Cards, Pity `[6,6,4]` | 10 Packs $\times$ 9 Cards = 90 Cards, Pity `[6,6,4]` | ✅ **100% Parity** |
| **Daily Tasks & Achievements** | 5 Daily Chains + 29 Achievement Chains | 5 Daily Chains + 29 Achievement Chains (Enum 994/995 fixed) | ✅ **100% + Fixed** |
| **DrawMaster AI Tournament** | 9 AI Bots (`bison`..`walrus`) + Player | 9 AI Bots (`bison`..`walrus`) + Player | ✅ **100% Parity** |
| **Localization Languages** | 18 Enum IDs / 11 Active Dictionaries | 18 Enum IDs / 11 Active Dictionaries | ✅ **100% Parity** |
| **Ad Mediation Placements** | 23 Placements (Production Keys) | 23 Placements (100% Google AdMob Official Test IDs) | ✅ **100% Compliant** |
| **IAP & VIP Subscriptions** | 20 SKUs (Client-only check) | 20 SKUs + Backend Receipt Verification | ✅ **100% + Secured** |
