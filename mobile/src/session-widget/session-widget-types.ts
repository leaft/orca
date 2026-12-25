import type { AgentListRow } from '../agents/agent-list-rows'

export type WidgetSession = {
  key: string
  hostId: string
  title: string
  workspace: string
  status: AgentListRow['dotState'] | 'needs-you' | 'offline' | 'stale'
  at: number
  seenAt: number
}

export type SessionWidgetSnapshot = {
  rows: WidgetSession[]
  updatedAt: number
  partial: boolean
}

export type WidgetSessions = {
  snapshot: SessionWidgetSnapshot
  targets: ReadonlyMap<string, AgentListRow>
}
