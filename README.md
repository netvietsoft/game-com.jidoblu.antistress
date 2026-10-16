# NextAI Antistress Toy Shelf & Casual Puzzle Collection (`com.nextai.technology.antistress`)

> **Enterprise Clean-Room Reconstruction V2.1.2** — Built with **Android Kotlin + Jetpack Compose + Hybrid HTML5/Canvas + TypeScript/Node.js OLAP Backend**.

---

## 1. Executive Overview

**NextAI Antistress Relaxation Toys & Mini-Games** (`com.nextai.technology.antistress` v5.4.0-nextai, build `10400`) is a full-parity, clean-room multi-platform reconstruction under the **NextAI Technology** brand ecosystem (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`).

### Key Highlights
- **Native Android App (`apps/android/`)**: Built with **Kotlin + Jetpack Compose** (Material 3 + NextAI UI2 Custom Design System) and a hybrid interactive simulation canvas/runtime engine supporting all **48 playable antistress toys & puzzle mini-games** plus **7 NextAI Ecosystem Discovery entries** across **70 modular asset bundles (4,642 files, 63.18 MB)**.
- **Dedicated Modular Games Hub (`games/`)**: All **48 playable games** are extracted into standalone, self-contained modular directories (`games/01_thinkingChess` through `games/48_gunSimulator`) with manifest metadata, deterministic physics/logic controllers, and interactive HTML5/Canvas runners.
- **Unified HTML5 Web Game Portal (`apps/web/`)**: Responsive browser-based game portal aggregating all 48 playable toys & mini-games, Category Filter Tabs (`ALL`, `CASUAL`, `RELAX`, `CHALLENGE`), Gacha Card Collection (90 cards across 10 packs), Daily Tasks, and DrawMaster AI Tournament.
- **Self-Hosted TypeScript + Node.js Backend (`Backend/`)**: Runs automatically on an available port in range **`1000..10000`** (default **`4173`**), providing REST APIs, a live Web CMS Dashboard (`/cms`), Relational & OLAP Star-Schema SQLite storage (`data/nextai_antistress_olap.db`), and static CDN serving for all 70 asset bundles and the Web Game Portal.
- **100% Google AdMob Official Test Keys**: All ad placements (Banner, Interstitial, Rewarded Video, Native Overlay, App Open) and the simulated 9-tier eCPM mediation waterfall exclusively use official Google AdMob Test IDs (`ca-app-pub-3940256099942544~3347511713`).

---

## 2. Repository Structure (`CONVERT/`)

```text
CONVERT/
├── README.md                          # Project overview & quickstart guide
├── AGENTS.md                          # Multi-agent orchestration & operating charter
├── PROJECT_ERROR.md                   # Institutional error ledger & root-cause remediation
├── ACQUIREMENTS.md                    # Verified technical acquirements & architecture standards
├── PROJECT_MEMORY.md                  # Persistent architectural & domain memory
├── TASK_LOG.md                        # Chronological execution log across all 14 tasks
├── UPDATETODOS.md                     # Completed & verified checklist of all requirements
├── Tasksrequiring.md                  # External production credentials & hardware handover checklist
├── LIBRARY.MD                         # Complete inventory of Android, Web, and Backend libraries
├── CLAUDE.md                          # AI assistant quick-reference instructions
├── .clinerules                        # Automated guardrails & brand hygiene rules
├── .gitignore                         # Git ignore configuration
├── .env.example                       # Environment template for Backend & Android endpoints
├── .agents/                           # Agent rules, skills, and UI Designer specifications
├── .ai/                               # Machine-readable state, schemas, task records & handoffs
├── Docs/                              # Architecture, ADRs, OpenAPI & DB Contracts, Design, Parity
├── design/                            # Approved DESIGN-0001 tokens, specs, and Visual QA report
├── Backend/                           # TypeScript + Node.js API, CMS, Relational & OLAP Server
├── games/                             # 48 standalone modular game packages (01..48) + registry
└── apps/
    ├── android/                       # Kotlin + Jetpack Compose Android Client (minSdk 24, targetSdk 35)
    └── web/                           # Unified HTML5 Web Game Portal aggregating all 48 games
```

---

## 3. Quick Start Guide

### 3.1. Start the TypeScript + Node.js Backend, CMS & Web Portal
```bash
cd Backend
npm install
npm run build
npm start
```
- The server scans ports `4173` (or `1000..10000`) and launches:
  - **Health & Status API**: `http://localhost:4173/api/v1/health`
  - **CMS Admin Dashboard**: `http://localhost:4173/cms`
  - **Unified HTML5 Web Game Portal**: `http://localhost:4173/web-portal/`
  - **Standalone Modular Games**: `http://localhost:4173/games-hub/`

### 3.2. Build & Install the Android App (Samsung A50 Real Device Verification)
```bash
./gradlew :apps:android:assembleDebug
adb connect 192.168.1.2:35977
adb -s 192.168.1.2:35977 install -r apps/android/build/outputs/apk/debug/android-debug.apk
```
