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

  const active = installed && enabled
  const { hosts, hostStates, worktreeInfo, pendingActivity } = agentList
  // Only rows without a desktop verdict age on the phone's 30-second clock.
  const needsClock = useMemo(
    () =>
      active &&
      hosts.some(({ id }) => worktreeInfo[id]?.agents?.some(({ agent }) => !agent.activity)),
    [active, hosts, worktreeInfo]
  )
  const now = needsClock ? agentList.now : 0
  const sessions = useMemo(
    () =>
      active
        ? widgetSessions(
            { hosts, hostStates, worktreeInfo, pendingActivity, now },
            widgetHostAllowed
          )
        : null,
    [active, hosts, hostStates, worktreeInfo, pendingActivity, now]
  )

  useEffect(() => {
    if (!sessions) {
      return
    }
    void recentSessionsWidget?.publish(JSON.stringify(sessions.snapshot)).catch(() => undefined)
  }, [sessions])

  return sessions
}
