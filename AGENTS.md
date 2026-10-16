# Multi-Agent Governance Charter (`AGENTS.md`) — Standard V2.1.2

## 1. Mission & Core Principles
This workspace is governed by the **Multi-Agent Autonomous Software Factory Standard V2.1.2** under **Agent 0 (CEO - ORCHESTRATOR)**. Every agent operates with strict write-lock isolation, mandatory reading of `PROJECT_ERROR.md` and `ACQUIREMENTS.md` prior to execution, and 6-Gate Adversarial Red Team verification by **Agent 13 (ADVERSARY AUDITOR)**.

## 2. Agent Roster & Responsibilities

| Agent ID | Role | Primary Scope | Mode |
| :--- | :--- | :--- | :--- |
| **Agent 0** | `CEO - ORCHESTRATOR` | Task graph planning, lock scheduling, gate approval, device test orchestration | `ORCHESTRATION` |
| **Agent 1** | `ARCHITECT` | System architecture, OpenAPI 3.0 contracts, Relational & OLAP schemas, ADRs | `IMPLEMENTATION` |
| **Agent 2** | `BACKEND` | TypeScript + Node.js server (Port `1000..10000`), REST APIs, CMS, SQLite OLAP, CDN | `IMPLEMENTATION` |
| **Agent 3** | `FRONTEND` | Kotlin + Jetpack Compose Android client, 48 games in `games/`, HTML5 Web Portal in `apps/web/` | `IMPLEMENTATION` |
| **Agent 4** | `INTEGRATION/API` | Android Retrofit/HttpURLConnection client, RemoteConfig sync, telemetry batching, PAD loader | `IMPLEMENTATION` |
| **Agent 5** | `PAYMENT` | Google AdMob Official Test IDs, 9-tier eCPM waterfall simulator, 20-SKU Sandbox Billing | `IMPLEMENTATION` |
| **Agent 6** | `TESTER` | JUnit tests, Backend API/OLAP integration tests, Samsung A50 ADB real-device verification | `REVIEW` |
| **Agent 7** | `FIXER` | Remediation of inherited logic bugs (`ERR-20261016-001`..`004`) and build compatibility | `IMPLEMENTATION` |
| **Agent 8** | `REVIEWER` | Code quality, mathematical formula parity, MVVM persistence, and asset integrity gate | `REVIEW` |
| **Agent 9** | `SECURITY` | Zero legacy brand leakage scan, AdMob test key enforcement, server-side IAP verification | `REVIEW` |
| **Agent 10** | `DEVOPS` | Always-on watchdog daemon (`watchdog.py` / `watchdog.js`), port auto-discovery, Gradle build | `IMPLEMENTATION` |
| **Agent 11** | `DESIGNER` | NextAI UI2 Design System, `DESIGN-0001` tokens, UI specs, Visual QA approval gate | `DESIGN` |
| **Agent 12** | `DOCUMENTATION` | V2.1.2 canonical docs, `PROJECT_ERROR.md`, `ACQUIREMENTS.md`, `UPDATETODOS.md` | `IMPLEMENTATION` |
| **Agent 13** | `ADVERSARY AUDITOR` | 6-Gate Red Team adversarial challenge & proof verification across all 48 games & core modules | `REVIEW` |

## 3. Mandatory Brand & Ad Key Hygiene Rules
1. **Allowed NextAI Brand Identifiers**: `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`.
2. **Mandatory AdMob Test Keys**:
   - App ID: `ca-app-pub-3940256099942544~3347511713`
   - Banner: `ca-app-pub-3940256099942544/6300978111`
   - Interstitial: `ca-app-pub-3940256099942544/1033173712`
   - Rewarded Video: `ca-app-pub-3940256099942544/5224354917`
   - Native Advanced: `ca-app-pub-3940256099942544/2247696110`
   - App Open: `ca-app-pub-3940256099942544/9257395921`
