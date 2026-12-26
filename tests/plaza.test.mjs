import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { database, plaza } from '../server/plaza.mjs'
test('plaza: sessions, consent, moderation, time locks and shared state', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'posho-'))
  const db = database(dir)
  const server = createServer(plaza(db))
  t.after(() => {
    server.close()
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  async function send(op, token, extra = {}, status = 200, source = origin) {
    const response = await fetch(origin, {
      method: 'POST',
      headers: { origin: source, 'content-type': 'application/json' },
      body: JSON.stringify({ op, token, ...extra }),
    })
    assert.equal(response.status, status)
    return response.json()
  }
  await send('join', null, {}, 403, 'https://example.org')
  await send('pulse', 'invalid', {}, 401)
  const { token: a } = await send('join'),
    { token: b } = await send('join')
  assert.equal((await send('pulse', a)).players.length, 2)
  await send('note', a, { body: 'hola', reveal: 0 })
  await send('note', b, { body: 'later', reveal: Date.now() + 86400000 })
  assert.equal((await send('pulse', b)).notes.length, 0)
  db.exec('UPDATE notes SET approved=1')
  assert.deepEqual(
    (await send('pulse', a)).notes.map((n) => n.body),
    ['hola'],
  )
  await send('pixel', a, { cell: 4, color: 7 })
  assert.equal((await send('pulse', b)).pixels[0].color, 7)
  await send('pixel', a, { cell: 256, color: 2 }, 400)
  await send('score', a, { points: 1300 })
  await send('score', a, { points: 1200 })
  assert.equal((await send('pulse', b)).scores[0].points, 1300)
  await send('leave', a)
  assert.equal((await send('pulse', b)).players.length, 1)
})
