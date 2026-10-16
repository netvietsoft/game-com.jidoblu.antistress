# Standardized API & Client Error Codes (`Docs/Contracts/error-codes.md`)

| Code | HTTP Status | Symbol | Description |
| :--- | :---: | :--- | :--- |
| `NEXTAI-ERR-4001` | `400` | `INVALID_GAME_ID` | Requested `play_id` is outside `1..55` |
| `NEXTAI-ERR-4002` | `400` | `INSUFFICIENT_KEYS` | Player key balance is below `LIST_UNLOCK_RES[max(1, sort - 30 + 3)]` |
| `NEXTAI-ERR-4003` | `400` | `INSUFFICIENT_COINS` | Player coin balance is insufficient for card/hint purchase |
| `NEXTAI-ERR-4004` | `400` | `INSUFFICIENT_WILDCARD_TOKENS` | Player has fewer than `100` Wild Card tokens |
| `NEXTAI-ERR-4041` | `404` | `BUNDLE_NOT_FOUND` | Requested asset bundle is not in the 70-bundle registry |
| `NEXTAI-ERR-4291` | `429` | `AD_COOLDOWN_ACTIVE` | Interstitial request rejected by `600ms` debounce or scene cooldown |
| `NEXTAI-ERR-5001` | `500` | `OLAP_QUERY_ERROR` | Internal SQLite OLAP aggregation error |
