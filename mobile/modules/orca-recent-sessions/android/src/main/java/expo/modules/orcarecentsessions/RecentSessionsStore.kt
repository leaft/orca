package expo.modules.orcarecentsessions

import android.content.Context
import org.json.JSONObject

internal object RecentSessionsStore {
  private const val SNAPSHOT = "snapshot-v1"

  private fun store(context: Context) =
    context.getSharedPreferences("orca-recent-sessions", Context.MODE_PRIVATE)

  fun read(context: Context): JSONObject =
    runCatching { JSONObject(store(context).getString(SNAPSHOT, null) ?: "{}") }.getOrDefault(JSONObject())

  fun publish(context: Context, snapshot: String): Boolean {
    val prefs = store(context)
    if (prefs.getString(SNAPSHOT, null) == snapshot) return false
    prefs.edit().putString(SNAPSHOT, snapshot).apply()
    return true
  }

  fun forget(context: Context, hostId: String): Boolean {
    val snapshot = read(context)
    val rows = snapshot.optJSONArray("rows") ?: return false
    val count = rows.length()
    for (i in count - 1 downTo 0) {
      if (rows.optJSONObject(i)?.optString("hostId") == hostId) rows.remove(i)
    }
    if (count == rows.length()) return false
    val latest = (0 until rows.length()).maxOfOrNull { rows.optJSONObject(it)?.optLong("seenAt") ?: 0L }
    snapshot.put("updatedAt", latest ?: 0L)
    return publish(context, snapshot.toString())
  }

  fun clear(context: Context) {
    store(context).edit().clear().apply()
  }
}
