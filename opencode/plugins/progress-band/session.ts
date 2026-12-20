import os from "node:os"
import path from "node:path"

const configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config")
const stateDir = path.resolve(process.env.PROGRESS_BAND_DIR || path.join(configHome, "opencode", "progress"))

export function sessionDirectory(session: unknown): string | undefined {
  if (typeof session === "string" && /^[A-Za-z0-9_-]+$/.test(session)) {
    return path.join(stateDir, `session-${session}`)
  }
}
