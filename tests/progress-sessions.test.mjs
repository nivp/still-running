import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import openCode from "../opencode/plugins/progress-band/server.ts"
import piExtension from "../pi/extensions/progress-band.ts"

const helper = fileURLToPath(new URL("../bin/progress", import.meta.url))
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3")

function progress(env, ...args) {
  return execFileSync(python, [helper, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
  })
}

test("Codex viewer selects one session, with independent task IDs", (t) => {
  const base = mkdtempSync(path.join(tmpdir(), "still-running-test-"))
  t.after(() => rmSync(base, { recursive: true, force: true }))
  const env = { PROGRESS_BAND_DIR: base, PROGRESS_BAND_AGENT: "codex" }
  progress({ ...env, CODEX_THREAD_ID: "first" }, "set", "build", "First build")
  progress({ ...env, CODEX_THREAD_ID: "second" }, "set", "build", "Second build")
  const first = progress(env, "view", "--once", "--session", "first")
  assert.match(first, /First build/)
  assert.doesNotMatch(first, /Second build/)
  assert.match(progress({ ...env, CODEX_THREAD_ID: "first" }, "view", "--once"), /First build/)
  assert.match(progress({ ...env, CODEX_THREAD_ID: "" }, "view", "--once"), /no active tasks/)
  progress({ ...env, CODEX_THREAD_ID: "first" }, "rm", "build")
  assert.match(progress(env, "view", "--once", "--session", "second"), /Second build/)
  assert.equal(spawnSync(python, [helper, "view", "--session", "../second"], {
    env: { ...process.env, ...env },
  }).status, 2)
})

test("OpenCode supplies the shell with the requesting session's directory", async () => {
  const hooks = await openCode.server()
  const first = { env: {} }
  const second = { env: {} }
  const unscoped = { env: {} }
  await hooks["shell.env"]({ sessionID: "ses_first" }, first)
  await hooks["shell.env"]({ sessionID: "ses_second" }, second)
  await hooks["shell.env"]({}, unscoped)
  assert.equal(path.basename(first.env.PROGRESS_BAND_OPENCODE_DIR), "session-ses_first")
  assert.equal(path.basename(second.env.PROGRESS_BAND_OPENCODE_DIR), "session-ses_second")
  assert.deepEqual(unscoped.env, {})
})

test("Pi binds its shell environment to the current session and clears an old widget", (t) => {
  const callbacks = new Map()
  piExtension({ on: (event, callback) => callbacks.set(event, callback) })
  t.after(() => callbacks.get("session_shutdown")())

  const widgets = []
  const start = (id) => callbacks.get("session_start")({}, {
    hasUI: true,
    sessionManager: { getSessionId: () => id },
    ui: { theme: {}, setWidget: (_name, lines) => widgets.push(lines) },
  })

  const first = `first-${process.pid}`
  const second = `second-${process.pid}`
  start(first)
  assert.equal(path.basename(process.env.PROGRESS_BAND_PI_DIR), `session-${first}`)
  start(second)
  assert.equal(path.basename(process.env.PROGRESS_BAND_PI_DIR), `session-${second}`)
  assert.deepEqual(widgets, [undefined, undefined])
  callbacks.get("session_shutdown")()
  assert.equal(process.env.PROGRESS_BAND_PI_DIR, undefined)
})
