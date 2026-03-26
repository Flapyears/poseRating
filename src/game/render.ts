import { GAME_CONFIG } from '../config/constants'
import { clamp } from '../lib/math'
import type { GameSnapshot } from '../types/game'
import { projectItemToScreen } from './engine'

const drawRoad = (ctx: CanvasRenderingContext2D, snapshot: GameSnapshot) => {
  const { width, height, roadWidth } = GAME_CONFIG
  ctx.clearRect(0, 0, width, height)

  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, '#07111f')
  bg.addColorStop(0.45, '#101935')
  bg.addColorStop(1, '#05070d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = 'rgba(79, 244, 255, 0.08)'
  for (let i = 0; i < 8; i += 1) {
    const y = 30 + i * 70
    ctx.fillRect(0, y, width, 1)
  }

  ctx.beginPath()
  ctx.moveTo(width * 0.5 - roadWidth * 0.2, 100)
  ctx.lineTo(width * 0.5 + roadWidth * 0.2, 100)
  ctx.lineTo(width * 0.5 + roadWidth * 0.6, height)
  ctx.lineTo(width * 0.5 - roadWidth * 0.6, height)
  ctx.closePath()
  ctx.fillStyle = '#111522'
  ctx.fill()

  ctx.strokeStyle = 'rgba(109, 242, 255, 0.5)'
  ctx.lineWidth = 4
  ctx.stroke()

  for (let i = 1; i < GAME_CONFIG.laneCount; i += 1) {
    const topX = width * 0.5 - roadWidth * 0.2 + (roadWidth * 0.4 * i) / GAME_CONFIG.laneCount
    const bottomX =
      width * 0.5 - roadWidth * 0.6 + (roadWidth * 1.2 * i) / GAME_CONFIG.laneCount

    ctx.beginPath()
    ctx.setLineDash([18, 20])
    ctx.moveTo(topX, 108)
    ctx.lineTo(bottomX, height)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.setLineDash([])

  const stripeOffset = (snapshot.distance * 5) % 42
  for (let i = 0; i < 12; i += 1) {
    const y = 110 + i * 42 + stripeOffset
    const scale = clamp((y - 110) / 420, 0, 1)
    const stripeWidth = 5 + scale * 24
    ctx.fillStyle = i % 2 === 0 ? '#30e1ff' : '#ff4fd8'
    ctx.fillRect(width * 0.5 - stripeWidth / 2, y, stripeWidth, 22 + scale * 18)
  }
}

const drawCar = (ctx: CanvasRenderingContext2D, snapshot: GameSnapshot) => {
  const x = GAME_CONFIG.width * 0.5 + snapshot.carOffset
  const y = GAME_CONFIG.playerY

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(snapshot.controls.steer * 0.16)

  ctx.fillStyle = 'rgba(64, 230, 255, 0.18)'
  ctx.beginPath()
  ctx.ellipse(0, 26, 52, 18, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ff5ac8'
  ctx.beginPath()
  ctx.moveTo(0, -30)
  ctx.lineTo(26, -8)
  ctx.lineTo(20, 30)
  ctx.lineTo(-20, 30)
  ctx.lineTo(-26, -8)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#0af2ff'
  ctx.fillRect(-12, -14, 24, 18)
  ctx.fillRect(-18, 10, 36, 8)
  ctx.fillStyle = '#ffe86b'
  ctx.fillRect(-22, -4, 6, 10)
  ctx.fillRect(16, -4, 6, 10)
  ctx.restore()
}

const drawItem = (
  ctx: CanvasRenderingContext2D,
  item: GameSnapshot['items'][number],
) => {
  const projected = projectItemToScreen(item)
  ctx.save()
  ctx.translate(projected.x, projected.y)
  ctx.scale(projected.scale, projected.scale)

  if (item.type === 'obstacle') {
    ctx.fillStyle = '#ff6b6b'
    ctx.beginPath()
    ctx.moveTo(0, -22)
    ctx.lineTo(20, 18)
    ctx.lineTo(-20, 18)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#101522'
    ctx.fillRect(-4, -6, 8, 16)
  } else {
    const alpha = 0.6 + Math.sin(item.pulse) * 0.25
    ctx.fillStyle = `rgba(87, 255, 182, ${alpha})`
    ctx.beginPath()
    ctx.roundRect(-18, -10, 36, 20, 8)
    ctx.fill()
    ctx.strokeStyle = '#e4ff5f'
    ctx.lineWidth = 3
    ctx.stroke()
  }
  ctx.restore()

}

export const renderRace = (
  canvas: HTMLCanvasElement,
  snapshot: GameSnapshot,
) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  drawRoad(ctx, snapshot)
  snapshot.items.forEach((item) => drawItem(ctx, item))
  drawCar(ctx, snapshot)

  if (snapshot.controls.safeMode) {
    ctx.fillStyle = 'rgba(255, 208, 79, 0.15)'
    ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height)
  }

  if (snapshot.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 84, 84, ${snapshot.hitFlash * 0.25})`
    ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height)
  }
}
