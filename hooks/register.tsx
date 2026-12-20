import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Task } from '../types'

const tasks = atom({ plugin: 'progress-band', key: 'tasks' } as const, [] as Task[])

const MAX_ROWS = 4
const DONE_LINGER_S = 20
const STALE_RUNNING_S = 30 * 60

export const register: Register = on => {
  let timer: { cancel: () => void } | undefined
  let activeDirectory: string | undefined

  on('classic.SessionStart', async ($, e, next) => {
    timer?.cancel()
    activeDirectory = undefined
    await update($, tasks, () => [])
    if (!/^[A-Za-z0-9_-]+$/.test(e.session_id)) return next(e)

    const override = await $.env.get('PROGRESS_BAND_DIR')
    const base = override
      ? (/^(?:[A-Za-z]:)?[\\/]/.test(override) ? override : `${e.cwd}/${override}`)
      : `${e.cwd}/.claude/progress`
    const directory = `${base}/${e.session_id}`
    const result = await $.env.set('PROGRESS_BAND_CLAUDE_DIR', directory)
    if ('deny' in result) return next(e)
    activeDirectory = directory
    let last = '[]'

    const poll = async () => {
      const found: Task[] = []
      const nowS = (await $.clock.now()) / 1000
      try {
        const entries = await $.fs.list(directory)
        for (const f of entries) {
          if (f.kind !== 'file' || !f.name.endsWith('.json')) continue
          try {
            const t = JSON.parse(await $.fs.read(`${directory}/${f.name}`)) as Task
            if (typeof t?.id !== 'string' || typeof t.label !== 'string' || !Number.isFinite(t.updated)) continue
            const age = nowS - t.updated
            if (age > (t.status === 'running' ? STALE_RUNNING_S : DONE_LINGER_S)) continue
            found.push(t)
          } catch {
            // half-written or malformed file: skip until the next poll
          }
        }
      } catch {
        // directory not created yet
      }
      if (activeDirectory !== directory) return
      found.sort((a, b) => a.id.localeCompare(b.id))
      const key = JSON.stringify(found)
      if (key !== last) {
        last = key
        await update($, tasks, () => found)
      }
    }

    timer = $.clock.every(1000, () => {
      void poll()
    })
    await poll()

    return next(e)
  })

  on('session.end', async ($, e, next) => {
    activeDirectory = undefined
    timer?.cancel()
    await $.env.set('PROGRESS_BAND_CLAUDE_DIR', undefined)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const list = await read($, tasks)
    if (e.props.hasSurvey || list.length === 0) return next(e)

    const { Box, Text, Progress } = $.ui.resolve(e)
    const shown = list.slice(0, MAX_ROWS)

    return (
      <Box flexDirection="column">
        {shown.map(t => (
          <Progress
            key={t.id}
            label={
              t.status === 'done'
                ? `${t.label} ✓`
                : t.status === 'failed'
                  ? `${t.label} ✗ failed`
                  : t.label
            }
            value={t.status === 'done' ? (t.max ?? 1) : t.value}
            max={t.max}
            valueText={t.status === 'running' ? t.valueText : undefined}
            color={t.status === 'failed' ? 'error' : t.status === 'done' ? 'success' : undefined}
          />
        ))}
        {list.length > MAX_ROWS ? (
          <Text dimColor>+{list.length - MAX_ROWS} more tasks</Text>
        ) : null}
      </Box>
    )
  })
}
