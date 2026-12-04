const HALF_CARD_WIDTH = 101
const HALF_CARD_HEIGHT = 141
// The fan's transform origin is at 600% of the card height.
export const FAN_PIVOT_DISTANCE = 11 * HALF_CARD_HEIGHT

function cardBounds(angle, x = 0) {
  const radians = angle * Math.PI / 180
  const sin = Math.sin(radians)
  const cos = Math.cos(radians)
  const centerX = x + FAN_PIVOT_DISTANCE * sin
  const centerY = HALF_CARD_HEIGHT + FAN_PIVOT_DISTANCE * (1 - cos)
  const halfWidth = HALF_CARD_WIDTH * Math.abs(cos) + HALF_CARD_HEIGHT * Math.abs(sin)
  const halfHeight = HALF_CARD_WIDTH * Math.abs(sin) + HALF_CARD_HEIGHT * Math.abs(cos)

  return {
    top: centerY - halfHeight,
    bottom: centerY + halfHeight,
    halfWidth: Math.abs(centerX) + halfWidth,
  }
}

export function getFanCardPose(offset, layout) {
  return { rotate: offset * layout.angleStep, x: offset * layout.xStep }
}

export function getFanStageStyle(cardCount, { layout, motion, jitter }) {
  const center = (cardCount - 1) / 2
  const settled = Array.from({ length: cardCount }, (_, index) => {
    const { rotate, x } = getFanCardPose(index - center, layout)
    return cardBounds(rotate, x)
  })
  const top = Math.min(...settled.map((card) => card.top))
  const bottom = Math.max(...settled.map((card) => card.bottom))
  const centerY = (top + bottom) / 2
  const entry = cardBounds((jitter.rotate ?? 0) / 2)
  const entryJitterY = jitter.y / 2

  return {
    '--deck-center-y': `${centerY}px`,
    '--deck-width': `${2 * Math.max(695, entry.halfWidth, ...settled.map((card) => card.halfWidth))}px`,
    '--deck-above': `${centerY - Math.min(top - motion.hoverLift, motion.startY - entryJitterY - 4)}px`,
    '--deck-below': `${Math.max(bottom, entry.bottom + motion.startY + entryJitterY) - centerY}px`,
  }
}
