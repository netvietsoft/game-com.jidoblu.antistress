package com.nextai.technology.antistress.media

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.MediaPlayer
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.sin

/**
 * NextAI Audio & Tactile Haptic Engine
 * Plays real `.mp3`, `.wav`, and `.ogg` audio samples from `assets/assets/<bundle>/native/...`
 * with procedural PCM synth fallback + Android Vibrator / VibrationEffect haptics.
 */
class NextAiSoundAndHaptics(private val context: Context) {
    private val scope = CoroutineScope(Dispatchers.IO)
    private var activePlayer: MediaPlayer? = null
    var soundEnabled: Boolean = true
    var hapticsEnabled: Boolean = true

    private val vibrator: Vibrator? by lazy {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val mgr = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                mgr?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Plays a real audio file from `assets/assets/...` or falls back to procedural tone synthesis.
     */
    fun playAssetOrSynth(assetPath: String?, fallbackFreqHz: Double = 520.0, durationMs: Int = 90) {
        if (!soundEnabled) return
        if (!assetPath.isNullOrBlank()) {
            val normalized = NextAiAssetLoader.normalizeAssetPath(assetPath)
            val candidates = listOf(normalized, normalized.removePrefix("assets/"), "assets/$normalized").distinct()
            for (candidate in candidates) {
                try {
                    val afd = context.assets.openFd(candidate)
                    activePlayer?.release()
                    val mp = MediaPlayer()
                    mp.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                    afd.close()
                    mp.setOnCompletionListener { it.release() }
                    mp.prepare()
                    mp.start()
                    activePlayer = mp
                    return
                } catch (_: Exception) {
                }
            }
        }
        playSynthTone(fallbackFreqHz, durationMs)
    }

    fun playSynthTone(freqHz: Double = 520.0, durationMs: Int = 85) {
        if (!soundEnabled) return
        scope.launch {
            try {
                val sampleRate = 22050
                val numSamples = (sampleRate * (durationMs / 1000.0)).toInt().coerceAtLeast(256)
                val samples = ShortArray(numSamples)
                for (i in 0 until numSamples) {
                    val progress = i.toDouble() / numSamples
                    val envelope = (1.0 - progress).coerceIn(0.0, 1.0)
                    val angle = 2.0 * PI * i * freqHz / sampleRate
                    samples[i] = (sin(angle) * 14000 * envelope).toInt().toShort()
                }
                val track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_GAME)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build()
                    )
                    .setBufferSizeInBytes(samples.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()
                track.write(samples, 0, samples.size)
                track.play()
                Thread.sleep(durationMs.toLong() + 30L)
                track.release()
            } catch (_: Exception) {
            }
        }
    }

    /**
     * Equivalent to NextAiSdkHaptic.triggerHapticPreset(ImpactLight)
     */
    fun triggerHapticLight() {
        if (!hapticsEnabled) return
        try {
            val v = vibrator ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createOneShot(22L, 90))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(22L)
            }
        } catch (_: Exception) {
        }
    }

    /**
     * Equivalent to NextAiSdkHaptic.vibrateHapticCustom(durationMs = 400, amplitude = 200)
     */
    fun triggerHapticHeavy(durationMs: Long = 220L, amplitude: Int = 200) {
        if (!hapticsEnabled) return
        try {
            val v = vibrator ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createOneShot(durationMs, amplitude.coerceIn(1, 255)))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(durationMs)
            }
        } catch (_: Exception) {
        }
    }

    /**
     * Equivalent to NextAiSdkHaptic.playHapticPattern for continuous tools (Razor, Saw, Press)
     */
    fun triggerHapticWaveform() {
        if (!hapticsEnabled) return
        try {
            val v = vibrator ?: return
            val timings = longArrayOf(0L, 35L, 25L, 45L, 25L, 55L)
            val amplitudes = intArrayOf(0, 120, 0, 180, 0, 220)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(140L)
            }
        } catch (_: Exception) {
        }
    }

    fun release() {
        try {
            activePlayer?.release()
            activePlayer = null
        } catch (_: Exception) {
        }
    }
}
