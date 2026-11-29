# Prompt de refonte CSS pour IA de Code

Copiez-collez l'intégralité du texte ci-dessous dans votre outil de génération de code (ChatGPT, Claude, Cursor, Copilot, etc.) accompagné de vos fichiers de code actuels.

```
Agis en tant qu'expert en design UI/UX et développeur front-end sénior. 

Je te fournis le code source d'un site web existant (fichiers HTML, `style.css` et `overrides.css`). Ton objectif est de réécrire complètement le CSS pour transformer l'apparence du site en une interface strictement minimaliste, moderne, d'une grande finesse et parfaitement adaptée aux mobiles. Tu dois préserver la structure HTML existante.

---

### ⚠️ STYLE À ÉVITER ABSOLUMENT
Le design actuel contient plusieurs effets "tech", "codeur" ou "cyber" (grain, trames de pixels, dégradés sombres saturés). Tu dois impérativement supprimer tous ces éléments artificiels pour créer une atmosphère sereine, claire, professionnelle et épurée.

---

### CAHIER DES CHARGES DÉTAILLÉ DE LA REFONTE CSS :

#### 1. Nettoyage absolu des effets "Tech / Gamer"
- **Suppression du grain :** La variable `--grain-texture` et les pseudo-éléments (`body::before`, `.section--surface::before`, `.site-footer::before`) générant un bruit visuel doivent être intégralement retirés.
- **Suppression du quadrillage de pixels :** Retire tous les motifs `repeating-linear-gradient` appliqués sur `.photo-placeholder`, `.g-item`, `.hero-bg` et `.pixels`. Les visuels doivent être nets.
- **Suppression des contrastes denses :** Supprime les bordures opaques et les ombres trop denses.

#### 2. Palette de Couleurs & Variables (`:root` & `[data-theme="dark"]`)
- **Fond clair (Thème par défaut) :** Utilise une teinte de fond très douce et naturelle (ex: blanc cassé `#FAF9F6` ou gris perle `#F8F9FA`). Évite le blanc pur dur.
- **Fond sombre (`[data-theme="dark"]`) :** Remplace le bleu nuit très saturé (`#0F0449`) par un gris anthracite très doux (ex: `#181A1C` ou `#121416`) avec du texte gris clair (`#E9ECEF`), pour éviter tout look "cyberpunk".
- **Couleur d'accentuation :** Remplace l'violet/indigo saturé (`#818CF8`) par une couleur plus organique, pastel ou désaturée (ex: sauge, terre cuite douce, sand, ou bleu minéral).

#### 3. Esthétique "Liquid Glass" Léger (Verre Dépoli & Fluide)
Applique une touche moderne et fluide de "liquid glass" sur les éléments flottants (navigation, cartes, modales) sans alourdir le design :
- **Translucidité & Flou :** Utilise des fonds légèrement transparents (`rgba(255, 255, 255, 0.45)` en mode clair, `rgba(25, 28, 32, 0.55)` en mode sombre) associés à un filtre de flou d'arrière-plan doux (`backdrop-filter: blur(16px) saturate(180%)`).
- **Reflets & Bordures Lumineuses :** Ajoute une fine bordure semi-transparente très subtile (`border: 1px solid rgba(255, 255, 255, 0.35)` en mode clair) pour simuler la réfraction de la lumière sur le verre.
- **Formes fluides :** Utilise des arrondis généreux (`border-radius: 16px` à `24px`) et des transitions très douces (`transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1)`).

#### 4. Typographie & Lisibilité
- Conserve les polices actuelles (*Outfit* pour les titres, *Inter* pour le texte courant).
- Augmente la respirabilité : applique un `line-height` de `1.65` sur les paragraphes.
- Privilégie des graisses plus légères (`font-weight: 500` ou `600`) et ajuste la taille des titres pour qu'ils ne soient pas envahissants sur petit écran.

#### 5. Composants & Éléments Graphiques
- **Boutons (`.btn`) :** Style verre dépoli interactif. Au survol (`:hover`), applique uniquement un léger changement de brillance ou d'opacité avec un mouvement très fluide.
- **Cartes (`.card`) :** Effet "panneau de verre translucide" avec une ombre extrêmement vaste, diffuse et quasi-invisible (`box-shadow: 0 8px 32px rgba(0,0,0,0.04)`).
- **Ligne de mélodie (`.melody-divider`) :** Affine le trait du SVG (`stroke-width: 1`) et donne-lui une couleur très discrète en filigrane.

#### 6. Ergonomie Mobile-First & Responsive
L'interface doit être irréprochable et extrêmement agréable sur smartphone et tablette :
- **Zones tactiles (Touch Targets) :** Assure-toi que tous les boutons, liens et déclencheurs (`.btn`, `.nav-toggle`, liens du menu) ont une zone de clic minimale de **44px x 44px**.
- **Menu Mobile Navigation (`.main-nav`) :** Remplace l'ancien fond sombre par une vraie carte "Liquid Glass" en plein écran ou en panneau coulissant translucide, extrêmement propre et aérée.
- **Grilles et Empilement :** Toutes les grilles (`.grid-2`, `.grid-3`) doivent basculer sans chevauchement sur une seule colonne sous `880px` avec un espacement vertical généreux (`gap: 24px` à `32px`).
- **Marges et Paddings Réduits :** Adapte les paddings de section pour mobile (ex: `padding: 48px 20px`) afin d'éviter le gaspillage d'espace vertical tout en conservant une sensation d'aération.
- **Absence de Débordement Horizontal :** Assure-toi qu'aucun élément ne crée de scroll horizontal involontaire sur écran étroit (`max-width: 100%`, `overflow-x: hidden` sur le container global).

---

Fournis un code CSS propre, bien structuré et commenté qui fusionne et remplace élégamment `style.css` et `overrides.css`.

```