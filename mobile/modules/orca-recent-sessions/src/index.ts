import { recentSessionsWidget } from './native'

export { recentSessionsWidget }

const blockedHosts = new Set<string>()

export function setWidgetHostBlocked(hostId: string, blocked: boolean): void {
  if (!recentSessionsWidget) {
    return
  }
  if (blocked) {
    blockedHosts.add(hostId)
    void recentSessionsWidget.forget(hostId).catch(() => undefined)
  } else {
    blockedHosts.delete(hostId)
  }
}

export function widgetHostAllowed(hostId: string): boolean {
  return !blockedHosts.has(hostId)
}
