export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const lerp = (from: number, to: number, alpha: number) =>
  from + (to - from) * alpha

export const inverseLerp = (min: number, max: number, value: number) => {
  if (max === min) {
    return 0
  }

  return clamp((value - min) / (max - min), 0, 1)
}

export const pickLaneOffset = (
  lane: number,
  laneCount: number,
  roadWidth: number,
) => {
  const laneWidth = roadWidth / laneCount
  return -roadWidth / 2 + laneWidth * (lane + 0.5)
}
