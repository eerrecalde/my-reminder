package com.myreminders

import android.app.PendingIntent
import android.content.Intent
import android.net.Uri
import androidx.annotation.RequiresApi
import androidx.appfunctions.AppFunctionDeclaration
import androidx.appfunctions.AppFunctionService
import androidx.appfunctions.AppFunctionServiceEntryPoint
import java.util.UUID
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@RequiresApi(36)
@AppFunctionServiceEntryPoint(
  serviceName = "ReminderAppFunctionService",
  appFunctionXmlFileName = "reminder_app_functions",
)
abstract class BaseReminderAppFunctionService : AppFunctionService() {
  /**
   * Prepare a one-time reminder in Ding for the person to review and save.
   * This does not save or change any reminder. Open the returned screen for review.
   *
   * @param name What the person wants to be reminded about, if provided.
   * @param date The specific local date in YYYY-MM-DD format, if provided.
   * @param time The specific local time in HH:mm format, if provided. Do not invent a time.
   * @return An immutable handoff to the review or completion screen in Ding.
   */
  @AppFunctionDeclaration(isDescribedByKDoc = true)
  suspend fun prepareReminder(name: String? = null, date: String? = null, time: String? = null): PendingIntent =
    withContext(Dispatchers.IO) {
      val intent = Intent(this@BaseReminderAppFunctionService, MainActivity::class.java)
        .setAction("com.dingreminders.action.ASSISTANT_REMINDER")
        .setData(Uri.parse("dingassistant://request/${UUID.randomUUID()}"))
        .putExtra("name", name)
        .putExtra("date", date)
        .putExtra("time", time)
      PendingIntent.getActivity(this@BaseReminderAppFunctionService, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    }
}
