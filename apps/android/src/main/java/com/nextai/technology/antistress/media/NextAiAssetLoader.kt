package com.nextai.technology.antistress.media

import android.content.Context
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * NextAI Real Asset Texture Loader
 * Decodes real `.webp` and `.png` textures from `assets/assets/<bundle>/native/...`
 * with an in-memory LRU cache to prevent OOM and emulate SubGameViewModel bundle management.
 */
object NextAiAssetLoader {
    private val bitmapCache = object : LruCache<String, ImageBitmap>(64) {}

    fun normalizeAssetPath(rawPath: String): String {
        return rawPath
            .trim()
            .removePrefix("/")
            .let { if (it.startsWith("assets/assets/")) it else if (it.startsWith("assets/")) it else "assets/$it" }
    }

    suspend fun loadAssetImage(context: Context, rawPath: String): ImageBitmap? {
        if (rawPath.isBlank()) return null
        val path = normalizeAssetPath(rawPath)
        bitmapCache.get(path)?.let { return it }

        return withContext(Dispatchers.IO) {
            val candidates = listOf(
                path,
                path.removePrefix("assets/"),
                "assets/$path"
            ).distinct()

            for (candidate in candidates) {
                try {
                    context.assets.open(candidate).use { stream ->
                        val bmp = BitmapFactory.decodeStream(stream)
                        if (bmp != null) {
                            val img = bmp.asImageBitmap()
                            bitmapCache.put(path, img)
                            return@withContext img
                        }
                    }
                } catch (_: Exception) {
                }
            }
            null
        }
    }

    fun clearBundleCache() {
        bitmapCache.evictAll()
    }
}

@Composable
fun rememberAssetImageBitmap(context: Context, assetPath: String?): ImageBitmap? {
    var bitmap by remember(assetPath) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(assetPath) {
        bitmap = if (!assetPath.isNullOrBlank()) {
            NextAiAssetLoader.loadAssetImage(context, assetPath)
        } else {
            null
        }
    }
    return bitmap
}

@Composable
fun NextAiAssetImage(
    assetPath: String,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Fit
) {
    val context = LocalContext.current
    val bitmap = rememberAssetImageBitmap(context, assetPath)
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = contentDescription,
            modifier = modifier,
            contentScale = contentScale
        )
    } else {
        Box(modifier = modifier)
    }
}
