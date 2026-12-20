// progress-band for Pi: draws live progress bars in a widget above the editor.
// Reads task files from the current Pi session.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

type Task = {
  id: string;
  label: string;
  value?: number;
  max?: number;
  valueText?: string;
  status: "running" | "done" | "failed";
  updated: number;
};

const MAX_ROWS = 4;
const DONE_LINGER_S = 20;
const STALE_RUNNING_S = 30 * 60;
const BAR_WIDTH = 24;

const agentDir = process.env.PI_CODING_AGENT_DIR || path.join(os.homedir(), ".pi", "agent");
const stateDir = path.resolve(process.env.PROGRESS_BAND_DIR || path.join(agentDir, "progress"));

function load(dir: string): Task[] {
  const now = Date.now() / 1000;
  const found: Task[] = [];
  let names: string[];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return [];
  }
  for (const n of names) {
    if (!n.endsWith(".json")) continue;
    try {
      const t = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")) as Task;
      if (typeof t?.id !== "string" || typeof t.label !== "string" || !Number.isFinite(t.updated)) continue;
      const age = now - t.updated;
      if (t.status === "running" ? age > STALE_RUNNING_S : age > DONE_LINGER_S) continue;
      found.push(t);
    } catch {
      // half-written or malformed: skip until the next poll
    }
  }
  return found.sort((a, b) => a.id.localeCompare(b.id));
}

function bar(t: Task, tick: number): string {
  let v = t.value;
  let m = t.max;
  if (t.status === "done" || (t.status === "failed" && v === undefined)) v = m = m ?? 1;
  if (v === undefined || !m) {
    const pos = tick % (BAR_WIDTH - 3);
    return "░".repeat(pos) + "███" + "░".repeat(BAR_WIDTH - 3 - pos);
  }
  const f = Math.max(0, Math.min(1, v / m));
  const n = Math.round(f * BAR_WIDTH);
  return "█".repeat(n) + "░".repeat(BAR_WIDTH - n) + ` ${String(Math.floor(f * 100)).padStart(3)}%`;
}

export default function progressBand(pi: ExtensionAPI) {
  let timer: ReturnType<typeof setInterval> | undefined;
  let last: string | undefined;
  let tick = 0;

  pi.on("session_start", (_event, ctx) => {
    const session = ctx.sessionManager.getSessionId();
    const directory = path.join(stateDir, `session-${session}`);
    process.env.PROGRESS_BAND_PI_DIR = directory;
    if (!ctx.hasUI) return;
    const theme = ctx.ui.theme;

    const draw = () => {
      tick++;
      const tasks = load(directory);
      const lines = tasks.slice(0, MAX_ROWS).map((t) => {
        const mark = t.status === "done" ? " ✓" : t.status === "failed" ? " ✗ failed" : "";
        const color = t.status === "failed" ? "error" : t.status === "done" ? "success" : "accent";
        const text = t.status === "running" && t.valueText ? theme.fg("dim", ` ${t.valueText}`) : "";
        return `${t.label}${mark} ${theme.fg(color, bar(t, tick))}${text}`;
      });
      if (tasks.length > MAX_ROWS) lines.push(theme.fg("dim", `+${tasks.length - MAX_ROWS} more tasks`));
      const key = lines.join("\n");
      if (key === last) return;
      last = key;
      ctx.ui.setWidget("progress-band", lines.length ? lines : undefined);
    };

    if (timer) clearInterval(timer);
    last = undefined;
    timer = setInterval(draw, 1000);
    timer.unref?.();
    draw();
  });

  pi.on("session_shutdown", () => {
    if (timer) clearInterval(timer);
    timer = undefined;
    delete process.env.PROGRESS_BAND_PI_DIR;
  });
}
