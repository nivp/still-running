# Release notes

## v0.2.4

- Codex CLI now shows progress in the agent’s command output. After installation, ask Codex to do a task as usual.

## v0.2.3

- Codex CLI, Pi, and OpenCode now keep progress per session. Sessions in the same project can reuse task IDs independently, as they already can in Claude Code.
- To attach the Codex viewer to a session from a separate pane, pass `--session <id>` using the ID shown by `/status`.

## v0.2.2

- Claude Code gives each session its own progress bar, including sessions running in the same project. Tasks with the same ID can run independently.
- Claude Code stores progress under the project’s `.claude/progress/` directory and switches to a fresh session’s progress after `/clear`.

## v0.2.1

- Added opt-in quiet mode for agent-run commands. Still Running keeps the bar visible, saves full output to a temporary log, and reports the exit status, log path, and a short excerpt on failure.
- Reduced inline updates to roughly 10% milestones. Agents can keep project defaults such as `pytest -q` and use indeterminate progress when a command reports no intermediate measurements.
- Added a Context consumption section to the README.

## v0.2.0

- Added native Windows support for the bundled helper, with PowerShell instructions for agents and the Codex viewer.
- Added installation from Git for Codex CLI, Claude Code, Pi, OpenCode 1.x, and Gemini CLI. Cursor loads Still Running from its local plugin directory.
- Gemini CLI and Cursor show progress inline in the agent’s command output.
- Added automatic cleanup of expired task files and two demos recorded from real Codex requests.
