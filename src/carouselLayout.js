export function getCardPose(relative, pointer, p) {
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
