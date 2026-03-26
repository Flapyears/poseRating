import { UI_COPY } from '../../config/constants'

interface StartScreenProps {
  isReady: boolean
  isLoading: boolean
  hasCalibration: boolean
  error: string | null
  calibrationProgress: number
  onRequestCamera: () => Promise<void>
  onStartCalibration: () => void
  onStartGame: () => void
}

export function StartScreen({
  isReady,
  isLoading,
  hasCalibration,
  error,
  calibrationProgress,
  onRequestCamera,
  onStartCalibration,
  onStartGame,
}: StartScreenProps) {
  const calibrating = calibrationProgress > 0 && calibrationProgress < 1

  return (
    <section className="screen-card hero-screen">
      <div className="eyebrow">Arcade Motion Racer</div>
      <h1>{UI_COPY.startTitle}</h1>
      <p className="lead">{UI_COPY.startSubtitle}</p>

      <div className="instruction-grid">
        <article>
          <strong>Lean</strong>
          <span>身体左倾或右倾，赛车切线过弯。</span>
        </article>
        <article>
          <strong>Hands Up</strong>
          <span>双手高过肩线时进入加速冲刺。</span>
        </article>
        <article>
          <strong>Squat</strong>
          <span>下蹲触发刹车，避免连续撞击。</span>
        </article>
      </div>

      <div className="action-row">
        {!isReady ? (
          <button className="primary-button" onClick={onRequestCamera} disabled={isLoading}>
            {isLoading ? '连接摄像头中...' : '开启摄像头'}
          </button>
        ) : (
          <>
            <button className="primary-button" onClick={onStartCalibration}>
              {hasCalibration ? '重新校准' : '开始校准'}
            </button>
            <button className="secondary-button" onClick={onStartGame} disabled={!hasCalibration}>
              进入赛道
            </button>
          </>
        )}
      </div>

      <div className="calibration-box">
        <span className="hud-label">
          {calibrating ? UI_COPY.calibrationTitle : hasCalibration ? '校准完成' : '等待校准'}
        </span>
        <div className="meter">
          <div className="meter-fill meter-distance" style={{ width: `${calibrationProgress * 100}%` }} />
        </div>
      </div>

      {error ? <div className="warning-text">{error}</div> : null}
    </section>
  )
}
