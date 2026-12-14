package io.github.mtyoung99.quietkitchen

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.util.Locale

/**
 * Runs Quiet Kitchen: the web app copied into assets/www at build time.
 * Everything works offline; recipes in progress and results are kept on the phone.
 * Android web views have no speech of their own, so the QuietApp bridge gives the game:
 *  - the Spanish voice: the phone's text-to-speech, Mexican Spanish if installed, else US Spanish, else any Spanish
 *  - a gentle vibration when you chop, flip or finish a step
 */
class MainActivity : ComponentActivity(), TextToSpeech.OnInitListener {
    private lateinit var web: WebView
    private var tts: TextToSpeech? = null
    @Volatile private var ttsReady = false
    @Volatile private var spanish = false
    private var said = 0
    private val home = "https://appassets.androidplatform.net/assets/www/index.html"
    private val links = setOf("daily", "book", "words", "continue")
    private val cream = Color.rgb(243, 234, 216)

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        )
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this, this)

        // Serve the game files from the app over https, so storage and audio behave like a normal site.
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this).apply {
            addJavascriptInterface(Bars(), "AppBars")
            setBackgroundColor(cream)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            addJavascriptInterface(Bridge(), "QuietApp")
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                    loader.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    if (request.url.host == "appassets.androidplatform.net") return false
                    runCatching { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } // other links open in the browser
                    return true
                }
            }
        }

        // Keep the game clear of the status bar, camera cut-out and navigation bar.
        val root = FrameLayout(this).apply { setBackgroundColor(cream); addView(web) }
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)

        if (savedInstanceState != null) web.restoreState(savedInstanceState)
        else web.loadUrl(home + (linkFrom(intent)?.let { "#$it" } ?: ""))

        // Back closes menus and steps back towards the home screen; at home it leaves the app.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(window.__back&&window.__back())||false") { handled ->
                    if (handled != "true") finish()
                }
            }
        })
    }

    override fun onInit(status: Int) {
        val t = tts ?: return
        if (status != TextToSpeech.SUCCESS) return
        // Mexican Spanish first, then US Spanish (Latin American), then any Spanish
        for (loc in listOf(Locale("es", "MX"), Locale("es", "US"), Locale("es", "419"), Locale("es"))) {
            val r = t.setLanguage(loc)
            if (r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED) { spanish = true; break }
        }
        t.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) {}
            override fun onDone(id: String?) = done()
            @Deprecated("Deprecated in Java")
            override fun onError(id: String?) = done()
            override fun onError(id: String?, errorCode: Int) = done()
        })
        ttsReady = true
    }

    private fun done() = runOnUiThread { web.evaluateJavascript("window.__voiceDone&&window.__voiceDone()", null) }

    /** Called from the page as window.QuietApp */
    inner class Bridge {
        @JavascriptInterface
        fun speak(text: String, rate: String) {
            val t = tts
            if (t == null || !ttsReady) { done(); return }
            t.setSpeechRate(rate.toFloatOrNull() ?: 0.9f)
            t.speak(text, TextToSpeech.QUEUE_FLUSH, null, "say" + (++said))
        }

        @JavascriptInterface
        fun stop() { tts?.stop() }

        @JavascriptInterface
        fun ready(): Boolean = ttsReady

        @JavascriptInterface
        fun hasSpanish(): Boolean = spanish || !ttsReady

        @JavascriptInterface
        fun vibrate(ms: Int) {
            runCatching {
                val v = getSystemService(Vibrator::class.java)
                v?.vibrate(VibrationEffect.createOneShot(ms.coerceIn(1, 400).toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
            }
        }
    }

    // A shortcut, e.g. quietkitchen://daily
    private fun linkFrom(i: Intent?): String? = i?.data?.host?.takeIf { it in links }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        linkFrom(intent)?.let { web.evaluateJavascript("location.hash='';location.hash='$it'", null) }
    }

    /** Called from the page as window.AppBars: colours the strips behind the status and navigation bars
     *  to match the chosen background, with light or dark bar icons to suit. */
    inner class Bars {
        @JavascriptInterface
        fun setBackground(r: Int, g: Int, b: Int) = runOnUiThread {
            val c = Color.rgb(r, g, b)
            web.setBackgroundColor(c); (web.parent as? FrameLayout)?.setBackgroundColor(c)
            val light = (0.299 * r + 0.587 * g + 0.114 * b) > 140
            WindowInsetsControllerCompat(window, window.decorView).apply {
                isAppearanceLightStatusBars = light
                isAppearanceLightNavigationBars = light
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    // Leaving the app saves the recipe in progress.
    override fun onPause() { web.evaluateJavascript("window.__pause&&window.__pause()", null); tts?.stop(); web.onPause(); super.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }
    override fun onDestroy() { tts?.shutdown(); tts = null; super.onDestroy() }
}
