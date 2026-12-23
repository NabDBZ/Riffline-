# Riffline · Port-Cassette

Jeu de guitare rythmique hors ligne en français et en anglais. Joue en solo, en rythmique ou à la basse sur douze compositions originales ou sur tes propres morceaux.

**[Télécharger les installateurs pour Windows et Mac](https://github.com/NabDBZ/Riffline-/releases/latest)**

![Billie Pop joue au Colisée devant les premiers rangs, sur Chrome en feu](docs/concert.png)

## En concert dans la version 4.6.3

- Retrouve ton personnage, sa tenue et sa guitare au centre de 29 scènes. Quand la foule s’emballe, la caméra se rapproche de l’artiste en gardant les cinq voies visibles.
- En Survie ou en Duel libre, surveille les gestes des 12 boss et joue les notes marquées pour contrer leurs attaques.
- Découvre la saison 1 depuis l’accueil, récupère tes récompenses en une seule fois et personnalise ton artiste dans la Loge.

## Installation

| Plateforme | Installation |
| --- | --- |
| Windows 10 ou 11 x64 | Lance **Riffline-Windows-x64.exe**. Le jeu crée ses raccourcis sur le bureau et dans le menu Démarrer. |
| Mac Intel ou Apple Silicon, macOS 13+ | Ouvre **Riffline-macOS-Universal.dmg** puis glisse le jeu dans **Applications**. |

Une fois le fichier obtenu, l’installation et le jeu fonctionnent sans connexion. Les versions communautaires ne sont pas certifiées par un éditeur Windows ni notarisées par Apple. Le système peut afficher un avertissement ou empêcher l’ouverture. Les archives « Source code » contiennent les sources pour les développeurs.

## Première partie

- Au clavier, joue les cinq couleurs avec **A S D F G** et gratte avec **Espace** ou les flèches haut et bas.
- Sur Mac, branche le récepteur Kramer PC. Sur Windows, appuie sur un bouton de ta guitare compatible Gamepad ou XInput après le lancement. Utilise les réglages pour adapter les touches et les latences à ta configuration.
- Depuis la bibliothèque, choisis **Importer** pour analyser tes fichiers locaux. Garde les originaux à leur emplacement. Les analyses et la progression sont conservées localement. Le retrait d’un titre de la bibliothèque laisse le fichier audio intact.
- Les morceaux commerciaux et les sauvegardes personnelles sont exclus de la distribution. Les effets de foule sont documentés dans [les crédits](game/credits.txt).

## Compiler

Les outils de développement et le réseau servent uniquement à préparer les distributions.

| Cible | Commandes |
| --- | --- |
| Mac avec les outils de développement Apple | `bash scripts/mac.sh` |
| Windows x64 avec Node.js 22 récent et npm | `npm ci`, `npm test`, `npm run windows`, puis `node scripts/smoke-win.cjs` |

Les installateurs sont écrits dans `dist`. Le code du jeu est commun aux deux éditions. Le dossier `mac` contient l’hôte Cocoa/WebKit et le pilote de lecture du récepteur Kramer. Le dossier `win` contient l’hôte Electron qui embarque son moteur, le sélecteur de fichiers et la persistance locale.

La [compilation de publication](.github/workflows/release.yml) construit les deux versions quand le fichier VERSION change sur main. Les tests vérifient les 108 partitions, les 29 scènes, les modèles des sept nouveaux artistes, les attaques des boss, la lecture locale et la manette simulée. Le test du programme Windows ouvre le jeu compilé, charge le catalogue, la foule et le modèle 3D dans un profil provisoire.
