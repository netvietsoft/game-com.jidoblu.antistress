package com.nextai.technology.antistress.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * NextAI Antistress Visual Design Tokens
 * 100% Exact Cocos Creator 3.6.3 UI_2 & UI2_collection palette and asset paths
 * synchronized with res/values/colors.xml and SOURCE/Redesign/design_tokens.json.
 */
object NextAiPalette {
    // Core Shell & Navigation Surfaces (UI_2)
    val TopBarBg = Color(0xFF4114C5)
    val ResPillBg = Color(0xFF280B82)
    val TopResourcePillBg = Color(0xFF280B82)
    val ResPillPlusGreen = Color(0xFF1CE65A)
    val MainPurpleBg = Color(0xFF4318C9)
    val MainPurpleDark = Color(0xFF3B14B0)
    val ShelfBgTop = Color(0xFFEFEFEF)
    val ShelfBgBottom = Color(0xFFE5E5EC)
    val HeaderBar = Color(0xFF4114C5)
    val BottomNavBg = Color(0xFF6D3DF2)
    val BottomNavActive = Color(0xFF8B5CF6)
    val BottomNavActiveTabBg = Color(0xFF8B5CF6)
    val ShopHeaderRibbon = Color(0xFFFFD426)
    val TaskChestBarBg = Color(0xFF32109E)

    // Category Filter Tabs (ALL / LEVEL / RELAX / CHALLENGE)
    val ClassifySelectedBg = Color(0xFFFFFFFF)
    val ClassifySelectedText = Color(0xFF7334DF)
    val ClassifyUnselectedBg = Color(0xFF7B3FE4)
    val ClassifyUnselectedText = Color(0xFFFFFFFF)

    // Semantic Accents
    val PrimaryAccent = Color(0xFFFFC928)
    val SecondaryAccent = Color(0xFFFFAE00)
    val RelaxTeal = Color(0xFF22B262)
    val ChallengePurple = Color(0xFFBF50DE)
    val CasualBlue = Color(0xFF31A4D9)
    val SuccessGreen = Color(0xFF09C64C)
    val CoinGold = Color(0xFFFFC928)
    val KeyCyan = Color(0xFF31A4D9)
    val VipCrown = Color(0xFFFF9F1C)
    val TextPrimary = Color(0xFF2B2D42)
    val TextSecondary = Color(0xFF6C757D)
    val LockShadow = Color(0xFF8D8D8D)

    // Card Pack Shadow Colors (10 Packs from ResModel_UI2.ts)
    val PackPuppet = Color(0xFF69CCE4)
    val PackFood = Color(0xFFDB485E)
    val PackFurniture = Color(0xFF09C64C)
    val PackMarineLife = Color(0xFFE71BBA)
    val PackPlant = Color(0xFFD96F1A)
    val PackCar = Color(0xFFEA765C)
    val PackAnimal = Color(0xFFD25A0E)
    val PackProduce = Color(0xFF1BBF00)
    val PackGun = Color(0xFFE1871D)
    val PackBall = Color(0xFFE43732)

    // Native Ad Card Overlay Tokens
    val NativeAdCardBg = Color(0xFFFFFFFF)
    val NativeAdHeadline = Color(0xFF212121)
    val NativeAdBody = Color(0xFF757575)
    val NativeAdBadge = Color(0xFF757575)
    val NativeAdCtaBg = Color(0xFF1A73E8)
    val NativeAdCtaText = Color(0xFFFFFFFF)

    // Exact 8 Game Card Colors & Sprites from homeGameIcon_UI2.ts
    // UI2_GAMELIST_COLOR_SORT = [6, 0, 2, 4, 7, 3, 1, 5]
    val GameCardColorSort = listOf(6, 0, 2, 4, 7, 3, 1, 5)

    val CardShadowColors = listOf(
        Color(0xFF31A4D9), // 0: Cyan
        Color(0xFF22B262), // 1: Turquoise
        Color(0xFF4C9F16), // 2: Green
        Color(0xFFD78900), // 3: Yellow
        Color(0xFFCE6508), // 4: Orange
        Color(0xFFE84E68), // 5: Red
        Color(0xFFF656AD), // 6: Pink
        Color(0xFFBF50DE)  // 7: Purple
    )

    val CardBgSprites = listOf(
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_cyan.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_turquoise.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_green.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_yellow.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_orange.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_red.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_pink.png",
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_purple.png"
    )

    private val CardGradients = listOf(
        listOf(Color(0xFF4FC3F7), Color(0xFF31A4D9)), // 0: Cyan
        listOf(Color(0xFF34D378), Color(0xFF22B262)), // 1: Turquoise
        listOf(Color(0xFF66C229), Color(0xFF4C9F16)), // 2: Green
        listOf(Color(0xFFF5A623), Color(0xFFD78900)), // 3: Yellow
        listOf(Color(0xFFE87E1E), Color(0xFFCE6508)), // 4: Orange
        listOf(Color(0xFFF76881), Color(0xFFE84E68)), // 5: Red
        listOf(Color(0xFFFF73C0), Color(0xFFF656AD)), // 6: Pink
        listOf(Color(0xFFD46BF2), Color(0xFFBF50DE))  // 7: Purple
    )

    fun cardGradientForIndex(index: Int): Brush {
        val paletteIdx = GameCardColorSort[Math.floorMod(index, GameCardColorSort.size)]
        val pair = CardGradients[Math.floorMod(paletteIdx, CardGradients.size)]
        return Brush.verticalGradient(pair)
    }

    fun cardBgSpriteForIndex(index: Int): String {
        val paletteIdx = GameCardColorSort[Math.floorMod(index, GameCardColorSort.size)]
        return CardBgSprites[Math.floorMod(paletteIdx, CardBgSprites.size)]
    }

    fun cardShadowColorForIndex(index: Int): Color {
        val paletteIdx = GameCardColorSort[Math.floorMod(index, GameCardColorSort.size)]
        return CardShadowColors[Math.floorMod(paletteIdx, CardShadowColors.size)]
    }

    fun parseHexColor(hex: String): Color {
        val clean = hex.trim().removePrefix("#")
        return try {
            val rgb = clean.toLong(16)
            if (clean.length == 6) {
                Color(0xFF000000 or rgb)
            } else {
                Color(rgb)
            }
        } catch (e: Exception) {
            PrimaryAccent
        }
    }
}

private val NextAiLightColors = lightColorScheme(
    primary = NextAiPalette.TopBarBg,
    onPrimary = Color.White,
    secondary = NextAiPalette.RelaxTeal,
    onSecondary = Color.White,
    tertiary = NextAiPalette.ChallengePurple,
    background = NextAiPalette.ShelfBgTop,
    onBackground = NextAiPalette.TextPrimary,
    surface = Color.White,
    onSurface = NextAiPalette.TextPrimary,
    surfaceVariant = NextAiPalette.ShelfBgBottom,
    onSurfaceVariant = NextAiPalette.TextSecondary
)

val NextAiTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Black,
        fontSize = 26.sp,
        color = NextAiPalette.TextPrimary
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 20.sp,
        color = NextAiPalette.TextPrimary
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        color = NextAiPalette.TextPrimary
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        color = NextAiPalette.TextSecondary
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        color = NextAiPalette.TextSecondary
    )
)

@Composable
fun NextAiAntistressTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = NextAiLightColors,
        typography = NextAiTypography,
        content = content
    )
}
