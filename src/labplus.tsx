import { useState, useEffect } from 'react'
import { projects, pagePath } from './content'
import { newEntries } from './catalog'
import data from './generated/catalog.json'
import { type OS, registry } from './system'
export function Tasks({ opened, stack, close, open, es }: OS) {
  const [fps, set] = useState(0)
  useEffect(() => {
    let id = 0,
      count = 0,
      start = performance.now()
    function frame(now: number) {
      if (now - start >= 1000) {
        set(Math.round((count * 1000) / (now - start)))
        count = 0
        start = now
      }
      count++
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [])
  const mem = (
    performance as Performance & { memory?: { usedJSHeapSize: number } }
  ).memory
  return (
    <div className="utility">
      <h2>{es ? 'Procesos' : 'Processes'}</h2>
      <div className="metrics">
        <b>{fps} FPS</b>
        <b>
          {navigator.hardwareConcurrency || '—'} CPU{' '}
          {es ? 'lógicas' : 'threads'}
        </b>
        <b>
          JS heap ·{' '}
          {mem ? Math.round(mem.usedJSHeapSize / 1048576) + ' MB' : 'N/A'}
        </b>
      </div>
      <p>
        {es
          ? 'Datos de esta pestaña. Algunas mediciones dependen del navegador.'
          : 'Tab metrics. Some measurements depend on browser support.'}
      </p>
      {opened.map((id) => (
        <div key={id} className="line">
          <button onClick={() => open(id)}>{registry[id][es ? 0 : 1]}</button>
          {stack.includes(id) ? '●' : '○'}{' '}
          <button
            disabled={['editor', 'plaza'].includes(id)}
            onClick={() => close(id)}
          >
            {es ? 'Cerrar' : 'Close'}
          </button>
        </div>
      ))}
    </div>
  )
}
export function Hardware({ es }: OS) {
  const [text, write] = useState('Hola Poshito'),
    [on, power] = useState(true),
    [connected, wire] = useState(true),
    [led, light] = useState(false),
    [invert, flip] = useState(false),
    [x, move] = useState(12)
  return (
    <div className="utility">
      <h2>ESP32 · OLED</h2>
      <p>
        {es
          ? 'Simulador de señales y pantalla I²C. Conecta los pines virtuales y escribe en la OLED.'
          : 'I²C display and signal simulator. Connect the virtual pins and write to the OLED.'}
      </p>
      <div className="bench">
        <div className="board">
          <i className={on && led ? 'lit' : ''} />
          ESP32
          <br />
          GPIO 2<br />
          SDA 21
          <br />
          SCL 22
        </div>
        <div className={connected ? 'wires' : ''} />
        <div
          className={'oled ' + (invert && on && connected ? 'negative' : '')}
        >
          {on && connected && (
            <>
              <span>{text}</span>
              <span style={{ marginLeft: x + '%' }}>★</span>
              <small>OLED = 3</small>
            </>
          )}
        </div>
      </div>
      <div className="row">
        {[
          ['3V3', on, power],
          ['I²C', connected, wire],
          ['LED', led, light],
          ['INV', invert, flip],
        ].map(([label, value, action]) => (
          <button
            key={String(label)}
            aria-pressed={!!value}
            onClick={() => (action as (v: boolean) => void)(!value)}
          >
            {String(label)} {value ? '●' : '○'}
          </button>
        ))}
      </div>
      <label>
        Serial{' '}
        <input
          maxLength={24}
          value={text}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <label>
        X{' '}
        <input
          type="range"
          max={85}
          value={x}
          onChange={(e) => move(+e.target.value)}
        />
      </label>
    </div>
  )
}
export function Architect({ es }: OS) {
  const [project, choose] = useState(projects[0]),
    [layer, select] = useState(0)
  const locale = es ? 'es' : 'en'
  const notes: Record<string, string[][]> = {
    devpulse: [
      [
        'React y TypeScript presentan el historial y comparan repositorios.',
        'React and TypeScript display history and compare repositories.',
      ],
      [
        'Tauri conecta la interfaz con Rust para peticiones HTTPS y credenciales.',
        'Tauri bridges the UI to Rust for HTTPS and credential storage.',
      ],
      [
        'El proveedor valida las respuestas de GitHub y mide su cobertura.',
        'The provider validates GitHub responses and measures coverage.',
      ],
    ],
    continuum: [
      [
        'React presenta el plan y los cambios para revisión.',
        'React shows the plan and changes for review.',
      ],
      [
        'Tauri conecta la vista con los servicios en Rust.',
        'Tauri connects the view to Rust services.',
      ],
      [
        'SQLite guarda el historial. Ollama o LM Studio sirven el modelo.',
        'SQLite persists history. Ollama or LM Studio serves the model.',
      ],
    ],
    '3ds-chess': [
      [
        'El tablero y los controles se reparten entre dos pantallas.',
        'The board and controls span two displays.',
      ],
      [
        'El motor aplica las reglas, genera jugadas y busca la respuesta.',
        'The engine checks rules, generates moves and searches for replies.',
      ],
      [
        'La tarjeta conserva los perfiles y las partidas.',
        'The card stores profiles and saved games.',
      ],
    ],
    macbrain: [
      ['LM Studio sirve un modelo local.', 'LM Studio hosts a local model.'],
      [
        'El agente valida los permisos antes de usar las herramientas.',
        'The agent checks permissions before using tools.',
      ],
      [
        'La base local conserva sesiones. La memoria semántica se administra aparte.',
        'The local database stores sessions. Semantic memory is separate.',
      ],
    ],
    pollouilib: [
      [
        'La interfaz agrupa ventanas, páginas y tarjetas.',
        'The UI groups windows, pages and cards.',
      ],
      [
        'La API organiza controles reutilizables y el buscador filtra páginas.',
        'The API organizes reusable controls and search filters pages.',
      ],
      [
        'Al desmontar la interfaz se cancelan las animaciones pendientes.',
        'Pending animations are canceled when the UI unmounts.',
      ],
    ],
  }
  const graph: Record<string, string[]> = {
    devpulse: ['React + TS', 'Tauri 2 / Rust', 'GitHub API'],
    continuum: ['React', 'Rust / Tauri', 'SQLite + Ollama'],
    '3ds-chess': ['Citro2D', 'C++17', 'SD'],
    macbrain: ['LM Studio', 'Python', 'SQLite'],
    pollouilib: ['ScreenGui', 'Luau', 'TweenService'],
  }
  return (
    <div className="utility">
      <h2>{es ? 'Arquitectura' : 'Architecture'}</h2>
      <div className="row">
        {projects.map((p) => (
          <button
            key={p.slug}
            aria-pressed={project === p}
            onClick={() => {
              choose(p)
              select(0)
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="flow">
        {graph[project.slug].map((label, i) => (
          <button
            key={label}
            aria-pressed={layer === i}
            onClick={() => select(i)}
          >
            {i + 1} · {label}
          </button>
        ))}
      </div>
      <div className="blueprint">
        <img
          src={'/media/' + project.image + '.webp'}
          alt={project.caption[locale]}
        />
        <div>
          <h3>
            {project.name} / {graph[project.slug][layer]}
          </h3>
          {notes[project.slug][layer][es ? 0 : 1]}
          <p>{project.stack.join(' · ')}</p>
        </div>
      </div>
    </div>
  )
}
const tokenize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9+]+/)
    .filter(
      (w) =>
        w.length > 1 &&
        ![
          'en',
          'de',
          'el',
          'la',
          'para',
          'que',
          'un',
          'con',
          'mi',
          'the',
          'is',
          'how',
          'to',
          'it',
          'what',
          'are',
          'your',
          'and',
        ].includes(w),
    )
// Multinomial naive Bayes. Each example teaches a question type in both languages.
const examples = {
  architecture: [
    'cómo funciona internamente arquitectura componentes',
    'cómo está construido diseño piezas',
    'how does it work under the hood',
    'architecture components implementation built',
  ],
  status: [
    'estado beta versión actual',
    'está listo disponible publicado lanzamiento',
    'current status version stable release',
    'is it ready published available',
  ],
  challenge: [
    'problema resuelve reto solución',
    'qué desafío dificultad resolviste',
    'which problem does it solve',
    'what challenge difficulty solution',
  ],
  stack: [
    'qué lenguajes tecnologías usa',
    'con qué lo programaste herramientas',
    'what stack tools technologies',
    'which languages used',
  ],
  summary: [
    'qué es resumen',
    'cuéntame sobre proyecto',
    'what is this project',
    'tell me about it overview',
  ],
}
const classes = Object.entries(examples).map(([intent, rows]) => {
  const counts = new Map<string, number>(),
    words = tokenize(rows.join(' '))
  words.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1))
  return { intent, counts, total: words.length }
})
const vocab = new Set(classes.flatMap((c) => [...c.counts.keys()]))
function classify(q: string) {
  const known = tokenize(q).filter((w) => vocab.has(w))
  if (!known.length) return 'summary'
  return classes
    .map((c) => ({
      intent: c.intent,
      score: known.reduce(
        (sum, w) =>
          sum + Math.log(((c.counts.get(w) || 0) + 1) / (c.total + vocab.size)),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)[0].intent
}

// Local retrieval using TF-IDF weighted word overlap, with extractive answers.
function answer(query: string, es: boolean, previous: string) {
  const lang = es ? 'es' : 'en'
  const docs = data.map((repo) => {
    const p = projects.find((p) => p.repo === repo.url)
    const title = p?.name || newEntries[repo.name]?.name || repo.name
    const body =
      p?.summary[lang] || newEntries[repo.name]?.[lang] || repo.description
    const words = tokenize(
      [
        title,
        repo.name,
        body,
        p?.architecture[lang],
        ...repo.technologies,
        repo.category,
      ].join(' '),
    )
    return { title, words, body, repo, p }
  })
  const intent = classify(query)
  const words = [...new Set(tokenize(query).filter((w) => !vocab.has(w)))]
  const idf = words.map((w) =>
    Math.log(
      (docs.length + 1) / (1 + docs.filter((d) => d.words.includes(w)).length),
    ),
  )
  const ranked = docs
    .map((d) => ({
      ...d,
      score: words.reduce(
        (s, w, i) =>
          s +
          (tokenize(d.title).includes(w) ? 10 : 1) *
            idf[i] *
            Math.log1p(d.words.filter((v) => v === w).length),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)
  const match = ranked[0]?.score
    ? ranked[0]
    : intent !== 'summary'
      ? ranked.find((d) => d.repo.name === previous)
      : undefined
  if (!match)
    return {
      text: es
        ? 'No encontré una coincidencia. Prueba con un proyecto o lenguaje.'
        : 'No match. Try a project or language.',
      url: '',
    }
  const detail =
    intent === 'architecture'
      ? match.p?.architecture[lang]
      : intent === 'status'
        ? match.p?.status[lang] || match.repo.release
        : intent === 'challenge'
          ? match.p?.challenge[lang]
          : intent === 'stack'
            ? 'Stack'
            : match.body
  return {
    repo: match.repo.name,
    text:
      match.title +
      ' · ' +
      (detail || match.body) +
      ' · ' +
      match.repo.technologies.join(' / '),
    url: match.p ? pagePath(lang, match.p.slug) : match.repo.url,
  }
}
export function Oracle({ es }: OS) {
  const [chat, set] = useState<{ text: string; url: string }[]>([])
  const [previous, remember] = useState('')
  function ask(q: string) {
    if (!q.trim()) return
    const response = answer(q, es, previous)
    if (response.repo) remember(response.repo)
    set([...chat, { text: '> ' + q, url: '' }, response].slice(-12))
  }
  return (
    <div className="utility">
      <h2>Pío Search</h2>
      <p>
        {es
          ? 'Clasifico preguntas sobre arquitectura, estado, retos y tecnologías aquí en tu navegador. Respondo con fragmentos del catálogo, sin enviar tu pregunta a internet.'
          : 'I classify questions about architecture, status, challenges and tools in your browser. I answer from catalog excerpts without sending questions online.'}
      </p>
      <div className="row">
        {['¿Cómo funciona MacBrain?', '3DS', 'Rust', 'RetroOS'].map((q, i) => (
          <button
            key={q}
            onClick={() => ask(i || es ? q : 'How does MacBrain work?')}
          >
            {i || es ? q : 'How does MacBrain work?'}
          </button>
        ))}
      </div>
      {chat.map((a, i) => (
        <p key={i}>
          {a.text}{' '}
          {a.url && (
            <a href={a.url} target="_blank" rel="noreferrer">
              ↗
            </a>
          )}
        </p>
      ))}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          ask(String(new FormData(e.currentTarget).get('q')))
          e.currentTarget.reset()
        }}
      >
        <input name="q" maxLength={180} aria-label="Chat" />
        <button>{es ? 'Preguntar' : 'Ask'}</button>
      </form>
    </div>
  )
}
