import { copyFile, readFile, unlink, writeFile } from 'node:fs/promises'
import { profile, render } from '../.ssr/entry-server.js'

const index = new URL('../dist/index.html', import.meta.url)
const cname = new URL('../dist/CNAME', import.meta.url)
const template = await readFile(index, 'utf8')
const hostname = profile.domain.trim()
if (hostname && !/^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/i.test(hostname)) {
  throw new Error('O domínio em src/config/profile.ts deve conter apenas o hostname.')
}
const html = template.replace('<!--app-->', () => render())
await writeFile(index, hostname
  ? html.replace('</head>', `<link rel="canonical" href="https://${hostname}/"></head>`)
  : html)
if (hostname) await writeFile(cname, `${hostname}\n`)
else await unlink(cname)
await copyFile(index, new URL('../dist/404.html', import.meta.url))
