import { GAME_CONFIG, POSE_CONFIG } from '../config/constants'
import { clamp, inverseLerp } from '../lib/math'
import type { ControlState, PoseInput } from '../types/game'

let lastTrackedAt = 0
let smoothedSteer = 0

export const mapPoseToControls = (pose: PoseInput | null): ControlState => {
  if (pose?.isTracked) {
    lastTrackedAt = pose.timestamp
  }

  const safeMode =
    !pose?.isTracked ||
    performance.now() - lastTrackedAt > POSE_CONFIG.safeModeTimeoutMs

  if (safeMode) {
    smoothedSteer *= 0.84

    return {
      steer: smoothedSteer,
      throttle: GAME_CONFIG.safeModeSpeedFactor,
      brake: 0.15,
      safeMode: true,
      pose,
    }
  }

  const lean = clamp(
    pose.lateralLean,
    -POSE_CONFIG.lateralMax,
    POSE_CONFIG.lateralMax,
  )
  const normalizedLean =
    Math.abs(lean) < POSE_CONFIG.lateralDeadzone
      ? 0
      : lean / POSE_CONFIG.lateralMax

  smoothedSteer = smoothedSteer * 0.72 + normalizedLean * 0.28

  return {
    steer: clamp(smoothedSteer, -1, 1),
    throttle: pose.handsRaised ? 1 : inverseLerp(-0.02, 0.1, pose.torsoHeight),
    brake: pose.squatting ? 0.9 : 0,
    safeMode: false,
    pose,
  }
}
