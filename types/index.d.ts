export type Sitzung = {
  id: string
  title: string
  folder: string
  isRunning: boolean
  lastActivityAt: string
  group?: string
}

export type Stand = { list: Sitzung[]; fetchedAt: number; error?: string }

declare module 'claude-code' {
  interface PluginState {
    sitzungen: { stand: Shaped<Stand> }
  }
}
