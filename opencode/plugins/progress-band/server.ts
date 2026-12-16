import { fileURLToPath } from "node:url"
import type { PluginModule } from "@opencode-ai/plugin"

const skillsPath = fileURLToPath(new URL("../../../skills", import.meta.url))

const plugin: PluginModule = {
  id: "progress-band",
  server: async () => ({
    config: async (config) => {
      const skills = (config.skills ??= {})
      const paths = (skills.paths ??= [])
      if (!paths.includes(skillsPath)) paths.push(skillsPath)
    },
  }),
}

export default plugin
