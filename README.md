# Still Running

Live terminal progress bars for coding agents. Follow downloads, commands that report progress, and tasks that advance in steps.

![Still Running terminal viewer showing a download at 56% and a completed test run](docs/media/progress-view.png)

## Install

On Linux or macOS, clone the repository and run the installer with Python 3 available:

```sh
git clone git@github.com:nivp/still-running.git
cd still-running
./bin/progress install codex   # or: pi opencode gemini cursor all
```

Keep the checkout where you installed it. The installer links `progress` into `~/.local/bin` and links the shared skill into `~/.agents/skills` for Codex, Pi, opencode, and Gemini. Add `~/.local/bin` to your `PATH` and start a new agent session.

| Agent | Where bars appear | Setup |
|---|---|---|
| Claude Code | Above the prompt | `/plugin install progress-band --marketplace nivp/still-running` or `claude --plugin-dir /path/to/still-running`. Requires a build with `ui.render` and `AbovePrompt` support. |
| Pi | Above the editor | `progress install pi` or `pi install git:nivp/still-running`. Run the helper installer if you also need `progress` on your `PATH`. |
| opencode 1.x | At the bottom of the TUI | `progress install opencode` registers the plugin in `tui.json`. |
| Codex CLI | Split pane | `progress install codex`. The helper uses a private temporary directory by default. |
| Gemini CLI | Split pane | `progress install gemini`. |
| Cursor | Split pane | Run `progress install cursor --project` in the project to add a rule under `.cursor/rules/`. |

## Try it

For an agent that uses the standalone viewer, run `progress view` in a second terminal pane. Then ask your agent to do a task with measurable progress. The installed skill tells the agent when to call `progress` and how to keep the bar updated.

The demo shows a sample job running in Codex CLI shell mode (`!`) and its progress updating in a separate terminal pane.

![Codex CLI shell mode running a sample job while the progress viewer advances to 100%](docs/media/progress-demo.gif)

### Downloads

Try asking your agent, “Download this file and show me a progress bar: \`<URL>\`.” When the expected size is known, the skill tells the agent to start the download and hook up `progress watch`. The watcher follows the output file as bytes arrive and shows how much has transferred and how fast. It works with `curl` and other downloaders that write to disk.

![A curl download running in Codex CLI shell mode while the progress viewer tracks it](docs/media/download-demo.gif)

## Commands

The skill calls these commands for agent-driven work. You can also use them directly from a shell.

| Command | What it does |
|---|---|
| `progress set ID LABEL [--value N] [--max M] [--text T]` | Create or update a bar. Start a new task without `--value` for a spinner. |
| `progress done ID [LABEL]` / `progress fail ID [LABEL]` | Mark a task complete or failed. |
| `progress rm ID` | Remove a task immediately. |
| `progress watch ID LABEL PATH TOTAL_BYTES [--pid PID]` | Follow the size of a file or directory. |
| `progress run ID LABEL -- CMD [ARG ...]` | Run a command, pass through its output, and read progress from tqdm, percentages, or fractions. |
| `progress view [--once]` | Show live bars or print a single snapshot. |
| `progress where` | Print the detected agent and state directory. |

## Where progress lives

The helper detects the agent from its parent processes or environment and writes one JSON file per task. Codex uses a private per-user directory under the system temporary directory, which works with its default writable sandbox. Most other agents use `progress/` in their config directory. If detection fails, the helper uses `~/.progress-band`.

Run `progress where` to see the state location. Use `PROGRESS_BAND_AGENT` to force the agent, or set `PROGRESS_BAND_DIR` for both the helper and renderer to choose a custom directory.

Finished and failed tasks expire after 20 seconds. Running tasks expire after 30 minutes without an update. The helper prunes expired files when it updates a task, and the standalone viewer also prunes the writable directories it watches. Native renderers show up to four bars, and the standalone viewer shows up to eight.

## Verification

Pi, Claude Code, and opencode 1.19.6 have been tested in live sessions. For Codex CLI, skill discovery and the split-pane display were verified separately: Codex CLI 0.177.4 listed the installed skill, and progress written from a Codex tool shell appeared in the viewer.

Gemini CLI and Cursor have detection smoke tests. Live agent integration for those two remains unverified. The opencode plugin targets the 1.x TUI API.
