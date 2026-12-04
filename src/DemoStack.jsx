import { useCallback, useEffect, useRef } from 'react'
import Card from './Card'
import { getCardPose } from './carouselLayout'
import { FAN_PIVOT_DISTANCE, getFanCardPose, getFanStageStyle } from './fanLayout'
import { getStackDefaults } from './stackConfig'

const FACES = [0, 1, 2, 3, 4, 5, 6]
const TOP_FACE = 3
// Keep the top face fixed when V2 puts the rightmost card on top.
const V2_FACES = [0, 1, 5, 2, 4, TOP_FACE]
const OPEN_MS = 600
const CLOSE_RATIO = 0.75
const HOLD_MS = 100
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'
const v2 = getStackDefaults(2)
const v3 = getStackDefaults(3)

function getCenteredFanPose(offset, layout) {
  const { rotate, x } = getFanCardPose(offset, layout)
  const radians = rotate * Math.PI / 180

  // Bake the fan pivot into the endpoint so travel and rotation interpolate separately.
  return {
    x: x + FAN_PIVOT_DISTANCE * Math.sin(radians),
    y: FAN_PIVOT_DISTANCE * (1 - Math.cos(radians)),
    rotate,
  }
}

const getBeatPoses = [
  (face) => {
    const index = V2_FACES.indexOf(face)
    // Carry the extra card directly behind V2's top card.
    const position = index === -1 ? V2_FACES.length - 1 : index
    return getCenteredFanPose(position - (V2_FACES.length - 1) / 2, v2.layout)
  },
  (face) => getCardPose(face - TOP_FACE, { x: 0, y: 0 }, v3),
]

function getTransform({ x = 0, y = 0, z = 0, rotate = 0, rotateY = 0, scale = 1 }) {
  return `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rotate}deg) rotateY(${rotateY}deg) scale(${scale})`
}

const closed = { transform: getTransform({}) }

function getCardAnimation(face) {
  let elapsed = 0
  const frames = [{ ...closed, time: elapsed, easing: EASE_IN_OUT }]

  for (const getPose of getBeatPoses) {
    const open = { transform: getTransform(getPose(face)) }
    const openEnd = elapsed + OPEN_MS
    const closeStart = openEnd + HOLD_MS
    const closeEnd = closeStart + OPEN_MS * CLOSE_RATIO

    frames.push({ ...open, time: openEnd })
    frames.push({ ...open, time: closeStart, easing: EASE_IN_OUT })
    frames.push({ ...closed, time: closeEnd })

    elapsed = closeEnd + HOLD_MS
    frames.push({ ...closed, time: elapsed, easing: EASE_IN_OUT })
  }

  return {
    keyframes: frames.map(({ time, ...frame }) => ({ ...frame, offset: time / elapsed })),
    duration: elapsed,
  }
}

const animations = FACES.map(getCardAnimation)
const stageStyle = {
  '--demo-deck-width': getFanStageStyle(V2_FACES.length, v2)['--deck-width'],
  '--demo-perspective': `${v3.layout.perspective}px`,
}

export default function DemoStack() {
  const deck = useRef(null)
  const playback = useRef([])

  const playDemo = useCallback(() => {
    playback.current.forEach((animation) => animation.cancel())
    playback.current = Array.from(deck.current.children, (card, index) => {
      const { keyframes, duration } = animations[index]
      return card.animate(keyframes, { duration, fill: 'both' })
    })
  }, [])

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) playDemo()

    return () => playback.current.forEach((animation) => animation.cancel())
  }, [playDemo])

  return (
    <main className="demo-stage" style={stageStyle} aria-label="Card stacking demo">
      <div className="demo-scene">
        <div className="demo-deck" ref={deck}>
          {FACES.map((face) => {
            const isFront = face === TOP_FACE

            return (
              <Card
                key={face}
                index={V2_FACES.indexOf(face) + 1}
                faceIndex={face}
                initial={false}
                animate={false}
                hoverLift={0}
                as={isFront ? 'button' : 'div'}
                onClick={isFront ? playDemo : undefined}
                aria-label={isFront ? 'Play demo' : undefined}
              />
            )
          })}
        </div>
      </div>
    </main>
  )
}
