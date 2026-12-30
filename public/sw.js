'use strict'

// Changer la version à chaque publication pour renouveler la copie hors connexion.
const version = 'univeer-v11'
const files = [
  'index.html', 'equipe.html', 'contact.html', 'site.js', 'assistant.js', 'style.css', 'app.webmanifest',
  'media/symbole.svg', 'media/mot.svg', 'media/univeer-180.png', 'media/univeer-192.png', 'media/univeer-512.png',
  'media/HankenGrotesk.ttf', 'media/CormorantInfant-Medium.ttf', 'media/CormorantInfant-MediumItalic.ttf',
  'media/affiche-univeer.jpg', 'media/univeer-nawar.mp4', 'media/enquete.jpg', 'media/camion.jpg', 'media/coffre.jpg', 'media/banque.jpg', 'media/souvenirs.jpg', 'media/equipe.png'
]
const absolute = path => new URL(path, self.registration.scope).href
const resources = new Map(files.map(path => [absolute(path), absolute(path)]))
for (const name of ['index', 'equipe', 'contact']) {
  resources.set(absolute(name), absolute(name + '.html'))
}
resources.set(absolute('./'), absolute('index.html'))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(
    files.map(path => new Request(path, {cache:'reload'}))
  )))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('univeer-v') && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

// Safari demande souvent les premiers octets avant de lire la vidéo.
async function videoRange(response, range) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(range)
  if (!match) return response
  const data = await response.blob()
  const start = Number(match[1])
  const end = match[2] ? Math.min(Number(match[2]), data.size - 1) : data.size - 1
  if (start > end) {
    return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + data.size}})
  }
  return new Response(data.slice(start, end + 1), {status:206, headers:{
    'Accept-Ranges':'bytes',
    'Content-Type':'video/mp4',
    'Content-Length':String(end - start + 1),
    'Content-Range':'bytes ' + start + '-' + end + '/' + data.size
  }})
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  const resource = resources.get(url.href)
  if (!resource) return
  event.respondWith(caches.open(version).then(async cache => {
    const saved = await cache.match(resource)
    if (!saved) return fetch(request)
    if (resource.endsWith('.mp4') && request.headers.has('Range')) {
      return videoRange(saved, request.headers.get('Range'))
    }
    // Certaines plateformes redirigent les fichiers HTML vers des adresses sans extension.
    if (saved.redirected) return new Response(saved.body, {headers:saved.headers, status:saved.status})
    return saved
  }))
})
