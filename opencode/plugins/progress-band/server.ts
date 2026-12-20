import { fileURLToPath } from "node:url"
import type { PluginModule } from "@opencode-ai/plugin"
import { sessionDirectory } from "./session.ts"

const skillsPath = fileURLToPath(new URL("../../../skills", import.meta.url))

const plugin: PluginModule = {
  id: "progress-band",
  server: async () => ({
    "shell.env": async (input, output) => {
      const directory = sessionDirectory(input.sessionID)
      if (directory) output.env.PROGRESS_BAND_OPENCODE_DIR = directory
    },
    config: async (config) => {
      const skills = (config.skills ??= {})
      const paths = (skills.paths ??= [])
      if (!paths.includes(skillsPath)) paths.push(skillsPath)
    },
  }),
}

export default plugin
