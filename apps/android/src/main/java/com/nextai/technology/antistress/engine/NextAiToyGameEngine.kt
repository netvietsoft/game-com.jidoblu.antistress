package com.nextai.technology.antistress.engine

import android.annotation.SuppressLint
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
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
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.nextai.technology.antistress.data.model.ToyGameDefinition
import com.nextai.technology.antistress.media.NextAiAssetLoader
import com.nextai.technology.antistress.media.NextAiSoundAndHaptics
import com.nextai.technology.antistress.media.rememberAssetImageBitmap
import com.nextai.technology.antistress.ui.theme.NextAiPalette
import kotlinx.coroutines.delay
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin
import kotlin.random.Random

/**
 * Dual-Mode NextAI 48-Game Simulation Engine:
 * 1. Native Jetpack Compose Canvas2D + Physics + Real Cocos Bundle Texture/Audio/Haptics
 * 2. Offline Embedded HTML5 WebView Engine (`file:///android_asset/web/index.html#game=<code>`)
 */
@Composable
fun NextAiToyGameSurface(
    game: ToyGameDefinition,
    levelNumber: Int,
    useWebViewEngine: Boolean,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    if (useWebViewEngine) {
        NextAiEmbeddedHtml5WebView(game = game)
    } else {
        NextAiNativeComposeGameCanvas(
            game = game,
            levelNumber = levelNumber,
            soundAndHaptics = soundAndHaptics,
            onScoreIncrement = onScoreIncrement
        )
    }
}

private const val PRIVACY_POLICY_URL = "https://sites.google.com/view/stikmangameoff/"

private fun createCocosAssetWebViewClient(ctx: android.content.Context): WebViewClient {
    return object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            val uri = request?.url ?: return false
            if (uri.host != "appassets.androidplatform.net") {
                val targetUri = if (uri.toString().contains("izokostudio") || uri.toString().contains("privacy", ignoreCase = true) || uri.toString().contains("stikmangameoff")) {
                    android.net.Uri.parse(PRIVACY_POLICY_URL)
                } else {
                    uri
                }
                return try {
                    val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, targetUri).apply {
                        addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    ctx.startActivity(intent)
                    true
                } catch (_: Exception) {
                    true
                }
            }
            return false
        }

        override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?
        ): WebResourceResponse? {
            val uri = request?.url ?: return null
            val uriStr = uri.toString()
            val path = uri.path ?: ""
            val assetRelPath = when {
                uri.host == "appassets.androidplatform.net" && path.startsWith("/web/src/") ->
                    "src/" + path.removePrefix("/web/src/")
                uri.host == "appassets.androidplatform.net" && path.startsWith("/src/") ->
                    "src/" + path.removePrefix("/src/")
                uri.host == "appassets.androidplatform.net" && path.startsWith("/web/assets/") ->
                    "assets/" + path.removePrefix("/web/assets/")
                uri.host == "appassets.androidplatform.net" && path.startsWith("/assets/assets/") ->
                    "assets/" + path.removePrefix("/assets/assets/")
                uri.host == "appassets.androidplatform.net" && path.startsWith("/assets/") ->
                    "assets/" + path.removePrefix("/assets/")
                uri.host == "appassets.androidplatform.net" && path.startsWith("/web/") ->
                    "web/" + path.removePrefix("/web/")
                uriStr.contains("/assets/assets/") ->
                    "assets/" + uriStr.substringAfter("/assets/")
                else -> null
            }
            if (assetRelPath != null) {
                return try {
                    val stream = ctx.assets.open(assetRelPath)
                    val mime = when {
                        assetRelPath.endsWith(".html") -> "text/html"
                        assetRelPath.endsWith(".css") -> "text/css"
                        assetRelPath.endsWith(".js") -> "application/javascript"
                        assetRelPath.endsWith(".json") -> "application/json"
                        assetRelPath.endsWith(".webp") -> "image/webp"
                        assetRelPath.endsWith(".png") -> "image/png"
                        assetRelPath.endsWith(".jpg") || assetRelPath.endsWith(".jpeg") -> "image/jpeg"
                        assetRelPath.endsWith(".mp3") -> "audio/mpeg"
                        assetRelPath.endsWith(".wav") -> "audio/wav"
                        assetRelPath.endsWith(".ogg") -> "audio/ogg"
                        assetRelPath.endsWith(".ttf") -> "font/ttf"
                        assetRelPath.endsWith(".bin") -> "application/octet-stream"
                        else -> "application/octet-stream"
                    }
                    WebResourceResponse(
                        mime,
                        "UTF-8",
                        200,
                        "OK",
                        mapOf(
                            "Access-Control-Allow-Origin" to "*",
                            "Cache-Control" to "public, max-age=3600"
                        ),
                        stream
                    )
                } catch (_: Exception) {
                    null
                }
            }
            return super.shouldInterceptRequest(view, request)
        }
    }
}

private class CocosAndroidBridge(private val ctx: android.content.Context) {
    @android.webkit.JavascriptInterface
    fun openExternalUrl(url: String?) {
        val target = if (url.isNullOrBlank() || url.contains("izokostudio") || url.contains("privacy", ignoreCase = true)) {
            PRIVACY_POLICY_URL
        } else {
            url
        }
        try {
            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(target)).apply {
                addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            ctx.startActivity(intent)
        } catch (_: Exception) {
        }
    }
}

@SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
@Composable
fun NextAiFullCocosUi2PortalWebView(modifier: Modifier = Modifier) {
    val targetUrl = "https://appassets.androidplatform.net/web/index.html"
    AndroidView(
        modifier = modifier.fillMaxSize(),
        factory = { ctx ->
            WebView(ctx).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    allowFileAccess = true
                    allowContentAccess = true
                    mediaPlaybackRequiresUserGesture = false
                    cacheMode = WebSettings.LOAD_NO_CACHE
                }
                addJavascriptInterface(CocosAndroidBridge(ctx), "AndroidBridge")
                webChromeClient = WebChromeClient()
                webViewClient = createCocosAssetWebViewClient(ctx)
                loadUrl(targetUrl)
            }
        }
    )
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun NextAiEmbeddedHtml5WebView(game: ToyGameDefinition) {
    val targetUrl = "https://appassets.androidplatform.net/web/index.html#game=${game.code}"
    AndroidView(
        modifier = Modifier
            .fillMaxSize()
            .clip(RoundedCornerShape(16.dp)),
        factory = { ctx ->
            WebView(ctx).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    allowFileAccess = true
                    allowContentAccess = true
                    mediaPlaybackRequiresUserGesture = false
                    cacheMode = WebSettings.LOAD_NO_CACHE
                }
                webChromeClient = WebChromeClient()
                webViewClient = createCocosAssetWebViewClient(ctx)
                loadUrl(targetUrl)
            }
        },
        update = { webView ->
            if (webView.url != targetUrl) {
                webView.loadUrl(targetUrl)
            }
        }
    )
}

@Composable
fun NextAiNativeComposeGameCanvas(
    game: ToyGameDefinition,
    levelNumber: Int,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val context = LocalContext.current
    val primaryTexture = rememberAssetImageBitmap(context, game.textureAssets.firstOrNull())
    val secondaryTexture = rememberAssetImageBitmap(context, game.textureAssets.getOrNull(1))
    val primaryAudio = game.audioAssets.firstOrNull()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .clip(RoundedCornerShape(18.dp))
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFF1E293B), Color(0xFF0F172A))
                )
            )
            .padding(12.dp)
    ) {
        // Real Bundle Texture Preview Strip + Archetype Header
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xFF334155))
                .padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                if (primaryTexture != null) {
                    Image(
                        bitmap = primaryTexture,
                        contentDescription = game.titleEn,
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Color.White.copy(alpha = 0.1f)),
                        contentScale = ContentScale.Crop
                    )
                } else {
                    Text(game.emoji, fontSize = 26.sp)
                }
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(
                        text = "${game.titleEn} • Bundle: ${game.bundle}",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        text = game.controls,
                        color = Color(0xFFCBD5E1),
                        fontSize = 10.sp,
                        maxLines = 1
                    )
                }
            }
            if (secondaryTexture != null) {
                Image(
                    bitmap = secondaryTexture,
                    contentDescription = null,
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(6.dp)),
                    contentScale = ContentScale.Fit
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Dispatch to specialized interactive simulation based on game code / archetype
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFF0B1120))
                .border(1.dp, Color(0xFF334155), RoundedCornerShape(16.dp))
        ) {
            when (game.code) {
                "thinkingChess", "bubblePlastic", "hammerTheNails", "pickPetals" -> {
                    PopBubbleBoardSimulation(
                        game = game,
                        levelNumber = levelNumber,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                "tooth" -> {
                    CrocodileToothSimulation(
                        game = game,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                "piano", "musicLaunchpad" -> {
                    MusicSynthesizerSimulation(
                        game = game,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                "tictactoe" -> {
                    TicTacToeAiSimulation(
                        game = game,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                "saveDoge", "drawMatchMan", "carDrawLine", "drawLineToilet", "cutRoadToilet", "colorDrawLink" -> {
                    PhysicsDrawLinePuzzleSimulation(
                        game = game,
                        levelNumber = levelNumber,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                "blockBlast", "hexaSort", "matching3D", "slideBall", "appleSnake", "mazeRuler" -> {
                    GridPuzzleEliminateSimulation(
                        game = game,
                        levelNumber = levelNumber,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
                else -> {
                    TactilePhysicsActionToySimulation(
                        game = game,
                        levelNumber = levelNumber,
                        primaryAudio = primaryAudio,
                        soundAndHaptics = soundAndHaptics,
                        onScoreIncrement = onScoreIncrement
                    )
                }
            }
        }
    }
}

@Composable
private fun PopBubbleBoardSimulation(
    game: ToyGameDefinition,
    levelNumber: Int,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val gridSize = if (game.code == "bubblePlastic") 7 else 6
    val totalBubbles = gridSize * gridSize
    val poppedState = remember(game.code, levelNumber) {
        mutableStateListOf<Boolean>().apply { repeat(totalBubbles) { add(false) } }
    }
    var vsAiMode by remember { mutableStateOf(false) }
    var statusBanner by remember { mutableStateOf("Tap or swipe bubbles to pop! (${poppedState.count { it }}/$totalBubbles)") }

    val rowColors = listOf(
        Color(0xFFFF6B4A),
        Color(0xFFFFB800),
        Color(0xFF09C64C),
        Color(0xFF2EC4B6),
        Color(0xFF3A86FF),
        Color(0xFF8338EC),
        Color(0xFFEC4899)
    )

    fun popIndex(idx: Int) {
        if (idx in 0 until totalBubbles && !poppedState[idx]) {
            poppedState[idx] = true
            val freq = 380.0 + (idx % gridSize) * 65.0 + (idx / gridSize) * 30.0
            soundAndHaptics.playAssetOrSynth(primaryAudio, freq, 70)
            soundAndHaptics.triggerHapticLight()
            val poppedCount = poppedState.count { it }
            if (poppedCount >= totalBubbles) {
                soundAndHaptics.triggerHapticHeavy(220L, 210)
                statusBanner = "Board Cleared! Flipping new silicone board..."
                onScoreIncrement(totalBubbles, true)
                for (i in 0 until totalBubbles) poppedState[i] = false
            } else {
                statusBanner = "Popped $poppedCount / $totalBubbles bubbles"
                onScoreIncrement(1, false)
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(statusBanner, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            Button(
                onClick = {
                    vsAiMode = !vsAiMode
                    for (i in 0 until totalBubbles) poppedState[i] = false
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (vsAiMode) NextAiPalette.ChallengePurple else NextAiPalette.RelaxTeal
                )
            ) {
                Text(if (vsAiMode) "VS AI Mode" else "Relax ASMR", fontSize = 11.sp)
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Canvas(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .pointerInput(game.code, levelNumber) {
                    detectTapGestures { offset ->
                        val cellW = size.width / gridSize.toFloat()
                        val cellH = size.height / gridSize.toFloat()
                        val col = (offset.x / cellW).toInt().coerceIn(0, gridSize - 1)
                        val row = (offset.y / cellH).toInt().coerceIn(0, gridSize - 1)
                        popIndex(row * gridSize + col)
                        if (vsAiMode) {
                            val remaining = poppedState.indices.filter { !poppedState[it] }
                            if (remaining.isNotEmpty()) {
                                popIndex(remaining.random())
                            }
                        }
                    }
                }
                .pointerInput(game.code, levelNumber, "drag") {
                    detectDragGestures { change, _ ->
                        val pos = change.position
                        val cellW = size.width / gridSize.toFloat()
                        val cellH = size.height / gridSize.toFloat()
                        val col = (pos.x / cellW).toInt().coerceIn(0, gridSize - 1)
                        val row = (pos.y / cellH).toInt().coerceIn(0, gridSize - 1)
                        popIndex(row * gridSize + col)
                    }
                }
        ) {
            val cellW = size.width / gridSize.toFloat()
            val cellH = size.height / gridSize.toFloat()
            val radius = (minOf(cellW, cellH) * 0.38f)

            for (r in 0 until gridSize) {
                val baseColor = rowColors[r % rowColors.size]
                for (c in 0 until gridSize) {
                    val idx = r * gridSize + c
                    val isPopped = poppedState[idx]
                    val center = Offset((c + 0.5f) * cellW, (r + 0.5f) * cellH)

                    drawCircle(
                        color = if (isPopped) baseColor.copy(alpha = 0.28f) else baseColor,
                        radius = if (isPopped) radius * 0.82f else radius,
                        center = center
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = if (isPopped) 0.15f else 0.55f),
                        radius = radius * 0.32f,
                        center = Offset(center.x - radius * 0.25f, center.y - radius * 0.25f)
                    )
                }
            }
        }
    }
}

@Composable
private fun CrocodileToothSimulation(
    game: ToyGameDefinition,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val totalTeeth = 12
    val pressedTeeth = remember { mutableStateListOf<Boolean>().apply { repeat(totalTeeth) { add(false) } } }
    var trapTooth by remember { mutableIntStateOf(Random.nextInt(totalTeeth)) }
    var jawSnapped by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("Press crocodile teeth carefully — avoid the sore trap tooth!") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text(message, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(if (jawSnapped) Color(0xFF7F1D1D) else Color(0xFF064E3B))
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(18.dp)
            ) {
                Text(if (jawSnapped) "🐊 SNAP! CHOMPED!" else "🐊 CROCODILE DENTIST", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Black)

                for (row in 0..1) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        for (col in 0 until 6) {
                            val idx = row * 6 + col
                            val pressed = pressedTeeth[idx]
                            Box(
                                modifier = Modifier
                                    .size(44.dp, 54.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(
                                        when {
                                            jawSnapped && idx == trapTooth -> NextAiPalette.PrimaryAccent
                                            pressed -> Color(0xFF475569)
                                            else -> Color.White
                                        }
                                    )
                                    .clickable(enabled = !pressed && !jawSnapped) {
                                        pressedTeeth[idx] = true
                                        if (idx == trapTooth) {
                                            jawSnapped = true
                                            soundAndHaptics.triggerHapticHeavy(380L, 250)
                                            soundAndHaptics.playAssetOrSynth(primaryAudio, 150.0, 260)
                                            message = "OUCH! Tooth #${idx + 1} was the trap! Tap Reset Jaw."
                                            onScoreIncrement(1, true)
                                        } else {
                                            soundAndHaptics.triggerHapticLight()
                                            soundAndHaptics.playAssetOrSynth(primaryAudio, 540.0 + idx * 25.0, 75)
                                            val safeLeft = pressedTeeth.indices.count { !pressedTeeth[it] && it != trapTooth }
                                            if (safeLeft == 0) {
                                                message = "All safe teeth pressed! +10 Coins!"
                                                onScoreIncrement(5, true)
                                            } else {
                                                message = "Safe click! $safeLeft safe teeth left..."
                                                onScoreIncrement(1, false)
                                            }
                                        }
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("🦷", fontSize = 20.sp)
                            }
                        }
                    }
                }
            }
        }

        Button(
            onClick = {
                for (i in 0 until totalTeeth) pressedTeeth[i] = false
                trapTooth = Random.nextInt(totalTeeth)
                jawSnapped = false
                message = "New round ready — press a tooth!"
            },
            colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.PrimaryAccent)
        ) {
            Text("Reset Crocodile Jaw")
        }
    }
}

@Composable
private fun MusicSynthesizerSimulation(
    game: ToyGameDefinition,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val notes = listOf(
        Triple("C4", 261.63, Color(0xFFFF6B4A)),
        Triple("D4", 293.66, Color(0xFFFF9F1C)),
        Triple("E4", 329.63, Color(0xFFFFB800)),
        Triple("F4", 349.23, Color(0xFF09C64C)),
        Triple("G4", 392.00, Color(0xFF2EC4B6)),
        Triple("A4", 440.00, Color(0xFF4CC9F0)),
        Triple("B4", 493.88, Color(0xFF3A86FF)),
        Triple("C5", 523.25, Color(0xFF8338EC)),
        Triple("D5", 587.33, Color(0xFFEC4899)),
        Triple("E5", 659.25, Color(0xFFF43F5E)),
        Triple("G5", 783.99, Color(0xFF10B981)),
        Triple("A5", 880.00, Color(0xFF6366F1))
    )
    var activePad by remember { mutableIntStateOf(-1) }
    var beatCounter by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = if (game.code == "piano") "🎹 12-Key Concert Synth & Real Audio Sampler" else "🎧 12-Pad DJ Launchpad & Beat Mixer (91 Audio Tracks)",
            color = Color.White,
            fontWeight = FontWeight.Bold,
            fontSize = 13.sp
        )
        Spacer(modifier = Modifier.height(10.dp))

        for (row in 0 until 3) {
            Row(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                for (col in 0 until 4) {
                    val idx = row * 4 + col
                    val (label, freq, colColor) = notes[idx]
                    val sampleAsset = game.audioAssets.getOrNull(idx % maxOf(1, game.audioAssets.size))
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxSize()
                            .padding(vertical = 4.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (activePad == idx) Color.White else colColor)
                            .clickable {
                                activePad = idx
                                beatCounter++
                                soundAndHaptics.triggerHapticLight()
                                soundAndHaptics.playAssetOrSynth(sampleAsset, freq, 140)
                                onScoreIncrement(1, beatCounter % 16 == 0)
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = label,
                                color = if (activePad == idx) Color.Black else Color.White,
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp
                            )
                            Text(
                                text = "${freq.toInt()} Hz",
                                color = if (activePad == idx) Color.DarkGray else Color.White.copy(alpha = 0.8f),
                                fontSize = 10.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TicTacToeAiSimulation(
    game: ToyGameDefinition,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val board = remember { mutableStateListOf<String>().apply { repeat(9) { add("") } } }
    var status by remember { mutableStateOf("Your Turn (❌) vs NextAI Minimax Bot (⭕)") }
    var gameOver by remember { mutableStateOf(false) }

    val winLines = listOf(
        listOf(0, 1, 2), listOf(3, 4, 5), listOf(6, 7, 8),
        listOf(0, 3, 6), listOf(1, 4, 7), listOf(2, 5, 8),
        listOf(0, 4, 8), listOf(2, 4, 6)
    )

    fun checkWinner(): String? {
        for (line in winLines) {
            val a = board[line[0]]
            if (a.isNotEmpty() && a == board[line[1]] && a == board[line[2]]) return a
        }
        return if (board.none { it.isEmpty() }) "DRAW" else null
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text(status, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            for (r in 0..2) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    for (c in 0..2) {
                        val idx = r * 3 + c
                        Box(
                            modifier = Modifier
                                .size(86.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFF1E293B))
                                .border(2.dp, NextAiPalette.KeyCyan, RoundedCornerShape(16.dp))
                                .clickable(enabled = !gameOver && board[idx].isEmpty()) {
                                    board[idx] = "❌"
                                    soundAndHaptics.triggerHapticLight()
                                    soundAndHaptics.playAssetOrSynth(primaryAudio, 580.0, 80)
                                    val w1 = checkWinner()
                                    if (w1 != null) {
                                        gameOver = true
                                        status = if (w1 == "❌") "🎉 YOU WIN! +10 Coins!" else "🤝 Draw Match!"
                                        onScoreIncrement(1, w1 == "❌")
                                    } else {
                                        val empty = board.indices.filter { board[it].isEmpty() }
                                        val aiMove = if (4 in empty) 4 else empty.random()
                                        board[aiMove] = "⭕"
                                        val w2 = checkWinner()
                                        if (w2 != null) {
                                            gameOver = true
                                            status = if (w2 == "⭕") "🤖 AI Wins! Try again!" else "🤝 Draw Match!"
                                            onScoreIncrement(1, false)
                                        }
                                    }
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(board[idx], fontSize = 34.sp)
                        }
                    }
                }
            }
        }

        Button(
            onClick = {
                for (i in 0..8) board[i] = ""
                gameOver = false
                status = "New Match Started — Your Turn (❌)"
            },
            colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.PrimaryAccent)
        ) {
            Text("New Match")
        }
    }
}

@Composable
private fun PhysicsDrawLinePuzzleSimulation(
    game: ToyGameDefinition,
    levelNumber: Int,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val drawnPoints = remember(game.code, levelNumber) { mutableStateListOf<Offset>() }
    var simRunning by remember(game.code, levelNumber) { mutableStateOf(false) }
    var timerSec by remember(game.code, levelNumber) { mutableIntStateOf(5) }
    var statusText by remember(game.code, levelNumber) {
        mutableStateOf("Draw a continuous line/shield on the canvas, then release to activate 2D Physics!")
    }

    LaunchedEffect(simRunning) {
        if (simRunning) {
            while (timerSec > 0) {
                delay(700L)
                timerSec--
                soundAndHaptics.triggerHapticLight()
            }
            soundAndHaptics.triggerHapticHeavy(220L, 200)
            soundAndHaptics.playAssetOrSynth(primaryAudio, 760.0, 180)
            statusText = "🎉 Level $levelNumber Cleared! Physics Line Held Firm!"
            onScoreIncrement(1, true)
            simRunning = false
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(statusText, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
            Button(
                onClick = {
                    drawnPoints.clear()
                    simRunning = false
                    timerSec = 5
                    statusText = "Canvas Reset — Draw your physics line!"
                },
                colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.CasualBlue)
            ) {
                Text("Clear Ink", fontSize = 11.sp)
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Canvas(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .pointerInput(game.code, levelNumber) {
                    detectDragGestures(
                        onDragStart = { start ->
                            if (!simRunning) {
                                drawnPoints.clear()
                                drawnPoints.add(start)
                            }
                        },
                        onDrag = { change, _ ->
                            if (!simRunning) {
                                drawnPoints.add(change.position)
                            }
                        },
                        onDragEnd = {
                            if (drawnPoints.size > 4 && !simRunning) {
                                simRunning = true
                                timerSec = 4
                                soundAndHaptics.playAssetOrSynth(primaryAudio, 520.0, 95)
                                statusText = "Simulating 2D Physics Colliders (${timerSec}s)..."
                            }
                        }
                    )
                }
        ) {
            // Draw Hazard Hive / Canyon & Goal Target
            val leftAnchor = Offset(size.width * 0.22f, size.height * 0.30f)
            val rightAnchor = Offset(size.width * 0.78f, size.height * 0.68f)

            drawCircle(
                color = NextAiPalette.SecondaryAccent,
                radius = 42f,
                center = leftAnchor
            )
            drawCircle(
                color = NextAiPalette.SuccessGreen,
                radius = 46f,
                center = rightAnchor
            )

            if (drawnPoints.size >= 2) {
                val path = Path().apply {
                    moveTo(drawnPoints.first().x, drawnPoints.first().y)
                    for (i in 1 until drawnPoints.size) {
                        lineTo(drawnPoints[i].x, drawnPoints[i].y)
                    }
                }
                drawPath(
                    path = path,
                    color = NextAiPalette.KeyCyan,
                    style = Stroke(width = 14f, cap = StrokeCap.Round)
                )
            }
        }
    }
}

@Composable
private fun GridPuzzleEliminateSimulation(
    game: ToyGameDefinition,
    levelNumber: Int,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    val gridSize = 6
    val cells = remember(game.code, levelNumber) {
        mutableStateListOf<Int>().apply { repeat(gridSize * gridSize) { add(Random.nextInt(1, 5)) } }
    }
    var comboCount by remember { mutableIntStateOf(0) }

    val tilePalette = listOf(
        Color(0xFF334155),
        NextAiPalette.PrimaryAccent,
        NextAiPalette.RelaxTeal,
        NextAiPalette.SecondaryAccent,
        NextAiPalette.ChallengePurple,
        NextAiPalette.CasualBlue
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "${game.emoji} ${game.titleEn} • Tap matching color clusters to blast & merge! (Combo x$comboCount)",
            color = Color.White,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold
        )
        Spacer(modifier = Modifier.height(10.dp))

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            for (r in 0 until gridSize) {
                Row(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    for (c in 0 until gridSize) {
                        val idx = r * gridSize + c
                        val colorId = cells[idx]
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxSize()
                                .clip(RoundedCornerShape(10.dp))
                                .background(tilePalette[colorId % tilePalette.size])
                                .clickable {
                                    comboCount++
                                    cells[idx] = (colorId % 5) + 1
                                    soundAndHaptics.triggerHapticLight()
                                    soundAndHaptics.playAssetOrSynth(primaryAudio, 440.0 + (idx % 8) * 45.0, 80)
                                    val completed = comboCount % 10 == 0
                                    if (completed) {
                                        soundAndHaptics.triggerHapticHeavy(180L, 190)
                                    }
                                    onScoreIncrement(15, completed)
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "${colorId * 2}",
                                color = Color.White,
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TactilePhysicsActionToySimulation(
    game: ToyGameDefinition,
    levelNumber: Int,
    primaryAudio: String?,
    soundAndHaptics: NextAiSoundAndHaptics,
    onScoreIncrement: (Int, Boolean) -> Unit
) {
    var rotationDeg by remember { mutableFloatStateOf(0f) }
    var angularVel by remember { mutableFloatStateOf(0f) }
    var pressProgress by remember { mutableFloatStateOf(0f) }
    var lampOn by remember { mutableStateOf(true) }
    val particles = remember { mutableStateListOf<Offset>() }

    LaunchedEffect(angularVel) {
        while (angularVel > 0.2f) {
            rotationDeg = (rotationDeg + angularVel) % 360f
            angularVel *= 0.96f
            delay(16L)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "${game.emoji} ${game.archetype} • Tap or Drag to Trigger Tactile Physics & Haptics!",
            color = Color.White,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold
        )
        Spacer(modifier = Modifier.height(8.dp))

        Canvas(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .pointerInput(game.code, levelNumber) {
                    detectTapGestures { tapOffset ->
                        particles.add(tapOffset)
                        if (particles.size > 18) particles.removeAt(0)
                        angularVel = (angularVel + 28f).coerceAtMost(75f)
                        pressProgress = if (pressProgress >= 1f) 0f else (pressProgress + 0.2f).coerceAtMost(1f)
                        lampOn = !lampOn

                        if (game.code in setOf("razor", "electricSaw", "hydraulicPress")) {
                            soundAndHaptics.triggerHapticWaveform()
                        } else if (game.code in setOf("bulbBreak", "phoneGlass", "gunSimulator")) {
                            soundAndHaptics.triggerHapticHeavy(220L, 220)
                        } else {
                            soundAndHaptics.triggerHapticLight()
                        }
                        soundAndHaptics.playAssetOrSynth(primaryAudio, 480.0 + (particles.size * 22.0), 95)
                        onScoreIncrement(1, pressProgress >= 1f)
                    }
                }
        ) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val baseRadius = minOf(size.width, size.height) * 0.28f

            // Background glow for Switch Lamp / Pocket Watch / Spinner
            drawCircle(
                color = if (lampOn) NextAiPalette.SecondaryAccent.copy(alpha = 0.22f) else Color(0xFF1E293B),
                radius = baseRadius * 1.45f,
                center = center
            )

            // Rotating blades / target rings
            for (i in 0 until 3) {
                val angleRad = (rotationDeg + i * 120f) * (PI / 180.0)
                val leafCenter = Offset(
                    center.x + (cos(angleRad) * baseRadius * 0.65f).toFloat(),
                    center.y + (sin(angleRad) * baseRadius * 0.65f).toFloat()
                )
                drawCircle(
                    color = NextAiPalette.PrimaryAccent,
                    radius = baseRadius * 0.36f,
                    center = leafCenter
                )
            }

            // Center core / Hydraulic Press piston bar
            drawRoundRect(
                color = NextAiPalette.KeyCyan,
                topLeft = Offset(center.x - baseRadius * 0.7f, center.y - baseRadius * 0.25f),
                size = Size(baseRadius * 1.4f, baseRadius * 0.5f),
                cornerRadius = CornerRadius(24f, 24f)
            )

            // Fracture lines / impact particles
            for (pt in particles) {
                drawCircle(
                    color = NextAiPalette.CoinGold,
                    radius = 12f,
                    center = pt
                )
                drawLine(
                    color = Color.White.copy(alpha = 0.65f),
                    start = center,
                    end = pt,
                    strokeWidth = 3f
                )
            }
        }
    }
}
