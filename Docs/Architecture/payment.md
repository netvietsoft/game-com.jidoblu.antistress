# Sandbox Billing & Server-Side Receipt Verification (`Docs/Architecture/payment.md`)

## 1. Complete 20-SKU Catalog (`iap_products`)
- **15 Consumable & Permanent Unlock IAPs**:
  - `iap.no_popup_ad` ($2.99): Permanently disables popup interstitial & banner ads.
  - `iap.res_pack` ($4.99): Starter Pack (No Popup Ads + 20 Keys + 1,000 Coins).
  - `iap.all_game` ($14.99), `iap.game_pack` ($9.99), `iap.game_a` (10 games, $6.99), `iap.game_b` (5 games, $3.99).
  - `iap.coins_a` (2,000 Coins, `POW=20`, $0.99), `iap.coins_b` (4,000 Coins, `POW=40`, $1.99), `iap.coins_c` (14,800 Coins, `POW=148`, $4.99).
  - `iap.card_a` (4 Collectible Cards, $1.99).
  - `iap.star_a` .. `iap.star_e` (Star/Key resource bundles).
- **2 VIP Subscriptions**:
  - `ias.weekly_vip` ($4.99/week with 3-Day Free Trial): Unlocks all 48 games + removes all ads.
  - `ias.monthly_vip` ($12.99/month): Unlocks all 48 games + removes all ads + daily bonus coins.
- **3 In-Game Ad/Currency Shop Offers**:
  - `video.coin` (+300 Coins per Rewarded Ad, max 10/day), `coin.card` (1 Card for 400 Coins), `video.card` (1 Card for Rewarded Ad).

## 2. Server-Side Receipt Verification Fix (`ERR-20261016-003`)
- Unlike the legacy client which had `serverVerify: false` and hardcoded 2022/2025 timestamps, `NextAiBillingManager.kt` submits every purchase token to `POST /api/v1/iap/verify`, which records the transaction in `fact_iap_transactions` and returns a cryptographically signed UTC expiration timestamp.
