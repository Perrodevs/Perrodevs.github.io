import { useState } from 'react'
import entries from './generated/catalog.json'
import { pagePath, projects, type Locale } from './content'

const newEntries: Record<string, { name: string; es: string; en: string; demo?: string }> = {
  "flyscope": {
    "name": "FlyScope",
    "es": "Atlas interactivo del cerebro de Drosophila con datos de FlyWire y visualizaciones 3D.",
    "en": "Interactive atlas of the Drosophila brain with FlyWire data and 3D visualizations.",
    "demo": "https://perrodevs.github.io/flyscope/"
  },
  "diskscope": {
    "name": "DiskScope",
    "es": "Analizador de almacenamiento para macOS con explorador radial, inspección de dependencias e informes.",
    "en": "Native macOS storage analyzer with a radial explorer, dependency inspection, and reports."
  }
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
        {es ? 'El taller' : 'The workshop'}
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
                    src={p.image}
                    alt={study?.caption[locale] || p.name}
                  />
                </a>
              )}
              <p className="meta">
                {labels[p.category]} · {labels[p.state]}
                {p.featured && (es ? ' · Destacado' : ' · Featured')}
              </p>
              <h3>{study?.name || detail?.name || (retro ? 'RetroMusic' : p.name)}</h3>
              <p>
                {study?.summary[locale] || detail?.[locale] ||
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
                  <a href={p.releaseUrl}>{detail && p.release ? p.release + " · " : ""}{p.download ? (es ? 'Descargas' : 'Downloads') : p.release}</a>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
