# Release notes

## v0.2.1

- Added opt-in quiet mode for agent-run commands. Still Running keeps the bar visible, saves full output to a temporary log, and reports the exit status, log path, and a short excerpt on failure.
- Reduced inline updates to roughly 10% milestones. Agents can keep project defaults such as `pytest -q` and use indeterminate progress when a command reports no intermediate measurements.
- Added a Context consumption section to the README.

## v0.2.0

- Added native Windows support for the bundled helper, with PowerShell instructions for agents and the Codex viewer.
- Added installation from Git for Codex CLI, Claude Code, Pi, OpenCode 1.x, and Gemini CLI. Cursor loads Still Running from its local plugin directory.
- Gemini CLI and Cursor show progress inline in the agent’s command output.
- Added automatic cleanup of expired task files and two demos recorded from real Codex requests.
