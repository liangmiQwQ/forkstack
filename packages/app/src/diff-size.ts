import { SANS } from './button.ts'
import type { Theme } from './button.ts'
import type { DiffSize } from './github.ts'

interface Palette {
  added: string
  deleted: string
  unfilled: string
  text: string
}

// The same Tailwind shades the homepage's example diff uses.
const PALETTES: Record<Theme, Palette> = {
  light: { added: '#15803d', deleted: '#b91c1c', unfilled: '#d4d4d4', text: '#525252' },
  dark: { added: '#4ade80', deleted: '#f87171', unfilled: '#404040', text: '#a3a3a3' }
}

const HEIGHT = 20
const FONT_SIZE = 14
// An image can't measure text, so it is laid out at these widths, and `textLength` makes every system font fit them.
const CHAR_WIDTH = 8.5
const NARROW_CHAR_WIDTH = 4
const BLOCK_COUNT = 5
const BLOCK_SIZE = 8
const BLOCK_STEP = 10
const GAP = 6

// Drawn like the count in a PR's header on GitHub, so readers can compare the two.
export function renderDiffSize(size: DiffSize, theme: Theme): string {
  const palette = PALETTES[theme]
  if (size.partial) {
    const label = '300+ files'
    const width = measureText(label)
    return renderSvg(width, [renderText(width, `<tspan fill="${palette.text}">${label}</tspan>`)])
  }

  const added = `+${size.additions.toLocaleString('en-US')}`
  const deleted = `−${size.deletions.toLocaleString('en-US')}`
  const textWidth = measureText(`${added} ${deleted}`)
  const blocksX = textWidth + GAP
  const blocks = blockColors(size, palette).map(
    (color, index) =>
      `<rect x="${blocksX + index * BLOCK_STEP}" y="${(HEIGHT - BLOCK_SIZE) / 2}" width="${BLOCK_SIZE}" height="${BLOCK_SIZE}" rx="2" fill="${color}"/>`
  )

  return renderSvg(blocksX + BLOCK_COUNT * BLOCK_STEP, [
    renderText(
      textWidth,
      `<tspan fill="${palette.added}">${added}</tspan> <tspan fill="${palette.deleted}">${deleted}</tspan>`
    ),
    ...blocks
  ])
}

function measureText(text: string) {
  const narrow = text.match(/[ ,fil]/g)?.length ?? 0
  return narrow * NARROW_CHAR_WIDTH + (text.length - narrow) * CHAR_WIDTH
}

// Each full fifth of the changed lines fills a block, and what is left over stays unfilled.
function blockColors({ additions, deletions }: DiffSize, palette: Palette) {
  const total = Math.max(additions + deletions, 1)
  const added = Math.floor((additions * BLOCK_COUNT) / total)
  const deleted = Math.floor((deletions * BLOCK_COUNT) / total)
  return Array.from({ length: BLOCK_COUNT }, (_, index) => {
    if (index < added) {
      return palette.added
    }
    return index < added + deleted ? palette.deleted : palette.unfilled
  })
}

function renderText(width: number, content: string) {
  return `<text y="${HEIGHT / 2 + 5}" textLength="${width}" font-family="${SANS}" font-size="${FONT_SIZE}" font-weight="600">${content}</text>`
}

function renderSvg(width: number, content: string[]) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}">`,
    ...content,
    '</svg>'
  ].join('\n')
}
