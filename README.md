# The Freak Circus 3D

Site de présentation : https://lioxyze.github.io/the-freak-circus-3d/

The Freak Circus, refait entièrement en 3D : la même histoire, les mêmes personnages et les mêmes voix que dans le jeu 2D.

Ce projet est un **fan game non officiel**. The Freak Circus est une création de Neko Bueno et Garula Studio, qui en gardent tous les droits. Le jeu original est disponible sur https://garula.itch.io/the-freak-circus.

Ce dépôt contient seulement le site. La version 3D n'est pas proposée au téléchargement.

## Modifier le site

Aucune installation : `index.html`, `style.css`, `script.js` et `i18n.js`.

- **Liens** : en haut de `script.js`, l'objet `LINKS` (Discord, YouTube, téléchargement). Un lien vide est caché ou affiché « Bientôt ».
- **Textes** : l'anglais est dans `index.html` (attributs `data-t`), les sept autres langues dans `i18n.js`. `?lang=fr` force une langue.
- **Vidéos** : `trailer.mp4` (affiche : `img/miniature.jpg`) et `img/hero-loop.mp4`, la boucle muette de l'ouverture. Sans elle, `img/hero.jpg` s'affiche.

Polices Google Fonts, sous licence SIL Open Font License 1.1 : Alumni Sans, Onest, Dela Gothic One, Noto Serif et Noto Sans (japonais, chinois).
