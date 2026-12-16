# Still Running

Live terminal progress bars for coding agents. Follow downloads, commands that report progress, and tasks that advance in steps.

![Still Running terminal viewer showing a download at 56% and a completed test run](docs/media/progress-view.png)

## Installation

You’ll need Python 3 on Linux or macOS and SSH access to this repository. Clone it once, then follow the steps for your agent.

```sh
git clone git@github.com:nivp/still-running.git
cd still-running
```

The installer links the helper at `~/.local/bin/progress`. The setup commands and agent skill use that path directly. Keep the checkout in place so the links continue to work.

[Codex CLI](#codex-cli) · [Claude Code](#claude-code) · [Pi](#pi) · [opencode](#opencode-1x) · [Gemini CLI](#gemini-cli) · [Cursor](#cursor)

### Codex CLI

Install the helper and skill from the checkout.

```sh
./bin/progress install codex
```

Start a new Codex session and run `~/.local/bin/progress view` in a second terminal pane.

### Claude Code

Use a Claude Code build with `ui.render` and `AbovePrompt` support. Install the helper and load the plugin from the checkout.

```sh
./bin/progress install claude
claude --plugin-dir "$PWD"
```

Bars appear above the prompt.

### Pi

Install the helper, skill, and Pi extension from the checkout.

```sh
./bin/progress install pi
```

Start a new Pi session. Bars appear above the editor.

### opencode 1.x

Install the helper and skill, and register the TUI plugin from the checkout.

```sh
./bin/progress install opencode
```

Restart opencode. Bars appear at the bottom of the terminal UI.

### Gemini CLI

Install the helper and skill from the checkout.

```sh
./bin/progress install gemini
```

Start a new Gemini session and run `~/.local/bin/progress view` in a second terminal pane.

### Cursor

Install the helper once from the checkout.

```sh
./bin/progress install cursor
```

In each project where you want the agent to use progress bars, add the project rule.

```sh
~/.local/bin/progress install cursor --project
```

Start a new Cursor agent session and run `~/.local/bin/progress view` in a second terminal pane.

## Try it

For an agent that uses the standalone viewer, run `~/.local/bin/progress view` in a second terminal pane. Then ask your agent to do a task with measurable progress. The installed skill tells the agent when to call `progress` and how to keep the bar updated.

For downloads, try “Download this file and show me a progress bar: `<URL>`.” When the expected size is known, the skill tells the agent to start the download and use `progress watch` to show bytes transferred and transfer speed.

### Download a file

![A user types a download request in Codex, then the split-pane progress viewer tracks the download through completion](docs/media/request-demo.gif)

### Track a batch command

![Codex uses progress run to verify 24 file checksums and show the completed count](docs/media/checksum-demo.gif)

## Commands

The skill calls these commands for agent-driven work. To run them yourself, use `~/.local/bin/progress` as the command, or `./bin/progress` from the checkout.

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

Run `~/.local/bin/progress where` to see the state location. Use `PROGRESS_BAND_AGENT` to force the agent, or set `PROGRESS_BAND_DIR` for both the helper and renderer to choose a custom directory.

Finished and failed tasks expire after 20 seconds. Running tasks expire after 30 minutes without an update. The helper prunes expired files when it updates a task, and the standalone viewer also prunes the writable directories it watches. Native renderers show up to four bars, and the standalone viewer shows up to eight.

## Verification

Pi, Claude Code, and opencode 1.19.6 have been tested in live sessions. In the demo, Codex CLI 0.177.4 discovered the installed skill and used it to track a download through completion in the split-pane viewer.

Gemini CLI and Cursor have detection smoke tests. Live agent integration for those two remains unverified. The opencode plugin targets the 1.x TUI API.
