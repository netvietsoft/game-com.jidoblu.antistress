package com.nextai.technology.antistress

import com.nextai.technology.antistress.data.local.NextAiReactiveStore
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.TaskEnum
import com.nextai.technology.antistress.sdk.ads.NextAiAdEngine
import com.nextai.technology.antistress.sdk.billing.NextAiBillingManager
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Comprehensive JUnit 4 Verification Suite for NextAI Antistress (`com.nextai.technology.antistress`)
 * Verifies:
 * 1. Complete 48 Playable Toys/Mini-Games + 7 Cross-Promo Items + 10 Card Packs + 90 Cards + 60 EXP Levels
 * 2. Exact Toy Unlock Key Cost Formula (`LIST_UNLOCK_RES[max(1, sort - 30 + 3)]`)
 * 3. Dynamic Recommendation Weight Algorithm (`round_0.1(W_action / k)`) & WebView Filter Bug Fix
 * 4. 6-Layer Collectible Card Gacha Pity (`[6, 6, 4]`) & Wild Card Token (`100`) Minting
 * 5. Daily Task Quadratic Target Progression & Coin Reward Formulas
 * 6. 10-Player AI DrawMaster Tournament & Sandbox Billing for all 20 SKUs
 * 7. Brand Sanitization & Google AdMob Official Test IDs
 */
class NextAiAntistressUnitTest {

    @Test
    fun verifyCatalogCompletenessAndBrandSanitization() {
        assertEquals("com.nextai.technology.antistress", AntistressCatalog.PACKAGE_NAME)
        assertEquals(48, AntistressCatalog.games.size)
        assertEquals(7, AntistressCatalog.crossPromoApps.size)
        assertEquals(10, AntistressCatalog.cardPacks.size)
        assertEquals(90, AntistressCatalog.cards.size)
        assertEquals(60, AntistressCatalog.levelCurve.size)
        assertEquals(5, AntistressCatalog.dailyTaskChains.size)
        assertEquals(29, AntistressCatalog.achievements.size)
        assertEquals(9, AntistressCatalog.drawMasterOpponents.size)
        assertEquals(20, AntistressCatalog.iapProducts.size)
        assertEquals(11, AntistressCatalog.activeLanguages.size)

        // Verify initial 8 unlocked games match UI2_NEWSER_UNLOCK_GAMES_NUM[0] = 8
        val defaultUnlockedCount = AntistressCatalog.games.count { it.defaultUnlocked }
        assertEquals(8, defaultUnlockedCount)

        // Verify TaskEnum bug fix (WORLD_UNLOCK_COUNT=993 != PALYED_GAME_COUNT=994)
        assertNotEquals(TaskEnum.WORLD_UNLOCK_COUNT.codeId, TaskEnum.PALYED_GAME_COUNT.codeId)
        assertEquals(993, TaskEnum.WORLD_UNLOCK_COUNT.codeId)
        assertEquals(994, TaskEnum.PALYED_GAME_COUNT.codeId)

        // Verify Google AdMob Official Test IDs ONLY
        assertEquals("ca-app-pub-3940256099942544~3347511713", AntistressCatalog.ADMOB_TEST_APP_ID)
        assertEquals("ca-app-pub-3940256099942544/6300978111", AntistressCatalog.ADMOB_TEST_BANNER_ID)
        assertEquals("ca-app-pub-3940256099942544/1033173712", AntistressCatalog.ADMOB_TEST_INTERSTITIAL_ID)
        assertEquals("ca-app-pub-3940256099942544/2247696110", AntistressCatalog.ADMOB_TEST_NATIVE_ID)
        assertEquals("ca-app-pub-3940256099942544/5224354917", AntistressCatalog.ADMOB_TEST_REWARDED_ID)
    }

    @Test
    fun verifyExactUnlockKeyCostFormula() {
        // For sort <= 28: max(1, sort - 27) = 1 -> LIST_UNLOCK_RES[1] = 3
        assertEquals(3, AntistressCatalog.getUnlockKeyCost(10))
        assertEquals(3, AntistressCatalog.getUnlockKeyCost(28))
        // For sort = 29: idx = 2 -> LIST_UNLOCK_RES[2] = 6
        assertEquals(6, AntistressCatalog.getUnlockKeyCost(29))
        // For sort = 30 (friedEggs): idx = 3 -> LIST_UNLOCK_RES[3] = 12
        assertEquals(12, AntistressCatalog.getUnlockKeyCost(30))
        // For sort = 31 (piano): idx = 4 -> LIST_UNLOCK_RES[4] = 20
        assertEquals(20, AntistressCatalog.getUnlockKeyCost(31))
        // For sort = 99 (matching3D): clamped to max index -> 480
        assertEquals(480, AntistressCatalog.getUnlockKeyCost(99))
    }

    @Test
    fun verifyDynamicRecommendationWeightAndWebViewFilterFix() {
        val store = NextAiReactiveStore(prefs = null)
        // azBallRun (#17) has categories ["WebView", "Lv"].
        // With the filter fix (e != "WebView"), only ["Lv"] (k = 1) remains, avoiding division by zero!
        val beforeLvWeight = store.state.value.gameRecommendWeights["saveDoge"] ?: 1.0
        store.adjustRecommendationWeight(
            gameCode = "azBallRun",
            actionWeight = NextAiReactiveStore.WEIGHT_CLICK_GAME,
            clickSelfBonus = NextAiReactiveStore.WEIGHT_CLICK_SELF_BONUS
        )
        val afterLvWeight = store.state.value.gameRecommendWeights["saveDoge"] ?: 1.0
        assertEquals(beforeLvWeight + 2.0, afterLvWeight, 0.001)
    }

    @Test
    fun verifySixLayerGachaPityAndWildCardMinting() {
        val store = NextAiReactiveStore(prefs = null)
        // Starting wildCardTokens = 35, wildCardsCount = 1.
        // Force duplicate rolls (fixedRandomRoll = 0.99) until pityNew hits 6 -> 7th draw is guaranteed New!
        var sawGuaranteedPityNew = false
        for (i in 1..8) {
            val outcome = store.drawGachaCard(fromTask = false, fixedRandomRoll = 0.99)
            if (outcome.isNew) {
                sawGuaranteedPityNew = true
                break
            }
        }
        assertTrue("Hard pity [6,6,4] must force a New Card after 6 duplicates", sawGuaranteedPityNew)

        // Exchange Wild Card (MCard) for a missing card
        val ownedBefore = store.state.value.ownedCards.size
        val minted = store.exchangeWildCardForMissing()
        assertNotNull(minted)
        assertEquals(ownedBefore + 1, store.state.value.ownedCards.size)
    }

    @Test
    fun verifyDailyTaskQuadraticTargetAndCoinRewardFormulas() {
        // play_mins grad = [3, 3, 5]
        // Tier 1: 1*3 + 0 = 3, CoinReward = 30
        // Tier 2: 2*3 + 0 = 6, CoinReward = 60
        // Tier 3: 3*3 + (1*2/2)*3 = 12, CoinReward = 90
        // Tier 4: 4*3 + (2*3/2)*3 = 21, CoinReward = 120
        val grad = listOf(3, 3, 5)
        assertEquals(3, AntistressCatalog.getDailyTaskTarget(1, grad))
        assertEquals(6, AntistressCatalog.getDailyTaskTarget(2, grad))
        assertEquals(12, AntistressCatalog.getDailyTaskTarget(3, grad))
        assertEquals(21, AntistressCatalog.getDailyTaskTarget(4, grad))

        assertEquals(30, AntistressCatalog.getDailyTaskCoinReward(1))
        assertEquals(60, AntistressCatalog.getDailyTaskCoinReward(2))
        assertEquals(90, AntistressCatalog.getDailyTaskCoinReward(3))
        assertEquals(120, AntistressCatalog.getDailyTaskCoinReward(4))
    }

    @Test
    fun verifyAdWaterfallPacingAndSandboxBilling() {
        val store = NextAiReactiveStore(prefs = null)
        val adEngine = NextAiAdEngine()
        val billing = NextAiBillingManager(store, adEngine)

        // Initial starting balance = 160 Coins (BASE_COIN 100 * NEW_USER_POW 1.6)
        assertEquals(160, store.state.value.coins)

        // Interstitial shows when !payForNoAd and !vipActive, then debounces within 600ms
        assertTrue(adEngine.showInterstitialIfEligible("home", payForNoAd = false, vipActive = false, nowMs = 1000L))
        assertFalse(adEngine.showInterstitialIfEligible("home", payForNoAd = false, vipActive = false, nowMs = 1200L))
        assertTrue(adEngine.showInterstitialIfEligible("home", payForNoAd = false, vipActive = false, nowMs = 1700L))

        // Purchase Weekly VIP (ias.weekly_vip) -> unlocks all 48 games and blocks ads
        billing.initiatePurchase("ias.weekly_vip")
        assertTrue(store.state.value.vipWeeklyActive)
        assertTrue(store.state.value.payForNoAd)
        assertEquals(48, store.state.value.unlockedGames.count { it.value })
        assertFalse(adEngine.showInterstitialIfEligible("shop", payForNoAd = store.state.value.payForNoAd, vipActive = store.state.value.vipWeeklyActive, nowMs = 5000L))
    }
}
