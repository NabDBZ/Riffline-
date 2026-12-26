# Riffline 5.2 · Double Trouble

Jeu de guitare rythmique hors ligne en français et en anglais. Joue en solo, en rythmique ou à la basse sur douze compositions originales ou sur tes propres morceaux.

**[Télécharger les installateurs pour Windows et Mac](https://github.com/NabDBZ/Riffline-/releases/latest)**

![Accueil de la saison 1 avec les modes de jeu regroupés sous la carte de Port-Cassette](docs/accueil-52.png)

## Jouer en solo ou à deux

Depuis l’accueil, **Survie 2.0** ouvre la campagne, le Boss Rush, le Duel libre et le défi quotidien. Le bouton Reprendre utilise la sauvegarde existante. En campagne, choisis un des trois titres, équipe tes reliques et compose ta main. Les huit nouvelles reliques forment quatre duos décrits sous **Règles du combat → Reliques**.

**World Tour** propose huit dates, du garage au stade. Chaque salle demande une note sur 100 et un objectif supplémentaire. Les morceaux sans accent ou sans tenue proposent un nombre de frappes à réussir. **Sprint** conserve la tournée rapide de quatre concerts.

- L’accueil regroupe les 18 modes et ateliers dans une seule rangée. Utilise les touches jaune et bleue ou les flèches pour parcourir les cartes. Arcade reste visible à gauche. Depuis la **Bibliothèque**, choisis un morceau puis **Modes & duo** dans Arcade pour retrouver la rangée avec ton titre sélectionné.
- Dans **Double Trouble**, J1 joue le lead et J2 joue la basse. Utilise deux récepteurs compatibles ou les touches `H J K L ;` pour J2. Le clavier de J2 se joue en appuis simples. Chaque joueur doit réussir au moins 50 % de sa partie. Deux frappes à moins de 110 ms l’une de l’autre déclenchent un bonus.
- **Frontman** exploite les repères vocaux disponibles et se rabat sur la mélodie. **Groove Machine** se joue sur les accents de la batterie. Le tutoriel et le Studio donnent accès au guide des dix gestes.
- **Ghost Rival** conserve ta meilleure prise du défi à rôle, niveau et mode de frappe identiques. **Battle of the Bands** se gagne à la majorité des manches. Dans **Memory Jam**, regarde les couleurs et rejoue le motif au passage des repères blancs.
- **Chaos Tour** propose trois manches et des handicaps facultatifs. **Endless Radio** enchaîne les extraits de 42 secondes à partir de 50/100. Utilise Pause pour terminer la série. **One Life** demande un sans-faute pour débloquer l’aura de diamant.
- **Régie → Showtime** permet de prévisualiser douze scènes et de les appliquer en Arcade. Reviens sur Salle pour rétablir les décors classiques. Les effets de combo progressent de 10 à 300 notes.
- **Loge → Loge 3D** présente tes instruments, disques et trophées. De nouvelles salles s’ouvrent jusqu’à 20 victoires. Joue avec Pogo et termine neuf concerts victorieux à 45/100 ou plus pour obtenir ses neuf styles.
- Les replays conservent une vignette, les frappes réussies et les données de score. Le morceau doit rester disponible localement. Les prises sont limitées à 24 et la plus ancienne peut être remplacée avant cette limite selon l’espace disponible.

## Rétro 16 · Cartouche

Choisis **Rétro 16** sur l’accueil. Fais défiler les artistes invités, l’arène et le son avec les touches jaune et bleue. **Start** lance la chanson sélectionnée. Le mode conserve le tempo du morceau, tes réglages de latence et les temps de frappe. Il enregistre ses records séparément.

- Joue sur cinq nouvelles scènes, du Val Pop aux Ruines astrales. Les spectateurs et les bords de la piste prennent les couleurs de chaque lieu.
- Dans **Artistes et styles**, les dix artistes de départ et leurs variantes Pixel 8 sont gratuits. LCD, Tropic, Nocturne et Céleste se débloquent avec les médiators du jeu. Choisis **Mon artiste** pour retrouver ton équipement de la Loge.
- Compare **Studio 16**, **Turbo FM** et **Pocket 8** avec **Son original**. Le jeu traite le son en mémoire et ajoute une voix mélodique sur les notes dont la hauteur est identifiable. Le fichier d’origine reste intact.

### Personnages de Cartouche

Dans la boutique et la Loge, ouvre une fiche avec la touche verte puis change de style avec jaune et bleu, les flèches gauche et droite ou un clic sur le portrait. La touche orange ajoute le style affiché aux favoris. La Loge affiche les styles acquis de chaque artiste. Dans Rétro 16, choisis l’artiste invité puis son style séparément.

Les dix artistes de Rétro 16 sont disponibles en six styles, avec des emplacements séparés pour les chapeaux, les vestes et les chaussures. Les identifiants de collection vont de 157 à 216. L’ordre des artistes est identique pour les six séries.

Les modèles sont déjà dans le jeu. Pour les retravailler, exécute `blender -b --python scripts/blender_cartouche.py` à la racine du projet. Blender produit `build/Cartouche-16.blend` et les maillages de `game/cart-models.js`. Le moteur du jeu se charge de l’animation et du rendu en pixels.

## Régie

![Billie Pop joue au Colisée devant les premiers rangs, sur Chrome en feu](docs/concert.png)

Compare les 29 scènes de concert dans la Régie. Change la salle ou le public avec les frettes jaune et bleue, puis choisis **Appliquer** pour garder tes réglages. Pour les décors encore verrouillés, utilise **Essai en direct** dans la boutique.

Les spectateurs des premiers rangs sont modélisés dans Blender et rendus hors ligne. Pour reconstruire leur planche, lance `blender -b -P scripts/blender_house.py` à la racine du projet. Le jeu embarque déjà le rendu dans `game/audience48.js`. Les versions pixel et les accessoires animés sont dessinés dans `game/auditorium.js`.

## Autres modes de jeu

- Retrouve ton personnage, sa tenue et sa guitare au centre de 29 scènes. Quand la foule s’emballe, la caméra se rapproche de l’artiste en gardant les cinq voies visibles.
- En Survie ou en Duel libre, surveille les gestes des 12 boss et joue les notes marquées pour contrer leurs attaques.
- Découvre la saison 1 depuis l’accueil, récupère tes récompenses en une seule fois et personnalise ton artiste dans la Loge.

## Édition web, Android et iOS

Le même jeu tourne aussi dans un navigateur, sans installation. Elle n’est pas encore hébergée. Pour l’essayer, lance `node scripts/serve.cjs` puis ouvre `http://localhost:5210`. N’importe quel hébergeur de fichiers statiques en HTTPS peut servir le dossier `game`.

- **Téléphone et tablette** : ouvre l’adresse puis ajoute-la à l’écran d’accueil depuis le menu du navigateur. Le jeu se joue à l’horizontale, un doigt par couleur, sans médiator. **Réglages → Boutons tactiles** choisit entre de larges boutons et les zones sur le manche.
- **iPhone et iPad** : le dossier [`ios`](ios/README.md) contient l’application, qui embarque le jeu complet. Elle se construit sur un Mac et s’envoie à TestFlight.
- **Hors ligne** : après une première visite complète, le navigateur garde une copie du jeu. YouTube demande toujours une connexion.
- **Clavier** : **Réglages → Clavier · choisir mes touches** propose quatre dispositions et permet de changer chaque touche, J2 compris. Une touche déjà prise est échangée avec l’autre action.
- **Ajouter un morceau** : un seul écran pour un fichier, un lien YouTube, le lien d’un ami ou des instruments séparés. L’import copie la musique dans le navigateur de l’appareil. Rien n’est envoyé. N’importe que de la musique que tu as le droit d’utiliser.
- **Ta version** : tape le morceau une fois. Le jeu cale tes notes sur les attaques, corrige le retard d’un casque sans fil et peut reprendre tes mesures jusqu’à la fin.
- **Envoyer mes notes** : le lien contient le titre, les notes et quelques repères, jamais le son. Ton ami choisit sa propre copie du même enregistrement et le jeu recale les notes dessus. Une reprise ou un remix est refusé.
- **Instruments séparés** : si tu as les pistes (guitare, basse, batterie…), le jeu écrit chaque partie d’après son instrument et la retire du mix quand tu la rates. Sans mix complet, il l’assemble lui-même. Le jeu ne sépare pas les instruments d’un morceau fini.
- **YouTube** (navigateur seulement, pas dans l’app iPhone) : colle un lien, tape les notes pendant la vidéo, puis joue ta partition ou partage-la. La vidéo passe par le lecteur officiel, reste visible et ne rapporte ni médiators ni expérience. Certaines vidéos interdisent la lecture sur d’autres sites.
- **Spotify** : ses [règles pour développeurs](https://developer.spotify.com/policy) interdisent la création de jeux. Riffline ne l’utilise donc pas.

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

La [compilation de publication](.github/workflows/release.yml) construit les deux versions quand le fichier VERSION change sur main. Les tests vérifient notamment les 108 partitions, les scènes, les modèles des artistes, les combats, le jeu à deux et les styles de la Loge. Le test Windows ouvre le jeu compilé dans un profil provisoire et vérifie le menu, le catalogue, la foule, le rendu 3D et le mode Rétro 16.

## Licence

Les fichiers ajoutés pour l’édition web sont sous [licence MIT](LICENSES/MIT.txt). Le jeu d’origine appartient à NabDBZ, qui autorise cette édition, et n’a pas de licence publique. Le détail est dans [LICENSING.md](LICENSING.md).
