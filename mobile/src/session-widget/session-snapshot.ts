import { sha256 } from '@noble/hashes/sha256'
import { bytesToHex } from '@noble/hashes/utils'
import { formatAgentTypeLabel } from '../../../src/shared/agent-status/presentation/agent-type-label'
import { explicitAgentTitle } from '../agents/agent-list-row-text'
import {
  rowNeedsYou,
  compareText,
  everyRow,
  hostAgents,
  type AgentListInput,
  type AgentListRow
} from '../agents/agent-list-rows'
import type { WidgetSession, WidgetSessions } from './session-widget-types'

// The launcher gets an opaque lookup key, never a path or a route it can modify.
function sessionKey({ hostId, entry }: AgentListRow): string {
  return bytesToHex(
    sha256(
      JSON.stringify([
        hostId,
        entry.executionHost?.id,
        entry.worktreeId,
        entry.agent.paneKey,
        entry.agent.orcaSessionId
      ])
    )
  )
}

export function widgetSessions(
  input: AgentListInput,
  allowed: (hostId: string) => boolean
): WidgetSessions {
  const targets = new Map<string, AgentListRow>()
  let partial = false
  let updatedAt = 0
  const rows = input.hosts.flatMap(({ id }) => {
    if (!allowed(id) || input.hostStates[id] === 'auth-failed') {
      partial = true
      return []
    }
    const host = hostAgents(input, id)
    if (!host.live || input.worktreeInfo[id]?.tooLargeHosts?.length) {
      partial = true
    }
    if (host.live || host.roots.length) {
      updatedAt = Math.max(updatedAt, host.seenAt ?? 0)
    }
    return everyRow(host.roots).map((row): WidgetSession => {
      const { agent, workspaceName } = row.entry
      // Older hosts can reuse the same pane for another conversation.
      const key = agent.orcaSessionId?.trim() ? sessionKey(row) : 'all'
      if (!row.stale && key !== 'all') {
        targets.set(key, row)
      }
      // Agent list titles can fall back to the actual prompt. Keep that off the launcher.
      const title = explicitAgentTitle(agent) || formatAgentTypeLabel(agent.agentType)
      return {
        hostId: id,
        key,
        title: title.slice(0, 120),
        workspace: workspaceName.slice(0, 80),
        at: row.timeAt,
        seenAt: host.seenAt ?? 0,
        status: row.offline
          ? 'offline'
          : row.stale
            ? 'stale'
            : rowNeedsYou(row)
              ? 'needs-you'
              : row.dotState
      }
    })
  })
  rows.sort((a, b) => b.at - a.at || compareText(a.key, b.key))
  return { snapshot: { rows, updatedAt, partial }, targets }
}
