import { useState } from 'react'
import { github, pagePath, projects, type Locale } from './content'

const portfolio = 'Perrodevs.github.io'
const groups = [
  {
    es: 'Lenguajes',
    en: 'Languages',
    tools: [
      [
        'C++17',
        'cplusplus',
        '3ds-chess',
        'Escribí un motor de ajedrez que calcula las jugadas en la propia consola, incluso sin internet.',
        'I wrote a chess engine that calculates moves on the console itself, even offline.',
      ],
      [
        'Rust',
        'rust',
        'devpulse',
        'Las consultas a GitHub y el acceso a las credenciales pasan por el núcleo en Rust.',
        'Rust handles GitHub requests and access to stored credentials.',
      ],
      [
        'TypeScript',
        'typescript',
        'devpulse',
        'Con TypeScript organizo los datos de GitHub que se muestran al comparar repositorios.',
        'I use TypeScript to organize the GitHub data behind repository comparisons.',
      ],
      [
        'Python',
        'python',
        'macbrain',
        'Conecté modelos locales con herramientas que comprueban los permisos antes de actuar.',
        'I connected local models to tools that check permissions before acting.',
      ],
      [
        'Luau',
        'luau',
        'pollouilib',
        'Creé controles reutilizables para cambiar temas, ajustar valores y navegar entre páginas en Roblox.',
        'I built reusable controls for switching themes, adjusting values and navigating pages in Roblox.',
      ],
    ],
  },
  {
    es: 'Apps',
    en: 'Apps',
    tools: [
      [
        'React',
        'react',
        'continuum',
        'Diseñé una interfaz para revisar los cambios que propone un agente antes de aplicarlos.',
        'I built an interface for reviewing changes proposed by an agent before applying them.',
      ],
      [
        'Tauri',
        'tauri',
        'devpulse',
        'Tauri conecta los paneles de React con las funciones nativas que escribí en Rust.',
        'Tauri connects my React dashboards to native functions written in Rust.',
      ],
      [
        'SQLite',
        'sqlite',
        'continuum',
        'Guardo el historial de conversaciones y los puntos de recuperación en una base de datos local.',
        'I store conversation history and checkpoints in a local database.',
      ],
    ],
  },
  {
    es: 'IA local',
    en: 'Local AI',
    tools: [
      [
        'LM Studio',
        '',
        'macbrain',
        'Conecto el agente a modelos que se ejecutan en mi Mac y puedo retomar una sesión anterior.',
        'I connect the agent to models running on my Mac and can resume a previous session.',
      ],
      [
        'Ollama',
        '',
        'continuum',
        'Uso Ollama para que el agente pueda consultar un modelo local mientras trabajo en el código.',
        'I use Ollama to let the agent query a local model as I work on code.',
      ],
    ],
  },
  {
    es: 'Juegos',
    en: 'Games',
    tools: [
      [
        'devkitARM',
        '',
        '3ds-chess',
        'Con esta cadena de herramientas compilo el motor de ajedrez para el procesador ARM de la 3DS.',
        'I use this toolchain to compile my chess engine for the ARM processor in the 3DS.',
      ],
      [
        'libctru',
        '',
        '3ds-chess',
        'Uso esta biblioteca para comunicar el juego con los controles y las pantallas de la 3DS.',
        'I use this library to connect the game to the controls and displays of the 3DS.',
      ],
      [
        'Roblox',
        '',
        'pollouilib',
        'En Roblox organicé las interfaces en ventanas, grupos y páginas que se pueden buscar.',
        'In Roblox I organized interfaces into windows, groups and searchable pages.',
      ],
    ],
  },
  {
    es: 'Herramientas',
    en: 'Tools',
    tools: [
      [
        'Git',
        'git',
        portfolio,
        'Con Git puedo probar este escritorio en una rama y revisar los cambios antes de publicarlos.',
        'Git lets me try out this desktop on a branch and review changes before publishing.',
      ],
      [
        'Vite',
        'vitejs',
        portfolio,
        'Vite actualiza el escritorio mientras programo y genera los archivos de producción.',
        'Vite updates this desktop while I code and builds the production files.',
      ],
      [
        'GitHub Actions',
        'githubactions',
        portfolio,
        'Automaticé la compilación del portafolio y su publicación en GitHub Pages.',
        'I automated the portfolio build and deployment to GitHub Pages.',
      ],
    ],
  },
]
export function About({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [group, setGroup] = useState(groups[0])
  const [selected, select] = useState(group.tools[0])
  const [name, , slug, spanish, english] = selected
  const project = projects.find((p) => p.slug === slug)
  return (
    <section id="about" className="profile">
      <div className="identity">
        <div className="portrait">
          <img src="/retro/posho.svg" alt="" />
        </div>
        <div>
          <h2>poshoDEV</h2>
          <p>
            {es
              ? 'Me gusta descubrir cómo funcionan las cosas por dentro. Esa curiosidad me llevó a programar un motor de ajedrez para la 3DS y a crear agentes de IA que corren en mi Mac.'
              : 'I like figuring out how things work under the hood. That curiosity led me to write a chess engine for the 3DS and build AI agents that run on my Mac.'}
          </p>
        </div>
      </div>
      <h3>
        {es
          ? '¿Qué hago con cada tecnología?'
          : 'How do I use each technology?'}
      </h3>
      <div
        className="groups"
        role="group"
        aria-label={es ? 'Categorías' : 'Categories'}
      >
        {groups.map((g) => (
          <button
            key={g.en}
            aria-pressed={group === g}
            onClick={() => {
              setGroup(g)
              select(g.tools[0])
            }}
          >
            {g[locale]}
          </button>
        ))}
      </div>
      <div className="explorer">
        <div className="tools" role="group" aria-label={group[locale]}>
          {group.tools.map((tool) => (
            <button
              key={tool[0]}
              aria-pressed={selected === tool}
              onClick={() => select(tool)}
            >
              {tool[1] ? (
                <img src={'/icons/' + tool[1] + '.svg'} alt="" />
              ) : (
                <span aria-hidden="true">{tool[0].slice(0, 2)}</span>
              )}
              {tool[0]}
            </button>
          ))}
        </div>
        <div className="example" aria-live="polite" aria-atomic="true">
          <div>
            <small>
              {project?.name || 'poshoOS'} / {group[locale]}
            </small>
            <h4>{name}</h4>
            <p>{es ? spanish : english}</p>
            <a
              href={
                project
                  ? pagePath(locale, project.slug)
                  : github + '/' + portfolio
              }
              target="_blank"
              rel="noreferrer"
            >
              {project ? (es ? 'Ver ' : 'Explore ') + project.name : 'GitHub'} ↗
            </a>
          </div>
          <img
            key={slug}
            className={project ? 'preview' : 'pc'}
            src={
              project ? '/media/' + project.image + '.webp' : '/retro/pc.png'
            }
            alt={project?.caption[locale] || ''}
          />
        </div>
      </div>
    </section>
  )
}
