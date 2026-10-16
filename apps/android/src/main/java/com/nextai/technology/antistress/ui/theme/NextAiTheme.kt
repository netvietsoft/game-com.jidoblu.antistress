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
 * Exact Cocos UI_2 palette & Native Ad overlay colors from SOURCE/Redesign/design_tokens.json.
 */
object NextAiPalette {
    val ShelfBgTop = Color(0xFFFFF9F0)
    val ShelfBgBottom = Color(0xFFF3E8D8)
    val HeaderBar = Color(0xFFFFFFFF)
    val BottomNavBg = Color(0xFFFFFFFF)
    val PrimaryAccent = Color(0xFFFF6B4A)
    val SecondaryAccent = Color(0xFFFFB800)
    val RelaxTeal = Color(0xFF2EC4B6)
    val ChallengePurple = Color(0xFF8338EC)
    val CasualBlue = Color(0xFF3A86FF)
    val SuccessGreen = Color(0xFF09C64C)
    val CoinGold = Color(0xFFFFC928)
    val KeyCyan = Color(0xFF4CC9F0)
    val VipCrown = Color(0xFFFF9F1C)
    val TextPrimary = Color(0xFF2B2D42)
    val TextSecondary = Color(0xFF6C757D)
    val LockShadow = Color(0xFF8D8D8D)

    // Card Pack Shadow Colors (10 Packs)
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

    // Game Shelf Card Color Sort [6, 0, 2, 4, 7, 3, 1, 5]
    val GameCardColorSort = listOf(6, 0, 2, 4, 7, 3, 1, 5)

    private val CardGradients = listOf(
        listOf(Color(0xFFFFE5D9), Color(0xFFFFCAD4)), // 0: Warm Coral
        listOf(Color(0xFFD8F3DC), Color(0xFFB7E4C7)), // 1: Mint Relax
        listOf(Color(0xFFCAF0F8), Color(0xFF90E0EF)), // 2: Sky Cyan
        listOf(Color(0xFFEDE0D4), Color(0xFFE6CCB2)), // 3: Wooden Shelf
        listOf(Color(0xFFE0AAFF), Color(0xFFC77DFF)), // 4: Challenge Violet
        listOf(Color(0xFFFFF3B0), Color(0xFFFFE169)), // 5: Sunny Gold
        listOf(Color(0xFFFFD6A5), Color(0xFFFDFFB6)), // 6: Peach Cream
        listOf(Color(0xFFCDEAC0), Color(0xFFA3E4D7))  // 7: Aqua Emerald
    )

    fun cardGradientForIndex(index: Int): Brush {
        val paletteIdx = GameCardColorSort[Math.floorMod(index, GameCardColorSort.size)]
        val pair = CardGradients[Math.floorMod(paletteIdx, CardGradients.size)]
        return Brush.verticalGradient(pair)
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
    primary = NextAiPalette.PrimaryAccent,
    onPrimary = Color.White,
    secondary = NextAiPalette.RelaxTeal,
    onSecondary = Color.White,
    tertiary = NextAiPalette.ChallengePurple,
    background = NextAiPalette.ShelfBgTop,
    onBackground = NextAiPalette.TextPrimary,
    surface = NextAiPalette.HeaderBar,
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
