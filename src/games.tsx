import { useEffect, useState, useRef } from 'react'
import { type OS, type App, effect } from './system'
type GameProps = { os: OS; win: () => void }
function Rogue({ os: { es }, win }: GameProps) {
  const [g, update] = useState(() => floor(1, 6, 1))
  function floor(level: number, hp: number, attack: number) {
    const map = Array.from({ length: 36 }, () => Math.random())
    return { level, hp, attack, map, pos: 0 }
  }
  function go(i: number) {
    const { level, hp, attack, map, pos } = g
    if (
      !hp ||
      Math.abs((i % 6) - (pos % 6)) +
        Math.abs(Math.floor(i / 6) - Math.floor(pos / 6)) !==
        1
    )
      return
    if (i === 35) {
      if (level === 3) win()
      else update(floor(level + 1, Math.min(hp + 1, 8), attack))
      return
    }
    const hit = map[i]
    const next = map.slice()
    next[i] = 0
    update({
      ...g,
      pos: i,
      map: next,
      hp: Math.max(
        0,
        Math.min(
          8,
          hp +
            (hit > 0.92
              ? 2
              : hit > 0.81
                ? 0
                : hit > 0.53
                  ? -Math.max(1, level + 1 - attack)
                  : 0),
        ),
      ),
      attack: attack + Number(hit > 0.81 && hit <= 0.92),
    })
  }
  return (
    <>
      <p>
        /src/{g.level} · ♥ {g.hp} · ⚔ {g.attack} ·{' '}
        {es
          ? 'Toca una casilla vecina. Llega a las tres salidas.'
          : 'Tap adjacent tiles. Reach all three exits.'}
      </p>
      <div className="rogue">
        {g.map.map((v, i) => (
          <button key={i} onClick={() => go(i)}>
            {i === g.pos
              ? '🐥'
              : i === 35
                ? '📂'
                : v > 0.92
                  ? '♥'
                  : v > 0.81
                    ? '⚔'
                    : v > 0.53
                      ? '🐛'
                      : '·'}
          </button>
        ))}
      </div>
      {!g.hp && <p>GAME OVER</p>}
    </>
  )
}
function Dev({ os: { es }, win }: GameProps) {
  const [g, set] = useState({ day: 1, energy: 4, code: 0, tests: 0, stars: 0 })
  function action(i: number) {
    let { day, energy, code, tests, stars } = g
    if (i === 0) {
      energy--
      code++
    }
    if (i === 1) {
      energy--
      tests++
    }
    if (i === 2) energy = 5
    if (i === 3) {
      stars += tests ? Math.min(code, tests * 2) * 3 : 1
      tests = 0
      code = 0
    }
    if (stars >= 18) win()
    set({ day: day + 1, energy, code, tests, stars })
  }
  return (
    <>
      <p>
        {es
          ? 'Consigue 18 estrellas en 14 días. Cada prueba cubre dos módulos. Publicar con pruebas da tres estrellas por módulo cubierto.'
          : 'Get 18 stars in 14 days. Each test covers two modules. Ship tested modules for three stars each.'}
      </p>
      <div className="metrics">
        <b>☀ {g.day}/14</b>
        <b>⚡ {g.energy}</b>
        <b>Code {g.code}</b>
        <b>Tests {g.tests}</b>
        <b>★ {g.stars}</b>
      </div>
      {g.day > 14 ? (
        'GAME OVER'
      ) : (
        <div className="row">
          {(es
            ? ['Programar', 'Probar', 'Dormir', 'Publicar']
            : ['Code', 'Test', 'Sleep', 'Ship']
          ).map((a, i) => (
            <button
              disabled={(!g.energy && i < 2) || (i === 3 && !g.code)}
              key={a}
              onClick={() => action(i)}
            >
              {a}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
function Defense({ os: { es, stack }, win }: GameProps) {
  const [towers, set] = useState<number[]>([]),
    [running, run] = useState(false),
    [g, play] = useState({
      tick: 0,
      cash: 6,
      hp: 5,
      bugs: [] as { x: number; y: number; hp: number }[],
    })
  useEffect(() => {
    if (!running || !g.hp || stack.at(-1) !== 'games') return
    if (g.tick > 72 && !g.bugs.length) {
      win()
      return
    }
    const id = setTimeout(() => {
      let { cash, hp, tick } = g
      const bugs = g.bugs.map((b) => ({ ...b, x: b.x + 1 }))
      if (tick % 4 === 0 && tick < 72)
        bugs.push({
          x: 0,
          y: Math.floor(tick / 4) % 3,
          hp: tick < 24 ? 1 : tick < 48 ? 2 : 3,
        })
      for (const tower of towers) {
        const target = bugs.find(
          (b) => b.hp > 0 && b.y === Math.floor(tower / 8) && b.x === tower % 8,
        )
        if (target) target.hp--
      }
      for (const b of bugs)
        if (!b.hp) cash++
        else if (b.x >= 7) hp--
      play({
        cash,
        hp,
        tick: tick + 1,
        bugs: bugs.filter((b) => b.hp > 0 && b.x < 7),
      })
    }, 350)
    return () => clearTimeout(id)
  }, [running, g, towers, stack])
  return (
    <>
      <p>
        {es
          ? 'Coloca torres en los tres carriles. Cada una cuesta 2 y resta 1 de vida al virus que la cruza.'
          : 'Place towers in three lanes. Each costs 2 and hits passing viruses for 1.'}
      </p>
      <div className="row">
        <button disabled={!g.hp} onClick={() => run(!running)}>
          {running ? 'Ⅱ' : '▶'}
        </button>{' '}
        ♥ {g.hp} · $ {g.cash} · {Math.min(3, 1 + Math.floor(g.tick / 24))}/3
      </div>
      <div className="lanes">
        {Array.from({ length: 24 }, (_, i) => (
          <button
            key={i}
            disabled={
              i % 8 === 7 || towers.includes(i) || g.cash < 2 || g.hp <= 0
            }
            onClick={() => {
              set([...towers, i])
              play({ ...g, cash: g.cash - 2 })
            }}
          >
            {g.bugs.some((b) => b.y * 8 + b.x === i)
              ? '🐛'
              : i % 8 === 7
                ? 'CPU'
                : towers.includes(i)
                  ? '◆'
                  : '+'}
          </button>
        ))}
      </div>
      {!g.hp && 'GAME OVER'}
    </>
  )
}
function Jump({ os: { es, stack }, win }: GameProps) {
  const active = useRef(false)
  active.current = stack.at(-1) === 'games'
  const keys = useRef(new Set<string>()),
    [pos, set] = useState([6, 85]),
    [lost, end] = useState(false)
  const pads = [
    [0, 90, 26],
    [30, 73, 23],
    [63, 55, 22],
    [38, 37, 19],
    [9, 20, 20],
  ]
  useEffect(() => {
    let x = 6,
      y = 85,
      dy = 0,
      standing = true
    const id = setInterval(() => {
      if (!active.current) {
        keys.current.clear()
        return
      }
      const k = keys.current
      if (standing && k.has('up')) {
        dy = -4.8
        standing = false
      }
      x = Math.max(
        0,
        Math.min(
          95,
          x + (Number(k.has('right')) - Number(k.has('left'))) * 1.65,
        ),
      )
      const old = y + 5
      dy += 0.42
      y += dy
      standing = false
      pads.forEach(([left, top, w], i) => {
        if (
          dy > 0 &&
          old <= top &&
          y + 5 >= top &&
          x + 4 > left &&
          x < left + w
        ) {
          y = top - 5
          dy = 0
          standing = true
          if (i === 4) win()
        }
      })
      if (y > 105) {
        end(true)
        clearInterval(id)
      }
      set([x, y])
    }, 30)
    const arrows: Record<string, string> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      Space: 'up',
      ArrowUp: 'up',
    }
    const down = (e: KeyboardEvent) => {
      if (active.current && arrows[e.code]) {
        e.preventDefault()
        keys.current.add(arrows[e.code])
      }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(arrows[e.code])
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      clearInterval(id)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])
  return (
    <>
      <p>
        {es
          ? 'Salta hasta la estrella. Flechas y espacio.'
          : 'Reach the star. Arrows and space.'}
      </p>
      <div className="jump">
        {pads.map(([x, y, w], i) => (
          <span key={i} style={{ left: x + '%', top: y + '%', width: w + '%' }}>
            {['Start', '📁', 'cmd.exe', '▣', '★'][i]}
          </span>
        ))}
        <img
          style={{ left: pos[0] + '%', top: pos[1] + '%' }}
          src="/retro/posho.svg"
          alt=""
        />
      </div>
      <div className="row">
        {['left', 'up', 'right'].map((k, i) => (
          <button
            style={{ touchAction: 'none' }}
            key={k}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              keys.current.add(k)
            }}
            onLostPointerCapture={() => keys.current.delete(k)}
          >
            {['←', '↑', '→'][i]}
          </button>
        ))}
        {lost && 'GAME OVER'}
      </div>
    </>
  )
}
function Escape({ os: { es, open }, win }: GameProps) {
  const [bad, error] = useState(false)
  return (
    <>
      <p>
        {es
          ? 'Tres dígitos abren la puerta. Localiza las pistas en otras ventanas y vuelve aquí.'
          : 'Three digits open the door. Find clues in other windows and return here.'}
      </p>
      <div className="row">
        {(['hardware', 'corrupt', 'world'] as App[]).map((id, i) => (
          <button key={id} onClick={() => open(id)}>
            {['OLED', 'BIOS / boot.log', 'ZIP'][i]}
          </button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          if (new FormData(e.currentTarget).get('pin') === '385') win()
          else error(true)
        }}
      >
        <input name="pin" inputMode="numeric" aria-label="PIN" maxLength={3} />
        <button>↵</button>
        {bad ? '×' : ''}
      </form>
    </>
  )
}
export function Games(os: OS) {
  const [i, choose] = useState(0),
    [round, restart] = useState(0),
    [won, finish] = useState(false)
  const Game = [Rogue, Defense, Dev, Jump, Escape][i]
  return (
    <div className="utility">
      <div className="row">
        {['Bug Quest', 'CPU Guard', 'Dev Sim', 'Window Hop', 'Escape'].map(
          (n, j) => (
            <button
              key={n}
              aria-pressed={i === j}
              onClick={() => {
                choose(j)
                finish(false)
              }}
            >
              {os.prefs.done.includes('game' + j) ? '★ ' : ''}
              {n}
            </button>
          ),
        )}
      </div>
      {won ? (
        <h2>★ {os.es ? '¡Ganaste!' : 'Victory!'}</h2>
      ) : (
        <Game
          key={round}
          os={os}
          win={() => {
            finish(true)
            os.mark('game' + i)
            os.mark('win')
            effect(820, os.prefs.volume)
          }}
        />
      )}
      <button
        onClick={() => {
          restart(round + 1)
          finish(false)
        }}
      >
        ↻ {os.es ? 'Reiniciar' : 'Restart'}
      </button>
    </div>
  )
}
