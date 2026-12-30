'use strict'

// Recommandations et grilles HT du dossier UNIVEER, p. 31 à 45 et 85.
const experiences = {
  Gladis: 'Un joueur reste aux commandes et guide les autres à la recherche des indices. Pour sortir à temps, il faut neutraliser l’IA ensemble.',
  Amonis: 'Vous réparez une station en équipe. Un saboteur se cache parmi vous et défait vos réparations. À chaque tour, votez pour le démasquer.',
  Passageris: 'Quatre passagers racontent leur métier. Un seul a tout inventé. Interrogez-les et lancez des défis pour découvrir l’intrus.',
  Alonis: 'En duo, inventez un alibi en une minute. On vous interroge ensuite séparément. Combien de détails résisteront aux questions ?',
  Veritis: 'Face au détecteur et aux questions de vos proches, gardez votre sang-froid. Saurez-vous bluffer jusqu’au bout ?',
  Chalis: 'Deux équipes répondent à des questions entre des dégustations de sauces de plus en plus relevées. Précisez les restrictions alimentaires en amont.',
  Casis: 'Des casiers dissimulent des cadeaux et des gages. Bluffez pour guider vos adversaires vers les mauvaises portes.',
  'The Banker': 'En 1885, deux banques rivales choisissent les projets à financer. Quand la cloison se lève, les équipes doivent négocier un investissement commun.',
  'Bienvenue chez nous': 'Un coffre se verrouille. Vos proches doivent reconstituer cinq chapitres de votre vie à partir de photos et de souvenirs pour l’ouvrir.'
}
const prix = {
  particulier: {
    '2 heures':[400,720,1152,1843.2,2949.12,4010.3,6016.2,8493.46],
    '3 heures':[450,810,1296,2073.6,3052.33,5095.68,7325.61,10748.7],
    'Une demi-journée':[550,990,1584,2534.4,3852.25,6228.53,9342.82,12408.41],
    'Une journée':[null,null,null,null,null,7077.89,10616.83,13536.46]
  },
  professionnel: {
    '2 heures':[800,1280,1920,2880,3264,4992,6016,8576,14579.2,22297.6,30016],
    '3 heures':[950,1520,2280,3420,3876,5928,7144,10184,17312.8,26478.4,35644],
    'Une demi-journée':[1100,1760,2640,3960,4488,6864,8272,11792,20046.4,30659.2,41272],
    'Une journée':[null,null,null,null,null,7800,9400,13400,22780,34840,46900],
    '2 jours':[null,null,null,null,null,null,null,null,25513.6,39020.8,52528],
    '3 jours':[null,null,null,null,null,null,null,null,28247.2,43201.6,58156]
  }
}

const accueilChat = ['Un événement privé','Un événement d’entreprise','Quels tarifs ?']
const durees = ['2 heures','3 heures','Une demi-journée','Une journée','2 jours','3 jours']
const preparation = ['une demi-journée','1 jour','2 jours','3 jours','4 jours','5 jours','6 jours','7 jours','2 semaines','3 semaines','1 mois']
const localites = ['Cannes','Nice','Le Cannet','Antibes','Grasse','Monaco','Paris','Lyon','Marseille','Toulon','Saint-Tropez','Mougins','Mandelieu','Valbonne','Bordeaux','Toulouse','Montpellier']
const normaliser = valeur => valeur.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9€]+/g,' ').trim()
const euros = n => new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n) + ' € HT'

// Accepte une lettre ajoutée, manquante, remplacée ou deux lettres inversées.
function proche(a,b) {
  if (a === b) return true
  if (a.length < 4 || b.length < 5 || Math.abs(a.length-b.length) > 1) return false
  let i = 0
  while (a[i] === b[i]) i++
  if (a.length !== b.length) return a.slice(i + Number(a.length>b.length)) === b.slice(i + Number(b.length>a.length))
  return a.slice(i+1) === b.slice(i+1) || (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2))
}

function analyser(saisie) {
  const mots = normaliser(saisie).replace(/\bteam building\b/g,'teambuilding').split(' ')
  const vocabulaire = ['seminaire','entreprise','anniversaire','mariage','particulier','professionnel','devis','tarif','tarifs','budget','reserver','livraison','deplacement','groupe','combien','teambuilding','contact','equipe','personnes','participants','joueurs','prive','famille','duree','activite','concept','bonjour','merci','soiree','disponibilite','evenement','escape']
  const q = mots.map(m=>vocabulaire.includes(m) || ['jeux','temps','dure','particuliers','jours','heures','avis','enfants','anniversaires','aussi','quelle','savoir','faire','privee','louer','votre','offre','cette','plein','suite','suis','choix','deux','trois'].includes(m) ? m : vocabulaire.find(v=>proche(m,v)) || m).join(' ')
  const jeu = Object.keys(experiences).find(nom=>q.includes(normaliser(nom)) || mots.some(m=>proche(m,normaliser(nom))))
  const nombre = q.match(/\b(\d{1,4})\s*(?:pers(?:onne)?s?|pax|participants?|joueurs?|invites?|convives?|collaborateurs?|collegues?|amis|salaries?|adultes?|enfants?|clients?)\b/) ||
    q.match(/(?:^|(?:sommes|on est|pour|serons|groupe de|equipe de|finalement) )(\d{1,4})(?!\d)(?!\s*(?:h|jour|euro|€|an[s ]|semaine|mois|minutes?|janv|fev|mars|avril|mai|juin|juillet|aout|sept|oct|nov|dec))/)
  const ville = localites.find(v=>(' '+q+' ').includes(' '+normaliser(v)+' '))
  const pro = /\b(?:pro|pros|b2b|professionnels?|entreprise|seminaire|marque|societe|teambuilding|collaborateurs?|collegues?|corporate|salaries?|congres|salon|produit|banque)\b/.test(q)
  const prive = /\b(?:privee?|b2c|particuliers?|anniversaire|anniv|famille|amis|mariage|cremaillere|evjf|evg|couple|fiancailles|noel)\b/.test(q)
  const profil = pro ? 'professionnel' : prive ? 'particulier' : null
  let occasion
  if (/lancement|marque|produit/.test(q)) occasion = 'Lancement de marque'
  else if (/anniversaire|anniv\b/.test(q) && !pro) occasion = 'Anniversaire'
  else if (/mariage/.test(q)) occasion = 'Mariage'
  else if (profil) occasion = pro ? 'Séminaire' : 'Réception privée'

  const format = q.replace(/\bdeux\b/g,'2').replace(/\btrois\b/g,'3').replace(/\bcinq\b/g,'5').replace(/\bune?\b/g,'1')
  const prep = format.match(/(demi journee|\d+ (?:jours?|journees?|semaines?|mois)) (?:de |pour la )?prep/)?.[1]
  const animation = prep ? format.replace(prep,'') : format
  const temps = animation.match(/\b(\d+)\s*(h|heures?|jours?|journees?)\b/)
  let duree
  if (/demi journee/.test(animation)) duree = 'Une demi-journée'
  else if (temps) {
    const indice = temps[2].startsWith('h') ? {2:0,3:1,5:2}[temps[1]] : {1:3,2:4,3:5}[temps[1]]
    duree = durees[indice] || 'hors grille'
  } else if (/\bjournee(?: entiere| complete)?\b/.test(animation)) duree = 'Une journée'
  const niveau = !prep ? undefined : prep === 'demi journee' ? 0 : preparation.indexOf(prep.replace('journee','jour'))
  return {q, jeu, nombre:Number(nombre?.[1]) || undefined, ville, profil, occasion, duree, niveau}
}

function estimation(projet) {
  const format = projet.duree || '2 heures'
  const tarifs = []
  for (const profil of projet.profil ? [projet.profil] : ['particulier','professionnel']) {
    const ligne = prix[profil][format]
    if (!ligne) continue
    const index = projet.niveau ?? ligne.findIndex(Boolean)
    const montant = ligne[index]
    if (!montant) continue
    tarifs.push(euros(montant) + ' pour un ' + profil + ', avec ' + preparation[index] + ' de préparation')
  }
  if (!tarifs.length) return 'Ce format est hors grille. L’équipe doit confirmer le tarif sur devis.'
  const duree = format === 'Une demi-journée' ? '5 heures' : format.toLowerCase()
  return 'Pour ' + duree + ' de jeu, comptez ' + tarifs.join(' ou ') + '. Le montant est indicatif, pour la prestation entière.'
}

function lienDevis(projet) {
  const params = new URLSearchParams()
  for (const cle of ['occasion','jeu','nombre','lieu','duree']) {
    if (projet[cle] && projet[cle] !== 'hors grille') params.set(cle, projet[cle])
  }
  return 'contact.html' + (params.size ? '#projet=' + params : '')
}

function conseiller(q,profil) {
  if (/banqu|banker|agricol|financ/.test(q)) return 'The Banker'
  if (/cremaillere|souvenir|photo de famille|mariage|appartement/.test(q)) return 'Bienvenue chez nous'
  if (/sabot|traitre|among us|panne/.test(q)) return 'Amonis'
  if (/intrus|enquete|imposteur|metier|detective/.test(q)) return 'Passageris'
  if (/piquant|epic|sauce|piment|gustatif|hot ones/.test(q)) return 'Chalis'
  if (/mensonge|verite|detecteur/.test(q)) return 'Veritis'
  if (/casier|cadeau|gage|confiance/.test(q)) return 'Casis'
  if (/duo|couple|bluff|alibi|impro|drole|rire/.test(q)) return 'Alonis'
  if (/enigme|cohesion|cooper|collabor|escape|ia\b|intelligence|reflexion|equipe/.test(q)) return 'Gladis'
  return profil === 'particulier' ? 'Alonis' : 'Gladis'
}

function repondre(texte, projet) {
  const {q, jeu, nombre, ville, profil, occasion, duree, niveau} = analyser(texte)
  const aide = (message, choix=accueilChat) => ({message,choix})
  const contact = message => ({message, lien:'contact.html#message', action:'Écrire à l’équipe', choix:['Demander un devis']})
  const devis = (message, choix=[]) => ({message, lien:lienDevis(projet), action:'Préparer mon devis', choix})
  if (/^(reset|recommencer|nouveau projet|autre evenement|effacer|reinitialiser)$/.test(q)) {
    for (const cle of Object.keys(projet)) delete projet[cle]
    return aide('Repartons de zéro. Quelle occasion avez-vous en tête ?')
  }

  if (profil && profil !== projet.profil) {
    if (projet.profil) delete projet.jeu
    projet.profil = profil
    projet.occasion = occasion
  } else if (occasion && !/^(particulier|professionnel|entreprise|prive)$/.test(q)) projet.occasion = occasion
  if (nombre) projet.nombre = nombre
  if (ville) projet.lieu = ville
  if (duree) projet.duree = duree
  if (niveau !== undefined) projet.niveau = niveau
  if (jeu) projet.jeu = jeu
  const groupe = projet.nombre ? 'pour ' + projet.nombre + (projet.nombre===1 ? ' personne' : ' personnes') : ''
  const lieu = projet.lieu === 'Le Cannet' ? 'au Cannet' : projet.lieu ? 'à ' + projet.lieu : ''
  const contexte = [groupe, lieu].filter(Boolean).join(' ')
  const suite = ['Quel budget ?', 'Une autre idée']
  const tarif = /prix|tarif|cout|budget|combien ca|combien pour|cher\b|factur|quel montant|estimation|€|euros|revient a|^combien$|ca fait combien|c est combien|a partir de/.test(q)
  const relancePrix = projet.prix && (duree || profil || nombre || niveau!==undefined) && !/conseil|recommand|choisi|propose|cherche|idee|quel jeu/.test(q)
  projet.prix = false
  if (/annul|rembours|assurance|accessib|handicap|fauteuil|pmr|enfant|mineur|age minimum|allerg|securite|dimensions|superficie|surface|poids|electricite|m2\b/.test(q)) {
    return contact('Ces conditions dépendent du jeu et du lieu. Je préfère vous mettre en relation avec l’équipe pour une réponse précise.')
  }
  if (/combien de (?:personne|participant|joueur|place|invite)|capacite|taille du groupe|maximum|min(?:imum)? de joueur|peut on jouer a/.test(q)) {
    return devis('La capacité dépend du décor et du scénario. Pour un grand groupe, nous pouvons étudier des rotations. Indiquez le nombre d’invités pour adapter le format.', ['Nous serons 12','Nous serons 30'])
  }
  if (/combien de temps|duree|dure |durer|pendant combien|longtemps/.test(q) && !tarif) {
    return devis('Prévoyez 2 h, 3 h, une demi-journée de 5 h ou une journée. Pour les entreprises, il existe aussi des formats sur deux ou trois jours.', ['Tarif pour 2 h','Tarif pour 3 h','Tarif pour 5 h'])
  }
  if (/acompte|paiement|payer|regler|signature/.test(q)) return devis('Un acompte de 20 % est prévu à la signature du devis pour bloquer la date.', ['Quels tarifs ?'])
  if (/disponib|dispo\b|reserver|reservation|quand|agenda|date libre|samedi|dimanche/.test(q)) {
    return devis('Si vous avez une date en tête, indiquez-la dans la demande. L’équipe confirmera avec vous le créneau et les conditions d’accès.')
  }
  if (/contact|joindre|telephone|e mail|mail\b|appeler|humain|rappel|envoyer un message|parler a/.test(q)) return contact('Laissez votre nom, votre e-mail et votre idée dans la rubrique « Écrire à l’équipe ». Vous pouvez y accéder directement.')
  if (/devis|recap|^oui$|^ok$|^d accord$/.test(q) && !tarif) {
    const resume = [projet.occasion, projet.jeu, contexte, projet.duree === 'hors grille' ? 'Durée à préciser' : projet.duree].filter(Boolean).join(' · ')
    return devis(resume ? 'Voici les éléments retenus pour votre demande.\n' + resume + '\nVous pourrez les modifier avant d’enregistrer votre récapitulatif.' : 'Un lieu ou une première idée suffisent. Le formulaire vous permet de préciser votre projet.', ['Quels tarifs ?'])
  }
  if (tarif || relancePrix || duree || niveau!==undefined) {
    projet.prix = true
    if (!projet.jeu && profil) projet.jeu = conseiller(q, profil)
    const choix = projet.profil ? ['2 heures','3 heures','Une demi-journée'].filter(d=>d!==(projet.duree || '2 heures')) : ['Particulier','Professionnel']
    return devis(estimation(projet), choix)
  }
  if (/equipe univeer|^l? ?equipe$|qui (?:a|est|etes|sont|se cache)|fondate|fondatrice|celia|nawar|yasmine|etudiantes|createur|derriere univeer/.test(q) && !jeu) {
    return {message:'Célia, Nawar et Yasmine ont imaginé UNIVEER à Cannes. Elles se partagent la direction technique, la communication et la gestion du projet.',action:'Rencontrer l’équipe',lien:'equipe.html',choix:['Le concept']}
  }
  if (/sortir|evad|sortie|enferme|evasion|escape/.test(q) && !jeu && !profil && !nombre) {
    return aide('Dans Gladis, vous devez sortir avant la fin du compte à rebours. Vous préférez jouer sans chronomètre ? Dans Passageris, démasquez l’imposteur. Dans Veritis, bluffez vos proches.', ['Gladis','Passageris','Tous les jeux'])
  }
  if (/^les jeux$|^jeux$|(?:liste|catalogue) des (?:jeux|experiences)|quels (?:sont vos |sont les )?scenarios|catalogue|liste|quels (?:sont les |sont vos |types de )?jeux|combien de jeux|tous les jeux/.test(q)) {
    return {message:'Gladis pour la coopération, Amonis et Passageris pour la déduction, Alonis, Veritis et Casis pour le bluff, Chalis pour le défi sensoriel. Quel jeu vous intrigue ?',action:'Voir les sept jeux',lien:'index.html#jeux',choix:['Gladis','Amonis','Chalis']}
  }
  if (/comment ca marche|principe|concept|c est quoi|que faites|fonctionne|proposez vous|^univeer$|qu est ce que/.test(q) && !jeu && !profil) {
    return aide('Nous installons un conteneur de jeu sur le lieu de votre événement. Selon le scénario, vos invités mènent une enquête, inventent un alibi ou cherchent la sortie. Un maître du jeu les accompagne.', ['Quel jeu choisir ?', 'Où vous déplacez-vous ?', 'Quels tarifs ?'])
  }
  if (/film|video|photos?|captation|souvenir/.test(q) && !jeu) return devis('Vous pouvez prévoir une vidéo souvenir montée après l’événement. Les personnes filmées doivent donner leur accord. Précisez votre souhait dans le devis.')
  if (/livraison|deplac|zone|lieu|transport|installer|region|localis|domicile|etes (?:situes? |bases? )?ou|situes? ou|bases? ou|ou (?:etes|intervenez|peut|se trouve|vous trouvez|organiser)|adresse|camion|conteneur|container|^ou$/.test(q) || (ville && !profil && !nombre && !jeu)) {
    return devis('Notre équipe est basée près de Cannes. ' + (ville ? 'Pour une prestation à ' + ville + ', nous vérifions le trajet, ' : 'Le conteneur arrive par camion. Il faut vérifier ') + 'l’accès au lieu et l’espace disponible avant confirmation.', ['Quel budget ?'])
  }
  if (/personnalis|sur mesure|logo|aux couleurs|branding|decor/.test(q) && !jeu) return devis('Nous pouvons reprendre vos couleurs, vos objets et vos anecdotes dans les décors et les énigmes. Pour un lancement, votre produit peut devenir la clé du jeu.', ['Un exemple pour ma marque','Les jeux'])
  if (/merci|au revoir|super\b/.test(q)) return aide('Avec plaisir. Je reste à votre disposition si vous souhaitez préciser votre projet.', ['Mon récapitulatif','Nouveau projet'])
  const autre = /autre idee|autre jeu|autre chose|alternative|plutot|pas de |^non$/.test(q)
  const recherche = /jeux?|jouer|activite|experience|choisir|conseil|propose|recommand|idee|projet|imposteur|intrus|bluff|alibi|casier|enquete|detecteur|sabot|mensonge|piment|piquant|sauce|defi|deduction|enigme|cooper|escape|evenement|soiree|scenari|equipe|banker|groupe|animation|fete|duo|cohesion/.test(q)
  if (jeu || profil || nombre || autre || recherche) {
    let nom = jeu || conseiller(q, projet.profil)
    if (!jeu && nombre && projet.jeu && !profil && !recherche) nom = projet.jeu
    if (!jeu && autre && nom===projet.jeu) nom = nom==='Gladis' ? 'Amonis' : 'Passageris'
    if (autre && /autre idee|autre jeu|autre chose|alternative|^non$/.test(q)) {
      const liste = Object.keys(experiences)
      nom = liste[(liste.indexOf(projet.jeu)+1)%liste.length]
    }
    projet.jeu = nom
    const intro = contexte ? 'Je vous propose ' + nom + ' ' + contexte + '. ' : nom + '. '
    const taille = projet.nombre > 10 ? ' Pour votre groupe, prévoyons des rotations à confirmer ensemble.' : ''
    const message = intro + experiences[nom] + taille
    if (jeu && !profil && !nombre && !nom.includes(' ')) return {message,action:'Voir la mission',lien:'index.html#'+nom.toLowerCase(),choix:['Mon devis','Quel budget ?']}
    return devis(message,suite)
  }
  if (/bonjour|salut|bonsoir|hello|coucou|^bjr|^slt|aide/.test(q)) return aide('Bonjour ! Dites-moi ce que vous organisez, pour combien de personnes et dans quelle ville. Je vous suggérerai un jeu.')
  return aide('Je n’ai pas compris votre demande. Essayez « un séminaire à Cannes pour 20 personnes » ou choisissez un sujet.', ['Les jeux','Quels tarifs ?','Contacter l’équipe'])
}

const dialogue = document.querySelector('#chat')
const conversation = dialogue.querySelector('.messages')
const question = dialogue.querySelector('#question')
const choices = dialogue.querySelector('.choices')
const projet = {}
let attente

document.querySelectorAll('[data-chat]').forEach(button => {
  button.onclick = () => {
    dialogue.showModal()
    if (window.innerWidth > 700) question.elements.question.focus()
  }
})
function proposer(choix) {
  choices.replaceChildren()
  for (const texte of choix) {
    const bouton = document.createElement('button')
    bouton.textContent = texte
    bouton.onclick = () => reply(texte)
    choices.append(bouton)
  }
  conversation.append(choices)
}
function message(texte, classe) {
  const p = document.createElement('p')
  p.className = classe
  p.textContent = texte
  conversation.append(p)
  return p
}
function resetChat() {
  clearTimeout(attente)
  attente = null
  for (const cle of Object.keys(projet)) delete projet[cle]
  conversation.replaceChildren()
  message('Bonjour, je suis l’assistant UNIVEER. Quel événement préparez-vous ?', 'answer')
  proposer(accueilChat)
  question.reset()
  question.querySelector('button').disabled = false
  conversation.scrollTop = 0
}
function reply(texte) {
  if (!texte || attente) return
  choices.remove()
  message(texte,'visitor')
  const reponse = message('Un instant… ','loading')
  conversation.scrollTop = conversation.scrollHeight
  const champ = question.elements.question
  champ.value = ''
  question.querySelector('button').disabled = true
  attente = window.setTimeout(() => {
    attente = null
    const resultat = repondre(texte,projet)
    reponse.className = 'answer'
    reponse.textContent = resultat.message
    if (resultat.lien) {
      const lien = document.createElement('a')
      lien.href = resultat.lien
      lien.textContent = resultat.action
      lien.onclick = () => dialogue.close()
      reponse.append(lien)
    }
    proposer(resultat.choix)
    question.querySelector('button').disabled = false
    conversation.scrollTop = Math.min(conversation.scrollHeight, reponse.offsetTop - conversation.offsetTop - 15)
  }, 420)
}
dialogue.querySelector('.reset').onclick = resetChat
question.onsubmit = event => {
  event.preventDefault()
  reply(question.elements.question.value.trim())
}
resetChat()
