import { useEffect } from 'react'
import { copy, github, locales, pagePath, projects, type Locale } from './content'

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

export function Site({ locale, slug, notFound }: Page) {
  const text = copy[locale]
  const project = projects.find((item) => item.slug === slug)
  const home = pagePath(locale)

  useEffect(() => {
    if (!notFound) document.title = project ? `${project.name} · PolloDEV` : `PolloDEV · ${text.role}`
    try {
      if (window.location.pathname === '/' && !window.location.hash && localStorage.getItem('pollodev-language') === 'en') {
        window.location.replace(pagePath('en'))
      }
    } catch {
      // Language links are still usable when storage is unavailable.
    }
  }, [notFound, project, text.role])

  return <>
    <a className="skip" href="#main">{text.skip}</a>
    <header className="site-header">
      <div className="frame header-inner">
        <a className="wordmark" href={home}><img src="/art/mark.svg" alt="" width="34" height="34" />Pollo<span>DEV</span></a>
        <nav className="navigation" aria-label={text.nav}>
          <a href={home + '#projects'}>{text.projects}</a>
          <a href={home + '#about'}>{text.about}</a>
          <a href={home + '#contact'}>{text.contact}</a>
        </nav>
        <nav className="languages" aria-label={text.language}>
          {locales.map((language) => (
            <a key={language} href={pagePath(language, slug)} hrefLang={language} lang={language}
              aria-current={language === locale ? 'page' : undefined}
              aria-label={language === 'es' ? 'Español' : 'English'}
              onClick={() => {
                try { localStorage.setItem('pollodev-language', language) } catch { /* The link works without storage. */ }
              }}>{language.toUpperCase()}</a>
          ))}
        </nav>
      </div>
    </header>

    <main id="main" tabIndex={-1}>
      {notFound ? (
        <section className="frame section not-found">
          <h1>{text.notFound}</h1>
          <a className="button primary" href={home}>{text.home}</a>
        </section>
      ) : project ? (
        <article className="frame detail">
          <a className="back-link" href={home + '#projects'}>{text.back}</a>
          <div className="detail-header">
            <p className="eyebrow">{project.category[locale]}</p>
            <h1>{project.name}</h1>
            <p className="lede">{project.summary[locale]}</p>
            <Tags items={project.stack} />
            {project.repo && <a className="button secondary" href={project.repo}>{text.source}</a>}
          </div>
          <figure className={`detail-figure ${project.image}`}>
            <img src={`/art/${project.image}.svg`} alt="" width={660} height={350} />
            <figcaption>{project.caption[locale]}</figcaption>
          </figure>
          <div className="detail-copy">
            <section><h2>{text.architecture}</h2><p>{project.architecture[locale]}</p></section>
            <section><h2>{text.challenge}</h2><p>{project.challenge[locale]}</p></section>
            <section><h2>{text.status}</h2><p>{project.status[locale]}</p></section>
          </div>
        </article>
      ) : <>
        <section className="hero">
          <div className="frame hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{text.role}</p>
              <h1>Pollo<span>DEV</span></h1>
              <p className="hero-statement">{text.intro}</p>
              <div className="actions">
                <a className="button primary" href="#projects">{text.projectLink}</a>
                <a className="button secondary" href={github}>{text.profile}</a>
              </div>
            </div>
            <figure className="hero-art">
              <img src="/art/chess.svg" alt="" width="690" height="510" fetchPriority="high" />
              <figcaption><span />3DS Chess <span className="caption-divider" /> C++17</figcaption>
            </figure>
          </div>
        </section>
        <section className="frame section" id="projects">
          <div className="section-heading"><h2>{text.selected}</h2><p>{text.subtitle}</p></div>
          <div className="project-grid">
            {projects.map((item) => (
              <article className="project" key={item.slug}>
                <a className="card-link" href={pagePath(locale, item.slug)}>
                  <div className={`project-art ${item.image}`}>
                    <img src={`/art/${item.image}.svg`} alt="" width="660" height="350" loading="lazy" />
                  </div>
                  <div className="card-copy">
                    <p className="eyebrow">{item.category[locale]}</p>
                    <h3>{item.name}</h3>
                    <p>{item.summary[locale]}</p>
                    <span className="case-link">{text.caseStudy}</span>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>
        <section className="frame section about" id="about">
          <div>
            <p className="eyebrow">{text.about}</p>
            <h2>{text.aboutTitle}</h2>
            <p className="body-copy">{text.bio}</p>
          </div>
          <div className="skills">
            <h3>{text.skills}</h3>
            <Tags items={['C++17', 'Python', 'Luau', 'SQLite', 'macOS', 'Git', 'TypeScript', 'React']} />
          </div>
        </section>
        <section className="frame section contact" id="contact">
          <h2>{text.contactTitle}</h2>
          <p>{text.contactText}</p>
          <div className="actions">
            <a className="button primary" href={github}>@Perrodevs</a>
            <a className="button secondary" href={github + '?tab=repositories'}>{text.repositories}</a>
          </div>
        </section>
      </>}
    </main>
    <footer className="frame footer"><a className="wordmark" href={home}>Pollo<span>DEV</span></a><a href={github}>GitHub</a></footer>
  </>
}

function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export { copy, locales, origin, pagePath, projects } from './content'
