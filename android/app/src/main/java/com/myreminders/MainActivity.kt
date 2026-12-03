package com.myreminders

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  private fun assistantIntent(intent: Intent): Intent {
    if (intent.action != "com.dingreminders.action.ASSISTANT_REMINDER") return intent
    val uri = Uri.Builder().scheme("dingassistant").authority("proposal")
    for (key in listOf("name", "date", "time")) {
      intent.getStringExtra(key)?.let { uri.appendQueryParameter(key, it) }
    }
    return Intent(intent).setAction(Intent.ACTION_VIEW).setData(uri.build())
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    intent = assistantIntent(intent)
    super.onCreate(savedInstanceState)
  }

  override fun onNewIntent(intent: Intent) {
    val incoming = assistantIntent(intent)
    setIntent(incoming)
    super.onNewIntent(incoming)
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "MyReminders"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
