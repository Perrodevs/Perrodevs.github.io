import { Campaign } from './campaign'
import { Plaza } from './plaza'
import { Games } from './games'
import { Oracle, Hardware, Tasks, Architect } from './labplus'
import { World, TimeMachine } from './dimensions'
import { useState, useEffect, useRef } from 'react'
import { type App, type OS, registry, effect } from './system'
import { Library } from './library'
import { Player, Arcade, Editor } from './play'
import { Room } from './room'
import data from './generated/catalog.json'
import challenge from './generated/challenge.json'
export function Pet({ prefs, mark, es, stack }: OS) {
  const active = stack.at(-1)
  const [chat, talk] = useState('')
  const pet = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!active) return
    talk(
      prefs.done.includes('boss') &&
        !prefs.done.includes('gold') &&
        ['trash', 'files', 'music', 'editor'].includes(active)
        ? '◆ kernel_fragment…'
        : active === 'terminal'
          ? '$ pio ▏'
          : (es ? '¿Exploramos ' : 'Explore ') +
            registry[active][es ? 0 : 1] +
            '?',
    )
    const timeout = setTimeout(() => talk(''), 3200)
    let bored = window.setTimeout(() => talk(es ? '¿Jugamos?' : 'Play?'), 20000)
    const follow = (e: PointerEvent) => {
      clearTimeout(bored)
      bored = window.setTimeout(() => talk(es ? '¿Jugamos?' : 'Play?'), 20000)
      const node = pet.current
      if (
        !node ||
        !prefs.motion ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      const x = node.getBoundingClientRect().left + node.offsetWidth / 2
      const distance = e.clientX - x
      if (
        e.clientY > innerHeight - 185 &&
        Math.abs(distance) > 32 &&
        Math.abs(distance) < 240
      ) {
        node.style.animationPlayState = 'paused'
        node.style.translate =
          Math.max(
            -145,
            Math.min(
              145,
              parseFloat(node.style.translate || '0') + Math.sign(distance) * 5,
            ),
          ) + 'px'
        node.style.setProperty('--facing', distance < 0 ? '-1' : '1')
      } else if (e.clientY < innerHeight - 210) {
        node.style.animationPlayState = ''
        node.style.translate = ''
        node.style.removeProperty('--facing')
      }
    }
    window.addEventListener('pointermove', follow)
    return () => {
      clearTimeout(timeout)
      clearTimeout(bored)
      window.removeEventListener('pointermove', follow)
    }
  }, [active, prefs.motion])
  const [mood, set] = useState('walk'),
    timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function react(state: string) {
    clearTimeout(timer.current)
    set(state)
    timer.current = window.setTimeout(() => set('walk'), 1800)
  }
  return (
    <button
      ref={pet}
      className={'pet ' + mood + ' skin-' + prefs.skin}
      aria-label={es ? 'Acariciar a Poshito' : 'Pet Poshito'}
      onPointerEnter={() => react('look')}
      onClick={() => {
        mark('pet')
        talk('')
        react('happy')
        effect(880, prefs.volume)
      }}
    >
      {chat && <span>{chat}</span>}
      <i>{mood === 'happy' ? '♥' : mood === 'look' ? '!' : 'zZ'}</i>
      <img src="/retro/posho.svg" alt="" />
    </button>
  )
}
export function Sky({ weather }: { weather: string }) {
  return (
    <div className={'weather ' + weather} aria-hidden="true">
      {Array.from({ length: weather === 'stars' ? 4 : 80 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 47) % 103) + '%',
            animationDelay: -(i * 0.731) + 's',
            animationDuration:
              weather === 'stars'
                ? 9 + i * 4 + 's'
                : 0.6 + (i % 8) * 0.06 + 's',
          }}
        />
      ))}
    </div>
  )
}
export function Saver({ wake }: { wake: () => void }) {
  return (
    <button className="screensaver" onClick={wake} onPointerMove={wake}>
      <span>
        <b>
          <img src="/retro/posho.svg" alt="" />
          poshoOS
        </b>
      </span>
    </button>
  )
}
export async function fullscreen(es: boolean) {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    alert(
      es
        ? 'Pantalla completa no disponible en este navegador.'
        : 'Fullscreen is unavailable in this browser.',
    )
  }
}
export function Extras({
  os,
  id,
  sleep,
}: {
  os: OS
  id: App
  sleep: () => void
}) {
  const { prefs: p, change, es, open } = os,
    t = (a: string, b: string) => (es ? a : b)
  const [empty, clear] = useState(false)
  const tasks = [
    ['pet', 'Acaricia a Poshito', 'Pet Poshito'],
    ['file', 'Encuentra el archivo oculto', 'Find the hidden file'],
    ['win', 'Gana una partida', 'Win a game'],
    ['egg', 'Prueba «pio» en la terminal', 'Try “pio” in Terminal'],
    ['key', 'Pulsa Alt + P', 'Press Alt + P'],
    ['skills', 'Explora las habilidades', 'Explore skills'],
    ['room', 'Visita mi habitación', 'Visit my room'],
  ]
  const progress = tasks.filter(([key]) => p.done.includes(key)).length
  const locked = (v: string) =>
    (v === 'aurora' && progress < 3) ||
    (v === 'solar' && progress < tasks.length)
  switch (id) {
    case 'corrupt':
      return <Campaign {...os} />
    case 'plaza':
      return <Plaza {...os} />
    case 'tasks':
      return <Tasks {...os} />
    case 'studio':
      return <TimeMachine {...os} />
    case 'architecture':
      return <Architect {...os} />
    case 'hardware':
      return <Hardware {...os} />
    case 'oracle':
      return <Oracle {...os} />
    case 'world':
      return <World {...os} />
    case 'games':
      return <Games {...os} />
  }
  if (id === 'room') return <Room {...os} />
  function body() {
    switch (id) {
      case 'music':
        return <Player {...os} />
      case 'arcade':
        return <Arcade {...os} />
      case 'editor':
        return <Editor {...os} />
      case 'trash':
        return (
          <>
            <h2>{t('Papelera de mentira', 'Pretend trash')}</h2>
            {!empty &&
              [
                [
                  'final_final_v9.zip',
                  t(
                    'La versión definitiva, hasta mañana.',
                    'The final version, until tomorrow.',
                  ),
                ],
                [
                  'bug.exe',
                  t('En mi máquina sí funciona.', 'Works on my machine.'),
                ],
                [
                  'sleep.txt',
                  t('404 · Sueño no encontrado.', '404 · Sleep not found.'),
                ],
              ].map(([file, joke]) => (
                <details className="line" key={file}>
                  <summary>{file}</summary>
                  {joke}
                </details>
              ))}
            <button onClick={() => clear(!empty)}>
              {empty
                ? t('Restaurar bromas', 'Restore jokes')
                : t('Vaciar papelera', 'Empty trash')}
            </button>
          </>
        )
      case 'gear':
        return (
          <>
            <h2>{t('Mi equipo', 'My gear')}</h2>
            {[
              ['pc', 'MacBook Pro · Apple Silicon', 'macOS'],
              ['code', t('Editores', 'Editors'), 'VS Code · Cursor'],
              [
                'term',
                t('Desarrollo', 'Development'),
                'Git · Vite · Docker · GitHub Actions',
              ],
              ['atomlab', t('IA local', 'Local AI'), 'LM Studio · Ollama'],
              ['game', t('Consola', 'Console'), 'Nintendo 3DS · devkitARM'],
            ].map(([icon, a, b]) => (
              <details className="line" key={a}>
                <summary>
                  <img src={'/retro/' + icon + '.png'} alt="" /> {a}
                </summary>
                {b}
              </details>
            ))}
          </>
        )
      case 'quests':
        return (
          <>
            <h2>{t('Logros de poshoDEV', 'poshoDEV achievements')}</h2>
            <div className="metrics">
              <b>★ {data.length} repos</b>
              <b>
                ◆ {new Set(data.map((x) => x.language).filter(Boolean)).size}{' '}
                {t('lenguajes publicados', 'languages published')}
              </b>
              <b>
                ⚑ {challenge.projects.length}/{challenge.total}{' '}
                {t('días', 'days')}
              </b>
            </div>
            <h3>
              {p.name || t('Invitado', 'Guest')} · {progress}/{tasks.length}
            </h3>
            {p.done.includes('boss') && (
              <div className="line">
                🏆 {t('Domador de Poshito', 'Poshito tamer')}
              </div>
            )}
            {tasks.map(([key, a, b]) => (
              <div className="line" key={key}>
                {p.done.includes(key) ? '★' : '☆'} {t(a, b)}
              </div>
            ))}
            <p>
              {progress >= 3
                ? t('¡Aurora desbloqueada!', 'Aurora unlocked!')
                : t(
                    'Completa tres misiones para desbloquear Aurora.',
                    'Finish three missions to unlock Aurora.',
                  )}
            </p>
            <p>
              {progress === tasks.length
                ? t('¡Solar desbloqueado!', 'Solar unlocked!')
                : t(
                    'Completa las siete misiones para activar Solar.',
                    'Complete all seven quests to unlock Solar.',
                  )}
            </p>
            <button onClick={() => open('settings')}>
              {t('Personalizar', 'Customize')}
            </button>
          </>
        )
      case 'settings':
        return (
          <>
            <h2>{t('Centro de control', 'Control center')}</h2>
            <div className="row">
              <button onClick={() => fullscreen(es)}>
                ⛶ {t('Pantalla completa', 'Fullscreen')}
              </button>
              <button onClick={sleep}>
                {t('Protector de pantalla', 'Screen saver')}
              </button>
            </div>
            <label>
              {t('Volumen', 'Volume')} · {p.volume}%{' '}
              <input
                type="range"
                value={p.volume}
                onChange={(e) => change({ volume: +e.target.value })}
                onPointerUp={() => effect(600, p.volume)}
              />
            </label>
            {(
              [
                [
                  'wall',
                  t('Fondo', 'Wallpaper'),
                  ['auto', 'sunset', 'night', 'teal', 'aurora', 'solar'],
                  es
                    ? [
                        'Ciclo día y noche',
                        'Atardecer',
                        'Noche',
                        'Clásico',
                        'Aurora',
                        'Solar',
                      ]
                    : [
                        'Day/night cycle',
                        'Sunset',
                        'Night',
                        'Classic',
                        'Aurora',
                        'Solar',
                      ],
                ],
                [
                  'theme',
                  t('Tema', 'Theme'),
                  ['violet', 'mint', 'pink', 'gold'],
                  es
                    ? ['Violeta', 'Menta', 'Rosa', 'Oro']
                    : ['Violet', 'Mint', 'Pink', 'Gold'],
                ],
                [
                  'weather',
                  t('Clima', 'Weather'),
                  ['none', 'rain', 'storm', 'stars'],
                  es
                    ? ['Despejado', 'Lluvia', 'Tormenta', 'Estrellas fugaces']
                    : ['Clear', 'Rain', 'Storm', 'Shooting stars'],
                ],
                [
                  'cursor',
                  'Cursor',
                  ['auto', 'crosshair', 'pixel'],
                  es
                    ? ['Normal', 'Cruz', 'Pollito']
                    : ['Default', 'Crosshair', 'Chick'],
                ],
              ] as const
            ).map(([key, label, values, names]) => (
              <label key={key}>
                {label}
                <select
                  value={p[key]}
                  onChange={(e) => change({ [key]: e.target.value })}
                >
                  {values.map((v, i) => (
                    <option value={v} key={v} disabled={locked(v)}>
                      {names[i]}
                      {locked(v) ? ' 🔒' : ''}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {(
              [
                ['motion', t('Animaciones', 'Animations')],
                ['contrast', t('Alto contraste', 'High contrast')],
                ['pet', 'Poshito'],
                [
                  'saver',
                  t('Protector tras 2 minutos', 'Screen saver after 2 minutes'),
                ],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type="checkbox"
                  checked={p[key]}
                  onChange={() => change({ [key]: !p[key] })}
                />
              </label>
            ))}
            <button onClick={() => open('quests')}>
              {t('Misiones', 'Quests')}
            </button>
          </>
        )
      default:
        return <Library id={id} os={os} />
    }
  }
  return <div className="utility">{body()}</div>
}
