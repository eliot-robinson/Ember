export type MoodKind =
  | 'idle'
  | 'thinking'
  | 'reading'
  | 'writing'
  | 'running'
  | 'asking'
  | 'done'
  | 'oops'
  | 'sleeping'
  | 'petted'
export type Mood = { kind: MoodKind; label: string }

declare module 'claude-code' {
  interface PluginState {
    ember: { mood: Mood; hidden: boolean }
  }
}
