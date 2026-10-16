package com.nextai.technology.antistress.data.remote

import com.nextai.technology.antistress.data.local.NextAiUserState
import com.nextai.technology.antistress.data.model.AntistressCatalog
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class BackendSyncResult(
    val online: Boolean,
    val endpointUsed: String,
    val statusMessage: String,
    val serverTimeIso: String? = null
)

/**
 * NextAI Internal Backend REST API Client (Agent 4 Integration Layer)
 * Replaces all legacy Tenjin, DataLink (DL_APP_ID=173), and Firebase telemetry endpoints
 * with NextAI local/internal REST services (ports 3500..3599) + offline fallback.
 */
class NextAiBackendClient {
    private val candidateEndpoints = listOf(
        "http://127.0.0.1:3188",
        "http://10.0.2.2:3188",
        "http://127.0.0.1:3500",
        "http://10.0.2.2:3500"
    )

    suspend fun checkHealthAndSyncProfile(userState: NextAiUserState): BackendSyncResult = withContext(Dispatchers.IO) {
        val endpoints = listOf(userState.backendBaseUrl) + candidateEndpoints.filter { it != userState.backendBaseUrl }
        for (base in endpoints) {
            try {
                val url = URL("$base/api/v1/health")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 1500
                    readTimeout = 1500
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("X-NextAI-Package", AntistressCatalog.PACKAGE_NAME)
                }
                if (conn.responseCode in 200..299) {
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    conn.disconnect()
                    postUserProfileSnapshot(base, userState)
                    return@withContext BackendSyncResult(
                        online = true,
                        endpointUsed = base,
                        statusMessage = "Synced with NextAI Backend ($base)",
                        serverTimeIso = body.take(120)
                    )
                }
                conn.disconnect()
            } catch (_: Exception) {
            }
        }
        BackendSyncResult(
            online = false,
            endpointUsed = "local://nextai_ee_storage",
            statusMessage = "Offline Reactive Proxy Persistence Active (nextai_ee/*)"
        )
    }

    private fun postUserProfileSnapshot(baseUrl: String, userState: NextAiUserState) {
        try {
            val url = URL("$baseUrl/api/v1/user/sync")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 1500
                readTimeout = 1500
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }
            val payload = JSONObject().apply {
                put("packageName", AntistressCatalog.PACKAGE_NAME)
                put("versionName", AntistressCatalog.VERSION_NAME)
                put("playerLevel", userState.playerLevel)
                put("coins", userState.coins)
                put("keys", userState.keys)
                put("unlockedGamesCount", userState.unlockedGames.count { it.value })
                put("ownedCardsCount", userState.ownedCards.size)
                put("drawMasterRank", userState.drawMasterPlayerRank)
                put("vipActive", userState.vipWeeklyActive || userState.vipMonthlyActive)
            }
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                writer.write(payload.toString())
                writer.flush()
            }
            conn.responseCode
            conn.disconnect()
        } catch (_: Exception) {
        }
    }

    suspend fun reportTelemetryEvent(
        baseUrl: String,
        eventName: String,
        params: Map<String, Any?>
    ): Boolean = withContext(Dispatchers.IO) {
        // Respects original DATE_REPORT_SWITCH filter rules while reporting to NextAI internal endpoint
        if (eventName in setOf("jsError", "card", "Res")) {
            return@withContext true
        }
        try {
            val url = URL("$baseUrl/api/v1/telemetry/batch")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 1200
                readTimeout = 1200
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }
            val eventObj = JSONObject().apply {
                put("event", eventName)
                put("timestamp", System.currentTimeMillis())
                put("package", AntistressCatalog.PACKAGE_NAME)
                put("params", JSONObject(params))
            }
            val batch = JSONObject().apply {
                put("events", JSONArray().put(eventObj))
            }
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(batch.toString()) }
            val ok = conn.responseCode in 200..299
            conn.disconnect()
            ok
        } catch (_: Exception) {
            false
        }
    }
}
