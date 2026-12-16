export type Task = {
  id: string
  label: string
  value?: number
  max?: number
  valueText?: string
  status: 'running' | 'done' | 'failed'
  updated: number
}

declare module 'claude-code' {
  interface PluginState {
    'progress-band': { tasks: Task[] }
  }
}
