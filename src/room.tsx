import { type App, type OS, registry } from './system'
const objects: [App, number, number, string][] = [
  ['skills', 5, 22, 'books'],
  ['history', 28, 13, 'frame'],
  ['challenge', 71, 16, 'calendar'],
  ['lab', 86, 42, 'server'],
  ['hub', 45, 43, 'monitor'],
  ['arcade', 22, 58, 'pad'],
  ['music', 67, 55, 'radio'],
  ['about', 40, 75, 'bird'],
  ['projects', 79, 78, 'disk'],
]
const secretObjects: typeof objects = [
  ['architecture', 5, 22, 'books'],
  ['oracle', 28, 13, 'frame'],
  ['world', 71, 16, 'calendar'],
  ['hardware', 86, 42, 'server'],
  ['studio', 45, 43, 'monitor'],
  ['games', 22, 58, 'pad'],
  ['plaza', 67, 55, 'radio'],
  ['quests', 40, 75, 'bird'],
  ['museum', 79, 78, 'disk'],
]
export function Room({ es, open, secret }: OS & { secret?: boolean }) {
  return (
    <div className="bedroom">
      <div className="scene">
        <svg
          viewBox="0 0 240 150"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor="#603fb4" />
              <stop offset="1" stopColor="#ffa36f" />
            </linearGradient>
            <pattern
              id="planks"
              width="38"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <path fill="#784565" d="M0 0h38v12H0z" />
              <path stroke="#4e365e" d="M0 0h38M0 6h38M18 0v6M0 6v6" />
            </pattern>
            <radialGradient id="glow">
              <stop stopColor="#ffbd79" stopOpacity=".58" />
              <stop offset="1" stopColor="#de7d8f" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="wallshade" x2="0" y2="1">
              <stop stopColor="#291c4a" />
              <stop offset=".55" stopColor="#57417c" />
              <stop offset="1" stopColor="#382858" />
            </linearGradient>
          </defs>
          <path fill="#382859" d="M0 0h240v150H0z" />
          <path fill="url(#wallshade)" d="M0 5h240v102H0z" />
          <path fill="url(#planks)" d="M0 110h240v40H0z" />
          <path
            fill="#221a43"
            d="M95 10h66v57H95zM37 96h153v5H37zM41 99h6v22h-6zM180 98h6v23h-6z"
          />
          <path fill="url(#sky)" d="M98 13h60v48H98z" />
          <circle cx="140" cy="34" r="9" fill="#ffeab2" />
          <path fill="#382755" d="M98 39l10 7 5-4 17 12 15-7 13-9v23H98z" />
          <path stroke="#251938" strokeWidth="2" d="M128 12v50M98 37h60" />
          <path
            fill="#ab6899"
            d="M90 8h15l-7 34 5 25H90zM166 8h-14l7 34-5 25h12z"
          />
          <path
            fill="#ef9a83"
            d="M37 93h153v4H37zM19 7h2v2h-2zM59 11h2v2h-2zM210 10h2v2h-2zM191 5h2v2h-2z"
          />
          <path
            fill="#251842"
            d="M11 56h43v5H11zM91 118h69v4h9v14h-9v4H82v-4h-9v-14h18zM9 98h21v17H9z"
          />
          <path fill="#9673c4" d="M80 123h82v11H80z" />
          <path
            fill="#63bfa0"
            d="M17 96V72h5v13h6v-5h5v10h-8v8h-9v-6H8v-9h5v5h4z"
          />
          <path
            fill="#2d2050"
            opacity=".55"
            d="M3 114h36v4H3zM39 119h34v4H39zM170 119h29v4h-29zM193 109h43v5h-43z"
          />
          <path
            stroke="#211638"
            fill="none"
            d="M0 5Q45 27 90 5M161 5Q203 26 240 5"
          />
          {[6, 18, 30, 42, 54, 66, 78, 170, 183, 196, 209, 222, 235].map(
            (x, i) => {
              const y = Math.round(
                16 - Math.pow((x < 90 ? x - 45 : x - 201) / 13, 2),
              )
              return (
                <g key={x}>
                  <circle fill="url(#glow)" cx={x} cy={y} r="9" />
                  <rect
                    x={x - 1}
                    y={y}
                    width="3"
                    height="3"
                    fill={i % 2 ? '#ffad7b' : '#fff1ae'}
                  />
                </g>
              )
            },
          )}
          <path
            fill="#221738"
            d="M52 98h29v18H52zM172 75h12v12h-12zM199 90h35v4h-35z"
          />
          <path
            fill="#896093"
            d="M53 100h27v7H53zM53 108h27v7H53zM47 87h10v6H47z"
          />
          <path
            fill="#fcb08f"
            d="M63 102h6v2h-6zM63 110h6v2h-6zM17 70h4v3h-4zM9 97h21v3H9zM83 124h76v1H83zM83 132h76v1H83z"
          />
          <path
            fill="#381f46"
            d="M78 92h12V77h3v15h4v2H78zM209 24h17v21h-17z"
          />
          <circle cx="91" cy="78" r="28" fill="url(#glow)" />
          <path fill="#ffc778" d="M86 72h10v4h3v6H83v-6h3zM211 26h13v16h-13z" />
          <path
            fill="#fff4b7"
            d="M83 80h16v2H83zM88 82h6v2h-6zM111 19h1v1h-1zM117 24h2v1h-2zM150 17h1v1h-1z"
          />
          <path
            fill="#664979"
            d="M212 30h10v2h-10zM212 34h6v2h-6zM88 104h44v3H88z"
          />
          <path
            fill="#bca2e5"
            d="M47 86h10v2H47zM55 88h5v4h-5zM16 102h3v9h-3z"
          />
        </svg>
        {(secret ? secretObjects : objects).map(([id, x, y, art]) => (
          <button
            key={id}
            style={{ left: x + '%', top: y + '%' }}
            className={art}
            onClick={() => open(id)}
            aria-label={registry[id][es ? 0 : 1]}
          >
            {art === 'books' ? (
              <i />
            ) : art === 'server' ? (
              <i />
            ) : art === 'calendar' ? (
              <b>{secret ? '★' : 30}</b>
            ) : (
              <img
                src={
                  '/retro/' +
                  (art === 'bird'
                    ? 'posho.svg'
                    : art === 'monitor'
                      ? 'pc.png'
                      : registry[id][2] + '.png')
                }
                alt=""
              />
            )}
            <span>{registry[id][es ? 0 : 1]}</span>
          </button>
        ))}
      </div>
      <p>
        {es
          ? 'Toca los objetos para explorar mi habitación.'
          : 'Tap the objects to explore my room.'}
      </p>
    </div>
  )
}
