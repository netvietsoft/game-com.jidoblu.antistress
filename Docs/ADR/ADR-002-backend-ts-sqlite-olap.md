# ADR-002: TypeScript + Node.js Backend with Dual OLTP/OLAP SQLite & Auto-Port `1000..10000`

- **Status**: `ACCEPTED`
- **Date**: `2026-10-16`
- **Context**: Requirement #5 of `VAN-HANH/Task.txt` mandates replacing all external APIs with a self-hosted Backend in `Backend/` comprising API, CMS, Server, and Relational & OLAP Schemas written in TypeScript + Node.js, seeded with sample data, and dynamically binding a free port in `1000..10000`.
- **Decision**:
  1. Implement `CONVERT/Backend/` in strict TypeScript on Node.js + Express + `better-sqlite3`.
  2. Include an automatic TCP port scanner covering `1000..10000` (preferring `4173`).
  3. Create 9 normalized Relational (OLTP) tables and 9 Star-Schema Analytical (OLAP) tables (`dim_date`, `dim_game`, `dim_user_cohort`, `dim_ad_placement`, `fact_telemetry_events`, `fact_level_sessions`, `fact_iap_transactions`, `fact_ad_impressions`, `fact_gacha_draws`) pre-seeded with 100% of catalog, bundle, card, level curve, IAP, and cohort data.
- **Consequences**: Zero external cloud dependency, instant local/LAN deployment, and rich real-time OLAP analytics in the `/cms` dashboard.
