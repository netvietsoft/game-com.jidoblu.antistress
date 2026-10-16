package com.nextai.technology.antistress.data.local

import android.content.SharedPreferences
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.CollectibleCardDefinition
import com.nextai.technology.antistress.data.model.ToyGameDefinition
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random

data class GachaDrawOutcome(
    val card: CollectibleCardDefinition,
    val isNew: Boolean,
    val tokensAdded: Int,
    val wildCardsMinted: Int
)

data class DrawMasterStanding(
    val id: String,
    val name: String,
    val emoji: String,
    val rank: Int,
    val score: Int,
    val isPlayer: Boolean
)

data class NextAiUserState(
    val lang: String = "en",
    val selectedTab: String = "home",
    val selectedCategory: String = "ALL",
    val searchQuery: String = "",
    val activeGameCode: String? = null,
    val useWebViewEngine: Boolean = false,
    val playerLevel: Int = 1,
    val currentExp: Int = 3,
    val coins: Int = (AntistressCatalog.BASE_COIN * AntistressCatalog.NEW_USER_POW).roundToInt(), // 160 Coins
    val keys: Int = 12,
    val checkInDay: Int = 1,
    val videoAdCount: Int = 0,
    val adChestProgress: Int = 0,
    val payForNoAd: Boolean = false,
    val vipWeeklyActive: Boolean = false,
    val vipMonthlyActive: Boolean = false,
    val wildCardTokens: Int = 35,
    val wildCardsCount: Int = 1,
    val pityNew: Int = 0,
    val pityGold: Int = 0,
    val pityPack: Int = 0,
    val remainingDrawQuota: Int = 120,
    val sessionSeconds: Int = 0,
    val lastSessionBracketIndex: Int = -1,
    val dailyTaskCardGrantedToday: Boolean = false,
    val ownedCards: Set<Int> = setOf(0, 1, 9, 18, 27, 36, 45, 54),
    val unlockedGames: Map<String, Boolean> = AntistressCatalog.games.associate { it.code to it.defaultUnlocked },
    val favoriteGames: Set<String> = setOf("saveDoge", "thinkingChess"),
    val gameRecommendWeights: Map<String, Double> = AntistressCatalog.games.associate { g ->
        val base = 1.0 + (if (g.defaultSort <= 5) 1.0 else 0.0) + (if (g.defaultUnlocked) 1.5 else 0.0)
        g.code to base
    },
    val gameRecords: Map<String, Int> = AntistressCatalog.games.associate { g ->
        g.code to (if (g.recordType == "level") 1 else 0)
    },
    val dailyTasksClaimedCount: Int = 0,
    val claimedTaskBoxes: Set<Int> = emptySet(),
    val dailyTaskTiers: Map<String, Int> = AntistressCatalog.dailyTaskChains.associate { it.id to 1 },
    val dailyTaskMetrics: Map<String, Int> = mapOf(
        "loginDays" to 1,
        "playMinutes" to 12,
        "levelsCompleted" to 6,
        "keysCollected" to 12,
        "videosWatched" to 1
    ),
    val achievementClaimedTiers: Map<String, Int> = emptyMap(),
    val drawMasterPlayerRank: Int = 11,
    val drawMasterPlayerScore: Int = 100,
    val drawMasterAiScores: Map<String, Int> = AntistressCatalog.drawMasterOpponents.associate { it.id to it.initialScore },
    val totalSessionsPlayed: Int = 8,
    val backendBaseUrl: String = "http://127.0.0.1:3188",
    val lastToastMessage: String? = null
)

/**
 * Reactive MVVM & Proxy-Equivalent Persistence Store (`nextai_ee/`)
 * Implements exact mathematical formulas from PlayListViewModel.ts, CardModel_UI2.ts,
 * TaskModel_UI2.ts, ResModel_UI2.ts, and DrawMasterModel_UI2.ts.
 */
class NextAiReactiveStore(
    private val prefs: SharedPreferences? = null
) {
    companion object {
        const val PREFS_NAME = "nextai_ee_storage"
        const val KEY_STATE_JSON = "nextai_ee/user_model_v1"

        // Recommendation Action Weights (PlayListViewModel.ts)
        const val WEIGHT_COLLECT = 5.0
        const val WEIGHT_UNCOLLECT = -5.0
        const val WEIGHT_UNLOCK_GAME = 2.0
        const val WEIGHT_CLICK_GAME = 2.0
        const val WEIGHT_CLICK_SELF_BONUS = 1.0
        const val WEIGHT_PLAY_PER_LEVEL = 1.0
        const val WEIGHT_PLAY_PER_MIN = 1.0

        fun roundToOneDecimal(value: Double): Double {
            return (value * 10.0).roundToInt() / 10.0
        }
    }

    private val _state = MutableStateFlow(loadInitialState())
    val state: StateFlow<NextAiUserState> = _state.asStateFlow()

    private fun loadInitialState(): NextAiUserState {
        val defaultState = NextAiUserState()
        val raw = prefs?.getString(KEY_STATE_JSON, null) ?: return defaultState
        return try {
            val json = JSONObject(raw)
            val unlocked = defaultState.unlockedGames.toMutableMap()
            json.optJSONObject("unlockedGames")?.let { obj ->
                obj.keys().forEach { k -> unlocked[k] = obj.optBoolean(k, unlocked[k] ?: false) }
            }
            val weights = defaultState.gameRecommendWeights.toMutableMap()
            json.optJSONObject("gameRecommendWeights")?.let { obj ->
                obj.keys().forEach { k -> weights[k] = obj.optDouble(k, weights[k] ?: 1.0) }
            }
            val records = defaultState.gameRecords.toMutableMap()
            json.optJSONObject("gameRecords")?.let { obj ->
                obj.keys().forEach { k -> records[k] = obj.optInt(k, records[k] ?: 0) }
            }
            val owned = mutableSetOf<Int>()
            json.optJSONArray("ownedCards")?.let { arr ->
                for (i in 0 until arr.length()) owned.add(arr.optInt(i))
            } ?: owned.addAll(defaultState.ownedCards)

            val favs = mutableSetOf<String>()
            json.optJSONArray("favoriteGames")?.let { arr ->
                for (i in 0 until arr.length()) favs.add(arr.optString(i))
            } ?: favs.addAll(defaultState.favoriteGames)

            defaultState.copy(
                lang = json.optString("lang", defaultState.lang),
                playerLevel = json.optInt("playerLevel", defaultState.playerLevel),
                currentExp = json.optInt("currentExp", defaultState.currentExp),
                coins = json.optInt("coins", defaultState.coins),
                keys = json.optInt("keys", defaultState.keys),
                checkInDay = json.optInt("checkInDay", defaultState.checkInDay),
                videoAdCount = json.optInt("videoAdCount", defaultState.videoAdCount),
                adChestProgress = json.optInt("adChestProgress", defaultState.adChestProgress),
                payForNoAd = json.optBoolean("payForNoAd", defaultState.payForNoAd),
                vipWeeklyActive = json.optBoolean("vipWeeklyActive", defaultState.vipWeeklyActive),
                vipMonthlyActive = json.optBoolean("vipMonthlyActive", defaultState.vipMonthlyActive),
                wildCardTokens = json.optInt("wildCardTokens", defaultState.wildCardTokens),
                wildCardsCount = json.optInt("wildCardsCount", defaultState.wildCardsCount),
                pityNew = json.optInt("pityNew", defaultState.pityNew),
                pityGold = json.optInt("pityGold", defaultState.pityGold),
                pityPack = json.optInt("pityPack", defaultState.pityPack),
                ownedCards = owned,
                unlockedGames = unlocked,
                favoriteGames = favs,
                gameRecommendWeights = weights,
                gameRecords = records,
                drawMasterPlayerRank = json.optInt("drawMasterPlayerRank", defaultState.drawMasterPlayerRank),
                drawMasterPlayerScore = json.optInt("drawMasterPlayerScore", defaultState.drawMasterPlayerScore)
            )
        } catch (e: Exception) {
            defaultState
        }
    }

    private fun persistState(s: NextAiUserState) {
        val sp = prefs ?: return
        try {
            val json = JSONObject().apply {
                put("lang", s.lang)
                put("playerLevel", s.playerLevel)
                put("currentExp", s.currentExp)
                put("coins", s.coins)
                put("keys", s.keys)
                put("checkInDay", s.checkInDay)
                put("videoAdCount", s.videoAdCount)
                put("adChestProgress", s.adChestProgress)
                put("payForNoAd", s.payForNoAd)
                put("vipWeeklyActive", s.vipWeeklyActive)
                put("vipMonthlyActive", s.vipMonthlyActive)
                put("wildCardTokens", s.wildCardTokens)
                put("wildCardsCount", s.wildCardsCount)
                put("pityNew", s.pityNew)
                put("pityGold", s.pityGold)
                put("pityPack", s.pityPack)
                put("drawMasterPlayerRank", s.drawMasterPlayerRank)
                put("drawMasterPlayerScore", s.drawMasterPlayerScore)
                put("ownedCards", JSONArray(s.ownedCards.toList()))
                put("favoriteGames", JSONArray(s.favoriteGames.toList()))
                put("unlockedGames", JSONObject(s.unlockedGames))
                put("gameRecommendWeights", JSONObject(s.gameRecommendWeights))
                put("gameRecords", JSONObject(s.gameRecords))
            }
            sp.edit()
                .putString(KEY_STATE_JSON, json.toString())
                .putInt("ee/coins", s.coins)
                .putInt("ee/keys", s.keys)
                .putInt("ee/lv", s.playerLevel)
                .putBoolean("ee/payForNoAD", s.payForNoAd)
                .putBoolean("ee/vip_expireVaild", s.vipWeeklyActive || s.vipMonthlyActive)
                .apply()
        } catch (_: Exception) {
        }
    }

    private fun updateAndPersist(reducer: (NextAiUserState) -> NextAiUserState) {
        _state.update { current ->
            val next = reducer(current)
            persistState(next)
            next
        }
    }

    fun showToast(message: String?) {
        _state.update { it.copy(lastToastMessage = message) }
    }

    fun selectTab(tab: String) {
        updateAndPersist { it.copy(selectedTab = tab) }
    }

    fun selectCategory(category: String) {
        updateAndPersist { it.copy(selectedCategory = category) }
    }

    fun updateSearchQuery(query: String) {
        _state.update { it.copy(searchQuery = query) }
    }

    fun setLanguage(langCode: String) {
        updateAndPersist { it.copy(lang = langCode, lastToastMessage = "Language switched to ${langCode.uppercase()}") }
    }

    fun toggleEngineMode(useWebView: Boolean) {
        updateAndPersist { it.copy(useWebViewEngine = useWebView) }
    }

    /**
     * Exact PlayListViewModel.ts Dynamic Recommendation Weight Formula
     * With bug fix: filters out "WebView" category properly (`e != "WebView"`).
     * Delta_W = round_0.1(W_action / k) applied to all games sharing those categories.
     */
    fun adjustRecommendationWeight(
        gameCode: String,
        actionWeight: Double,
        clickSelfBonus: Double = 0.0
    ) {
        val game = AntistressCatalog.findGame(gameCode)
        val filteredCats = game.categories.filter { it != "WebView" }.ifEmpty { game.categories }
        val k = max(1, filteredCats.size)
        val delta = roundToOneDecimal(actionWeight / k.toDouble())

        updateAndPersist { s ->
            val updatedWeights = s.gameRecommendWeights.toMutableMap()
            for (g in AntistressCatalog.games) {
                val sharesCat = g.categories.any { it in filteredCats }
                if (sharesCat) {
                    val currentW = updatedWeights[g.code] ?: 1.0
                    updatedWeights[g.code] = max(0.1, roundToOneDecimal(currentW + delta))
                }
            }
            if (clickSelfBonus != 0.0) {
                val selfW = updatedWeights[game.code] ?: 1.0
                updatedWeights[game.code] = max(0.1, roundToOneDecimal(selfW + clickSelfBonus))
            }
            s.copy(gameRecommendWeights = updatedWeights)
        }
    }

    fun toggleFavorite(gameCode: String) {
        val isCurrentlyFav = _state.value.favoriteGames.contains(gameCode)
        updateAndPersist { s ->
            val nextFavs = s.favoriteGames.toMutableSet()
            if (isCurrentlyFav) nextFavs.remove(gameCode) else nextFavs.add(gameCode)
            s.copy(favoriteGames = nextFavs)
        }
        adjustRecommendationWeight(
            gameCode = gameCode,
            actionWeight = if (isCurrentlyFav) WEIGHT_UNCOLLECT else WEIGHT_COLLECT
        )
    }

    fun unlockGameWithKeys(gameCode: String): Boolean {
        val game = AntistressCatalog.findGame(gameCode)
        val cost = AntistressCatalog.getUnlockKeyCost(game.defaultSort)
        val s = _state.value
        if (s.unlockedGames[gameCode] == true || s.vipWeeklyActive || s.vipMonthlyActive) {
            return true
        }
        if (s.keys < cost) {
            showToast("Need $cost Keys to unlock ${game.titleEn} (Have ${s.keys})")
            return false
        }
        updateAndPersist { cur ->
            val nextUnlocked = cur.unlockedGames.toMutableMap()
            nextUnlocked[gameCode] = true
            cur.copy(
                keys = cur.keys - cost,
                unlockedGames = nextUnlocked,
                lastToastMessage = "Unlocked ${game.titleEn} (-$cost Keys)!"
            )
        }
        adjustRecommendationWeight(gameCode, WEIGHT_UNLOCK_GAME)
        return true
    }

    fun unlockGameViaRewardedAd(gameCode: String) {
        val game = AntistressCatalog.findGame(gameCode)
        updateAndPersist { cur ->
            val nextUnlocked = cur.unlockedGames.toMutableMap()
            nextUnlocked[gameCode] = true
            val metrics = cur.dailyTaskMetrics.toMutableMap()
            metrics["videosWatched"] = (metrics["videosWatched"] ?: 0) + 1
            cur.copy(
                unlockedGames = nextUnlocked,
                videoAdCount = cur.videoAdCount + 1,
                dailyTaskMetrics = metrics,
                lastToastMessage = "Ad Reward: Unlocked ${game.titleEn}!"
            )
        }
        adjustRecommendationWeight(gameCode, WEIGHT_UNLOCK_GAME)
    }

    fun openGame(gameCode: String) {
        adjustRecommendationWeight(gameCode, WEIGHT_CLICK_GAME, WEIGHT_CLICK_SELF_BONUS)
        updateAndPersist { cur ->
            cur.copy(
                activeGameCode = gameCode,
                totalSessionsPlayed = cur.totalSessionsPlayed + 1
            )
        }
    }

    fun closeActiveGame() {
        updateAndPersist { it.copy(activeGameCode = null) }
    }

    fun addExp(expAmount: Int) {
        updateAndPersist { cur ->
            var lv = cur.playerLevel
            var exp = cur.currentExp + expAmount
            var coins = cur.coins
            var keys = cur.keys
            var toast = cur.lastToastMessage
            val metrics = cur.dailyTaskMetrics.toMutableMap()

            while (lv < AntistressCatalog.levelCurve.size) {
                val spec = AntistressCatalog.levelCurve[lv - 1]
                if (exp >= spec.expNeeded) {
                    exp -= spec.expNeeded
                    coins += spec.coinReward
                    keys += spec.keyReward
                    metrics["keysCollected"] = (metrics["keysCollected"] ?: 0) + spec.keyReward
                    lv++
                    toast = "EXP Level Up -> Lv.$lv! +${spec.coinReward} Coins +${spec.keyReward} Keys"
                } else {
                    break
                }
            }
            cur.copy(
                playerLevel = lv,
                currentExp = exp,
                coins = coins,
                keys = keys,
                dailyTaskMetrics = metrics,
                lastToastMessage = toast
            )
        }
    }

    fun recordGameplayAction(gameCode: String, increment: Int = 1, levelCompleted: Boolean = false) {
        val levelWinCoins = (AntistressCatalog.BASE_COIN * AntistressCatalog.LEVEL_WIN_POW).roundToInt() // 10 Coins
        updateAndPersist { cur ->
            val nextRecords = cur.gameRecords.toMutableMap()
            val prev = nextRecords[gameCode] ?: 0
            nextRecords[gameCode] = prev + increment

            val nextMetrics = cur.dailyTaskMetrics.toMutableMap()
            if (levelCompleted) {
                nextMetrics["levelsCompleted"] = (nextMetrics["levelsCompleted"] ?: 0) + 1
            }

            cur.copy(
                coins = cur.coins + (if (levelCompleted) levelWinCoins else 2),
                gameRecords = nextRecords,
                dailyTaskMetrics = nextMetrics
            )
        }
        if (levelCompleted) {
            adjustRecommendationWeight(gameCode, WEIGHT_PLAY_PER_LEVEL)
            addExp(4)
            advanceDrawMasterTournament(playerWon = true)
        } else {
            addExp(1)
        }
    }

    /**
     * 6-Layer Collectible Card Gacha & Pity System (CardModel_UI2.ts & CardData_UI2.ts)
     * - Layer 1: First 3 Cards Guarantee (ownedCards.size < FAIL_CARD_UNLOCK = 3)
     * - Layer 2: End-of-Album Guarantee (remainingDrawQuota <= uncollected + BREAK_POINT = 4)
     * - Layer 3: Hard Pity [6, 6, 4] (pityNew >= 6 forces New Card; pityGold >= 6 forces Quality-2 Gold)
     * - Layer 4: Task Source Boost (first daily task card has TASK_CARD_RATE = 0.65 chance)
     * - Layer 5: Session Time Bracket Boost (crossing DAILY_CARD_TIMES = [350, 700, 1000, 1400])
     * - Layer 6: Duplicate WildCardToken conversion (+10 for Q1, +25 for Q2, 100 -> 1 Wild Card)
     */
    fun drawGachaCard(
        fromTask: Boolean = false,
        fixedRandomRoll: Double? = null
    ): GachaDrawOutcome {
        val cur = _state.value
        val allCards = AntistressCatalog.cards
        val missingCards = allCards.filter { it.cardId !in cur.ownedCards }
        val roll = fixedRandomRoll ?: Random.nextDouble()

        val currentBracket = AntistressCatalog.DAILY_CARD_TIMES.indexOfLast { cur.sessionSeconds >= it }
        val crossedNewSessionBracket = currentBracket > cur.lastSessionBracketIndex

        val forceNewCard = when {
            missingCards.isEmpty() -> false
            cur.ownedCards.size < AntistressCatalog.FAIL_CARD_UNLOCK -> true
            cur.remainingDrawQuota <= missingCards.size + AntistressCatalog.BREAK_POINT -> true
            cur.pityNew >= AntistressCatalog.PITY_LIST[0] -> true
            crossedNewSessionBracket -> true
            fromTask && !cur.dailyTaskCardGrantedToday && roll <= AntistressCatalog.TASK_CARD_RATE -> true
            else -> roll < 0.45
        }

        val forceGoldQuality = cur.pityGold >= AntistressCatalog.PITY_LIST[1]

        val chosenCard: CollectibleCardDefinition
        val isNew: Boolean

        if (forceNewCard && missingCards.isNotEmpty()) {
            val pool = if (forceGoldQuality) {
                missingCards.filter { it.quality == 2 }.ifEmpty { missingCards }
            } else {
                missingCards
            }
            chosenCard = pool.first()
            isNew = true
        } else {
            val ownedPool = allCards.filter { it.cardId in cur.ownedCards }.ifEmpty { allCards }
            chosenCard = ownedPool.first()
            isNew = chosenCard.cardId !in cur.ownedCards
        }

        var nextPityNew = cur.pityNew
        var nextPityGold = cur.pityGold
        var nextPityPack = (cur.pityPack + 1) % max(1, AntistressCatalog.PITY_LIST[2])
        var tokensAdded = 0
        var wildCardsMinted = 0
        var nextWildTokens = cur.wildCardTokens
        var nextWildCards = cur.wildCardsCount
        val nextOwned = cur.ownedCards.toMutableSet()

        if (isNew) {
            nextOwned.add(chosenCard.cardId)
            nextPityNew = 0
            nextPityGold = if (chosenCard.quality == 2) 0 else nextPityGold + 1
        } else {
            nextPityNew += 1
            tokensAdded = if (chosenCard.quality == 2) 25 else 10
            nextWildTokens += tokensAdded
            while (nextWildTokens >= AntistressCatalog.WILD_CARD_TOKEN_NEED) {
                nextWildTokens -= AntistressCatalog.WILD_CARD_TOKEN_NEED
                nextWildCards += 1
                wildCardsMinted += 1
            }
        }

        updateAndPersist { s ->
            s.copy(
                ownedCards = nextOwned,
                pityNew = nextPityNew,
                pityGold = nextPityGold,
                pityPack = nextPityPack,
                remainingDrawQuota = max(1, s.remainingDrawQuota - 1),
                lastSessionBracketIndex = max(s.lastSessionBracketIndex, currentBracket),
                dailyTaskCardGrantedToday = s.dailyTaskCardGrantedToday || fromTask,
                wildCardTokens = nextWildTokens,
                wildCardsCount = nextWildCards,
                lastToastMessage = if (isNew) {
                    "NEW CARD: ${chosenCard.emoji} ${chosenCard.nameEn} (Q${chosenCard.quality})!"
                } else {
                    "Duplicate ${chosenCard.emoji} ${chosenCard.nameEn} -> +$tokensAdded Wild Tokens!"
                }
            )
        }

        return GachaDrawOutcome(
            card = chosenCard,
            isNew = isNew,
            tokensAdded = tokensAdded,
            wildCardsMinted = wildCardsMinted
        )
    }

    fun exchangeWildCardForMissing(): CollectibleCardDefinition? {
        val cur = _state.value
        val missing = AntistressCatalog.cards.firstOrNull { it.cardId !in cur.ownedCards }
        if (cur.wildCardsCount <= 0 || missing == null) {
            showToast(if (missing == null) "All 90 Cards already collected!" else "Need 100 Wild Tokens to mint a Wild Card!")
            return null
        }
        updateAndPersist { s ->
            val nextOwned = s.ownedCards.toMutableSet().apply { add(missing.cardId) }
            s.copy(
                wildCardsCount = s.wildCardsCount - 1,
                ownedCards = nextOwned,
                lastToastMessage = "Wild Card Minted: Unlocked ${missing.emoji} ${missing.nameEn}!"
            )
        }
        return missing
    }

    fun claimDailyTask(chainId: String): Boolean {
        val chain = AntistressCatalog.dailyTaskChains.find { it.id == chainId } ?: return false
        val cur = _state.value
        val tier = cur.dailyTaskTiers[chainId] ?: 1
        if (tier > chain.maxTier) return false

        val rewardCoins = AntistressCatalog.getDailyTaskCoinReward(tier)
        updateAndPersist { s ->
            val nextTiers = s.dailyTaskTiers.toMutableMap()
            nextTiers[chainId] = tier + 1
            s.copy(
                coins = s.coins + rewardCoins,
                dailyTasksClaimedCount = s.dailyTasksClaimedCount + 1,
                dailyTaskTiers = nextTiers,
                lastToastMessage = "Task Tier $tier Claimed: +$rewardCoins Coins!"
            )
        }
        drawGachaCard(fromTask = true)
        addExp(4)
        return true
    }

    fun claimDailyMilestoneBox(milestoneTasks: Int, keyReward: Int): Boolean {
        val cur = _state.value
        if (cur.dailyTasksClaimedCount < milestoneTasks || milestoneTasks in cur.claimedTaskBoxes) {
            return false
        }
        updateAndPersist { s ->
            val nextBoxes = s.claimedTaskBoxes.toMutableSet().apply { add(milestoneTasks) }
            val nextMetrics = s.dailyTaskMetrics.toMutableMap()
            nextMetrics["keysCollected"] = (nextMetrics["keysCollected"] ?: 0) + keyReward
            s.copy(
                keys = s.keys + keyReward,
                claimedTaskBoxes = nextBoxes,
                dailyTaskMetrics = nextMetrics,
                lastToastMessage = "Milestone Chest ($milestoneTasks Tasks): +$keyReward Keys!"
            )
        }
        return true
    }

    fun claimAchievementTier(achCode: String): Boolean {
        val spec = AntistressCatalog.achievements.find { it.code == achCode } ?: return false
        val cur = _state.value
        val claimedIdx = cur.achievementClaimedTiers[achCode] ?: 0
        if (claimedIdx >= spec.tiers.size) return false

        val cardsCount = spec.cardsReward.getOrElse(claimedIdx) { 1 }
        updateAndPersist { s ->
            val nextAch = s.achievementClaimedTiers.toMutableMap()
            nextAch[achCode] = claimedIdx + 1
            s.copy(
                achievementClaimedTiers = nextAch,
                lastToastMessage = "Achievement Tier ${claimedIdx + 1} Claimed: +$cardsCount Cards!"
            )
        }
        repeat(cardsCount) { drawGachaCard(fromTask = false) }
        addExp(5)
        return true
    }

    /**
     * DrawMasterModel_UI2.ts 10-Player Simulated AI Tournament
     * 9 AI opponents + Player. Updates AI scores probabilistically (p > 0.3 on win, p > 0.8 on loss)
     * and computes sorted leaderboard rank 1..10.
     */
    fun advanceDrawMasterTournament(playerWon: Boolean) {
        updateAndPersist { cur ->
            val playerNextScore = cur.drawMasterPlayerScore + (if (playerWon) 85 else 10)
            val nextAiScores = cur.drawMasterAiScores.toMutableMap()
            for (ai in AntistressCatalog.drawMasterOpponents) {
                val threshold = if (playerWon) 0.3 else 0.8
                val prevScore = nextAiScores[ai.id] ?: ai.initialScore
                if (Random.nextDouble() > threshold) {
                    nextAiScores[ai.id] = prevScore + Random.nextInt(15, 45)
                }
            }
            val allScores = nextAiScores.values + playerNextScore
            val higherCount = allScores.count { it > playerNextScore }
            val newRank = min(10, max(1, higherCount + 1))

            var bonusCoins = 0
            var bonusKeys = 0
            var toast = cur.lastToastMessage
            if (newRank == 1 && cur.drawMasterPlayerRank > 1) {
                bonusCoins = 200
                bonusKeys = 20
                toast = "DrawMaster Rank #1 Champion! +200 Coins +20 Keys!"
            }

            cur.copy(
                drawMasterPlayerRank = newRank,
                drawMasterPlayerScore = playerNextScore,
                drawMasterAiScores = nextAiScores,
                coins = cur.coins + bonusCoins,
                keys = cur.keys + bonusKeys,
                lastToastMessage = toast
            )
        }
    }

    fun getDrawMasterLeaderboard(): List<DrawMasterStanding> {
        val cur = _state.value
        val entries = mutableListOf<DrawMasterStanding>()
        for (ai in AntistressCatalog.drawMasterOpponents) {
            val sc = cur.drawMasterAiScores[ai.id] ?: ai.initialScore
            entries.add(DrawMasterStanding(ai.id, ai.name, ai.emoji, 0, sc, isPlayer = false))
        }
        entries.add(
            DrawMasterStanding(
                id = "player",
                name = "YOU (NextAI Player)",
                emoji = "👑",
                rank = 0,
                score = cur.drawMasterPlayerScore,
                isPlayer = true
            )
        )
        return entries
            .sortedByDescending { it.score }
            .mapIndexed { idx, item -> item.copy(rank = idx + 1) }
    }

    fun claimDailyCheckIn() {
        updateAndPersist { cur ->
            val rewardCoins = 50 + cur.checkInDay * 25
            val rewardKeys = if (cur.checkInDay % 2 == 0) 4 else 2
            val nextDay = if (cur.checkInDay >= 7) 1 else cur.checkInDay + 1
            cur.copy(
                coins = cur.coins + rewardCoins,
                keys = cur.keys + rewardKeys,
                checkInDay = nextDay,
                lastToastMessage = "Day ${cur.checkInDay} Check-In: +$rewardCoins Coins +$rewardKeys Keys!"
            )
        }
        addExp(5)
    }

    fun applyIapPurchase(productId: String): Boolean {
        val sku = AntistressCatalog.iapProducts.find { it.productId == productId } ?: return false
        val cur = _state.value
        if (sku.billingType == "virtual_currency" && cur.coins + sku.coinAmount < 0) {
            showToast("Need ${-sku.coinAmount} Coins!")
            return false
        }

        updateAndPersist { s ->
            val nextUnlocked = s.unlockedGames.toMutableMap()
            var isVipWeekly = s.vipWeeklyActive
            var isVipMonthly = s.vipMonthlyActive
            var noAd = s.payForNoAd

            if (productId == "ias.weekly_vip") {
                isVipWeekly = true
                noAd = true
                AntistressCatalog.games.forEach { nextUnlocked[it.code] = true }
            } else if (productId == "ias.monthly_vip") {
                isVipMonthly = true
                noAd = true
                AntistressCatalog.games.forEach { nextUnlocked[it.code] = true }
            } else if (productId == "iap.all_game") {
                AntistressCatalog.games.forEach { nextUnlocked[it.code] = true }
            } else if (productId == "iap.no_popup_ad" || productId == "iap.res_pack") {
                noAd = true
            }

            if (sku.gameUnlockAmount in 1..47) {
                var remaining = sku.gameUnlockAmount
                for (g in AntistressCatalog.games) {
                    if (nextUnlocked[g.code] != true && remaining > 0) {
                        nextUnlocked[g.code] = true
                        remaining--
                    }
                }
            }

            s.copy(
                coins = s.coins + sku.coinAmount,
                keys = s.keys + sku.keyAmount,
                unlockedGames = nextUnlocked,
                payForNoAd = noAd,
                vipWeeklyActive = isVipWeekly,
                vipMonthlyActive = isVipMonthly,
                lastToastMessage = "NextAI Sandbox Purchase: ${sku.productId} Activated!"
            )
        }

        if (sku.cardAmount > 0) {
            repeat(sku.cardAmount) { drawGachaCard(fromTask = false) }
        }
        return true
    }

    fun unlockAllGamesDebug() {
        updateAndPersist { s ->
            val allUnlocked = AntistressCatalog.games.associate { it.code to true }
            s.copy(
                unlockedGames = allUnlocked,
                coins = s.coins + 5000,
                keys = s.keys + 200,
                lastToastMessage = "All 48 Playable Toys & Mini-Games Unlocked!"
            )
        }
    }
}
