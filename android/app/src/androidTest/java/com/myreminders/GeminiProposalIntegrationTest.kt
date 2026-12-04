package com.myreminders

import android.app.PendingIntent
import android.content.Context
import android.os.Build
import android.os.SystemClock
import android.view.accessibility.AccessibilityNodeInfo
import androidx.appfunctions.AppFunctionData
import androidx.appfunctions.AppFunctionManager
import androidx.appfunctions.AppFunctionSearchSpec
import androidx.appfunctions.ExecuteAppFunctionRequest
import androidx.appfunctions.ExecuteAppFunctionResponse
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class GeminiProposalIntegrationTest {
  @Test fun functionOpensReviewWithoutSaving() = runBlocking {
    assumeTrue("Requires a disposable Android 17+ emulator", Build.HARDWARE == "ranchu" && Build.VERSION.SDK_INT >= 37)
    val context = ApplicationProvider.getApplicationContext<Context>()
    val manager = requireNotNull(AppFunctionManager.getInstance(context))
    val functionId = "com.myreminders.BaseReminderAppFunctionService#prepareReminder"
    val deadline = SystemClock.elapsedRealtime() + 20_000
    var functions = manager.searchAppFunctions(AppFunctionSearchSpec(packageNames = setOf(context.packageName)))
    while (functions.none { it.id == functionId } && SystemClock.elapsedRealtime() < deadline) {
      SystemClock.sleep(200)
      functions = manager.searchAppFunctions(AppFunctionSearchSpec(packageNames = setOf(context.packageName)))
    }
    val function = functions.single { it.id == functionId }
    val parameters = AppFunctionData.Builder(function.parameters, function.components)
      .setString("name", "Water plants")
      .setString("date", "2099-06-30")
      .setString("time", "09:15")
      .build()
    assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
    val response = manager.executeAppFunction(ExecuteAppFunctionRequest(context.packageName, functionId, parameters))
    assertTrue("Function failed: $response", response is ExecuteAppFunctionResponse.Success)
    val pending = (response as ExecuteAppFunctionResponse.Success).returnValue.getParcelable(
      ExecuteAppFunctionResponse.Success.PROPERTY_RETURN_VALUE, PendingIntent::class.java,
    )
    assertNotNull(pending)
    assertTrue(pending!!.isImmutable)
    val originalLanguage = AppLanguage.preference(context)
    try {
      AppLanguage.set(context, "en")
      pending.send()
      val automation = InstrumentationRegistry.getInstrumentation().uiAutomation
      fun nodes(root: AccessibilityNodeInfo?): List<AccessibilityNodeInfo> =
        if (root == null) emptyList() else listOf(root) + (0 until root.childCount).flatMap { nodes(root.getChild(it)) }
      val until = SystemClock.elapsedRealtime() + 30_000
      var labels = emptyList<String>()
      while (SystemClock.elapsedRealtime() < until) {
        val visible = nodes(automation.rootInActiveWindow)
        labels = visible.mapNotNull { (it.text ?: it.contentDescription)?.toString() }
        if (labels.any { it.contains("nearby devices") }) {
          visible.firstOrNull { it.text?.toString() == "Don’t allow" }?.performAction(AccessibilityNodeInfo.ACTION_CLICK)
        }
        if ("Water plants" in labels && "Once: 2099-06-30, 09:15" in labels) break
        SystemClock.sleep(100)
      }
      assertTrue("Review not shown: $labels", "Water plants" in labels && "Once: 2099-06-30, 09:15" in labels)
      assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
    } finally {
      AppLanguage.set(context, originalLanguage)
    }
  }
}
