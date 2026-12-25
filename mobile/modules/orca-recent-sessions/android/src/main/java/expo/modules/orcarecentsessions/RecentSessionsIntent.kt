package expo.modules.orcarecentsessions

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build

internal object RecentSessionsIntent {
  fun openAll(context: Context) = launch(context, "all")
  fun refresh(context: Context) = launch(context, "refresh")
  fun template(context: Context) = launch(context, null)
  fun session(key: String) = Intent().setData(link(key))

  private fun link(action: String) = Uri.parse("orca:///?sessionsWidget=$action")

  private fun launch(context: Context, action: String?): PendingIntent {
    val intent = requireNotNull(context.packageManager.getLaunchIntentForPackage(context.packageName))
      .setAction(Intent.ACTION_VIEW)
      .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
    intent.removeCategory(Intent.CATEGORY_LAUNCHER)
    if (action != null) intent.data = link(action)
    // Only the explicit collection template needs a fill-in URI from each row.
    val flags = when {
      action != null -> PendingIntent.FLAG_IMMUTABLE
      Build.VERSION.SDK_INT >= 31 -> PendingIntent.FLAG_MUTABLE
      else -> 0
    }
    return PendingIntent.getActivity(context, 0, intent, flags or PendingIntent.FLAG_UPDATE_CURRENT)
  }
}
