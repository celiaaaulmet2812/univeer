# Mettre la vitrine en ligne

## Préparer une version

1. Mettre à jour les textes et les médias dans `public/`. Le logo principal est `media/logo.svg`. Le second fichier, `media/logo-avec-traits.svg`, conserve les filets fins pour les grands formats.
2. Si une ressource nécessaire hors connexion change de nom, mettre à jour la liste `files` dans `public/sw.js`. Incrémenter la version du cache pour chaque publication qui modifie le site. Une erreur de téléchargement interrompt l’installation du nouveau cache.
3. Lancer `npm test`. Vérifier aussi les deux exemples, le formulaire de message et l’impression sur un navigateur.
4. Vérifier les droits de diffusion du portrait d’équipe et valider les mentions légales pour le titulaire et l’hébergeur retenus. Les coordonnées privées du groupe et les documents internes restent hors du dépôt.

## Déployer avec Vercel

1. Dans [New Project](https://vercel.com/new), se connecter avec `celiaaaulmet2812`, propriétaire du dépôt personnel `univeer`. Autoriser l’application GitHub de Vercel pour ce dépôt, puis choisir **Import**. Un collaborateur peut envoyer du code, mais seul le propriétaire peut connecter ce dépôt.
2. Conserver **Root Directory** sur `./` pour que Vercel lise [vercel.json](../vercel.json). Le préréglage est **Other**. Le dossier de sortie est `public`. L’installation et la compilation sont désactivées. Ne saisir ni commande ni secret.
3. Choisir **Deploy**. Dans les réglages de production, vérifier que la branche suivie est `main`. Les fichiers de test, la documentation et le pitch restent sur GitHub.
4. Tester les adresses `/`, `/equipe.html`, `/contact.html` et `/#film`. Avancer dans la vidéo, puis la fermer. Une adresse inconnue doit renvoyer une erreur 404.

### Si le dépôt reste privé

Sur le forfait Hobby, l’auteur du commit doit être le titulaire du projet Vercel. Associer GitHub au même compte dans **Login Connections**. Si le dernier commit vient d’un collaborateur, le propriétaire peut modifier le [README sur GitHub](https://github.com/celiaaaulmet2812/univeer/edit/main/README.md), par exemple pour renseigner le nom du projet Vercel qu’il a choisi, puis enregistrer la modification sur `main` avec son compte. Pour les évolutions suivantes, le propriétaire peut intégrer les contributions par un commit de fusion créé sous son compte.

Voir les [droits d’import GitHub](https://vercel.com/docs/git/vercel-for-github) et les [règles de déploiement des dépôts privés](https://vercel.com/docs/git).

### Hébergement

Les mentions d’hébergement indiquent Vercel sur le domaine de production et Netlify pour une adresse en `.netlify.app`. En cas de migration vers un autre service, mettre à jour les mentions sur les trois pages et le choix de l’hébergeur dans `site.js`.

## Copie de travail Netlify

Le fichier `netlify.toml` publie également `public/`. Le fichier `public/_headers` désactive l’indexation de cette copie et fixe les en-têtes HTTP. Il est exclu de l’envoi à Vercel.

## Vérification après publication

- Ouvrir l’adresse HTTPS du site. Vérifier que le manifeste renvoie du JSON et que `sw.js` renvoie du JavaScript, sans redirection vers une page de connexion.
- Sur un téléphone, installer l’application et l’ouvrir une première fois en ligne. En mode avion, ouvrir l’équipe, lancer une conversation et vérifier le transfert au devis.
- Une nouvelle version s’active après fermeture des onglets et fenêtres utilisant la précédente. Contrôler aussi le retour en ligne.
- En cas de changement de domaine, l’application déjà installée reste liée au domaine initial. Prévoir une nouvelle installation. Le QR du dossier ouvre la [page Google Sites du groupe](https://sites.google.com/view/univeer/accueil). Y actualiser le lien de la vitrine si nécessaire.

## Avant d’accepter de vraies demandes

Le document [OpenAPI](openapi.json) décrit une évolution possible. Pour transmettre des demandes, il faudra configurer le traitement serveur, vérifier les champs et les tarifs, définir les règles de protection des données et confirmer l’envoi uniquement après succès côté serveur. Les paramètres du formulaire et les tarifs fournis ne constituent pas une offre contractuelle.
