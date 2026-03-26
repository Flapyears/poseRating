import { GAME_CONFIG } from '../../config/constants'
import type { ControlState, GameState } from '../../types/game'

interface HudProps {
  gameState: GameState
  controls: ControlState
}

export function Hud({ gameState, controls }: HudProps) {
  const distanceProgress = Math.min(
    (gameState.distance / GAME_CONFIG.targetDistance) * 100,
    100,
  )

  return (
    <div className="hud">
      <div className="hud-card">
        <span className="hud-label">速度</span>
        <strong>{Math.round(gameState.speed)} km/h</strong>
      </div>
      <div className="hud-card">
        <span className="hud-label">分数</span>
        <strong>{gameState.score}</strong>
      </div>
      <div className="hud-card">
        <span className="hud-label">耐久</span>
        <div className="meter">
          <div className="meter-fill meter-health" style={{ width: `${gameState.health}%` }} />
        </div>
      </div>
      <div className="hud-card">
        <span className="hud-label">赛段进度</span>
        <div className="meter">
          <div
            className="meter-fill meter-distance"
            style={{ width: `${distanceProgress}%` }}
          />
        </div>
      </div>
      <div className={`status-pill ${controls.safeMode ? 'is-warning' : ''}`}>
        {controls.safeMode
          ? 'SAFE MODE'
          : controls.brake > 0.5
            ? 'BRAKE'
            : controls.throttle > 0.8
              ? 'BOOST'
              : 'CRUISE'}
      </div>
    </div>
  )
}
