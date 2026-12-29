import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import React from 'react'
import { renderToString } from 'react-dom/server'
import App from '../src/app.js'
import { navItems, site } from '../src/site-data.js'
import { publicPaths, seoTags } from '../src/seo.js'

const dist = resolve('dist')
const template = await readFile(resolve(dist, 'index.html'), 'utf8')
const year = new Date().getFullYear()
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c])

function asHtml([name, attrs, content]) {
  const attributes = Object.entries({ 'data-wmc-seo': '', ...attrs })
    .map(([key, value]) => ` ${key}="${escapeHtml(value)}"`).join('')
  if (name === 'meta' || name === 'link') return `<${name}${attributes}>`
  return `<${name}${attributes}>${name === 'script' ? content : escapeHtml(content)}</${name}>`
}

if (!template.includes('<!-- WMC_SEO_HEAD -->') || !template.includes('<div id="root"></div>') ||
    !template.includes('<!-- WMC_NOSCRIPT_NAV -->')) {
  throw new Error('Missing required prerender template markers in Vite output.')
}
if (publicPaths.length !== new Set(publicPaths).size || publicPaths.join() !== navItems.map(({path}) => path).join()) {
  throw new Error('Canonical routes and navigation do not match.')
}

const staticLinks = navItems.map(({ path, label }) =>
  `<a href="${escapeHtml(path)}">${escapeHtml(label)}</a>`).join(' | ')

for (const path of [...publicPaths, '/404']) {
  const body = renderToString(React.createElement(App, { initialPath: path, year }))
  const html = template
    .replace(/<title>[^<]*<\/title>/, '')
    .replace('<!-- WMC_SEO_HEAD -->', () => seoTags(path).map(asHtml).join('\n    '))
    .replace('<!-- WMC_NOSCRIPT_NAV -->', () => staticLinks)
    .replace('<div id="root"></div>', () =>
      `<div id="root" data-prerender-path="${escapeHtml(path)}" data-build-year="${year}">${body}</div>`)
  const filename = path === '/' ? 'index.html' : `${path.slice(1)}.html`
  await writeFile(resolve(dist, filename), html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map((path) =>
  `  <url><loc>${escapeHtml(site.domain + path)}</loc></url>`).join('\n')}\n</urlset>\n`
await writeFile(resolve(dist, 'sitemap.xml'), sitemap)

// Derive Apache's canonical route list from exactly the same source as the sitemap.
const routes = publicPaths.filter((path) => path !== '/').map((path) => {
  const slug = path.slice(1)
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Unsupported route ${path}`)
  return slug
}).join('|')
const htaccess = await readFile(resolve(dist, '.htaccess'), 'utf8')
const marker = /# WMC_CANONICAL_ROUTES[^\n]*\n# WMC_END_CANONICAL_ROUTES/
if (!marker.test(htaccess)) throw new Error('Missing Apache route generation markers.')
await writeFile(resolve(dist, '.htaccess'), htaccess.replace(marker, () => [
  '# Canonical routes (generated; do not edit dist)',
  `RewriteRule ^(${routes})/$ /$1 [R=301,L]`,
  'RewriteCond %{THE_REQUEST} \\s/+[^?\\s]+\\.html(?:[?\\s]) [NC]',
  `RewriteRule ^(${routes})\\.html$ /$1 [R=301,L]`,
  `RewriteRule ^(${routes})$ $1.html [END]`,
].join('\n')))

console.log(`Prerendered ${publicPaths.length} canonical pages and a 404 page; generated sitemap and Apache routing.`)
