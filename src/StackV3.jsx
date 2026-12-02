import { animate, AnimatePresence, useMotionValue, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Card from './Card'
import { useStackDial } from './DialContext'

const DEFAULT_CARDS = [0, 1, 2, 3, 4, 5, 6]
const RISE_EASE = [0.2, 0.8, 0.6, 1]
const SPREAD_EASE = [0.2, 0.8, 0.6, 1]
const SNAP_TRANSITION = { duration: 0 }

function wrapIndex(index, length) {
  return ((index % length) + length) % length
}

function getRelativeIndex(index, activeIndex, length) {
  let relative = wrapIndex(index - activeIndex, length)

  if (relative > length / 2) {
    relative -= length
  }

  return relative
}

function getCardPose(relative, pointer, p) {
  const distance = Math.abs(relative)
  const side = Math.sign(relative)
  const xPositions = [0, p.layout.cardOneX, p.layout.cardTwoX, p.layout.cardThreeX]
  const visibleDistance = Math.min(distance, xPositions.length - 1)

  return {
    x: side * xPositions[visibleDistance],
    y: distance * p.layout.sideY,
    z: distance === 0 ? p.layout.activeZ : -distance * p.layout.zStep,
    scale:
      distance === 0
        ? p.layout.activeScale
        : Math.max(p.layout.minScale, p.layout.sideScaleBase - distance * p.layout.scaleStep),
    rotateY:
      distance === 0 ? pointer.x * p.interaction.pointerRotateY : side * -p.layout.sideRotateY,
    rotateX: distance === 0 ? pointer.y * -p.interaction.pointerRotateX : 0,
    zIndex: p.layout.baseZIndex - distance,
  }
}

const cardVariants = {
  enter: ({ p }) => ({
    x: 0,
    y: p.entry.initialY,
    z: 0,
    scale: 1,
    rotateY: 0,
    rotateX: 0,
  }),
  present: ({ pose }) => pose,
  exit: ({ relative, p }) => ({
    x: Math.sign(relative || -1) * p.layout.cardThreeX,
    z: -p.layout.zStep * 3,
    scale: p.layout.minScale,
    rotateY: Math.sign(relative || -1) * p.layout.sideRotateY,
  }),
}

function CarouselCard({ wrapTarget, wrapFadeMs, style, ...props }) {
  const opacity = useMotionValue(1)

  useLayoutEffect(() => {
    if (wrapTarget === null) {
      opacity.jump(1)
      return
    }

    // Hide the card before its position snaps to the opposite edge.
    opacity.jump(0)
    const duration = wrapFadeMs / 1000
    const reveal = animate(opacity, 1, { delay: duration / 4, duration: duration * 0.75 })
    return () => reveal.stop()
  }, [opacity, wrapFadeMs, wrapTarget])

  return <Card {...props} style={{ ...style, opacity }} />
}

function StackV3({ cards = DEFAULT_CARDS }) {
  const p = useStackDial('v3')
  const prefersReducedMotion = useReducedMotion()

  const [{ activeIndex, step }, setNavigation] = useState({ activeIndex: 0, step: 0 })
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [hasEntered, setHasEntered] = useState(false)
  const dragSteps = useRef(0)
  const safeCards = useMemo(() => cards.filter((card) => card !== null && card !== undefined), [cards])
  const totalCards = safeCards.length
  const entryCompleteMs = (p.entry.spreadDelay + p.entry.spreadDuration) * 1000

  const navigateBy = useCallback(
    (direction) => {
      if (totalCards < 2) return

      const step = direction % totalCards
      if (!step) return

      setNavigation((current) => ({
        activeIndex: wrapIndex(current.activeIndex + step, totalCards),
        step,
      }))
    },
    [totalCards]
  )

  useEffect(() => {
    const entryTimer = window.setTimeout(() => {
      setHasEntered(true)
    }, entryCompleteMs)

    return () => window.clearTimeout(entryTimer)
  }, [entryCompleteMs])

  useEffect(() => {
    if (!hasEntered || isDragging || isHovered || prefersReducedMotion || totalCards < 2) return

    const interval = window.setInterval(() => navigateBy(1), p.interaction.autoPlayMs)

    return () => window.clearInterval(interval)
  }, [
    hasEntered,
    isDragging,
    isHovered,
    navigateBy,
    p.interaction.autoPlayMs,
    prefersReducedMotion,
    totalCards,
  ])

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2

    setPointer({
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    })
  }

  function handleDrag(_event, info) {
    const nextSteps = Math.trunc(info.offset.x / p.interaction.dragRotateStep)
    const stepDelta = nextSteps - dragSteps.current

    if (stepDelta !== 0) {
      navigateBy(-stepDelta)
      dragSteps.current = nextSteps
    }
  }

  function handleDragStart() {
    dragSteps.current = 0
    setIsDragging(true)
  }

  function handleDragEnd() {
    dragSteps.current = 0
    setIsDragging(false)
  }

  function getCardTransition() {
    return {
      y: { duration: p.entry.riseDuration, ease: RISE_EASE },
      x: { duration: p.entry.spreadDuration, delay: p.entry.spreadDelay, ease: SPREAD_EASE },
      z: { duration: p.entry.spreadDuration, delay: p.entry.spreadDelay, ease: SPREAD_EASE },
      scale: { duration: p.entry.spreadDuration, delay: p.entry.spreadDelay, ease: SPREAD_EASE },
      rotateY: { duration: p.entry.spreadDuration, delay: p.entry.spreadDelay, ease: SPREAD_EASE },
      rotateX: { duration: p.entry.spreadDuration, delay: p.entry.spreadDelay, ease: SPREAD_EASE },
    }
  }

  if (!totalCards) {
    return null
  }

  const entryTransition = hasEntered ? p.motion.spring : getCardTransition()
  return (
    <div
      className="carousel"
      style={{
        '--entry-y': `${p.entry.initialY}px`,
        '--carousel-perspective': `${p.layout.perspective}px`,
        '--carousel-perspective-origin': p.layout.perspectiveY / 100,
        '--carousel-depth-ratio': p.layout.activeZ / (p.layout.perspective - p.layout.activeZ),
      }}
    >
      <div
        className="carousel-stage"
        role="region"
        aria-label="Card carousel"
        aria-keyshortcuts="ArrowLeft ArrowRight"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          navigateBy(event.key === 'ArrowLeft' ? -1 : 1)
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => {
          setIsHovered(false)
          setPointer({ x: 0, y: 0 })
        }}
      >
        <div className="carousel-scene">
          <div className="carousel-stack">
            <AnimatePresence>
              {safeCards.map((card, index) => {
                const relative = getRelativeIndex(index, activeIndex, totalCards)
                const distance = Math.abs(relative)

                if (distance > 3) return null

                const previousRelative = getRelativeIndex(index, activeIndex - step, totalCards)
                const wrapping = !prefersReducedMotion && Math.abs(previousRelative) <= 3 &&
                  Math.sign(step) * (relative - previousRelative) > 0
                const pose = getCardPose(relative, pointer, p)

                return (
                  <CarouselCard
                    key={`${card}-${index}`}
                    index={pose.zIndex}
                    faceIndex={index}
                    hoverLift={0}
                    wrapTarget={wrapping ? activeIndex : null}
                    wrapFadeMs={p.interaction.wrapFadeMs}
                    className="carousel-card"
                    style={{ zIndex: pose.zIndex }}
                    custom={{ relative, pose, p }}
                    variants={cardVariants}
                    initial="enter"
                    animate="present"
                    exit="exit"
                    transition={wrapping ? SNAP_TRANSITION : entryTransition}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={p.interaction.dragElastic}
                    onDrag={handleDrag}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    whileTap={{ scale: pose.scale * p.interaction.tapScale }}
                  />
                )
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StackV3
