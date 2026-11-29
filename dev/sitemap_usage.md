# Guide d'utilisation du sitemap.xml

## 1. Emplacement
Le fichier doit être à la racine de votre site :
```
https://emotionsenpixels.netlify.app/sitemap.xml
```

## 2. Soumission aux moteurs de recherche

### Google Search Console
1. Allez dans **Google Search Console** → propriété de votre site
2. Menu **Sitemaps** (dans "Indexation")
3. Entrez `sitemap.xml` et cliquez **Soumettre**

### Bing Webmaster Tools
1. **Bing Webmaster Tools** → votre site
2. **Sitemaps** → **Soumettre un sitemap** → `https://emotionsenpixels.netlify.app/sitemap.xml`

### Via robots.txt (déjà configuré)
Votre `robots.txt` contient déjà :
```
Sitemap: https://emotionsenpixels.netlify.app/sitemap.xml
```
C'est la méthode automatique — les bots le découvrent seuls lors du crawl.

## 3. Structure de votre sitemap actuel

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://emotionsenpixels.netlify.app/</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/a-propos.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/galerie.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/blog.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/contact.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/livre-or.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/mentions-legales.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/confidentialite.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://emotionsenpixels.netlify.app/merci.html</loc>
    <lastmod>2026-10-29</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
</urlset>
```

**Points clés :**
- Format standard sans annotations `hreflang` verbeuses
- Adapté à votre approche : **une seule URL par page**, langue gérée côté client via JavaScript (`data-i18n`)
- Chaque page a son attribut `lang="fr"` (ou en/nl) dans le HTML

## 4. Si vous passez au multilingue par URLs (optionnel)

Si vous créez des URLs distinctes par langue (ex: `/fr/`, `/en/`, `/nl/`), il faudra ajouter dans chaque `<url>` :
```xml
<xhtml:link rel="alternate" hreflang="fr" href="https://emotionsenpixels.netlify.app/fr/" />
<xhtml:link rel="alternate" hreflang="en" href="https://emotionsenpixels.netlify.app/en/" />
<xhtml:link rel="alternate" hreflang="nl" href="https://emotionsenpixels.netlify.app/nl/" />
<xhtml:link rel="alternate" hreflang="x-default" href="https://emotionsenpixels.netlify.app/" />
```
Et déclarer le namespace : `xmlns:xhtml="http://www.w3.org/1999/xhtml"`

## 5. Maintenance

| Action | Fréquence |
|--------|-----------|
| Mettre à jour `lastmod` | Lors de modifications significatives de contenu |
| Ajouter/supprimer des URLs | À chaque ajout/suppression de page |
| Resoumettre dans Search Console | Après grosses MAJ structurelles |

### Sur Netlify (sans build step)
Comme vous n'avez pas d'étape de build, mettez à jour le fichier manuellement :
1. Modifiez `sitemap.xml` localement
2. Déployez sur Netlify (push ou drag & drop du dossier racine)

## 6. Vérification rapide

```bash
# Vérifier que le sitemap est accessible
curl -I https://emotionsenpixels.netlify.app/sitemap.xml
# Doit retourner: HTTP/2 200 et Content-Type: application/xml

# Valider le XML
xmllint --noout sitemap.xml
```

## 7. Résumé des actions à faire

- [ ] Soumettre une fois dans **Google Search Console**
- [ ] Soumettre une fois dans **Bing Webmaster Tools**
- [ ] Mettre à jour `lastmod` lors des grosses MAJ de contenu
- [ ] Vérifier que `robots.txt` référence bien le sitemap (déjà fait)