export const registry = {
  welcome: ['Bienvenida', 'Welcome', 'pc'],
  files: ['Archivos', 'Files', 'docs'],
  projects: ['Tienda', 'Store', 'drafty'],
  about: ['Sobre mí', 'About me', 'notes'],
  room: ['Habitación', 'Room', 'face'],
  challenge: ['Reto 30 días', '30-day quest', 'hub'],
  terminal: ['Terminal', 'Terminal', 'term'],
  hub: ['RetroHub', 'RetroHub', 'web'],
  monitor: ['Actividad', 'Activity', 'calc'],
  news: ['Novedades', 'News', 'text'],
  demos: ['Demos', 'Demos', 'flyscope'],
  lab: ['Laboratorio', 'Lab', 'atomlab'],
  museum: ['Museo', 'Museum', 'logo'],
  map: ['Conexiones', 'Connections', 'gravitylab'],
  history: ['Mi historia', 'My story', 'notes'],
  skills: ['Habilidades', 'Skills', 'patchdawn'],
  gear: ['Inventario', 'Inventory', 'pc'],
  quests: ['Logros', 'Achievements', 'hub'],
  arcade: ['Arcade', 'Arcade', 'game'],
  editor: ['Editor', 'Editor', 'code'],
  music: ['Música', 'Music', 'music'],
  trash: ['Papelera', 'Trash', 'trash'],
  corrupt: ['The Corruption', 'The Corruption', 'patchdawn'],
  games: ['Arcade II', 'Arcade II', 'game'],
  studio: ['PC 3D', '3D PC', 'pc'],
  plaza: ['Pixel Plaza', 'Pixel Plaza', 'web'],
  tasks: ['Procesos', 'Tasks', 'calc'],
  architecture: ['Arquitectura', 'Architecture', 'code'],
  hardware: ['ESP32', 'ESP32', 'atomlab'],
  world: ['Islas', 'Islands', 'gravitylab'],
  oracle: ['Pío IA', 'Pío AI', 'face'],
  settings: ['Ajustes', 'Settings', 'settings'],
}
export type App = keyof typeof registry
export const apps = Object.keys(registry) as App[]
export const defaults = {
  theme: 'violet',
  era: 'poshoOS',
  skin: 'classic',
  glitch: false,
  best: 0,
  seed: '',
  wall: 'auto',
  weather: 'stars',
  cursor: 'auto',
  volume: 25,
  motion: true,
  contrast: false,
  pet: true,
  saver: true,
  name: '',
  done: [] as string[],
  read: '',
  score: 0,
}
export type Prefs = typeof defaults
export type OS = {
  es: boolean
  opened: App[]
  stack: App[]
  close: (id: App) => void
  fight: (mode: string) => void
  repository: string
  browse: (name: string) => void
  open: (id: App) => void
  prefs: Prefs
  change: (p: Partial<Prefs>) => void
  mark: (key: string) => void
}
export function readPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem('posho-v2') || '{}')
    const valid = Object.entries(defaults).filter(
      ([key, value]) => key !== 'done' && typeof saved?.[key] === typeof value,
    )
    return {
      ...defaults,
      ...Object.fromEntries(valid.map(([k]) => [k, saved[k]])),
      done: Array.isArray(saved?.done)
        ? saved.done.filter((id: unknown) => typeof id === 'string')
        : [],
      volume:
        typeof saved?.volume === 'number'
          ? Math.min(100, Math.max(0, saved.volume))
          : defaults.volume,
    } as Prefs
  } catch {
    return defaults
  }
}
let context: AudioContext | undefined
export function effect(hz: number, volume: number) {
  if (!volume || !window.AudioContext) return
  const c = (context ??= new AudioContext())
  if (c.state === 'suspended') void c.resume()
  const o = c.createOscillator(),
    g = c.createGain(),
    t = c.currentTime
  o.type = 'triangle'
  o.frequency.setValueAtTime(hz, t)
  o.frequency.exponentialRampToValueAtTime(
    hz * (hz >= 500 ? 1.45 : 0.66),
    t + 0.1,
  )
  g.gain.setValueAtTime(volume * 0.001, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + 0.14)
}
