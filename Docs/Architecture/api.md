# Internal REST API & Sync Architecture (`Docs/Architecture/api.md`)

## 1. Internal API Endpoints Overview
All external third-party telemetry, cloud config, and asset endpoints have been replaced with self-hosted endpoints on the internal TypeScript + Node.js Backend (`http://<host>:<port>/api/v1`):

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/v1/health` | Service health, active port, SQLite OLTP/OLAP row counts |
| `GET` | `/api/v1/catalog/games` | Returns all 55 catalog entries + unlock costs + category tags |
| `GET` | `/api/v1/catalog/bundles` | Returns all 70 asset bundles & file inventories |
| `GET` | `/api/v1/config/remote` | Returns all 31 RemoteConfig parameters & AdMob Test placements |
| `GET` | `/api/v1/profile/:userId` | Retrieves the 60-field `NextAiUserModel` profile state |
| `POST` | `/api/v1/profile/:userId/sync` | Persists dirty-map delta updates from `nextai_ee/*` |
| `POST` | `/api/v1/economy/unlock-game` | Evaluates `KeyCost(game)` and unlocks target game |
| `POST` | `/api/v1/economy/recommend-weight` | Applies `round_0.1(W_action / max(1, k))` across shared category tags |
| `POST` | `/api/v1/gacha/draw` | Executes deterministic 90-card Gacha draw with Pity `[6, 6, 4]` |
| `POST` | `/api/v1/iap/verify` | Server-side verification for all 20 IAP & VIP Subscription SKUs |
| `POST` | `/api/v1/telemetry/batch` | Ingests telemetry events into `fact_telemetry_events` & OLAP facts |
| `GET` | `/api/v1/olap/summary` | Returns real-time OLAP Star-Schema cubes for the CMS Dashboard |
