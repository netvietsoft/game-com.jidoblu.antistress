# Complete Library & Dependency Inventory (`LIBRARY.MD`)

## 1. Android Client (`CONVERT/apps/android/`) — Kotlin + Jetpack Compose
| Library / Artifact | Version | Purpose |
| :--- | :--- | :--- |
| `org.jetbrains.kotlin:kotlin-stdlib` | `1.9.24` | Core Kotlin language runtime |
| `androidx.core:core-ktx` | `1.13.1` | Android Kotlin extensions & Vibrator/Haptic APIs |
| `androidx.lifecycle:lifecycle-runtime-ktx` | `2.8.2` | Lifecycle-aware coroutines & reactive state |
| `androidx.activity:activity-compose` | `1.9.0` | Jetpack Compose Activity host |
| `androidx.compose:compose-bom` | `2024.06.00` | Jetpack Compose Bill of Materials |
| `androidx.compose.ui:ui` | `1.6.8` | Compose UI core, Canvas, 2D physics & touch gesture handling |
| `androidx.compose.material3:material3` | `1.2.1` | Material 3 components styled with NextAI UI2 tokens |
| `org.jetbrains.kotlinx:kotlinx-coroutines-android` | `1.8.1` | Asynchronous 100ms dirty-map persistence & API calls |
| `junit:junit` | `4.13.2` | Deterministic unit testing of math, economy, and gacha formulas |

## 2. Backend Server (`CONVERT/Backend/`) — TypeScript + Node.js
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.19.2` | HTTP REST API server, CMS router, and static asset/portal hosting |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing for Android & HTML5 Web Portal |
| `better-sqlite3` | `^11.3.0` | High-performance embedded Relational OLTP & OLAP Star-Schema engine |
| `typescript` | `^5.5.4` | Strict static typing across Backend models, routes, and OLAP queries |
| `tsx` | `^4.19.0` | Fast TypeScript execution for development & seed scripts |

## 3. Unified HTML5 Web Portal (`CONVERT/apps/web/`) & Modular Games (`CONVERT/games/`)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| `HTML5 Canvas 2D / WebGL` | `Living Standard` | 60 FPS interactive physics, draw-line collider, and toy simulation |
| `Web Audio API` | `Living Standard` | Multi-channel low-latency playback for 342 MP3/OGG sound effects |
| `ES6 Proxy & LocalStorage` | `ES2022` | Reactive `nextai_ee/*` persistence & Backend telemetry sync |
