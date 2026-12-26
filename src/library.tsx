import calendar from './generated/contributions.json'
import { useEffect, useState } from 'react'
import data from './generated/catalog.json'
import events from './generated/events.json'
import { github, projects } from './content'
import { newEntries } from './catalog'
import type { App, OS } from './system'

const versions = data
  .flatMap((p) => p.versions.map((v) => ({ ...v, name: p.name })))
  .sort((a, b) => b.date.localeCompare(a.date))
export const latest = [
  ...versions.map((v) => v.date),
  ...data.map((p) => p.updated),
]
  .sort()
  .at(-1)!
const labs = data.filter(
  (p) =>
    p.state === 'beta' || ['nexus', 'gravitylab', 'atomlab'].includes(p.name),
)
const demos = [
  'pino-orbital',
  'just-the-minimum',
  'gravitylab',
  'atomlab',
  'pixelcat',
  'RetroOS',
]
const tech = (p: (typeof data)[number]) => [
  ...new Set([
    ...p.technologies,
    ...(projects.find((x) => x.repo === p.url)?.stack || []),
  ]),
]
export function Library({ id, os }: { id: App; os: OS }) {
  const { es, open, mark } = os,
    t = (a: string, b: string) => (es ? a : b)
  const [query, search] = useState(''),
    [folder, enter] = useState(0),
    [repo, pick] = useState(data[0]),
    [demo, play] = useState(''),
    [raw, show] = useState(false)
  useEffect(() => {
    if (id === 'hub') {
      pick(data.find((p) => p.name === os.repository) || data[0])
      search('')
      show(false)
    }
  }, [os.repository, id])
  const [readme, write] = useState('')
  const [chosen, set] = useState('React')
  const [hidden, toggle] = useState(false)
  const [filter, select] = useState('')
  useEffect(() => {
    if (id !== 'hub' || !raw) return
    const controller = new AbortController()
    write('…')
    fetch(
      'https://raw.githubusercontent.com/Perrodevs/' +
        encodeURIComponent(repo.name) +
        '/HEAD/README.md',
      { signal: controller.signal },
    )
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((s) => {
        if (!controller.signal.aborted) write(s.slice(0, 50000))
      })
      .catch(() => {
        if (!controller.signal.aborted)
          write(
            t(
              'README no disponible. Abre GitHub.',
              'README unavailable. Open GitHub.',
            ),
          )
      })
    return () => controller.abort()
  }, [id, repo, raw, es])
  const folders = [
    t('Proyectos', 'Projects'),
    t('Experimentos', 'Experiments'),
    t('Videojuegos', 'Games'),
    t('IA', 'AI'),
  ]
  const groups = [
    data,
    labs,
    data.filter(
      (p) =>
        p.category === 'games' ||
        ['pixelcat', 'ferrublox', 'PolloUILib'].includes(p.name),
    ),
    data.filter(
      (p) =>
        p.category === 'ai' ||
        ['patchdawn', 'drafty', 'devpulse'].includes(p.name),
    ),
  ]
  const list = (
    id === 'files' ? groups[folder] : id === 'lab' ? labs : data
  ).filter((p) =>
    [p.name, ...tech(p)].join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  const describe = (p: typeof repo) =>
    projects.find((x) => x.repo === p.url)?.summary[es ? 'es' : 'en'] ||
    newEntries[p.name]?.[es ? 'es' : 'en'] ||
    p.description
  const name = (p: typeof repo) =>
    projects.find((x) => x.repo === p.url)?.name ||
    newEntries[p.name]?.name ||
    (p.name === 'retromusic' ? 'RetroMusic' : p.name)
  const releases = (items: typeof versions) =>
    items.map((v) => (
      <a
        className="line"
        key={v.url}
        href={v.url}
        target="_blank"
        rel="noreferrer"
      >
        <time>{v.date}</time>
        <b>{v.name}</b>
        {v.tag} ↗
      </a>
    ))
  const langs = [...new Set(data.map((p) => p.language).filter(Boolean))]
  if (id === 'monitor') {
    const days = [...new Set(events.map((e) => e.date))]
    const graph = Object.entries(calendar)
    const [day, count] =
      graph.find(([d]) => d === query) || graph[graph.length - 1]
    return (
      <>
        <h2>{t('Actividad pública', 'Public activity')}</h2>
        <div className="metrics">
          <b>{data.length} repos</b>
          <b>★ {data.reduce((s, p) => s + p.stars, 0)}</b>
          <b>
            {langs.length} {t('lenguajes', 'languages')}
          </b>
        </div>
        <h3>
          {graph.reduce((sum, [, n]) => sum + n, 0)}{' '}
          {t('contribuciones · 52 semanas', 'contributions · 52 weeks')}
        </h3>
        <div className="calendar-scroll">
          <div className="heat">
            {graph.map(([d, n]) => (
              <button
                key={d}
                title={d + ' · ' + n}
                aria-label={d + ' · ' + n}
                aria-pressed={day === d}
                style={{
                  background: [
                    '#eadff4',
                    '#d2b2ff',
                    '#aa84e2',
                    '#7155a6',
                    '#422870',
                  ][Math.min(4, n)],
                }}
                onClick={() => search(d)}
              />
            ))}
          </div>
        </div>
        <p aria-live="polite">
          {day} · {count} {t('contribuciones', 'contributions')}
        </p>
        <p>
          {t(
            'Repositorios por lenguaje principal',
            'Repositories by primary language',
          )}
        </p>
        {langs.map((l) => (
          <div className="line" key={l}>
            {l}
            <meter
              value={data.filter((p) => p.language === l).length}
              max={data.length}
            />
            {data.filter((p) => p.language === l).length}
          </div>
        ))}
        <h3>{t('Eventos públicos recientes', 'Recent public events')} · UTC</h3>
        <p>
          {t(
            'Muestra de GitHub al compilar. Un envío puede contener varios commits.',
            'GitHub sample at build time. One push can include multiple commits.',
          )}
        </p>
        <a href={github} target="_blank" rel="noreferrer">
          {t(
            'Calendario completo de contribuciones',
            'Full contribution calendar',
          )}{' '}
          ↗
        </a>
        <div className="row">
          {days.map((d) => (
            <button
              key={d}
              aria-pressed={filter === d}
              onClick={() => select(filter === d ? '' : d)}
            >
              {d} · {events.filter((e) => e.date === d).length}
            </button>
          ))}
        </div>
        {events
          .filter((e) => !filter || e.date === filter)
          .map((e, i) => (
            <div key={i} className="line">
              {e.date} · {e.repo} · {e.type}
            </div>
          ))}
      </>
    )
  }
  if (id === 'news')
    return (
      <>
        <h2>{t('Últimas versiones', 'Latest releases')}</h2>
        {releases(versions.slice(0, 6))}
        <h3>{t('Cambios recientes', 'Recent pushes')}</h3>
        {[...data]
          .sort((a, b) => b.updated.localeCompare(a.updated))
          .slice(0, 6)
          .map((p) => (
            <a
              className="line"
              key={p.name}
              href={p.url + '/commits'}
              target="_blank"
              rel="noreferrer"
            >
              {p.updated.slice(0, 10)} · {name(p)} ↗
            </a>
          ))}
      </>
    )
  if (id === 'museum' || id === 'history')
    return (
      <>
        <h2>
          {id === 'museum'
            ? t('Museo de versiones', 'Version museum')
            : t('Mi historia en GitHub', 'My GitHub story')}
        </h2>
        {id === 'history' ? (
          <>
            <p>
              {t(
                'De los controles de Roblox a la IA local y los mundos interactivos. Las fechas corresponden a la creación de los repositorios públicos.',
                'From Roblox controls to local AI and interactive worlds. Dates reflect public repository creation.',
              )}
            </p>
            {[...data]
              .sort((a, b) => a.created.localeCompare(b.created))
              .map((p) => (
                <details key={p.name} className="milestone">
                  <summary>
                    {p.created} · {name(p)}
                  </summary>
                  <p>{describe(p)}</p>
                  <a href={p.url} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                </details>
              ))}
          </>
        ) : (
          <>
            <p>
              {t(
                'Hasta ocho versiones públicas por proyecto. Abre una etiqueta para ver los cambios.',
                'Up to eight public releases per project. Open a tag to see changes.',
              )}
            </p>
            <div className="row">
              <button onClick={() => select('')}>{t('Todas', 'All')}</button>
              {[...new Set(versions.map((v) => v.name))].map((n) => (
                <button
                  key={n}
                  aria-pressed={filter === n}
                  onClick={() => select(n)}
                >
                  {n}
                </button>
              ))}
            </div>
            {releases(versions.filter((v) => !filter || filter === v.name))}
            <h3>{t('Prototipos y pruebas', 'Prototypes and tests')}</h3>
            <button onClick={() => open('lab')}>
              {t('Abrir laboratorio', 'Open lab')}
            </button>
            <a className="line" href="?classic">
              {t('Visitar la portada anterior', 'Visit the original homepage')}{' '}
              ↗
            </a>
          </>
        )}
      </>
    )
  if (id === 'demos')
    return (
      <>
        <h2>{t('Jugar en la ventana', 'Play in this window')}</h2>
        <div className="row">
          {demos.map((n) => (
            <button
              key={n}
              aria-pressed={demo === n}
              onClick={() => play(demo === n ? '' : n)}
            >
              {n}
            </button>
          ))}
        </div>
        {demo ? (
          <>
            <a
              href={'https://perrodevs.github.io/' + demo + '/'}
              rel="noreferrer"
              target="_blank"
            >
              {t('Abrir en otra pestaña', 'Open in new tab')} ↗
            </a>
            <iframe
              title={demo}
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              src={'https://perrodevs.github.io/' + demo + '/'}
            />
          </>
        ) : (
          <p>
            {t(
              'Elige una demo. Si necesita almacenamiento, ábrela en otra pestaña.',
              'Select a demo. If it needs storage, open it in a new tab.',
            )}
          </p>
        )}
        <p>
          {t(
            'Estas dos apps necesitan su propia pestaña',
            'These two apps need a separate tab',
          )}
        </p>
        <div className="row">
          {['flyscope', 'nexus'].map((n) => (
            <a
              key={n}
              href={'https://perrodevs.github.io/' + n + '/'}
              target="_blank"
              rel="noreferrer"
            >
              {n} ↗
            </a>
          ))}
        </div>
      </>
    )
  if (id === 'map' || id === 'skills') {
    const skills = id === 'skills'
    const keys = [...new Set(data.flatMap(tech))]
    const children = skills
      ? data.filter((p) => tech(p).includes(chosen)).map((p) => p.name)
      : tech(repo)
    return (
      <>
        <h2>
          {skills
            ? t('Árbol de habilidades', 'Skill tree')
            : t('Mapa de proyectos', 'Project map')}
        </h2>
        <div className="row">
          {(skills ? keys : data.map((p) => p.name)).map((k) => (
            <button
              key={k}
              aria-pressed={k === (skills ? chosen : repo.name)}
              onClick={() =>
                skills ? set(k) : pick(data.find((p) => p.name === k)!)
              }
            >
              {k}
            </button>
          ))}
        </div>
        <div className="tree">
          <b>{skills ? '◆ ' + chosen : name(repo)}</b>
          <div>
            {children.map((c) => (
              <section key={c}>
                <strong>{c}</strong>
                {(skills
                  ? tech(data.find((p) => p.name === c)!)
                  : data
                      .filter((p) => p !== repo && tech(p).includes(c))
                      .map((p) => p.name)
                ).map((k) => (
                  <button
                    key={k}
                    onClick={() =>
                      skills ? set(k) : pick(data.find((p) => p.name === k)!)
                    }
                  >
                    {k}
                  </button>
                ))}
                {skills && (
                  <a href={github + '/' + c} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                )}
              </section>
            ))}
          </div>
        </div>
        <p>
          {skills
            ? t(
                'Elige una rama para descubrir dónde uso cada herramienta.',
                'Pick a branch to see where I use each tool.',
              )
            : describe(repo)}
        </p>
      </>
    )
  }
  return (
    <>
      {id === 'files' && (
        <div className="row">
          {folders.map((f, i) => (
            <button
              key={f}
              aria-pressed={folder === i}
              onClick={() => {
                enter(i)
                pick(groups[i][0])
                search('')
              }}
            >
              <img src="/retro/docs.png" alt="" />
              {f}
            </button>
          ))}
        </div>
      )}
      {id === 'lab' && (
        <p>
          {t(
            'Betas públicas y simulaciones experimentales.',
            'Public betas and experimental simulations.',
          )}
        </p>
      )}
      <div className="row">
        <input
          aria-label={t('Buscar', 'Search')}
          placeholder={t('Nombre o tecnología', 'Name or technology')}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {id === 'files' && (
          <button onClick={() => toggle(!hidden)}>
            {hidden ? '✓ ' : ''}
            {t('Ocultos', 'Hidden')}
          </button>
        )}
      </div>
      <div className="shelf">
        <div>
          {hidden && (
            <button
              onClick={() => {
                mark('file')
                open('quests')
              }}
            >
              .poshito.txt
            </button>
          )}
          {list.map((p) => (
            <button
              key={p.name}
              aria-pressed={p === repo}
              onClick={() => {
                pick(p)
                show(false)
                if (id === 'hub') os.browse(p.name)
              }}
            >
              {name(p)}
            </button>
          ))}
        </div>
        {list.includes(repo) ? (
          <article>
            <h3>
              {name(repo)} · ★ {repo.stars}
            </h3>
            <p>{describe(repo)}</p>
            <p>{tech(repo).join(' / ')}</p>
            <div className="row">
              <a target="_blank" rel="noreferrer" href={repo.url}>
                GitHub ↗
              </a>
              {id === 'hub' ? (
                <button onClick={() => show(!raw)}>README</button>
              ) : (
                <button
                  onClick={() => {
                    os.browse(repo.name)
                    open('hub')
                  }}
                >
                  RetroHub
                </button>
              )}
              {repo.release && (
                <a href={repo.releaseUrl} target="_blank" rel="noreferrer">
                  {repo.release} ↗
                </a>
              )}
            </div>
            {raw && <pre>{readme}</pre>}
            {repo.image && (
              <img loading="lazy" src={repo.image} alt={repo.name} />
            )}
          </article>
        ) : (
          <p>
            {list.length
              ? t('Selecciona un proyecto', 'Pick a project')
              : t('Sin resultados', 'No results')}
          </p>
        )}
      </div>
    </>
  )
}
