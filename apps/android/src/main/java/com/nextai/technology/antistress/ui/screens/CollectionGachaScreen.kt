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
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.CardPackDefinition
import com.nextai.technology.antistress.media.NextAiAssetImage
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
            .background(NextAiPalette.MainPurpleBg)
            .padding(12.dp)
    ) {
        // Wild Card Token Meter & Gacha Pity Status Card (UI_2 Dark Purple Panel)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(NextAiPalette.TopResourcePillBg)
                .padding(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    NextAiAssetImage(
                        assetPath = "ui2_extracted/ui2/res/texture/collectionPanel/icon_Mcard.png",
                        contentDescription = "Wild Card",
                        modifier = Modifier.size(34.dp),
                        contentScale = ContentScale.Fit
                    )
                    Column(modifier = Modifier.padding(start = 8.dp)) {
                        Text(
                            text = "Cards: ${userState.ownedCards.size} / 90 Collected",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black,
                            color = Color.White
                        )
                        Text(
                            text = "Pity [6,6,4]: New=${userState.pityNew}/6 • Gold=${userState.pityGold}/6",
                            fontSize = 10.sp,
                            color = Color(0xFFD8B4FE)
                        )
                    }
                }
                Button(
                    onClick = onExchangeWildCard,
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SecondaryAccent),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        "MCard (${userState.wildCardsCount})",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = NextAiPalette.TextPrimary
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            LinearProgressIndicator(
                progress = { (userState.wildCardTokens / 100f).coerceIn(0f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(10.dp)
                    .clip(RoundedCornerShape(5.dp)),
                color = NextAiPalette.SuccessGreen,
                trackColor = Color(0xFF1A0654)
            )
            Text(
                text = "Wild Card Progress: ${userState.wildCardTokens}/100 (+10 Normal Dup, +25 Gold Dup)",
                fontSize = 10.sp,
                color = Color.White,
                modifier = Modifier.padding(top = 4.dp)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = onDrawCardWithCoins,
                    modifier = Modifier.weight(1f),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SecondaryAccent)
                ) {
                    Text(
                        "Draw Card (400 Coins)",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = NextAiPalette.TextPrimary
                    )
                }
                Button(
                    onClick = onDrawCardWithVideoAd,
                    modifier = Modifier.weight(1f),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SuccessGreen)
                ) {
                    Text("Free Video Draw", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color.White)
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
                    text = "10 Collectible Card Packs (UI2_collection)",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White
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
                    text = "Pack #${activePack.sortOrder}: ${activePack.nameEn} — 9 Cards",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.SecondaryAccent,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }

            items(packCards, key = { it.cardId }) { card ->
                val isOwned = card.cardId in userState.ownedCards
                val cardBgAsset = if (card.quality == 2) {
                    "ui2_extracted/ui2/res/texture/cardBg/bg_card_2.png"
                } else {
                    "ui2_extracted/ui2/res/texture/cardBg/bg_card_1.png"
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(148.dp)
                        .clip(RoundedCornerShape(14.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    NextAiAssetImage(
                        assetPath = cardBgAsset,
                        contentDescription = card.nameEn,
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.FillBounds
                    )
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (card.quality == 2) "GOLD Q2" else "NORMAL Q1",
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Black,
                            color = if (card.quality == 2) Color(0xFFB45309) else NextAiPalette.TextSecondary
                        )
                        NextAiAssetImage(
                            assetPath = "ui2_extracted/collection/texture/cards/${activePack.packCode}/${card.iconName}.png",
                            contentDescription = card.nameEn,
                            modifier = Modifier.size(68.dp),
                            contentScale = ContentScale.Fit
                        )
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = card.nameEn,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Black,
                                color = NextAiPalette.TextPrimary,
                                textAlign = TextAlign.Center,
                                maxLines = 1
                            )
                            Text(
                                text = if (isOwned) "OWNED" else "LOCKED",
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Black,
                                color = if (isOwned) NextAiPalette.SuccessGreen else NextAiPalette.LockShadow
                            )
                        }
                    }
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
            .background(if (isSelected) packColor.copy(alpha = 0.28f) else NextAiPalette.TopResourcePillBg)
            .border(
                width = if (isSelected) 2.dp else 1.dp,
                color = if (isSelected) NextAiPalette.SecondaryAccent else packColor.copy(alpha = 0.6f),
                shape = RoundedCornerShape(12.dp)
            )
            .clickable { onClick() }
            .padding(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        NextAiAssetImage(
            assetPath = "ui2_extracted/collection/texture/packs/${pack.packCode}.png",
            contentDescription = pack.nameEn,
            modifier = Modifier.size(64.dp),
            contentScale = ContentScale.Fit
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = pack.nameEn,
            fontSize = 10.sp,
            fontWeight = FontWeight.Black,
            color = Color.White,
            maxLines = 1
        )
        Text(
            text = "$ownedInPack/${pack.cardCount}",
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            color = NextAiPalette.SecondaryAccent
        )
        if (!packUnlocked) {
            Text(
                text = "Need ${pack.unlockGamesNeeded}G",
                fontSize = 8.sp,
                color = Color(0xFFD8B4FE)
            )
        }
    }
}
