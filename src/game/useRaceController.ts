import { useEffect, useMemo, useRef, useState } from 'react'
import type { ControlState, GameState } from '../types/game'
import { createInitialGameState, updateGameState } from './engine'

export const useRaceController = (isRunning: boolean, controls: ControlState) => {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState)
  const frameRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)
  const controlsRef = useRef(controls)

  useEffect(() => {
    controlsRef.current = controls
  }, [controls])

  useEffect(() => {
    if (!isRunning) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
      frameRef.current = null
      lastTimeRef.current = null
      return
    }

    const loop = (timestamp: number) => {
      const previous = lastTimeRef.current ?? timestamp
      const deltaTime = Math.min((timestamp - previous) / 1000, 0.033)
      lastTimeRef.current = timestamp

      setGameState((current) => updateGameState(current, controlsRef.current, deltaTime))
      frameRef.current = requestAnimationFrame(loop)
    }

    frameRef.current = requestAnimationFrame(loop)
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
      frameRef.current = null
      lastTimeRef.current = null
    }
  }, [isRunning])

  const resetRace = () => {
    setGameState(createInitialGameState())
    lastTimeRef.current = null
  }

  return useMemo(
    () => ({
      gameState,
      resetRace,
    }),
    [gameState],
  )
}
