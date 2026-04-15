import { POSE_CONFIG } from '../config/constants'
import type { CalibrationProfile, PoseInput } from '../types/game'
import type { LandmarkPoint } from './types'

const safeVisibility = (point?: LandmarkPoint) => point?.visibility ?? 0

export const getPoseInput = (
  landmarks: LandmarkPoint[] | undefined,
  calibration: CalibrationProfile | null,
): PoseInput | null => {
  if (!landmarks || landmarks.length === 0) {
    return null
  }

  const leftShoulder = landmarks[11]
  const rightShoulder = landmarks[12]
  const leftHip = landmarks[23]
  const rightHip = landmarks[24]
  const leftWrist = landmarks[15]
  const rightWrist = landmarks[16]
  const nose = landmarks[0]

  const requiredPoints = [
    leftShoulder,
    rightShoulder,
    leftHip,
    rightHip,
    leftWrist,
    rightWrist,
    nose,
  ]

  if (requiredPoints.some((point) => !point)) {
    return null
  }

  const confidence = Math.min(
    safeVisibility(leftShoulder),
    safeVisibility(rightShoulder),
    safeVisibility(leftHip),
    safeVisibility(rightHip),
    safeVisibility(leftWrist),
    safeVisibility(rightWrist),
  )

  const shoulderCenterX = (leftShoulder.x + rightShoulder.x) * 0.5
  const shoulderY = (leftShoulder.y + rightShoulder.y) * 0.5
  const hipCenterX = (leftHip.x + rightHip.x) * 0.5
  const hipY = (leftHip.y + rightHip.y) * 0.5
  const wristY = (leftWrist.y + rightWrist.y) * 0.5
  const torsoHeight = Math.max(hipY - shoulderY, 0.05)

  const neutralCenter = calibration?.centerX ?? shoulderCenterX
  const neutralTorso = calibration?.torsoHeight ?? torsoHeight
  const neutralShoulderY = calibration?.shoulderY ?? shoulderY
  const neutralHipY = calibration?.hipY ?? hipY
  const neutralHandsY = calibration?.handsY ?? wristY

  const centerX = (shoulderCenterX + hipCenterX) * 0.5
  // Camera preview is mirrored for a selfie view, so invert the raw x delta
  // to keep "lean left => move left" consistent with what the player sees.
  const lateralLean = (neutralCenter - centerX) / neutralTorso
  const handsRaised =
    wristY < neutralShoulderY - POSE_CONFIG.handsUpThreshold * neutralTorso ||
    wristY < neutralHandsY - 0.06
  const squatting =
    hipY > neutralHipY + POSE_CONFIG.squatThreshold * neutralTorso ||
    torsoHeight < neutralTorso * 0.84

  return {
    isTracked: confidence >= POSE_CONFIG.minPoseConfidence,
    hasLowConfidence: confidence < POSE_CONFIG.minPoseConfidence,
    lateralLean,
    handsRaised,
    squatting,
    torsoHeight,
    shoulderY,
    hipY,
    leftWristY: leftWrist.y,
    rightWristY: rightWrist.y,
    timestamp: performance.now(),
  }
}

export const buildCalibrationProfile = (
  landmarks: LandmarkPoint[] | undefined,
): CalibrationProfile | null => {
  if (!landmarks || landmarks.length === 0) {
    return null
  }

  const leftShoulder = landmarks[11]
  const rightShoulder = landmarks[12]
  const leftHip = landmarks[23]
  const rightHip = landmarks[24]
  const leftWrist = landmarks[15]
  const rightWrist = landmarks[16]

  if (
    !leftShoulder ||
    !rightShoulder ||
    !leftHip ||
    !rightHip ||
    !leftWrist ||
    !rightWrist
  ) {
    return null
  }

  const shoulderY = (leftShoulder.y + rightShoulder.y) * 0.5
  const hipY = (leftHip.y + rightHip.y) * 0.5

  return {
    centerX: ((leftShoulder.x + rightShoulder.x) * 0.5 + (leftHip.x + rightHip.x) * 0.5) * 0.5,
    shoulderY,
    hipY,
    handsY: (leftWrist.y + rightWrist.y) * 0.5,
    torsoHeight: Math.max(hipY - shoulderY, 0.05),
  }
}
