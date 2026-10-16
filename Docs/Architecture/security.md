# Security, Brand Hygiene & Anti-Tamper Architecture (`Docs/Architecture/security.md`)

## 1. Clean-Room Brand Isolation
- All legacy third-party integrity wrappers, obfuscated ad reflection hooks, and hardcoded AES-256-CBC plugin blobs have been removed.
- Replaced with transparent, type-safe Kotlin & TypeScript modules under `com.nextai.technology.antistress` and `com.nextai.solution.sdk`.

## 2. Security Controls Implemented
1. **Zero Hardcoded Production Secrets**: All configurations load from environment variables (`.env`) or the internal Backend (`/api/v1/config/remote`).
2. **Server-Authoritative Economy & IAP**: Purchase receipts and gacha draws are validated by the Backend SQLite transaction engine.
3. **Automated Brand & Ad Key Audit Gate**: Enforced by `Agent 9 (SECURITY)` and `Agent 13 (ADVERSARY AUDITOR)` across every file in `CONVERT/`.
