import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('./public/', import.meta.url)
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.webmanifest':'application/manifest+json',
  '.mp4':'video/mp4', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml',
  '.ttf':'font/ttf', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8'
}

export async function serve(port = 4173) {
  const files = new Map()
  for (const dir of ['', 'media/']) {
    for (const file of await readdir(new URL(dir, root), {withFileTypes:true})) {
      if (file.isFile() && Object.hasOwn(types, extname(file.name))) {
        files.set('/' + dir + file.name, new URL(dir + file.name, root))
      }
    }
  }
  files.set('/', files.get('/index.html'))
  const server = createServer(async (req, res) => {
    if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405, {Allow:'GET, HEAD'}).end()
    const file = files.get(req.url.split('?')[0])
    if (!file) return res.writeHead(404).end()
    try {
      const body = await readFile(file)
      res.writeHead(200, {
        'Content-Type': types[extname(file.pathname)],
        'X-Content-Type-Options':'nosniff',
        'Cache-Control':'no-cache',
        'Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'self'; connect-src 'self'; worker-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'"
      })
      res.end(body)
    } catch (error) {
      console.error('Lecture impossible', error)
      res.writeHead(500).end()
    }
  })
  return server.listen(port, '127.0.0.1')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await serve()
  server.on('listening', () => console.log('UNIVEER est accessible sur http://127.0.0.1:4173/'))
}
