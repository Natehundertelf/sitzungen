import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Sitzung, Stand } from '../types'

const PANE = 'sitzungen'
const TITLE = 'Sitzungen'
const EVERY_MS = 15_000

const stand = atom({ plugin: 'sitzungen', key: 'stand' } as const, { list: [], fetchedAt: 0 } as Stand, {
  shape: 'stand-1',
})

type Raw = {
  sessionId: string
  title?: string
  cwd?: string
  isArchived?: boolean
  isRunning?: boolean
  lastActivityAt?: string
  group?: { name?: string } | null
}

export function parse(text: string): Sitzung[] {
  const rows = JSON.parse(text) as Raw[]
  return rows
    .filter(r => !r.isArchived)
    .map(r => ({
      id: r.sessionId,
      title: r.title || '(ohne Titel)',
      folder: (r.cwd ?? '').split('/').filter(Boolean).pop() ?? '',
      isRunning: r.isRunning === true,
      lastActivityAt: r.lastActivityAt ?? '',
      ...(r.group?.name ? { group: r.group.name } : {}),
    }))
}

export function age(iso: string, now: number): string {
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return ''
  const min = Math.max(0, Math.round((now - t) / 60_000))
  if (min < 1) return 'gerade'
  if (min < 60) return `${min} Min`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} Std`
  return `${Math.round(h / 24)} T`
}

async function refresh($: EngineInterface) {
  try {
    const res = await $.mcp.call('ccd_session_mgmt', 'list_sessions', { limit: 60 })
    const block = res.content.find(c => c.type === 'text') as { text?: string } | undefined
    if (res.isError || !block?.text) throw new Error(block?.text ?? 'keine Antwort')
    const list = parse(block.text)
    await update($, stand, () => ({ list, fetchedAt: Date.now() }))
    const running = list.filter(s => s.isRunning).length
    $.ui.status(running ? `${running} Sitzung${running === 1 ? '' : 'en'} laufen` : undefined)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    await update($, stand, s => ({ ...s, fetchedAt: Date.now(), error: msg.slice(0, 200) }))
  }
}


export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sitzungen', description: 'Panel mit allen Sitzungen öffnen' })
    void $.ui.open({ id: PANE, title: TITLE })
    void refresh($)
    $.clock.every(EVERY_MS, () => void refresh($))
    return next(e)
  })

  on('command.run', { command: 'sitzungen' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    await refresh($)
    return { text: 'Sitzungs-Panel geöffnet.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const s = await read($, stand)
    const now = Date.now()
    const list = [...s.list].sort(
      (a, b) => Number(b.isRunning) - Number(a.isRunning) || b.lastActivityAt.localeCompare(a.lastActivityAt),
    )
    const running = list.filter(x => x.isRunning).length

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" justifyContent="space-between">
          <Text dimColor>
            {running} laufen · {list.length - running} bereit
          </Text>
          <Button key="neu" onPress={() => void refresh($)}>
            Aktualisieren
          </Button>
        </Box>
        {s.error && <Text color="red">Fehler: {s.error}</Text>}
        {s.fetchedAt === 0 && !s.error && <Text dimColor>Lade…</Text>}
        {list.map(x => (
          <Box key={x.id} flexDirection="column">
            <Text>
              <Text color={x.isRunning ? 'green' : undefined} dimColor={!x.isRunning}>
                {x.isRunning ? '● ' : '○ '}
              </Text>
              <Text weight={x.isRunning ? 'semibold' : 'regular'}>{x.title}</Text>
            </Text>
            <Text dimColor size="footnote">
              {'   '}
              {x.isRunning ? 'läuft' : 'bereit'} · {age(x.lastActivityAt, now)} · {x.group ?? x.folder}
            </Text>
          </Box>
        ))}
      </Box>
    )
  })
}
