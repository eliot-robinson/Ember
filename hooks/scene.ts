import type { MoodKind } from '../types'

// Ember, a flat pixel helper who changes pose with what Claude is doing. He is
// drawn by sprite(), beside Claude's working line; scene(), the window backdrop he used to
// stand in, is parked with the ladder climb and nothing draws it.

// Where he stands, in screen pixels: from the window's left edge (past the
// sidebar) and up from its bottom edge.
const LEFT = 330
const LIFT = 28

const P = 4 // one art pixel, in screen pixels

const COLORS: Record<string, string> = {
  H: '#ee9b78', // highlight
  O: '#d97757', // body
  S: '#b4583a', // shade
  A: '#c8664a', // arms
  E: '#1c1210', // eyes
  W: '#f6e7d8', // white, paper
  G: '#8a7a6c', // gray, tools
  D: '#3a2f28', // dark, screen
  Y: '#f2c14e', // yellow, sparkles and the "!"
  B: '#7fb4d8', // blue, sweat
  T: '#9fd28a', // green, the terminal cursor
  R: '#f28b82', // pink, hearts
  L: '#9a6a4b', // wood, the ladder
  Z: '#cdbfb2', // soft white, sleepy z's
}

// Grid art to rects, merging runs of one color on a row.
function px(rows: string[], ox = 0, oy = 0, size = P): string {
  let out = ''

  rows.forEach((row, y) => {
    let x = 0

    while (x < row.length) {
      const c = row[x] ?? "."

      if (c === '.' || c === ' ' || COLORS[c] === undefined) {
        x += 1
        continue
      }
      let end = x

      while (row[end + 1] === c) {
        end += 1
      }
      out += `<rect x="${(ox + x) * size}" y="${(oy + y) * size}" width="${(end - x + 1) * size}" height="${size}" fill="${COLORS[c]}"/>`
      x = end + 1
    }
  })

  return out
}

const BODY = [
  '....OOOOOOOO....',
  '...OOOOOOOOOO...',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
]
const ARMS = ['', '', '', '', '', '', 'OO............OO', 'OO............OO']
const LEGS_L = ['', '', '', '', '', '', '', '', '', '', '...O.O..........', '...O.O..........']
const LEGS_R = ['', '', '', '', '', '', '', '', '', '', '..........O.O...', '..........O.O...']

const EYES_OPEN = ['', '', '', '', '....EE....EE....', '....EE....EE....']
const EYES_UP = ['', '', '', '.....EE....EE...', '.....EE....EE...']
const EYES_SIDE = ['', '', '', '', '.....EE....EE...', '.....EE....EE...']
const EYES_HAPPY = ['', '', '', '', '....EE....EE....', '...E..E..E..E...']
const EYES_SHUT = ['', '', '', '', '', '...EEE....EEE...']
const HEART = ['.R.R.', 'RRRRR', '.RRR.', '..R..']
const ZED = ['ZZZ', '..Z', '.Z.', 'ZZZ']
const EYES_WORRY = ['', '', '', '', '.....E......E...', '....E.E....E.E..']

// Props, drawn on the same grid; columns past 15 stand to his right.
const MAGNIFIER = [
  '',
  '',
  '',
  '...............GGG..',
  '..............G...G.',
  '..............G...G.',
  '..............G...G.',
  '...............GGG..',
  '..............G.....',
  '.............G......',
]
const PENCIL = ['', '', '', '.................Y', '................Y.', '...............G..', '..............G...']
const PAPER = ['', '', '', '', '', '', 'WWWWW', 'W...W', 'WWWWW', 'W...W', 'WWWWW']
const TERMINAL = ['', '', '', '', 'GGGGGGG', 'GDDDDDG', 'GDDDDDG', 'GDDDDDG', 'GGGGGGG', '..GGG..']
const BANG = ['.Y.', '.Y.', '.Y.', '...', '.Y.']
const SWEAT = ['', '', '', '..............B.', '.............BBB', '.............BBB']

type Pose = { eyes: string[]; extra: string; bodyClass: string; legs: 'still' | 'patter' }

function pose(kind: MoodKind): Pose {
  switch (kind) {
    case 'thinking':
      return {
        eyes: EYES_UP,
        bodyClass: 'bob-slow',
        legs: 'still',
        extra:
          `<g class="dot d1"><rect x="${16 * P}" y="${P}" width="${P}" height="${P}" fill="${COLORS.W}"/></g>` +
          `<g class="dot d2"><rect x="${18 * P}" y="${-P}" width="${2 * P}" height="${2 * P}" fill="${COLORS.W}"/></g>` +
          `<g class="dot d3"><rect x="${21 * P}" y="${-3 * P}" width="${3 * P}" height="${3 * P}" fill="${COLORS.W}"/></g>`,
      }
    case 'reading':
      return { eyes: EYES_SIDE, bodyClass: 'bob', legs: 'still', extra: `<g class="scan">${px(MAGNIFIER)}</g>` }
    case 'writing':
      return {
        eyes: EYES_SIDE,
        bodyClass: 'bob',
        legs: 'still',
        extra:
          `<g>${px(PAPER, -7, 0)}</g>` +
          `<g class="scribble">${px(PENCIL)}</g>` +
          `<g class="ink"><rect x="${-6 * P}" y="${7 * P}" width="${3 * P}" height="${P}" fill="${COLORS.G}"/></g>`,
      }
    case 'running':
      return {
        eyes: EYES_SIDE,
        bodyClass: 'bob-fast',
        legs: 'patter',
        extra:
          `<g>${px(TERMINAL, 17, 0)}</g>` +
          `<g class="cursor"><rect x="${19 * P}" y="${6 * P}" width="${2 * P}" height="${P}" fill="${COLORS.T}"/></g>`,
      }
    case 'asking':
      return { eyes: EYES_OPEN, bodyClass: 'hop', legs: 'still', extra: `<g class="blink-bang">${px(BANG, 17, 0)}</g>` }
    case 'done':
      return {
        eyes: EYES_HAPPY,
        bodyClass: 'jump',
        legs: 'still',
        extra:
          `<g class="spark s1">${px(['.Y.', 'YYY', '.Y.'], -4, -3)}</g>` +
          `<g class="spark s2">${px(['.Y.', 'YYY', '.Y.'], 17, -3)}</g>` +
          `<g class="spark s3">${px(['Y'], 19, 4)}</g>`,
      }
    case 'sleeping':
      return {
        eyes: EYES_SHUT,
        bodyClass: 'breathe',
        legs: 'still',
        extra: `<g class="zz z1">${px(ZED, 15, -2)}</g><g class="zz z2">${px(ZED, 15, -2)}</g>`,
      }
    case 'petted':
      return {
        eyes: EYES_HAPPY,
        bodyClass: 'wiggle',
        legs: 'still',
        extra: `<g class="heart h1">${px(HEART, 1, -3)}</g><g class="heart h2">${px(HEART, 10, -3)}</g><g class="heart h3">${px(HEART, 16, 0)}</g>`,
      }
    case 'oops':
      return { eyes: EYES_WORRY, bodyClass: 'shake', legs: 'still', extra: `<g class="drip">${px(SWEAT)}</g>` }
    default:
      return { eyes: EYES_OPEN, bodyClass: 'bob-slow', legs: 'still', extra: '' }
  }
}

// Parked for now (nothing triggers it): arriving in a chat, he turns side-on, walks off toward the sidebar getting
// smaller, climbs a little ladder hooked on the sidebar's edge, points at the
// sidebar, climbs down and walks home. Seven seconds, once.
export const ARRIVAL_MS = 7000

// Where the sidebar's right edge is, in screen pixels from the window's left.
const SIDEBAR_EDGE = 245
const S = 2 // the side-view sprite's pixel size once he has walked off
const LADDER_X = SIDEBAR_EDGE - LEFT // relative to his home spot
const RISE = 100 // how far he climbs, in screen pixels

// Ember side-on, facing left, 12 by 12.
const SIDE_BODY = [
  '...OOOOOOO..',
  '..OOOOOOOOO.',
  '.OOOOOOOOOOO',
  '.OOOOOOOOOOO',
  '.OEEOOOOOOOO',
  '.OEEOOOOOOOO',
  'OOOOOOOOOOOO',
  'OOOOOOOOOOOO',
  '.OOOOOOOOOOO',
  '.OOOOOOOOOOO',
]
const SIDE_LEGS_A = ['', '', '', '', '', '', '', '', '', '', '..O.....O...', '..O.....O...']
const SIDE_LEGS_B = ['', '', '', '', '', '', '', '', '', '', '....O.....O.', '....O.....O.']
const SIDE_POINT = ['', '', '', '', '', 'OOOO', 'OOOO']
const SIDE_ARROW = ['....Y', '..YYY', 'YYYYY', '..YYY', '....Y']

// A narrow ladder, two rails and a rung every third pixel.
function sideLadder(): string {
  const top = -(LIFT + RISE + 12 * S + 4)
  const rows: string[] = []

  for (let y = 0; y < (-LIFT - top) / S; y += 1) {
    rows.push(y % 3 === 1 ? 'LLLL' : 'L..L')
  }

  return px(rows, LADDER_X / S, top / S, S)
}

// Home: side-on at full size. At the ladder: half size. Feet stay on y = -LIFT.
const HOME = `translate(8px, ${-LIFT}px) scale(2)`
const FOOT = `translate(${LADDER_X + 4 * S}px, ${-LIFT}px) scale(1)`
const TOP = `translate(${LADDER_X + 4 * S}px, ${-LIFT - RISE}px) scale(1)`

const ARRIVAL_STYLE = `
.ladder { opacity: 0; animation: ladder 7s steps(1) both; animation-delay: var(--d, 0s); }
.walker { opacity: 0; animation: walkvis 7s steps(1) both, walk 7s steps(8) both; animation-delay: var(--d, 0s), var(--d, 0s); }
.pointing { opacity: 0; animation: pointvis 7s steps(1) both; animation-delay: var(--d, 0s); }
.arrived { animation: arrivedvis 7s steps(1) both; animation-delay: var(--d, 0s); }
.arrow { animation: cursor 0.8s steps(1) infinite; }
@keyframes ladder { 0% { opacity: 0; } 14% { opacity: 1; } 84% { opacity: 0; } 100% { opacity: 0; } }
@keyframes walkvis { 0% { opacity: 1; } 94% { opacity: 0; } 100% { opacity: 0; } }
@keyframes walk { 0% { transform: ${HOME}; } 23% { transform: ${FOOT}; } 43% { transform: ${TOP}; } 60% { transform: ${TOP}; } 74% { transform: ${FOOT}; } 94% { transform: ${HOME}; } 100% { transform: ${HOME}; } }
@keyframes pointvis { 0% { opacity: 0; } 45% { opacity: 1; } 60% { opacity: 0; } 100% { opacity: 0; } }
@keyframes arrivedvis { 0% { opacity: 0; } 94% { opacity: 1; } 100% { opacity: 1; } }
`

const STYLE = `
.bob-slow { animation: bob 3.2s steps(1) infinite; }
.bob { animation: bob 1.6s steps(1) infinite; }
.bob-fast { animation: bob 0.6s steps(1) infinite; }
.hop { animation: hop 1.2s steps(1) infinite; }
.jump { animation: jump 1.1s steps(1) 3; }
.shake { animation: shake 0.5s steps(1) 4; }
.eyes { animation: blink 4.5s steps(1) infinite; transform-origin: 32px 20px; }
.dot { opacity: 1; animation: dot 1.8s steps(1) infinite; }
.d2 { animation-delay: 0.3s; }
.d3 { animation-delay: 0.6s; }
.scan { animation: scan 1.6s steps(1) infinite; }
.scribble { animation: scribble 0.5s steps(1) infinite; }
.ink { animation: ink 2s steps(4) infinite; transform-origin: -24px 28px; }
.cursor { animation: cursor 1s steps(1) infinite; }
.blink-bang { animation: cursor 0.8s steps(1) infinite; }
.spark { animation: cursor 0.6s steps(1) infinite; }
.s2 { animation-delay: 0.2s; }
.s3 { animation-delay: 0.4s; }
.drip { animation: drip 1.4s steps(3) infinite; }
.breathe { animation: bob 5s steps(1) infinite; }
.wiggle { animation: shake 0.6s steps(1) 3; }
.zz { opacity: 0; animation: zed 3.6s steps(6) infinite; }
.z2 { animation-delay: 1.8s; }
.heart { opacity: 0; animation: heart 1.3s steps(5) 2; }
.h2 { animation-delay: 0.25s; }
.h3 { animation-delay: 0.5s; }
.legA { animation: legs 0.3s steps(1) infinite; }
.legB { animation: legs 0.3s steps(1) infinite; animation-delay: 0.15s; }
@keyframes bob { 0% { transform: translateY(-2px); } 50% { transform: translateY(2px); } }
@keyframes hop { 0% { transform: translateY(0); } 15% { transform: translateY(-8px); } 30% { transform: translateY(0); } }
@keyframes jump { 0% { transform: translateY(0); } 20% { transform: translateY(-8px); } 40% { transform: translateY(-12px); } 60% { transform: translateY(-8px); } 80% { transform: translateY(0); } }
@keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(-4px); } 50% { transform: translateX(4px); } 75% { transform: translateX(0); } }
@keyframes blink { 0% { transform: scaleY(1); } 94% { transform: scaleY(0.15); } 97% { transform: scaleY(1); } }
@keyframes dot { 0% { opacity: 0.25; } 40% { opacity: 1; } }
@keyframes scan { 0% { transform: translateX(0); } 50% { transform: translateX(4px); } }
@keyframes scribble { 0% { transform: translate(0, 0); } 50% { transform: translate(-4px, 4px); } }
@keyframes ink { 0% { transform: scaleX(0.25); } 100% { transform: scaleX(1); } }
@keyframes cursor { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes drip { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(8px); opacity: 0.2; } }
@keyframes zed { 0% { transform: translate(0, 0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translate(12px, -24px); opacity: 0; } }
@keyframes heart { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-20px); opacity: 0; } }
@keyframes legs { 0% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
`

// `arrivedMs` is how long ago he arrived in this chat, while the climb plays.
export function scene(kind: MoodKind, showHelper = true, arrivedMs?: number): string {
  const p = pose(kind)
  const legs =
    p.legs === 'patter'
      ? `<g class="legA">${px(LEGS_L)}</g><g class="legB">${px(LEGS_R)}</g>`
      : `${px(LEGS_L)}${px(LEGS_R)}`

  // A nested svg placed at the bottom edge, its content drawn above it.
  const isArriving = arrivedMs !== undefined && arrivedMs < ARRIVAL_MS
  const self = `<g class="${p.bodyClass}">
${legs}
${px(BODY)}
${px(ARMS)}
<g class="eyes">${px(p.eyes)}</g>
${p.extra}
</g>`
  const climb = isArriving
    ? `<g class="ladder">${sideLadder()}</g>
<g class="walker">
<g transform="translate(0 ${-12 * S})">
<g class="legA">${px(SIDE_LEGS_A, 0, 0, S)}</g><g class="legB">${px(SIDE_LEGS_B, 0, 0, S)}</g>
${px(SIDE_BODY, 0, 0, S)}
<g class="pointing">${px(SIDE_POINT, -4, 0, S)}<g class="arrow">${px(SIDE_ARROW, -9, 3, S)}</g></g>
</g>
</g>`
    : ''

  const helper = `<svg x="${LEFT}" y="100%" overflow="visible"${isArriving ? ` style="--d: ${-Math.round(arrivedMs ?? 0)}ms"` : ''}>
${climb}
<g transform="translate(0 ${-(12 * P + LIFT)})">
${isArriving ? `<g class="arrived">${self}</g>` : self}
</g>
</svg>`

  // Laid out in screen pixels (no viewBox), so Ember stays the same small
  // size at any window size. There is no ground: Claude's own background shows.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
<style>${STYLE}${isArriving ? ARRIVAL_STYLE : ''}</style>
<!-- Claude's stock dark grey, measured from the stock window -->
<rect x="0" y="0" width="100%" height="100%" fill="#191919"/>
${showHelper ? helper : ''}
</svg>`
}

// Ember on his own, for Claude's working line: no ground, just
// him and whatever he is holding. The box reaches far enough round him for his
// props (paper to the left, terminal to the right, thought dots above).
// Ember is 48 units tall, centred in the box's 76, so he sits mid-row.
export const SPRITE_WIDTH = 42
export const SPRITE_HEIGHT = 24

export function sprite(kind: MoodKind): string {
  const p = pose(kind)
  const legs =
    p.legs === 'patter'
      ? `<g class="legA">${px(LEGS_L)}</g><g class="legB">${px(LEGS_R)}</g>`
      : `${px(LEGS_L)}${px(LEGS_R)}`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -14 132 76" width="${SPRITE_WIDTH}" height="${SPRITE_HEIGHT}" shape-rendering="crispEdges">
<style>${STYLE}</style>
<g class="${p.bodyClass}">
${legs}
${px(BODY)}
${px(ARMS)}
<g class="eyes">${px(p.eyes)}</g>
${p.extra}
</g>
</svg>`
}
