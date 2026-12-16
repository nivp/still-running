# Still Running

Live progress bars for long-running agent work (downloads, tqdm-style jobs, multi-step tasks), plus a
skill that teaches the agent when and how to use them.

| Harness | Bars | Instructions to the model |
|---|---|---|
| Claude Code | Native: bars above the prompt (mod) | Plugin skill |
| Pi | Native: widget above the editor (`pi/extensions/progress-band.ts`) | `~/.agents/skills` |
| opencode (1.x) | Native: TUI plugin in the `app_bottom` slot (`opencode/plugins/progress-band/tui.tsx`) | `~/.agents/skills` |
| Codex CLI | `progress view` in a split pane | `~/.agents/skills` |
| Gemini CLI | `progress view` in a split pane | `~/.agents/skills` |
| Cursor (`cursor-agent`) | `progress view` in a terminal pane | `.cursor/rules` in the project; the CLI also reads `AGENTS.md` |

## How it works

- `bin/progress` is a dependency-free Python 3 helper that writes one JSON file per task.
- **It finds the right folder itself.** It walks up the process tree to the nearest agent
  (falling back to env markers such as `CLAUDECODE`, `GEMINI_CLI`, `CURSOR_AGENT`) and writes to that agent's
  own config dir under `progress/`:

  | Agent | Folder |
  |---|---|
  | Claude Code | `$CLAUDE_CONFIG_DIR` or `~/.claude` |
  | Codex | `$CODEX_HOME` or `~/.codex` |
  | Gemini CLI | `~/.gemini` |
  | opencode | `$XDG_CONFIG_HOME/opencode` or `~/.config/opencode` |
  | Cursor | `~/.cursor` |
  | Pi | `$PI_CODING_AGENT_DIR` or `~/.pi/agent` |
  | unknown | `~/.progress-band` (every renderer reads this too) |

  `progress where` shows what it detected. Override with `PROGRESS_BAND_AGENT=<name>` or
  `PROGRESS_BAND_DIR=<dir>`.
- Renderers poll those files once a second and draw up to four bars. Finished bars linger about 20 s;
  running tasks not updated for 30 min are hidden.

```
progress set ID LABEL [--value N] [--max M] [--text T]   # no --value = spinner
progress done ID [LABEL] | fail ID [LABEL] | rm ID
progress watch ID LABEL PATH TOTAL_BYTES [--pid PID]     # follow a file/dir size, e.g. a download
progress run ID LABEL -- CMD...                          # scrape tqdm / "NN%" / "a/b" output
progress view [--once]                                   # live bars in this terminal, all agents
progress where | install [AGENT...|all] [--project]
```

## Install

Clone the repo, then:

```
./bin/progress install all        # or name agents: pi opencode codex gemini cursor
```

This symlinks `progress` into `~/.local/bin` (make sure that is on PATH), the skill into
`~/.agents/skills/` (read by Codex, Gemini CLI, opencode and Pi), the Pi extension into the Pi agent dir and the
opencode plugin into opencode's `tui.json` (by absolute path; opencode ignores relative directories there). Existing files are never overwritten. For Cursor, run
`progress install cursor --project` inside a repo to add `.cursor/rules/progress-band.mdc`.

- **Claude Code:** `/plugin install progress-band --marketplace nivp/still-running` (or
  `claude --plugin-dir /path/to/still-running`). Requires a build with mods (`ui.render` / `AbovePrompt`).
- **Pi:** also installable as a package: `pi install git:nivp/still-running` (`package.json` has a `pi` manifest).
- **Codex, Gemini CLI, Cursor:** open a second pane (tmux or terminal split) and run `progress view`.

### Codex CLI quick start

Run `./bin/progress install codex` from the checkout, then start a new Codex session so it can
discover the skill. Make sure `~/.local/bin` is on `PATH` in both panes.

Codex's sandbox can make `~/.codex/progress` read-only. To use a writable directory with
`workspace-write`, create a temporary directory and pass the same absolute path to both programs:

```sh
# Codex pane
progress_dir=$(mktemp -d /tmp/progress-band.XXXXXX)
printf '%s\n' "$progress_dir"
PROGRESS_BAND_DIR="$progress_dir" codex --sandbox workspace-write

# Viewer pane (use the path printed above)
PROGRESS_BAND_DIR=/tmp/progress-band.REPLACE_ME progress view
```

To smoke-test the connection, ask Codex to run `progress set demo "Codex demo" --value 1 --max 2`.
The viewer should show 50%. Then ask it to run `progress done demo` to mark the task complete.

This project uses the split-pane viewer for Codex. Recent Codex versions also support custom
[MCP footers](https://learn.chatgpt.com/docs/changelog?type=chatgpt-desktop-app) through `/statusline`.

## Status

Tested live, in real sessions: Pi, Claude Code, opencode 1.19.6 and Codex 0.178 (detection via its `!` shell
mode, and skill discovery). For opencode that included its own agent
discovering the skill and running `progress` from its bash tool, with the bar then rendering. Tested with scripts:
agent/folder detection (process tree and env fallbacks), `view`, `install`.

On Codex CLI 0.177.4, the app server listed the installed skill, and a Codex tool shell wrote
progress to a temporary directory that the viewer read successfully.

Caveats:
- opencode: the bars sit at the bottom of the screen (slot `app_bottom`), not above the prompt, because 1.x has no
  slot there. The 2.0 plugin API is different (`@opencode/plugin/tui`) and is not supported.
- Gemini CLI and `cursor-agent` were not run as live agents (Gemini needed a fresh Google login); their detection
  is covered by tests with fake process names only. For Cursor, the docs pages redirect to a different domain, so how `cursor-agent` loads skills
  and which env vars it sets is unverified; project rules and `AGENTS.md` are the only documented route to it.
