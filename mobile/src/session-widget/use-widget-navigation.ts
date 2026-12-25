import { useLocalSearchParams, useNavigation } from 'expo-router'
import { useEffect, useRef } from 'react'
import { recentSessionsWidget, widgetHostAllowed } from '../../modules/orca-recent-sessions/src'
import type { AgentListRow } from '../agents/agent-list-rows'
import type { WidgetSessions } from './session-widget-types'

type WidgetNavigation = {
  focused: boolean
  targets?: WidgetSessions['targets']
  showAll: () => void
  openSession: (row: AgentListRow) => void
  refresh: () => Promise<void>
}

export function useWidgetNavigation({
  focused,
  targets,
  showAll,
  openSession,
  refresh
}: WidgetNavigation) {
  const { sessionsWidget } = useLocalSearchParams<{ sessionsWidget?: string }>()
  const action =
    recentSessionsWidget &&
    typeof sessionsWidget === 'string' &&
    /^(?:all|refresh|[a-f0-9]{64})$/.test(sessionsWidget)
      ? sessionsWidget
      : null
  const navigation = useNavigation<{
    setParams: (params: Record<string, undefined>) => void
    addListener: (event: 'blur', callback: () => void) => () => void
  }>()
  const presented = useRef<string | null>(null)
  const handled = useRef<string | null>(null)

  // oxlint-disable-next-line react-doctor/effect-needs-cleanup -- Cleanup calls the unsubscribe returned by addListener and clears the timer.
  useEffect(() => {
    if (!action) {
      presented.current = null
      handled.current = null
      return
    }
    if (!focused) {
      return
    }
    const cancel = () => {
      handled.current = action
      navigation.setParams({ sessionsWidget: undefined })
    }
    const unsubscribe = navigation.addListener('blur', cancel)
    const timer = setTimeout(cancel, 12000)
    return () => {
      clearTimeout(timer)
      unsubscribe()
    }
  }, [action, focused, navigation])

  useEffect(() => {
    if (!action || !focused || !targets || handled.current === action) {
      return
    }
    const row = targets.get(action)
    if (!row && presented.current !== action) {
      presented.current = action
      showAll()
    }
    if (action !== 'all' && action !== 'refresh' && (!row || !widgetHostAllowed(row.hostId))) {
      return
    }
    handled.current = action
    navigation.setParams({ sessionsWidget: undefined })
    if (row) {
      openSession(row)
    } else if (action === 'refresh') {
      void refresh()
    }
  }, [action, focused, targets, navigation, showAll, openSession, refresh])
}
