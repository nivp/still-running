---
name: progress-band
description: Show live progress bars to the user for long-running work (model/file downloads, tqdm or pip/pytest-style jobs, server startup, multi-step tasks). Use whenever you start a background command or task expected to take more than ~20 seconds and its progress can be measured.
---

# Progress band

The `progress` helper displays measurable work as it runs. Use inline command output in Codex CLI, Gemini CLI, and Cursor. In hosts with a separate renderer, the helper records task state for that renderer to display.

Use the `bin/progress` shipped with this skill. Resolve this `SKILL.md` to its real path, following any installation symlink. From its directory (`skills/progress-band`), go up two levels to the plugin or checkout root, then find `bin/progress`. Use an explicit helper path from the project rule if one is supplied. In the examples below, set `progress_cli` to that absolute path in the shell where you run the command. The helper detects the agent and chooses the state directory. `"$progress_cli" where` shows what it detected.

On Windows, invoke the helper with `py -3 $progressCli` in PowerShell, or `python $progressCli` if only `python` is installed. Use the absolute path to `bin\progress` for `$progressCli`. Use this invocation for each example below. If `where` reports the wrong agent because it is running through Node, set `$env:PROGRESS_BAND_AGENT` to the host’s name (`claude`, `codex`, `gemini`, `opencode`, `cursor`, or `pi`) in the agent’s shell call.

## Pick the pattern

In **Codex CLI, Gemini CLI, and Cursor**, prefix each `set`, `done`, `fail`, `watch`, or `run` command below with `--inline` after the helper path, for example `"$progress_cli" --inline run train "Training" -- python train.py`. Keep the shell tool call in the foreground so updates appear as it runs. For a download, start the downloader in the background within that call, run `"$progress_cli" --inline watch` in the foreground with its PID and expected byte count, then `wait` for the downloader to check its exit status. The agent runs these commands as part of the task.

1. **Download or anything that grows on disk** — start the real job in the background, then watch its output path with the expected total bytes:
   ```bash
   (nohup hf download ORG/MODEL --local-dir models/x > dl.log 2>&1 & echo $! > dl.pid)
   "$progress_cli" watch dl "Downloading MODEL" models/x 46880000000 --pid "$(cat dl.pid)"
   ```
   Get the total from the Hub API (sum of siblings sizes) or a size listing. The watcher marks done when the size is reached, failed if the PID dies early.
   In PowerShell, start the downloader with `Start-Process -PassThru`, pass the returned process’s `.Id` to `watch`, then use `.WaitForExit()` and check `.ExitCode`.
2. **Command that prints progress (tqdm, "45%", "3/10")** — wrap it and keep its usual output flags. Choose `--quiet` when you only need a short result. The helper keeps the bar active, saves full output to a temporary log, and reports the exit status, log path, and a short tail on failure. Read the log if you need more detail. Use `--log FILE` if you need to choose the path.
   ```bash
   "$progress_cli" run train "Training" --quiet -- python train.py
   ```
   Keep the project’s normal flags, including `pytest -q` when appropriate. If quiet output contains no intermediate measurements, use the wrapper’s indeterminate bar or report milestones you can measure independently.
3. **Steps you drive yourself** — update at milestones:
   ```bash
   "$progress_cli" set build "Building" --value 2 --max 5 --text "step 2 of 5"
   "$progress_cli" done build
   ```
   Omit `--value` for an indeterminate spinner (e.g. server warming up); finish with `progress done ID` or `progress fail ID`.

## Rules
- Use a stable short ID per task and reuse it for updates. Native renderers show up to four bars, and the terminal viewer shows up to eight.
- Always finish with `done`/`fail` (the `watch` and `run` modes do it for you); with a separate renderer, use `progress rm ID` to clear one early.
- Let the renderer show progress. Report the final result in chat and use the exit status and diagnostics to decide what to do next.
- Skip it for quick commands (<20s).
