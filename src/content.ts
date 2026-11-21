export type Locale = 'es' | 'en'
type Localized = Record<Locale, string>

interface Project {
  slug: string
  name: string
  image: string
  repo?: string
  category: Localized
  summary: Localized
  architecture: Localized
  challenge: Localized
  status: Localized
  caption: Localized
  stack: string[]
}

export const github = 'https://github.com/Perrodevs'
export const origin = 'https://perrodevs.github.io'
export const locales: Locale[] = ['es', 'en']

export const projects: Project[] = [
  {
    slug: '3ds-chess',
    name: '3DS Chess',
    image: 'chess',
    category: { es: 'Videojuegos · Nintendo 3DS', en: 'Games · Nintendo 3DS' },
    summary: {
      es: 'Ajedrez homebrew con motor propio, rivales pixel art e IA sin conexión en las dos pantallas de Nintendo 3DS.',
      en: 'Homebrew chess with a custom engine, pixel-art rivals, and offline AI on the two screens of the Nintendo 3DS.',
    },
    architecture: {
      es: 'El motor en C++17 se encarga de las reglas, la generación de movimientos y la búsqueda. El juego usa una interfaz de dos pantallas y conserva perfiles y partidas en la tarjeta SD.',
      en: 'The C++17 engine handles rules, move generation, and search. The game uses a dual-screen interface and stores profiles and resumable games on the SD card.',
    },
    challenge: {
      es: 'La búsqueda acotada permite adaptar la dificultad y limitar el trabajo que hace la CPU por turno. El jugador puede entrenar, jugar contra rivales sin conexión o compartir la consola en el modo local.',
      en: 'Bounded search helps tune the difficulty and limit the CPU work per turn. Players can practice, play offline rivals, or share the console in local two-player mode.',
    },
    status: {
      es: 'La rama principal conserva la 1.1.0 RC Legacy. La 1.4.0 RC2 pasó comprobaciones en host y ARM, y se probaron flujos seleccionados en Azahar. Sigue pendiente la validación en consola física.',
      en: 'The default branch holds 1.1.0 RC Legacy. Host and ARM checks passed for 1.4.0 RC2, with selected flows tested in Azahar. Physical hardware validation is pending.',
    },
    caption: { es: 'Ilustración original del proyecto.', en: 'Original project illustration.' },
    stack: ['C++17', 'devkitARM', 'libctru', 'Citro2D'],
  },
  {
    slug: 'macbrain',
    name: 'MacBrain',
    image: 'macbrain',
    repo: github + '/MacBrain',
    category: { es: 'IA local · macOS', en: 'Local AI · macOS' },
    summary: {
      es: 'Agente para macOS con modelos locales, memoria semántica y herramientas sujetas a permisos.',
      en: 'A macOS agent with local models, semantic memory, and permission-checked tools.',
    },
    architecture: {
      es: 'Un agente en Python conecta los proveedores de modelos con un registro de herramientas y una capa de permisos. SQLite conserva las sesiones y la memoria semántica se administra por separado.',
      en: 'A Python agent connects model providers with a tool registry and a permission layer. SQLite persists sessions, while semantic memory is managed separately.',
    },
    challenge: {
      es: 'Puede reanudar sesiones y compactar conversaciones largas. El modelo propone el uso de herramientas y el entorno de ejecución valida los argumentos y decide si se requiere confirmación.',
      en: 'Sessions can be resumed and long conversations compacted. The model proposes tool calls, and the runtime validates arguments and decides when to require confirmation.',
    },
    status: {
      es: 'La versión 0.4 documenta el uso local con LM Studio, controles de permisos, sesiones, voz y cámara. El repositorio incluye documentación de arquitectura y pruebas.',
      en: 'Version 0.4 documents local operation with LM Studio, permission controls, sessions, voice, and camera support. The repository includes architecture documentation and tests.',
    },
    caption: { es: 'Esquema conceptual de los componentes del agente.', en: 'Conceptual diagram of the agent components.' },
    stack: ['Python', 'SQLite', 'LM Studio', 'macOS'],
  },
  {
    slug: 'pollouilib',
    name: 'PolloUILib',
    image: 'pollouilib',
    repo: github + '/PolloUILib',
    category: { es: 'Herramientas · Roblox', en: 'Developer tools · Roblox' },
    summary: {
      es: 'Biblioteca de interfaces en Luau con navegación por grupos, controles reutilizables y temas editables.',
      en: 'A Luau UI library with grouped navigation, reusable controls, and editable themes.',
    },
    architecture: {
      es: 'La API organiza la interfaz en ventanas, grupos, páginas y tarjetas. Los grupos pueden incluir subpáginas y el buscador filtra la navegación. Las tarjetas agrupan controles como sliders, toggles y selectores de color.',
      en: 'The API organizes the interface into windows, groups, pages, and cards. Groups support subpages, search filters navigation, and the cards hold controls such as sliders, toggles, and color pickers.',
    },
    challenge: {
      es: 'La biblioteca incluye cinco temas y un editor de colores. Al desmontar una ventana, cancela las animaciones y tareas pendientes, desconecta eventos y elimina la interfaz.',
      en: 'The library ships five themes and a color editor. Unloading a window cancels pending animations and tasks, disconnects events, and removes the interface.',
    },
    status: {
      es: 'El repositorio público incluye la API y un ejemplo de uso. La revisión más reciente corrige el recorte de las esquinas redondeadas y la limpieza al cerrar.',
      en: 'The public repository includes API documentation and a usage example. Its latest change fixes rounded-window clipping and unload cleanup.',
    },
    caption: { es: 'Ilustración conceptual de una ventana con navegación y controles.', en: 'Concept illustration of a window with navigation and controls.' },
    stack: ['Luau', 'Roblox', 'TweenService', 'ScreenGui'],
  },
]

export const copy = {
  es: {
    projects: 'Proyectos', about: 'Sobre mí', contact: 'Contacto', skills: 'Tecnologías',
    nav: 'Navegación principal', language: 'Idioma', skip: 'Ir al contenido',
    role: 'Desarrollador de software',
    intro: 'Construyo videojuegos, agentes de IA local y herramientas para desarrolladores.',
    subtitle: 'Un motor de ajedrez para Nintendo 3DS, un agente para macOS y una biblioteca UI para Roblox.',
    projectLink: 'Ver proyectos', profile: 'Perfil de GitHub', caseStudy: 'Ver proyecto', source: 'Ver repositorio',
    selected: 'Proyectos destacados', back: 'Todos los proyectos', overview: 'Resumen',
    architecture: 'Arquitectura', challenge: 'Problema y solución', status: 'Estado actual',
    aboutTitle: 'Me gusta saber qué pasa debajo.',
    bio: 'Me interesa construir software que pueda entender y mejorar pieza por pieza. Últimamente eso ha significado diseñar un motor para hardware limitado, conectar modelos locales con herramientas y crear interfaces que se puedan reutilizar.',
    contactTitle: 'Encuéntrame en GitHub.',
    contactText: 'Ahí están mis repositorios públicos y sus canales de colaboración.',
    repositories: 'Repositorios públicos', notFound: 'Página no encontrada', home: 'Volver al inicio',
  },
  en: {
    projects: 'Projects', about: 'About', contact: 'Contact', skills: 'Tech stack',
    nav: 'Main navigation', language: 'Language', skip: 'Skip to content',
    role: 'Software Developer',
    intro: 'I build games, local AI agents, and developer tools.',
    subtitle: 'A chess engine for Nintendo 3DS, an agent for macOS, and a UI library for Roblox.',
    projectLink: 'Explore projects', profile: 'GitHub profile', caseStudy: 'View project', source: 'View repository',
    selected: 'Featured projects', back: 'All projects', overview: 'Overview',
    architecture: 'Architecture', challenge: 'Problem and solution', status: 'Current status',
    aboutTitle: 'I like knowing how things work underneath.',
    bio: 'I enjoy building software I can understand and improve one piece at a time. Lately that has meant designing an engine for constrained hardware, connecting local models to tools, and creating reusable interfaces.',
    contactTitle: 'Find me on GitHub.',
    contactText: 'You can find my public repositories and their collaboration channels there.',
    repositories: 'Public repositories', notFound: 'Page not found', home: 'Back to home',
  },
}

export function pagePath(locale: Locale, slug?: string) {
  const root = locale === 'en' ? '/en/' : '/'
  return slug ? root + 'projects/' + slug + '/' : root
}
