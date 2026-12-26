import { writeFile, rename, readFile } from 'node:fs/promises'

// Only the public calendar. Keep the last good snapshot if GitHub changes markup.
const file = 'src/generated/contributions.json'
try {
  const res = await fetch('https://github.com/users/Perrodevs/contributions', {
    headers: { 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw Error(String(res.status))
  const html = await res.text()
  const counts = new Map(
    [
      ...html.matchAll(
        /for="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g,
      ),
    ].map((m) => [m[1], m[2] === 'No' ? 0 : Number(m[2].replaceAll(',', ''))]),
  )
  const cells = [
    ...html.matchAll(
      /data-date="([\d-]+)"[^>]*id="(contribution-day-component-[\d-]+)"/g,
    ),
  ]
    .map((m) => [m[1], counts.get(m[2])])
    .sort(([a], [b]) => a.localeCompare(b))
  if (cells.length < 365 || cells.some(([, n]) => !Number.isInteger(n)))
    throw Error('Incomplete public calendar')
  await writeFile(
    file + '.tmp',
    JSON.stringify(Object.fromEntries(cells.slice(-364)), null, 2) + '\n',
  )
  await rename(file + '.tmp', file)
  console.log('52 weeks of public contributions synchronized')
} catch (error) {
  await readFile(file)
  console.warn('Using cached calendar:', error.message)
}
