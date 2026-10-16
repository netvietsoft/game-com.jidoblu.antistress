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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.CardPackDefinition
import com.nextai.technology.antistress.ui.theme.NextAiPalette

/**
 * Collectible Card Album & 6-Layer Gacha Pity Screen (`collectionPanel_UI2.ts` & `packCardsPanel_UI2.ts`)
 * - 10 Card Packs x 9 Cards = 90 Collectible Cards (6 Normal Q1 + 3 Gold Q2 per pack)
 * - Wild Card Token Progress Bar (`0/100` tokens -> MCard)
 */
@Composable
fun CollectionGachaScreen(
    userState: NextAiUserState,
    onDrawCardWithCoins: () -> Unit,
    onDrawCardWithVideoAd: () -> Unit,
    onExchangeWildCard: () -> Unit
) {
    var selectedPackId by remember { mutableIntStateOf(0) }
    val unlockedGamesCount = userState.unlockedGames.count { it.value }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp)
    ) {
        // Wild Card Token Meter & Gacha Pity Status Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color.White)
                .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(16.dp))
                .padding(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "🃏 Album: ${userState.ownedCards.size} / 90 Cards Collected",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Black,
                        color = NextAiPalette.TextPrimary
                    )
                    Text(
                        text = "Pity [6,6,4]: New=${userState.pityNew}/6 • Gold=${userState.pityGold}/6 • Wild MCard=${userState.wildCardsCount}",
                        fontSize = 11.sp,
                        color = NextAiPalette.TextSecondary
                    )
                }
                Button(
                    onClick = onExchangeWildCard,
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.ChallengePurple),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text("Use MCard (${userState.wildCardsCount})", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            LinearProgressIndicator(
                progress = { (userState.wildCardTokens / 100f).coerceIn(0f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(RoundedCornerShape(4.dp)),
                color = NextAiPalette.SecondaryAccent,
                trackColor = Color(0xFFF1F5F9)
            )
            Text(
                text = "Wild Card Tokens: ${userState.wildCardTokens}/100 (+10 Normal Dup, +25 Gold Dup)",
                fontSize = 10.sp,
                color = NextAiPalette.TextSecondary,
                modifier = Modifier.padding(top = 4.dp)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = onDrawCardWithCoins,
                    modifier = Modifier.weight(1f),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.PrimaryAccent)
                ) {
                    Text("🪙 Draw Card (400🪙)", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onDrawCardWithVideoAd,
                    modifier = Modifier.weight(1f),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.RelaxTeal)
                ) {
                    Text("🎬 Free Ad Draw", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // 10 Card Packs Grid + Active Pack 9-Card Inspector
        val packCards = AntistressCatalog.cards.filter { it.packId == selectedPackId }
        val activePack = AntistressCatalog.cardPacks.find { it.packId == selectedPackId } ?: AntistressCatalog.cardPacks.first()

        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            modifier = Modifier.weight(1f),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item(span = { GridItemSpan(3) }) {
                Text(
                    text = "10 Collectible Card Packs (Tap a Pack to Inspect its 9 Cards)",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
            }

            items(AntistressCatalog.cardPacks, key = { it.packId }) { pack ->
                PackTile(
                    pack = pack,
                    isSelected = pack.packId == selectedPackId,
                    unlockedGamesCount = unlockedGamesCount,
                    ownedInPack = AntistressCatalog.cards.count { it.packId == pack.packId && it.cardId in userState.ownedCards },
                    onClick = { selectedPackId = pack.packId }
                )
            }

            item(span = { GridItemSpan(3) }) {
                Text(
                    text = "Pack #${activePack.sortOrder}: ${activePack.nameEn} (${activePack.nameCn}) — 9 Cards",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.parseHexColor(activePack.shadowColorHex),
                    modifier = Modifier.padding(top = 8.dp)
                )
            }

            items(packCards, key = { it.cardId }) { card ->
                val isOwned = card.cardId in userState.ownedCards
                val borderColor = when {
                    !isOwned -> Color(0xFFCBD5E1)
                    card.quality == 2 -> NextAiPalette.CoinGold
                    else -> NextAiPalette.parseHexColor(activePack.shadowColorHex)
                }
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(if (isOwned) Color(0xFFFFFBEB) else Color(0xFFF8FAFC))
                        .border(2.dp, borderColor, RoundedCornerShape(14.dp))
                        .padding(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(card.emoji, fontSize = 28.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = card.nameEn,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NextAiPalette.TextPrimary,
                        textAlign = TextAlign.Center,
                        maxLines = 1
                    )
                    Text(
                        text = if (card.quality == 2) "⭐ GOLD Q2" else "Normal Q1",
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (card.quality == 2) NextAiPalette.VipCrown else NextAiPalette.TextSecondary
                    )
                    Text(
                        text = if (isOwned) "✔ OWNED" else "LOCKED",
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isOwned) NextAiPalette.SuccessGreen else NextAiPalette.LockShadow
                    )
                }
            }
        }
    }
}

@Composable
private fun PackTile(
    pack: CardPackDefinition,
    isSelected: Boolean,
    unlockedGamesCount: Int,
    ownedInPack: Int,
    onClick: () -> Unit
) {
    val packColor = NextAiPalette.parseHexColor(pack.shadowColorHex)
    val packUnlocked = unlockedGamesCount >= pack.unlockGamesNeeded

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(if (isSelected) packColor.copy(alpha = 0.18f) else Color.White)
            .border(
                width = if (isSelected) 2.dp else 1.dp,
                color = if (isSelected) packColor else Color(0xFFE2E8F0),
                shape = RoundedCornerShape(12.dp)
            )
            .clickable { onClick() }
            .padding(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = pack.nameEn,
            fontSize = 11.sp,
            fontWeight = FontWeight.Black,
            color = packColor,
            maxLines = 1
        )
        Text(
            text = "$ownedInPack/${pack.cardCount} Cards",
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            color = NextAiPalette.TextPrimary
        )
        Text(
            text = if (packUnlocked) "Unlocked" else "Need ${pack.unlockGamesNeeded} Games",
            fontSize = 9.sp,
            color = if (packUnlocked) NextAiPalette.SuccessGreen else NextAiPalette.TextSecondary
        )
    }
}
