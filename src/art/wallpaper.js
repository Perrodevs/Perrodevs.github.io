import { canvas, randomizer } from './pen.js'
import { scene } from './landscape.js'
export function mountWallpaper(view, mode, motion) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let still,
    info,
    glints = [],
    birds = []
  function paint() {
    const desk = view.parentElement
    if (!desk || desk.clientWidth < 4 || desk.clientHeight < 4) return
    view.width = Math.max(1, Math.round(desk.clientWidth / 2))
    view.height = Math.max(1, Math.round(desk.clientHeight / 2))
    still = canvas(view.width, view.height)
    info = scene(still, mode)
    if (info) {
      const rnd = randomizer(),
        { W, H, hy, sx, R } = info
      glints = Array.from({ length: Math.round(W * 0.75) }, (_, i) => {
        const t = rnd(),
          near = i % 3 === 0
        return {
          x: near ? sx + (rnd() + rnd() - 1) * (R * 1.5 + 50 * t) : rnd() * W,
          y: Math.floor(t * (H - hy)),
          w: 2 + rnd() * (4 + 12 * t),
          p: rnd() * 6.28,
          s: 0.6 + rnd() * 1.6,
          near,
        }
      })
      birds = Array.from({ length: 6 }, () => ({
        x: rnd() * 1.2,
        y: 0.28 + rnd() * 0.2,
        s: 0.008 + rnd() * 0.006,
        p: rnd() * 6,
      }))
    }
    draw(performance.now() / 1000)
  }

  function draw(now) {
    const c = view.getContext('2d')
    c.drawImage(still, 0, 0)
    if (!info) return
    const { W, H, hy, water, night, lamp, stars } = info
    const t = motion && !calm.matches ? now : 2.4
    c.fillStyle = 'white'
    for (let i = 0; i < stars.length; i += 3) {
      const a = Math.sin(t * (0.7 + (i % 5) * 0.3) + i * 1.7)
      if (a < 0.55) continue
      c.globalAlpha = (a - 0.55) * 1.6
      c.fillRect(stars[i][0] - 1, stars[i][1], 3, 1)
      c.fillRect(stars[i][0], stars[i][1] - 1, 1, 3)
    }
    for (const g of glints) {
      const a = Math.sin(t * g.s + g.p)
      if (a < 0.1) continue
      c.globalAlpha = a * (g.near ? 0.75 : 0.32)
      c.fillStyle = g.near
        ? night
          ? '#dfe8ff'
          : '#fff3a0'
        : night
          ? '#a9a4ff'
          : '#ffb3d9'
      const x0 = Math.round(g.x + Math.sin(t * 0.35 + g.p) * 5)
      // One pixel at a time, so nothing shines over the hills.
      for (let x = Math.max(0, x0); x < Math.min(W, x0 + g.w); x++)
        if (water[g.y * W + x]) c.fillRect(x, hy + g.y, 1, 1)
    }
    // The lighthouse beam turns: it stretches to one side, faces us, and comes back.
    const turn = t * 0.55,
      reach = Math.cos(turn),
      facing = Math.max(0, Math.sin(turn))
    const far = reach * W * 0.62,
      half = (4 + 9 * Math.abs(reach)) * lamp.u
    const beam = c.createLinearGradient(lamp.x, 0, lamp.x + far, 0)
    beam.addColorStop(0, '#fff2b8aa')
    beam.addColorStop(1, '#fff2b800')
    c.globalAlpha = Math.min(1, 0.25 + Math.abs(reach)) * (night ? 0.75 : 0.5)
    c.fillStyle = beam
    c.beginPath()
    c.moveTo(lamp.x, lamp.y - 1)
    c.lineTo(lamp.x + far, lamp.y - half - 2)
    c.lineTo(lamp.x + far, lamp.y + half)
    c.lineTo(lamp.x, lamp.y + 1)
    c.fill()
    const flare = c.createRadialGradient(
      lamp.x,
      lamp.y,
      0,
      lamp.x,
      lamp.y,
      (6 + 26 * facing ** 6) * lamp.u,
    )
    flare.addColorStop(0, '#fffbe0')
    flare.addColorStop(0.25, '#ffe99a88')
    flare.addColorStop(1, '#ffe99a00')
    c.globalAlpha = 0.45 + 0.55 * facing ** 6
    c.fillStyle = flare
    c.fillRect(
      lamp.x - 70 * lamp.u,
      lamp.y - 70 * lamp.u,
      140 * lamp.u,
      140 * lamp.u,
    )
    c.globalAlpha = 1
    c.fillStyle = '#171538'
    for (const b of birds) {
      const x = Math.round((((b.x + t * b.s) % 1.2) - 0.1) * W),
        y = Math.round((b.y + Math.sin(t * 0.3 + b.p) * 0.015) * H),
        up = Math.sin(t * 6 + b.p) > 0 ? -1 : 1
      c.fillRect(x, y, 1, 1)
      c.fillRect(x - 2, y + up, 2, 1)
      c.fillRect(x + 1, y + up, 2, 1)
      c.fillRect(x - 3, y + up * 2, 1, 1)
      c.fillRect(x + 3, y + up * 2, 1, 1)
    }
  }

  const observer = new ResizeObserver(paint)
  observer.observe(view.parentElement)
  paint()
  const timer = setInterval(() => {
    if (still && !document.hidden && motion && !calm.matches) draw(performance.now() / 1000)
  }, 1000 / 12)
  return () => {
    observer.disconnect()
    clearInterval(timer)
  }
}
