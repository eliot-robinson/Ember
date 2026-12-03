import { expect, test } from 'claude-code/testing'

test('Ember stands beside the working line, and /ember hides him', async ($, on) => {
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('command.register', () => ({ value: { command: 'ember' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.after', () => ({ value: { cancel: () => undefined } }))
  const kept = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: kept.get(e.key) }))
  on('store.set', (_, e) => {
    kept.set(e.key, e.value)
    return { value: undefined }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const drawn = async () => {
    const ui = await $.ui.mount({ plugin: 'ember', component: 'Spinner', requestId: 'spinner', surface: 'desktop', props: { word: 'Thinking', message: null, suffix: '…', mode: 'thinking' } } as never)
    const svg = await ui.find({ type: 'Svg' })
    await ui.unmount()
    return String(svg?.props.source ?? '')
  }

  expect((await drawn()).includes('class="eyes"')).toBe(true)
  await $.command.run({ command: 'ember', args: 'off' } as never)
  expect((await drawn()).includes('class="eyes"')).toBe(false)
  await $.command.run({ command: 'ember', args: 'on' } as never)
  expect((await drawn()).includes('class="eyes"')).toBe(true)
})

test('tool rows and folded runs carry an icon coloured by kind', async ($) => {
  const call = { tool_use_id: 'c1', tool: 'Read', input: { file_path: '/a/notes.md' }, isRunning: false, isErrored: false, isInterrupted: false }
  const row = await $.ui.mount({ plugin: 'ember', component: 'ToolUse', requestId: 'c1', surface: 'desktop', props: call } as never)
  expect((await row.find({ type: 'Text', text: /✻/ }))?.props.color).toBe('#6fa8d6')
  await row.unmount()

  const group = await $.ui.mount({
    plugin: 'ember',
    component: 'ToolGroup',
    requestId: 'g1',
    surface: 'desktop',
    props: { calls: [call, { ...call, tool_use_id: 'c2', tool: 'Bash', input: { command: 'ls' } }], isActive: false, isExpanded: false },
  } as never)
  expect((await group.find({ type: 'Text', text: /✻/ }))?.props.color).toBe('#8fbf6a')
  await group.unmount()
})
