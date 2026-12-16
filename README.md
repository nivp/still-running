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
| Codex CLI | Split pane | `progress install codex`. See the sandbox setup below. |
| Gemini CLI | Split pane | `progress install gemini`. |
| Cursor | Split pane | Run `progress install cursor --project` in the project to add a rule under `.cursor/rules/`. |

## Try it

Run `progress view` in a second terminal pane. From an agent or another shell, try:

```sh
progress set demo "Processing files" --value 1 --max 2
progress done demo
```

The demo shows a sample job running in Codex CLI shell mode (`!`) and its progress updating in a separate terminal pane.

![Codex CLI shell mode running a sample job while the progress viewer advances to 100%](docs/media/progress-demo.gif)

### Codex CLI sandbox setup

If Codex cannot write to `~/.codex/progress`, give it and the viewer the same writable directory. Start Codex in one pane:

```sh
progress_dir=$(mktemp -d /tmp/progress-band.XXXXXX)
printf '%s\n' "$progress_dir"
PROGRESS_BAND_DIR="$progress_dir" codex --sandbox workspace-write
```

In the viewer pane, substitute the path printed above:

```sh
PROGRESS_BAND_DIR=/tmp/progress-band.REPLACE_ME progress view
```

Ask Codex to run the two commands from **Try it**. The viewer should show 50% and then mark the task complete.

## Commands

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

The helper detects the agent from its parent processes or environment and writes one JSON file per task under that agent's config directory in `progress/`. When detection fails, it uses `~/.progress-band`. Use `PROGRESS_BAND_AGENT` to force the agent, or `PROGRESS_BAND_DIR` to choose the state directory directly. Pass the same directory to the renderer when using an override.

Finished and failed tasks expire after 20 seconds. Running tasks expire after 30 minutes without an update. The helper prunes expired files when it updates a task, and the standalone viewer also prunes the writable directories it watches. Native renderers show up to four bars, and the standalone viewer shows up to eight.

## Verification

Pi, Claude Code, and opencode 1.19.6 have been tested in live sessions. For Codex CLI, skill discovery and the split-pane display were verified separately: Codex CLI 0.177.4 listed the installed skill, and progress written from a Codex tool shell appeared in the viewer.

Gemini CLI and Cursor have detection smoke tests. Live agent integration for those two remains unverified. The opencode plugin targets the 1.x TUI API.
