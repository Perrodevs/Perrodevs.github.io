import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { OS } from './system'
type Snapshot = {
  players: { id: string; x: number }[]
  pixels: { cell: number; color: number }[]
  notes: { id: number; body: string; author: string; reveal: number }[]
  scores: { author: string; points: number }[]
}
const palette = [
  '#f9f2da',
  '#221736',
  '#926aff',
  '#f17da4',
  '#ffcc58',
  '#51cb98',
  '#57bff6',
  '#f26842',
]
export function Plaza({ es, prefs }: OS) {
  const t = (a: string, b: string) => (es ? a : b)
  const [data, set] = useState<Snapshot>(),
    [self, join] = useState(''),
    [status, say] = useState(''),
    [color, paint] = useState(2),
    [tab, view] = useState(0)
  const token = useRef(''),
    position = useRef(50)
  async function request(op: string, params = {}) {
    try {
      const res = await fetch('/api/plaza', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, token: token.current, ...params }),
      })
      if (res.status === 401) {
        join('')
        set(undefined)
      }
      if (!res.ok) throw Error(String(res.status))
      const state = await res.json()
      if (op === 'join') {
        token.current = state.token
        join(state.id)
        say('')
      } else if (op !== 'leave') {
        set(state)
        if (op === 'note') say(t('En revisión.', 'Pending moderation.'))
        if (op === 'score') say(t('Puntuación enviada.', 'Score submitted.'))
      }
      return true
    } catch (e) {
      say(
        String(e).includes('429')
          ? t(
              'Demasiadas acciones. Espera un minuto.',
              'Rate limit. Wait a minute.',
            )
          : t(
              'La plaza necesita el servidor de poshoOS.',
              'Plaza needs the poshoOS server.',
            ),
      )
      return false
    }
  }
  useEffect(() => {
    if (!self) return
    const move = (e: PointerEvent) => {
      position.current = (e.clientX / innerWidth) * 100
    }
    window.addEventListener('pointermove', move)
    const pulse = () => request('pulse', { x: position.current })
    void pulse()
    const timer = setInterval(() => {
      if (!document.hidden) void pulse()
    }, 900)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointermove', move)
      void request('leave')
    }
  }, [self])
  if (typeof location !== 'undefined' && location.hostname.endsWith('.github.io')) {
    return (
      <div className="utility plaza">
        <h2>Pixel Plaza</h2>
        <p>
          {t(
            'El mural y el multijugador están disponibles en la versión local de poshoOS. Esta página no tiene un servidor de partidas.',
            'The mural and multiplayer are available in the local version of poshoOS. This site has no multiplayer server.',
          )}
        </p>
        <a href="https://github.com/Perrodevs/Perrodevs.github.io#pixel-plaza-en-local" target="_blank" rel="noreferrer">
          {t('Cómo jugar en local', 'How to play locally')} ↗
        </a>
      </div>
    )
  }
  const cells = new Map(data?.pixels.map((p) => [p.cell, p.color]))
  return (
    <div className="utility plaza">
      <h2>Pixel Plaza</h2>
      <p>
        {t(
          'Se comparte tu posición horizontal, con un alias aleatorio, mientras esta ventana esté abierta. No publiques datos personales.',
          'While open, this window shares your horizontal position with a random alias. Keep personal information private.',
        )}
      </p>
      {!self ? (
        <button onClick={() => request('join')}>
          {t('Conectar', 'Connect')}
        </button>
      ) : (
        <button
          onClick={() => {
            join('')
            set(undefined)
          }}
        >
          {t('Salir', 'Leave')} · Pío-{self}
        </button>
      )}
      <p role="status">{status}</p>
      {data && (
        <>
          {createPortal(
            <div className="peers">
              {data.players.map((p, i) => (
                <span
                  key={p.id}
                  style={{
                    left: p.x + '%',
                    bottom: 55 + (i % 3) * 18 + 'px',
                    filter:
                      'hue-rotate(' + parseInt(p.id.slice(0, 2), 16) + 'deg)',
                  }}
                >
                  {p.id === self ? t('Tú', 'You') : p.id.slice(0, 4)}
                  <img src="/retro/posho.svg" alt="" />
                </span>
              ))}
            </div>,
            document.body,
          )}
          <h3>
            {data.players.length} {t('en línea', 'online')}
          </h3>
          <div className="row">
            {[
              t('Visitas', 'Guestbook'),
              t('Mural', 'Canvas'),
              t('Clasificación', 'Scores'),
              t('Cápsulas', 'Capsules'),
            ].map((l, i) => (
              <button
                key={l}
                aria-pressed={i === tab}
                onClick={() => {
                  view(i)
                  say('')
                }}
              >
                {l}
              </button>
            ))}
          </div>
          {tab === 1 ? (
            <>
              <div className="row">
                {palette.map((c, i) => (
                  <button
                    key={c}
                    style={{
                      background: c,
                      color: i === 1 ? 'white' : 'black',
                    }}
                    aria-label={c}
                    onClick={() => paint(i)}
                  >
                    {color === i ? '✓' : '　'}
                  </button>
                ))}
              </div>
              <div className="pixels">
                {Array.from({ length: 256 }, (_, cell) => (
                  <button
                    key={cell}
                    aria-label={'Pixel ' + cell}
                    style={{ background: palette[cells.get(cell) ?? 0] }}
                    onClick={() => request('pixel', { cell, color })}
                  />
                ))}
              </div>
            </>
          ) : tab === 2 ? (
            <>
              <p>
                {t(
                  'Récords declarados de Mega Poshito en este servidor.',
                  'Self-reported Mega Poshito scores on this server.',
                )}
              </p>
              <button
                disabled={!prefs.best}
                onClick={() => request('score', { points: prefs.best })}
              >
                {t('Compartir récord', 'Share best')} · {prefs.best}
              </button>
              {data.scores.map((s, i) => (
                <p key={s.author}>
                  {i + 1}. {s.author} · {s.points}
                </p>
              ))}
            </>
          ) : (
            <>
              <form
                className="row"
                key={tab}
                onSubmit={async (e) => {
                  e.preventDefault()
                  const form = e.currentTarget,
                    values = new FormData(form)
                  if (
                    await request('note', {
                      body: values.get('body'),
                      reveal: tab
                        ? new Date(String(values.get('date'))).valueOf()
                        : 0,
                    })
                  )
                    form.reset()
                }}
              >
                <input
                  required
                  maxLength={160}
                  name="body"
                  aria-label={t('Mensaje', 'Message')}
                  placeholder={t('Mensaje', 'Message')}
                />
                {tab === 3 && (
                  <input
                    type="datetime-local"
                    required
                    name="date"
                    aria-label={t('Abrir el', 'Reveal on')}
                  />
                )}
                <button>{t('Enviar a moderación', 'Submit for review')}</button>
              </form>
              {data.notes
                .filter((n) => !!n.reveal === (tab === 3))
                .map((n) => (
                  <p className="line" key={n.id}>
                    <b>{n.author}</b> {n.body}
                  </p>
                ))}
            </>
          )}
        </>
      )}
    </div>
  )
}
