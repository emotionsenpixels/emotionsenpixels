# Synthèse du Design System - Emotions en pixels

## 1. Stack Technique & Architecture CSS

**Décision finale :** CSS Vanilla avec CSS Variables
- **Justification :** Approche native, pas de dépendances externes, contrôle total sur les performances et l'accessibilité
- **Intégration :** Compatible avec React/Vue.js/Svelte via classes et variables CSS
- **Variables CSS :** Utilisation complète de `:root` et `[data-theme="dark"]` pour le theming
- **Performance :** Pas de JavaScript requis pour le thème de base, amélioration du Core Web Vitals

## 2. Style UI & Direction Artistique

**Axe esthétique principal :** Minimaliste / Swiss Design
**Inspiration :** Apple et Xiaomi (approche du dark/light mode sophistiqué)

**Caractéristiques du style :**
- Espaces blancs généreux et respiration maximale
- Typographie hiérarchique claire et lisibilité absolue
- Palette restreinte avec accents subtils
- Alignement précis et grille cohérente
- Approche "moins c'est mieux" avec focus sur l'essentiel

## 3. Design System & Design Tokens

### 3.1 Palette de couleurs
**Type :** Palette monochrome sophistiquée
- **Clair :** 
  - Fond : #FAF9F6 (blanc cassé très doux)
  - Surface : rgba(255, 255, 255, 0.45) pour effet liquid glass
  - Texte principal : #212529 (gris très foncé)
  - Texte secondaire : #6C757D (gris médian doux)
  - Accent : TBD basé sur étude monochrome (possiblement un gris bleu ou gris violet très doux)
- **Sombre :**
  - Fond : #181A1C (gris anthracite très doux)
  - Texte principal : #E9ECEF (gris très clair)
  - Texte secondaire : #CED4DA (gris clair)
  - Accent : Même valeur que clair pour cohérence

### 3.2 Thème
**Mécanisme :** Basculement automatique + override manuel
- Détection automatique via `prefers-color-scheme`
- Bouton toggle pour forcer le choix utilisateur
- Préférence sauvegardée dans localStorage
- Transition douce entre les thèmes (0.35s)

### 3.3 Typographie
**Famille principale :** Serif élégante
- **Options :** Merriweather, Playfair Display, Lora, ou similaire
- **Titres (h1-h3)** : Serif pour personnalité et élégance
- **Corps de texte** : Serif pour cohérence (exception possible pour très longs textes où sans-serif pourrait être plus lisible)
- **Poids :** 400 régulier, 500 moyen, 600 semi-bold
- **Interpolation :** Taille fluide avec `clamp()` pour adaptabilité

### 3.4 Espacement & Grid
**Système :** Espacement fluide basé sur viewport
- `--space-2x`: clamp(16px, 4vw, 24px)
- `--space-3x`: clamp(24px, 6vw, 36px)
- `--space-4x`: clamp(32px, 8vw, 48px)
- `--space-5x`: clamp(48px, 10vw, 64px)
- `--space-6x`: clamp(64px, 12vw, 80px)
- **Container max-width :** 1200px
- **Gutter fluide :** Ajusté selon breakpoint

### 3.5 Bordures & Arrondis
**Approche :** Mix contextuel selon les éléments
- **Boutons primaires/secondaires** : Léger arrondi (8-12px) pour 접근성 et douceur
- **Cartes** : Arrondi généreux (16-20px) pour effet premium
- **Images / médailles** : Arrondi très léger (4-8px) ou carré selon contexte
- **Elements interactifs** : Toujours respecter 44px minimum tactile
- **Bordures** : Très subtiles (rgba avec opacité < 0.2) pour effet "reflet" plutôt que ligne dure

### 3.6 Ombres & Profondeur
**Niveaux :** Très subtils pour maintenir l'aération
- `--shadow-sm`: 0 2px 8px rgba(0,0,0,0.05)
- `--shadow`: 0 4px 16px rgba(0,0,0,0.08)
- `--shadow-lg`: 0 8px 32px rgba(0,0,0,0.12)
- `--shadow-card`: 0 12px 40px rgba(0,0,0,0.03) (pour hover sur cartes)
- **En thème sombre :** Légèrement augmentés mais restant subtils

### 3.7 Transitions & Animations de base
**Durée :** 0.35s avec courbe cubic-bezier(0.16, 1, 0.3, 1)
**Propriétés :** background, color, transform, border-color, opacity
**Préférence réduite :** Respect de `prefers-reduced-motion`

## 4. Ergonomie, Mobile & Accessibilité

### 4.1 Mobile-First
**Approche :** Mobile-first avec enhancements progressifs
- Breakpoints : 480px, 640px, 880px, 1200px
- Typographie adaptée pour éviter les retours à la ligne inesthétiques
- Espacement généreux en mobile pour toucher facile
- Menus déroulants et navigation adaptée

### 4.2 Accessibilité WCAG
**Contraste :** Minimal AA (4.5:1) pour texte normal, AAA (7:1) pour grands textes
**Focus :** États :focus visibles avec 2px solid accent
**Zones tactiles :** Minimum 44x44px pour tous éléments interactifs
**Navigation :** Ordre logique, skip links, landmarks ARIA
**Typographie :** Échelle fluide, line-height généreux (1.65), pas de texte justifié
**Réduction de mouvement :** Support complet de `prefers-reduced-motion`

## 5. Micro-interactions & Animations

### 5.1 Niveau de dynamisme
**Combinaison :** Hover + Scroll + Effets légers
- **Hover** : Transitions subtiles sur tous éléments interactifs
- **Scroll** : Révélation d'éléments au défilement (Intersection Observer)
- **Effets légers** : Légère élévation au hover, parallaxe très subtile si utilisé

### 5.2 Technologie d'animation
**Base :** CSS pures pour toutes transitions et animations simples
**Library externe :** Framer Motion ou GSAP pour :
- Animations de séquence complexes
- Morphing entre états
- Animations au scroll avancées
- Micro-interactions nécessitant un contrôle précis
**Approche hybride :** CSS pour basique, library pour avancé

## 6. Composants & Périmètre d'application

**Refonte complète :** Tous les composants du site seront mis à jour

### 6.1 Composants prioritaires (tous concernés)
- **Header/Navigation** : Logo, menu principal, language switcher, thème toggle
- **Hero Section** : Titre, accroche, CTA, statistiques
- **Éléments répétés** : Boutons, formulaires, cartes, grilles
- **Galerie** : Filtres, affichage masonry, lightbox
- **Sections de contenu** : À propos, timeline, partenaires
- **Footer** : Navigation, informations légales, réseaux sociaux
- **Éléments UI** : Modales, tooltips, notifications, cookie banner

### 6.2 Spécificités par composant

**Boutons :**
- Variants : primary, ghost, dark
- États : repos, hover, focus, active, disabled
- Tactile : 44px minimum
- Feedback : Léger scale ou translate, changement de bordure

**Formulaires :**
- Inputs : Surface avec bordure subtile, focus accentué
- Labels : Clair, associés correctement
- Validation : États success/error visuels
- Tactile : Zones généreuses, espacement adapté

**Cartes :**
- Structure : Surface liquid glass, bordure subtile, ombre au hover
- Contenu : Titre, texte, image optionnelle, actions
- Hover : Légère élévation + ombre renforcée

**Navigation :**
- Mobile : Menu latéral liquid glass plein écran
- Desktop : Menu horizontal avec états hover/focus clairs
- Accessibilité : Toggle ARIA, focus trap en mobile

**Thème :**
- Toggle : Animation sun/moon, états clairs
- Persistence : Souvenir du choix utilisateur
- Système : Respect du préfère-color-scheme au premier chargement

## 7. Règles d'implémentation

### 7.1 CSS Organization
- Variables CSS définies en `:root` et `[data-theme="dark"]`
- Styles de base en haut du fichier (reset, typographie de base)
- Composants réutilisables ensuite (boutons, cartes, formulaires)
- Layout et sections spécifiques
- Utilities et helpers à la fin
- Media queries organisées par composant (pas centralisées)

### 7.2 Naming Convention
- BEM modifié : `.block__element--modifier`
- Variables CSS : `--nom-descriptif`
- Classes JS : Préfixées `js-` (ex: `js-theme-toggle`)
- États : `.is-open`, `.is-active`, `.in-view`

### 7.3 Performance
- CSS critique dans `<head>` pour rendu initial rapide
- Préconnexion pour polices Google
- Optimisation des images (dimensions réelles, compression)
- Lazy loading pour images hors viewport
- CSS minimifié en production
- Utilisation de `will-change` parcimonieuse

### 7.4 Maintenance
- Commentaires détaillés pour chaque section
- Groupe logique avec séparateurs visuels
- Éviter les !important sauf cas absolument nécessaires
- Utiliser les propriétés CSS logiques quand adapté (margin-inline, etc.)
- Préfixes fournisseurs uniquement si absolument nécessaires (de moins en moins besoin)

## 8. Prochaines étapes

1. **Implémentation CSS** : Mettre à jour `assets/css/style.css` selon cette synthèse
2. **Typographie** : Choisir et implémenter la police Serif spécifique
3. **Palette finale** : Définir les valeurs exactes de la palette monochrome
4. **Animations** : Intégrer Framer Motion ou GSAP pour les animations complexes
5. **Tests** : Vérifier contraste, accessibilité, performance sur différents appareils
6. **Documentation** : Créer Storybook ou documentation des composants si nécessaire

---
*Synthèse basée sur les réponses utilisateur du 2026-09-28*
*Design System : Minimaliste / Suisse avec thème dark/light sophistiqué*
*Stack : CSS Vanilla + CSS Variables (React/Vue/Svelte compatible)*