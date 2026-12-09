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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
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
 * Uses 100% exact Cocos UI_2 extracted sprites, colors, and layout proportions.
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
    val context = LocalContext.current
    val bannerSlides = listOf(
        "ui2_extracted/ui2/res/texture/home/home_slideshow_img_savedoge.png" to "saveDoge",
        "ui2_extracted/ui2/res/texture/home/home_slideshow_img_thinkingChess.png" to "thinkingChess",
        "ui2_extracted/ui2/res/texture/home/home_slideshow_img_matchman.png" to "drawMatchMan",
        "ui2_extracted/ui2/res/texture/home/home_slideshow_img_racingtrip.png" to "carDrawLine",
        "ui2_extracted/ui2/res/texture/home/home_slideshow_img_VIP.png" to "vip"
    )
    var currentSlide by remember { mutableIntStateOf(0) }

    val categories = listOf(
        "ALL" to "ALL",
        "Lv" to "LEVEL",
        "Antistress" to "RELAX",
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

    val checkInIcon = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/icon_check-in reward.png")
    val adAwardIcon = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/icon_home_adaward.png")
    val yellowBtnBg = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/homebtn_yellow_normal.png")
    val diceIcon = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/img_dice.png")
    val randomLabel = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/btnLabel_random.png")

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NextAiPalette.ShelfBgTop)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top Purple Header Extension: Banner Carousel + 4 Category Filter Tabs (home_UI2.ts)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(NextAiPalette.TopBarBg)
            ) {
                val slidePair = bannerSlides[currentSlide % bannerSlides.size]
                val bannerBmp = rememberAssetImageBitmap(context, slidePair.first)
                val playLabelBmp = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/btnlabel_PLAY.png")

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                        .height(142.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .clickable {
                            currentSlide = (currentSlide + 1) % bannerSlides.size
                        }
                ) {
                    if (bannerBmp != null) {
                        Image(
                            bitmap = bannerBmp,
                            contentDescription = "Slideshow Banner",
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.Crop
                        )
                    }
                    if (yellowBtnBg != null) {
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .padding(10.dp)
                                .width(92.dp)
                                .height(34.dp)
                                .clickable {
                                    val targetGame = AntistressCatalog.games.find { it.code == slidePair.second }
                                    if (targetGame != null) {
                                        onOpenOrUnlockGame(targetGame, false)
                                    }
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Image(
                                bitmap = yellowBtnBg,
                                contentDescription = null,
                                modifier = Modifier.fillMaxSize(),
                                contentScale = ContentScale.FillBounds
                            )
                            if (playLabelBmp != null) {
                                Image(
                                    bitmap = playLabelBmp,
                                    contentDescription = "PLAY",
                                    modifier = Modifier.height(16.dp),
                                    contentScale = ContentScale.Fit
                                )
                            }
                        }
                    }
                }

                // 4 Category Filter Tabs (ALL / LEVEL / RELAX / CHALLENGE)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    for ((catKey, catLabel) in categories) {
                        val selected = userState.selectedCategory == catKey
                        val tabBgPath = if (selected) {
                            "ui2_extracted/ui2/res/texture/home/home_classify_tab_selected.png"
                        } else {
                            "ui2_extracted/ui2/res/texture/home/home_classify_tab_unselected.png"
                        }
                        val tabBgBmp = rememberAssetImageBitmap(context, tabBgPath)

                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(34.dp)
                                .clickable { onSelectCategory(catKey) },
                            contentAlignment = Alignment.Center
                        ) {
                            if (tabBgBmp != null) {
                                Image(
                                    bitmap = tabBgBmp,
                                    contentDescription = null,
                                    modifier = Modifier.fillMaxSize(),
                                    contentScale = ContentScale.FillBounds
                                )
                            } else {
                                Box(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .background(
                                            if (selected) NextAiPalette.ClassifySelectedBg else NextAiPalette.ClassifyUnselectedBg,
                                            RoundedCornerShape(topStart = 10.dp, topEnd = 10.dp)
                                        )
                                )
                            }
                            Text(
                                text = catLabel,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Black,
                                color = if (selected) NextAiPalette.ClassifySelectedText else NextAiPalette.ClassifyUnselectedText
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(3.dp)
                        .background(NextAiPalette.ClassifyUnselectedBg)
                )
            }

            // 2-Column Game Card Grid (homeGameIcon_UI2.ts)
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(start = 10.dp, end = 10.dp, top = 10.dp, bottom = 76.dp),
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
                    val recordVal = userState.gameRecords[game.code] ?: 1

                    HomeGameShelfCard(
                        game = game,
                        index = index,
                        lang = userState.lang,
                        isUnlocked = isUnlocked,
                        isFavorite = isFav,
                        keyCost = keyCost,
                        recordValue = recordVal,
                        onToggleFav = { onToggleFavorite(game.code) },
                        onCardTap = { onOpenOrUnlockGame(game, false) },
                        onWatchAdUnlock = { onOpenOrUnlockGame(game, true) }
                    )
                }

                // 7 NextAI Cross-Promotion AppStore Cards
                item(span = { GridItemSpan(2) }) {
                    val promoIcons = mapOf(
                        "app_vehicle" to "ui2_extracted/ui2/gameIcon/icon_vehicle.png",
                        "app_brain2" to "ui2_extracted/ui2/gameIcon/icon_offline_game.png",
                        "app_makeup" to "ui2_extracted/ui2/gameIcon/icon_makeup.png",
                        "app_drawing" to "ui2_extracted/ui2/gameIcon/icon_drawing.png",
                        "app_vehicle2" to "ui2_extracted/ui2/gameIcon/icon_vehicle2.png",
                        "app_tictactoe" to "ui2_extracted/ui2/gameIcon/icon_tictactoe.png",
                        "app_survive_silentcastle" to "ui2_extracted/ui2/gameIcon/icon_survive_silentcastle.png"
                    )
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 6.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            for (promo in AntistressCatalog.crossPromoApps) {
                                val pBmp = rememberAssetImageBitmap(context, promoIcons[promo.code])
                                Column(
                                    modifier = Modifier
                                        .width(132.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(Color.White)
                                        .clickable { onCrossPromoClick(promo.packageName) }
                                        .padding(8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    if (pBmp != null) {
                                        Image(
                                            bitmap = pBmp,
                                            contentDescription = promo.titleEn,
                                            modifier = Modifier.size(64.dp),
                                            contentScale = ContentScale.Fit
                                        )
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = promo.titleEn,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        color = NextAiPalette.TextPrimary
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Floating Left Check-In Button (checkINBtnNode)
        if (checkInIcon != null) {
            Image(
                bitmap = checkInIcon,
                contentDescription = "Check-In Reward",
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = 10.dp, bottom = 14.dp)
                    .size(54.dp)
                    .clickable { onClaimCheckIn() },
                contentScale = ContentScale.Fit
            )
        }

        // Floating Center Random Game Button
        if (yellowBtnBg != null) {
            Box(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp)
                    .width(148.dp)
                    .height(44.dp)
                    .clickable { onLaunchRandomGame() },
                contentAlignment = Alignment.Center
            ) {
                Image(
                    bitmap = yellowBtnBg,
                    contentDescription = null,
                    modifier = Modifier.fillMaxSize(),
                    contentScale = ContentScale.FillBounds
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    if (diceIcon != null) {
                        Image(
                            bitmap = diceIcon,
                            contentDescription = null,
                            modifier = Modifier.size(24.dp),
                            contentScale = ContentScale.Fit
                        )
                    }
                    if (randomLabel != null) {
                        Image(
                            bitmap = randomLabel,
                            contentDescription = "RANDOM",
                            modifier = Modifier.height(15.dp),
                            contentScale = ContentScale.Fit
                        )
                    }
                }
            }
        }

        // Floating Right Ad Reward Button (adRewardBtnNode)
        if (adAwardIcon != null) {
            Image(
                bitmap = adAwardIcon,
                contentDescription = "Ad Reward",
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(end = 10.dp, bottom = 14.dp)
                    .size(54.dp)
                    .clickable { onWatchAdChest() },
                contentScale = ContentScale.Fit
            )
        }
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
    recordValue: Int,
    onToggleFav: () -> Unit,
    onCardTap: () -> Unit,
    onWatchAdUnlock: () -> Unit
) {
    val context = LocalContext.current
    val bgPath = if (isUnlocked) {
        NextAiPalette.cardBgSpriteForIndex(index)
    } else {
        "ui2_extracted/ui2/res/texture/home/home_gameItem_bg_unlock.png"
    }
    val cardBgBmp = rememberAssetImageBitmap(context, bgPath)
    val thumbBitmap = rememberAssetImageBitmap(context, game.textureAssets.firstOrNull())

    val ribbonPath = when {
        index < 3 -> "ui2_extracted/ui2/res/texture/home/home_gameItem_tab_hot.png"
        index < 6 -> "ui2_extracted/ui2/res/texture/home/home_gameItem_tab_new.png"
        else -> null
    }
    val ribbonBmp = rememberAssetImageBitmap(context, ribbonPath)

    val collectPath = if (isUnlocked) {
        if (isFavorite) {
            "ui2_extracted/ui2/res/texture/home/gameItem_icon_collect.png"
        } else {
            "ui2_extracted/ui2/res/texture/home/gameItem_icon_uncollect.png"
        }
    } else {
        "ui2_extracted/ui2/res/texture/home/lock.png"
    }
    val collectBmp = rememberAssetImageBitmap(context, collectPath)

    val infoBgBmp = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/home/home_gameItem_info_bg.png")
    val infoIconPath = when (game.recordType) {
        "press_count" -> "ui2_extracted/ui2/res/texture/home/gameItem_infoIcon_press.png"
        "piece_count", "seconds" -> "ui2_extracted/ui2/res/texture/home/gameItem_infoIcon_time.png"
        "win_count", "win_lose" -> "ui2_extracted/ui2/res/texture/home/gameItem_infoIcon_win.png"
        "high_score" -> "ui2_extracted/ui2/res/texture/home/gameItem_infoIcon_crown.png"
        else -> "ui2_extracted/ui2/res/texture/home/gameItem_infoIcon_level.png"
    }
    val infoIconBmp = rememberAssetImageBitmap(context, infoIconPath)
    val unlockBtnBgBmp = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/common/btn_yellow_normal.png")
    val videoIconBmp = rememberAssetImageBitmap(context, "ui2_extracted/ui2/res/texture/common/video_01.png")

    val shadowColor = if (isUnlocked) NextAiPalette.cardShadowColorForIndex(index) else NextAiPalette.LockShadow

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(174.dp)
            .clip(RoundedCornerShape(20.dp))
            .clickable { if (isUnlocked) onCardTap() else onWatchAdUnlock() }
    ) {
        // 1. Exact UI_2 Card Background Sprite
        if (cardBgBmp != null) {
            Image(
                bitmap = cardBgBmp,
                contentDescription = null,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.FillBounds
            )
        } else {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(NextAiPalette.cardGradientForIndex(index))
            )
        }

        // 2. Top-Left Ribbon (HOT / NEW)
        if (ribbonBmp != null) {
            Image(
                bitmap = ribbonBmp,
                contentDescription = "Ribbon",
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .size(46.dp),
                contentScale = ContentScale.Fit
            )
        }

        // 3. Top-Right Favorite Heart / Lock Icon
        if (collectBmp != null) {
            Image(
                bitmap = collectBmp,
                contentDescription = "Favorite",
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(7.dp)
                    .size(26.dp)
                    .clickable { if (isUnlocked) onToggleFav() else onCardTap() },
                contentScale = ContentScale.Fit
            )
        }

        // 4. Center Game Icon + Shadowed Title + Bottom Info Bar / Unlock Button
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 8.dp, vertical = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(84.dp)
                    .padding(top = 2.dp),
                contentAlignment = Alignment.Center
            ) {
                if (thumbBitmap != null) {
                    Image(
                        bitmap = thumbBitmap,
                        contentDescription = game.localizedTitle(lang),
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Fit
                    )
                }
            }

            Text(
                text = game.localizedTitle(lang),
                style = TextStyle(
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White,
                    textAlign = TextAlign.Center,
                    shadow = Shadow(
                        color = shadowColor,
                        offset = Offset(0f, 3f),
                        blurRadius = 2f
                    )
                ),
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(34.dp)
            )

            Spacer(modifier = Modifier.weight(1f))

            if (isUnlocked) {
                Box(
                    modifier = Modifier
                        .height(22.dp)
                        .width(106.dp),
                    contentAlignment = Alignment.Center
                ) {
                    if (infoBgBmp != null) {
                        Image(
                            bitmap = infoBgBmp,
                            contentDescription = null,
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.FillBounds
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        modifier = Modifier.padding(horizontal = 6.dp)
                    ) {
                        if (infoIconBmp != null) {
                            Image(
                                bitmap = infoIconBmp,
                                contentDescription = null,
                                modifier = Modifier.size(13.dp),
                                contentScale = ContentScale.Fit
                            )
                        }
                        Text(
                            text = when (game.recordType) {
                                "level" -> "level ${maxOf(1, recordValue)}"
                                "press_count" -> "${recordValue} press"
                                else -> "level ${maxOf(1, recordValue)}"
                            },
                            fontSize = 10.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            maxLines = 1
                        )
                    }
                }
            } else {
                Box(
                    modifier = Modifier
                        .height(28.dp)
                        .width(114.dp)
                        .clickable { onWatchAdUnlock() },
                    contentAlignment = Alignment.Center
                ) {
                    if (unlockBtnBgBmp != null) {
                        Image(
                            bitmap = unlockBtnBgBmp,
                            contentDescription = null,
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.FillBounds
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        if (videoIconBmp != null) {
                            Image(
                                bitmap = videoIconBmp,
                                contentDescription = null,
                                modifier = Modifier.size(15.dp),
                                contentScale = ContentScale.Fit
                            )
                        }
                        Text(
                            text = "UNLOCK",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF8A3E00)
                        )
                    }
                }
            }
        }
    }
}
