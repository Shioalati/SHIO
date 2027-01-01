import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from './dist-ssr/App.js'

// Render into Vite's finished HTML so its metadata and hashed assets stay intact.
const file = new URL('./dist/index.html', import.meta.url)
const html = await readFile(file, 'utf8')
const placeholder = '<div id="root"></div>'
if (!html.includes(placeholder)) throw new Error('Missing empty React root in Vite output')

const body = renderToString(createElement(App))
for (const marker of ['<h1', 'id="support"', 'id="updates"', '<footer']) {
  if (!body.includes(marker)) throw new Error(`Incomplete homepage: missing ${marker}`)
}
await writeFile(file, html.replace(placeholder, () => `<div id="root">${body}</div>`))
