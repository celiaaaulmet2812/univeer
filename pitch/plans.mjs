import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

await mkdir('dist/plans', { recursive:true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({viewport:{width:1080,height:1920}})
  await page.goto(pathToFileURL('pitch/index.html').href + '?plans')
  const count = await page.locator('section').count()
  for (let i=0; i<count; i++) {
    await page.evaluate(async index => {
      show(index)
      await document.fonts.ready
      await Promise.all([...document.images].map(image => image.decode()))
      if (document.querySelectorAll('section')[index].scrollHeight > innerHeight + 1) {
        throw Error('Contenu trop haut pour le cadre ' + (index + 1))
      }
    }, i)
    await page.screenshot({path:'dist/plans/' + (i+1) + '.png'})
  }
} finally {
  await browser.close()
}
