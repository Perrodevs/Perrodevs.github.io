import { useEffect, useRef, useState } from 'react'
import { type OS, effect } from './system'

export function TimeMachine({ es, prefs, change }: OS) {
  const [angle, rotate] = useState(-14),
    [near, zoom] = useState(false),
    [running, boot] = useState(false)
  return (
    <div className="utility dimensions">
      <div className="row">
        {['1985', '1995', '2005', '2050', 'poshoOS'].map((year) => (
          <button
            key={year}
            aria-pressed={prefs.era === year}
            onClick={() => {
              change({ era: year })
              effect(510, prefs.volume)
            }}
          >
            {year}
          </button>
        ))}
      </div>
      <div className={'studio-view ' + (near ? 'near' : '')}>
        <div
          className="stage3d"
          style={{
            transform:
              'rotateX(' +
              (near ? 0 : -8) +
              'deg) rotateY(' +
              (near ? 0 : angle) +
              'deg) scale(' +
              (near ? 1.48 : 0.85) +
              ')',
          }}
        >
          <div className="desk3d" />
          <div className="key3d" />
          <div className="crt3d">
            <div className="crt-side" />
            <div className="crt-side right3d" />
            <div className="crt-top" />
            <div className="crt-front">
              <div className="crt-content">
                {running ? (
                  <iframe
                    title="poshoDEV Classic"
                    referrerPolicy="no-referrer"
                    src={(es ? '/' : '/en/') + '?classic'}
                  />
                ) : (
                  <button
                    onClick={() => {
                      boot(true)
                      zoom(true)
                    }}
                  >
                    ⏻<br />
                    poshoDEV
                    <br />
                    Classic
                  </button>
                )}
              </div>
              <span>posho • CRT-01</span>
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <button onClick={() => zoom(!near)}>
          {near ? t('Alejar', 'Zoom out') : t('Acercar', 'Zoom in')}
        </button>
        <button
          onClick={() => {
            boot(!running)
            effect(running ? 210 : 740, prefs.volume)
          }}
        >
          ⏻ {running ? t('Apagar', 'Off') : t('Encender', 'On')}
        </button>
        <label>
          {t('Girar', 'Rotate')}{' '}
          <input
            type="range"
            min="-52"
            max="52"
            disabled={near}
            value={angle}
            onChange={(e) => rotate(+e.target.value)}
          />
        </label>
      </div>
      <p>
        {t(
          'El año transforma el escritorio. Enciende el monitor para visitar la portada clásica.',
          'The year changes the desktop. Turn on the monitor to visit the classic portfolio.',
        )}
      </p>
    </div>
  )
  function t(a: string, b: string) {
    return es ? a : b
  }
}
export function World({ es, prefs, change, mark }: OS) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [seed, set] = useState(
    () => prefs.seed || Math.random().toString(36).slice(2, 9),
  )
  const [pos, walk] = useState([10, 6])
  const [draft, edit] = useState(seed)
  useEffect(() => {
    change({ seed })
  }, [seed])
  const n = [...seed].reduce(
    (a, b) => (Math.imul(a, 31) + b.charCodeAt(0)) >>> 0,
    7,
  )
  const goal = [(n % 7) + 14, (n >>> 8) % 12]
  function step(x: number, y: number) {
    const target = [
      Math.min(20, Math.max(0, pos[0] + x)),
      Math.min(11, Math.max(0, pos[1] + y)),
    ]
    walk(target)
    if (target.join() === goal.join()) {
      mark('island')
      effect(980, prefs.volume)
    }
  }
  useEffect(() => {
    const c = canvas.current!.getContext('2d')!
    const rect = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
    for (let i = 0; i < 21; i++)
      for (let j = 0; j < 12; j++) {
        const x = i * 16,
          y = j * 16
        const a =
          Math.sin(i * 0.51 + (n % 47)) +
          Math.cos(j * 0.69 + (n % 61)) +
          Math.sin((i + j) * 0.86 + (n % 174)) * 0.52
        const r = Math.abs(Math.sin(i * 19 + j * 217 + n) * 777) % 1
        rect(
          x,
          y,
          16,
          16,
          a < -0.7
            ? '#33529b'
            : a < -0.34
              ? '#56aacc'
              : a < 0
                ? '#ffd698'
                : a < 1
                  ? '#64b78b'
                  : '#4c917a',
        )
        if (a < -0.34) rect(x + 3, y + Math.floor(r * 13), 7, 1, '#94ecee')
        else if (a > 0 && r > 0.45) {
          rect(x + 6, y + 10, 3, 5, '#553252')
          rect(x + 2, y + 6, 11, 6, '#1d5a61')
          rect(x + 4, y + 3, 7, 6, '#34756a')
          rect(x + 6, y, 3, 7, '#a4da83')
        } else rect(x + Math.floor(r * 12), y + 8, 2, 2, '#fbfbab')
      }
    const x = goal[0] * 16,
      y = goal[1] * 16
    rect(x + 1, y + 4, 14, 11, '#3d2552')
    rect(x + 3, y + 6, 10, 7, '#ffae3f')
    rect(x + 7, y + 8, 2, 4, '#fff')
    const px = pos[0] * 16,
      py = pos[1] * 16
    rect(px + 1, py + 2, 14, 13, '#301941')
    rect(px + 3, py + 3, 10, 10, '#ffdb61')
    rect(px + 9, py + 5, 2, 3, '#291936')
    rect(px + 11, py + 8, 5, 3, '#fa8145')
  }, [pos, n])
  return (
    <div className="utility">
      <h2>{es ? 'Islas de Pío' : 'Pío Islands'}</h2>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          set(draft)
          walk([10, 6])
        }}
      >
        <input
          aria-label="Seed"
          value={draft}
          required
          maxLength={30}
          onChange={(e) => edit(e.target.value)}
        />
        <button>{es ? 'Generar' : 'Generate'}</button>
      </form>
      <canvas className="island" width="336" height="192" ref={canvas} />
      <div className="row">
        {['←', '↑', '↓', '→'].map((l, i) => (
          <button
            key={l}
            onClick={() => step([-1, 0, 0, 1][i], [0, -1, 1, 0][i])}
          >
            {l}
          </button>
        ))}
        {pos.join() === goal.join()
          ? '★ ZIP = 5'
          : es
            ? 'Encuentra el cofre'
            : 'Find the chest'}
      </div>
    </div>
  )
}
