export const APP_TITLE = 'VibeCar Neon Run'

export const GAME_CONFIG = {
  width: 960,
  height: 540,
  laneCount: 5,
  roadWidth: 420,
  playerY: 448,
  maxHealth: 100,
  targetDistance: 1800,
  baseSpeed: 230,
  maxSpeed: 420,
  minSpeed: 120,
  steeringRate: 5.2,
  dragToCenter: 1.2,
  obstacleRadius: 16,
  boostRadius: 14,
  spawnInterval: 0.85,
  boostInterval: 2.8,
  obstaclePenalty: 26,
  boostReward: 55,
  safeModeSpeedFactor: 0.72,
} as const

export const POSE_CONFIG = {
  videoWidth: 640,
  videoHeight: 480,
  minPoseConfidence: 0.45,
  neutralFrames: 45,
  lateralDeadzone: 0.035,
  lateralMax: 0.22,
  squatThreshold: 0.12,
  handsUpThreshold: 0.09,
  smoothing: 0.18,
  safeModeTimeoutMs: 400,
} as const

export const UI_COPY = {
  startTitle: 'Pose-Powered Neon Racing',
  startSubtitle:
    '左右倾斜控制方向，双手抬高冲刺，下蹲减速。站在镜头前完成校准后开跑。',
  calibrationTitle: '校准中',
  successTitle: '赛段完成',
  failureTitle: '撞车出局',
} as const
