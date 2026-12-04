import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { Site, copy, locales, origin, pagePath, projects } from '../.prerender/site.js'

const template = await readFile('dist/index.html', 'utf8')
const escapeHtml = (value) => value.replace(/[&"<>]/g, (character) => ({
  '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;',
}[character]))
const pages = locales.flatMap((locale) => [null, ...projects].map((project) => ({ locale, project })))
const routes = pages.map(({ locale, project }) => pagePath(locale, project?.slug))

for (const { locale, project } of pages) {
  const path = pagePath(locale, project?.slug)
  const title = project ? `${project.name} · poshoDEV` : `poshoDEV · ${copy[locale].role}`
  const description = project ? project.summary[locale] : copy[locale].subtitle
  const url = origin + path
  const localized = locales.map((language) =>
    `<link rel="alternate" hreflang="${language}" href="${origin + pagePath(language, project?.slug)}">`).join('\n    ')
  const metadata = `<meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${url}">
    ${localized}
    <link rel="alternate" hreflang="x-default" href="${origin + pagePath('es', project?.slug)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="poshoDEV">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:locale" content="${locale === 'es' ? 'es_MX' : 'en_US'}">
    <meta property="og:image" content="${origin}/art/social.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="poshoDEV">
    <meta name="twitter:card" content="summary_large_image">`
  const markup = renderToString(createElement(Site, { locale, slug: project?.slug }))
  await mkdir('dist' + path, { recursive: true })
  await writeFile('dist' + path + 'index.html', template
    .replace('lang="es"', `lang="${locale}"`)
    .replace('<title>poshoDEV</title>', `<title>${escapeHtml(title)}</title>`)
    .replace('<!-- page-metadata -->', () => metadata)
    .replace('<div id="root"></div>', () => `<div id="root" data-locale="${locale}">${markup}</div>`))
}

const notFound = renderToString(createElement(Site, { locale: 'es', notFound: true }))
await writeFile('dist/404.html', template
  .replace('<title>poshoDEV</title>', '<title>Página no encontrada · poshoDEV</title>')
  .replace('<!-- page-metadata -->', '<meta name="robots" content="noindex">')
  .replace('<div id="root"></div>', () => `<div id="root" data-locale="es">${notFound}</div>`))
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((path) => `  <url><loc>${origin + path}</loc></url>`).join('\n')}
</urlset>
`)
console.log(`Prerendered ${routes.length} localized routes and a 404 page.`)
