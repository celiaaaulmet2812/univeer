'use strict'

// Changer la version à chaque publication pour renouveler la copie hors connexion.
const version = 'univeer-v6'
const files = [
  'index.html', 'equipe.html', 'contact.html', 'site.js', 'assistant.js', 'style.css', 'app.webmanifest',
  'media/symbole.svg', 'media/mot.svg', 'media/univeer-180.png', 'media/univeer-192.png', 'media/univeer-512.png',
  'media/HankenGrotesk.ttf', 'media/CormorantInfant-Medium.ttf', 'media/CormorantInfant-MediumItalic.ttf',
  'media/enquete.jpg', 'media/partie.jpg', 'media/bluff.jpg', 'media/banque.jpg', 'media/souvenirs.jpg', 'media/equipe.png'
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
    // Certaines plateformes redirigent les fichiers HTML vers des adresses sans extension.
    if (saved.redirected) return new Response(saved.body, {headers:saved.headers, status:saved.status})
    return saved
  }))
})
