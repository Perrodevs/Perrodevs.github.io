import { useEffect, useState } from 'react'
import { registry, type OS, type App, effect } from './system'
import { Room } from './room'
export const shards: App[] = ['terminal', 'files', 'music', 'editor', 'trash']
const missions = ['pet', 'file', 'win', 'egg', 'key', 'skills', 'room']
export const recovered = (p: OS['prefs']) =>
  shards.map((_, i) => p.done.includes(i ? 'chip' + i : 'boss'))
export function Campaign(os: OS) {
  const { es, prefs: p, mark, open, change, fight } = os,
    t = (a: string, b: string) => (es ? a : b)
  const [screen, show] = useState('menu'),
    [scene, next] = useState(0),
    [order, fix] = useState<number[]>([])
  const has = (id: string) => p.done.includes(id)
  const fragments = recovered(p),
    complete = fragments.every(Boolean)
  const finale = has('gold') && missions.every(has)
  useEffect(() => {
    if (
      screen !== 'film' ||
      scene > 3 ||
      !p.motion ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const id = setTimeout(() => next(scene + 1), 2700)
    return () => clearTimeout(id)
  }, [scene, screen, p.motion])
  const lines = es
    ? [
        'En el sector cero vivía un proceso diminuto.',
        'Su trabajo era cuidar los archivos olvidados.',
        'Un día encontró cinco fragmentos de luz.',
        'Poshito abrió la puerta del taller secreto.',
      ]
    : [
        'A tiny process lived in sector zero.',
        'Its job was to guard forgotten files.',
        'One day it found five shards of light.',
        'Poshito opened the door to the secret workshop.',
      ]
  if (screen === 'film')
    return scene === 4 ? (
      <div className="vault">
        <button onClick={() => show('menu')}>← Golden Edition</button>
        <h2>{t('Taller de medianoche', 'Midnight workshop')}</h2>
        <p>
          ★ {p.best} pts ·{' '}
          {p.done.filter((k) => k.startsWith('guardian:')).length}{' '}
          {t('guardianes', 'guardians')}
        </p>
        <Room {...os} secret />
        <button onClick={() => change({ skin: 'royal', theme: 'golden' })}>
          ♛ {t('Equipar corona', 'Equip crown')}
        </button>
      </div>
    ) : (
      <div className="cinema">
        <img key={scene} src="/retro/posho.svg" alt="" />
        <h3>{lines[scene]}</h3>
        <button onClick={() => next(scene + 1)}>
          {t('Continuar', 'Continue')} →
        </button>
      </div>
    )
  if (screen === 'blue')
    return (
      <div className="blue">
        <h2>:( KERNEL_PIO</h2>
        <p>
          {t(
            'Simulación · Ordena los bloques de menor a mayor para reparar el escritorio.',
            'Simulation · Sort blocks in ascending order to repair the desktop.',
          )}
        </p>
        <p>0x05 · 0x02 · 0x08 · 0x01</p>
        {[5, 2, 8, 1].map((n) => (
          <button
            key={n}
            disabled={order.includes(n)}
            onClick={() => {
              if (n !== [1, 2, 5, 8][order.length]) {
                fix([])
                effect(140, p.volume)
                return
              }
              effect(450 + n * 60, p.volume)
              if (n === 8) {
                mark('repair')
                change({ glitch: false })
                show('menu')
                fix([])
              } else fix([...order, n])
            }}
          >
            0{n}
          </button>
        ))}
        <p>{t('Pista para la bóveda', 'Vault clue')} · OLED → BIOS → ZIP</p>
        <button onClick={() => show('menu')}>{t('Regresar', 'Return')}</button>
      </div>
    )
  return (
    <div className="utility campaign">
      <div className="corrupt-banner">
        <img src="/retro/posho.svg" alt="" />
        <div>
          <small>POSHO SYSTEMS / 0x0{fragments.filter(Boolean).length}</small>
          <h2>The Corruption</h2>
          <p>
            {t(
              'Recupera los cinco fragmentos y usa las ventanas contra el núcleo.',
              'Retrieve five fragments and turn the windows against the core.',
            )}
          </p>
        </div>
      </div>
      <div className="row">
        <button
          onClick={() => {
            change({ glitch: !p.glitch })
            if (!p.glitch) effect(90, p.volume)
          }}
        >
          {p.glitch
            ? t('Salir del glitch', 'Exit glitch')
            : t('Corromper escritorio', 'Corrupt desktop')}
        </button>
        <button onClick={() => show('blue')}>
          {has('repair') ? '✓ ' : ''}
          {t('Reparar · Pantalla azul', 'Repair · Blue screen')}
        </button>
        <button onClick={() => open('games')}>
          {t('Arcade II · Escape', 'Arcade II · Escape')}
        </button>
      </div>
      {shards.map((id, i) => (
        <div className="line" key={id}>
          <img src={'/retro/' + registry[id][2] + '.png'} alt="" />
          <code>
            {fragments[i] ? '◆' : '◇'} kernel_fragment_0{i + 1}.dat
          </code>
          <button onClick={() => open(id)}>{registry[id][es ? 0 : 1]} ↗</button>
          {!i && <b>pio ↵</b>}
        </div>
      ))}
      <p>
        {t(
          'Escribe pio en la terminal. Busca después el botón ◆ en la barra de título de cada ventana.',
          'Type pio in Terminal. Then look for ◆ in each window title bar.',
        )}
      </p>
      <div className="row">
        <button disabled={!complete} onClick={() => fight('kernel')}>
          ⚠ {t('Batalla del sistema', 'System battle')}
        </button>
        {has('boss') && (
          <button onClick={() => fight('mutant')}>Poshito.EXE</button>
        )}
        {has('gold') && (
          <button onClick={() => change({ theme: 'golden', glitch: false })}>
            Golden Edition
          </button>
        )}
        <button
          disabled={!finale}
          onClick={() => {
            next(0)
            show('film')
          }}
        >
          {t('Final secreto', 'Secret ending')} · {missions.filter(has).length}
          /7 + Gold
        </button>
      </div>
      <details className="milestone">
        <summary>CLASSIFIED / origin.txt</summary>
        <p>
          {t(
            'Poshito nació de un píxel amarillo olvidado en la memoria de video. Al encender el primer monitor, guardó parte de sí mismo en cinco aplicaciones.',
            'Poshito was born from a yellow pixel left in video memory. When the first monitor powered on, he saved parts of himself in five apps.',
          )}
        </p>
      </details>
      <details className="milestone">
        <summary>CLASSIFIED / boot.log</summary>
        <p>BIOS = 8 · ↑ ↑ ↓ ↓ ← → ← → B A</p>
      </details>
      <h3>{t('Evoluciones', 'Evolutions')}</h3>
      <div className="row">
        {['classic', 'ice', 'ember', 'ghost', 'royal', 'lunar'].map(
          (skin, i) => (
            <button
              key={skin}
              aria-pressed={p.skin === skin}
              disabled={
                ![
                  true,
                  has('pet'),
                  has('boss'),
                  has('mutant'),
                  has('gold'),
                  has('moon'),
                ][i]
              }
              onClick={() => change({ skin })}
            >
              <img className={'skin-' + skin} src="/retro/posho.svg" alt="" />
              {['Pío', 'Ice', 'Ember', 'Ghost', 'Royal', 'Luna'][i]}
            </button>
          ),
        )}
      </div>
      <p>
        {t(
          'Acarícialo y derrota a Mega Poshito, EXE y el núcleo para desbloquear sus formas.',
          'Pet him and beat Mega Poshito, EXE and the core to unlock his forms.',
        )}
      </p>
      {has('konami') && (
        <button onClick={() => change({ theme: 'neon' })}>Neon Edition</button>
      )}
      <details className="milestone">
        <summary>
          {t('Jefes ocultos', 'Hidden bosses')} ·{' '}
          {p.done.filter((k) => k.startsWith('guardian:')).length}/
          {Object.keys(registry).length}
        </summary>
        <p>
          {t(
            'Haz doble clic en el ícono de la barra de título de cualquier ventana.',
            'Double-click the icon in any window title bar.',
          )}
        </p>
        {Object.keys(registry).map((k) => (
          <span key={k}>
            {has('guardian:' + k) ? '★' : '☆'} {k} ·{' '}
          </span>
        ))}
      </details>
    </div>
  )
}
export function Chip({ id, os }: { id: App; os: OS }) {
  const i = shards.indexOf(id)
  if (i < 1 || !os.prefs.done.includes('boss')) return null
  const found = os.prefs.done.includes('chip' + i)
  return (
    <button
      className="shard"
      title={'kernel_fragment_0' + (i + 1) + '.dat'}
      onClick={() => {
        os.mark('chip' + i)
        effect(880, os.prefs.volume)
        os.open('corrupt')
      }}
    >
      {found ? '✓' : '◆'}
    </button>
  )
}
