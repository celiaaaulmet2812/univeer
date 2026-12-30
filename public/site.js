'use strict'

const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const host = local ? 'local' : location.hostname.endsWith('.netlify.app') ? 'netlify' : 'vercel'
document.querySelector('[data-host="' + host + '"]').hidden = false

const menu = document.querySelector('.menu')
const navigation = document.querySelector('#navigation')
function toggleMenu(open) {
  navigation.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.addEventListener('click', () => toggleMenu(!navigation.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
})
const mentions = document.querySelector('#mentions')
document.querySelectorAll('[data-legal]').forEach(button => {
  button.onclick = () => {
    mentions.showModal()
    mentions.scrollTop = 0
  }
})

const projection = document.querySelector('#projection')
if (projection) {
  const film = projection.querySelector('video')
  document.querySelector('#voir-film').onclick = () => {
    projection.showModal()
    film.play().catch(error => {
      if (error.name !== 'AbortError') console.error('Lecture du film impossible', error)
    })
  }
  projection.addEventListener('close', () => {
    film.pause()
    film.currentTime = 0
  })
}

function setupGallery(gallery) {
  const frame = gallery.querySelector('.shots')
  const slides = [
    ['enquete', frame.firstElementChild.alt],
    ['camion', 'Le camion UNIVEER de nuit sur une chaussée mouillée'],
    ['coffre', 'La porte de la salle des coffres, au bout du couloir du conteneur']
  ]
  let index = 0
  function move(step) {
    index = (index + step + slides.length) % slides.length
    const [src, alt] = slides[index]
    const photo = new Image()
    photo.alt = alt
    photo.src = 'media/' + src + '.jpg'
    photo.onload = () => {
      if (slides[index][0] !== src) return
      const previous = frame.lastElementChild
      previous.setAttribute('aria-hidden','true')
      frame.append(photo)
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        previous.remove()
        return
      }
      const reveal = photo.animate([{opacity:0,transform:'scale(1.055)'},{opacity:1,transform:'scale(1)'}],
        {duration:650, easing:'cubic-bezier(.2,.65,.3,1)'})
      reveal.onfinish = () => previous.remove()
    }
    gallery.querySelector('.number').textContent = String(index + 1).padStart(2, '0')
    gallery.dataset.index = index
  }
  gallery.querySelector('.prev').onclick = () => move(-1)
  gallery.querySelector('.next').onclick = () => move(1)
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  })
  let start
  gallery.addEventListener('touchstart', event => { start = event.touches[0] }, { passive: true })
  gallery.addEventListener('touchend', event => {
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) move(dx > 0 ? -1 : 1)
  })
}

const gallery = document.querySelector('.gallery')
if (gallery) {
  setupGallery(gallery)
  const buttons = document.querySelectorAll('.stories button')
  const photos = document.querySelectorAll('.example-visual img')
  buttons.forEach(button => {
    button.onclick = () => buttons.forEach((option, i) => {
      option.setAttribute('aria-pressed', String(option === button))
      document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button
      photos[i].hidden = option !== button
    })
  })
  const scenario = document.querySelector('#scenario')
  function openGame(button) {
    const name = button.querySelector('span').textContent
    scenario.querySelector('h2').textContent = name
    scenario.querySelector('p').textContent = button.dataset.story
    scenario.querySelector('a').href = 'contact.html?jeu=' + encodeURIComponent(name)
    scenario.showModal()
  }
  document.querySelectorAll('[data-story]').forEach(button => {
    button.onclick = () => openGame(button)
  })
  function visitGame() {
    const button = document.getElementById(location.hash.slice(1))
    if (button?.hasAttribute('data-story')) {
      button.focus()
      openGame(button)
      history.replaceState(null, '', '#jeux')
    }
  }
  window.addEventListener('hashchange', visitGame)
  visitGame()
}

function setupContact(form) {
  const fields = form.elements
  const summary = document.querySelector('#confirmation')
  const submit = form.querySelector('button[type="submit"]')
  function prefill() {
    const params = new URLSearchParams(location.hash.startsWith('#projet=') ? location.hash.slice(8) : location.search)
    if (params.get('jeu') === 'The Banker') fields.occasion.value = 'Séminaire'
    for (const key of ['jeu', 'occasion', 'duree']) {
      const value = params.get(key)
      if ([...fields[key].options].some(opt => opt.value === value)) fields[key].value = value
    }
    if (/^[1-9][0-9]{0,3}$/.test(params.get('nombre'))) fields.nombre.value = params.get('nombre')
    if (params.has('lieu')) fields.lieu.value = params.get('lieu').slice(0,100)
  }
  prefill()
  const today = new Date()
  fields.date.min = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-')
  let pending
  function render() {
    clearTimeout(pending)
    const simple = location.hash === '#message'
    document.querySelectorAll('.request .switch a').forEach(link => {
      if (link.hash === (simple ? '#message' : '#devis')) link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    })
    fields.event.hidden = simple
    fields.event.disabled = simple
    fields.message.required = simple
    fields.message.placeholder = simple ? 'Comment pouvons-nous vous aider ?' : 'Que souhaitez-vous faire vivre à vos invités ?'
    fields.message.rows = simple ? 5 : 2
    submit.querySelector('span').textContent = simple ? 'Envoyer mon message' : 'Envoyer ma demande'
    submit.disabled = false
    form.hidden = false
    summary.hidden = true
    form.removeAttribute('aria-busy')
  }
  render()
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#projet=')) prefill()
    render()
  })
  document.querySelector('#modifier').onclick = () => { render(); fields.nom.focus() }
  document.querySelector('#imprimer').onclick = () => window.print()
  for (const field of [fields.nom, fields.message]) {
    field.oninput = () => field.setCustomValidity(field.value && !field.value.trim() ? 'Précisez votre réponse.' : '')
  }
  form.onsubmit = event => {
    event.preventDefault()
    if (submit.disabled) return
    const simple = fields.event.disabled
    submit.disabled = true
    submit.querySelector('span').textContent = 'Envoi en cours…'
    form.setAttribute('aria-busy','true')
    pending = window.setTimeout(() => {
      document.querySelector('#prenom').textContent = fields.nom.value.trim().split(/\s/)[0] + '.'
      document.querySelector('#reponse').textContent = simple ? 'Votre message a bien été envoyé.' : 'Votre demande de devis a bien été envoyée.'
      const labels = { nom:'Nom', email:'E-mail', occasion:'Occasion', jeu:'Expérience', lieu:'Lieu', date:'Date', nombre:'Invités', duree:'Durée', message:'Message' }
      const list = document.querySelector('#synthese')
      list.replaceChildren()
      for (const [name,value] of new FormData(form)) {
        if (!value.trim()) continue
        const title = document.createElement('dt')
        title.textContent = labels[name]
        const info = document.createElement('dd')
        info.textContent = name === 'date' ? value.split('-').reverse().join('/') : value
        list.append(title, info)
      }
      form.hidden = true
      form.removeAttribute('aria-busy')
      summary.hidden = false
      summary.focus()
    }, 1000)
  }
}
const form = document.querySelector('#demande')
if (form) setupContact(form)

const installation = document.querySelector('#installation')
const installButtons = document.querySelectorAll('[data-install]')
let installPrompt
function hideInstallButtons() {
  installButtons.forEach(button => { button.hidden = true })
}
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) hideInstallButtons()
window.addEventListener('appinstalled', () => {
  installPrompt = null
  hideInstallButtons()
  installation.close()
})
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  installPrompt = event
})

function installationHelp() {
  if (!isSecureContext || location.protocol === 'file:') {
    return 'Ouvrez le lien HTTPS du site dans votre navigateur pour installer UNIVEER.'
  }
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Si l’option apparaît, activez « Ouvrir comme app web » et touchez Ajouter.'
  }
  if (/Android/.test(navigator.userAgent)) {
    return 'Dans le menu de Chrome, choisissez « Ajouter à l’écran d’accueil » ou « Installer et créer un raccourci », puis « Installer ».'
  }
  return 'Dans Chrome ou Edge, cherchez l’icône d’installation dans la barre d’adresse ou la commande « Installer » dans le menu. Sur Mac, ouvrez Safari puis choisissez Fichier et « Ajouter au Dock ».'
}
installButtons.forEach(button => {
  button.onclick = async () => {
    toggleMenu(false)
    if (installPrompt) {
      const current = installPrompt
      installPrompt = null
      await current.prompt()
      return
    }
    document.querySelector('#consigne').textContent = installationHelp()
    installation.showModal()
  }
})

if (isSecureContext && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  const status = document.querySelector('#hors-ligne')
  status.textContent = 'Préparation de la lecture hors connexion…'
  navigator.serviceWorker.register('./sw.js').then(registration => {
    registration.installing?.addEventListener('statechange', event => {
      if (event.target.state === 'redundant' && !registration.active) {
        status.textContent = 'Téléchargement interrompu. Revenez en ligne et rechargez cette page.'
      }
    })
    return navigator.serviceWorker.ready
  }).then(() => {
    status.textContent = 'Les jeux et l’assistant sont disponibles hors connexion sur ce navigateur.'
  }).catch(error => {
    status.textContent = 'Le mode hors connexion est indisponible sur ce navigateur.'
    console.error('Installation hors connexion impossible', error)
  })
}
