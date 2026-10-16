package com.nextai.technology.antistress

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiReactiveStore
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.remote.NextAiBackendClient
import com.nextai.technology.antistress.media.NextAiSoundAndHaptics
import com.nextai.technology.antistress.sdk.ads.NextAiAdEngine
import com.nextai.technology.antistress.sdk.billing.NextAiBillingManager
import com.nextai.technology.antistress.ui.screens.CollectionGachaScreen
import com.nextai.technology.antistress.ui.screens.DrawMasterTournamentModal
import com.nextai.technology.antistress.ui.screens.HomeShelfScreen
import com.nextai.technology.antistress.ui.screens.SanitizedTestAdDialog
import com.nextai.technology.antistress.ui.screens.ShopScreen
import com.nextai.technology.antistress.ui.screens.SplashScreen
import com.nextai.technology.antistress.ui.screens.TasksAndAchievementsScreen
import com.nextai.technology.antistress.ui.screens.ToyGameplayScreen
import com.nextai.technology.antistress.ui.theme.NextAiAntistressTheme
import com.nextai.technology.antistress.ui.theme.NextAiPalette
import kotlinx.coroutines.launch

/**
 * MainActivity (`com.nextai.technology.antistress.MainActivity`)
 * Replaces `com.cocos.game.AppActivity` with a full Jetpack Compose UI_2 architecture
 * + embedded HTML5 48-Game WebView Engine toggle.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val app = application as NextAiApplication
        setContent {
            NextAiAntistressTheme {
                NextAiMainRoot(
                    store = app.reactiveStore,
                    backendClient = app.backendClient,
                    adEngine = app.adEngine,
                    billingManager = app.billingManager,
                    soundAndHaptics = app.soundAndHaptics
                )
            }
        }
    }
}

@Composable
fun NextAiMainRoot(
    store: NextAiReactiveStore,
    backendClient: NextAiBackendClient,
    adEngine: NextAiAdEngine,
    billingManager: NextAiBillingManager,
    soundAndHaptics: NextAiSoundAndHaptics
) {
    val userState by store.state.collectAsState()
    val activeAd by adEngine.activeAd.collectAsState()
    val coroutineScope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }

    var showSplash by remember { mutableStateOf(true) }
    var showNativeAdCard by remember { mutableStateOf(true) }
    var showDrawMasterModal by remember { mutableStateOf(false) }

    LaunchedEffect(userState.lastToastMessage) {
        val msg = userState.lastToastMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            store.showToast(null)
        }
    }

    if (showSplash) {
        SplashScreen(onFinished = { showSplash = false })
        return
    }

    val activeGameCode = userState.activeGameCode
    if (activeGameCode != null) {
        val activeGame = AntistressCatalog.findGame(activeGameCode)
        ToyGameplayScreen(
            game = activeGame,
            userState = userState,
            soundAndHaptics = soundAndHaptics,
            onBackToHub = { store.closeActiveGame() },
            onToggleEngineMode = { store.toggleEngineMode(it) },
            onScoreIncrement = { delta, levelWon ->
                store.recordGameplayAction(activeGame.code, delta, levelWon)
            },
            onSkipLevelViaAd = {
                adEngine.showRewardedAd(
                    sceneName = "pass_level_${activeGame.code}",
                    rewardSummary = "Skip Level & Grant +10 Coins"
                ) {
                    store.recordGameplayAction(activeGame.code, 1, levelCompleted = true)
                }
            },
            onUseHint = {
                soundAndHaptics.triggerHapticLight()
                store.showToast("Hint: ${activeGame.controls}")
            },
            onSwitchRecommendedGame = { nextCode ->
                store.openGame(nextCode)
            }
        )
    } else {
        Scaffold(
            snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
            topBar = {
                NextAiTopHudBar(
                    userState = userState,
                    onCycleLanguage = {
                        val langs = listOf("en", "vi", "cn")
                        val nextIdx = (langs.indexOf(userState.lang) + 1) % langs.size
                        store.setLanguage(langs[nextIdx])
                    },
                    onOpenShop = { store.selectTab("shop") }
                )
            },
            bottomBar = {
                NextAiBottomNavigationBar(
                    selectedTab = userState.selectedTab,
                    ownedCardsCount = userState.ownedCards.size,
                    onSelectTab = { tab ->
                        soundAndHaptics.triggerHapticLight()
                        if (tab == "shop") {
                            adEngine.showInterstitialIfEligible(
                                sceneName = "payShopPanel",
                                payForNoAd = userState.payForNoAd,
                                vipActive = userState.vipWeeklyActive || userState.vipMonthlyActive
                            )
                        }
                        store.selectTab(tab)
                    }
                )
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(NextAiPalette.ShelfBgTop, NextAiPalette.ShelfBgBottom)
                        )
                    )
                    .padding(innerPadding)
            ) {
                when (userState.selectedTab) {
                    "shop" -> {
                        ShopScreen(
                            userState = userState,
                            onPurchaseSku = { skuId -> billingManager.initiatePurchase(skuId) },
                            onUnlockAllDebug = { store.unlockAllGamesDebug() },
                            onSyncBackend = {
                                coroutineScope.launch {
                                    val res = backendClient.checkHealthAndSyncProfile(userState)
                                    store.showToast(res.statusMessage)
                                }
                            }
                        )
                    }
                    "cards" -> {
                        CollectionGachaScreen(
                            userState = userState,
                            onDrawCardWithCoins = { billingManager.initiatePurchase("coin.card") },
                            onDrawCardWithVideoAd = { billingManager.initiatePurchase("video.card") },
                            onExchangeWildCard = { store.exchangeWildCardForMissing() }
                        )
                    }
                    "tasks" -> {
                        TasksAndAchievementsScreen(
                            userState = userState,
                            onClaimDailyTask = { store.claimDailyTask(it) },
                            onClaimMilestoneBox = { tasks, keys -> store.claimDailyMilestoneBox(tasks, keys) },
                            onClaimAchievement = { store.claimAchievementTier(it) }
                        )
                    }
                    else -> {
                        HomeShelfScreen(
                            userState = userState,
                            showNativeAdBanner = showNativeAdCard,
                            onDismissNativeAd = { showNativeAdCard = false },
                            onSelectCategory = { store.selectCategory(it) },
                            onSearchChange = { store.updateSearchQuery(it) },
                            onToggleFavorite = { store.toggleFavorite(it) },
                            onOpenOrUnlockGame = { game, watchAdUnlock ->
                                val unlocked = userState.unlockedGames[game.code] == true ||
                                    userState.vipWeeklyActive ||
                                    userState.vipMonthlyActive
                                when {
                                    unlocked -> {
                                        soundAndHaptics.triggerHapticLight()
                                        store.openGame(game.code)
                                    }
                                    watchAdUnlock -> {
                                        adEngine.showRewardedAd(
                                            sceneName = "unlock_${game.code}",
                                            rewardSummary = "Unlock ${game.titleEn} Immediately"
                                        ) {
                                            store.unlockGameViaRewardedAd(game.code)
                                            store.openGame(game.code)
                                        }
                                    }
                                    else -> {
                                        if (store.unlockGameWithKeys(game.code)) {
                                            store.openGame(game.code)
                                        }
                                    }
                                }
                            },
                            onLaunchRandomGame = {
                                val unlockedPool = AntistressCatalog.games.filter {
                                    userState.unlockedGames[it.code] == true ||
                                        userState.vipWeeklyActive ||
                                        userState.vipMonthlyActive
                                }.ifEmpty { AntistressCatalog.games }
                                store.openGame(unlockedPool.random().code)
                            },
                            onClaimCheckIn = { store.claimDailyCheckIn() },
                            onWatchAdChest = { billingManager.initiatePurchase("video.coin") },
                            onOpenDrawMasterModal = { showDrawMasterModal = true },
                            onCrossPromoClick = { pkg ->
                                store.showToast("NextAI Cross-Promo Suite: $pkg")
                            }
                        )
                    }
                }
            }
        }
    }

    if (showDrawMasterModal) {
        DrawMasterTournamentModal(
            standings = store.getDrawMasterLeaderboard(),
            onDismiss = { showDrawMasterModal = false }
        )
    }

    val currentAd = activeAd
    if (currentAd != null) {
        SanitizedTestAdDialog(
            adPresentation = currentAd,
            onCompleteAd = { grant -> adEngine.completeActiveAd(grant) }
        )
    }
}

@Composable
private fun NextAiTopHudBar(
    userState: NextAiUserState,
    onCycleLanguage: () -> Unit,
    onOpenShop: () -> Unit
) {
    val levelSpec = AntistressCatalog.levelCurve.getOrElse(userState.playerLevel - 1) {
        AntistressCatalog.levelCurve.last()
    }
    val expFraction = (userState.currentExp.toFloat() / levelSpec.expNeeded.toFloat()).coerceIn(0f, 1f)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(NextAiPalette.HeaderBar)
            .border(1.dp, Color(0xFFE2E8F0))
            .padding(horizontal = 12.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        // EXP Level Progress Pill
        Column(modifier = Modifier.width(120.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "⭐ Lv.${userState.playerLevel}",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
                Text(
                    text = "${userState.currentExp}/${levelSpec.expNeeded}",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = NextAiPalette.TextSecondary
                )
            }
            Spacer(modifier = Modifier.height(3.dp))
            LinearProgressIndicator(
                progress = { expFraction },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(3.dp)),
                color = NextAiPalette.SuccessGreen,
                trackColor = Color(0xFFE2E8F0)
            )
        }

        // Coin & Key Resource Balances
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFFFFF8DB))
                    .border(1.dp, NextAiPalette.CoinGold, RoundedCornerShape(14.dp))
                    .clickable { onOpenShop() }
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Text(
                    text = "🪙 ${userState.coins} +",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFFE0F7FA))
                    .border(1.dp, NextAiPalette.KeyCyan, RoundedCornerShape(14.dp))
                    .clickable { onOpenShop() }
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Text(
                    text = "🔑 ${userState.keys} +",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
            }

            // Language Switcher (EN / VI / CN)
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(NextAiPalette.ShelfBgBottom)
                    .clickable { onCycleLanguage() }
                    .padding(horizontal = 8.dp, vertical = 5.dp)
            ) {
                Text(
                    text = userState.lang.uppercase(),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
            }
        }
    }
}

@Composable
private fun NextAiBottomNavigationBar(
    selectedTab: String,
    ownedCardsCount: Int,
    onSelectTab: (String) -> Unit
) {
    val tabs = listOf(
        Triple("shop", "🛍️", "SHOP"),
        Triple("home", "🧸", "TOYS (48)"),
        Triple("cards", "🃏", "CARDS ($ownedCardsCount/90)"),
        Triple("tasks", "📋", "TASKS")
    )

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(NextAiPalette.BottomNavBg)
            .border(1.dp, Color(0xFFE2E8F0))
            .padding(horizontal = 8.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.SpaceEvenly
    ) {
        for ((tabId, icon, label) in tabs) {
            val active = selectedTab == tabId
            Column(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (active) NextAiPalette.PrimaryAccent.copy(alpha = 0.14f) else Color.Transparent)
                    .clickable { onSelectTab(tabId) }
                    .padding(vertical = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(icon, fontSize = 18.sp)
                Text(
                    text = label,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Black,
                    color = if (active) NextAiPalette.PrimaryAccent else NextAiPalette.TextSecondary
                )
            }
        }
    }
}
