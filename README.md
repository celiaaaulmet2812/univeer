# UNIVEER

**[Ouvrir univeer.vercel.app](https://univeer.vercel.app/)**  /  [Le film](https://univeer.vercel.app/#film)  /  [L’équipe](https://univeer.vercel.app/equipe.html)  /  [Devis et contact](https://univeer.vercel.app/contact.html)

**Des jeux immersifs sur mesure pour les événements à Cannes.** Dans Gladis, un joueur guide ses partenaires vers la sortie. Dans Alonis, deux suspects doivent donner le même alibi. Le site présente sept jeux, deux exemples de scénarios et les trois étudiantes qui portent le projet.

![Accueil UNIVEER sur ordinateur, avec une enquête à la loupe](docs/accueil.png)

## Publication automatique sur Vercel

Le dépôt GitHub est relié à [univeer.vercel.app](https://univeer.vercel.app/). Vercel suit la branche `main` et publie le contenu de `public/` selon [vercel.json](vercel.json). Le site ne nécessite ni installation de dépendances, ni compilation, ni variable d’environnement.

Le [guide de publication](docs/publication.md) explique comment contrôler un déploiement et vérifier les droits du compte utilisé.

## Essayer le site en local

Ouvrir `public/index.html` dans un navigateur. Les photos, les polices et les scripts sont fournis dans le dépôt. Pour essayer l’application installable et la mise en cache, lancer le serveur local avec Node.js 22 ou plus récent.

```powershell
npm start
```

Ouvrir [UNIVEER en local](http://127.0.0.1:4173/). Le serveur écoute uniquement sur cet ordinateur. Il sert le contenu de `public/` sans compilation ni compte utilisateur.

## Un séminaire pour 25 personnes

1. Ouvrir l’assistant et écrire « Séminaire à Cannes pour 25 personnes ».
2. Demander « Quel budget pour 3 heures ? ». Le tarif attendu est de **950 € HT pour le groupe**, avec une demi-journée de préparation.
3. Choisir « Préparer mon devis ». Le formulaire reprend le séminaire, Gladis, Cannes, 25 personnes et trois heures.
4. Compléter le formulaire avec des coordonnées fictives et imprimer le récapitulatif.

Le formulaire affiche une confirmation locale. Aucun message n’est envoyé à l’équipe. Le site ne prend ni réservation ni paiement. L’assistant utilise des mots-clés et une grille de prix locale.

<p>
  <img src="docs/telephone.png" width="270" alt="Accueil sur téléphone">
  <img src="docs/assistant.png" width="270" alt="Estimation et lien vers le devis dans la conversation">
</p>

## Installer UNIVEER

[<img src="docs/qr-site.svg" alt="QR code pour ouvrir univeer.vercel.app" width="148">](https://univeer.vercel.app/)

Depuis [la vitrine](https://univeer.vercel.app/), choisir **Installer l’application** dans le menu mobile ou en bas de page. Sur iPhone et iPad, ouvrir Safari et utiliser le menu de partage pour ajouter le site à l’écran d’accueil. Sur Android, confirmer l’installation proposée par Chrome. Lors de la première ouverture, laisser les fichiers se charger avant de couper la connexion.

Le navigateur conserve les pages, les scripts, les images et les polices. Le service worker exclut les réponses des visiteurs du cache. Les choix du jeu rejoignent le formulaire dans le fragment de l’adresse, après le signe `#`.

## Retrouver les fichiers

| Fichier | Rôle |
| --- | --- |
| [index.html](public/index.html) | Accueil, exemples et sept fiches de jeu |
| [sitemap.xml](public/sitemap.xml) | Adresses de référence des trois pages sur Vercel |
| [robots.txt](public/robots.txt) | Accès des moteurs de recherche et adresse du plan du site |
| [equipe.html](public/equipe.html) | Présentation des trois étudiantes |
| [contact.html](public/contact.html) | Demande de devis, message et récapitulatif |
| [style.css](public/style.css) | Typographie, écrans mobiles, animations et impression |
| [site.js](public/site.js) | Navigation, galerie, formulaire et aide à l’installation |
| [assistant.js](public/assistant.js) | Intentions, contexte de la discussion et tarifs |
| [app.webmanifest](public/app.webmanifest) et [sw.js](public/sw.js) | Icônes, démarrage et consultation hors connexion |
| [Contrat OpenAPI](docs/openapi.json) | Proposition pour une future connexion au serveur |

## Vérifier une modification

Le site fonctionne sans dépendance d’exécution. Playwright sert aux tests du navigateur. Installer les outils de test une fois puis lancer les vérifications.

```powershell
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

Les [tests](tests/site.test.mjs) couvrent l’accès aux fichiers publics, les trois pages de 320 à 1 920 pixels, les sept jeux et le devis hors connexion. GitHub Actions les relance sur les propositions de modification et les changements de la branche `main`.

Voir le [guide de mise en ligne](docs/publication.md) et les [crédits des images et polices](docs/credits.md).

## Film et affiche de Nawar Lafquih

[La page d’accueil](https://univeer.vercel.app/#film) présente [l’affiche](public/media/affiche-univeer.jpg) et [le film de 20 secondes](public/media/univeer-nawar.mp4) dans la rubrique « Le film ». La lecture commence au clic. Les médias sont disponibles hors connexion après la première visite.

## Pitch vidéo

Ouvrir [le montage vertical](pitch/index.html) directement dans le navigateur. Les dix plans défilent en une minute. Les textes, le minutage et la composition sont dans ce fichier. Les photos et captures réutilisent les ressources déjà présentes dans le dépôt.

Pour exporter une vidéo muette de 1 080 × 1 920 pixels sur Windows, installer les outils de test ci-dessus et FFmpeg, puis exécuter `./pitch/Exporter.ps1` dans PowerShell 7. La sortie est enregistrée dans `dist/UNIVEER-Pitch.mp4`.

## Équipe

Projet étudiant de l’IUT Nice Côte d’Azur, campus de Cannes.

- **Célia Ulmet** assure la direction technique.
- **Nawar Lafquih** travaille sur le marketing et la communication.
- **Yasmine Zennouhi** assure la direction générale.
