import type { RefObject } from 'react'
import type { LandmarkPoint } from '../../pose/types'

interface CameraPanelProps {
  videoRef: RefObject<HTMLVideoElement | null>
  landmarks: LandmarkPoint[] | null
}

const CONNECTIONS: Array<[number, number]> = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
]

export function CameraPanel({ videoRef, landmarks }: CameraPanelProps) {
  return (
    <div className="camera-panel">
      <video ref={videoRef} className="camera-feed" muted playsInline />
      <svg className="camera-overlay" viewBox="0 0 640 480" preserveAspectRatio="none">
        {CONNECTIONS.map(([a, b]) => {
          const start = landmarks?.[a]
          const end = landmarks?.[b]
          if (!start || !end) {
            return null
          }

          return (
            <line
              key={`${a}-${b}`}
              x1={(1 - start.x) * 640}
              y1={start.y * 480}
              x2={(1 - end.x) * 640}
              y2={end.y * 480}
              stroke="rgba(78, 247, 255, 0.9)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )
        })}
        {landmarks?.map((point, index) => (
          <circle
            key={index}
            cx={(1 - point.x) * 640}
            cy={point.y * 480}
            r="4"
            fill="rgba(255, 91, 207, 0.95)"
          />
        ))}
      </svg>
      <div className="camera-scan" />
    </div>
  )
}
