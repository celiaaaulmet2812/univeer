import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { serve } from '../serveur.mjs'

let server, browser, root

before(async () => {
  server = await serve(0)
  if (!server.listening) await once(server, 'listening')
  root = 'http://127.0.0.1:' + server.address().port + '/'
  browser = await chromium.launch()
})
after(async () => {
  await browser?.close()
  server?.close()
})

async function open(t, path = '', width = 390) {
  const page = await browser.newPage({
    locale:'fr-FR', reducedMotion:'reduce', viewport:{width, height:844}
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.on('request', r => {
    if (!r.url().startsWith(root) || r.method() !== 'GET') errors.push(r.method() + ' ' + r.url())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(7500)
  await page.goto(root + path)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  return page
}

test('Vercel publie le site statique et préserve le manifeste et les mises à jour', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.equal(config.framework, null)
  assert.equal(config.outputDirectory, 'public')
  assert.equal(config.buildCommand, '')
  assert.equal(config.installCommand, '')
  assert.equal(config.cleanUrls, false)
  const header = (path, key) => config.headers.find(rule => rule.source === path)
    ?.headers.find(field => field.key === key)?.value
  assert.equal(header('/app.webmanifest', 'Content-Type'), 'application/manifest+json')
  assert.equal(header('/sw.js', 'Cache-Control'), 'no-cache')
  for (const path of ['/', '/equipe.html', '/contact.html', '/sw.js', '/app.webmanifest']) {
    assert.equal((await fetch(root + path.slice(1))).status, 200, path)
  }
})

test('Le plan du site reprend les adresses de référence des trois pages', async t => {
  const site = 'https://univeer.vercel.app/'
  const robots = await (await fetch(root + 'robots.txt')).text()
  assert.ok(robots.includes('Sitemap: ' + site + 'sitemap.xml'))
  assert.doesNotMatch(robots, /^Disallow:\s*\//im)
  const sitemap = await fetch(root + 'sitemap.xml')
  assert.match(sitemap.headers.get('content-type'), /xml/)
  const page = await open(t)
  const urls = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    return [...doc.querySelectorAll('urlset > url > loc')].map(el => el.textContent)
  }, await sitemap.text())
  assert.deepEqual(urls.sort(), [site, site + 'contact.html', site + 'equipe.html'])
  const titles = new Set()
  for (const url of urls) {
    await page.goto(root + url.slice(site.length))
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url)
    assert.doesNotMatch(await page.locator('head').innerHTML(), /noindex/i)
    titles.add(await page.title())
  }
  assert.equal(titles.size, urls.length)
})

test('La rubrique entreprise ouvre le devis de séminaire avec Gladis', async t => {
  const page = await open(t, '#entreprise')
  await page.locator('#entreprise a').click()
  await page.waitForURL(/contact\.html\?jeu=Gladis/, {waitUntil:'load'})
  assert.equal(await page.locator('select[name=occasion]').inputValue(), 'Séminaire')
  assert.equal(await page.locator('select[name=jeu]').inputValue(), 'Gladis')
})

test('Le serveur ne publie que les fichiers du site', async () => {
  for (const path of ['.git/config','docs/openapi.json','package.json','_headers']) {
    assert.equal((await fetch(root + path)).status, 404)
  }
  assert.equal((await fetch(root, {method:'POST'})).status, 405)
})

test('Accueil, équipe et contact restent lisibles sur mobile, tablette et ordinateur', async t => {
  const page = await open(t)
  for (const file of ['index.html','equipe.html','contact.html']) {
    await page.goto(root + file)
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.locator('link[rel=manifest]').getAttribute('crossorigin'), 'use-credentials')
    assert.ok(await page.locator('meta[name=description]').getAttribute('content'))
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
    })
    for (const width of [320,390,768,1024,1440,1920]) {
      await page.setViewportSize({width,height:844})
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file + ' ' + width)
    }
    await page.locator('#legal').click()
    assert.ok(await page.locator('#mentions').isVisible())
    await page.keyboard.press('Escape')
  }
})

test('Les sept fiches mènent au devis du jeu choisi', async t => {
  const page = await open(t, '', 1440)
  for (const photo of ['camion.jpg','coffre.jpg','enquete.jpg']) {
    await page.locator('.next').click()
    await page.locator('.shots img[src$="' + photo + '"]').waitFor()
  }
  const buttons = page.locator('[data-story]')
  assert.equal(await buttons.count(), 7)
  for (const button of await buttons.all()) {
    await button.click()
    const title = await page.locator('#titre-scenario').innerText()
    assert.equal(new URL(await page.locator('#scenario a').getAttribute('href'), root).searchParams.get('jeu'), title)
    await page.keyboard.press('Escape')
  }
  await page.locator('#casis').click()
  await page.locator('#scenario a').click()
  assert.equal(await page.locator('[name=jeu]').inputValue(), 'Casis')
})

test('Hors connexion, l’assistant prépare le devis à partir de la grille tarifaire', async t => {
  const page = await open(t)
  const cdp = await page.context().newCDPSession(page)
  const manifest = await cdp.send('Page.getAppManifest')
  assert.deepEqual(manifest.errors, [])
  assert.equal(JSON.parse(manifest.data).display, 'standalone')
  assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, [])
  await page.context().setOffline(true)
  for (const file of ['equipe.html','contact.html?jeu=Gladis','index.html']) {
    assert.ok((await page.goto(root + file)).fromServiceWorker())
  }
  await page.locator('.mobile-chat').click()
  async function ask(text) {
    await page.locator('#question input').fill(text)
    await page.keyboard.press('Enter')
    await page.locator('#question button:enabled').waitFor()
    return page.locator('.answer').last().innerText()
  }
  assert.match(await ask('Vous faites seulement des escape games ?'), /Passageris/)
  await page.locator('.reset').click()
  assert.match(await ask('Séminaire à Cannes pour 25 personnes'), /Gladis/)
  assert.match(await ask('Quel budget pour 3 heures ?'), /950 € HT/)
  await page.locator('.answer a').last().click()
  await page.waitForURL(/contact\.html#projet=/)
  const form = page.locator('#demande')
  for (const [field, expected] of Object.entries({occasion:'Séminaire', jeu:'Gladis', lieu:'Cannes', nombre:'25', duree:'3 heures'})) {
    assert.equal(await form.locator('[name=' + field + ']').inputValue(), expected)
  }
  await form.locator('[name=nom]').fill('Camille')
  await form.locator('[name=email]').fill('camille@example.org')
  await form.locator('button[type=submit]').click()
  await page.locator('#confirmation').waitFor()
  assert.match(await page.locator('#synthese').innerText(), /Cannes/)
  assert.ok((await page.pdf({format:'A4'})).length > 1000)
  await page.locator('#modifier').click()
  assert.ok(await form.isVisible())
})

test('Le film de Nawar reste lisible hors connexion et s’arrête à la fermeture', async t => {
  const page = await open(t)
  await page.context().setOffline(true)
  const fragment = await page.evaluate(async () => {
    const response = await fetch('media/univeer-nawar.mp4',{headers:{Range:'bytes=0-1'}})
    return [response.status,(await response.arrayBuffer()).byteLength]
  })
  assert.deepEqual(fragment,[206,2])
  await page.locator('#voir-film').click()
  const video=page.locator('#projection video')
  await page.waitForFunction(() => document.querySelector('#projection video').currentTime > 0)
  assert.equal(await video.evaluate(v=>Math.round(v.duration)),20)
  await page.locator('#projection .close').click()
  await page.waitForFunction(() => document.querySelector('#projection video').paused)
})
