# Plan d'implémentation du Design System - Emotions en pixels

Basé sur la synthèse du design system et l'analyse du CSS actuel, voici le plan d'implémentation détaillé.

## 🎯 Objectifs principaux
1. Passer de la typographie Sans-serif (Outfit/Inter) à une Serif élégante
2. Définir et implémenter une palette monochrome sophistiquée
3. Maintenir et améliorer le système de thème dark/light (auto + override manuel)
4. Affiner l'approche des arrondis selon un mix contextuel
5. Optimiser pour l'accessibilité WCAG et les performances
6. Préparer l'intégration future d'une bibliothèque d'animation externe

## 🔧 Modifications CSS nécessaires

### 1. Typographie (assets/css/style.css)
**À modifier :**
- Ligne 48-49 : Changer `--font-display` et `--font-body` vers une police Serif
- Exemple : 
  ```css
  --font-display: 'Playfair Display', 'Merriweather', 'Georgia', serif;
  --font-body: 'Playfair Display', 'Merriweather', 'Georgia', serif;
  ```
- Ajouter l'import Google Fonts approprié (ligne 7)

### 2. Palette monochrome sophistiquée
**À définir :** 
- Choisir une teinte monochrome (gris bleu, gris violet, ou gris très doux)
- Remplacer la couleur d'accent sage (#8FBC8F) par cette teinte monochrome
- Ajuster toutes les références à `--accent`, `--accent-hover`, `--accent-soft`

### 3. Espacement et arrondis contextuels
**À affiner :**
- Ligne 53-55 : Réduire le border-radius par défaut et créer un système contextuel
- Exemple :
  ```css
  --radius: 8px; /* Base */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --radius-pill: 50px;
  ```
- Appliquer différents radius selon les composants dans leurs définitions spécifiques

### 4. Améliorations d'accessibilité
**À ajouter/vérifier :**
- S'assurer que tous les états :focus sont visibles (déjà présent partiellement)
- Vérifier les rapports de contraste (devrait être bon avec palette monochrome)
- S'assurer que `prefers-reduced-motion` est respecté (déjà présent)

### 5. Préparation pour animations externes
**À ajouter :**
- Commentaires indiquant où les animations library seront utilisées
- Structure CSS prête à recevoir des classes provenant de Framer Motion/GSAP
- Exemple de classes utilitaires pour animations :
  ```css
  /* Pour Framer Motion/GSAP */
  .animate-on-scroll { opacity: 0; transform: translateY(20px); }
  .animate-on-scroll.in-view { opacity: 1; transform: translateY(0); transition: opacity 0.6s ease, transform 0.6s ease; }
  ```

### 6. Optimisations performance
**À vérifier/ajouter :**
- Utilisation de `content-visibility: auto;` pour les sections hors écran (si supporté)
- Optimisation des propriétés animables (préférer transform et opacity)
- Will-change utilisé avec parcimonie
- Font-display: swap dans les @import Google Fonts

## 📋 Checklist d'implémentation par section

### [ ] Header/Navigation
- [ ] Mettre à jour les polices des titres
- [ ] Vérifier les contrastes dans le menu
- [ ] S'assurer que le thème toggle fonctionne avec la nouvelle palette
- [ ] Vérifier les zones tactiles (44px min)

### [ ] Hero Section
- [ ] Appliquer la nouvelle typographie Serif
- [ ] Ajuster les espacements avec les nouvelles variables
- [ ] Vérifier le contraste titre/sous-titre
- [ ] Préparer pour animations au scroll

### [ ] Boutons
- [ ] Définir les variantes avec la nouvelle palette monochrome
- [ ] Ajuster les border-radius selon contexte
- [ ] S'assurer des états focus/hover/active clairs
- [ ] Vérifier contraste dans tous les états

### [ ] Formulaires
- [ ] Appliquer la nouvelle typographie
- [ ] Ajuster les border-radius des inputs
- [ ] S'assurer des états focus visibles
- [ ] Vérifier contraste labels/inputs

### [ ] Cartes et Grilles
- [ ] Appliquer le border-radius contextuel
- [ ] Ajuster les ombres selon la nouvelle palette
- [ ] S'assurer des effets hover subtils
- [ ] Préparer pour révélation au scroll

### [ ] Galerie/Masonry
- [ ] Appliquer la nouvelle typographie aux légendes
- [ ] Ajuster les bordures et ombres
- [ ] Vérifier l'accessibilité des filtres
- [ ] Préparer pour lightbox avec animations

### [ ] Footer
- [ ] Appliquer la nouvelle typographie
- [ ] Vérifier contraste dans les liens
- [ ] S'assurer de la lisibilité en mode sombre
- [ ] Garder l'approche minimaliste

### [ ] Éléments spéciaux
- [ ] Cookie banner : typographie et contraste
- [ ] Lightbox : typographie et contrôles
- [ ] Modales : si présentes, appliquer le même système
- [ ] Tooltips/notifications : si utilisés

## 🧪 Tests à effectuer

### [ ] Tests visuels
- [ ] Vérifier le rendu sur différentes tailles d'écran
- [ ] Comparer avant/après pour s'assurer de la cohérence
- [ ] Vérifier le respect du principe "moins c'est mieux"

### [ ] Tests d'accessibilité
- [ ] Contrastes : utiliser axe ou Lighthouse pour vérifier AA/AAA
- [ ] Navigation au clavier : Tab ordre logique, focus visible
- [ ] Lecteur d'écran : tester avec NVDA ou VoiceOver si possible
- [ ] Préferences réduites de mouvement : tester avec réduction activée

### [ ] Tests de performance
- [ ] Lighthouse : vérifier les métriques de performance
- [ ] Core Web Vitals : LCP, FID, CLS
- [ ] Temps de chargement CSS : s'assurer qu'il reste raisonnable
- [ ] Nombre de requêtes : optimiser si nécessaire

### [ ] Tests fonctionnels
- [ ] Thème toggle : basculement automatique et manuel
- [ ] Persistance du thème : vérifier le localStorage
- [ ] Menu mobile : ouvrir/fermer correctement
- [ ] Formulaires : soumission et validation

## 📝 Notes importantes

1. **Typographie Serif** : Bien que demandée, s'assurer que la lisibilité reste optimale pour les longs textes. Considérer une combinaison Serif pour titres + Sans-serif pour corps si nécessaire après tests.

2. **Palette monochrome** : Prendre le temps de choisir la bonne teinte. Un gris très léger avec une touche de bleu ou de violet peut donner de la sophistication sans perdre en lisibilité.

3. **Approche contextuelle des radius** : Créer une vraie système plutôt que des valeurs ad-hoc. Documenter quels éléments utilisent quel radius.

4. **Maintenir la légèreté** : Malgré l'ajout de sophistication, garder l'extrême aération et minimalisme qui fait la force du design actuel.

5. **Documentation future** : Considérer la création d'un vrai système de design avec tokens exportables si le projet grandit.

---
*Plan d'implémentation basé sur la synthèse du design system du 2026-09-28*