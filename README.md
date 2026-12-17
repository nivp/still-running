# Still Running

Live terminal progress bars for coding agents. Follow downloads, commands that report progress, and tasks that advance in steps.

![Still Running terminal viewer showing a download at 56% and a completed test run](docs/media/progress-view.png)

## Installation

You’ll need Python 3 on Linux or macOS and access to this GitHub repository.

[Codex CLI](#codex-cli) · [Claude Code](#claude-code) · [Pi](#pi) · [opencode](#opencode-1x) · [Gemini CLI](#gemini-cli) · [Cursor](#cursor)

### Codex CLI

Add the marketplace and install Still Running from your terminal.

```sh
codex plugin marketplace add git@github.com:nivp/still-running.git
codex plugin add still-running@still-running --json
```

Start a new Codex session. In a second pane, run `"<installedPath>/bin/progress" view`, replacing `<installedPath>` with the path printed by the install command.

### Claude Code

Use a Claude Code build with `ui.render` and `AbovePrompt` support. Add the marketplace and install the plugin from your terminal.

```sh
claude plugin marketplace add git@github.com:nivp/still-running.git
claude plugin install progress-band@progress-band
```

Start a new Claude Code session. Bars appear above the prompt.

### Pi

Install the package directly from Git. Pi loads the bundled skill and extension together.

```sh
pi install git:git@github.com:nivp/still-running.git
```

Start a new Pi session. Bars appear above the editor.

### opencode 1.x

Install directly from Git with OpenCode 1.19.6 or later in the 1.x series. OpenCode registers the skill and TUI plugin together.

```sh
opencode plugin 'progress-band@git+ssh://git@github.com/nivp/still-running.git' --global
```

Restart OpenCode. Bars appear at the bottom of the terminal UI.

### Gemini CLI

Install the extension directly from Git. Gemini CLI loads the bundled skill when you start a new session.

```sh
gemini extensions install git@github.com:nivp/still-running.git
```

Start a new Gemini session. The skill tells the agent to show progress in the running command’s output.

### Cursor

Clone Still Running once and keep the checkout in place.

```sh
git clone git@github.com:nivp/still-running.git
```

From the project where you want to use progress bars, run the bundled installer. Substitute the path to your Still Running checkout.

```sh
/path/to/still-running/bin/progress install cursor --project
```

Start a new Cursor agent session. The project rule tells the agent to show progress in the running command’s output.

## Try it

Ask your agent to do a task with measurable progress. The installed skill tells the agent when to call `progress` and how to keep the bar updated. In Gemini CLI and Cursor, the updates appear in command output. For Codex CLI, start the split-pane viewer from its setup section.

For downloads, try “Download this file and show me a progress bar: `<URL>`.” When the expected size is known, the skill tells the agent to start the download and use `progress watch` to show bytes transferred and transfer speed.

### Download a file

![A user types a download request in Codex, then the split-pane progress viewer tracks the download through completion](docs/media/request-demo.gif)

### Track a batch command

![Codex uses progress run to verify 24 file checksums and show the completed count](docs/media/checksum-demo.gif)

## Commands

The skill calls these commands for agent-driven work. To run them yourself, use `bin/progress` from the installed plugin directory or the checkout.

Pass `--inline` before `set`, `done`, `fail`, `watch`, or `run` to print progress in the current command output.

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

Inline progress goes straight to command output. For a renderer, the helper detects the agent and writes one JSON file per task. Codex uses a private per-user directory under the system temporary directory, which works with its default writable sandbox. Other agents use `progress/` in their config directory. If detection fails, the helper uses `~/.progress-band`.

Run `./bin/progress where` from the checkout to see the state location. Use `PROGRESS_BAND_AGENT` to force the agent, or set `PROGRESS_BAND_DIR` for both the helper and renderer to choose a custom directory.

Finished and failed tasks expire after 20 seconds. Running tasks expire after 30 minutes without an update. The helper prunes expired files when it updates a task, and the standalone viewer also prunes the writable directories it watches. Native renderers show up to four bars, and the standalone viewer shows up to eight.

## Verification

Pi, Claude Code, and opencode 1.19.6 have been tested in live sessions. In the demo, Codex CLI 0.177.4 discovered the installed skill and used it to track a download through completion in the split-pane viewer.

Gemini CLI 0.74.0 installed the extension, listed the bundled skill, and ran the bundled viewer. A live Gemini agent turn and live Cursor integration remain unverified. The opencode plugin targets the 1.x TUI API.
