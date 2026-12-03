package com.myreminders

import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import android.content.Context
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class MedicineRepositoryTest {
  @Test fun historyPagesKeepTiedOccurrencesAndExcludeClearedRecordsAfterUpgrade() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "history-pages-upgrade.db"
    context.deleteDatabase(name)
    try {
      val ids = MedicineRepository(context, name).use { repo ->
        val items = (0 until 3).map { repo.save("Item $it", "", listOf("09:00"), 1000) }
        items.forEach { repo.recordDue(it.id, 2000); repo.setOutcome(it.id, 2000, "completed") }
        repo.setAlarm(items[0].id, 3000, "future")
        repo.writableDatabase.execSQL("DROP INDEX doses_history_page")
        listOf("history_insert", "history_update", "history_delete").forEach { repo.writableDatabase.execSQL("DROP TRIGGER $it") }
        repo.writableDatabase.execSQL("DROP TABLE history_revision")
        repo.writableDatabase.version = 19
        items.map { it.id }
      }
      MedicineRepository(context, name).use { repo ->
        val first = repo.historyPage(null, null, 2)
        assertEquals(2, first.size)
        val last = first.last()
        val second = repo.historyPage(last.at, last.medicineId, 2)
        assertEquals(ids.toSet(), (first + second).map { it.medicineId }.toSet())
        assertEquals(3, first.size + second.size)
        assertEquals("future", repo.alarm(ids[0])?.token)
        repo.clearHistory()
        assertTrue(repo.historyPage(null, null, 2).isEmpty())
      }
    } finally { context.deleteDatabase(name) }
  }
  @Test fun version21MigrationKeepsReminderAlarmAndOccurrenceWithoutTypeColumns() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "type-removal-upgrade.db"
    context.deleteDatabase(name)
    try {
      val id = MedicineRepository(context, name).use { repo ->
        val item = repo.save("Water", "Bring a bottle", listOf("09:00"), 1000)
        repo.recordDue(item.id, 2000)
        repo.setOutcome(item.id, 2000, "completed")
        repo.setAlarm(item.id, 3000, "future")
        repo.writableDatabase.execSQL("ALTER TABLE medicines ADD COLUMN type TEXT NOT NULL DEFAULT 'reminder'")
        repo.writableDatabase.execSQL("ALTER TABLE doses ADD COLUMN type TEXT")
        repo.writableDatabase.version = 21
        item.id
      }
      MedicineRepository(context, name).use { repo ->
        assertEquals(listOf("09:00"), repo.all().single().times)
        assertEquals("Bring a bottle", repo.occurrence(id, 2000)?.instructions)
        assertEquals("completed", repo.outcome(id, 2000))
        assertEquals("future", repo.alarm(id)?.token)
        for (table in listOf("medicines", "doses")) {
          repo.readableDatabase.rawQuery("PRAGMA table_info($table)", null).use { columns ->
            while (columns.moveToNext()) assertNotEquals("type", columns.getString(1))
          }
        }
      }
    } finally { context.deleteDatabase(name) }
  }
  @Test fun historyRevisionChangesForOutcomeAndClearButNotUnconfirmedInsert() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "history-revision.db"
    context.deleteDatabase(name)
    try {
      MedicineRepository(context, name).use { repo ->
        val item = repo.save("Water", "", listOf("09:00"), 1000)
        val initial = repo.historyRevision()
        repo.recordDue(item.id, 2000)
        assertEquals(initial, repo.historyRevision())
        repo.setOutcome(item.id, 2000, "completed")
        val completed = repo.historyRevision()
        assertTrue(completed > initial)
        repo.setOutcome(item.id, 2000, "skipped")
        assertTrue(repo.historyRevision() > completed)
        val beforeClear = repo.historyRevision()
        repo.clearHistory()
        assertTrue(repo.historyRevision() > beforeClear)
      }
    } finally { context.deleteDatabase(name) }
  }
  @Test fun todayCandidatesKeepTodayAndUnconfirmedOccurrencesWithoutOldHistory() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "today-candidates.db"
    context.deleteDatabase(name)
    try {
      MedicineRepository(context, name).use { repo ->
        val item = repo.save("Water", "", listOf("09:00"), 1000)
        listOf(2000L, 3000L, 4000L).forEach { repo.recordDue(item.id, it) }
        repo.setOutcome(item.id, 2000, "completed")
        repo.setOutcome(item.id, 4000, "skipped")
        assertEquals(listOf(3000L, 4000L), repo.todayCandidates(4000, 5000).map { it.at })
        repo.clearHistory()
        assertEquals(listOf(3000L, 4000L), repo.todayCandidates(4000, 5000).map { it.at })
      }
    } finally { context.deleteDatabase(name) }
  }
  @Test fun failedAlarmClaimKeepsReservedOccurrenceRecoverable() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "recovery-claim-rollback.db"
    context.deleteDatabase(db)
    try {
      MedicineRepository(context, db).use { repo ->
        val item = repo.save("Claim", "", listOf("09:00"), 1000)
        repo.setAlarm(item.id, 2000, "reserved")
        repo.recordDueBatch(item.id, listOf(2000))
        assertEquals(2000L, repo.trackingStart(item.id))
        repo.writableDatabase.execSQL("CREATE TRIGGER reject_claim BEFORE INSERT ON doses BEGIN SELECT RAISE(IGNORE); END")
        try {
          repo.claimAlarm(item.id, 2000, "reserved")
          fail("An ignored insert must abort the claim")
        } catch (_: IllegalStateException) { }
        assertEquals("reserved", repo.alarm(item.id)?.token)
        assertNull(repo.occurrence(item.id, 2000, includeCleared = true))
        repo.writableDatabase.execSQL("DROP TRIGGER reject_claim")
        assertTrue(repo.claimAlarm(item.id, 2000, "reserved"))
        assertNotNull(repo.occurrence(item.id, 2000, includeCleared = true))
      }
    } finally { context.deleteDatabase(db) }
  }
  @Test fun version17UpgradeRetainsHistoryAlarmAndRecoveryBoundary() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "recovery-cursor-upgrade.db"
    context.deleteDatabase(db)
    try {
      val id = MedicineRepository(context, db).use { repo ->
        val item = repo.save("Upgrade", "", listOf("09:00"), 1000)
        repo.recordDue(item.id, 2000)
        repo.setOutcome(item.id, 2000, "completed")
        repo.clearHistory()
        repo.setAlarm(item.id, 3000, "future")
        repo.markAlarmRegistered(item.id, "future")
        repo.writableDatabase.version = 17
        item.id
      }
      MedicineRepository(context, db).use { repo ->
        assertEquals(1000L, repo.trackingStart(id))
        assertEquals(MedicineRepository.Alarm(id, 3000, "future", true), repo.alarm(id))
        val occurrence = requireNotNull(repo.occurrence(id, 2000, includeCleared = true))
        assertEquals("completed", occurrence.outcome)
        assertTrue(occurrence.cleared)
      }
    } finally { context.deleteDatabase(db) }
  }
  @Test fun failedRecoveryBatchDoesNotAdvanceCursor() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "recovery-cursor-rollback.db"
    context.deleteDatabase(db)
    try {
      MedicineRepository(context, db).use { repo ->
        val item = repo.save("Rollback", "", listOf("09:00"), 1000)
        repo.writableDatabase.execSQL("CREATE TRIGGER reject_batch BEFORE INSERT ON doses WHEN NEW.scheduled_at = 3000 BEGIN SELECT RAISE(IGNORE); END")
        try {
          repo.recordDueBatch(item.id, listOf(2000, 3000))
          fail("The simulated batch failure should abort")
        } catch (_: IllegalStateException) { }
        assertEquals(1000L, repo.trackingStart(item.id))
        assertTrue(repo.occurrences(true).isEmpty())
        repo.writableDatabase.execSQL("DROP TRIGGER reject_batch")
        repo.recordDueBatch(item.id, listOf(2000, 3000))
        assertEquals(3000L, repo.trackingStart(item.id))
        assertEquals(listOf(2000L, 3000L), repo.occurrences(true).map { it.at })
      }
    } finally { context.deleteDatabase(db) }
  }
  @Test fun interruptedAlarmRetirementKeepsOverdueAlarmUntilOccurrenceIsStored() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "recovery-retirement.db"
    context.deleteDatabase(db)
    try {
      MedicineRepository(context, db).use { repo ->
        val item = repo.save("Old alarm", "", listOf("09:00"), 1000)
        repo.setAlarm(item.id, 2000, "old")
        repo.writableDatabase.execSQL("CREATE TRIGGER reject_due BEFORE INSERT ON doses BEGIN SELECT RAISE(ABORT, 'simulated interruption'); END")
        try {
          repo.retireAlarmForRecovery(item.id, 3000, item.createdAt)
          fail("The simulated insertion failure must abort recovery")
        } catch (_: android.database.sqlite.SQLiteException) { }
        assertEquals("old", repo.alarm(item.id)?.token)
        assertNull(repo.occurrence(item.id, 2000, includeCleared = true))
        repo.writableDatabase.execSQL("DROP TRIGGER reject_due")
        repo.retireAlarmForRecovery(item.id, 3000, item.createdAt)
        assertNull(repo.alarm(item.id))
        assertNotNull(repo.occurrence(item.id, 2000, includeCleared = true))
      }
    } finally { context.deleteDatabase(db) }
  }
  @Test fun recentUpgradesRetainAlarmAndOccurrenceDetails() {
    for (version in listOf(12, 13, 14)) {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "v12-transition-upgrade.db"
    context.deleteDatabase(db)
    val item = MedicineRepository(context, db).use { repo ->
      val saved = repo.save("Aspirin", "With food", listOf("09:00"), 1000)
      repo.recordDue(saved.id, 2000)
      repo.setOutcome(saved.id, 2000, "completed")
      repo.setAlarm(saved.id, 3000, "future")
      repo.markAlarmRegistered(saved.id, "future")
      for (column in listOf("schedule_kind", "weekdays", "interval_hours", "interval_anchor", "monthly_day", "short_month_policy")) {
        repo.writableDatabase.execSQL("ALTER TABLE medicines DROP COLUMN $column")
      }
      if (version < 14) {
        repo.writableDatabase.execSQL("ALTER TABLE medicines DROP COLUMN start_date")
        repo.writableDatabase.execSQL("ALTER TABLE medicines DROP COLUMN end_date")
      }
      if (version == 12) repo.writableDatabase.execSQL("DROP TABLE reminder_transitions")
      repo.writableDatabase.execSQL("ALTER TABLE doses DROP COLUMN one_off")
      repo.writableDatabase.version = version
      saved
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals(item, repo.all().single())
      assertEquals(MedicineRepository.Alarm(item.id, 3000, "future", true), repo.alarm(item.id))
      val occurrence = repo.occurrences().single()
      assertEquals(item.id, occurrence.medicineId)
      assertEquals(2000L, occurrence.at)
      assertEquals("Aspirin", occurrence.name)
      assertEquals("With food", occurrence.instructions)
      assertEquals("completed", occurrence.outcome)
      repo.beginTransition(item.id)
      assertEquals("future", repo.transition(item.id)?.token)
    }
    context.deleteDatabase(db)
    }
  }
  @Test fun version16UpgradePreservesOneOffOccurrenceAndAlarm() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "one-off-upgrade.db"
    context.deleteDatabase(db)
    val id = MedicineRepository(context, db).use { repo ->
      val saved = repo.save("Water", "", listOf("09:00"), 1000, startDate = "2026-06-01", endDate = "2026-06-01")
      repo.recordDue(saved.id, java.time.LocalDate.parse("2026-06-01").atTime(9, 0).atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli())
      repo.setAlarm(saved.id, 3000, "future")
      repo.setStatus(saved.id, "paused", now = System.currentTimeMillis())
      repo.setStatus(saved.id, "active", now = System.currentTimeMillis())
      repo.writableDatabase.execSQL("ALTER TABLE doses DROP COLUMN one_off")
      repo.writableDatabase.version = 16
      saved.id
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals("future", repo.alarm(id)?.token)
      val occurrence = repo.occurrences().single()
      assertTrue(occurrence.oneOff)
      repo.edit(id, "Water", "", listOf("09:00"), "notification")
      assertFalse(repo.markMissed(id, occurrence.at))
      assertTrue(repo.occurrences().single().oneOff)
    }
    context.deleteDatabase(db)
  }
  @Test fun version16UpgradeResolvesOneOffInDaylightSavingGap() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "one-off-dst-upgrade.db"
    val oldZone = java.util.TimeZone.getDefault()
    context.deleteDatabase(db)
    try {
      java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Europe/London"))
      val at = java.time.LocalDate.parse("2026-03-29").atTime(1, 30).atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli()
      MedicineRepository(context, db).use { repo ->
        val saved = repo.save("Gap", "", listOf("01:30"), at - 1000, startDate = "2026-03-29", endDate = "2026-03-29")
        repo.recordDue(saved.id, at)
        repo.writableDatabase.execSQL("ALTER TABLE doses DROP COLUMN one_off")
        repo.writableDatabase.version = 16
      }
      MedicineRepository(context, db).use { repo -> assertTrue(repo.occurrences().single().oneOff) }
    } finally {
      java.util.TimeZone.setDefault(oldZone)
      context.deleteDatabase(db)
    }
  }
  @Test fun soundChoicesSurviveRestartAndKeepModesIndependent() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "sound-choices-test.db"
    context.deleteDatabase(db)
    val id = MedicineRepository(context, db).use { repo ->
      val item = repo.save("Water", "", listOf("09:00"), 1000)
      assertNull(repo.soundChoice(item.id, "notification"))
      repo.setSoundChoice(item.id, "notification", "content://sounds/one")
      repo.setSoundChoice(item.id, "alarm", "")
      item.id
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals("content://sounds/one", repo.soundChoice(id, "notification"))
      assertEquals("", repo.soundChoice(id, "alarm"))
      repo.setSoundChoice(id, "notification", null)
      assertNull(repo.soundChoice(id, "notification"))
      assertEquals("", repo.soundChoice(id, "alarm"))
    }
    context.deleteDatabase(db)
  }

  @Test fun savingAndEditingPersistBothSoundModes() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "sound-save-test.db"
    context.deleteDatabase(db)
    val id = MedicineRepository(context, db).use { repo ->
      val saved = repo.save("Water", "", listOf("09:00"), 1000, soundChoices = MedicineRepository.SoundChoices("", "content://sound/alarm"))
      assertEquals("", repo.soundChoice(saved.id, "notification"))
      assertEquals("content://sound/alarm", repo.soundChoice(saved.id, "alarm"))
      repo.edit(saved.id, "Water", "", listOf("09:00"), "alarm", soundChoices = MedicineRepository.SoundChoices(null, "content://sound/alarm"))
      saved.id
    }
    MedicineRepository(context, db).use { repo ->
      assertNull(repo.soundChoice(id, "notification"))
      assertEquals("content://sound/alarm", repo.soundChoice(id, "alarm"))
    }
    context.deleteDatabase(db)
  }

  @Test fun version15UpgradePreservesReminderAndOccurrences() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "sound-upgrade-test.db"
    context.deleteDatabase(db)
    val item = MedicineRepository(context, db).use { repo ->
      val saved = repo.save("Water", "", listOf("09:00"), 1000)
      repo.recordDue(saved.id, 2000)
      repo.setOutcome(saved.id, 2000, "completed")
      repo.setAlarm(saved.id, 3000, "future")
      repo.writableDatabase.execSQL("DROP TABLE reminder_sound_choices")
      repo.writableDatabase.execSQL("ALTER TABLE doses DROP COLUMN one_off")
      repo.writableDatabase.version = 15
      saved
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals(item, repo.all().single())
      assertEquals("completed", repo.outcome(item.id, 2000))
      assertEquals("future", repo.alarm(item.id)?.token)
      assertNull(repo.soundChoice(item.id, "notification"))
      assertNull(repo.soundChoice(item.id, "alarm"))
    }
    context.deleteDatabase(db)
  }

  @Test fun transitionPersistsOldAlarmUntilEditIsCommitted() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "transition-test.db"
    context.deleteDatabase(db)
    val item = MedicineRepository(context, db).use { repo ->
      val saved = repo.save("Aspirin", "With food", listOf("09:00"), 1000)
      repo.setAlarm(saved.id, 2000, "old")
      repo.markAlarmRegistered(saved.id, "old")
      repo.beginTransition(saved.id)
      saved
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals("old", repo.transition(item.id)?.token)
      assertEquals("old", repo.alarm(item.id)?.token)
      repo.edit(item.id, "Water", "", listOf("10:00"), "notification", 3000)
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals("old", repo.transition(item.id)?.token)
      assertNull(repo.alarm(item.id))
      val due = repo.occurrences().single()
      assertEquals(2000L, due.at)
      assertEquals("Aspirin", due.name)
      assertEquals("Water", repo.all().single().name)
      repo.finishTransition(item.id)
      assertNull(repo.transition(item.id))
    }
    context.deleteDatabase(db)
  }
  @Test fun editedAndDeletedReminderPreservesOccurrenceDetails() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = "manage-test.db"
    context.deleteDatabase(db)
    val id = MedicineRepository(context, db).use { repo ->
      val item = repo.save("Aspirin", "With food", listOf("09:00"), 1000)
      repo.recordDue(item.id, 2000)
      repo.setOutcome(item.id, 2000, "completed")
      repo.edit(item.id, "Water", "With food", listOf("10:00"), "alarm", 3000)
      repo.setStatus(item.id, "deleted", 4000)
      item.id
    }
    MedicineRepository(context, db).use { repo ->
      assertEquals("deleted", repo.all().single().status)
      val occurrence = repo.occurrences().single()
      assertEquals("Aspirin", occurrence.name)
      assertEquals("With food", occurrence.instructions)
      assertEquals("completed", occurrence.outcome)
      repo.setOutcome(id, 2000, "skipped")
      assertEquals("skipped", repo.outcome(id, 2000))
    }
    context.deleteDatabase(db)
  }
  @Test fun nextOccurrenceMarksOnlyEarlierUnansweredOccurrencesMissed() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "missed-test.db"
    context.deleteDatabase(name)
    MedicineRepository(context, name).use { repo ->
      val medicine = repo.save("Water", "", listOf("09:00"), 1000)
      repo.recordDue(medicine.id, 2000)
      repo.recordDue(medicine.id, 3000)
      repo.setOutcome(medicine.id, 2000, "completed")
      repo.recordDue(medicine.id, 4000)
      assertFalse(repo.markMissed(medicine.id, 2000))
      assertTrue(repo.markMissed(medicine.id, 3000))
      assertEquals(listOf("completed", "missed", null), repo.occurrences().map { it.outcome })
      assertFalse(repo.setOutcomeIfUnconfirmed(medicine.id, 3000, "skipped"))
      assertTrue(repo.setOutcomeIfUnconfirmed(medicine.id, 4000, "skipped"))
      assertFalse(repo.setOutcomeIfUnconfirmed(medicine.id, 4000, "completed"))
    }
    context.deleteDatabase(name)
  }
  @Test fun previousSchemasRetainAlarmAndOccurrence() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    for (version in listOf(6, 7, 8, 9, 11)) {
    val name = "v6-upgrade.db"
    context.deleteDatabase(name)
    context.openOrCreateDatabase(name, Context.MODE_PRIVATE, null).use { db ->
      db.execSQL("CREATE TABLE medicines (id TEXT PRIMARY KEY, name TEXT NOT NULL, instructions TEXT NOT NULL, times TEXT NOT NULL, created_at INTEGER NOT NULL, type TEXT NOT NULL, mode TEXT NOT NULL)")
      db.execSQL("CREATE TABLE alarms (medicine_id TEXT PRIMARY KEY, scheduled_at INTEGER NOT NULL, token TEXT NOT NULL, registered INTEGER NOT NULL DEFAULT 0)")
      db.execSQL("CREATE TABLE doses (id TEXT PRIMARY KEY, medicine_id TEXT NOT NULL, scheduled_at INTEGER NOT NULL, alerted INTEGER NOT NULL DEFAULT 0)")
      if (version >= 7) db.execSQL("ALTER TABLE doses ADD COLUMN outcome TEXT")
      if (version >= 8) {
        db.execSQL("ALTER TABLE doses ADD COLUMN cleared INTEGER NOT NULL DEFAULT 0")
        db.execSQL("ALTER TABLE doses ADD COLUMN missed_acknowledged INTEGER NOT NULL DEFAULT 0")
      }
      if (version >= 9) {
        db.execSQL("ALTER TABLE doses ADD COLUMN silenced INTEGER NOT NULL DEFAULT 0")
        db.execSQL("ALTER TABLE doses ADD COLUMN revision INTEGER NOT NULL DEFAULT 0")
        db.execSQL("CREATE TABLE occurrence_tracking (medicine_id TEXT PRIMARY KEY, starts_after INTEGER NOT NULL)")
        db.execSQL("INSERT INTO occurrence_tracking VALUES ('m', 1000)")
      }
      if (version >= 10) db.execSQL("CREATE TABLE snoozes (medicine_id TEXT NOT NULL, occurrence_at INTEGER NOT NULL, alert_at INTEGER NOT NULL, token TEXT NOT NULL, PRIMARY KEY (medicine_id, occurrence_at))")
      if (version >= 11) db.execSQL("ALTER TABLE doses ADD COLUMN outstanding INTEGER NOT NULL DEFAULT 0")
      db.execSQL("INSERT INTO medicines VALUES ('m', 'Water', '', '[\"09:00\"]', 1000, 'reminder', 'notification')")
      db.execSQL("INSERT INTO alarms VALUES ('m', 3000, 'token', 1)")
      db.execSQL("INSERT INTO doses (id, medicine_id, scheduled_at, alerted) VALUES ('m:2000', 'm', 2000, 1)")
      db.version = version
    }
    MedicineRepository(context, name).use { repo ->
      assertEquals(listOf("09:00"), repo.all().single().times)
      assertEquals(MedicineRepository.Alarm("m", 3000, "token", true), repo.alarm("m"))
      assertEquals(listOf("m" to 2000L), repo.todayDoses(0, 3000))
      assertNull(repo.outcome("m", 2000))
      assertEquals("Water", repo.occurrences().single().name)
      if (version < 9) assertTrue(repo.trackingStart("m") >= java.time.LocalDate.now().atStartOfDay(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli() - 1)
    }
    context.deleteDatabase(name)
    }
  }

  @Test fun staleUndoCannotOverwriteANewerOutcome() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "revision-test.db"
    context.deleteDatabase(name)
    MedicineRepository(context, name).use { repo ->
      val item = repo.save("Water", "", listOf("09:00"), 1000)
      repo.recordDue(item.id, 2000)
      val first = repo.setOutcome(item.id, 2000, "completed")
      assertFalse(repo.setOutcome(item.id, 2000, "completed").changed)
      repo.setOutcome(item.id, 2000, "skipped")
      val last = repo.setOutcome(item.id, 2000, "completed")
      assertFalse(repo.undoOutcome(item.id, 2000, first.revision, first.previous, false))
      assertEquals("completed", repo.outcome(item.id, 2000))
      assertTrue(repo.undoOutcome(item.id, 2000, last.revision, last.previous, false))
      assertEquals("skipped", repo.outcome(item.id, 2000))
      repo.clearHistory()
      val restored = repo.setOutcome(item.id, 2000, "completed")
      assertTrue(restored.previousCleared)
      assertTrue(repo.undoOutcome(item.id, 2000, restored.revision, restored.previous, false, restored.previousCleared))
      assertTrue(repo.occurrences().isEmpty())
    }
    context.deleteDatabase(name)
  }

  @Test fun historyClearingRetainsRemindersAndDoesNotRecreateClearedOccurrences() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "history-test.db"
    context.deleteDatabase(name)
    MedicineRepository(context, name).use { repo ->
      val medicine = repo.save("Water", "", listOf("09:00"), 1000)
      repo.recordDue(medicine.id, 2000)
      repo.setOutcome(medicine.id, 2000, "completed")
      repo.clearHistory()
      repo.recordDue(medicine.id, 2000)
      assertTrue(repo.occurrences().isEmpty())
      assertEquals(medicine, repo.all().single())
    }
    context.deleteDatabase(name)
  }
  @Test fun outcomeSurvivesReopenAndCanBeCorrected() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "outcome-test.db"
    context.deleteDatabase(name)
    val id = MedicineRepository(context, name).use { repo ->
      val medicine = repo.save("Water", "", listOf("09:00"), 1000)
      repo.recordDue(medicine.id, 2000)
      repo.setOutcome(medicine.id, 2000, "completed")
      repo.setOutcome(medicine.id, 2000, "completed")
      medicine.id
    }
    MedicineRepository(context, name).use { repo ->
      assertEquals("completed", repo.outcome(id, 2000))
      repo.setOutcome(id, 2000, "skipped")
      assertEquals("skipped", repo.outcome(id, 2000))
      repo.setOutcome(id, 2000, null)
      assertNull(repo.outcome(id, 2000))
    }
    context.deleteDatabase(name)
  }
  @Test fun versionFourMedicineAndAlarmSurviveUpgrade() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val name = "migration-test.db"
    context.deleteDatabase(name)
    val legacy = context.openOrCreateDatabase(name, Context.MODE_PRIVATE, null)
    legacy.execSQL("CREATE TABLE medicines (id TEXT PRIMARY KEY, name TEXT NOT NULL, instructions TEXT NOT NULL, times TEXT NOT NULL, created_at INTEGER NOT NULL)")
    legacy.execSQL("CREATE TABLE alarms (medicine_id TEXT PRIMARY KEY, scheduled_at INTEGER NOT NULL, token TEXT NOT NULL, registered INTEGER NOT NULL DEFAULT 0)")
    legacy.execSQL("CREATE TABLE doses (id TEXT PRIMARY KEY, medicine_id TEXT NOT NULL, scheduled_at INTEGER NOT NULL, alerted INTEGER NOT NULL DEFAULT 0)")
    legacy.execSQL("INSERT INTO medicines VALUES ('old', 'Aspirin', 'one tablet', '[\"09:00\"]', 1000)")
    legacy.execSQL("INSERT INTO alarms VALUES ('old', 2000, 'token', 1)")
    legacy.execSQL("INSERT INTO doses VALUES ('old:1500', 'old', 1500, 1)")
    legacy.version = 4
    legacy.close()
    MedicineRepository(context, name).use { repo ->
      assertEquals(Reminder("old", "Aspirin", "one tablet", listOf("09:00"), 1000), repo.all().single())
      assertEquals(MedicineRepository.Alarm("old", 2000, "token", true), repo.alarm("old"))
      assertEquals(listOf("old" to 1500L), repo.todayDoses(0, 2000))
      repo.save("Water", "", listOf("10:00"), 3000, "alarm")
    }
    MedicineRepository(context, name).use {
      assertEquals(listOf("Aspirin", "Water"), it.all().map { item -> item.name })
      assertEquals(listOf("notification", "alarm"), it.all().map { item -> item.mode })
    }
    context.deleteDatabase(name)
  }

  @Test fun saveSurvivesReopenAndDoseIdentityIsStable() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    context.deleteDatabase("medicines-test.db")
    val first = MedicineRepository(context, "medicines-test.db")
    val medicine = first.save("Aspirin", "one tablet", listOf("09:00", "21:00"), 1000)
    first.close()
    val reopened = MedicineRepository(context, "medicines-test.db")
    assertEquals(medicine, reopened.all().single())
    reopened.recordDue(medicine.id, 2000)
    assertEquals(listOf(medicine.id to 2000L), reopened.todayDoses(0, 3000))
    assertFalse(reopened.recordDose(medicine.id, 2000))
    assertTrue(reopened.recordDose(medicine.id, 2500))
    assertFalse(reopened.recordDose(medicine.id, 2500))
    reopened.close()
    context.deleteDatabase("medicines-test.db")
  }
  @Test fun openingAppMustNotSuppressDelayedReminder() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    context.deleteDatabase("race-test.db")
    val repository = MedicineRepository(context, "race-test.db")
    val medicine = repository.save("Test", "", listOf("09:00"), 1000)
    repository.setAlarm(medicine.id, 2000, "valid")
    repository.recordDue(medicine.id, 2000) // normal app resume reconstructs today's due dose
    assertTrue("A still-valid delayed alarm must be allowed to notify", repository.claimAlarm(medicine.id, 2000, "valid"))
    repository.close()
    context.deleteDatabase("race-test.db")
  }

  @Test fun recoveryMustNotAllowAnOlderQueuedReminder() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    context.deleteDatabase("stale-test.db")
    val repository = MedicineRepository(context, "stale-test.db")
    val medicine = repository.save("Test", "", listOf("09:00"), 1000)
    repository.setAlarm(medicine.id, 2000, "old")
    repository.invalidateAlarm(medicine.id)
    repository.setAlarm(medicine.id, 3000, "new")
    assertFalse("An obsolete reminder must not sound after recovery", repository.claimAlarm(medicine.id, 2000, "old"))
    assertEquals("new", repository.alarm(medicine.id)?.token)
    assertTrue(repository.claimAlarm(medicine.id, 3000, "new"))
    assertFalse(repository.claimAlarm(medicine.id, 3000, "new"))
    repository.close()
    context.deleteDatabase("stale-test.db")
  }
}
