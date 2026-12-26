import { Chip } from './campaign'
import { Boss, type Encounter } from './boss'
import { soundBank } from './duel'
import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type PointerEvent,
} from 'react'
import { github, pagePath, type Locale } from './content'
import { mountWallpaper } from './art/wallpaper.js'

import {
  apps,
  registry,
  defaults,
  readPrefs,
  effect,
  type App,
  type OS,
  type Prefs,
} from './system'
import { Extras, Pet, Saver, Sky, fullscreen } from './extras'
import { latest } from './library'
import data from './generated/catalog.json'
const retro = 'https://perrodevs.github.io/RetroOS/'
const Icon = ({ name }: { name: string }) => (
  <img className="sprite" alt="" src={'/retro/' + name + '.png'} />
)
function Wallpaper({ night, motion }: { night: boolean; motion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(
    () => mountWallpaper(canvas.current!, night ? 'night' : 'sunset', motion),
    [night, motion],
  )
  return <canvas id="wall" ref={canvas} aria-hidden="true" />
}
function Clock() {
  const [time, set] = useState('')
  useEffect(() => {
    function tick() {
      set(new Date().toTimeString().slice(0, 5))
    }
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])
  return <time>{time}</time>
}
function Terminal({
  es,
  open,
  prefs,
  mark,
  summon,
  change,
}: OS & { summon: () => void }) {
  const [lines, set] = useState<string[]>([])
  const help = es
    ? 'ayuda · proyectos · perfil · reto · limpiar · whoami · skills · github · neofetch · ls · corrupt · repair · kernel'
    : 'help · projects · about · challenge · clear · whoami · skills · github · neofetch · ls · corrupt · repair · kernel'
  const aliases = new Map([
    ['ayuda', 'help'],
    ['github', 'hub'],
    ['habilidades', 'skills'],
    ['proyectos', 'projects'],
    ['perfil', 'about'],
    ['reto', 'challenge'],
    ['limpiar', 'clear'],
  ])
  return (
    <div className="console">
      <p>poshoOS ~ {es ? 'Comandos' : 'Commands'}</p>
      {help}
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const input = e.currentTarget.elements.namedItem(
            'command',
          ) as HTMLInputElement
          const typed = input.value.trim().toLowerCase()
          const command = aliases.get(typed) ?? typed
          input.value = ''
          if (command === 'clear') return set([])
          const app = apps.find((id) => id === command)
          const output: Record<string, string> = {
            whoami: prefs.name || (es ? 'Invitado' : 'Guest'),
            neofetch:
              'poshoOS 2.0 · ' +
              innerWidth +
              '×' +
              innerHeight +
              ' · ' +
              data.length +
              ' repos · ' +
              prefs.theme,
            ls: apps.join(' '),
            pio: '★ Pío pío!',
          }
          if (command === 'corrupt') change({ glitch: true })
          if (command === 'repair') {
            change({ glitch: false })
            return set([...lines, '✓ OK'])
          }
          if (command === 'kernel') {
            open('corrupt')
            return set([
              ...lines,
              es
                ? '◆ Busca los fragmentos en las barras de título.'
                : '◆ Look for shards in title bars.',
            ])
          }
          if (command === 'pio') {
            mark('egg')
            summon()
          }
          if (Object.hasOwn(output, command))
            return set([...lines, '$ ' + typed, output[command]])
          set(
            [
              ...lines,
              '$ ' + typed,
              app
                ? '→ ' + typed
                : command === 'help'
                  ? help
                  : es
                    ? 'Comando desconocido. Escribe ayuda.'
                    : 'Unknown command. Type help.',
            ].slice(-80),
          )
          if (app) open(app)
          requestAnimationFrame(() =>
            input.scrollIntoView({ block: 'nearest' }),
          )
        }}
      >
        ${' '}
        <input
          name="command"
          aria-label={es ? 'Comando' : 'Command'}
          autoComplete="off"
          spellCheck="false"
        />
      </form>
    </div>
  )
}

function Panel({
  os,
  id,
  name,
  active,
  es,
  focus,
  minimize,
  close,
  children,
}: {
  os: OS
  id: App
  name: string
  active: boolean
  es: boolean
  focus: () => void
  minimize: () => void
  close: () => void
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [snap, dock] = useState('')
  const [full, maximize] = useState(false)
  useEffect(() => {
    if (active) {
      const el = panel.current!
      if (!el.contains(document.activeElement))
        (el.querySelector('input') || el).focus({ preventScroll: true })
    }
  }, [active])
  useEffect(() => {
    const reset = () => {
      panel.current?.removeAttribute('style')
      panel.current?.style.removeProperty('top')
    }
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [])
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (
      full ||
      e.button !== 0 ||
      (e.target as HTMLElement).closest('button') ||
      matchMedia('(max-width:760px)').matches
    )
      return
    const bar = e.currentTarget,
      el = panel.current!,
      rect = el.getBoundingClientRect()
    const dx = e.clientX - rect.left,
      dy = e.clientY - rect.top
    if (snap) {
      dock('')
      el.style.left = rect.left + 'px'
      el.style.top = '0px'
      el.style.width = rect.width + 'px'
      el.style.height = Math.round(rect.height * 0.8) + 'px'
    }
    bar.onpointerup = (ev) => {
      if (ev.clientX < 16 || ev.clientX > innerWidth - 16)
        dock(ev.clientX < 16 ? 'left' : 'right')
      else if (ev.clientY < 10) maximize(true)
    }
    bar.setPointerCapture(e.pointerId)
    bar.onpointermove = (ev) => {
      el.style.left =
        Math.max(
          0,
          Math.min(ev.clientX - dx, el.parentElement!.clientWidth - rect.width),
        ) + 'px'
      el.style.top =
        Math.max(
          0,
          Math.min(
            ev.clientY - dy,
            el.parentElement!.clientHeight - el.offsetHeight,
          ),
        ) + 'px'
    }
    bar.onlostpointercapture = () => (bar.onpointermove = null)
  }
  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label={name}
      className={
        'panel ' + id + (full ? ' maximized' : snap ? ' snap ' + snap : '')
      }
      onPointerDownCapture={focus}
      onFocus={focus}
    >
      <div
        className="titlebar"
        onPointerDown={drag}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest('button')) maximize(!full)
        }}
      >
        <button
          className="guardian"
          aria-label={es ? 'Jefe oculto' : 'Hidden boss'}
          onDoubleClick={() => os.fight('guardian:' + id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') os.fight('guardian:' + id)
          }}
        >
          <Icon name={registry[id][2]} />
        </button>
        <strong>{name}</strong>
        <Chip os={os} id={id} />
        <button aria-label={es ? 'Minimizar' : 'Minimize'} onClick={minimize}>
          −
        </button>
        <button
          aria-label={
            full
              ? es
                ? 'Restaurar'
                : 'Restore'
              : es
                ? 'Maximizar'
                : 'Maximize'
          }
          onClick={() => maximize(!full)}
        >
          □
        </button>
        <button aria-label={es ? 'Cerrar' : 'Close'} onClick={close}>
          ×
        </button>
      </div>
      <div className="pane">{children}</div>
      {!full && !snap && (
        <div
          className="grip"
          onPointerDown={(e) => {
            const handle = e.currentTarget,
              el = panel.current!,
              r = el.getBoundingClientRect()
            handle.setPointerCapture(e.pointerId)
            handle.onpointermove = (ev) => {
              el.style.width =
                Math.min(
                  innerWidth - r.left,
                  Math.max(340, ev.clientX - r.left + 6),
                ) + 'px'
              el.style.height =
                Math.min(
                  el.parentElement!.clientHeight - r.top,
                  Math.max(210, ev.clientY - r.top + 6),
                ) + 'px'
            }
            handle.onlostpointercapture = () => (handle.onpointermove = null)
          }}
        />
      )}
    </div>
  )
}

function Boot({
  locale,
  close,
  os,
}: {
  locale: Locale
  close: () => void
  os: OS
}) {
  const [phase, step] = useState(0),
    [nick, rename] = useState(os.prefs.name)
  useEffect(() => {
    if (phase !== 1 && phase !== 2) return
    const timer = setTimeout(() => step(phase + 1), phase === 1 ? 1300 : 1450)
    return () => clearTimeout(timer)
  }, [phase])
  const [choice, choose] = useState(locale)
  const es = choice === 'es'
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLButtonElement>('button[type=submit]')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="boot"
      lang={choice}
      aria-label="poshoOS"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="titlebar">
        <Icon name="pc" />
        <strong>{es ? 'Inicio del sistema' : 'System startup'}</strong>
        <button aria-label={es ? 'Cerrar' : 'Close'} onClick={close}>
          ×
        </button>
      </div>
      {phase === 1 || phase === 2 ? (
        <button className="bios" onClick={() => step(3)}>
          {phase === 1 ? (
            <pre>
              {[
                'poshoBIOS · ' + os.prefs.era,
                'CPU .... ' + navigator.hardwareConcurrency,
                'LCD .... ' + innerWidth + ' × ' + innerHeight,
                'C:/ .... ' + data.length + ' repos',
                'Poshito .... OK',
                es ? 'Iniciando…' : 'Starting…',
              ].map((line, i) => (
                <span key={i} style={{ animationDelay: i * 0.16 + 's' }}>
                  {line}
                </span>
              ))}
            </pre>
          ) : (
            <>
              <img src="/retro/posho.svg" alt="" />
              poshoOS
              <progress />
            </>
          )}
          <small>{es ? 'Saltar' : 'Skip'} ↵</small>
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!phase) {
              effect(720, os.prefs.volume)
              step(
                os.prefs.motion &&
                  !matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 1
                  : 3,
              )
              return
            }
            os.change({ name: nick.trim() })
            try {
              localStorage.setItem(
                'posho-v2',
                JSON.stringify({ ...os.prefs, name: nick.trim() }),
              )
              localStorage.setItem('pollodev-language', choice)
            } catch {}
            if (choice !== locale)
              location.replace(pagePath(choice) + '#welcome')
            else close()
          }}
        >
          <div className="screen">
            <img
              style={{ imageRendering: 'pixelated' }}
              src={phase === 3 ? '/retro/posho.svg' : '/retro/pc.png'}
              alt=""
            />
            <div>
              <h2 id="boot-title">
                posho<span>OS</span>
              </h2>
              <p>{es ? 'Portafolio de poshoDEV' : 'poshoDEV’s portfolio'}</p>
            </div>
          </div>
          {!phase && (
            <label className="era-picker">
              {es ? 'Época' : 'Era'}
              <select
                value={os.prefs.era}
                onChange={(e) => os.change({ era: e.target.value })}
              >
                {['poshoOS', '1985', '1995', '2005', '2050'].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
          )}
          {phase === 3 && (
            <label>
              {es ? 'Alias local (opcional)' : 'Local nickname (optional)'}
              <input
                autoFocus
                maxLength={24}
                autoComplete="off"
                placeholder={es ? 'Invitado' : 'Guest'}
                value={nick}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
          )}
          <div
            className="boot-options"
            role="group"
            aria-label={es ? 'Idioma' : 'Language'}
          >
            {(['es', 'en'] as const).map((lang) => (
              <button
                type="button"
                lang={lang}
                key={lang}
                aria-pressed={choice === lang}
                onClick={() => choose(lang)}
              >
                {choice === lang ? '● ' : '○ '}
                {lang === 'es' ? 'Español' : 'English'}
              </button>
            ))}
          </div>
          <button type="submit">
            <span aria-hidden="true">⏻</span>{' '}
            {phase === 3
              ? nick.trim()
                ? es
                  ? 'Entrar'
                  : 'Sign in'
                : es
                  ? 'Entrar como invitado'
                  : 'Continue as guest'
              : es
                ? 'Encender poshoOS'
                : 'Power on poshoOS'}
          </button>
        </form>
      )}
    </dialog>
  )
}

export function Desktop({
  locale,
  projects,
  about,
  challenge,
}: {
  locale: Locale
  projects: ReactNode
  about: ReactNode
  challenge: ReactNode
}) {
  const es = locale === 'es'
  const labels = Object.fromEntries(
    apps.map((id) => [id, registry[id][es ? 0 : 1]]),
  ) as Record<App, string>
  const [prefs, update] = useState(defaults),
    [ready, init] = useState(false),
    [saving, sleep] = useState(false)
  const [context, point] = useState<{ x: number; y: number } | null>(null)
  const [hour, time] = useState(12)
  const night =
    prefs.wall === 'night' ||
    prefs.wall === 'aurora' ||
    (prefs.wall === 'auto' && (hour >= 19 || hour < 6))
  function change(patch: Partial<Prefs>) {
    update((old) => ({ ...old, ...patch }))
  }
  function mark(key: string) {
    update((old) =>
      old.done.includes(key) ? old : { ...old, done: [...old.done, key] },
    )
  }
  useEffect(() => {
    update(readPrefs())
    init(true)
    const tick = () => time(new Date().getHours())
    tick()
    const clock = setInterval(tick, 60000)
    return () => clearInterval(clock)
  }, [])
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem('posho-v2', JSON.stringify(prefs))
      } catch {}
  }, [prefs, ready])
  const [opened, setOpened] = useState<App[]>(['welcome']),
    [stack, setStack] = useState<App[]>(['welcome'])
  const [menu, showMenu] = useState(false)
  const [battle, encounter] = useState<Encounter | null>(null)
  const [boot, setBoot] = useState(false)
  useEffect(() => {
    if (!location.hash && !location.search) setBoot(true)
  }, [])
  const active = stack.at(-1)
  const [repository, browse] = useState(data[0].name)
  const [midnight, moon] = useState(false)
  const [secret, notice] = useState(false)
  useEffect(() => {
    function check() {
      const now = new Date()
      moon(now.getHours() === 0 && now.getMinutes() < 5)
    }
    check()
    const timer = setInterval(check, 15000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    let sequence = ''
    const code = '↑↑↓↓←→←→ba',
      map: Record<string, string> = {
        ArrowLeft: '←',
        ArrowRight: '→',
        ArrowDown: '↓',
        ArrowUp: '↑',
      }
    function listen(e: KeyboardEvent) {
      if (
        boot ||
        battle ||
        e.repeat ||
        (e.target as HTMLElement)?.closest?.('input,textarea')
      )
        return
      sequence = (sequence + (map[e.key] || e.key.toLowerCase())).slice(-10)
      if (sequence === code) {
        mark('konami')
        change({ theme: 'neon' })
        notice(true)
      }
    }
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [boot, battle])
  function fight(mode: string) {
    const audio = soundBank(prefs.volume)
    audio.cue('summon')
    encounter({
      mode,
      audio,
      origin: document.querySelector('.pet img')?.getBoundingClientRect(),
    })
  }
  const os: OS = {
    es,
    open,
    prefs,
    change,
    mark,
    repository,
    browse,
    opened,
    stack,
    close: (id) => hide(id, true),
    fight,
  }
  useEffect(() => {
    if (
      battle ||
      boot ||
      !prefs.saver ||
      active === 'demos' ||
      active === 'studio'
    )
      return
    let timer = 0
    const reset = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => sleep(true), 120000)
    }
    reset()
    const types = ['pointermove', 'keydown', 'pointerdown', 'wheel']
    types.forEach((k) => window.addEventListener(k, reset))
    return () => {
      clearTimeout(timer)
      types.forEach((k) => window.removeEventListener(k, reset))
    }
  }, [battle, boot, prefs.saver, active, saving])
  function open(id: App) {
    if (id === 'room' || id === 'skills') mark(id)
    if (id === 'news') change({ read: latest })
    point(null)
    if (ready) effect(540, prefs.volume)
    showMenu(false)
    setOpened((list) => (list.includes(id) ? list : [...list, id]))
    setStack((list) =>
      list.at(-1) === id ? list : [...list.filter((x) => x !== id), id],
    )
  }
  function hide(id: App, close = false) {
    effect(close ? 260 : 380, prefs.volume)
    setStack((list) => list.filter((x) => x !== id))
    if (close) setOpened((list) => list.filter((x) => x !== id))
  }
  useEffect(() => {
    const route = () => {
      if (location.hash) setBoot(false)
      if (location.hash === '#contact') return open('welcome')
      const id = apps.find((x) => '#' + x === location.hash)
      if (id) open(id)
    }
    route()
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (battle) return
      if (saving) {
        e.preventDefault()
        sleep(false)
        return
      }
      if (!boot && e.altKey && e.code === 'KeyP') {
        e.preventDefault()
        mark('key')
        open('quests')
        return
      }
      if (!boot && e.key === 'Escape' && context) {
        point(null)
        return
      }
      if (!boot && e.key === 'Escape') {
        if (menu) showMenu(false)
        else if (active) hide(active)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [battle, active, menu, boot, context, saving, prefs.volume])
  const contents = {
    welcome: (
      <div className="hello">
        <img className="mascot" src="/retro/posho.svg" alt="" />
        <div>
          <p className="hi">{es ? '¡Hola! Soy' : "Hi! I'm"}</p>
          <h1>poshoDEV</h1>
          <p className="intro">
            {es
              ? 'Creo apps de escritorio, videojuegos y herramientas de IA local.'
              : 'I build desktop apps, games and local AI tools.'}
          </p>
          <div className="actions">
            <button onClick={() => open('projects')}>
              <Icon name="docs" />
              {es ? 'Ver proyectos' : 'View projects'}
            </button>
            <a href={github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>
      </div>
    ),
    projects,
    about,
    challenge,
    terminal: <Terminal {...os} summon={() => fight('boss')} />,
  }
  const shortcut = (id: App) => (
    <button key={id} onClick={() => open(id)}>
      <Icon name={registry[id][2]} />
      <span>{labels[id]}</span>
    </button>
  )
  return (
    <main
      className={
        'os era-' +
        prefs.era +
        (prefs.glitch ? ' broken ' : ' ') +
        (midnight ? ' midnight ' : ' ') +
        prefs.theme +
        (prefs.motion ? '' : ' calm') +
        (prefs.contrast ? ' contrast' : '') +
        ' cursor-' +
        prefs.cursor +
        ' wall-' +
        prefs.wall
      }
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('.panel,dialog,.taskbar')) return
        e.preventDefault()
        showMenu(false)
        point({
          x: Math.max(0, Math.min(e.clientX, innerWidth - 230)),
          y: Math.max(0, Math.min(e.clientY, innerHeight - 310)),
        })
      }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest('.context')) point(null)
        if (!(e.target as HTMLElement).closest('.start,.launcher'))
          showMenu(false)
      }}
    >
      {battle && (
        <Boss
          es={es}
          motion={prefs.motion}
          encounter={battle}
          exit={() => {
            encounter(null)
            if (battle.mode !== 'boss') return
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLInputElement>('.console input')
                ?.focus({ preventScroll: true }),
            )
          }}
          transform={() => fight('mutant')}
          key={battle.mode}
          win={(score) => {
            if (battle.mode === 'kernel') {
              mark('gold')
              change({ theme: 'golden', glitch: false })
            } else {
              mark(battle.mode)
              if (battle.mode === 'boss')
                change({ best: Math.max(prefs.best, score) })
            }
          }}
        />
      )}
      {boot && <Boot os={os} locale={locale} close={() => setBoot(false)} />}
      <div className="workspace">
        <Wallpaper night={night} motion={prefs.motion && !saving} />
        {prefs.motion && prefs.weather !== 'none' && (
          <Sky weather={prefs.weather} />
        )}
        {prefs.pet && <Pet {...os} />}
        {prefs.glitch && (
          <button className="repair-tab" onClick={() => open('corrupt')}>
            ⚠ {es ? 'Reparar' : 'Repair'}
          </button>
        )}
        {secret && (
          <button className="secret-message" onClick={() => notice(false)}>
            ★ Neon Edition ×
          </button>
        )}
        {midnight && !prefs.done.includes('moon') && (
          <button
            className="lunar"
            onClick={() => {
              mark('moon')
              change({ skin: 'lunar' })
              open('corrupt')
            }}
          >
            ☾ 00:00
          </button>
        )}
        <nav className="shortcuts" aria-label={es ? 'Escritorio' : 'Desktop'}>
          {(['files', 'projects', 'about', 'room', 'terminal'] as App[]).map(
            shortcut,
          )}
          <a href={retro} target="_blank" rel="noreferrer">
            <Icon name="pc" />
            <span>RetroOS ↗</span>
          </a>
        </nav>
        <nav className="extras">
          {(['arcade', 'music', 'quests', 'settings', 'trash'] as App[]).map(
            shortcut,
          )}
        </nav>
        {apps
          .filter((id) => id in contents || opened.includes(id))
          .map((id) => (
            <div
              key={id}
              className="layer"
              data-active={active === id}
              hidden={!stack.includes(id)}
              style={{ zIndex: stack.indexOf(id) + 1 }}
            >
              <Panel
                os={os}
                id={id}
                name={labels[id] + (id === 'welcome' ? '.exe' : '')}
                active={active === id}
                es={es}
                focus={() => {
                  if (active !== id) open(id)
                }}
                minimize={() => hide(id)}
                close={() => hide(id, true)}
              >
                {id in contents ? (
                  contents[id as keyof typeof contents]
                ) : (
                  <Extras id={id} os={os} sleep={() => sleep(true)} />
                )}
              </Panel>
            </div>
          ))}
      </div>
      {saving && <Saver wake={() => sleep(false)} />}
      {context && (
        <nav
          className="launcher context"
          style={{ top: context.y, left: context.x }}
        >
          {(['settings', 'files', 'room', 'quests'] as App[]).map(shortcut)}
          <button
            onClick={() => {
              point(null)
              setStack([])
            }}
          >
            {es ? 'Ver escritorio' : 'Show desktop'}
          </button>
          <button
            onClick={() => {
              point(null)
              fullscreen(es)
            }}
          >
            ⛶ {es ? 'Pantalla completa' : 'Fullscreen'}
          </button>
        </nav>
      )}
      {menu && (
        <nav className="launcher">
          <strong>
            {prefs.theme === 'golden' ? 'Golden Edition' : 'poshoOS'} ·{' '}
            {prefs.name || (es ? 'Invitado' : 'Guest')}
          </strong>
          <div className="portal">
            {shortcut('corrupt')}
            {shortcut('games')}
            {shortcut('studio')}
            {shortcut('plaza')}
          </div>
          <div className="allapps">
            {apps
              .filter(
                (id) => !['corrupt', 'games', 'studio', 'plaza'].includes(id),
              )
              .map(shortcut)}
          </div>
          <button
            onClick={() => {
              showMenu(false)
              setBoot(true)
            }}
          >
            <Icon name="pc" />
            {es ? 'Pantalla de inicio' : 'Startup screen'}
          </button>
          <a href={pagePath(locale) + '?classic'}>
            {es ? 'Vista clásica' : 'Classic view'}
          </a>
        </nav>
      )}
      <div className="taskbar">
        <button
          className="start"
          aria-expanded={menu}
          onClick={() => showMenu(!menu)}
        >
          <img src="/retro/posho.svg" alt="" />
          {es ? 'Inicio' : 'Start'}
        </button>
        <div className="tasks">
          {opened.map((id) => (
            <button
              key={id}
              aria-label={labels[id]}
              aria-pressed={active === id}
              onClick={() => (active === id ? hide(id) : open(id))}
            >
              <Icon name={registry[id][2]} />
              <span>{labels[id]}</span>
            </button>
          ))}
        </div>
        <div className="tray">
          <button
            aria-label={labels.news}
            onClick={() => open('news')}
            className={prefs.read !== latest ? 'unread' : ''}
          >
            ✉
          </button>
          <button aria-label={labels.settings} onClick={() => open('settings')}>
            ⚙
          </button>
          <button
            className="night"
            aria-label={es ? 'Cambiar fondo' : 'Change wallpaper'}
            aria-pressed={night}
            onClick={() => change({ wall: night ? 'sunset' : 'night' })}
          >
            {night ? '☀' : '☾'}
          </button>
          <a
            href={pagePath(es ? 'en' : 'es') + (active ? '#' + active : '')}
            onClick={() => {
              try {
                localStorage.setItem('pollodev-language', es ? 'en' : 'es')
              } catch {}
            }}
          >
            {es ? 'EN' : 'ES'}
          </a>
          <Clock />
        </div>
      </div>
    </main>
  )
}
