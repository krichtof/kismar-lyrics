# Le Piano Kismar — paroles

Site des paroles du **Piano Kismar**, spectacle participatif de piano-chant dans les bars.

- Le **public** lit les paroles sur son téléphone, sur le site en ligne ou sur le hotspot Wi-Fi du pianiste.
- Le **pianiste** joue avec un **classeur A4** de feuilles imprimées depuis la page `/imprimer/`, sur lesquelles il note les accords au stylo.
- Chaque chanson a un **numéro fixe** : le public annonce « la 47 ! », et tout le monde la trouve tout de suite.

Le site est construit avec [Jekyll](https://jekyllrb.com) et hébergé sur GitHub Pages (`ines.kismar.net`). Le thème de départ est [Hitchens](https://github.com/patdryburgh/hitchens).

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
- `singer` : le chanteur, écrit **exactement pareil** dans toutes ses chansons, sinon la page « Chanteurs » le compte deux fois.
- Sur la page « Chanteurs », les chanteurs sont triés sur le **dernier mot** de `singer` (« Jacques Brel » à B, « The Beatles » à B, « Les Inconnus » à I). Pour une exception, ajouter `singer_sort` avec le nom de tri voulu (par exemple `singer_sort: Chant populaire` pour *Bellaciao*, ou `singer_sort: Le Forestier` pour Maxime Le Forestier). Il doit être identique dans toutes les chansons de ce chanteur.
- `youtube` (facultatif) : identifiant d'une vidéo YouTube affichée sous les paroles.

### Clés propres au classeur

| Clé | Valeurs | Rôle |
|---|---|---|
| `number` | entier | Numéro fixe de la chanson. **Jamais modifié ni réattribué.** |
| `hidden` | `true` ou absent | Chanson **masquée** : absente des listes, de « Aller au n° » et des URL courtes, mais imprimée dans le classeur et présente dans l'index. Sa page reste accessible si l'on connaît son adresse. |
| `print_columns` | `1`, `2` ou absent | **Facultatif, à ne pas remplir par défaut.** Force le nombre de colonnes à l'impression si le choix automatique ne convient pas. |

### Ajouter une chanson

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

- La page **« Chansons »** liste les chansons par titre. La page **« Chanteurs »** les regroupe par chanteur : le nom du chanteur en intertitre, avec son nom de tri en évidence (« Jacques **Brel** »), puis ses chansons triées par titre.
- Le numéro de chaque chanson apparaît dans les listes (par titre et par interprète) et en haut à droite de sa page.
- Le champ **« n° »** du menu permet d'aller directement à une chanson. Il reste visible pendant qu'on fait défiler les paroles.
- Les **URL courtes** `/47/` mènent à la chanson n° 47. Elles passent par la page `404.html` et le fichier `assets/js/numeros.js`, généré par Jekyll à partir des numéros : il n'y a aucune liste à tenir à la main.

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

Le panneau du haut (non imprimé) permet de choisir : **tout le classeur**, **une plage de numéros** (avec ou sans l'index) ou **la feuille d'index seule**. Il affiche le nombre de feuilles à imprimer, les pochettes concernées, les éventuelles alertes et le tableau de rangement.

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

- Thème Hitchens : licence MIT (`LICENSE.txt`).
- Polices EB Garamond, Fira Sans et Fredoka : SIL Open Font License (`assets/fonts/OFL.txt`, `assets/fonts/OFL-FiraSans.txt`, `assets/fonts/OFL-Fredoka.txt`).
