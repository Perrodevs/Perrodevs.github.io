import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

export function database(
  dir = join(homedir(), '.local', 'share', 'posho-plaza'),
) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(dir, 'plaza.sqlite'))
  db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, author TEXT, body TEXT, reveal INTEGER, approved INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS scores(author TEXT PRIMARY KEY, points INTEGER);
 CREATE TABLE IF NOT EXISTS pixels(cell INTEGER PRIMARY KEY, color INTEGER);`)
  return db
}
export function plaza(db = database()) {
  const sessions = new Map(),
    rates = new Map()
  const sweep = (now) => {
    for (const [id, s] of sessions)
      if (now - s.seen > 15000) sessions.delete(id)
    for (const [ip, r] of rates) if (now - r.since > 60000) rates.delete(ip)
  }
  return async (req, res) => {
    const send = (code, value = {}) => {
      res.writeHead(code, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      res.end(JSON.stringify(value))
    }
    if (
      req.method !== 'POST' ||
      !req.headers['content-type']?.startsWith('application/json') ||
      !['http://' + req.headers.host, 'https://' + req.headers.host].includes(
        req.headers.origin,
      )
    )
      return send(403)
    try {
      const now = Date.now(),
        ip = req.socket.remoteAddress
      sweep(now)
      const rate = rates.get(ip) || { since: now, total: 0, notes: 0, joins: 0 }
      rates.set(ip, rate)
      if (++rate.total > 900) return send(429)
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 1800) return send(413)
      }
      const { op, token, x, cell, color, body, reveal, points } =
        JSON.parse(raw)
      if (op === 'join') {
        if (++rate.joins > 30 || sessions.size >= 100) return send(429)
        const key = randomUUID(),
          id = randomUUID().slice(0, 8)
        sessions.set(key, { id, seen: now, x: 50 })
        return send(200, { token: key, id })
      }
      const user = sessions.get(token)
      if (!user) return send(401)
      user.seen = now
      const author = 'Pío-' + user.id
      switch (op) {
        case 'leave':
          sessions.delete(token)
          return send(200)
        case 'pulse':
          if (Number.isFinite(x)) user.x = Math.max(0, Math.min(100, x))
          break
        case 'pixel':
          if (
            !Number.isInteger(cell) ||
            cell < 0 ||
            cell >= 256 ||
            !Number.isInteger(color) ||
            color < 0 ||
            color > 7
          )
            return send(400)
          db.prepare('INSERT OR REPLACE INTO pixels VALUES(?,?)').run(
            cell,
            color,
          )
          break
        case 'note':
          if (++rate.notes > 4) return send(429)
          if (
            typeof body !== 'string' ||
            !body.trim() ||
            body.length > 160 ||
            !Number.isSafeInteger(reveal) ||
            reveal < 0 ||
            reveal > now + 315576000000
          )
            return send(400)
          db.prepare('INSERT INTO notes(author,body,reveal) VALUES(?,?,?)').run(
            author,
            body.trim(),
            reveal,
          )
          break
        case 'score':
          if (!Number.isInteger(points) || points < 1 || points > 10000)
            return send(400)
          db.prepare(
            'INSERT INTO scores VALUES(?,?) ON CONFLICT(author) DO UPDATE SET points=max(points,excluded.points)',
          ).run(author, points)
          break
        default:
          return send(400)
      }
      send(200, {
        players: [...sessions.values()].map(({ id, x }) => ({ id, x })),
        notes: db
          .prepare(
            'SELECT * FROM notes WHERE approved=1 AND reveal<=? ORDER BY id DESC LIMIT 40',
          )
          .all(now),
        scores: db
          .prepare('SELECT * FROM scores ORDER BY points DESC LIMIT 20')
          .all(),
        pixels: db.prepare('SELECT * FROM pixels').all(),
      })
    } catch {
      send(400)
    }
  }
}
