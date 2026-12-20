# Still Running

Live terminal progress bars for coding agents. Follow downloads, commands that report progress, and tasks that advance in steps.

![Still Running terminal viewer showing a download at 56% and a completed test run](docs/media/progress-view.png)

## Contents

- [Try it](#try-it)
  - [Download a file](#download-a-file)
  - [Track a batch command](#track-a-batch-command)
- [Installation](#installation)
- [Context consumption](#context-consumption)
- [Where progress lives](#where-progress-lives)
- [Verification](#verification)

## Try it

Ask your agent to do a task with measurable progress. The [bundled skill](skills/progress-band/SKILL.md) tells the agent when to show a bar and how to keep it updated. In Gemini CLI and Cursor, updates appear in the agent’s command output. For Codex CLI, start the viewer from its setup section.

For downloads, try “Download this file and show me a progress bar: `<URL>`.” With a known file size, the skill lets the agent show bytes transferred and transfer speed.

### Download a file

![A user types a download request in Codex, then the split-pane progress viewer tracks the download through completion](docs/media/request-demo.gif)

### Track a batch command

![A user asks Codex to run the tests. Codex discovers pytest and shows a live progress bar.](docs/media/test-demo.gif)

## Installation

You’ll need Python 3 on Windows, Linux, or macOS and access to this GitHub repository. Run the installation commands in your usual terminal, including PowerShell on Windows.

[Codex CLI](#codex-cli) · [Claude Code](#claude-code) · [Pi](#pi) · [opencode](#opencode-1x) · [Gemini CLI](#gemini-cli) · [Cursor](#cursor)

### Codex CLI

Add the marketplace and install Still Running from your terminal.

```sh
codex plugin marketplace add git@github.com:nivp/still-running.git
codex plugin add still-running@still-running --json
```

Start a new Codex session and copy its session ID from `/status`. In a second pane, run the viewer with that ID and the path printed as `installedPath` by the install command.

On Linux and macOS:

```sh
"<installedPath>/bin/progress" view --session "<session-id>"
```

On Windows, run the bundled viewer through Python from PowerShell.

```powershell
py -3 '<installedPath>\bin\progress' view --session '<session-id>'
```

If your Python installation provides `python` instead of `py`, use `python '<installedPath>\bin\progress' view --session '<session-id>'`.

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

Install Still Running into Cursor’s local plugin directory.

```sh
git clone git@github.com:nivp/still-running.git "$HOME/.cursor/plugins/local/still-running"
```

Restart Cursor or start a new Cursor CLI session. The bundled skill shows progress in the agent’s command output.

## Context consumption

The skill tells the agent how to track progress while a command runs, so the agent can focus on the result. For noisy commands, the agent can choose `--quiet`. Still Running keeps the progress bar visible, saves the full output to a temporary log, and gives the agent the exit status and log path. On failure, it also shows a short excerpt from the end of the log.

The agent keeps the command’s usual flags, such as `pytest -q`. When a command reports percentages or counts, Still Running can show measured progress. When the total is unknown, it shows an indeterminate bar until the command finishes.

Gemini CLI and Cursor show progress in command output, so the wrapper limits those live updates to roughly 10% milestones and completion.

## Where progress lives

Gemini CLI and Cursor stream progress in command output without creating task files. Codex CLI, Claude Code, Pi, and OpenCode keep task files per session, even when sessions share a project. Codex uses a private temporary directory, Claude Code uses the project’s `.claude/progress/`, and Pi and OpenCode use `progress/` in their agent configuration directories. Standalone helper use outside an agent defaults to `~/.progress-band`.

File-backed bars expire 20 seconds after completion or failure, or after 30 minutes without an update while running. The helper prunes expired files on updates, and the standalone viewer prunes expired files in the writable directories it watches.

## Verification

Pi, Claude Code, and opencode 1.19.6 have been tested in live sessions. In the demo, Codex CLI 0.177.4 discovered the installed skill and used it to track a download through completion in the split-pane viewer.

Gemini CLI 0.74.0 installed the extension and listed the bundled skill. The installed helper passed an inline-output smoke test. A live Gemini agent turn and live Cursor integration remain unverified. The opencode plugin targets the 1.x TUI API.

Native Windows Python 3.10 passed smoke tests for the viewer, inline output, concurrent task updates, and file watching. The agent interfaces themselves have not been tested on Windows.
