import { songs, playSong, stopMusic } from './retro/music.js'
import { audio as synth, volume } from './retro/sound.js'
import { useEffect, useRef, useState } from 'react'
import type { OS } from './system'
export function Editor({ es }: OS) {
  const [code, edit] = useState(
    '<style>body{background:#211934;color:#ffdb79;text-align:center;font:24px monospace}</style>\n<h1>poshoOS</h1>\n<button>+1</button>\n<script>let n=0;document.querySelector("button").onclick=()=>document.querySelector("h1").textContent="★ "+ ++n</script>',
  )
  const [run, preview] = useState<{ code: string } | null>(null)
  return (
    <>
      <h2>HTML + CSS + JS</h2>
      <textarea
        spellCheck={false}
        aria-label="HTML"
        value={code}
        onChange={(e) => edit(e.target.value)}
      />
      <div className="row">
        <button onClick={() => preview({ code })}>
          ▶ {es ? 'Ejecutar' : 'Run'}
        </button>
        <button onClick={() => preview(null)}>
          ■ {es ? 'Detener' : 'Stop'}
        </button>
      </div>
      <p>
        {es
          ? 'Usa tu propio código. La vista previa aísla el escritorio, pero un bucle infinito puede trabar la pestaña.'
          : 'Use your own code. The preview isolates the desktop, but an infinite loop can freeze this tab.'}
      </p>
      {run && (
        <iframe
          title="Preview"
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          srcDoc={
            `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><script>onerror=m=>document.body.append(String(m))</script>` +
            run.code
          }
        />
      )}
    </>
  )
}
export function Player({ es, prefs, change }: OS) {
  const [playing, now] = useState(-1)
  const [files, set] = useState<File[]>([]),
    [track, pick] = useState(0),
    [error, fail] = useState(false)
  const audio = useRef<HTMLAudioElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    ctx = useRef<AudioContext | null>(null),
    analyser = useRef<AnalyserNode | null>(null)
  useEffect(() => {
    const a = audio.current!
    if (!files[track]) return
    const url = URL.createObjectURL(files[track])
    fail(false)
    a.src = url
    return () => {
      a.pause()
      URL.revokeObjectURL(url)
    }
  }, [track, files])
  useEffect(() => {
    volume(prefs.volume)
    audio.current!.volume = prefs.volume / 100
  }, [prefs.volume])
  useEffect(() => {
    const el = canvas.current!,
      c = el.getContext('2d')!,
      bins = new Uint8Array(64)
    const loop = setInterval(() => {
      const source = playing >= 0 ? synth()?.analyser : analyser.current
      if (!source || !prefs.motion || !el.clientWidth) return
      source.getByteFrequencyData(bins)
      c.clearRect(0, 0, 512, 170)
      bins.forEach((v, i) => {
        c.fillStyle = 'hsl(' + (i * 3 + 150) + ' 90% 75%)'
        c.fillRect(i * 8, 170, 6, -v * 0.65)
      })
    }, 50)
    return () => clearInterval(loop)
  }, [prefs.motion, playing])
  useEffect(
    () => () => {
      stopMusic()
      void ctx.current?.close()
    },
    [],
  )
  return (
    <>
      <h2>Pixel FM</h2>
      <p>RetroOS · poshoDEV</p>
      <div className="row">
        {songs.map((song, i) => (
          <button
            key={song.title}
            aria-pressed={playing === i}
            onClick={() => {
              audio.current?.pause()
              if (playing === i) {
                stopMusic()
                now(-1)
                return
              }
              if (playSong(i, () => now(-1))) {
                volume(prefs.volume)
                now(i)
              } else fail(true)
            }}
          >
            {i === playing ? '■ ' : '▶ '}
            {song.title}
          </button>
        ))}
      </div>
      <canvas ref={canvas} width="512" height="170" />
      <label>
        {es ? 'Volumen' : 'Volume'}
        <input
          type="range"
          value={prefs.volume}
          onChange={(e) => change({ volume: +e.target.value })}
        />
      </label>
      <p>
        {es
          ? 'Selecciona música de tu equipo. Los archivos se quedan aquí.'
          : 'Choose music on your device. Files stay local.'}
      </p>
      <input
        type="file"
        multiple
        accept="audio/*"
        onChange={(e) => {
          pick(0)
          set(Array.from(e.target.files || []))
        }}
      />
      <audio
        hidden={!files.length}
        controls
        ref={audio}
        onError={() => fail(true)}
        onPlay={() => {
          stopMusic()
          now(-1)
          if (!ctx.current && window.AudioContext) {
            const ac = (ctx.current = new AudioContext()),
              an = (analyser.current = ac.createAnalyser())
            an.fftSize = 128
            ac.createMediaElementSource(audio.current!)
              .connect(an)
              .connect(ac.destination)
          }
          void ctx.current?.resume()
        }}
      />
      {error && <p>{es ? 'Formato no compatible' : 'Unsupported format'}</p>}
      <div className="row">
        {files.map((file, i) => (
          <button key={i} aria-pressed={track === i} onClick={() => pick(i)}>
            {file.name}
          </button>
        ))}
      </div>
    </>
  )
}
export function Arcade({ prefs, change, mark, es }: OS) {
  const [memory, mode] = useState(false),
    [deck, shuffle] = useState<number[]>([]),
    [pair, flip] = useState<number[]>([]),
    [found, match] = useState<number[]>([]),
    [left, tick] = useState(0),
    [target, move] = useState(0),
    [score, add] = useState(0)
  function reset(cards: boolean) {
    mode(cards)
    flip([])
    match([])
    add(0)
    tick(cards ? 0 : 15)
    const values = Array.from({ length: 16 }, (_, i) => i % 8)
    for (let i = 15; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1))
      ;[values[i], values[j]] = [values[j], values[i]]
    }
    shuffle(values)
  }
  useEffect(() => {
    if (left) {
      const id = setTimeout(() => tick(left - 1), 1000)
      return () => clearTimeout(id)
    }
  }, [left])
  useEffect(() => {
    if (pair.length !== 2) return
    const ok = deck[pair[0]] === deck[pair[1]]
    const id = setTimeout(
      () => {
        if (ok) {
          match([...found, ...pair])
          if (found.length === 14) mark('win')
        }
        flip([])
      },
      ok ? 200 : 750,
    )
    return () => clearTimeout(id)
  }, [pair, deck])
  return (
    <>
      <div className="row">
        <button onClick={() => reset(false)}>
          ▶ {es ? 'Caza estrellas' : 'Star hunt'}
        </button>
        <button onClick={() => reset(true)}>
          ▶ {es ? 'Memoria orbital' : 'Orbital memory'}
        </button>
      </div>
      <p>
        {memory
          ? found.length === 16
            ? '★ ' + (es ? '¡Ganaste!' : 'You won!')
            : (es ? 'Encuentra las parejas' : 'Match pairs') +
              ' · ' +
              found.length / 2 +
              '/8'
          : (es
              ? 'Toca 10 estrellas en 15 segundos'
              : 'Tap 10 stars in 15 seconds') +
            ' · ' +
            left +
            's · ' +
            score +
            ' ★ · ' +
            (es ? 'Récord ' : 'Best ') +
            prefs.score}
      </p>
      <div className="gameboard">
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            disabled={
              memory
                ? pair.includes(i) || found.includes(i) || pair.length === 2
                : !left
            }
            onClick={() => {
              if (memory) flip([...pair, i])
              else if (i === target) {
                move((i + 1 + Math.floor(Math.random() * 15)) % 16)
                add(score + 1)
                if (score + 1 > prefs.score) change({ score: score + 1 })
                if (score === 9) mark('win')
              }
            }}
          >
            {memory
              ? pair.includes(i) || found.includes(i)
                ? '★◆♥♠♫●☾☀'[deck[i]]
                : '?'
              : left && target === i
                ? '★'
                : '·'}
          </button>
        ))}
      </div>
    </>
  )
}
