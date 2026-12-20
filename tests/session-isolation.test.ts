import { expect, mock, test } from 'claude-code/testing'

test('uses only the active session directory in a shared project', async ($, on) => {
  mock.clock(on, { now: 10000 })
  const lists: string[] = []
  const writes: (string | undefined)[] = []

  on('classic.SessionStart', () => ({}))
  on('env.get', () => ({ value: undefined }))
  on('env.set', (_ctx, event) => {
    if (event.name === 'PROGRESS_BAND_CLAUDE_DIR') writes.push(event.value)
    return { value: {} }
  })
  on('fs.list', (_ctx, event) => {
    lists.push(event.path)
    return { value: [{ name: 'build.json', kind: 'file', size: 80, mtimeMs: 10000, isLink: false }] }
  })
  on('fs.read', (_ctx, event) => ({
    value: JSON.stringify({
      id: 'build',
      label: event.path.includes('/session-a/') ? 'Build A' : 'Build B',
      updated: 10,
      status: 'running',
    }),
  }))

  const cwd = '/example/project'
  await $.classic.SessionStart({ source: 'startup', cwd, session_id: 'session-a' })
  await $.classic.SessionStart({ source: 'clear', cwd, session_id: 'session-b' })

  expect(writes).toEqual([`${cwd}/.claude/progress/session-a`, `${cwd}/.claude/progress/session-b`])
  expect(lists).toEqual(writes)
})
