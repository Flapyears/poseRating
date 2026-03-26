import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { POSE_CONFIG } from '../config/constants'
import { lerp } from '../lib/math'
import type { CalibrationProfile, PoseInput } from '../types/game'
import { buildCalibrationProfile, getPoseInput } from './normalizePose'
import { BrowserPoseDetector } from './poseDetector'
import type { LandmarkPoint } from './types'

export interface PoseTrackingState {
  videoRef: RefObject<HTMLVideoElement | null>
  isReady: boolean
  isLoading: boolean
  error: string | null
  currentPose: PoseInput | null
  landmarks: LandmarkPoint[] | null
  calibration: CalibrationProfile | null
  calibrationProgress: number
  requestCamera: () => Promise<void>
  startCalibration: () => void
  clearCalibration: () => void
}

export const usePoseTracking = (): PoseTrackingState => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const detectorRef = useRef<BrowserPoseDetector | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameRef = useRef<number | null>(null)
  const smoothPoseRef = useRef<PoseInput | null>(null)
  const calibrationSamplesRef = useRef<CalibrationProfile[]>([])
  const calibrationModeRef = useRef(false)
  const calibrationRef = useRef<CalibrationProfile | null>(null)

  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPose, setCurrentPose] = useState<PoseInput | null>(null)
  const [landmarks, setLandmarks] = useState<LandmarkPoint[] | null>(null)
  const [calibration, setCalibration] = useState<CalibrationProfile | null>(null)
  const [calibrationProgress, setCalibrationProgress] = useState(0)

  useEffect(() => {
    calibrationRef.current = calibration
  }, [calibration])

  useEffect(() => {
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }

      streamRef.current?.getTracks().forEach((track) => track.stop())
      detectorRef.current?.dispose()
    }
  }, [])

  const requestCamera = useCallback(async () => {
    if (isLoading || isReady) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          width: { ideal: POSE_CONFIG.videoWidth },
          height: { ideal: POSE_CONFIG.videoHeight },
          facingMode: 'user',
        },
      })

      const video = videoRef.current
      if (!video) {
        throw new Error('无法挂载摄像头预览。')
      }

      const detector = new BrowserPoseDetector()
      await detector.init()

      streamRef.current = stream
      detectorRef.current = detector
      video.srcObject = stream
      await video.play()

      const loop = () => {
        const result = detectorRef.current?.detect(video)
        const nextLandmarks = result?.landmarks?.[0] as LandmarkPoint[] | undefined
        if (nextLandmarks) {
          setLandmarks(nextLandmarks)
        }

        const detectedPose = getPoseInput(nextLandmarks, calibrationRef.current)
        if (detectedPose) {
          const previous = smoothPoseRef.current
          const smoothed: PoseInput = previous
            ? {
                ...detectedPose,
                lateralLean: lerp(
                  previous.lateralLean,
                  detectedPose.lateralLean,
                  POSE_CONFIG.smoothing,
                ),
                torsoHeight: lerp(
                  previous.torsoHeight,
                  detectedPose.torsoHeight,
                  POSE_CONFIG.smoothing,
                ),
                shoulderY: lerp(
                  previous.shoulderY,
                  detectedPose.shoulderY,
                  POSE_CONFIG.smoothing,
                ),
                hipY: lerp(previous.hipY, detectedPose.hipY, POSE_CONFIG.smoothing),
              }
            : detectedPose

          smoothPoseRef.current = smoothed
          setCurrentPose(smoothed)

          if (calibrationModeRef.current && nextLandmarks) {
            const sample = buildCalibrationProfile(nextLandmarks)
            if (sample) {
              calibrationSamplesRef.current.push(sample)
              const progress = Math.min(
                calibrationSamplesRef.current.length / POSE_CONFIG.neutralFrames,
                1,
              )
              setCalibrationProgress(progress)

              if (progress >= 1) {
                const count = calibrationSamplesRef.current.length
                const merged = calibrationSamplesRef.current.reduce(
                  (acc, entry) => ({
                    centerX: acc.centerX + entry.centerX,
                    shoulderY: acc.shoulderY + entry.shoulderY,
                    hipY: acc.hipY + entry.hipY,
                    handsY: acc.handsY + entry.handsY,
                    torsoHeight: acc.torsoHeight + entry.torsoHeight,
                  }),
                  { centerX: 0, shoulderY: 0, hipY: 0, handsY: 0, torsoHeight: 0 },
                )

                setCalibration({
                  centerX: merged.centerX / count,
                  shoulderY: merged.shoulderY / count,
                  hipY: merged.hipY / count,
                  handsY: merged.handsY / count,
                  torsoHeight: merged.torsoHeight / count,
                })
                calibrationModeRef.current = false
                calibrationSamplesRef.current = []
              }
            }
          }
        } else {
          setCurrentPose((prev) =>
            prev
              ? {
                  ...prev,
                  isTracked: false,
                  hasLowConfidence: true,
                  timestamp: performance.now(),
                }
              : null,
          )
        }

        frameRef.current = requestAnimationFrame(loop)
      }

      frameRef.current = requestAnimationFrame(loop)
      setIsReady(true)
    } catch (requestError) {
      let message = '摄像头初始化失败。'

      if (requestError instanceof DOMException) {
        if (requestError.name === 'NotAllowedError') {
          message = '浏览器已拒绝摄像头权限，请在地址栏里允许摄像头访问后重试。'
        } else if (requestError.name === 'NotFoundError') {
          message = '没有检测到可用摄像头设备。'
        } else if (requestError.name === 'NotReadableError') {
          message = '摄像头正被其他应用占用，请关闭占用程序后重试。'
        } else {
          message = requestError.message || message
        }
      } else if (requestError instanceof Error) {
        message = requestError.message || message
      }

      setError(message)
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      detectorRef.current?.dispose()
      detectorRef.current = null
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, isReady])

  const startCalibration = useCallback(() => {
    calibrationSamplesRef.current = []
    calibrationModeRef.current = true
    setCalibrationProgress(0)
  }, [])

  const clearCalibration = useCallback(() => {
    calibrationSamplesRef.current = []
    calibrationModeRef.current = false
    setCalibrationProgress(0)
    setCalibration(null)
  }, [])

  return useMemo(
    () => ({
      videoRef,
      isReady,
      isLoading,
      error,
      currentPose,
      landmarks,
      requestCamera,
      calibration,
      calibrationProgress,
      startCalibration,
      clearCalibration,
    }),
    [
      calibration,
      calibrationProgress,
      currentPose,
      error,
      isLoading,
      isReady,
      landmarks,
      requestCamera,
      startCalibration,
      clearCalibration,
    ],
  )
}
