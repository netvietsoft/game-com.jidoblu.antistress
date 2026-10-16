package com.nextai.technology.antistress.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.ToyGameDefinition
import com.nextai.technology.antistress.media.rememberAssetImageBitmap
import com.nextai.technology.antistress.sdk.ads.NextAiNativeAdCardOverlay
import com.nextai.technology.antistress.ui.theme.NextAiPalette

/**
 * Home Toy Shelf & Mini-Game Lobby (`home_UI2.ts` / `ViewType.MAIN_PANEL = 1`)
 * Displays all 48 playable Toys/Mini-Games + 7 NextAI Cross-Promo Cards + Category Filter Tabs.
 */
@Composable
fun HomeShelfScreen(
    userState: NextAiUserState,
    showNativeAdBanner: Boolean,
    onDismissNativeAd: () -> Unit,
    onSelectCategory: (String) -> Unit,
    onSearchChange: (String) -> Unit,
    onToggleFavorite: (String) -> Unit,
    onOpenOrUnlockGame: (ToyGameDefinition, Boolean) -> Unit,
    onLaunchRandomGame: () -> Unit,
    onClaimCheckIn: () -> Unit,
    onWatchAdChest: () -> Unit,
    onOpenDrawMasterModal: () -> Unit,
    onCrossPromoClick: (String) -> Unit
) {
    val categories = listOf(
        "ALL" to "ALL (48)",
        "Lv" to "LEVEL PUZZLES",
        "Antistress" to "RELAX & ASMR",
        "Challenge" to "CHALLENGE"
    )

    val filteredGames = AntistressCatalog.games
        .filter { g ->
            val catMatch = userState.selectedCategory == "ALL" || g.categories.contains(userState.selectedCategory)
            val q = userState.searchQuery.trim().lowercase()
            val queryMatch = q.isEmpty() ||
                g.titleEn.lowercase().contains(q) ||
                g.titleVi.lowercase().contains(q) ||
                g.code.lowercase().contains(q)
            catMatch && queryMatch
        }
        .sortedWith(
            compareByDescending<ToyGameDefinition> { userState.favoriteGames.contains(it.code) }
                .thenBy { it.defaultSort }
                .thenBy { it.playId }
        )

    Column(modifier = Modifier.fillMaxSize()) {
        // Floating Quick-Action Strip: 7-Day Check-In, Video Bonus Chest, DrawMaster Tournament, Random Dice
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            QuickActionPill(
                label = "📅 Check-In D${userState.checkInDay}",
                bgColor = NextAiPalette.PrimaryAccent,
                onClick = onClaimCheckIn
            )
            QuickActionPill(
                label = "🎬 +300🪙 (${userState.adChestProgress}/3)",
                bgColor = NextAiPalette.SecondaryAccent,
                onClick = onWatchAdChest
            )
            QuickActionPill(
                label = "🏆 DrawMaster #${userState.drawMasterPlayerRank}",
                bgColor = NextAiPalette.ChallengePurple,
                onClick = onOpenDrawMasterModal
            )
            QuickActionPill(
                label = "🎲 Random Toy",
                bgColor = NextAiPalette.RelaxTeal,
                onClick = onLaunchRandomGame
            )
        }

        // Search Bar
        OutlinedTextField(
            value = userState.searchQuery,
            onValueChange = onSearchChange,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp),
            placeholder = {
                Text("Search 48 toys & mini-games (e.g., Save Doge, Push Pop, Piano)...", fontSize = 12.sp)
            },
            singleLine = true,
            shape = RoundedCornerShape(14.dp)
        )

        Spacer(modifier = Modifier.height(6.dp))

        // 4 Horizontal Category Tabs (ALL, LEVEL, RELAX, CHALLENGE)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 12.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            for ((catKey, catLabel) in categories) {
                val selected = userState.selectedCategory == catKey
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(20.dp))
                        .background(if (selected) NextAiPalette.TextPrimary else Color.White)
                        .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(20.dp))
                        .clickable { onSelectCategory(catKey) }
                        .padding(horizontal = 14.dp, vertical = 7.dp)
                ) {
                    Text(
                        text = catLabel,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (selected) Color.White else NextAiPalette.TextPrimary
                    )
                }
            }
        }

        // Virtual Scroll Game Grid (homeGameIcon_UI2 cards)
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (showNativeAdBanner && !userState.payForNoAd && !userState.vipWeeklyActive && !userState.vipMonthlyActive) {
                item(span = { GridItemSpan(2) }) {
                    NextAiNativeAdCardOverlay(
                        onClose = onDismissNativeAd,
                        onCtaClick = onDismissNativeAd
                    )
                }
            }

            itemsIndexed(filteredGames, key = { _, g -> g.code }) { index, game ->
                val isUnlocked = userState.unlockedGames[game.code] == true ||
                    userState.vipWeeklyActive ||
                    userState.vipMonthlyActive
                val isFav = userState.favoriteGames.contains(game.code)
                val keyCost = AntistressCatalog.getUnlockKeyCost(game.defaultSort)
                val recWeight = userState.gameRecommendWeights[game.code] ?: 1.0
                val recordVal = userState.gameRecords[game.code] ?: 0

                HomeGameShelfCard(
                    game = game,
                    index = index,
                    lang = userState.lang,
                    isUnlocked = isUnlocked,
                    isFavorite = isFav,
                    keyCost = keyCost,
                    recommendWeight = recWeight,
                    recordValue = recordVal,
                    onToggleFav = { onToggleFavorite(game.code) },
                    onCardTap = { onOpenOrUnlockGame(game, false) },
                    onWatchAdUnlock = { onOpenOrUnlockGame(game, true) }
                )
            }

            // 7 NextAI Sanitized Cross-Promotion AppStore Cards (PlayName 49..55)
            item(span = { GridItemSpan(2) }) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 8.dp)
                ) {
                    Text(
                        text = "🚀 NextAI Global Cross-Promotion Suite (7 Partner Titles)",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Black,
                        color = NextAiPalette.TextPrimary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        for (promo in AntistressCatalog.crossPromoApps) {
                            Column(
                                modifier = Modifier
                                    .width(150.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color.White)
                                    .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(14.dp))
                                    .clickable { onCrossPromoClick(promo.packageName) }
                                    .padding(10.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(promo.emoji, fontSize = 26.sp)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = promo.titleEn,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    color = NextAiPalette.TextPrimary
                                )
                                Text(
                                    text = promo.packageName.substringAfterLast('.'),
                                    fontSize = 9.sp,
                                    color = NextAiPalette.TextSecondary,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun QuickActionPill(
    label: String,
    bgColor: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(18.dp))
            .background(bgColor)
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = label,
            color = Color.White,
            fontSize = 11.sp,
            fontWeight = FontWeight.ExtraBold
        )
    }
}

@Composable
private fun HomeGameShelfCard(
    game: ToyGameDefinition,
    index: Int,
    lang: String,
    isUnlocked: Boolean,
    isFavorite: Boolean,
    keyCost: Int,
    recommendWeight: Double,
    recordValue: Int,
    onToggleFav: () -> Unit,
    onCardTap: () -> Unit,
    onWatchAdUnlock: () -> Unit
) {
    val context = LocalContext.current
    val thumbBitmap = rememberAssetImageBitmap(context, game.textureAssets.firstOrNull())

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(NextAiPalette.cardGradientForIndex(index))
            .border(
                width = if (isUnlocked) 1.5.dp else 1.dp,
                color = if (isUnlocked) Color.White else NextAiPalette.LockShadow.copy(alpha = 0.5f),
                shape = RoundedCornerShape(18.dp)
            )
            .clickable { onCardTap() }
            .padding(10.dp)
    ) {
        // Top Row: PlayId + Recommend Weight + Favorite Heart Toggle
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "#${game.playId} • W:${recommendWeight}",
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold,
                color = NextAiPalette.TextSecondary
            )
            Box(
                modifier = Modifier
                    .size(26.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.85f))
                    .clickable { onToggleFav() },
                contentAlignment = Alignment.Center
            ) {
                Text(if (isFavorite) "❤️" else "🤍", fontSize = 13.sp)
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Center Thumbnail from real Cocos Asset Bundle or Emoji Fallback
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(82.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(Color.White.copy(alpha = 0.72f)),
            contentAlignment = Alignment.Center
        ) {
            if (thumbBitmap != null) {
                Image(
                    bitmap = thumbBitmap,
                    contentDescription = game.localizedTitle(lang),
                    modifier = Modifier
                        .size(68.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    contentScale = ContentScale.Crop
                )
            } else {
                Text(game.emoji, fontSize = 40.sp)
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = game.localizedTitle(lang),
            fontSize = 14.sp,
            fontWeight = FontWeight.Black,
            color = NextAiPalette.TextPrimary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )

        Text(
            text = when (game.recordType) {
                "level" -> "Lv.$recordValue / ${game.maxLevels}"
                "high_score" -> "Best Score: $recordValue"
                else -> "Played: $recordValue (${game.categories.firstOrNull() ?: "Toy"})"
            },
            fontSize = 11.sp,
            color = NextAiPalette.TextSecondary,
            maxLines = 1
        )

        Spacer(modifier = Modifier.height(6.dp))

        if (isUnlocked) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(NextAiPalette.SuccessGreen)
                    .padding(vertical = 6.dp),
                contentAlignment = Alignment.Center
            ) {
                Text("▶ PLAY NOW", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Black)
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Button(
                    onClick = onCardTap,
                    modifier = Modifier
                        .weight(1f)
                        .height(32.dp),
                    contentPadding = PaddingValues(horizontal = 4.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.PrimaryAccent)
                ) {
                    Text("🔑 $keyCost", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onWatchAdUnlock,
                    modifier = Modifier
                        .weight(1f)
                        .height(32.dp),
                    contentPadding = PaddingValues(horizontal = 4.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.CasualBlue)
                ) {
                    Text("🎬 Free Ad", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
