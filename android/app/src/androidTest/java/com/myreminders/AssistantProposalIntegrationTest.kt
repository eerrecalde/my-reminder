package com.myreminders

import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.view.accessibility.AccessibilityNodeInfo
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AssistantProposalIntegrationTest {
  @Test fun targetedProposalsOpenOnColdAndRunningStartsWithoutSaving() {
    assumeTrue("Requires the disposable emulator", android.os.Build.HARDWARE == "ranchu")
    val context = ApplicationProvider.getApplicationContext<Context>()
    val automation = InstrumentationRegistry.getInstrumentation().uiAutomation
    val originalLanguage = AppLanguage.preference(context)
    assertTrue("Requires an empty disposable installation", MedicineRepository(context).use { it.all().isEmpty() })
    fun nodes(root: AccessibilityNodeInfo?): List<AccessibilityNodeInfo> =
      if (root == null) emptyList() else listOf(root) + (0 until root.childCount).flatMap { nodes(root.getChild(it)) }
    fun find(label: String) = nodes(automation.rootInActiveWindow).firstOrNull {
      it.isVisibleToUser && (it.text?.toString() == label || it.contentDescription?.toString() == label)
    }
    fun await(label: String): AccessibilityNodeInfo {
      val deadline = SystemClock.elapsedRealtime() + 30_000
      while (SystemClock.elapsedRealtime() < deadline) {
        find(label)?.let { return it }
        SystemClock.sleep(100)
      }
      throw AssertionError("Timed out waiting for $label: " + nodes(automation.rootInActiveWindow).mapNotNull { it.text ?: it.contentDescription }.joinToString(" | "))
    }
    fun open(name: String, clear: Boolean) {
      val intent = Intent(context, MainActivity::class.java)
        .setAction("com.dingreminders.action.ASSISTANT_REMINDER")
        .putExtra("name", name).putExtra("date", "2099-06-30").putExtra("time", "09:15:00")
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      if (clear) intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK)
      context.startActivity(intent)
      await(name)
      await("Once: 2099-06-30, 09:15")
      assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
    }
    try {
      AppLanguage.set(context, "en")
      open("Cold handoff", true)
      open("Running handoff", false)
      context.startActivity(Intent(context, MainActivity::class.java)
        .setAction("com.dingreminders.action.ASSISTANT_REMINDER")
        .putExtra("name", "Incomplete handoff").putExtra("date", "2099-06-30")
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      await("Reminder name")
      assertTrue(await("Next").performAction(AccessibilityNodeInfo.ACTION_CLICK))
      await("Select a time")
      assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
      assertTrue(await("Back").performAction(AccessibilityNodeInfo.ACTION_CLICK))
      assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
    } finally {
      AppLanguage.set(context, originalLanguage)
    }
  }
}
