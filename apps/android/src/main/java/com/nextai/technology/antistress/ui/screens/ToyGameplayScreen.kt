package com.nextai.technology.antistress.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.ToyGameDefinition
import com.nextai.technology.antistress.engine.NextAiToyGameSurface
import com.nextai.technology.antistress.media.NextAiSoundAndHaptics
import com.nextai.technology.antistress.ui.theme.NextAiPalette

/**
 * In-Game HUD & Toy Gameplay Container (`game_UI2.ts` / `ViewType.GAME_PANEL = 4`)
 * Implements:
 * - Contextual Top/Bottom HUD (`REPLAY_BTN`, `PASS_BTN`, `TIP_BTN`, `LEVEL_LABEL`, `RECORD_PROGRESS`, `RECOMMEND_ICON`)
 * - Instant Toggle between Native Jetpack Compose Simulation and Embedded HTML5 WebView 48-Game Engine
 */
@Composable
fun ToyGameplayScreen(
    game: ToyGameDefinition,
    userState: NextAiUserState,
    soundAndHaptics: NextAiSoundAndHaptics,
    onBackToHub: () -> Unit,
    onToggleEngineMode: (Boolean) -> Unit,
    onScoreIncrement: (Int, Boolean) -> Unit,
    onSkipLevelViaAd: () -> Unit,
    onUseHint: () -> Unit,
    onSwitchRecommendedGame: (String) -> Unit
) {
    var currentLevel by remember(game.code) {
        mutableIntStateOf((userState.gameRecords[game.code] ?: 1).coerceIn(1, maxOf(1, game.maxLevels)))
    }
    val recommendedNextGame = remember(game.code) {
        AntistressCatalog.games.firstOrNull { it.code != game.code && it.categories.any { c -> c in game.categories } }
            ?: AntistressCatalog.games.first()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0F172A))
            .padding(10.dp)
    ) {
        // Top HUD Bar: Back Button + Level Label + Native/HTML5 Engine Switcher
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(Color(0xFF1E293B))
                .padding(horizontal = 10.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Button(
                onClick = onBackToHub,
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.PrimaryAccent)
            ) {
                Text("⬅ Hub (48)", fontSize = 11.sp, fontWeight = FontWeight.Black)
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "${game.emoji} ${game.localizedTitle(userState.lang)}",
                    color = Color.White,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Black
                )
                Text(
                    text = "Stage $currentLevel/${game.maxLevels} • Score: ${userState.gameRecords[game.code] ?: 0}",
                    color = NextAiPalette.KeyCyan,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .background(if (userState.useWebViewEngine) NextAiPalette.ChallengePurple else NextAiPalette.RelaxTeal)
                    .clickable { onToggleEngineMode(!userState.useWebViewEngine) }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Text(
                    text = if (userState.useWebViewEngine) "🌐 HTML5 Engine" else "⚡ Native Compose",
                    color = Color.White,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Main Interactive Toy / Mini-Game Viewport
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
        ) {
            NextAiToyGameSurface(
                game = game,
                levelNumber = currentLevel,
                useWebViewEngine = userState.useWebViewEngine,
                soundAndHaptics = soundAndHaptics,
                onScoreIncrement = { delta, levelWon ->
                    onScoreIncrement(delta, levelWon)
                    if (levelWon && currentLevel < game.maxLevels) {
                        currentLevel++
                    }
                }
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Contextual Bottom HUD (exUIs: REPLAY_BTN, TIP_BTN, PASS_BTN, PREV/NEXT LV, RECOMMEND_ICON)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(Color(0xFF1E293B))
                .border(1.dp, Color(0xFF334155), RoundedCornerShape(14.dp))
                .padding(horizontal = 8.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Button(
                onClick = { if (currentLevel > 1) currentLevel-- },
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF334155))
            ) {
                Text("◀ Lv", fontSize = 10.sp)
            }

            Button(
                onClick = onUseHint,
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SecondaryAccent)
            ) {
                Text("💡 Hint", fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }

            Button(
                onClick = {
                    onSkipLevelViaAd()
                    if (currentLevel < game.maxLevels) currentLevel++
                },
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.CasualBlue)
            ) {
                Text("⏭️ Skip (Ad)", fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }

            Button(
                onClick = { if (currentLevel < game.maxLevels) currentLevel++ },
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF334155))
            ) {
                Text("Lv ▶", fontSize = 10.sp)
            }

            Button(
                onClick = { onSwitchRecommendedGame(recommendedNextGame.code) },
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SuccessGreen)
            ) {
                Text("${recommendedNextGame.emoji} Next", fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}
