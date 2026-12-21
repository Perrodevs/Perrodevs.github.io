import { mkdir, readFile, writeFile } from 'node:fs/promises'
const source =
  'https://raw.githubusercontent.com/Perrodevs/Perrodevs/main/data/challenge.json'
const destination = new URL('../src/generated/challenge.json', import.meta.url)
function validate(data) {
  const days = new Set()
  if (data.total !== 30 || !Array.isArray(data.projects))
    throw new Error('Invalid challenge format')
  for (const project of data.projects) {
    if (
      !Number.isInteger(project.day) ||
      project.day < 1 ||
      project.day > 30 ||
      days.has(project.day) ||
      !project.name?.trim() ||
      (project.release !== 'https://github.com/Perrodevs/pino-orbital' &&
      !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/tag\/[\w./-]+$/.test(
        project.release,
      )) ||
      !/^\d{4}-\d\d-\d\d$/.test(project.published)
    )
      throw new Error('Invalid challenge project')
    days.add(project.day)
  }
  return data
}
let data
try {
  const res = await fetch(source, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  data = await res.json()
} catch (error) {
  data = validate(JSON.parse(await readFile(destination, 'utf8')))
  console.warn('Using the last verified challenge snapshot:', error.message)
}
if (data !== undefined) {
  validate(data)
  const additions = JSON.parse(await readFile(new URL('../challenge-additions.json', import.meta.url), 'utf8'))
  for (const entry of additions) {
    const existing = data.projects.find(project => project.day === entry.day)
    if (!existing) data.projects.push(entry)
    else if (existing.release !== entry.release) throw new Error('Conflicting challenge day ' + entry.day)
  }
  await mkdir(new URL('.', destination), { recursive: true })
  await writeFile(destination, JSON.stringify(validate(data), null, 2) + '\n')
}
