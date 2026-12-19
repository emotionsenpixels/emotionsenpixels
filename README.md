
# Emotions en pixels

Site vitrine statique pour le photographe Maxime Toussaint, disponible en français, anglais et néerlandais. Il comprend les pages publiques du portfolio ainsi que quatre outils photo et fichiers exécutés dans le navigateur.

## Technologies

- HTML, CSS et JavaScript classiques
- JavaScript Node.js uniquement pour assembler le dossier de publication
- Netlify Forms pour les formulaires
- Netlify pour l'hébergement et les headers HTTP
- Service worker pour la mise en cache des assets

Aucune dépendance npm ou framework de build n'est requis.

## Structure du projet

```text
.
├── *.html                 Pages publiques
├── assets/
│   ├── css/               Styles communs
│   ├── img/               Images et icônes
│   ├── js/                Scripts communs
│   ├── js/i18n/           Dictionnaires français, anglais et néerlandais
│   └── police/            Polices WOFF2
├── add-on/                Sources des outils navigateur
├── photos/                Photographies publiques
├── scripts/build-site.js  Script de génération du site
├── netlify.toml           Build, redirects et headers Netlify
├── sw.js                  Service worker unique
└── dist/                  Dossier généré pour le déploiement
```

Le dossier `dist/` est généré automatiquement et ne doit pas être modifié ou versionné.

## Outils photo

Les outils sont accessibles depuis la section dédiée de la page [À propos](a-propos.html).

| Source | URL publique |
| --- | --- |
| `add-on/metadonnees-copyright/` | `/add-on/metadonnees-x7k2/` |
| `add-on/filigrane-en-lot/` | `/add-on/filigrane-lot-a9m4/` |
| `add-on/tri-de-photos/` | `/add-on/culling-k3m9/` |
| `add-on/convertisseur-fichiers/` | `/add-on/convertisseur-fichiers-p6t4/` |

Ces URL publiques doivent rester stables. Les pages outils doivent conserver leurs métadonnées `noindex` et le header `X-Robots-Tag` configuré dans `netlify.toml`. Les traitements sont effectués localement dans le navigateur.

## Générer le site

Node.js doit être disponible dans le terminal :

```bash
node scripts/build-site.js
```

Cette commande recrée intégralement `dist/` puis y copie les pages, assets autorisés, photographies publiques, scripts communs et outils.

## Déployer avec Netlify

La configuration de déploiement se trouve dans `netlify.toml` :

```text
Build command : node scripts/build-site.js
Publish directory : dist
```

Les formulaires de contact et du livre d'or utilisent Netlify Forms. Ils doivent conserver leurs noms, leurs champs `form-name`, leur honeypot et l'attribut `data-netlify="true"`.

Après le déploiement, activer les notifications du formulaire dans le tableau de bord Netlify si nécessaire.

## Modifier les assets et les langues

- Modifier les styles dans `assets/css/style.css`.
- Modifier les scripts communs dans `assets/js/main.js` ou `assets/js/theme.js`.
- Modifier les traductions dans `assets/js/i18n/fr.js`, `en.js` et `nl.js`.
- Ajouter une photographie publique dans `photos/`, pas dans `assets/`.
- Ajouter ou renommer un outil uniquement après mise à jour des routes dans `scripts/build-site.js` et des liens internes.

Après une modification importante d'un CSS ou d'un JavaScript partagé, mettre à jour sa version `?v=` dans les pages HTML, puis synchroniser `CACHE_NAME` et les URL mises en cache dans `sw.js`.
