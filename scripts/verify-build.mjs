import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { publicPaths, getMetadata } from '../src/seo.js'
import { site } from '../src/site-data.js'

const read = (name) => readFile(resolve('dist', name), 'utf8')
const sitemap = await read('sitemap.xml')
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
assert.deepEqual(listed, publicPaths.map((path) => site.domain + path))
const titles = new Set()
for (const path of publicPaths) {
  const html = await read(path === '/' ? 'index.html' : `${path.slice(1)}.html`)
  const canonical = getMetadata(path).canonical
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1)
  assert.ok(html.includes(`href="${canonical}"`))
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/)?.[1]
  assert.ok(title && !titles.has(title), `Duplicate/missing title for ${path}`)
  titles.add(title)
  assert.ok(html.includes('name="description"'))
  assert.ok(html.includes('property="og:title"'))
  assert.ok(html.includes(`data-prerender-path="${path}"`))
  assert.ok(/<main[^>]+id="main-content"[^>]*>/.test(html))
  assert.ok(/<h1[^>]*>[^<]+<\/h1>/.test(html))
  assert.ok(html.includes('content="index, follow"'))
  const schema = JSON.parse(html.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])
  assert.equal(schema['@context'], 'https://schema.org')
  assert.equal(schema['@graph'][0].url, canonical)
  for (const target of publicPaths) assert.ok(html.includes(`href="${target}"`), `Missing navigation link to ${target}`)
}
const contact = await read('contact-us-directions.html')
assert.ok(contact.includes('339 Princeton Hightstown Road') && contact.includes('1308 Morris Avenue'))
const staff = await read('meet-the-staff.html')
assert.ok(staff.includes('Dr. Sri Sujanthy Rajaram') && staff.includes('Dr. Rajaram Kandasamy'))
const error = await read('404.html')
assert.ok(error.includes('noindex, follow') && error.includes('Page not found'))
assert.ok(!error.includes('rel="canonical"'))
const robots = await read('robots.txt')
assert.match(robots, /User-agent: OAI-SearchBot\s+Allow: \//)
assert.match(robots, /Sitemap: https:\/\/windsormedicinenewjersey\.com\/sitemap\.xml/)
assert.ok((await read('.htaccess')).includes('ErrorDocument 404 /404.html'))
assert.ok((await read('forms/.htaccess')).includes('X-Robots-Tag "noindex"'))
console.log('SEO build checks passed: 8 canonical HTML pages, navigation links, metadata, structured data, robots, sitemap and 404.')
