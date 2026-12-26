import { readFile, writeFile, rename } from 'node:fs/promises'

const config = JSON.parse(await readFile('catalog.config.json', 'utf8'))
const cache = 'src/generated/catalog.json'
const headers = { Accept: 'application/vnd.github+json' }
if (process.env.GITHUB_TOKEN)
  headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN
async function api(path) {
  const response = await fetch('https://api.github.com' + path, {
    headers,
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error('GitHub returned ' + response.status)
  return response.json()
}
async function sync() {
  const projects = []
  for (let page = 1; ; page++) {
    const rows = await api(
      '/users/Perrodevs/repos?per_page=100&type=owner&page=' + page,
    )
    for (const r of rows) {
      if (
        r.private ||
        r.fork ||
        r.owner.login !== 'Perrodevs' ||
        config.exclude.includes(r.name) ||
        /backup|respaldo|dotfiles/i.test(r.name)
      )
        continue
      const spec = config.projects[r.name] || {}
      const releases = (
        await api('/repos/' + r.full_name + '/releases?per_page=8')
      ).filter((x) => !x.draft)
      const [release] = releases
      const technologies = [
        ...new Set([r.language, ...(spec.technologies || [])].filter(Boolean)),
      ]
      const raw =
        'https://raw.githubusercontent.com/' +
        r.full_name +
        '/' +
        r.default_branch +
        '/'
      let image = spec.localImage
        ? '/media/' + spec.localImage + '.webp'
        : spec.image
          ? raw + spec.image
          : ''
      if (!image) {
        const readme = await fetch(raw + 'README.md', {
          signal: AbortSignal.timeout(10000),
        })
        if (readme.ok) {
          const match = (await readme.text()).match(
            /!\[[^\]]*\]\((?:\.\/)?((?:assets|docs|screenshots)\/[\w./-]+\.(?:png|jpe?g|webp))\)/i,
          )
          if (match) image = raw + match[1]
        }
      }
      projects.push({
        name: r.name,
        created: r.created_at.slice(0, 10),
        versions: releases.map((x) => ({
          tag: x.tag_name,
          date: x.published_at.slice(0, 10),
          url: x.html_url,
        })),
        description: r.description || '',
        url: r.html_url,
        language: r.language || '',
        technologies,
        category: spec.category || 'software',
        stars: r.stargazers_count,
        updated: r.pushed_at,
        state: r.archived
          ? 'archived'
          : release?.prerelease
            ? 'beta'
            : release
              ? 'release'
              : 'source',
        release: release?.tag_name || '',
        releaseUrl: release?.html_url || '',
        download: release?.assets?.[0]?.browser_download_url || '',
        license: r.license?.spdx_id || '',
        image,
        featured: config.featured.includes(r.name),
      })
    }
    if (rows.length < 100) break
  }
  projects.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      b.updated.localeCompare(a.updated),
  )
  try {
    const events = await api('/users/Perrodevs/events/public?per_page=100')
    const activity = events
      .filter((e) =>
        projects.some((p) => e.repo.name === 'Perrodevs/' + p.name),
      )
      .map((e) => ({
        date: e.created_at.slice(0, 10),
        type: e.type,
        repo: e.repo.name.split('/')[1],
      }))
    if (activity.length)
      await writeFile(
        'src/generated/events.json',
        JSON.stringify(activity, null, 2) + '\n',
      )
  } catch {
    console.warn('Using cached public events')
  }
  await writeFile(cache + '.tmp', JSON.stringify(projects, null, 2) + '\n')
  await rename(cache + '.tmp', cache)
  console.log(projects.length + ' public projects synchronized')
}
try {
  await sync()
} catch (error) {
  if (!Array.isArray(JSON.parse(await readFile(cache, 'utf8')))) throw error
  console.warn('Using cached catalog:', error.message)
}
