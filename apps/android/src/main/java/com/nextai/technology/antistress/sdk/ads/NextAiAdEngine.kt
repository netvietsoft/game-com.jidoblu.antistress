package com.nextai.technology.antistress.sdk.ads

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.ui.theme.NextAiPalette
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class WaterfallBidStep(
    val tierIndex: Int,
    val placementCode: String,
    val floorEcpmUsd: Double,
    val filled: Boolean
)

data class ActiveAdPresentation(
    val adFormat: String, // "REWARDED", "INTERSTITIAL", "NATIVE"
    val unitId: String,
    val sceneName: String,
    val winningTier: WaterfallBidStep,
    val rewardSummary: String = "",
    val onRewardEarned: (() -> Unit)? = null
)

/**
 * NextAI Sanitized Ad Mediation & 9-Tier eCPM Waterfall Simulator (Agent 5 Layer)
 * Uses ONLY Official Google AdMob Test IDs:
 * - App ID: ca-app-pub-3940256099942544~3347511713
 * - Banner: ca-app-pub-3940256099942544/6300978111
 * - Interstitial: ca-app-pub-3940256099942544/1033173712
 * - Native: ca-app-pub-3940256099942544/2247696110
 * - Rewarded: ca-app-pub-3940256099942544/5224354917
 */
class NextAiAdEngine {
    companion object {
        const val MIN_INTERSTITIAL_DEBOUNCE_MS = 600L

        val NINE_TIER_WATERFALL = listOf(
            WaterfallBidStep(1, "nextai_tier_1_ultra", 45.0, false),
            WaterfallBidStep(2, "nextai_tier_2_high", 32.0, false),
            WaterfallBidStep(3, "nextai_tier_3_prem", 24.0, false),
            WaterfallBidStep(4, "nextai_tier_4_mid_hi", 18.0, true),
            WaterfallBidStep(5, "nextai_tier_5_mid", 12.0, true),
            WaterfallBidStep(6, "nextai_tier_6_std", 8.5, true),
            WaterfallBidStep(7, "nextai_tier_7_base_hi", 5.0, true),
            WaterfallBidStep(8, "nextai_tier_8_base", 2.5, true),
            WaterfallBidStep(9, "nextai_tier_9_backfill", 1.0, true)
        )
    }

    private var lastInterstitialShownAtMs: Long = 0L
    private val _activeAd = MutableStateFlow<ActiveAdPresentation?>(null)
    val activeAd: StateFlow<ActiveAdPresentation?> = _activeAd.asStateFlow()

    fun resolveWinningWaterfallTier(): WaterfallBidStep {
        return NINE_TIER_WATERFALL.first { it.filled }
    }

    /**
     * Replicates PlatformManager.showInters:
     * Checks !vipActive && !payForNoAd and enforces 600ms debounce.
     */
    fun showInterstitialIfEligible(
        sceneName: String,
        payForNoAd: Boolean,
        vipActive: Boolean,
        nowMs: Long = System.currentTimeMillis()
    ): Boolean {
        if (payForNoAd || vipActive) return false
        if (nowMs - lastInterstitialShownAtMs < MIN_INTERSTITIAL_DEBOUNCE_MS) return false
        lastInterstitialShownAtMs = nowMs
        _activeAd.value = ActiveAdPresentation(
            adFormat = "INTERSTITIAL",
            unitId = AntistressCatalog.ADMOB_TEST_INTERSTITIAL_ID,
            sceneName = sceneName,
            winningTier = resolveWinningWaterfallTier()
        )
        return true
    }

    fun showRewardedAd(
        sceneName: String,
        rewardSummary: String,
        onRewardEarned: () -> Unit
    ) {
        _activeAd.value = ActiveAdPresentation(
            adFormat = "REWARDED",
            unitId = AntistressCatalog.ADMOB_TEST_REWARDED_ID,
            sceneName = sceneName,
            winningTier = resolveWinningWaterfallTier(),
            rewardSummary = rewardSummary,
            onRewardEarned = onRewardEarned
        )
    }

    fun completeActiveAd(grantReward: Boolean) {
        val current = _activeAd.value
        _activeAd.value = null
        if (grantReward) {
            current?.onRewardEarned?.invoke()
        }
    }
}

/**
 * Native Android Ad Card Compose Component matching `admob_native_card.xml`
 * from `SOURCE/Redesign/UI_Screen_Specs.md` Section 3:
 * - 28dp x 28dp top-right close button
 * - 48dp x 48dp app icon
 * - 15sp bold #212121 headline, max 2 lines
 * - 10sp #757575 Ad badge + 5 filled stars + Google Play Store label
 * - 12sp #757575 single-line body
 * - Full-width 48dp CTA button (#FFFFFF on #1A73E8)
 */
@Composable
fun NextAiNativeAdCardOverlay(
    modifier: Modifier = Modifier,
    onClose: () -> Unit = {},
    onCtaClick: () -> Unit = {}
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(NextAiPalette.NativeAdCardBg)
            .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(14.dp))
            .padding(12.dp)
    ) {
        // Top Chrome with 28dp x 28dp close button
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Ad • Test Unit ${AntistressCatalog.ADMOB_TEST_NATIVE_ID}",
                fontSize = 10.sp,
                color = NextAiPalette.NativeAdBadge,
                fontWeight = FontWeight.Bold
            )
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFF1F5F9))
                    .clickable { onClose() },
                contentAlignment = Alignment.Center
            ) {
                Text("✕", fontSize = 12.sp, color = NextAiPalette.NativeAdHeadline, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Metadata Row: 48dp Icon + Headline + 5 Stars
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(NextAiPalette.ShelfBgBottom),
                contentAlignment = Alignment.Center
            ) {
                Text("🤖", fontSize = 24.sp)
            }
            Spacer(modifier = Modifier.width(10.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "NextAI Cloud Studio — Test Native Ad",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = NextAiPalette.NativeAdHeadline,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "AD",
                        fontSize = 10.sp,
                        color = NextAiPalette.NativeAdBadge,
                        modifier = Modifier
                            .border(1.dp, NextAiPalette.NativeAdBadge, RoundedCornerShape(4.dp))
                            .padding(horizontal = 4.dp, vertical = 1.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("★★★★★", fontSize = 12.sp, color = NextAiPalette.CoinGold)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Google Play Test", fontSize = 11.sp, color = NextAiPalette.NativeAdBadge)
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Body (12sp #757575, single line ellipsized)
        Text(
            text = "Official Google AdMob Test Native Card • Zero production trackers or real billing.",
            fontSize = 12.sp,
            color = NextAiPalette.NativeAdBody,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )

        Spacer(modifier = Modifier.height(8.dp))

        // CTA Button (48dp height, 15sp #FFFFFF on #1A73E8)
        Button(
            onClick = onCtaClick,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
            shape = RoundedCornerShape(10.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = NextAiPalette.NativeAdCtaBg,
                contentColor = NextAiPalette.NativeAdCtaText
            )
        ) {
            Text(
                text = "INSTALL TEST APP (SANDBOX)",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = NextAiPalette.NativeAdCtaText
            )
        }
    }
}
