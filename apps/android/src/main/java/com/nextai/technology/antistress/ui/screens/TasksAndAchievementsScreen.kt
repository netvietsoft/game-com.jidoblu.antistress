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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import com.nextai.technology.antistress.media.NextAiAssetImage
import com.nextai.technology.antistress.ui.theme.NextAiPalette

/**
 * Daily Tasks & 29 Multi-Tier Achievements Screen (`taskPanel_UI2.ts`)
 * - Top Milestone Chest Bar (`UI2_TASK_BOX`): `2 Tasks -> 6 Keys`, `6 Tasks -> 12 Keys`, `10 Tasks -> 21 Keys`
 * - 5 Daily Task Chains with exact quadratic target formula
 * - 29 Multi-Tier Achievement Chains rewarding 1..3 Collectible Cards
 */
@Composable
fun TasksAndAchievementsScreen(
    userState: NextAiUserState,
    onClaimDailyTask: (String) -> Unit,
    onClaimMilestoneBox: (Int, Int) -> Unit,
    onClaimAchievement: (String) -> Unit
) {
    var showAchievements by remember { mutableStateOf(false) }

    val milestoneBoxes = listOf(
        Triple(2, 6, "ui2_extracted/ui2/res/texture/tasksPanel/box1.png"),
        Triple(6, 12, "ui2_extracted/ui2/res/texture/tasksPanel/box2.png"),
        Triple(10, 21, "ui2_extracted/ui2/res/texture/tasksPanel/box3.png"),
        Triple(15, 30, "ui2_extracted/ui2/res/texture/tasksPanel/box4.png")
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(NextAiPalette.MainPurpleBg)
            .padding(12.dp)
    ) {
        // Sub-Tab Switcher: Daily Tasks (5) vs Achievements (29)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(NextAiPalette.TopResourcePillBg)
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .background(if (!showAchievements) NextAiPalette.BottomNavActiveTabBg else Color.Transparent)
                    .clickable { showAchievements = false }
                    .padding(vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Daily Tasks (5)",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black
                )
            }
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .background(if (showAchievements) NextAiPalette.BottomNavActiveTabBg else Color.Transparent)
                    .clickable { showAchievements = true }
                    .padding(vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Achievements (29)",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        if (!showAchievements) {
            // Milestone Chest Bar (box1.png..box4.png)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(NextAiPalette.TaskChestBarBg)
                    .padding(12.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                for ((reqTasks, rewardKeys, boxAsset) in milestoneBoxes) {
                    val claimed = reqTasks in userState.claimedTaskBoxes
                    val canClaim = userState.dailyTasksClaimedCount >= reqTasks && !claimed
                    Column(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .clickable(enabled = canClaim) { onClaimMilestoneBox(reqTasks, rewardKeys) }
                            .padding(6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        NextAiAssetImage(
                            assetPath = boxAsset,
                            contentDescription = "Chest $reqTasks",
                            modifier = Modifier.size(48.dp),
                            contentScale = ContentScale.Fit
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = if (claimed) "Claimed" else "+${rewardKeys} Keys",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Black,
                            color = if (claimed) NextAiPalette.SuccessGreen else NextAiPalette.SecondaryAccent
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(AntistressCatalog.dailyTaskChains, key = { it.id }) { chain ->
                    val tier = userState.dailyTaskTiers[chain.id] ?: 1
                    val isMaxed = tier > chain.maxTier
                    val target = AntistressCatalog.getDailyTaskTarget(tier, chain.grad)
                    val coinReward = AntistressCatalog.getDailyTaskCoinReward(tier)
                    val title = chain.titleEn.replace("{0}", target.toString())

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
                            assetPath = "ui2_extracted/ui2/res/texture/tasksPanel/icon_coin.png",
                            contentDescription = "Coin Reward",
                            modifier = Modifier.size(42.dp),
                            contentScale = ContentScale.Fit
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(title, fontSize = 13.sp, fontWeight = FontWeight.Black, color = NextAiPalette.TextPrimary)
                            Text(
                                text = "Tier $tier/${chain.maxTier} • +$coinReward Coins + Card Draw",
                                fontSize = 11.sp,
                                color = NextAiPalette.TextSecondary
                            )
                        }
                        Button(
                            onClick = { onClaimDailyTask(chain.id) },
                            enabled = !isMaxed,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isMaxed) NextAiPalette.LockShadow else NextAiPalette.SuccessGreen
                            )
                        ) {
                            Text(if (isMaxed) "Done" else "Claim", fontSize = 11.sp, fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(AntistressCatalog.achievements, key = { it.code }) { ach ->
                    val claimedTierIdx = userState.achievementClaimedTiers[ach.code] ?: 0
                    val isDone = claimedTierIdx >= ach.tiers.size
                    val targetVal = ach.tiers.getOrElse(claimedTierIdx) { ach.tiers.last() }
                    val cardReward = ach.cardsReward.getOrElse(claimedTierIdx) { 1 }.coerceIn(1, 3)
                    val formattedTitle = ach.titleEn.replace("{0}", targetVal.toString())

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
                            assetPath = "ui2_extracted/ui2/res/texture/tasksPanel/icon_card_${cardReward}.png",
                            contentDescription = "Card Reward",
                            modifier = Modifier.size(42.dp),
                            contentScale = ContentScale.Fit
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "#${ach.id} • $formattedTitle",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Black,
                                color = NextAiPalette.TextPrimary
                            )
                            Text(
                                text = "Tier ${claimedTierIdx + 1}/${ach.tiers.size} • +$cardReward Collectible Card(s)",
                                fontSize = 11.sp,
                                color = NextAiPalette.TextSecondary
                            )
                        }
                        Button(
                            onClick = { onClaimAchievement(ach.code) },
                            enabled = !isDone,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isDone) NextAiPalette.LockShadow else NextAiPalette.SuccessGreen
                            )
                        ) {
                            Text(if (isDone) "Maxed" else "Claim +${cardReward}", fontSize = 11.sp, fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }
    }
}
