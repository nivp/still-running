/** @jsxImportSource @opentui/solid */
// progress-band for opencode: live progress bars in the TUI, fed by the `progress` helper.
//
// Targets opencode 1.x (checked against 1.19.6's @opencode-ai/plugin types), enabled via tui.json.
import type { TuiPlugin, TuiPluginModule } from "@opencode-ai/plugin/tui"
import { createSignal, For, Show } from "solid-js"
import fs from "node:fs"
import { sessionDirectory } from "./session.ts"
import path from "node:path"

type Task = {
  id: string
  label: string
  value?: number
  max?: number
  valueText?: string
  status: "running" | "done" | "failed"
  updated: number
}

const MAX_ROWS = 4
const DONE_LINGER_S = 20
const STALE_RUNNING_S = 30 * 60
const BAR_WIDTH = 24

function load(dir: string): Task[] {
  const now = Date.now() / 1000
  const found: Task[] = []
  let names: string[]
  try {
    names = fs.readdirSync(dir)
  } catch {
    return []
  }
  for (const n of names) {
    if (!n.endsWith(".json")) continue
    try {
      const t = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")) as Task
      if (typeof t?.id !== "string" || typeof t.label !== "string" || !Number.isFinite(t.updated)) continue
      const age = now - t.updated
      if (t.status === "running" ? age > STALE_RUNNING_S : age > DONE_LINGER_S) continue
      found.push(t)
    } catch {
      // half-written file: skip until the next poll
    }
  }
  return found.sort((a, b) => a.id.localeCompare(b.id))
}

function bar(t: Task, tick: number): string {
  let v = t.value
  let m = t.max
  if (t.status === "done" || (t.status === "failed" && v === undefined)) v = m = m ?? 1
  if (v === undefined || !m) {
    const pos = tick % (BAR_WIDTH - 3)
    return "░".repeat(pos) + "███" + "░".repeat(BAR_WIDTH - 3 - pos)
  }
  const f = Math.max(0, Math.min(1, v / m))
  const n = Math.round(f * BAR_WIDTH)
  return "█".repeat(n) + "░".repeat(BAR_WIDTH - n) + ` ${String(Math.floor(f * 100)).padStart(3)}%`
}

const tui: TuiPlugin = async (api) => {
  const [snapshot, setSnapshot] = createSignal<{ directory?: string; tasks: Task[] }>({ tasks: [] })
  const [tick, setTick] = createSignal(0)
  const directory = () => {
    const route = api.route.current
    return route.name === "session" ? sessionDirectory(route.params?.sessionID) : undefined
  }
  const tasks = () => snapshot().directory === directory() ? snapshot().tasks : []
  const refresh = () => {
    const active = directory()
    setSnapshot({ directory: active, tasks: active ? load(active) : [] })
    setTick((n) => n + 1)
  }
  const timer = setInterval(refresh, 1000)
  refresh()
  api.lifecycle.onDispose(() => clearInterval(timer))

  const view = () => (
    <Show when={tasks().length > 0}>
      <box flexDirection="column">
        <For each={tasks().slice(0, MAX_ROWS)}>
          {(t) => (
            <text>
              {t.label}
              {t.status === "done" ? " ✓" : t.status === "failed" ? " ✗ failed" : ""} {bar(t, tick())}
              {t.status === "running" && t.valueText ? ` ${t.valueText}` : ""}
            </text>
          )}
        </For>
        <Show when={tasks().length > MAX_ROWS}>
          <text>+{tasks().length - MAX_ROWS} more tasks</text>
        </Show>
      </box>
    </Show>
  )

  api.slots.register({ slots: { app_bottom: view } })
}

const plugin: TuiPluginModule = { id: "progress-band", tui }
export default plugin
