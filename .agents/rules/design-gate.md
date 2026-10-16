# Design Gate Enforcement Rules (`.agents/rules/design-gate.md`)

1. **Design Gate Prerequisite**:
   - Tasks with `design_impact: HIGH` (`TASK-006` Android UI & `TASK-007` Modular Games + Web Portal) may only finalize UI layouts after `DESIGN-0001` is marked `APPROVED` in `.ai/design/approved/DESIGN-0001.json`.
2. **Coordinate & Token Fidelity**:
   - Design resolution baseline: `1080x1920` portrait (`fitWidth = true`), top bar `180px`, game card height `450px`, gap `35px`.
   - Color tokens must match `design/approved/DESIGN-0001/design_tokens.json` (NextAI UI2 warm cream shelf `#FFF9F0`..`#F3E8D8`, coral primary `#FF6B4A`, teal relax `#2EC4B6`, purple challenge `#8338EC`, blue casual `#3A86FF`, and 10 card pack shadow accents).
