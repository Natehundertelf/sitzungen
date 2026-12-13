import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'sitzungen',
  component: 'Pane',
  requestId: 'sitzungen',
  props: {
    title: 'Sitzungen',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const ROWS = [
  { sessionId: 'local_a', title: 'Vibe Game', cwd: '/Users/x/game', isArchived: false, isRunning: true, lastActivityAt: new Date().toISOString(), group: null },
  { sessionId: 'local_b', title: 'Alte Sitzung', cwd: '/Users/x/notes', isArchived: false, isRunning: false, lastActivityAt: '2026-12-01T10:00:00.000Z', group: { id: 'g', name: 'Projekt-Manager' } },
  { sessionId: 'local_c', title: 'Archiviert', cwd: '/x', isArchived: true, isRunning: false, lastActivityAt: '2026-12-01T10:00:00.000Z' },
]

test('das Panel zeigt laufende und bereite Sitzungen', async ($, on) => {
  on('command.register', () => ({ value: { command: 'sitzungen' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: JSON.stringify(ROWS) }], isError: false } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    await ui.press({ key: 'neu' })
    expect((await ui.find({ type: 'Text', text: /1 laufen · 1 bereit/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Vibe Game/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Projekt-Manager/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Archiviert/ }))).toBeUndefined()
    await ui.unmount()
  }
})

test('ein Fehler der App wird im Panel gezeigt', async ($, on) => {
  on('command.register', () => ({ value: { command: 'sitzungen' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: 'server down' }], isError: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'neu' })
  expect((await ui.find({ type: 'Text', text: /server down/ }))).toBeDefined()
  await ui.unmount()
})
