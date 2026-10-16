# NextAI UI2 Design System (`Docs/Design/DESIGN_SYSTEM.md`)

## 1. Visual Identity & Color Palette
- **Shelf Background Gradient**: Warm cream top `#FFF9F0` to soft sand bottom `#F3E8D8`.
- **Brand & Category Accents**:
  - Primary Coral Accent: `#FF6B4A`
  - Secondary Gold Accent: `#FFB800`
  - Relax / Antistress Teal: `#2EC4B6`
  - Challenge Purple: `#8338EC`
  - Casual / Level Blue: `#3A86FF`
  - Success Green: `#09C64C`
  - Coin Gold: `#FFC928`
  - Key Cyan: `#4CC9F0`
  - VIP Crown Orange: `#FF9F1C`
- **10 Collectible Card Pack Shadows**:
  - `PUPPET: #69CCE4`, `FOOD: #DB485E`, `FURNITURE: #09C64C`, `MARINE_LIFE: #E71BBA`, `PLANT: #D96F1A`, `CAR: #EA765C`, `ANIMAL: #D25A0E`, `PRODUCE: #1BBF00`, `GUN: #E1871D`, `BALL: #E43732`.

## 2. Layout Proportions & Motion Language
- **Reference Canvas**: `1080x1920` portrait (`fitWidth = true`), Top Bar height `180px`, Game Card height `450px`, Grid Gap `35px`.
- **Card Entrance Motion**: Staggered `0.08s * index` delay, `0.35s` duration with `backOut` overshoot curve (`s = 1.00158`).
- **Modal Transitions**: `0.2s` quad scale/position open and `0.3s` close.
