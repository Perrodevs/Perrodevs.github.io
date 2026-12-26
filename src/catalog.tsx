import { useState } from 'react'
import entries from './generated/catalog.json'
import { pagePath, projects, type Locale } from './content'

export const newEntries: Record<
  string,
  { name: string; es: string; en: string; demo?: string }
> = {
  nexus: {
    name: 'NEXUS',
    es: 'Laboratorio de vida artificial que guarda cada mundo en el navegador.',
    en: 'An artificial life lab that saves each world in your browser.',
  },
  'just-the-minimum': {
    name: 'Just the Minimum',
    es: 'Simulador que muestra cuánto pagas en intereses al hacer el pago mínimo de una tarjeta.',
    en: 'See the cost of making only the minimum credit card payment, bill by bill.',
    demo: 'https://perrodevs.github.io/just-the-minimum/',
  },
  spaghetti: {
    name: 'Spaghetti',
    es: 'Extensión de Chrome con un agujero negro en WebGL que se traga el texto de una página y lo devuelve.',
    en: 'A Chrome extension with a WebGL black hole that eats a page word by word and gives it back.',
  },
  drafty: {
    name: 'Drafty',
    es: 'Extensión de Chrome y conector MCP para preparar publicaciones de X con Claude.',
    en: 'A Chrome extension and MCP connector for drafting X posts with Claude.',
  },
  patchdawn: {
    name: 'PatchDawn',
    es: 'Asistente de programación para la terminal de macOS con modelos locales y memoria por proyecto.',
    en: 'A coding assistant for the macOS terminal with local models and project memory.',
  },
  ferrublox: {
    name: 'FerruBlox',
    es: 'Lanzador de Roblox para macOS hecho con Rust y SwiftUI.',
    en: 'A native Roblox launcher for macOS built with Rust and SwiftUI.',
  },
  netrevive: {
    name: 'NetRevive',
    es: 'Herramienta de PowerShell para diagnosticar adaptadores Wi-Fi que desaparecen en Windows.',
    en: 'A PowerShell tool for diagnosing disappearing Wi-Fi adapters on Windows.',
  },
  atomlab: {
    name: 'AtomLab',
    es: 'Tabla periódica interactiva y laboratorio de átomos en 3D.',
    en: 'Interactive periodic table and 3D atomic lab.',
  },
  gravitylab: {
    name: 'GravityLab',
    es: 'Laboratorio interactivo de gravedad y mecánica orbital.',
    en: 'An interactive gravity and orbital mechanics lab.',
  },
  pixelcat: {
    name: 'PixelCat',
    es: 'Una mascota de pixel art que puedes cuidar en el navegador.',
    en: 'A pixel art pet you can care for in your browser.',
  },
  'pino-orbital': {
    name: 'Pino orbital',
    es: 'Árbol interactivo para explorar el orden de llenado de los orbitales atómicos.',
    en: 'An interactive tree showing the filling order of atomic orbitals.',
    demo: 'https://perrodevs.github.io/pino-orbital/',
  },
  RetroOS: {
    name: 'RetroOS',
    es: 'Un escritorio retro para el navegador con editor de código, terminal, juegos y un faro animado.',
    en: 'A retro browser desktop with a code editor, terminal, games and an animated lighthouse.',
    demo: 'https://perrodevs.github.io/RetroOS/',
  },
  flyscope: {
    name: 'FlyScope',
    es: 'Atlas interactivo del cerebro de Drosophila con datos de FlyWire y visualizaciones 3D.',
    en: 'Interactive atlas of the Drosophila brain with FlyWire data and 3D visualizations.',
    demo: 'https://perrodevs.github.io/flyscope/',
  },
  diskscope: {
    name: 'DiskScope',
    es: 'Analizador de almacenamiento para macOS con explorador radial, inspección de dependencias e informes.',
    en: 'Native macOS storage analyzer with a radial explorer, dependency inspection, and reports.',
  },
}

export function Catalog({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [category, setCategory] = useState(''),
    [tech, setTech] = useState(''),
    [state, setState] = useState('')
  const labels: Record<string, string> = {
    multimedia: es ? 'Aplicación multimedia' : 'Multimedia app',
    games: es ? 'Videojuegos' : 'Games',
    ai: es ? 'IA local' : 'Local AI',
    tools: es ? 'Herramientas' : 'Tools',
    software: 'Software',
    beta: 'Beta',
    release: es ? 'Versión publicada' : 'Released',
    source: es ? 'Código publicado' : 'Source available',
    archived: es ? 'Archivado' : 'Archived',
  }
  const visible = entries.filter(
    (p) =>
      (!category || p.category === category) &&
      (!tech || p.technologies.includes(tech)) &&
      (!state || p.state === state),
  )
  function filter(
    label: string,
    values: string[],
    selected: string,
    change: (v: string) => void,
  ) {
    return (
      <label>
        {label}
        <select value={selected} onChange={(e) => change(e.target.value)}>
          <option value="">{es ? 'Todas' : 'All'}</option>
          {[...new Set(values)].sort().map((v) => (
            <option key={v} value={v}>
              {labels[v] || v}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <section className="frame section" id="projects">
      <h2>
        {es ? 'Tienda de proyectos' : 'Project store'}
        <b>.</b>
      </h2>
      <div className="catalog-filters">
        {filter(
          es ? 'Categoría' : 'Category',
          entries.map((p) => p.category),
          category,
          setCategory,
        )}
        {filter(
          es ? 'Tecnología' : 'Technology',
          entries.flatMap((p) => p.technologies),
          tech,
          setTech,
        )}
        {filter(
          es ? 'Estado' : 'Status',
          entries.map((p) => p.state),
          state,
          setState,
        )}
      </div>
      <p aria-live="polite">
        {visible.length} {es ? 'proyectos' : 'projects'}
      </p>
      <div className="catalog-grid">
        {visible.map((p) => {
          const study = projects.find(
            (x) => x.repo.toLowerCase() === p.url.toLowerCase(),
          )
          const detail = newEntries[p.name]
          const retro = p.name === 'retromusic'
          return (
            <article key={p.url}>
              {p.image && (
                <a href={study ? pagePath(locale, study.slug) : p.url}>
                  <img
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.hidden = true
                    }}
                    src={p.image}
                    alt={study?.caption[locale] || p.name}
                  />
                </a>
              )}
              <p className="meta">
                {labels[p.category]} · {labels[p.state]}
                {p.featured && (es ? ' · Destacado' : ' · Featured')}
              </p>
              <h3>
                {study?.name || detail?.name || (retro ? 'RetroMusic' : p.name)}
              </h3>
              <p>
                {study?.summary[locale] ||
                  detail?.[locale] ||
                  (retro && es
                    ? 'Reproductor de MP3 sin conexión para Nintendo 3DS con carátulas y visualización de audio.'
                    : p.description)}
              </p>
              <p className="catalog-data">
                ★ {p.stars} ·{' '}
                {p.license && p.license !== 'NOASSERTION'
                  ? p.license
                  : es
                    ? 'Licencia sin identificar'
                    : 'License unspecified'}{' '}
                · <time dateTime={p.updated}>{p.updated.slice(0, 10)}</time>
              </p>
              <p className="catalog-data">{p.technologies.join(' · ')}</p>
              <div className="catalog-links">
                <a href={p.url}>GitHub ↗</a>
                {detail?.demo && <a href={detail.demo}>Demo ↗</a>}
                {study && (
                  <a href={pagePath(locale, study.slug)}>
                    {es ? 'Ficha técnica' : 'Case study'}
                  </a>
                )}

                {p.releaseUrl && (
                  <a href={p.releaseUrl}>
                    {p.download && p.release ? p.release + ' · ' : ''}
                    {p.download ? (es ? 'Descargas' : 'Downloads') : p.release}
                  </a>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
