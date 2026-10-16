# System Architecture Overview (`Docs/Architecture/overview.md`)

## 1. End-to-End Multi-Platform Architecture

```mermaid
flowchart TD
    subgraph AndroidClient["Android Client: Kotlin + Jetpack Compose (com.nextai.technology.antistress)"]
        ComposeUI["Jetpack Compose UI2 Layer<br/>(ToyShelf, Collection, Tasks, VIP Shop, DrawMaster)"]
        HybridEngine["Hybrid Simulation & 2D/3D Toy Engine<br/>(48 Playable Toys & Mini-Games + Haptics + Audio)"]
        MVVMStore["Reactive Dirty-Map State Store<br/>(NextAiUserModel - 60 Serialized Fields 'nextai_ee/*')"]
        NextAiSdk["NextAI SDK Bridge (com.nextai.solution.sdk)<br/>(AdMob Official Test IDs + 9-Tier Waterfall + Sandbox Billing)"]
    end

    subgraph WebAndGames["Modular Games Hub & HTML5 Web Portal"]
        GamesDir["CONVERT/games/01..48<br/>(48 Self-Contained Modular Game Packages)"]
        WebPortal["CONVERT/apps/web/<br/>(Unified HTML5 Web Game Portal)"]
    end

    subgraph BackendServer["CONVERT/Backend/ (TypeScript + Node.js on Port 1000..10000)"]
        RestAPI["Express REST API (/api/v1/*)<br/>(Catalog, Config, Profile Sync, Gacha, IAP Verify, Telemetry)"]
        CMSWeb["Live Ops CMS Dashboard (/cms)<br/>(Real-time KPIs, RemoteConfig Editor, Ad Waterfall Control)"]
        AssetCDN["Internal Asset Bundle CDN (/assets & /api/v1/assets)<br/>(70 Asset Bundles - 4,642 Files - 63.18 MB)"]
        SQLiteDB["Dual SQLite Engine (better-sqlite3)<br/>(9 Relational OLTP Tables + 9 OLAP Star-Schema Tables)"]
    end

    ComposeUI --> HybridEngine
    ComposeUI --> MVVMStore
    ComposeUI --> NextAiSdk
    HybridEngine --> GamesDir
    WebPortal --> GamesDir
    MVVMStore <-->|"REST JSON Sync"| RestAPI
    NextAiSdk <-->|"Receipt Verify & Ad Config"| RestAPI
    WebPortal <-->|"Catalog & OLAP Events"| RestAPI
    RestAPI --> SQLiteDB
    CMSWeb --> SQLiteDB
    HybridEngine <-->|"On-Demand Bundle Load"| AssetCDN
```

## 2. Core Architectural Pillars
1. **Clean-Room NextAI Identity**: Complete replacement of all legacy namespaces with `com.nextai.technology.antistress`, `com.nextai.solution.sdk`, and `com.nextai.global.bridge`.
2. **Reactive 100ms Dirty-Map Persistence**: High-frequency toy interactions mutate in-memory state immediately for 60 FPS responsiveness while flushing dirty keys to local storage (`nextai_ee/*`) every `100ms` and syncing to the Backend.
3. **Unified Multi-Target Game Delivery**: All 48 playable toys & mini-games share a unified manifest and asset bundle contract across Android Jetpack Compose, standalone `CONVERT/games/` packages, and the `CONVERT/apps/web/` HTML5 Web Portal.
