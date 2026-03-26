export type Screen = 'boot' | 'ready' | 'calibrating' | 'playing' | 'finished'

export type RaceResult = 'win' | 'lose'

export interface CalibrationProfile {
  centerX: number
  shoulderY: number
  hipY: number
  handsY: number
  torsoHeight: number
}

export interface PoseInput {
  isTracked: boolean
  hasLowConfidence: boolean
  lateralLean: number
  handsRaised: boolean
  squatting: boolean
  torsoHeight: number
  shoulderY: number
  hipY: number
  leftWristY: number
  rightWristY: number
  timestamp: number
}

export interface ControlState {
  steer: number
  throttle: number
  brake: number
  safeMode: boolean
  pose: PoseInput | null
}

export interface WorldItem {
  id: number
  lane: number
  z: number
  type: 'obstacle' | 'boost'
  pulse: number
}

export interface GameState {
  carOffset: number
  speed: number
  distance: number
  score: number
  health: number
  elapsedMs: number
  items: WorldItem[]
  nextSpawnIn: number
  nextBoostIn: number
  result: RaceResult | null
  hitFlash: number
}

export interface GameSnapshot extends GameState {
  controls: ControlState
}
