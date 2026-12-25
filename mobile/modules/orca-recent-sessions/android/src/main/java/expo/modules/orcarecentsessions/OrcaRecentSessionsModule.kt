package expo.modules.orcarecentsessions

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OrcaRecentSessionsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OrcaRecentSessions")

    AsyncFunction("installed") {
      appContext.reactContext?.let { RecentSessionsWidget.ids(it).isNotEmpty() } ?: false
    }

    AsyncFunction("publish") { snapshot: String ->
      appContext.reactContext?.let { RecentSessionsWidget.publish(it, snapshot) }
      Unit
    }

    AsyncFunction("forget") { hostId: String ->
      appContext.reactContext?.let { RecentSessionsWidget.forget(it, hostId) }
      Unit
    }
  }
}
