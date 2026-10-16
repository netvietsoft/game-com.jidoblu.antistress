package com.nextai.technology.antistress

import android.app.Application
import android.content.Context
import com.nextai.technology.antistress.data.local.NextAiReactiveStore
import com.nextai.technology.antistress.data.remote.NextAiBackendClient
import com.nextai.technology.antistress.media.NextAiSoundAndHaptics
import com.nextai.technology.antistress.sdk.ads.NextAiAdEngine
import com.nextai.technology.antistress.sdk.billing.NextAiBillingManager

/**
 * NextAI Application Entry Point (`com.nextai.technology.antistress.NextAiApplication`)
 * Replaces legacy `com.pairip.application.Application` and `com.easy.sdk.base.app.EasyApplication`
 * with clean, dependency-injected NextAI reactive services.
 */
class NextAiApplication : Application() {
    lateinit var reactiveStore: NextAiReactiveStore
        private set
    lateinit var backendClient: NextAiBackendClient
        private set
    lateinit var adEngine: NextAiAdEngine
        private set
    lateinit var billingManager: NextAiBillingManager
        private set
    lateinit var soundAndHaptics: NextAiSoundAndHaptics
        private set

    override fun onCreate() {
        super.onCreate()
        val prefs = getSharedPreferences(NextAiReactiveStore.PREFS_NAME, Context.MODE_PRIVATE)
        reactiveStore = NextAiReactiveStore(prefs)
        backendClient = NextAiBackendClient()
        adEngine = NextAiAdEngine()
        billingManager = NextAiBillingManager(reactiveStore, adEngine)
        soundAndHaptics = NextAiSoundAndHaptics(this)
    }
}
