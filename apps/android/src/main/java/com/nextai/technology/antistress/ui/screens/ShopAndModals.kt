package com.nextai.technology.antistress.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.DrawMasterStanding
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.media.NextAiAssetImage
import com.nextai.technology.antistress.sdk.ads.ActiveAdPresentation
import com.nextai.technology.antistress.ui.theme.NextAiPalette

/**
 * Pay Shop, Weekly VIP Subscription & Sandbox Modals (`payShopPanel_UI2_new.ts` & `subscriptionPanel_UI2.ts`)
 * Supports all 20 IAP & Rewarded Ad SKUs + 10-Player AI DrawMaster Tournament & Backend Sync Modal.
 */
@Composable
fun ShopScreen(
    userState: NextAiUserState,
    onPurchaseSku: (String) -> Unit,
    onUnlockAllDebug: () -> Unit,
    onSyncBackend: () -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(NextAiPalette.MainPurpleBg)
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // SPECIAL OFFER Yellow Section Header Ribbon
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(NextAiPalette.ShopHeaderRibbon),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "SPECIAL OFFER",
                    color = NextAiPalette.TextPrimary,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Black
                )
            }
        }

        // Weekly VIP Featured Banner (ias.weekly_vip)
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color.White)
                    .padding(14.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    NextAiAssetImage(
                        assetPath = "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_bundle.png",
                        contentDescription = "Special Bundle",
                        modifier = Modifier.size(64.dp),
                        contentScale = ContentScale.Fit
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "WEEKLY VIP & SPECIAL BUNDLE",
                            color = NextAiPalette.TextPrimary,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = "Unlock All 48 Games + Remove Ads + Bonus Keys & Cards",
                            color = NextAiPalette.TextSecondary,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onPurchaseSku("ias.weekly_vip") },
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SecondaryAccent, contentColor = NextAiPalette.TextPrimary)
                    ) {
                        Text(
                            text = if (userState.vipWeeklyActive) "VIP ACTIVE" else "VIP ($2.99/wk)",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black
                        )
                    }
                    Button(
                        onClick = onUnlockAllDebug,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SuccessGreen)
                    ) {
                        Text("Unlock All 48", fontSize = 11.sp, fontWeight = FontWeight.Black)
                    }
                    Button(
                        onClick = onSyncBackend,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.CasualBlue)
                    ) {
                        Text("Sync", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // GAMES / SUPPLY / CARDS Section Header Ribbon
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(NextAiPalette.ShopHeaderRibbon),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "GAMES • SUPPLY • CARDS",
                    color = NextAiPalette.TextPrimary,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Black
                )
            }
        }

        items(AntistressCatalog.iapProducts, key = { it.productId }) { sku ->
            val iconAsset = when {
                sku.productId.contains("bundle") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_bundle.png"
                sku.productId.contains("no_ads") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_noads.png"
                sku.productId.contains("game") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_game_all.png"
                sku.productId.contains("key") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_key_a.png"
                sku.productId.contains("card") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_card_a.png"
                sku.productId.contains("coin") -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_coins_a.png"
                else -> "ui2_extracted/ui2/res/texture/payShopPanel_new/icon_bundle.png"
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White)
                    .padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                NextAiAssetImage(
                    assetPath = iconAsset,
                    contentDescription = sku.productId,
                    modifier = Modifier.size(48.dp),
                    contentScale = ContentScale.Fit
                )
                Spacer(modifier = Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = sku.productId.uppercase(),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Black,
                        color = NextAiPalette.TextPrimary
                    )
                    Text(
                        text = sku.rewardSummary,
                        fontSize = 11.sp,
                        color = NextAiPalette.TextSecondary
                    )
                }
                Button(
                    onClick = { onPurchaseSku(sku.productId) },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = when (sku.billingType) {
                            "subscription" -> NextAiPalette.SecondaryAccent
                            "rewarded_ad" -> NextAiPalette.SuccessGreen
                            else -> NextAiPalette.SecondaryAccent
                        }
                    )
                ) {
                    Text(
                        sku.priceUsd,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = if (sku.billingType == "rewarded_ad") Color.White else NextAiPalette.TextPrimary
                    )
                }
            }
        }
    }
}

@Composable
fun DrawMasterTournamentModal(
    standings: List<DrawMasterStanding>,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "🏆 DrawMaster 10-Player AI Tournament",
                fontWeight = FontWeight.Black,
                fontSize = 17.sp
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "Beat any toy or puzzle level to climb ranks against 9 offline AI bots! Reach #1 for +200🪙 +20🔑!",
                    fontSize = 11.sp,
                    color = NextAiPalette.TextSecondary
                )
                for (row in standings) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (row.isPlayer) Color(0xFFFFF0EC) else Color(0xFFF8FAFC))
                            .border(
                                1.dp,
                                if (row.isPlayer) NextAiPalette.PrimaryAccent else Color(0xFFE2E8F0),
                                RoundedCornerShape(10.dp)
                            )
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "#${row.rank} ${row.emoji} ${row.name}",
                            fontSize = 12.sp,
                            fontWeight = if (row.isPlayer) FontWeight.Black else FontWeight.SemiBold,
                            color = NextAiPalette.TextPrimary
                        )
                        Text(
                            text = "${row.score} pts",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = NextAiPalette.ChallengePurple
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}

@Composable
fun SanitizedTestAdDialog(
    adPresentation: ActiveAdPresentation,
    onCompleteAd: (Boolean) -> Unit
) {
    AlertDialog(
        onDismissRequest = { onCompleteAd(false) },
        title = {
            Text(
                text = "🎬 NextAI Official Google Test ${adPresentation.adFormat} Ad",
                fontWeight = FontWeight.Black,
                fontSize = 16.sp
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFF0F172A))
                        .padding(12.dp)
                ) {
                    Column {
                        Text("AdMob Official Test Unit:", color = Color(0xFF94A3B8), fontSize = 10.sp)
                        Text(adPresentation.unitId, color = NextAiPalette.KeyCyan, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "9-Tier eCPM Waterfall Winner: Tier #${adPresentation.winningTier.tierIndex} (${adPresentation.winningTier.placementCode} @ $${adPresentation.winningTier.floorEcpmUsd})",
                            color = Color.White,
                            fontSize = 11.sp
                        )
                        if (adPresentation.rewardSummary.isNotBlank()) {
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "Reward: ${adPresentation.rewardSummary}",
                                color = NextAiPalette.CoinGold,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onCompleteAd(true) },
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SuccessGreen)
            ) {
                Text(if (adPresentation.adFormat == "REWARDED") "Grant Test Reward" else "Continue")
            }
        },
        dismissButton = {
            TextButton(onClick = { onCompleteAd(false) }) {
                Text("Skip")
            }
        }
    )
}
