# Emotions en pixels

## Structure

Les pages HTML sont à la racine du projet. Les ressources sont rangées dans
les dossiers suivants :

- `css/style.css`
- `css/overrides.css`
- `js/main.js`
- `files/Feedback.txt`
- `images/fond.jpg`
- `images/logo.jpeg`

La page d’accueil est `index.html`.

## Lancement

Ouvrir `index.html` dans un navigateur ou servir le dossier avec un serveur
statique. Les liens internes utilisent les noms de fichiers de cette
arborescence.

`fond.jpg` est utilisé comme image de fond du hero, avec un dégradé de secours
pour préserver la lisibilité du texte.

## Contact et livre d'or

Les pages `contact.html` et `livre-or.html` utilisent les formulaires natifs
de Netlify (`data-netlify="true"`). Après le premier déploiement, les formulaires
seront visibles dans l'onglet **Forms** du tableau de bord Netlify.

Le formulaire de contact collecte les demandes de réservation. Le livre d'or
collecte les témoignages et conserve une validation manuelle avant publication.
Le fichier `libredorexp.txt` décrit l'ancienne solution SMTP/API et n'est plus
nécessaire avec Netlify Forms.