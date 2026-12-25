package expo.modules.orcarecentsessions

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.text.format.DateUtils
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject

internal object RecentSessionsRenderer {
  private const val STALE_MS = 30 * DateUtils.MINUTE_IN_MILLIS

  private fun time(context: Context, at: Long): String {
    if (at <= 0) return ""
    val date = if (DateUtils.isToday(at)) 0 else DateUtils.FORMAT_SHOW_DATE or DateUtils.FORMAT_ABBREV_MONTH
    return DateUtils.formatDateTime(context, at, DateUtils.FORMAT_SHOW_TIME or date)
  }

  private fun stale(at: Long) = System.currentTimeMillis() - at >= STALE_MS

  fun renderRow(context: Context, row: JSONObject): RemoteViews {
    val state = row.optString("status")
    val label = when {
      state == "offline" -> R.string.orca_recent_offline
      stale(row.optLong("seenAt")) -> R.string.orca_recent_stale
      state == "needs-you" -> R.string.orca_recent_waiting
      state == "working" || state == "monitoring" -> R.string.orca_recent_working
      state == "done" -> R.string.orca_recent_done
      state == "failed" -> R.string.orca_recent_failed
      state == "interrupted" -> R.string.orca_recent_interrupted
      state == "unconfirmed" || state == "unverifiable" -> R.string.orca_recent_unknown
      state == "idle" -> R.string.orca_recent_idle
      else -> R.string.orca_recent_stale
    }
    return RemoteViews(context.packageName, R.layout.orca_recent_row).apply {
      setTextViewText(R.id.recent_title, row.optString("title"))
      setTextViewText(R.id.recent_workspace, row.optString("workspace"))
      setTextViewText(R.id.recent_state, context.getString(label))
      setTextViewText(R.id.recent_time, time(context, row.optLong("at")))
      setOnClickFillInIntent(R.id.recent_row, RecentSessionsIntent.session(row.getString("key")))
    }
  }

  @Suppress("DEPRECATION")
  fun render(context: Context, ids: IntArray, snapshot: JSONObject) {
    val manager = AppWidgetManager.getInstance(context)
    val rows = snapshot.optJSONArray("rows") ?: JSONArray()
    val at = snapshot.optLong("updatedAt")
    val partial = snapshot.optBoolean("partial")
    val caption = when {
      at == 0L -> ""
      stale(at) -> context.getString(R.string.orca_recent_last, time(context, at))
      else -> context.getString(R.string.orca_recent_as_of, time(context, at))
    }
    val all = RecentSessionsIntent.openAll(context)
    val views = RemoteViews(context.packageName, R.layout.orca_recent_widget)
    val subtitle = if (partial) {
      listOf(caption, context.getString(R.string.orca_recent_partial))
        .filter { it.isNotEmpty() }.joinToString(" · ")
    } else caption
    // The launcher inflates XML in its own locale, which can differ from Orca's.
    views.setTextViewText(R.id.recent_heading_title, context.getString(R.string.orca_recent_title))
    views.setTextViewText(R.id.recent_all, context.getString(R.string.orca_recent_all))
    views.setContentDescription(R.id.recent_refresh, context.getString(R.string.orca_recent_refresh))
    views.setTextViewText(R.id.recent_sync, subtitle)
    views.setTextViewText(R.id.recent_empty, context.getString(when {
      partial || at == 0L -> R.string.orca_recent_open
      else -> R.string.orca_recent_empty
    }))
    views.setOnClickPendingIntent(R.id.recent_heading, all)
    views.setOnClickPendingIntent(R.id.recent_all, all)
    views.setOnClickPendingIntent(R.id.recent_refresh, RecentSessionsIntent.refresh(context))
    views.setOnClickPendingIntent(R.id.recent_empty, RecentSessionsIntent.refresh(context))
    views.setPendingIntentTemplate(R.id.recent_list, RecentSessionsIntent.template(context))
    views.setEmptyView(R.id.recent_list, R.id.recent_empty)
    // Large timelines must page through the service to stay below Binder's transaction limit.
    if (Build.VERSION.SDK_INT >= 31 && rows.length() <= 100) {
      val items = RemoteViews.RemoteCollectionItems.Builder().setViewTypeCount(1)
      for (i in 0 until rows.length()) {
        items.addItem(i.toLong(), renderRow(context, rows.getJSONObject(i)))
      }
      views.setRemoteAdapter(R.id.recent_list, items.build())
      manager.updateAppWidget(ids, views)
    } else {
      views.setRemoteAdapter(R.id.recent_list, Intent(context, RecentSessionsService::class.java))
      manager.updateAppWidget(ids, views)
      manager.notifyAppWidgetViewDataChanged(ids, R.id.recent_list)
    }
  }
}
