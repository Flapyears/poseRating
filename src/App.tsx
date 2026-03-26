import { useEffect, useMemo, useRef, useState } from 'react'
import './index.css'
import { APP_TITLE } from './config/constants'
import { mapPoseToControls } from './gestures/mapPoseToControls'
import { renderRace } from './game/render'
import { useRaceController } from './game/useRaceController'
import { usePoseTracking } from './pose/usePoseTracking'
import type { Screen } from './types/game'
import { CameraPanel } from './ui/components/CameraPanel'
import { Hud } from './ui/components/Hud'
import { FinishScreen } from './ui/screens/FinishScreen'
import { StartScreen } from './ui/screens/StartScreen'

function App() {
  const [screen, setScreen] = useState<Screen>('ready')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const {
    videoRef,
    isReady,
    isLoading,
    error,
    currentPose,
    landmarks,
    calibration,
    calibrationProgress,
    requestCamera,
    startCalibration,
    clearCalibration,
  } = usePoseTracking()

  const controls = useMemo(() => mapPoseToControls(currentPose), [currentPose])
  const { gameState, resetRace } = useRaceController(screen === 'playing', controls)
  const activeScreen: Screen =
    gameState.result
      ? 'finished'
      : screen === 'calibrating' && calibrationProgress >= 1 && calibration
        ? 'ready'
        : screen

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    renderRace(canvas, {
      ...gameState,
      controls,
    })
  }, [controls, gameState])

  const beginCalibration = () => {
    clearCalibration()
    startCalibration()
    setScreen('calibrating')
  }

  const startGame = () => {
    resetRace()
    setScreen('playing')
  }

  const backToLobby = () => {
    resetRace()
    setScreen('ready')
  }

  return (
    <main className="app-shell">
      <div className="backdrop-grid" />
      <section className="topbar">
        <div>
          <div className="eyebrow">Pose Racing MVP</div>
          <h2>{APP_TITLE}</h2>
        </div>
        <div className="status-cluster">
          <span className={`status-pill ${isReady ? '' : 'is-warning'}`}>
            {isReady ? 'CAMERA ONLINE' : 'CAMERA OFF'}
          </span>
          <span className={`status-pill ${calibration ? '' : 'is-warning'}`}>
            {calibration ? 'POSE CALIBRATED' : 'NEEDS CALIBRATION'}
          </span>
        </div>
      </section>

      <section className="content-grid">
        <div className="left-panel">
          <div className="panel-title">Camera / Skeleton</div>
          <CameraPanel videoRef={videoRef} landmarks={landmarks} />
          <div className="telemetry-grid">
            <div className="telemetry-card">
              <span className="hud-label">转向输入</span>
              <strong>{controls.steer.toFixed(2)}</strong>
            </div>
            <div className="telemetry-card">
              <span className="hud-label">加速输入</span>
              <strong>{controls.throttle.toFixed(2)}</strong>
            </div>
            <div className="telemetry-card">
              <span className="hud-label">刹车输入</span>
              <strong>{controls.brake.toFixed(2)}</strong>
            </div>
          </div>
          <div className="tips-card">
            <div className="panel-title">How To Play</div>
            <p>镜头尽量拍到上半身到膝盖。保持正对摄像头，校准时自然站立。</p>
            <p>若丢失骨架，系统会自动减速直行，避免赛车乱摆。</p>
          </div>
        </div>

        <div className="right-panel">
          <div className="race-wrap">
            <canvas ref={canvasRef} width={960} height={540} className="race-canvas" />
            {activeScreen !== 'playing' ? (
              <div className="overlay-layer">
                {activeScreen === 'ready' || activeScreen === 'calibrating' ? (
                  <StartScreen
                    isReady={isReady}
                    isLoading={isLoading}
                    hasCalibration={Boolean(calibration)}
                    error={error}
                    calibrationProgress={calibrationProgress}
                    onRequestCamera={requestCamera}
                    onStartCalibration={beginCalibration}
                    onStartGame={startGame}
                  />
                ) : gameState.result ? (
                  <FinishScreen
                    result={gameState.result}
                    gameState={gameState}
                    onRestart={startGame}
                    onBackToLobby={backToLobby}
                  />
                ) : null}
              </div>
            ) : null}
          </div>

          <Hud gameState={gameState} controls={controls} />
        </div>
      </section>
    </main>
  )
}

export default App
