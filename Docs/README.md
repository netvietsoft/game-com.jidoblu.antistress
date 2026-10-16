# NextAI Antistress Documentation Hub (`Docs/README.md`)

Welcome to the canonical V2.1.2 engineering documentation for **NextAI Antistress Toy Shelf & Casual Puzzle Collection** (`com.nextai.technology.antistress`).

## Documentation Map
1. **Governance & Structure**:
   - [`rules.md`](./rules.md) — Workspace Standard V2.1.2 engineering & brand hygiene rules
   - [`CAU_TRUC_THU_MUC.md`](./CAU_TRUC_THU_MUC.md) — Full workspace directory blueprint
2. **System Architecture (`Architecture/`)**:
   - [`overview.md`](./Architecture/overview.md) — End-to-end multi-platform architecture
   - [`frontend.md`](./Architecture/frontend.md) — Android Kotlin + Jetpack Compose + Hybrid Canvas & Web Portal
   - [`backend.md`](./Architecture/backend.md) — TypeScript + Node.js Server (Port `1000..10000`), CMS & CDN
   - [`database.md`](./Architecture/database.md) — Relational (OLTP) & Star-Schema (OLAP) SQLite design
   - [`api.md`](./Architecture/api.md) — Internal REST API & RemoteConfig synchronization
   - [`ads.md`](./Architecture/ads.md) — Google AdMob Official Test IDs & 9-Tier eCPM Waterfall
   - [`payment.md`](./Architecture/payment.md) — 20-SKU Sandbox Billing & Server-Side Receipt Verification
   - [`security.md`](./Architecture/security.md) — Clean-room brand isolation, integrity & security gates
3. **Architecture Decision Records (`ADR/`)**:
   - [`ADR-001`](./ADR/ADR-001-kotlin-compose-hybrid-engine.md) — Kotlin + Jetpack Compose + Hybrid Interactive Engine
   - [`ADR-002`](./ADR/ADR-002-backend-ts-sqlite-olap.md) — TypeScript + Node.js + Dual OLTP/OLAP SQLite Backend
   - [`ADR-003`](./ADR/ADR-003-nextai-rebrand-and-test-ads.md) — NextAI Ecosystem Rebrand & Official AdMob Test Keys
   - [`ADR-004`](./ADR/ADR-004-modular-games-and-html5-portal.md) — Dedicated 48-Game Modular Hub & Unified HTML5 Web Portal
4. **System Contracts (`Contracts/`)**:
   - [`openapi.yaml`](./Contracts/openapi.yaml) — OpenAPI 3.0.3 specification for all internal endpoints
   - [`database-schema.md`](./Contracts/database-schema.md) — Complete DDL for 9 OLTP + 9 OLAP tables
   - [`error-codes.md`](./Contracts/error-codes.md) — Standardized client & server error taxonomy
   - [`events.md`](./Contracts/events.md) — 11 Telemetry event schemas & OLAP ingestion pipeline
5. **Design System & Visual QA (`Design/`, `Workflows/`, `Agents/`)**:
   - [`DESIGN_SYSTEM.md`](./Design/DESIGN_SYSTEM.md), [`ui-principles.md`](./Design/ui-principles.md), [`visual-qa.md`](./Design/visual-qa.md)
   - [`Workflows/design.md`](./Workflows/design.md), [`Agents/designer.md`](./Agents/designer.md)
6. **Clean-Room Reconstruction & Parity (`Reconstruction/` & `Changelog/`)**:
   - [`Reconstruction/overview.md`](./Reconstruction/overview.md), [`Reconstruction/parity.md`](./Reconstruction/parity.md)
   - [`Changelog/CHANGELOG.md`](./Changelog/CHANGELOG.md)
