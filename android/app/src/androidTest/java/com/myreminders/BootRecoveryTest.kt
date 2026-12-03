package com.myreminders

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith

/** Opt-in test; the operator reboots the disposable emulator between methods. */
@RunWith(AndroidJUnit4::class)
class BootRecoveryTest {
  private fun context(): Context {
    assumeTrue(android.os.Build.HARDWARE == "ranchu" && InstrumentationRegistry.getArguments().getString("bootRecoveryTest") == "true")
    return ApplicationProvider.getApplicationContext()
  }

  @Test fun prepare() {
    val context = context()
    assertTrue(ReminderScheduler.enabled(context))
    assertTrue(MedicineRepository(context).use { it.all().isEmpty() })
    ReminderScheduler.rebuild(context)
    val now = System.currentTimeMillis()
    val prefs = context.getSharedPreferences("boot_recovery_test", Context.MODE_PRIVATE)
    val boot = android.provider.Settings.Global.getInt(context.contentResolver, android.provider.Settings.Global.BOOT_COUNT, -1)
    assertTrue(boot >= 0)
    prefs.edit().putInt("boot", boot).commit()
    for (label in listOf("first", "second")) {
      val item = MedicineRepository(context).use { repo ->
        repo.save("Boot $label", "", listOf("09:00"), now - 86_400_000,
          scheduleKind = "interval", intervalHours = 24, intervalAnchor = now + 3_600_000)
      }
      ReminderScheduler.schedule(context, item)
      val alarm = MedicineRepository(context).use { requireNotNull(it.alarm(item.id)) }
      assertTrue(alarm.registered)
      prefs.edit().putString(label, item.id).putString("$label-token", alarm.token).putLong("$label-at", alarm.at).commit()
    }
  }

  @Test fun verify() {
    val context = context()
    val prefs = context.getSharedPreferences("boot_recovery_test", Context.MODE_PRIVATE)
    val boot = android.provider.Settings.Global.getInt(context.contentResolver, android.provider.Settings.Global.BOOT_COUNT, -1)
    assertTrue("The emulator must actually have rebooted", boot > prefs.getInt("boot", -1))
    MedicineRepository(context).use { repo ->
      for (label in listOf("first", "second")) {
        val id = requireNotNull(prefs.getString(label, null))
        val alarm = requireNotNull(repo.alarm(id))
        assertTrue("The $label alarm must be registered in the future", alarm.registered && alarm.at > System.currentTimeMillis())
        assertEquals("The scheduled time should survive reboot", prefs.getLong("$label-at", 0), alarm.at)
        assertNotEquals("The boot receiver should replace the old alarm", prefs.getString("$label-token", null), alarm.token)
      }
    }
  }

  @Test fun preparePermissionChange() {
    val context = context()
    val prefs = context.getSharedPreferences("boot_recovery_test", Context.MODE_PRIVATE)
    MedicineRepository(context).use { repo ->
      for (label in listOf("first", "second")) {
        val id = requireNotNull(prefs.getString(label, null))
        val alarm = requireNotNull(repo.alarm(id))
        prefs.edit().putString("$label-token", alarm.token).putLong("$label-at", alarm.at).commit()
      }
    }
  }

  @Test fun verifyPermissionChange() {
    val context = context()
    assertTrue(ReminderScheduler.enabled(context))
    val prefs = context.getSharedPreferences("boot_recovery_test", Context.MODE_PRIVATE)
    MedicineRepository(context).use { repo ->
      for (label in listOf("first", "second")) {
        val id = requireNotNull(prefs.getString(label, null))
        val alarm = requireNotNull(repo.alarm(id))
        assertTrue(alarm.registered && alarm.at > System.currentTimeMillis())
        assertEquals(prefs.getLong("$label-at", 0), alarm.at)
        assertNotEquals(prefs.getString("$label-token", null), alarm.token)
      }
    }
  }
}
