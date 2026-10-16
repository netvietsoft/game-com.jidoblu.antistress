# ADR-001: Kotlin + Jetpack Compose + Hybrid Interactive Toy Engine

- **Status**: `ACCEPTED`
- **Date**: `2026-10-16`
- **Context**: Requirement #1 of `VAN-HANH/Task.txt` specifies rebuilding the application and games using **Kotlin + Jetpack Compose + optimal architectural choices**, while supporting 48 diverse 2D/3D/ASMR toys and puzzles and running smoothly on a real **SAMSUNG Galaxy A50**.
- **Decision**:
  1. Build the primary Android client in `CONVERT/apps/android/` using **Kotlin + Jetpack Compose** for all 56 UI2 screens/modals (Toy Shelf, Category Tabs, 90-Card Gacha Album, Daily Tasks, Achievements, VIP Shop, DrawMaster AI Tournament) and interactive Canvas/Physics simulation views, paired with an embedded hardware-accelerated HTML5/WebGL bridge for sub-bundle level rendering.
  2. Set `minSdk = 24`, `targetSdk = 35`, `compileSdk = 35` for full compatibility with Samsung Galaxy A50 (Android 11) and modern Android 15 devices.
- **Consequences**: Instant native UI responsiveness, clean reactive MVVM state management (`StateFlow` + 100ms dirty-map persistence), and 100% compatibility across all 48 games and 70 asset bundles.
