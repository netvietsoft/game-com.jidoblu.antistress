package com.nextai.technology.antistress.sdk.billing

import com.nextai.technology.antistress.data.local.NextAiReactiveStore
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.data.model.IapProductSpec
import com.nextai.technology.antistress.sdk.ads.NextAiAdEngine

/**
 * NextAI Sandbox Billing Manager (Agent 5 Payment Layer)
 * Supports all 20 SKUs extracted from PropSubViewModel.ts & sdk_plugins_decrypted.json:
 * - 15 Consumables (`iap.no_popup_ad`, `iap.coins_a..c`, `iap.card_a`, `iap.res_pack`, `iap.game_a/b/pack/all_game`, `iap.star_a..e`)
 * - 2 Subscriptions (`ias.weekly_vip` 3-Day Free Trial, `ias.monthly_vip`)
 * - 2 Rewarded Video Placements (`video.coin`, `video.card`)
 * - 1 Virtual Currency Exchange (`coin.card`)
 */
class NextAiBillingManager(
    private val store: NextAiReactiveStore,
    private val adEngine: NextAiAdEngine
) {
    fun getAllProducts(): List<IapProductSpec> = AntistressCatalog.iapProducts

    fun initiatePurchase(productId: String, onSuccess: (IapProductSpec) -> Unit = {}) {
        val sku = AntistressCatalog.iapProducts.find { it.productId == productId } ?: return
        when (sku.billingType) {
            "rewarded_ad" -> {
                adEngine.showRewardedAd(
                    sceneName = "payShopPanel_${sku.productId}",
                    rewardSummary = sku.rewardSummary
                ) {
                    if (store.applyIapPurchase(productId)) {
                        onSuccess(sku)
                    }
                }
            }
            else -> {
                if (store.applyIapPurchase(productId)) {
                    onSuccess(sku)
                }
            }
        }
    }
}
