import {
  FilesetResolver,
  PoseLandmarker,
  type PoseLandmarkerResult,
} from '@mediapipe/tasks-vision'

const WASM_BASE = '/mediapipe/wasm'
const MODEL_ASSET = '/models/pose_landmarker_lite.task'

export class BrowserPoseDetector {
  private poseLandmarker: PoseLandmarker | null = null
  private lastVideoTime = -1

  async init() {
    if (this.poseLandmarker) {
      return
    }

    const vision = await FilesetResolver.forVisionTasks(WASM_BASE)
    this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_ASSET,
      },
      runningMode: 'VIDEO',
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minTrackingConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
    })
  }

  detect(video: HTMLVideoElement): PoseLandmarkerResult | null {
    if (!this.poseLandmarker || video.readyState < 2) {
      return null
    }

    if (video.currentTime === this.lastVideoTime) {
      return null
    }

    this.lastVideoTime = video.currentTime
    return this.poseLandmarker.detectForVideo(video, performance.now())
  }

  dispose() {
    this.poseLandmarker?.close()
    this.poseLandmarker = null
  }
}
