# DESIGN_SYSTEM.md — 100% Exact Cocos `UI_2` & `UI2_collection` Design System (DESIGN-0001)

- **Design ID:** `DESIGN-0001`
- **Status:** `APPROVED` (100% 1:1 Baseline for Designer Redesign)
- **Reference Canvas:** `1080 × 1920 px` (`360 × 640 dp` Portrait)
- **Token Manifests:** [SOURCE/Redesign/design_tokens.json](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/SOURCE/Redesign/design_tokens.json) & [CONVERT/design/approved/DESIGN-0001/design_tokens.json](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/CONVERT/design/approved/DESIGN-0001/design_tokens.json)
- **Android XML Resources:** [colors.xml](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/CONVERT/apps/android/src/main/res/values/colors.xml), [dimens.xml](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/CONVERT/apps/android/src/main/res/values/dimens.xml), `res/drawable/*.xml`, `res/drawable-nodpi/*.png`, `res/layout/*.xml`
- **Extracted Sprite Library:** `542` cropped lossless PNGs in `SOURCE/Redesign/assets/` & `CONVERT/apps/android/src/main/assets/ui2_extracted/`

---

## 1. Exact Color Palette (`UI_2` & `UI2_collection`)

### 1.1 Shell & Navigation Surfaces
| Token Name | XML Resource | Hex Value | Usage in `UI_2` |
| :--- | :--- | :--- | :--- |
| `top_bar_bg` | `@color/ui2_top_bar_bg` | `#4114C5` | Top HUD bar (`top` node, height `180px` / `60dp`) |
| `res_pill_bg` | `@color/ui2_res_pill_bg` | `#280B82` | Coin / Key / Card dark purple pill container |
| `res_pill_plus_green` | `@color/ui2_res_pill_plus_green` | `#1CE65A` | Green `+` button on resource pills (`coin_more.png`) |
| `main_purple_bg` | `@color/ui2_main_purple_bg` | `#4318C9` | Shop, Collection, and Tasks main purple background |
| `home_scroll_bg` | `@color/ui2_home_scroll_bg` | `#EFEFEF` | Home game grid scroll area background |
| `bottom_nav_bg` | `@color/ui2_bottom_nav_bg` | `#6D3DF2` | Bottom 4-tab navigation bar (`bottom_bg.png`) |
| `bottom_nav_active` | `@color/ui2_bottom_nav_active` | `#8B5CF6` | Active bottom navigation tab highlight |
| `classify_tab_selected_bg` | `@color/ui2_classify_tab_selected_bg` | `#FFFFFF` | Active category filter tab (`ALL`, `LEVEL`, `RELAX`, `CHALLENGE`) |
| `classify_tab_selected_text` | `@color/ui2_classify_tab_selected_text` | `#7334DF` | Active category filter tab label |
| `classify_tab_unselected_bg` | `@color/ui2_classify_tab_unselected_bg` | `#7B3FE4` | Inactive category filter tab background |

### 1.2 8 Game Card Backgrounds & Title Shadow Colors (`homeGameIcon_UI2.ts`)
Cycle order defined in `RemoteConfig.UI2_GAMELIST_COLOR_SORT`: `[6, 0, 2, 4, 7, 3, 1, 5]`.

| Index | Color Name | XML Resource | Shadow Hex | Extracted Sprite (`UI_2`) |
| :---: | :--- | :--- | :---: | :--- |
| `0` | Cyan | `@color/ui2_card_bg_0_cyan` | `#31A4D9` | `ui2/res/texture/home/home_gameItem_bg_cyan.png` |
| `1` | Turquoise | `@color/ui2_card_bg_1_turquoise` | `#22B262` | `ui2/res/texture/home/home_gameItem_bg_turquoise.png` |
| `2` | Green | `@color/ui2_card_bg_2_green` | `#4C9F16` | `ui2/res/texture/home/home_gameItem_bg_green.png` |
| `3` | Yellow | `@color/ui2_card_bg_3_yellow` | `#D78900` | `ui2/res/texture/home/home_gameItem_bg_yellow.png` |
| `4` | Orange | `@color/ui2_card_bg_4_orange` | `#CE6508` | `ui2/res/texture/home/home_gameItem_bg_orange.png` |
| `5` | Red | `@color/ui2_card_bg_5_red` | `#E84E68` | `ui2/res/texture/home/home_gameItem_bg_red.png` |
| `6` | Pink | `@color/ui2_card_bg_6_pink` | `#F656AD` | `ui2/res/texture/home/home_gameItem_bg_pink.png` |
| `7` | Purple | `@color/ui2_card_bg_7_purple` | `#BF50DE` | `ui2/res/texture/home/home_gameItem_bg_purple.png` |
| Locked | Grey | `@color/lock_shadow` | `#8D8D8D` | `ui2/res/texture/home/home_gameItem_bg_unlock.png` |

### 1.3 10 Card Pack Shadow Colors (`ResModel_UI2.ts` & `UI2_collection`)
| Pack ID | Pack Code | XML Resource | Shadow Hex | Extracted Pack Sprite |
| :---: | :--- | :--- | :---: | :--- |
| `0` | `PUPPET` | `@color/pack_puppet` | `#69CCE4` | `collection/texture/packs/PUPPET.png` |
| `1` | `FOOD` | `@color/pack_food` | `#DB485E` | `collection/texture/packs/FOOD.png` |
| `2` | `FURNITURE` | `@color/pack_furniture` | `#09C64C` | `collection/texture/packs/FURNITURE.png` |
| `3` | `MARINE_LIFE` | `@color/pack_marine_life` | `#E71BBA` | `collection/texture/packs/MARINE_LIFE.png` |
| `4` | `PLANT` | `@color/pack_plant` | `#D96F1A` | `collection/texture/packs/PLANT.png` |
| `5` | `CAR` | `@color/pack_car` | `#EA765C` | `collection/texture/packs/CAR.png` |
| `6` | `ANIMAL` | `@color/pack_animal` | `#D25A0E` | `collection/texture/packs/ANIMAL.png` |
| `7` | `PRODUCE` | `@color/pack_produce` | `#1BBF00` | `collection/texture/packs/PRODUCE.png` |
| `8` | `GUN` | `@color/pack_gun` | `#E1871D` | `collection/texture/packs/GUN.png` |
| `9` | `BALL` | `@color/pack_ball` | `#E43732` | `collection/texture/packs/BALL.png` |

---

## 2. Drop-In Redesign Workflow for Designers ("Chỉ cần chỉnh ốp vào là xong")

1. **To change any UI color or theme:**
   - Edit [SOURCE/Redesign/colors.xml](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/SOURCE/Redesign/colors.xml) / [CONVERT/apps/android/src/main/res/values/colors.xml](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/CONVERT/apps/android/src/main/res/values/colors.xml) and [SOURCE/Redesign/design_tokens.json](file:///E:/Decompiler/GAME/OFFLINE/com.JindoBlu.Antistress_100M/SOURCE/Redesign/design_tokens.json).
2. **To replace any Game Icon, Card Background, Banner, Ribbon, Pack, or Collectible Card:**
   - Replace the corresponding PNG file in `SOURCE/Redesign/assets/ui2/` or `SOURCE/Redesign/assets/collection/` (and `CONVERT/apps/android/src/main/assets/ui2_extracted/`), keeping the same filename and dimensions listed in `sprite_manifest.json`.
3. **To edit Android XML Layouts / Drawables:**
   - Edit the standard XML layouts in `SOURCE/Redesign/xml_layouts/` (`CONVERT/apps/android/src/main/res/layout/layout_ui2_*.xml`) and XML drawables in `SOURCE/Redesign/drawable/` (`CONVERT/apps/android/src/main/res/drawable/bg_ui2_*.xml`).
