package expo.modules.orcarecentsessions

import android.content.Intent
import android.widget.RemoteViews
import android.widget.RemoteViewsService
import org.json.JSONArray

class RecentSessionsService : RemoteViewsService() {
  override fun onGetViewFactory(intent: Intent) = object : RemoteViewsFactory {
    private var rows = JSONArray()
    override fun onCreate() = onDataSetChanged()
    override fun onDataSetChanged() {
      rows = RecentSessionsStore.read(applicationContext).optJSONArray("rows") ?: JSONArray()
    }
    override fun getCount() = rows.length()
    override fun getViewAt(position: Int) =
      rows.optJSONObject(position)?.let { RecentSessionsRenderer.renderRow(applicationContext, it) }
    override fun getItemId(position: Int) = position.toLong()
    override fun getLoadingView(): RemoteViews? = null
    override fun getViewTypeCount() = 1
    override fun hasStableIds() = false
    override fun onDestroy() { rows = JSONArray() }
  }
}
