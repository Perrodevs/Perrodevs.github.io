import { registry, type App } from './system'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  advance,
  createDuel,
  maxHP,
  phaseOf,
  type Duel,
  type soundBank,
} from './duel'
import './boss.css'

type Stage = 'intro' | 'ready' | 'fight' | 'pause' | 'victory' | 'defeat'
export type Encounter = {
  mode: string
  origin?: DOMRect
  audio: ReturnType<typeof soundBank>
}

function draw(canvas: HTMLCanvasElement, g: Duel, animated: boolean) {
  const c = canvas.getContext('2d')!
  c.clearRect(0, 0, 600, 480)
  if (g.beam) {
    const charge = 1 - g.charge
    c.fillStyle = charge > 0.8 ? '#ff4e7999' : '#fa47623b'
    c.fillRect(g.beam - 40, 0, 80, 480)
    c.fillStyle = '#ff647e'
    c.fillRect(g.beam - 40, 0, 3, 480)
    c.fillRect(g.beam + 37, 0, 3, 480)
    c.fillStyle = '#fff'
    c.font = 'bold 27px monospace'
    c.fillText('!', g.beam - 8, 380)
  }
  function miniWindow(x: number, y: number, color: string) {
    c.fillStyle = '#1c102e'
    c.fillRect(x - 17, y - 14, 34, 28)
    c.fillStyle = '#fff4d8'
    c.fillRect(x - 15, y - 12, 30, 24)
    c.fillStyle = color
    c.fillRect(x - 15, y - 12, 30, 7)
    c.fillStyle = '#160e25'
    c.fillRect(x + 9, y - 10, 4, 4)
    c.fillRect(x - 10, y, 16, 2)
    c.fillRect(x - 10, y + 5, 11, 2)
  }
  for (const s of g.shots) {
    if (g.mode === 'kernel') {
      miniWindow(s.x, s.y, '#5ae2f7')
      continue
    }
    c.fillStyle = '#33c4ff'
    c.fillRect(s.x - 4, s.y, 8, 20)
    c.fillStyle = '#cbffff'
    c.fillRect(s.x - 2, s.y, 4, 12)
  }
  for (const e of g.eggs) {
    if (g.mode === 'kernel') {
      miniWindow(e.x, e.y, '#ff476a')
      continue
    }
    c.fillStyle = '#ff9562'
    c.fillRect(e.x - 10, e.y - 8, 20, 16)
    c.fillRect(e.x - 7, e.y - 13, 14, 26)
    c.fillStyle = '#fff4d6'
    c.fillRect(e.x - 7, e.y - 8, 14, 15)
    c.fillRect(e.x - 5, e.y - 11, 10, 20)
    c.fillStyle = '#ffbb3d'
    c.fillRect(e.x - 4, e.y - 1, 8, 8)
  }
  if (animated)
    for (const p of g.sparks) {
      c.fillStyle = p.color
      c.fillRect(p.x, p.y, 4, 4)
    }
  c.save()
  c.translate(g.x, 425)
  if (g.shield || g.grace) {
    c.strokeStyle = g.shield ? '#6effff' : '#ff718e'
    c.lineWidth = 4
    c.beginPath()
    c.arc(0, 0, 32, 0, Math.PI * 2)
    c.stroke()
  }
  c.fillStyle = '#3decff'
  c.fillRect(-5, 14, 10, animated ? 8 + Math.sin(g.time * 35) * 4 : 8)
  c.fillStyle = '#986aff'
  c.fillRect(-22, 3, 44, 13)
  c.fillStyle = '#fff'
  c.fillRect(-6, -17, 12, 31)
  c.fillRect(-12, -6, 24, 17)
  c.fillRect(-18, 2, 36, 8)
  c.fillStyle = '#385af4'
  c.fillRect(-4, -7, 8, 12)
  c.fillStyle = '#ff709c'
  c.fillRect(-22, -1, 5, 10)
  c.fillRect(17, -1, 5, 10)
  c.restore()
}
export function Boss({
  encounter,
  es,
  motion,
  exit,
  win,
  transform,
}: {
  encounter: Encounter
  es: boolean
  motion: boolean
  exit: () => void
  win: (score: number) => void
  transform: () => void
}) {
  const t = (a: string, b: string) => (es ? a : b)
  const { origin, audio, mode } = encounter
  const guardian = mode.startsWith('guardian:')
    ? registry[mode.slice(9) as App]
    : null
  const name = guardian
    ? guardian[es ? 0 : 1] + '.EXE'
    : mode === 'kernel'
      ? 'KERNEL.SYS'
      : mode === 'mutant'
        ? 'Poshito.EXE'
        : 'Mega Poshito'
  const mutant = mode === 'mutant',
    kernel = mode === 'kernel'
  const [score, record] = useState(0)
  const [spawn, offer] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null),
    bird = useRef<HTMLDivElement>(null),
    field = useRef<HTMLCanvasElement>(null)
  const game = useRef(createDuel(mode)),
    keys = useRef(new Set<string>()),
    shield = useRef(false)
  const [stage, set] = useState<Stage>('intro'),
    [muted, mute] = useState(false)
  const [hud, refresh] = useState({ hp: maxHP, lives: 5, recharge: 0 })
  const [animated] = useState(
    () => motion && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const phase = phaseOf(hud.hp)
  function start() {
    if (stage !== 'pause') {
      game.current = createDuel(mode)
      refresh({ hp: maxHP, lives: 5, recharge: 0 })
    }
    keys.current.clear()
    shield.current = false
    set('fight')
  }
  useLayoutEffect(() => {
    const el = dialog.current!,
      sprite = bird.current!
    el.showModal()
    const r = sprite.getBoundingClientRect()
    const dx = (origin?.x ?? 20) + (origin?.width ?? 50) / 2 - r.x - r.width / 2
    const dy =
      (origin?.y ?? innerHeight - 90) +
      (origin?.height ?? 50) / 2 -
      r.y -
      r.height / 2
    const anim = animated
      ? sprite.animate(
          [
            {
              transform:
                'translate(' +
                dx +
                'px,' +
                dy +
                'px) scale(' +
                (origin?.width || 50) / r.width +
                ')',
            },
            { transform: 'scale(1.22) rotate(-7deg)', offset: 0.78 },
            { transform: 'scale(1)' },
          ],
          { duration: 1250, easing: 'ease-in-out' },
        )
      : null
    const timer = setTimeout(() => set('ready'), animated ? 1250 : 0)
    return () => {
      clearTimeout(timer)
      anim?.cancel()
      el.close()
      audio.close()
    }
  }, [])
  useEffect(() => {
    dialog.current
      ?.querySelector<HTMLButtonElement>('.launch')
      ?.focus({ preventScroll: true })
    const blur = () => {
      if (stage === 'fight') set('pause')
    }
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault()
        exit()
        return
      }
      if (e.repeat) return
      if (e.code === 'KeyP' && stage === 'pause') {
        start()
        return
      }
      if (stage !== 'fight') return
      if (
        ['ArrowLeft', 'ArrowRight', 'Space', 'KeyA', 'KeyD', 'KeyP'].includes(
          e.code,
        )
      ) {
        e.preventDefault()
        keys.current.add(e.code)
        if (e.code === 'Space') shield.current = true
        if (e.code === 'KeyP') set('pause')
      }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.code)
    window.addEventListener('blur', blur)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    const canvas = field.current!,
      sprite = bird.current!
    let frame = 0,
      last = performance.now()
    function loop(now: number) {
      const g = game.current
      const dir =
        Number(keys.current.has('ArrowRight') || keys.current.has('KeyD')) -
        Number(keys.current.has('ArrowLeft') || keys.current.has('KeyA'))
      advance(
        g,
        Math.max(0, Math.min((now - last) / 1000, 0.033)),
        dir,
        shield.current,
        audio.cue,
      )
      last = now
      shield.current = false
      sprite.style.left = g.boss / 6 + '%'
      sprite.classList.toggle('struck', animated && !!g.glow)
      draw(canvas, g, animated)
      const recharge = Math.ceil(g.recharge)
      refresh((old) =>
        old.hp === g.hp && old.lives === g.lives && old.recharge === recharge
          ? old
          : { hp: g.hp, lives: g.lives, recharge },
      )
      if (!g.hp) {
        const points = Math.max(
          1,
          Math.floor(8000 + g.lives * 400 - g.time * 100),
        )
        record(points)
        offer(mode === 'boss' && Math.random() < 0.2)
        win(points)
        set('victory')
      } else if (!g.lives) set('defeat')
      else frame = requestAnimationFrame(loop)
    }
    if (stage === 'fight') frame = requestAnimationFrame(loop)
    else if (stage === 'ready' || stage === 'intro')
      draw(canvas, game.current, false)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [stage])
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    game.current.target = ((e.clientX - r.left) * 600) / r.width
  }
  useEffect(() => {
    if (!spawn || stage !== 'victory') return
    const id = setTimeout(transform, 3000)
    return () => clearTimeout(id)
  }, [stage, spawn])
  const battle = stage === 'fight'
  return (
    <dialog
      ref={dialog}
      className={
        'duel ' + stage + ' level' + phase + (mutant || kernel ? ' virus' : '')
      }
      aria-label={name}
      onCancel={(e) => {
        e.preventDefault()
        exit()
      }}
    >
      <div className="cabinet">
        <div className="boss-top">
          <div>
            <small>
              {t('JEFE SECRETO', 'SECRET BOSS')} · {t('FASE', 'PHASE')} 0{phase}
              /03
            </small>
            <h2>{name}</h2>
          </div>
          <button
            onClick={() => {
              audio.mute(!muted)
              mute(!muted)
            }}
            disabled={!audio.enabled}
            aria-label={t('Silenciar efectos', 'Mute effects')}
            aria-pressed={muted || !audio.enabled}
          >
            {muted || !audio.enabled ? '♪ OFF' : '♪ ON'}
          </button>
          {battle && (
            <button
              onClick={() => set('pause')}
              aria-label={t('Pausa', 'Pause')}
            >
              Ⅱ
            </button>
          )}
          <button onClick={exit} aria-label={t('Salir', 'Exit')}>
            ×
          </button>
        </div>
        <div className="hp">
          <i style={{ width: (hud.hp / maxHP) * 100 + '%' }} />
        </div>
        <div className="arena">
          <div ref={bird} className="mega">
            <img
              style={{
                filter:
                  'hue-rotate(' +
                  (guardian ? game.current.variant * 3 : 0) +
                  'deg)',
              }}
              src={
                guardian
                  ? '/retro/' + guardian[2] + '.png'
                  : kernel
                    ? '/retro/pc.png'
                    : '/retro/posho.svg'
              }
              alt=""
            />
            <i />
            <b />
          </div>
          <canvas
            ref={field}
            width="600"
            height="480"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              move(e)
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' || e.buttons) move(e)
            }}
          />
          {!battle && stage !== 'intro' && (
            <div className="brief" aria-live="polite">
              <h3>
                {
                  {
                    ready:
                      mode === 'boss'
                        ? t('¡Poshito creció!', 'Poshito grew!')
                        : name,
                    pause: t('Pausa', 'Paused'),
                    victory: t('¡Victoria!', 'Victory!'),
                    defeat: t('Fin de la partida', 'Game over'),
                  }[stage]
                }
              </h3>
              <p>
                {stage === 'victory'
                  ? spawn
                    ? '⚠ Poshito.EXE · 3s'
                    : kernel
                      ? '★ Golden Edition'
                      : mutant
                        ? '★ Ghost'
                        : guardian
                          ? '★ ' + name
                          : '◆ kernel_fragment_01.dat · ' +
                            score +
                            ' pts · ' +
                            t('Abre The Corruption', 'Open The Corruption')
                  : kernel
                    ? t(
                        'Lanza ventanas azules y esquiva las rojas. Muévete con las flechas o arrastra. Espacio activa el escudo.',
                        'Fire blue windows, dodge red ones. Move with arrows or drag. Space shields.',
                      )
                    : stage === 'defeat'
                      ? t(
                          'Esquiva los huevos y sal de las franjas rojas.',
                          'Dodge eggs and leave the red lanes.',
                        )
                      : t(
                          'Muévete con ← →, A/D o arrastra. Disparas solo. Usa Espacio para activar el escudo.',
                          'Move with ← →, A/D or drag. You fire automatically. Press Space for a shield.',
                        )}
              </p>
              <button className="launch" onClick={start}>
                {stage === 'ready'
                  ? t('¡A luchar!', 'Fight!')
                  : stage === 'pause'
                    ? t('Continuar', 'Resume')
                    : t('Otra partida', 'Play again')}
              </button>
              <button onClick={exit}>{t('Volver', 'Back')}</button>
            </div>
          )}
        </div>
        <div className="boss-bottom">
          <span aria-label={String(hud.lives)}>
            {'♥'.repeat(hud.lives)}
            <i>{'♥'.repeat(5 - hud.lives)}</i>
          </span>
          <button
            disabled={!battle || !!hud.recharge}
            onClick={() => (shield.current = true)}
          >
            ◇ {t('Escudo', 'Shield')} {hud.recharge ? hud.recharge + 's' : ''}
          </button>
        </div>
      </div>
    </dialog>
  )
}
