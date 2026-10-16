# Telemetry Event Contract & OLAP Mapping (`Docs/Contracts/events.md`)

## 1. 11 Standardized Event Types
All 11 telemetry event categories are batched by the Android & Web clients to `POST /api/v1/telemetry/batch` and written to `fact_telemetry_events`:

1. `level`: Level start, win, lose, skip, duration, and press/score counters across `play_id 1..48`.
2. `Load`: Cold start, bundle load latency, and scene transition timings.
3. `game_error`: Runtime exception and physics/asset diagnostic logs.
4. `in_app_product`: Sandbox IAP & VIP subscription funnel events (also indexed in `fact_iap_transactions`).
5. `UE`: User engagement interactions (category tab swipes, favorite heart toggles, random game dice clicks).
6. `Res`: Coin and Key source/sink ledger events.
7. `JS_DEBUG`: Hybrid canvas/script diagnostic markers.
8. `DownAssets`: Sub-bundle download start/completion metrics.
9. `card`: Collectible card draws, pity triggers, and WildCard minting (also indexed in `fact_gacha_draws`).
10. `peripheral`: Haptic feedback triggers and audio state changes.
11. `pad`: On-demand asset pack delivery lifecycle events.

## 2. Global User Properties Attached to Every Event
- `game_login_day`, `played_game_count`, `unlock_game_count`, `rc_inter_delay`, `rc_home_sort_str`, `user_personal_tag`.
