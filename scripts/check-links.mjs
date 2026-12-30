import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'parse5'

/** Check the actual generated heading IDs, including VitePress's slug normalization. */
function references(file) {
  const ids = new Set()
  const links = []
  function visit(node) {
    for (const { name, value } of node.attrs || []) {
      if (name === 'id') ids.add(value)
      if (node.tagName === 'a' && name === 'href' && value) links.push(value)
    }
    node.childNodes?.forEach(visit)
  }
  visit(parse(readFileSync(file, 'utf8')))
  return { ids, links }
}

export function checkLinks(outDir) {
  const origin = 'https://docs.xbrowser.dev'
  const pages = new Map()
  const issues = new Set()
  let checked = 0
  for (const file of readdirSync(outDir, { recursive: true })) {
    if (!file.endsWith('.html') || file === '404.html') continue
    const route = '/' + file.replaceAll('\\', '/').slice(0, -5).replace(/(^|\/)index$/, '$1')
    pages.set(route, references(join(outDir, file)))
  }
  if (!pages.has('/')) throw new Error('No generated documentation homepage')
  for (const [from, { links }] of pages) {
    for (const href of links) {
      const url = new URL(href, origin + from)
      if (url.origin !== origin) continue
      const target = decodeURIComponent(url.pathname).replace(/\.html$/, '').replace(/\/index$/, '/')
      const id = decodeURIComponent(url.hash.slice(1))
      const page = pages.get(target)
      if (!page && !existsSync(join(outDir, target))) {
        issues.add(`${from} → ${href} (missing page)`)
      } else if (page && id && !page.ids.has(id)) {
        issues.add(`${from} → ${href} (missing heading)`)
      }
      checked++
    }
  }
  if (issues.size) throw new Error('Broken documentation links\n' + [...issues].join('\n'))
  return { pages: pages.size, checked }
}
