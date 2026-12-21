import { Catalog } from './catalog'
import { useEffect, useRef, useState } from 'react'
import {
  copy,
  github,
  locales,
  mediaSize,
  pagePath,
  projects,
  type Locale,
  type Project,
} from './content'
import challenge from './generated/challenge.json'

type Page = { locale: Locale; slug?: string; notFound?: boolean }

export function resolvePage(pathname: string, fallback: Locale = 'es'): Page {
  const path = pathname.replace(/\/+$/, '') + '/'
  for (const locale of locales) {
    if (path === pagePath(locale)) return { locale }
    const project = projects.find(({ slug }) => path === pagePath(locale, slug))
    if (project) return { locale, slug: project.slug }
  }
  return { locale: path.startsWith('/en/') ? 'en' : fallback, notFound: true }
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      className="arrow"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Brand({ locale }: { locale: Locale }) {
  return (
    <a className="brand" href={pagePath(locale)}>
      <img src="/art/mark.svg" width="27" height="27" alt="" />
      posho<span>DEV</span>
    </a>
  )
}

function Header({ locale, slug }: Page) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const es = locale === 'es'
  const home = pagePath(locale)
  useEffect(() => {
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])
  const links = (
    <>
      <a href={home + '#projects'}>{es ? 'Proyectos' : 'Work'}</a>
      <a href={home + '#about'}>{es ? 'Sobre mí' : 'About'}</a>
      <a href={home + '#challenge'}>{es ? 'Reto' : 'Challenge'}</a>
      <a href={github}>
        GitHub <Arrow diagonal />
      </a>
    </>
  )
  return (
    <header className="header">
      <div className="frame nav-bar">
        <Brand locale={locale} />
        <nav className="desk-nav" aria-label={copy[locale].nav}>
          {links}
        </nav>
        <nav className="languages" aria-label={copy[locale].language}>
          {locales.map((lang) => (
            <a
              key={lang}
              lang={lang}
              hrefLang={lang}
              aria-current={lang === locale ? 'page' : undefined}
              aria-label={lang === 'es' ? 'Español' : 'English'}
              href={pagePath(lang, slug)}
              onClick={(event) => {
                try {
                  localStorage.setItem('pollodev-language', lang)
                } catch {
                  /* Storage may be disabled. */
                }
                if (!event.metaKey && !event.ctrlKey && !slug)
                  event.currentTarget.hash = location.hash
              }}
            >
              {lang.toUpperCase()}
            </a>
          ))}
        </nav>
        <button
          className="menu-button"
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={es ? 'Menú' : 'Menu'}
          onClick={() => setOpen(!open)}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d={open ? 'm5 5 14 14M19 5 5 19' : 'M3 8h18M3 16h18'}
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </button>
      </div>
      <nav
        hidden={!open}
        id="mobile-nav"
        className="mobile-nav"
        aria-label={copy[locale].nav}
        onClick={() => setOpen(false)}
      >
        {links}
      </nav>
    </header>
  )
}

function ProjectLinks({
  project,
  locale,
}: {
  project: Project
  locale: Locale
}) {
  const es = locale === 'es'
  return (
    <div className="project-links">
      <a href={project.repo}>
        GitHub <Arrow diagonal />
      </a>
      {project.release && (
        <a href={project.release}>
          {project.slug === 'devpulse'
            ? es
              ? 'Descargar beta'
              : 'Download beta'
            : es
              ? 'Versión publicada'
              : 'Release'}{' '}
          <Arrow diagonal />
        </a>
      )}
    </div>
  )
}

function ProjectImage({
  project,
  locale,
  prominent = false,
}: {
  project: Project
  locale: Locale
  prominent?: boolean
}) {
  return (
    <img
      className="product-shot"
      {...mediaSize[project.image]}
      src={'/media/' + project.image + '.webp'}
      alt={project.caption[locale]}
      loading={prominent ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

function Challenge({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const releases = [...challenge.projects].sort((a, b) => a.day - b.day)
  const latest = [...releases].sort(
    (a, b) => b.published.localeCompare(a.published) || b.day - a.day,
  )[0]
  const workingOnNext = releases.length === 10 && !releases.some(entry => entry.day === 11)
  const byDay = new Map(releases.map((entry) => [entry.day, entry]))
  return (
    <section id="challenge" className="frame section split" data-reveal>
      <div>
        <p className="meta">
          <span className="dash" />
          {es ? 'El reto' : 'The challenge'}
        </p>
        <h2>
          {es ? '30 días.' : '30 days.'}
          <br />
          {es ? '30 proyectos.' : '30 projects.'}
        </h2>
        <p className="section-intro">
          {es
            ? 'Un experimento para construir, aprender y publicar.'
            : 'An experiment in building, learning, and shipping.'}
        </p>
        <p className="section-intro">
          <strong>Continuum Agent</strong>
          {es
            ? ' · Desde el día 1 del reto he trabajado en este agente en paralelo con los demás proyectos, incluidos los días sin publicaciones. Sigo desarrollándolo al 20 de diciembre.'
            : ' · I’ve worked on this agent alongside the other projects since day one, including days without a release. Development is ongoing as of December 20.'}
        </p>
      </div>
      <div className="challenge-data">
        <div className="meter-label">
          <strong>
            {releases.length} / {challenge.total}
          </strong>
          <span>
            {es ? 'completados' : 'completed'} ·{' '}
            {Number(((releases.length / challenge.total) * 100).toFixed(2))}% · {challenge.total - releases.length} {es ? "pendientes" : "pending"}
          </span>
        </div>
        <ol className="days">
          {Array.from({ length: challenge.total }, (_, i) => {
            const day = i + 1,
              entry = byDay.get(day)
            const label =
              (es ? 'Día ' : 'Day ') +
              day +
              ' · ' +
              (entry
                ? entry.name + (es ? ' · Completado' : ' · Completed')
                : workingOnNext && day === 11
                  ? (es ? 'En desarrollo' : 'In development')
                  : es
                  ? 'Pendiente'
                  : 'Pending')
            return (
              <li key={day} title={label} aria-current={workingOnNext && day === 11 ? "step" : undefined}>
                {entry ? (
                  <a href={entry.release} aria-label={label}>
                    {String(day).padStart(2, '0')}
                  </a>
                ) : (
                  <span>
                    <span aria-hidden="true">
                      {String(day).padStart(2, '0')}
                    </span>
                    <span className="sr-only">{label}</span>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
        {workingOnNext && (
          <p className="section-intro">
            {es
              ? 'Día 11 · En desarrollo.'
              : 'Day 11 · In development.'}
          </p>
        )}
        <ul className="release-list">
          {releases.map((entry) => (
            <li key={entry.day}>
              <span>
                {es ? 'Día' : 'Day'} {String(entry.day).padStart(2, '0')}
              </span>
              <a href={entry.release.split('/releases/')[0]}>
                {entry.name} <Arrow diagonal />
              </a>
              <time dateTime={entry.published}>{entry.published}</time>
              {entry.name === 'Pino orbital' ? (
                <a href="https://perrodevs.github.io/pino-orbital/">Demo</a>
              ) : <a href={entry.release}>{es ? 'Publicación' : 'Release'}</a>}
              {entry === latest && (
                <small>{es ? 'Última publicación' : 'Latest release'}</small>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const toolIcons: Record<string,string> = {"Rust": "rust", "TypeScript": "typescript", "Python": "python", "C++17": "cplusplus", "Luau": "luau", "Tauri": "tauri", "React": "react", "SQLite": "sqlite", "Git": "git", "Vite": "vitejs", "GitHub Actions": "githubactions"}

function About({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const stack = [
    [es ? 'Lenguajes' : 'Languages', 'Rust, TypeScript, Python, C++17, Luau'],
    [es ? 'Aplicaciones' : 'Applications', 'Tauri, React, SQLite'],
    [es ? 'Modelos locales' : 'Local models', 'LM Studio, Ollama'],
    [es ? 'Videojuegos' : 'Games', 'devkitARM, libctru, Roblox'],
    [es ? 'Herramientas' : 'Developer tools', 'Git, Vite, GitHub Actions'],
  ]
  return (
    <section id="about" className="frame section split" data-reveal>
      <div>
        <p className="meta">
          <span className="dash" />
          {copy[locale].about}
        </p>
        <h2>{es ? 'Detrás del código.' : 'Behind the code.'}</h2>
        <p className="section-intro">
          {es
            ? 'Me gusta entender qué pasa por dentro. Por eso escribí un motor de ajedrez para la 3DS y construyo agentes que me dejan revisar cada cambio que proponen.'
            : 'I like understanding what happens underneath. That led me to write a chess engine for the 3DS and build agents that let me review every change they propose.'}
        </p>
        <p className="section-intro">
          {es
            ? 'Publico código y herramientas para que otros puedan probarlos, leerlos y construir algo propio.'
            : 'I publish code and tools so others can try them, read them, and build something of their own.'}
        </p>
      </div>
      <dl className="tech">
        {stack.map(([group, value]) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd>{value.split(', ').map(tool => <span className="tool-name" key={tool}>{toolIcons[tool] && <img src={'/icons/'+toolIcons[tool]+'.svg'} width="16" height="16" loading="lazy" alt="" />}{tool}</span>)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Detail({ project, locale }: { project: Project; locale: Locale }) {
  const es = locale === 'es',
    text = copy[locale]
  return (
    <article className="frame case">
      <a className="back" href={pagePath(locale) + '#projects'}>
        ← {text.back}
      </a>
      <div className="case-head">
        <p className="meta">
          <span className="dash" />
          {project.category[locale]} · {project.version}
        </p>
        <h1>
          {project.name}
          <b>.</b>
        </h1>
        <p className="case-lede">{project.summary[locale]}</p>
        <p className="stackline">{project.stack.join('  /  ')}</p>
        <ProjectLinks project={project} locale={locale} />
      </div>
      <figure className={'case-figure visual-' + project.slug}>
        <a href={'/media/' + project.image + '.webp'}>
          <ProjectImage project={project} locale={locale} prominent />
        </a>
        <figcaption>{project.caption[locale]}</figcaption>
      </figure>
      <div className="case-notes">
        {(
          [
            [text.challenge, project.challenge],
            [text.architecture, project.architecture],
            [text.status, project.status],
          ] as const
        ).map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body[locale]}</p>
          </section>
        ))}
      </div>
      {project.gallery && (
        <section className="gallery">
          <h2>{es ? 'Galería' : 'Gallery'}</h2>
          <div>
            {project.gallery.map((image) => (
              <figure key={image.file}>
                <a href={'/media/' + image.file + '.webp'}>
                  <img
                    {...mediaSize[image.file]}
                    loading="lazy"
                    src={'/media/' + image.file + '.webp'}
                    alt={image.caption[locale]}
                  />
                </a>
                <figcaption>{image.caption[locale]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      <a className="case-link" href={pagePath(locale) + '#projects'}>
        {text.back} <Arrow />
      </a>
    </article>
  )
}

export function Site({ locale, slug, notFound }: Page) {
  const [showRoom, setShowRoom] = useState(false)
  const es = locale === 'es',
    text = copy[locale],
    project = projects.find((p) => p.slug === slug)
  useEffect(() => {
    document.title = notFound
      ? text.notFound + ' · poshoDEV'
      : project
        ? project.name + ' · poshoDEV'
        : 'poshoDEV · ' + text.role
    try {
      if (
        location.pathname === '/' &&
        !location.hash &&
        localStorage.getItem('pollodev-language') === 'en'
      )
        location.replace('/en/')
    } catch {
      /* Language links work without storage. */
    }
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('arrived')
            observer.unobserve(entry.target)
          }
      },
      { threshold: 0.06 },
    )
    document
      .querySelectorAll('[data-reveal]')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [locale, project, text, notFound])

  return (
    <>
      <a href="#main" className="skip">
        {text.skip}
      </a>
      <Header locale={locale} slug={slug} />
      <main id="main" tabIndex={-1}>
        {notFound ? (
          <section className="frame section error">
            <p className="meta">404</p>
            <h1>{text.notFound}</h1>
            <a className="case-link" href={pagePath(locale)}>
              {text.home} <Arrow />
            </a>
          </section>
        ) : project ? (
          <Detail project={project} locale={locale} />
        ) : (
          <>
            <section className="hero frame">
              <div className="hero-text">
                <p className="public">
                  <i />
                  {es ? 'Desarrollo en público' : 'Building in public'}
                </p>
                <h1>
                  {es ? 'Construyo' : 'I build'}
                  <br />
                  <span>
                    software<b>.</b>
                  </span>
                </h1>
                <p className="hero-intro">
                  {es
                    ? 'Soy poshoDEV. Desarrollo aplicaciones de escritorio, videojuegos y herramientas de inteligencia artificial local.'
                    : 'I’m poshoDEV. I build desktop apps, games, and tools for working with local AI.'}
                </p>
                <div className="hero-actions">
                  <a className="primary" href="#projects">
                    {es ? 'Explorar proyectos' : 'Explore my work'} <Arrow />
                  </a>
                  <a className="quiet" href={github}>
                    GitHub <Arrow diagonal />
                  </a>
                </div>
              </div>
              <div className="artwork">
                {showRoom ? <iframe title="Rincón nocturno · Codédex" src="https://giphy.com/embed/VeaRi8IUAw7xmnIv0O" /> : (
                <img
                  src="/art/midnight.svg"
                  width="960"
                  height="546"
                  alt=""
                  fetchPriority="high"
                />
                )}
                <button className="room-toggle" type="button" aria-pressed={showRoom} onClick={()=>setShowRoom(!showRoom)}>{showRoom ? (es?'Volver a la ilustración':'Back to illustration') : (es?'Ver Rincón nocturno':'Play Night Corner')} · Codédex</button>
              </div>
            </section>
            <Catalog locale={locale} />
            <Challenge locale={locale} />
            <About locale={locale} />
          </>
        )}
      </main>
      <footer id="contact" className="frame footer">
        <Brand locale={locale} />
        <small>© 2026 poshoDEV</small>
        <a href={github}>
          GitHub <Arrow diagonal />
        </a>
      </footer>
    </>
  )
}
export { copy, locales, origin, pagePath, projects } from './content'
