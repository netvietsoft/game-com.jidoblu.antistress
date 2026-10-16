# Advertising & 9-Tier eCPM Waterfall Architecture (`Docs/Architecture/ads.md`)

## 1. 100% Google AdMob Official Test Keys
In strict compliance with Requirement #4 of `VAN-HANH/Task.txt`, every ad unit across Android (`NextAiAdManager.kt`, `AndroidManifest.xml`), the Web Portal, and Backend (`sdk_ad_placements`) uses **Google AdMob Official Test IDs**:

| Format | Official Google AdMob Test ID | Usage in NextAI Antistress |
| :--- | :--- | :--- |
| **App ID** | `ca-app-pub-3940256099942544~3347511713` | Declared in `AndroidManifest.xml` & `NextAiAdConfig.kt` |
| **Banner** | `ca-app-pub-3940256099942544/6300978111` | Bottom banner in selected puzzle levels |
| **Interstitial** | `ca-app-pub-3940256099942544/1033173712` | Scene transitions (`600ms` debounce + `INTERS_INTERVALS` cooldown) |
| **Rewarded Video** | `ca-app-pub-3940256099942544/5224354917` | +300 Coins shop reward, Free Card draw, Skip Level, Temporary Toy Unlock |
| **Native Advanced** | `ca-app-pub-3940256099942544/2247696110` | Native card overlay (`admob_native_card.xml` spec) |
| **App Open** | `ca-app-pub-3940256099942544/9257395921` | Cold/warm app resume placement |

## 2. Simulated 9-Tier eCPM Waterfall & Pacing Engine
- Preserves the 9-tier eCPM floor waterfall structure (Tiers 1..9 cascading down to the base unit) while binding every tier to Google's official test ad units so zero real ad network traffic or production publisher leakage can occur.
- Respects `!userModel.subExpireValid && !userModel.payForNoAd`, automatically muting game audio during ad display and resuming audio on dismissal.
