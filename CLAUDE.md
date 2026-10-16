# AI Coding Assistant Guide (`CLAUDE.md`)

## Quick Reference Commands
- **Backend Build & Start**: `cd Backend && npm run build && npm start` (runs on port `4173` or first free port in `1000..10000`).
- **Backend Tests**: `cd Backend && npm test`.
- **Android Debug APK Build**: `./gradlew :apps:android:assembleDebug`.
- **Android Unit Tests**: `./gradlew :apps:android:testDebugUnitTest`.

## Strict Architectural & Brand Guardrails
1. **Read Memory First**: Always read `PROJECT_ERROR.md`, `ACQUIREMENTS.md`, and `PROJECT_MEMORY.md` before editing any file.
2. **NextAI Clean-Room Brand Rule**: Use only `next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`. Application ID is `com.nextai.technology.antistress`.
3. **AdMob Official Test Keys Only**: Never introduce live production ad unit IDs. Always use `ca-app-pub-3940256099942544~3347511713` and its official test placement IDs.
4. **Preserve Exact Game Economy**: Do not alter `LIST_UNLOCK_RES`, `PITY_LIST = [6, 6, 4]`, `WILD_CARD_TOKEN_NEED = 100`, or the category weight formula `roundToTenths(W_action / max(1, k))`.
