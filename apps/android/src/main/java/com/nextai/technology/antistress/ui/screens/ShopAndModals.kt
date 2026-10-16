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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.DrawMasterStanding
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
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
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Weekly VIP Featured Banner (ias.weekly_vip)
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(
                        Brush.horizontalGradient(
                            listOf(Color(0xFFFF9F1C), Color(0xFFFF6B4A))
                        )
                    )
                    .padding(14.dp)
            ) {
                Text(
                    text = "👑 NEXTAI WEEKLY VIP PASS (3-DAY FREE TRIAL)",
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Black
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "• Unlock All 48 Toys & Mini-Games Immediately\n• Remove All Interstitial, Banner & Native Ads",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onPurchaseSku("ias.weekly_vip") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = NextAiPalette.PrimaryAccent)
                    ) {
                        Text(
                            text = if (userState.vipWeeklyActive) "✔ VIP ACTIVE" else "Start Weekly VIP ($2.99/wk)",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black
                        )
                    }
                    Button(
                        onClick = onUnlockAllDebug,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.SuccessGreen)
                    ) {
                        Text("🔓 Sandbox Unlock All", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🛍️ All 20 Sandbox Store SKUs (Zero Real Charges)",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    color = NextAiPalette.TextPrimary
                )
                Button(
                    onClick = onSyncBackend,
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.CasualBlue)
                ) {
                    Text("☁️ Sync API", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        items(AntistressCatalog.iapProducts, key = { it.productId }) { sku ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color.White)
                    .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(14.dp))
                    .padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "${sku.productId} (${sku.billingType.uppercase()})",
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
                            "subscription" -> NextAiPalette.VipCrown
                            "rewarded_ad" -> NextAiPalette.RelaxTeal
                            else -> NextAiPalette.PrimaryAccent
                        }
                    )
                ) {
                    Text(sku.priceUsd, fontSize = 11.sp, fontWeight = FontWeight.Bold)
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
