# Le Piano Kismar — paroles

Site des paroles du **Piano Kismar**, spectacle participatif de piano-chant dans les bars.

- Le **public** lit les paroles sur son téléphone, sur le site en ligne ou sur le hotspot Wi-Fi du pianiste.
- Le **pianiste** joue avec un **classeur A4** de feuilles imprimées depuis la page `/imprimer/`, sur lesquelles il note les accords au stylo.
- Chaque chanson a un **numéro fixe** : le public annonce « la 47 ! », et tout le monde la trouve tout de suite.

Le site est construit avec [Jekyll](https://jekyllrb.com) et hébergé sur GitHub Pages, sur un domaine propre à chaque date (voir « Nouvelle date »). Son thème est fait sur mesure (voir « Le thème »).

## Travailler en local

```sh
bundle install
bundle exec jekyll serve
```

Le site est alors sur <http://localhost:4000>, la page d'impression sur <http://localhost:4000/imprimer/>.

## Les chansons

Chaque chanson est un fichier Markdown dans `_songs/`. Les paroles sont la seule source : le site public et les feuilles imprimées sont générés à partir des mêmes fichiers.

```yaml
---
layout: song
title: Les uns contre les autres
number: 48
singer: Michel Berger
styles: pop
---
On dort les uns contre les autres  
On vit les uns avec les autres  

Couplet suivant…
```

- Chaque vers se termine par **deux espaces**, sinon le site public le colle au vers suivant. Les feuilles imprimées, elles, respectent les retours à la ligne dans tous les cas.
- Une ligne vide sépare deux couplets.
- `singer` : l'interprète, écrit **exactement pareil** dans toutes ses chansons, sinon la page « Interprètes » le compte deux fois.
- Sur la page « Interprètes », les interprètes sont triés sur le **dernier mot** de `singer` (« Jacques Brel » à B, « The Beatles » à B, « Les Inconnus » à I). Pour une exception, ajouter `singer_sort` avec le nom de tri voulu (par exemple `singer_sort: Chant populaire` pour *Bellaciao*, ou `singer_sort: Le Forestier` pour Maxime Le Forestier). Il doit être identique dans toutes les chansons de cet interprète.
- `lang: en` pour une chanson en anglais : la langue est indiquée sur ses paroles, pour les lecteurs d'écran.
- `origine` : **facultatif**, pour une reprise ou une adaptation. `singer` reste l'interprète que le public connaît en France, et `origine` dit, en texte libre, d'où vient la chanson (par exemple `origine: "Adaptation française de « City of New Orleans », de Steve Goodman"`). Il s'affiche en petit sous l'interprète, sur la page de la chanson et sur sa première feuille du classeur, mais pas dans les listes ni dans l'index.

### Clés propres au classeur

| Clé | Valeurs | Rôle |
|---|---|---|
| `number` | entier | Numéro fixe de la chanson. **Jamais modifié ni réattribué.** |
| `hidden` | `true` ou absent | Chanson **masquée** : absente des listes, de « Aller au n° » et des URL courtes, mais imprimée dans le classeur et présente dans l'index. Sa page reste accessible si l'on connaît son adresse. |
| `print_columns` | `1`, `2` ou absent | **Facultatif, à ne pas remplir par défaut.** Force le nombre de colonnes à l'impression si le choix automatique ne convient pas. |

### Ajouter une chanson

**Avec le script**, qui va chercher les paroles sur [LRCLIB](https://lrclib.net), une base de paroles ouverte :

```sh
ruby scripts/ajouter_chanson.rb "Le pénitencier" "Johnny Hallyday"
```

Il crée `_songs/le-penitencier.md` avec le prochain numéro libre, l'interprète écrit comme sur le reste du site, la langue devinée (`lang: en` si besoin) et les paroles nettoyées : apostrophes droites, pas de ponctuation en fin de vers sauf `!` et `?`, une majuscule en début de vers, espaces fines insécables en français, deux espaces au bout de chaque vers. Il signale ce qu'il faut relire (un vers qui commence par « A » : faut-il « À » ?, une annotation entre crochets…). Options : `--essai` pour voir le fichier sans l'écrire, `--choix N` quand LRCLIB propose plusieurs versions (la plus complète en premier), `--interprete X` et `--lang en|fr` pour forcer. Il ne commite rien.

Ensuite : relire les paroles, remplir `origine` si c'est une reprise ou une adaptation, puis passer à l'étape 3.

**À la main**, si la chanson n'est pas sur LRCLIB :

1. Créer le fichier dans `_songs/` (nom en minuscules, sans accents, avec des tirets).
2. Lancer `ruby scripts/check_numbers.rb` : le script affiche le **prochain numéro libre**. Le mettre dans `number`.
3. Relancer `ruby scripts/check_numbers.rb` : il ne doit signaler aucune erreur.
4. Ouvrir `/imprimer/`. La mise en page est calculée toute seule.
5. Imprimer **la plage de numéros** des nouvelles chansons, avec la feuille d'index.
6. Ranger les feuilles selon le tableau « Rangement dans le classeur » de la page, et remplacer la feuille d'index.

### Masquer une chanson

Ajouter `hidden: true`. Elle disparaît du site public mais reste dans le classeur.

### Retirer définitivement une chanson

Supprimer son fichier, puis enlever ses feuilles du classeur. Son numéro n'est pas réutilisé (le prochain numéro libre est toujours le plus grand + 1).

### Le script de contrôle

`ruby scripts/check_numbers.rb` (Ruby seul, sans gem) signale :

- les chansons sans numéro ou avec un numéro invalide ;
- les numéros en double ;
- les valeurs invalides de `hidden` et `print_columns` ;
- tout `published: false` restant (à remplacer par `hidden: true`) ;
- les chansons sans `singer`, et tout ancien `singer_name` restant ;
- un même chanteur écrit de deux façons (casse ou accents différents), ou avec des `singer_sort` différents.

Il affiche ensuite le prochain numéro libre. Il sort avec le code 1 s'il trouve une erreur.

## Le site public

Le site sert au public uniquement, souvent sur un téléphone partagé à deux, dans un bar en soirée. Il tutoie le public.

- **Chansons** (`/`) : toutes les chansons, triées par titre. **Interprètes** (`/singers`) : les chansons regroupées par interprète, avec le nom de tri en évidence (« Jacques **Brel** »). **Comment ça marche** (`/comment-ca-marche/`) : les trois étapes pour participer.
- Le numéro de chaque chanson est une **note de musique** colorée, dans les listes et en tête de sa page.
- La barre **« Aller au n° »**, collée en haut de l'écran, mène directement à une chanson. Elle contient aussi le bouton **clair/sombre** : par défaut, le site suit le réglage du téléphone.
- Sur la page d'une chanson, les boutons **A− / A+** règlent la taille des paroles (retenue pour toutes les chansons), et **l'écran reste allumé** tant que la chanson est affichée.
- Les **URL courtes** `/47/` mènent à la chanson n° 47. Elles passent par la page `404.html` et le fichier `assets/js/numeros.js`, généré par Jekyll à partir des numéros : il n'y a aucune liste à tenir à la main. Une adresse inconnue affiche la page **« Fausse note ! »**.
- Sans JavaScript, les listes, les chansons et « Comment ça marche » fonctionnent ; seules la barre et les boutons A− / A+ disparaissent.
- **Zéro cookie, zéro traceur**, et aucune ressource externe : le site fonctionne aussi hors ligne sur le hotspot. Seuls le thème et la taille des paroles choisis sont retenus dans le navigateur (`localStorage`), sans rien envoyer.

## Le thème

Fait sur mesure, sur le principe « bal populaire, piano, et tout pour la lisibilité » : une guirlande de fanions et un clavier de piano dans l'en-tête, les numéros en notes de musique, et des paroles sans aucune décoration. Le détail des choix est dans `brief.md`.

| Où | Quoi |
|---|---|
| `_layouts/default.html` | Gabarit commun : en-tête, barre, pied de page, scripts |
| `_layouts/home.html`, `singers.html`, `song.html`, `page.html` | Liste par titre, liste par interprète, page d'une chanson, page de texte |
| `_includes/entete.html`, `guirlande.html`, `clavier.html`, `barre.html`, `pied.html` | Les morceaux du gabarit commun |
| `_includes/note.html` | Le numéro en note de musique |
| `_includes/song-list-item.html` | Une chanson dans une liste |
| `assets/css/site.css` | La feuille du site, en CSS pur |
| `assets/js/site.js` | Thème, « Aller au n° », taille des paroles, écran allumé |

**Les textes** de l'interface (menu, barre, messages, pied de page, « Fausse note ! ») sont dans `_data/interface.yml` et `_data/menu.yml`, ceux de « Comment ça marche » dans `comment-ca-marche.md`. Aucun texte n'est écrit dans les gabarits. Respecter la typographie française : espace fine insécable avant `: ; ! ?` et `»`, après `«`, et apostrophe `’`.

**Les couleurs** sont des variables CSS en tête de `site.css`, définies une fois pour le thème clair et une fois pour le thème sombre : fond, encre (bleu nuit), encre douce, filets, et les quatre couleurs de fanions (rouge, jaune, bleu, vert).

**Les notes** : la couleur dépend du numéro modulo 4, la valeur (noire, croche, double croche) du numéro modulo 3. Une chanson a donc toujours la même note. À partir de 100 chansons, il faudra élargir un peu la tête des notes dans `note.html`.

**Les polices**, hébergées dans `assets/fonts/` : **Fredoka** pour les titres et les numéros, **Atkinson Hyperlegible** pour les paroles et les listes.

## Le classeur du pianiste

### Principe

- Classeur à anneaux, pochettes plastique. Chaque pochette contient **deux feuilles dos à dos**, imprimées sur une seule face : l'une vers l'avant, l'autre vers l'arrière.
- Classeur ouvert, on voit à gauche la **face arrière** de la pochette N et à droite la **face avant** de la pochette N+1.
- **Pochette 1 = l'index** : face avant triée par titre, face arrière triée par numéro.
- Les chansons commencent en **pochette 2, face avant**, et se suivent par numéro.
- Une chanson de **2 pages ou plus commence sur une face arrière** (à gauche), pour que ses deux premières pages soient en face à face. Si la face disponible est une face avant, elle reste vide. Une 3e page, rare, se trouve au verso : on tourne une fois.

**Rien d'imprimé ne dépend de cet emplacement** : chaque feuille porte seulement son numéro en haut à droite, avec des marges de 20 mm des deux côtés. N'importe quelle feuille peut donc aller sur n'importe quelle face. Si une chanson change de taille, seules ses propres feuilles sont à réimprimer. Les emplacements « P12 arrière », etc. ne sont affichés qu'à l'écran, sur `/imprimer/`, pour aider au rangement.

### La page `/imprimer/`

Elle n'a aucun lien depuis le site et n'est pas indexée par les moteurs de recherche. Au chargement, elle mesure chaque chanson dans le navigateur et choisit la première mise en page qui tient :

1. 1 colonne sur 1 page, en 16,5 pt ;
2. 1 colonne sur 2 pages, en réduisant la police jusqu'à 14 pt si besoin ;
3. 2 colonnes sur 2 pages, en réduisant la police jusqu'à 14 pt si besoin ;
4. en dernier recours, 3 pages.

Le panneau du haut (non imprimé) permet de choisir : **tout le classeur**, **une plage de numéros**, **une liste de numéros** (par exemple « 12, 13, 23, 50-56 », pratique après avoir modifié quelques chansons éparpillées) ou **la feuille d'index seule**. La plage et la liste peuvent être imprimées avec ou sans la feuille d'index. Il affiche le nombre de feuilles à imprimer, les pochettes concernées, les éventuelles alertes et le tableau de rangement.

### Imprimer

- Réglages : **format A4, marges « aucune », échelle 100 %, sans en-têtes ni pieds de page**.
- Imprimez **toujours depuis le même navigateur** : les mesures peuvent varier légèrement d'un navigateur à l'autre, et donc les emplacements affichés.
- Pour faire imprimer en boutique, choisissez « Enregistrer en PDF » avec ces mêmes réglages et apportez le fichier.
- La police d'impression, Fira Sans, est embarquée dans le site (`assets/fonts/`, licence OFL).

## Le hotspot Wi-Fi

Pour jouer dans un bar sans réseau, l'ordinateur du pianiste sert le site sur son propre hotspot Wi-Fi.

```sh
./lancer-kismar.sh <sous-domaine> [ssid] [mot-de-passe] [port-jekyll] [dossier-jekyll]
# exemple :
./lancer-kismar.sh ines.kismar.net PIANO-KISMAR untruclong123 4000 .
```

`lancer-kismar.sh` lance le hotspot Wi-Fi, configure le DNS local (le domaine pointe vers l'ordinateur), démarre Jekyll, redirige le port 80 vers Jekyll et génère les QR codes dans `~/kismar-qrcodes/`. Il demande le mot de passe `sudo` (DNS et redirection de port) et a besoin de `nmcli`, `qrencode`, `bundle` et `iptables`.

```sh
./arreter-kismar.sh [port-jekyll]
```

`arreter-kismar.sh` coupe Jekyll, retire la redirection de port et coupe le hotspot.

## Nouvelle date

La soirée en cours se règle dans `_config.yml` :

```yaml
domaine: ines.kismar.net
accroche: "On chante, on boit, on s'marre"
lieu: "chez Ines" # avec sa préposition
```

L'accroche et le lieu s'affichent en tête du site et sur les supports à imprimer :

- `/affiche/` : l'affiche A4 portrait ;
- `/flyers/` : une planche de 8 flyers A7 à découper, à imprimer en A4 paysage à 100 %.

Les autres textes de ces supports sont dans `_data/supports.yml`.

Après un changement de **domaine**, lancer `./qrcode.sh` (sans argument, besoin de `qrencode` et `ruby`) : il régénère `CNAME` et le QR code `_includes/qrcode.svg`, à commiter tous les deux. Changer seulement le lieu ou l'accroche ne demande rien d'autre qu'un commit.

## Licences

- Le code et le thème du site : licence MIT (`LICENSE.txt`).
- Les **paroles** des chansons (`_songs/`) appartiennent à leurs auteurs et ne sont pas couvertes par cette licence.
- Polices Fredoka, Atkinson Hyperlegible et Fira Sans : SIL Open Font License (`assets/fonts/OFL-Fredoka.txt`, `assets/fonts/OFL-AtkinsonHyperlegible.txt`, `assets/fonts/OFL-FiraSans.txt`).
