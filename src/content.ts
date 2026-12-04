export type Locale = 'es' | 'en'
type Localized = Record<Locale, string>

export const mediaSize = {
  devpulse: { width: 1350, height: 886 },
  analytics: { width: 1350, height: 886 },
  briefing: { width: 1350, height: 886 },
  continuum: { width: 1350, height: 892 },
  board: { width: 1350, height: 810 },
  match: { width: 1088, height: 1350 },
  'brain-docs': { width: 1007, height: 965 },
  'ui-docs': { width: 528, height: 287 },
}
type MediaName = keyof typeof mediaSize

export interface Project {
  slug: string
  name: string
  image: MediaName
  repo: string
  release?: string
  version: string
  gallery?: { file: MediaName; caption: Localized }[]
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
    slug: 'devpulse',
    name: 'DevPulse',
    image: 'devpulse',
    version: '1.0.0-beta.1',
    repo: github + '/devpulse',
    release: github + '/devpulse/releases/tag/v1.0.0-beta.1',
    category: { es: 'Aplicación de escritorio', en: 'Desktop application' },
    summary: {
      es: 'Explora la actividad de GitHub, compara repositorios y analiza su historial con IA local.',
      en: 'Explore GitHub activity, compare repositories, and study their history with local AI.',
    },
    architecture: {
      es: 'React y TypeScript presentan los datos. Una capa compartida valida las respuestas de GitHub y mide su cobertura. Tauri 2 conecta la interfaz con Rust para peticiones HTTPS y almacenamiento nativo de credenciales.',
      en: 'React and TypeScript present the data. A shared provider validates GitHub responses and measures coverage. Tauri 2 connects the interface to Rust for HTTPS requests and native credential storage.',
    },
    challenge: {
      es: 'Las estrellas cuentan una parte de la historia. DevPulse pone al lado el historial de mantenimiento, la mezcla de lenguajes y la actividad pública. Cada análisis enlaza las observaciones con los datos disponibles. Puedes usar reglas locales o conectar un modelo con permiso explícito.',
      en: 'Stars only tell part of the story. DevPulse puts maintenance history, language mix, and public activity side by side. Each report ties observations to available evidence. Use built-in rules or explicitly connect a model.',
    },
    status: {
      es: 'Beta pública bajo licencia MIT. El DMG para Apple Silicon usa firma ad hoc y carece de notarización. Windows x64 es experimental. Ningún instalador cuenta con firma comercial. La release incluye ambos instaladores y sus sumas SHA-256.',
      en: 'Public beta under MIT. The Apple Silicon DMG is ad hoc signed and unnotarized. Windows x64 is experimental. Both installers lack commercial signing. The release includes installers and SHA-256 checksums.',
    },
    caption: {
      es: 'Repository Intelligence muestra el repositorio público octocat/Hello-World.',
      en: 'Repository Intelligence displaying the public octocat/Hello-World repository.',
    },
    stack: ['Rust', 'Tauri 2', 'React', 'TypeScript'],
    gallery: [
      {
        file: 'analytics',
        caption: {
          es: 'Actividad y cobertura de datos del periodo seleccionado.',
          en: 'Activity and data coverage for the selected period.',
        },
      },
      {
        file: 'briefing',
        caption: {
          es: 'Informe con un modelo local y referencias a la evidencia.',
          en: 'A briefing from a local model with references to its evidence.',
        },
      },
    ],
  },
  {
    slug: 'continuum',
    name: 'Continuum',
    image: 'continuum',
    version: '1.0.0',
    repo: github + '/Continuum',
    release: github + '/Continuum/releases/tag/v1.0.0',
    category: { es: 'IA local', en: 'Local AI' },
    summary: {
      es: 'Un espacio de trabajo para conversar con modelos locales y revisar cada cambio de un agente de código.',
      en: 'A workspace for talking to local models and reviewing every change a coding agent makes.',
    },
    architecture: {
      es: 'La interfaz React se conecta a servicios Rust con Tauri. SQLite conserva el historial y los puntos de recuperación. Los modelos se sirven desde LM Studio u Ollama.',
      en: 'A React interface connects to Rust services through Tauri. SQLite persists history and checkpoints. LM Studio or Ollama serves the local models.',
    },
    challenge: {
      es: 'Antes de aplicar un cambio puedes revisar el plan y aprobar el diff exacto. Un entorno Alpine ARM64 aislado permite ejecutar verificaciones aprobadas sobre una copia temporal del proyecto.',
      en: 'Review a plan and approve the exact diff before applying a change. An isolated Alpine ARM64 guest runs approved checks against a temporary copy of the project.',
    },
    status: {
      es: 'Versión 1.0.0 para macOS en Apple Silicon. Se compila desde el código fuente. El entorno aislado requiere los artefactos Alpine indicados en la guía.',
      en: 'Version 1.0.0 for Apple Silicon macOS. Build it from source. The isolated guest requires the Alpine artifacts listed in the setup guide.',
    },
    caption: {
      es: 'Conversación en Continuum 1.0 con la guía visual de IA local.',
      en: 'Continuum 1.0 chat with its visual guide to local AI.',
    },
    stack: ['Rust', 'Tauri', 'React', 'SQLite'],
  },
  {
    slug: '3ds-chess',
    name: '3DS Chess',
    image: 'board',
    repo: github + '/3ds-chess',
    version: '1.4.0 RC2',
    gallery: [
      {
        file: 'match',
        caption: {
          es: 'Partida en las dos pantallas, capturada en el renderizador de pruebas.',
          en: 'Dual-screen match captured in the test renderer.',
        },
      },
    ],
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
    caption: {
      es: 'Tablero de la RC2 en el renderizador de pruebas de escritorio.',
      en: 'RC2 board in the desktop test renderer.',
    },
    stack: ['C++17', 'devkitARM', 'libctru', 'Citro2D'],
  },
  {
    slug: 'macbrain',
    name: 'MacBrain',
    image: 'brain-docs',
    version: '0.4',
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
    caption: {
      es: 'Captura de la guía pública de comandos de MacBrain.',
      en: 'Screenshot of the public MacBrain command reference.',
    },
    stack: ['Python', 'SQLite', 'LM Studio', 'macOS'],
  },
  {
    slug: 'pollouilib',
    name: 'PolloUILib',
    image: 'ui-docs',
    version: 'Luau',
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
    caption: {
      es: 'Captura del ejemplo de creación de ventanas de la documentación pública.',
      en: 'Screenshot of the window creation example in the public documentation.',
    },
    stack: ['Luau', 'Roblox', 'TweenService', 'ScreenGui'],
  },
]

export const copy = {
  es: {
    projects: 'Proyectos',
    about: 'Sobre mí',
    contact: 'Contacto',
    skills: 'Tecnologías',
    nav: 'Navegación principal',
    language: 'Idioma',
    skip: 'Ir al contenido',
    role: 'Desarrollador de software',
    intro:
      'Construyo videojuegos, agentes de IA local y herramientas para desarrolladores.',
    subtitle:
      'Portafolio de poshoDEV. Aplicaciones de escritorio, inteligencia artificial local, juegos y herramientas de desarrollo.',
    projectLink: 'Ver proyectos',
    profile: 'Perfil de GitHub',
    caseStudy: 'Ver proyecto',
    source: 'Ver repositorio',
    selected: 'Proyectos destacados',
    back: 'Todos los proyectos',
    overview: 'Resumen',
    architecture: 'Arquitectura',
    challenge: 'Problema y solución',
    status: 'Estado actual',
    aboutTitle: 'Me gusta saber qué pasa debajo.',
    bio: 'Me interesa construir software que pueda entender y mejorar pieza por pieza. Últimamente eso ha significado diseñar un motor para hardware limitado, conectar modelos locales con herramientas y crear interfaces que se puedan reutilizar.',
    contactTitle: 'Encuéntrame en GitHub.',
    contactText:
      'Ahí están mis repositorios públicos y sus canales de colaboración.',
    repositories: 'Repositorios públicos',
    notFound: 'Página no encontrada',
    home: 'Volver al inicio',
  },
  en: {
    projects: 'Projects',
    about: 'About',
    contact: 'Contact',
    skills: 'Tech stack',
    nav: 'Main navigation',
    language: 'Language',
    skip: 'Skip to content',
    role: 'Software Developer',
    intro: 'I build games, local AI agents, and developer tools.',
    subtitle:
      'The portfolio of poshoDEV. Desktop apps, local AI systems, games, and developer tools.',
    projectLink: 'Explore projects',
    profile: 'GitHub profile',
    caseStudy: 'View project',
    source: 'View repository',
    selected: 'Featured projects',
    back: 'All projects',
    overview: 'Overview',
    architecture: 'Architecture',
    challenge: 'Problem and solution',
    status: 'Current status',
    aboutTitle: 'I like knowing how things work underneath.',
    bio: 'I enjoy building software I can understand and improve one piece at a time. Lately that has meant designing an engine for constrained hardware, connecting local models to tools, and creating reusable interfaces.',
    contactTitle: 'Find me on GitHub.',
    contactText:
      'You can find my public repositories and their collaboration channels there.',
    repositories: 'Public repositories',
    notFound: 'Page not found',
    home: 'Back to home',
  },
}

export function pagePath(locale: Locale, slug?: string) {
  const root = locale === 'en' ? '/en/' : '/'
  return slug ? root + 'projects/' + slug + '/' : root
}
