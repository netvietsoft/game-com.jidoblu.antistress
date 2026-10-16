# Design Gate Workflow (`Docs/Workflows/design.md`)

1. **Phase 1 — Token & Spec Extraction**: Agent 11 extracts and rebrands design tokens and screen specifications into `design/approved/DESIGN-0001/`.
2. **Phase 2 — Gate Approval**: Agent 11 and Agent 0 record approval in `.ai/design/approved/DESIGN-0001.json`.
3. **Phase 3 — Multi-Platform Implementation**: Agent 3 implements the approved design across Android Jetpack Compose (`apps/android/`), standalone games (`games/`), and the HTML5 Web Portal (`apps/web/`).
4. **Phase 4 — Visual QA Audit**: Agent 11 & Agent 13 verify pixel, color, animation, and asset fidelity.
