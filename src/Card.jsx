import { motion } from 'framer-motion'

const SPADES = { name: 'spades', symbol: '♠' }
const HEARTS = { name: 'hearts', symbol: '♥', red: true }
const CLUBS = { name: 'clubs', symbol: '♣' }
const DIAMONDS = { name: 'diamonds', symbol: '♦', red: true }
const FACES = [
  { rank: 2, suit: SPADES, pips: [1, 13] },
  { rank: 3, suit: HEARTS, pips: [1, 7, 13] },
  { rank: 4, suit: CLUBS, pips: [0, 2, 12, 14] },
  { rank: 5, suit: DIAMONDS, pips: [0, 2, 7, 12, 14] },
  { rank: 6, suit: SPADES, pips: [0, 2, 6, 8, 12, 14] },
  { rank: 7, suit: HEARTS, pips: [0, 2, 4, 6, 8, 12, 14] },
  { rank: 8, suit: CLUBS, pips: [0, 2, 4, 6, 8, 10, 12, 14] },
]

function CardFace({ rank, suit, pips }) {
  return (
    <div className={`card-face${suit.red ? ' card-face-red' : ''}`} aria-hidden="true">
      <span className="card-corner">
        {rank}<span>{suit.symbol}</span>
      </span>
      <div className="card-pips">
        {pips.map((position) => (
          <span
            key={position}
            className={position >= 9 ? 'card-pip-inverted' : undefined}
            style={{ gridArea: `${Math.floor(position / 3) + 1} / ${(position % 3) + 1}` }}
          >
            {suit.symbol}
          </span>
        ))}
      </div>
      <span className="card-corner card-corner-inverted">
        {rank}<span>{suit.symbol}</span>
      </span>
    </div>
  )
}

function Card({
  index,
  faceIndex = index,
  angle,
  x,
  delay = 0,
  jitter = {},
  totalDuration = 0.6,
  riseDuration = 0.3,
  riseDelay = 0.4,
  riseStagger = 0,
  riseEase = [0.2, 0.8, 0.6, 1],
  spreadEase = [0.2, 0.8, 0.6, 1],
  hoverLift = -50,
  startY = 140,
  className = '',
  style,
  children,
  ...motionProps
}) {
  const face = FACES[faceIndex % FACES.length]

  return (
    <motion.div
      className={`card ${className}`.trim()}
      role={children == null ? 'img' : undefined}
      aria-label={children == null ? `${face.rank} of ${face.suit.name}` : undefined}
      style={{ zIndex: index, ...style }}
      initial={{
        rotate: jitter.rotate ?? 0,
        x: jitter.x ?? 0,
        y: startY + (jitter.y ?? 0),
      }}
      animate={{
        rotate: angle,
        x,
        y: 0,
      }}
      whileHover={hoverLift ? { y: hoverLift, transition: { duration: 0.15 } } : undefined}
      transition={{
        y: { duration: riseDuration, delay: riseStagger, ease: riseEase },
        rotate: {
          duration: totalDuration + delay,
          delay: riseDelay + delay,
          ease: spreadEase,
        },
        x: {
          duration: totalDuration + delay,
          delay: riseDelay + delay,
          ease: spreadEase,
        },
      }}
      {...motionProps}
    >
      {children ?? <CardFace {...face} />}
    </motion.div>
  )
}

export default Card
