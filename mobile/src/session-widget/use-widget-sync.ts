import { useEffect, useMemo, useState } from 'react'
import { AppState } from 'react-native'
import { recentSessionsWidget, widgetHostAllowed } from '../../modules/orca-recent-sessions/src'
import type { AgentListInput } from '../agents/agent-list-rows'
import { widgetSessions } from './session-snapshot'

export function useWidgetSync(agentList: AgentListInput, enabled: boolean) {
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const widget = recentSessionsWidget
    if (!widget || !enabled) {
      return
    }
    let active = true
    const check = () => {
      void widget
        .installed()
        .then((value) => {
          if (active) {
            setInstalled(value)
          }
        })
        .catch(() => undefined)
    }
    check()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        check()
      }
    })
    return () => {
      active = false
      subscription.remove()
    }
  }, [enabled])

  const sessions = useMemo(
    () => (installed && enabled ? widgetSessions(agentList, widgetHostAllowed) : null),
    [installed, enabled, agentList]
  )

  useEffect(() => {
    if (!sessions) {
      return
    }
    void recentSessionsWidget?.publish(JSON.stringify(sessions.snapshot)).catch(() => undefined)
  }, [sessions])

  return sessions
}
