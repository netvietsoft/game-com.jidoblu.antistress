# ADR-003: 100% NextAI Clean-Room Rebranding & Official Google AdMob Test IDs

- **Status**: `ACCEPTED`
- **Date**: `2026-10-16`
- **Context**: Requirements #2, #3, and #4 of `VAN-HANH/Task.txt` require scrubbing all legacy brand names from namespaces, classes, functions, comments, folders, packets, and APIs, replacing them with NextAI brand tokens (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`), and replacing all ad keys with official test keys.
- **Decision**:
  1. Adopt `com.nextai.technology.antistress` as the Android Application ID and root Kotlin package.
  2. Replace the 7 external cross-promotion entries (`play_id 49..55`) with internal NextAI ecosystem discovery cards (`com.nextai.technology.vehiclemaster3d`, `com.nextai.solution.braintest`, etc.).
  3. Bind all 23 ad placement configurations to official Google AdMob Test IDs (`ca-app-pub-3940256099942544~3347511713`).
- **Consequences**: 100% clean-room intellectual property hygiene and zero risk of accidental production ad network violations during testing.
