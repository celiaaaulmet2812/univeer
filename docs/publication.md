# Publier une mise à jour d’UNIVEER

Le site public est [https://univeer.vercel.app/](https://univeer.vercel.app/). Pour le présenter ou l’installer, utiliser cette adresse.

## Préparer une version

1. Mettre à jour les textes et les médias dans `public/`. Le logo principal est `media/logo.svg`. Le second fichier, `media/logo-avec-traits.svg`, conserve les filets fins pour les grands formats.
2. Si une ressource nécessaire hors connexion change de nom, mettre à jour la liste `files` dans `public/sw.js`. Incrémenter la version du cache pour chaque publication qui modifie le site. Une erreur de téléchargement interrompt l’installation du nouveau cache.
3. Lancer `npm test`. Vérifier aussi les deux exemples, le formulaire de message et l’impression sur un navigateur.
4. Vérifier les droits de diffusion du portrait d’équipe et valider les mentions légales pour le titulaire et l’hébergeur retenus. Les coordonnées privées du groupe et les documents internes restent hors du dépôt.

## Déploiement automatique

Le projet Vercel est relié à la branche `main` de `celiaaaulmet2812/univeer`. Après avoir envoyé les modifications sur GitHub, vérifier l’état du déploiement Vercel associé au commit. Une fois le déploiement réussi, contrôler les pages sur l’adresse publique.

- [Accueil](https://univeer.vercel.app/) et [film de Nawar](https://univeer.vercel.app/#film). Lancer la vidéo et la fermer.
- [Équipe](https://univeer.vercel.app/equipe.html). Vérifier le portrait et les trois présentations.
- [Devis](https://univeer.vercel.app/contact.html). Ouvrir une fiche de jeu puis vérifier le jeu présélectionné sur le formulaire.

Le fichier [vercel.json](../vercel.json) utilise la racine `./`, le préréglage **Other** et le dossier de sortie `public`. L’installation et la compilation sont désactivées. Les documents de travail et les sources du pitch restent hors du site.

### Accès au dépôt privé

Ce dépôt privé utilise le forfait Hobby. Vercel vérifie l’auteur du commit sur `main`. Pour publier depuis le compte de Célia, vérifier que le compte GitHub `celiaaaulmet2812` figure dans [les réglages de connexion Vercel](https://vercel.com/account/settings/authentication).

Avant de publier depuis un nouveau poste, vérifier l’identité avec `git var GIT_AUTHOR_IDENT`. L’adresse doit être associée au compte GitHub de la personne qui crée le commit. Les contributions des autres membres peuvent passer par une demande de fusion. Célia peut les relire et créer le commit de fusion avec son compte.

Dans [les déploiements du projet](https://vercel.com/univeer/univeer/deployments), vérifier que le déploiement de production porte le même identifiant de commit que `git rev-parse --short HEAD` et que son état est **Ready**.

Voir les [droits d’import GitHub](https://vercel.com/docs/git/vercel-for-github) et les [règles de déploiement des dépôts privés](https://vercel.com/docs/git).

### Hébergement

Les mentions d’hébergement indiquent Vercel sur le domaine de production et Netlify pour une adresse en `.netlify.app`. En cas de migration vers un autre service, mettre à jour les mentions sur les trois pages et le choix de l’hébergeur dans `site.js`.

## Copie de travail Netlify

Le fichier `netlify.toml` publie également `public/`. Le fichier `public/_headers` désactive l’indexation de cette copie et fixe les en-têtes HTTP. Il est exclu de l’envoi à Vercel.

## Vérification après publication

- Ouvrir [univeer.vercel.app](https://univeer.vercel.app/). Vérifier que le manifeste renvoie du JSON et que `sw.js` renvoie du JavaScript, sans redirection vers une page de connexion.
- Sur un téléphone, installer l’application et l’ouvrir une première fois en ligne. En mode avion, ouvrir l’équipe, lancer une conversation et vérifier le transfert au devis.
- Une nouvelle version s’active après fermeture des onglets et fenêtres utilisant la précédente. Contrôler aussi le retour en ligne.
- En cas de changement de domaine, l’application déjà installée reste liée au domaine initial. Prévoir une nouvelle installation. La page 81 contient deux QR codes. L’un ouvre [la vitrine](https://univeer.vercel.app/), l’autre donne accès aux [outils du groupe](https://sites.google.com/view/univeer/accueil).

## Avant d’accepter de vraies demandes

Le document [OpenAPI](openapi.json) décrit une évolution possible. Pour transmettre des demandes, il faudra configurer le traitement serveur, vérifier les champs et les tarifs, définir les règles de protection des données et confirmer l’envoi uniquement après succès côté serveur. Les paramètres du formulaire et les tarifs fournis ne constituent pas une offre contractuelle.
