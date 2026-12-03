import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import type { Mood } from '../types'
import { SPRITE_HEIGHT, SPRITE_WIDTH, sprite } from './scene'

const ORANGE = '#d97757'

// The terminal look: light words on the window's own grey.
const INK = '#e4e4e4'
const GROUND = '#191919'
const USER_BLOCK = '#2c2c2c'
const RED = '#e0604f'
const GREEN = '#8fbf6a'
const YELLOW = '#e2a73e'

// The conversation's rows only: no colours and no backdrop, so the window keeps
// Claude's own background.
const STYLED: ThemeSetArgs = {
  style: {
    // The font alone: sizes, spacing and indents stay Claude's own.
    Text: { fontFamily: ['mono'] },
    Heading: { fontFamily: ['mono'], color: ORANGE },
    // A square block with an orange prompt mark. The mark sits in the drawing's
    // top-left corner, which never stretches.
    UserMessage: {
      backgroundColor: USER_BLOCK,
      color: INK,
      radius: 0,
      paddingLeft: 30,
      paddingRight: 14,
      paddingY: 8,
      shadow: 'none',
      fill: {
        vector: {
          viewBox: 60,
          slice: [26, 4, 4, 28],
          paths: [
            { d: 'M0 0H60V60H0Z', color: USER_BLOCK },
            { d: 'M12 13.5L13.5 12L20 18L13.5 24L12 22.5L17 18Z', color: ORANGE },
          ],
        },
      },
    },
    // Plain words behind a round orange bullet, drawn the same way.
    // The background sits under the words so orange headings aren't judged against
    // the bullet. It's a named colour, and there's no text colour, because a raw
    // background here cost links their blue. In this app
    // surface-0 is darker than the window and surface-2 lighter.
    AssistantMessage: {
      backgroundColor: 'surface-1',
      paddingLeft: 24,
      paddingRight: 0,
      paddingY: 4,
      shadow: 'none',
      fill: {
        vector: {
          viewBox: 60,
          slice: [20, 4, 4, 20],
          paths: [
            { d: 'M0 0H60V60H0Z', color: 'surface-1' },
            { d: 'M3 14A4 4 0 1 0 11 14A4 4 0 1 0 3 14Z', color: ORANGE },
          ],
        },
      },
    },
    ToolUse: { fontFamily: ['mono'], color: INK, backgroundColor: GROUND, radius: 0 },
  },
}

const IDLE: Mood = { kind: 'idle', label: '' }
const mood = atom({ plugin: 'ember', key: 'mood' } as const, IDLE)
const hidden = atom({ plugin: 'ember', key: 'hidden' } as const, false)
const READS = new Set(['Read', 'Grep', 'Glob', 'LS', 'NotebookRead'])
const WEB = new Set(['WebFetch', 'WebSearch'])
const WRITES = new Set(['Edit', 'MultiEdit', 'Write', 'NotebookEdit'])
const ASKS = new Set(['AskUserQuestion', 'ExitPlanMode'])

// The mark beside every tool row.
const ICON = '[✻]'

// Each kind of tool row gets its own colour.
function toolColor(tool: string, isErrored: boolean): string {
  if (isErrored) {
    return RED
  }
  if (READS.has(tool)) {
    return '#6fa8d6'
  }
  if (WEB.has(tool)) {
    return '#b08ad8'
  }
  if (WRITES.has(tool)) {
    return ORANGE
  }
  if (ASKS.has(tool)) {
    return YELLOW
  }
  if (tool === 'Bash') {
    return GREEN
  }

  return '#8a7d70'
}

function shortName(path: unknown): string {
  return typeof path === 'string' ? path.split('/').pop() ?? path : ''
}

function clip(text: string, n = 48): string {
  return text.length > n ? `${text.slice(0, n - 1)}…` : text
}

function moodForTool(e: Record<string, unknown> & { tool: string }): Mood {
  const file = shortName(e.file_path ?? e.notebook_path ?? e.path)

  if (READS.has(e.tool) || WEB.has(e.tool)) {
    const what = file || (typeof e.pattern === 'string' ? e.pattern : '') || (typeof e.query === 'string' ? e.query : '') || (typeof e.url === 'string' ? e.url : '')

    return { kind: 'reading', label: clip(`${WEB.has(e.tool) ? 'Searching' : 'Reading'} ${what}`.trim()) }
  }
  if (WRITES.has(e.tool)) {
    return { kind: 'writing', label: clip(`Editing ${file}`.trim()) }
  }
  if (ASKS.has(e.tool)) {
    return { kind: 'asking', label: 'Waiting for you' }
  }
  if (e.tool === 'Bash') {
    const what = typeof e.description === 'string' ? e.description : typeof e.command === 'string' ? e.command : ''

    return { kind: 'running', label: clip(`Running ${what}`.trim()) }
  }

  return { kind: 'running', label: clip(`Using ${e.tool}`) }
}

// How long he stays idle before dozing off.
const DOZE_MS = 3 * 60 * 1000

let settle: Timer | undefined
let doze: Timer | undefined
let petting: Timer | undefined
let beforePet: Mood = IDLE

function startDoze($: EngineInterface): void {
  doze?.cancel()
  doze = $.clock.after(DOZE_MS, () => {
    void update($, mood, (now): Mood => (now.kind === 'idle' ? { kind: 'sleeping', label: '' } : now)).catch(() => undefined)
  })
}

// Set a mood; done and oops fall back to idle after a few seconds, and idle
// drifts off to sleep after a few minutes.
async function feel($: EngineInterface, next: Mood): Promise<void> {
  // Never let the helper hold up a prompt or a tool.
  try {
    settle?.cancel()
    settle = undefined
    doze?.cancel()
    doze = undefined
    petting?.cancel()
    petting = undefined
    await update($, mood, () => next)

    if (next.kind === 'done' || next.kind === 'oops') {
      settle = $.clock.after(next.kind === 'done' ? 5000 : 7000, () => {
        void update($, mood, () => IDLE).catch(() => undefined)
        startDoze($)
      })
    } else if (next.kind === 'idle') {
      startDoze($)
    }
  } catch (error) {
    $.ui.log(`ember: ${String(error)}`)
  }
}

// A pet: hearts for a moment, then back to whatever he was doing.
async function pet($: EngineInterface): Promise<void> {
  const now = await read($, mood)

  if (now.kind !== 'petted') {
    beforePet = now.kind === 'sleeping' ? IDLE : now
  }
  petting?.cancel()
  await update($, mood, () => ({ kind: 'petted', label: '' }))
  petting = $.clock.after(2600, () => {
    petting = undefined
    void feel($, beforePet)
  })
}

async function setHidden($: EngineInterface, value: boolean): Promise<void> {
  await update($, hidden, () => value)
  await $.store.set('hidden', value)
}

async function dress($: EngineInterface): Promise<void> {
  try {
    await $.theme.set(STYLED)
  } catch (error) {
    // A build that can't restyle rows: Ember still works without it.
    $.ui.log(String(error))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await dress($)
    const wasHidden = (await $.store.get('hidden')) === true
    await update($, hidden, () => wasHidden)
    await feel($, IDLE)

    await $.command.register({
      name: 'ember',
      description: 'Ember the helper: /ember off hides him, /ember on brings him back, /ember pet pets him',
    })

    return next(e)
  })

  on('command.run', { command: 'ember' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === 'off' || arg === 'hide') {
      await setHidden($, true)

      return { text: 'Ember is tucked away. /ember on brings him back.' }
    }
    if (arg === 'on' || arg === 'show') {
      // Another theme may have replaced the look, so this puts it back.
      await dress($)
      await setHidden($, false)
      await feel($, IDLE)

      return { text: 'Ember is back in his spot.' }
    }
    if (arg === 'pet') {
      if (await read($, hidden)) {
        return { text: 'Ember is hidden right now. /ember on brings him back.' }
      }
      await pet($)

      return { text: 'Ember liked that.' }
    }
    const isHidden = await read($, hidden)
    await setHidden($, !isHidden)

    return { text: isHidden ? 'Ember is back in his spot.' : 'Ember is tucked away. /ember on brings him back.' }
  })

  on('prompt.submit', async ($, e, next) => {
    await feel($, { kind: 'thinking', label: 'Thinking…' })

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId === undefined) {
      await feel($, moodForTool(e as unknown as Record<string, unknown> & { tool: string }))
    }
    const result = await next(e)

    if (e.agentId === undefined) {
      await feel($, { kind: 'thinking', label: 'Thinking…' })
    }

    return result
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) {
      return next(e)
    }
    if (e.reason === 'answer') {
      await feel($, { kind: 'done', label: 'Done' })
    } else if (e.reason === 'aborted') {
      await feel($, IDLE)
    } else {
      await feel($, { kind: 'oops', label: 'Something went wrong' })
    }

    return next(e)
  })

  // A coloured icon beside each tool row, by kind of work. The app draws the row
  // itself, so its height stays the app's own.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const row = await next(e)
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1}>
        <Box flexShrink={0}>
          <Text mono color={toolColor(e.props.tool, e.props.isErrored)}>{ICON}</Text>
        </Box>
        <Box flexGrow={1}>{row}</Box>
      </Box>
    )
  })

  // A run of calls folded into one line gets the icon too: red when one failed,
  // else the colour of its latest call.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    const last = e.props.calls[e.props.calls.length - 1]

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.isExpanded || last === undefined) {
      return next(e)
    }
    const row = await next(e)
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1}>
        <Box flexShrink={0}>
          <Text mono color={toolColor(last.tool, e.props.calls.some(call => call.isErrored))}>{ICON}</Text>
        </Box>
        <Box flexGrow={1}>{row}</Box>
      </Box>
    )
  })

  // Ember beside Claude's own working line. The app draws the line
  // itself (its words, the time), so nothing is said twice.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const line = await next(e)

    if (await read($, hidden)) {
      return line
    }
    const now = await read($, mood)
    const { Box, Svg } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1} alignItems="center">
        <Box flexShrink={0}>
          <Svg source={sprite(now.kind)} width={SPRITE_WIDTH} height={SPRITE_HEIGHT} alt={`Ember, a small orange pixel helper: ${now.kind}`} />
        </Box>
        <Box flexGrow={1}>{line}</Box>
      </Box>
    )
  })
}
