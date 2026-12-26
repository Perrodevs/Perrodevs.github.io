import { database } from './plaza.mjs'
const db = database()
const [op, id] = process.argv.slice(2)
if (op === 'approve' || op === 'reject') {
  if (!/^\d+$/.test(id || '')) throw Error('Expected note ID')
  db.prepare('UPDATE notes SET approved=? WHERE id=? AND approved=0').run(
    op === 'approve' ? 1 : -1,
    Number(id),
  )
}
console.table(
  db
    .prepare(
      'SELECT id,author,body,reveal FROM notes WHERE approved=0 ORDER BY id LIMIT 50',
    )
    .all(),
)
db.close()
