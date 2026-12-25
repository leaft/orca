import { useCallback, useState } from 'react'
import type { AgentListRow } from '../agents/agent-list-rows'
import type { MobileHomeData } from '../home/use-mobile-home-data'
import { useWidgetNavigation } from './use-widget-navigation'
import { useWidgetSync } from './use-widget-sync'

export function useSessionWidget(
  data: MobileHomeData,
  seeAll: () => void,
  openSession: (row: AgentListRow) => void
) {
  const [visit, setVisit] = useState(0)
  const sessions = useWidgetSync(data.agentList, data.homeFocused && data.hostCatalogAuthoritative)
  const showAll = useCallback(() => {
    setVisit((value) => value + 1)
    seeAll()
  }, [seeAll])

  useWidgetNavigation({
    focused: data.homeFocused,
    targets: sessions?.targets,
    showAll,
    openSession,
    refresh: data.refreshAgents
  })
  return { visit, fromWidget: visit > 0 }
}
