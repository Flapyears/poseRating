import { GAME_CONFIG } from '../config/constants'
import { clamp, pickLaneOffset } from '../lib/math'
import type { ControlState, GameState, WorldItem } from '../types/game'

let nextItemId = 1

export const createInitialGameState = (): GameState => ({
  carOffset: 0,
  speed: GAME_CONFIG.baseSpeed,
  distance: 0,
  score: 0,
  health: GAME_CONFIG.maxHealth,
  elapsedMs: 0,
  items: [],
  nextSpawnIn: 0.7,
  nextBoostIn: 1.8,
  result: null,
  hitFlash: 0,
})

const spawnItem = (type: WorldItem['type']): WorldItem => ({
  id: nextItemId++,
  lane: Math.floor(Math.random() * GAME_CONFIG.laneCount),
  z: 1.16,
  type,
  pulse: Math.random() * Math.PI * 2,
})

const getLaneForOffset = (offset: number) => {
  const laneWidth = GAME_CONFIG.roadWidth / GAME_CONFIG.laneCount
  const shifted = offset + GAME_CONFIG.roadWidth / 2
  return clamp(Math.floor(shifted / laneWidth), 0, GAME_CONFIG.laneCount - 1)
}

export const updateGameState = (
  state: GameState,
  controls: ControlState,
  deltaTime: number,
): GameState => {
  if (state.result) {
    return {
      ...state,
      hitFlash: Math.max(0, state.hitFlash - deltaTime * 2),
      elapsedMs: state.elapsedMs + deltaTime * 1000,
    }
  }

  const speedTarget = clamp(
    GAME_CONFIG.baseSpeed +
      controls.throttle * 150 -
      controls.brake * 180 -
      (controls.safeMode ? 50 : 0),
    GAME_CONFIG.minSpeed,
    GAME_CONFIG.maxSpeed,
  )

  const speed = state.speed + (speedTarget - state.speed) * Math.min(deltaTime * 2.8, 1)
  const laneLimit = GAME_CONFIG.roadWidth * 0.44
  const steeringEffect = GAME_CONFIG.steeringRate * speed * 0.012
  const drag = state.carOffset * GAME_CONFIG.dragToCenter * deltaTime
  const carOffset = clamp(
    state.carOffset + controls.steer * steeringEffect - drag,
    -laneLimit,
    laneLimit,
  )

  let nextState: GameState = {
    ...state,
    carOffset,
    speed,
    distance: state.distance + speed * deltaTime * 0.1,
    score: state.score + Math.round(speed * deltaTime * 0.08),
    elapsedMs: state.elapsedMs + deltaTime * 1000,
    nextSpawnIn: state.nextSpawnIn - deltaTime,
    nextBoostIn: state.nextBoostIn - deltaTime,
    hitFlash: Math.max(0, state.hitFlash - deltaTime * 2.2),
    items: state.items
      .map((item) => ({
        ...item,
        z: item.z - deltaTime * (speed / GAME_CONFIG.maxSpeed) * 0.92,
        pulse: item.pulse + deltaTime * 4,
      }))
      .filter((item) => item.z > -0.1),
  }

  if (nextState.nextSpawnIn <= 0) {
    nextState = {
      ...nextState,
      items: [...nextState.items, spawnItem('obstacle')],
      nextSpawnIn: GAME_CONFIG.spawnInterval * (0.72 + Math.random() * 0.7),
    }
  }

  if (nextState.nextBoostIn <= 0) {
    nextState = {
      ...nextState,
      items: [...nextState.items, spawnItem('boost')],
      nextBoostIn: GAME_CONFIG.boostInterval * (0.85 + Math.random() * 0.6),
    }
  }

  const playerLane = getLaneForOffset(carOffset)
  const remainingItems: WorldItem[] = []
  let health = nextState.health
  let score = nextState.score
  let speedAfterHit = nextState.speed
  let hitFlash = nextState.hitFlash

  for (const item of nextState.items) {
    const collides = item.z < 0.18 && item.z > -0.02 && playerLane === item.lane
    if (!collides) {
      remainingItems.push(item)
      continue
    }

    if (item.type === 'obstacle') {
      health = Math.max(0, health - GAME_CONFIG.obstaclePenalty)
      speedAfterHit = Math.max(GAME_CONFIG.minSpeed, speedAfterHit - 55)
      hitFlash = 1
    } else {
      score += GAME_CONFIG.boostReward
      speedAfterHit = Math.min(GAME_CONFIG.maxSpeed, speedAfterHit + 40)
    }
  }

  const result =
    health <= 0
      ? 'lose'
      : nextState.distance >= GAME_CONFIG.targetDistance
        ? 'win'
        : null

  return {
    ...nextState,
    items: remainingItems,
    speed: speedAfterHit,
    health,
    score,
    hitFlash,
    result,
  }
}

export const projectItemToScreen = (item: WorldItem) => {
  const laneOffset = pickLaneOffset(
    item.lane,
    GAME_CONFIG.laneCount,
    GAME_CONFIG.roadWidth,
  )
  const perspective = clamp(1 - item.z, 0, 1)
  const roadHalf = GAME_CONFIG.roadWidth * (0.15 + perspective * 0.46)

  return {
    x: GAME_CONFIG.width * 0.5 + (laneOffset / (GAME_CONFIG.roadWidth / 2)) * roadHalf,
    y: 96 + perspective * 380,
    scale: 0.3 + perspective * 1.4,
  }
}
