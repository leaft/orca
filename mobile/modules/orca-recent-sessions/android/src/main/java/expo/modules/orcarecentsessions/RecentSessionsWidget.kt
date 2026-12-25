package expo.modules.orcarecentsessions

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context

class RecentSessionsWidget : AppWidgetProvider() {
  companion object {
    fun ids(context: Context): IntArray = AppWidgetManager.getInstance(context)
      .getAppWidgetIds(ComponentName(context, RecentSessionsWidget::class.java))

    // Serialize the read and redraw with removals, including system updates on the main thread.
    @Synchronized
    private fun update(context: Context, change: () -> Boolean) {
      val ids = ids(context)
      if (ids.isEmpty()) {
        RecentSessionsStore.clear(context)
      } else if (change()) {
        RecentSessionsRenderer.render(context, ids, RecentSessionsStore.read(context))
      }
    }

    fun publish(context: Context, snapshot: String) =
      update(context) { RecentSessionsStore.publish(context, snapshot) }

    fun forget(context: Context, hostId: String) =
      update(context) { RecentSessionsStore.forget(context, hostId) }
  }

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    update(context) { true }
  }

  override fun onDisabled(context: Context) {
    update(context) { false }
  }
}
