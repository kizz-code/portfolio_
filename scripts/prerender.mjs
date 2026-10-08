// Renders the app to static HTML at build time so the page is readable, indexable
// and paints its hero before any JavaScript runs. The client then hydrates it.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve, dirname } from 'node:path'
import { existsSync } from 'node:fs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ssrDir = resolve(root, 'dist-ssr')
const htmlPath = resolve(root, 'dist/index.html')

const entry = ['entry-server.js', 'entry-server.mjs'].map((f) => resolve(ssrDir, f)).find(existsSync)
const { render } = await import(pathToFileURL(entry).href)
const template = await readFile(htmlPath, 'utf8')
if (!template.includes('<!--app-html-->')) throw new Error('index.html is missing the <!--app-html--> marker')

await writeFile(htmlPath, template.replace('<!--app-html-->', render()))
await rm(ssrDir, { recursive: true, force: true })
console.log('prerendered dist/index.html')
