import { expect, it } from 'vitest'
import type { HomeAgentEntry } from '../worktree/catalog/home-worktree-info'
import { widgetSessions } from './session-snapshot'

it('never routes a launcher tap to a replacement conversation or exposes its prompt', () => {
  function read(orcaSessionId: string | undefined, connected = true) {
    const entry: HomeAgentEntry = {
      worktreeId: '/private/folder',
      workspaceName: 'Project',
      repo: '',
      branch: '',
      agent: {
        paneKey: 'same-pane',
        orcaSessionId,
        parentPaneKey: null,
        state: 'done',
        agentType: 'claude',
        prompt: 'sensitive prompt',
        taskTitle: null,
        displayName: null,
        lastAssistantMessage: 'sensitive reply',
        toolName: null,
        toolInput: null,
        interrupted: false,
        stateStartedAt: 100,
        updatedAt: 100
      }
    }
    return widgetSessions(
      {
        now: 200,
        hosts: [{ id: 'mac' }],
        hostStates: { mac: connected ? 'connected' : 'disconnected' },
        worktreeInfo: {
          mac: {
            hostId: 'mac',
            totalWorktrees: 1,
            activeCount: 0,
            countsProvenAt: 150,
            agents: [entry]
          }
        }
      },
      () => true
    )
  }
  const first = read('old-chat')
  const key = first.snapshot.rows[0].key
  expect(first.targets.get(key)?.entry.agent.orcaSessionId).toBe('old-chat')
  expect(JSON.stringify(first.snapshot)).not.toMatch(/sensitive|private|same-pane|old-chat/)
  expect(read('new-chat').targets.has(key)).toBe(false)
  expect(read('old-chat', false).targets.has(key)).toBe(false)
  const legacy = read(undefined)
  expect(legacy.snapshot.rows[0].key).toBe('all')
  expect(legacy.targets.size).toBe(0)
})
