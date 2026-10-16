# Backend Architecture: TypeScript + Node.js Server, CMS & CDN (`Docs/Architecture/backend.md`)

## 1. Dynamic Port Discovery (`1000..10000`)
- Located in `CONVERT/Backend/src/server.ts`.
- On startup, the server checks `PREFERRED_PORT` (default `4173`); if busy, it scans ports sequentially from `1000` to `10000` until it binds an available port, writing the active port to `Backend/.runtime-port`.

## 2. Core Subsystems
1. **REST API Router (`/api/v1/*`)**:
   - Serves catalog metadata (55 entries), asset bundle manifests (70 bundles), RemoteConfig (31 keys), player profile state sync (`nextai_ee/*`), server-verified Card Gacha draws, IAP/VIP receipt verification, DrawMaster leaderboard updates, and OLAP analytical reports.
2. **Live Operations CMS (`/cms`)**:
   - Built-in web administration dashboard displaying real-time OLAP KPIs, catalog unlock metrics, Gacha pity distribution, Ad waterfall eCPM floors, and RemoteConfig live editing.
3. **Static Asset Bundle CDN & Portal Host**:
   - Serves all **70 asset bundles (`4,642` files, `63.18 MB`)** under `/assets/bundles/`, the 48 standalone games under `/games-hub/`, and the unified Web Game Portal under `/web-portal/`.
