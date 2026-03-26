import { UI_COPY } from '../../config/constants'
import type { GameState, RaceResult } from '../../types/game'

interface FinishScreenProps {
  result: RaceResult
  gameState: GameState
  onRestart: () => void
  onBackToLobby: () => void
}

export function FinishScreen({
  result,
  gameState,
  onRestart,
  onBackToLobby,
}: FinishScreenProps) {
  return (
    <section className="screen-card finish-screen">
      <div className="eyebrow">{result === 'win' ? 'Stage Cleared' : 'Run Terminated'}</div>
      <h2>{result === 'win' ? UI_COPY.successTitle : UI_COPY.failureTitle}</h2>
      <p className="lead">
        {result === 'win'
          ? '你完成了整段霓虹赛道，姿势控制稳定度已经够做 demo showcase。'
          : '赛车耐久归零。建议重新校准站位，减少身体抖动并提前下蹲减速。'}
      </p>

      <div className="result-grid">
        <article>
          <span className="hud-label">分数</span>
          <strong>{gameState.score}</strong>
        </article>
        <article>
          <span className="hud-label">距离</span>
          <strong>{Math.round(gameState.distance)} m</strong>
        </article>
        <article>
          <span className="hud-label">用时</span>
          <strong>{(gameState.elapsedMs / 1000).toFixed(1)} s</strong>
        </article>
      </div>

      <div className="action-row">
        <button className="primary-button" onClick={onRestart}>
          再跑一局
        </button>
        <button className="secondary-button" onClick={onBackToLobby}>
          返回大厅
        </button>
      </div>
    </section>
  )
}
