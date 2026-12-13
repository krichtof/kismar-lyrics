# Brief — kismar-lyrics : refonte de l'interface publique

Repo : https://github.com/krichtof/kismar-lyrics (Jekyll, hébergé sur GitHub Pages)

## Contexte

Le site sert au spectacle participatif **Piano Kismar** : du piano-chant dans les bars. Chaque date a son propre site, sur un domaine dédié (par exemple `ines.kismar.net`), réglé dans `_config.yml` (`domaine`, `accroche`, `lieu`).

Le site sert **uniquement au public**. Le pianiste joue avec un classeur imprimé (voir `brief-classeur.md`) et n'utilise pas le site pendant la soirée.

Conditions d'utilisation :
- dans un **bar, en soirée**, avec une lumière qui varie beaucoup selon les lieux ;
- sur **téléphone**, souvent **partagé à deux** : on lit les paroles à bout de bras, à deux, en chantant ;
- surtout sur le **site en ligne**, parfois sur le hotspot Wi-Fi du pianiste (une vingtaine de connexions, sans problème) ;
- **c'est le public qui choisit** les chansons et qui annonce leur numéro au pianiste (« La 47 ! »).

Les trois gestes essentiels du site sont donc :
1. **choisir** une chanson en parcourant les listes, par titre ou par interprète ;
2. **retrouver** en un geste une chanson annoncée par quelqu'un d'autre, grâce à son numéro ;
3. **lire** les paroles, à deux, en chantant.

Le site actuel fonctionne bien ; cette refonte porte sur l'apparence et l'identité, en repartant de zéro. Elle remplace le thème Hitchens par un thème fait sur mesure.

## Périmètre

**Refait entièrement** : l'interface publique, c'est-à-dire les gabarits, le CSS, les polices, la navigation, la mise en page des listes, des chansons et des pages annexes.

**Gardé tel quel** :
- les contenus : `_songs/` (paroles et front matter), `_data/` ;
- les adresses actuelles des chansons, la numérotation, les URL courtes `/47/` et le comportement de « Aller au n° » ;
- les chansons masquées (`hidden: true`) : absentes des listes et de « Aller au n° », comme aujourd'hui ;
- la règle de tri des titres (`_includes/title-sort-key.html`) et le regroupement par interprète (avec `singer_sort`) ;
- l'attribut `lang` des chansons en anglais ;
- les pages `/imprimer/`, `/affiche/` et `/flyers/`, avec leurs propres styles : on n'y touche pas ;
- les scripts `lancer-kismar.sh`, `arreter-kismar.sh`, `qrcode.sh` et `scripts/check_numbers.rb`.

**Supprimé** : la page « À propos » et tout ce qui reste du thème Hitchens (voir l'étape 1).

## Découpage en étapes

Le travail se fait sur la branche **`refonte`** : GitHub Pages ne publie que `master`, donc le site en ligne ne bouge pas pendant les travaux. Chaque étape est vérifiée et commitée avant de passer à la suivante.

0. **Maquette** de trois écrans, à valider avant tout le reste (section 9).
1. **Socle** : nettoyage de Hitchens, gabarit commun (guirlande, clavier, barre « Aller au n° »), polices, thèmes clair et sombre, bouton de thème, include des notes (sections 1, 2 et 8).
2. **Les deux listes** (sections 3 et 4).
3. **La page d'une chanson** (section 5).
4. **« Comment ça marche »** et le pied de page (sections 2 et 6).
5. **« Aller au n° », la page 404 et les URL courtes**, restylés (section 7).
6. **README**, suppression de la maquette : dossier `maquette/`, `_layouts/maquette.html` et `_includes/maquette-note.html` (sections 9 et 10).

La branche est fusionnée dans `master` quand tout est validé, de préférence entre deux dates. Aucune date n'est imposée.

## Contraintes générales

- **GitHub Pages en build classique** : aucun plugin Jekyll maison, seulement ceux qu'autorise GitHub Pages. Le site doit aussi se construire avec `bundle exec jekyll serve` en local et sur le hotspot.
- **CSS pur**, sans Sass, pour le nouveau thème. Les feuilles existantes de `/imprimer/`, `/affiche/` et `/flyers/` restent en SCSS.
- **JavaScript minimal**, sans dépendance. Le site doit **fonctionner sans JavaScript** : listes, chansons et « Comment ça marche » sont entièrement utilisables. Ce qui dépend du JS (« Aller au n° », URL courtes, bouton de thème, taille du texte, écran allumé) est une amélioration : sans JS, ces commandes ne sont pas affichées, le thème suit le réglage du téléphone et le texte garde sa taille par défaut.
- **Pages légères** : une ou deux polices au maximum, aucune image lourde. Objectif : moins de 20 Ko de CSS, moins de 5 Ko de JS par page, polices comprises sous 100 Ko au total. La décoration est en CSS ou en petit SVG.
- **Aucune ressource externe** : ni CDN, ni police distante, ni contenu intégré d'un autre site. Le site doit fonctionner hors ligne sur le hotspot.
- **Zéro cookie, zéro traceur**, et le site le dit (section 2). Seul `localStorage` sert à retenir le choix du thème et la taille du texte, sans rien envoyer.
- **Contenus en Markdown ou en YAML** : aucun texte de contenu dans les gabarits. Les libellés de l'interface (menu, « Aller au n° », messages, pied de page) vont dans `_data/`. Les messages affichés par le JavaScript y sont lus aussi (par exemple via un attribut `data-` rempli par Jekyll).
- **Le site tutoie le public**, partout.
- **Français uniquement** pour l'interface (les paroles en anglais gardent `lang="en"`).
- **Typographie française** dans tous les textes de l'interface et des pages (YAML, Markdown, messages du JavaScript) : espace fine insécable avant `: ; ! ?` et `»`, après `«` ; « n° » collé à son numéro par une espace insécable ; apostrophe typographique `’`.
- **Accessibilité** : viser le RGAA. HTML sémantique, titres hiérarchisés, contrastes suffisants dans les deux thèmes, focus visible, navigation au clavier, lien d'évitement vers le contenu, zones tactiles d'au moins 44 × 44 px, respect de `prefers-reduced-motion`.
- **Ne pas modifier le texte des paroles.**

## 1. Identité visuelle

### Ambiance

**Bal populaire, piano**, et **tout pour la lisibilité**. Les rôles sont bien séparés :

- **les paroles** sont réservées à la lisibilité : fond uni, texte très contrasté, grande taille, aucune décoration autour ;
- **l'identité** va sur tout le reste, c'est-à-dire l'en-tête, les listes et les numéros, avec trois motifs, et seulement ceux-là :
  - une **guirlande de fanions** en haut de chaque page : le bal populaire ;
  - un **clavier de piano** qui sert de socle à l'en-tête : le piano (section 2) ;
  - les **numéros en notes de musique** colorées : ce sont eux qu'on crie, ils sont joyeux et bien visibles (voir ci-dessous) ;
- des **titres en typographie ronde** (Fredoka) ;
- des **couleurs de fanions** (rouge, jaune, bleu, vert) en accent, jamais en fond derrière un texte long.

Il n'y a ni logo ni référence imposée : le nom « Le Piano Kismar » est un titre typographique.

Pistes essayées dans la maquette et écartées, pour ne pas y revenir :
- les numéros en **tickets de tombola** : festifs, mais peu homogènes avec le clavier ;
- les numéros en **touches de piano** : trop sages, et on perdait les aplats de couleur qui distinguent les numéros.

### Numéros en notes de musique

- Chaque numéro est une **note de musique** en SVG : une tête ovale penchée, remplie de la couleur du numéro, avec le **chiffre dans la tête**, et une hampe fine à droite.
- **La valeur de la note dépend du numéro** (numéro modulo 3) : noire, croche ou double croche. Les crochets sont dessinés en courbes.
- **La couleur dépend du numéro** (numéro modulo 4) : rouge, jaune, bleu ou vert.
- Une chanson garde donc **toujours la même note et la même couleur**, dans les listes et sur sa page. La liste prend l'allure d'une petite partition.
- Le dessin est fait par un include (`_includes/note.html`, paramètres : numéro, taille), repris de `_includes/maquette-note.html`.
- Deux tailles :
  - **dans les listes** : environ 40 px de large, chiffre d'environ 18 px ;
  - **en grand** (tête de chanson, étapes de « Comment ça marche ») : environ 60 px de large, chiffre d'environ 27 px.
- Le chiffre doit rester **très lisible** : c'est le numéro qu'on crie. On ne réduit pas la note au point de réduire le chiffre sous ces tailles.
- Les numéros à deux chiffres tiennent dans la tête. À partir de 100 chansons, il faudra élargir un peu la tête de la note.
- **Accessibilité** : le SVG est décoratif (`aria-hidden="true"`), et le numéro est donné en texte masqué visuellement (« n° 47 »).

### Couleurs

Palette validée dans la maquette, en **variables CSS** définies une fois par thème :

| Rôle | Clair | Sombre |
|---|---|---|
| Fond | `#ffffff` | `#141833` (nuit bleue) |
| Encre (texte, paroles) | `#1b2147` (bleu nuit d'imprimerie) | `#f3f1ea` |
| Encre douce (interprètes) | `#4a5175` | `#b9bdd6` |
| Filets | `#dfe2ec` | `#2c3258` |
| Rouge | `#c8261c` | `#ff7a6b` |
| Jaune | `#f5b800` | `#ffd23f` |
| Bleu | `#2459c9` | `#82adff` |
| Vert | `#17773f` | `#5ed38f` |
| Chiffre dans une note | blanc (bleu nuit sur le jaune) | `#141833` |
| Touches blanches du clavier | `#ffffff` | `#f3f1ea` |
| Touches noires du clavier | `#1b2147` | `#141833` |

Contrastes mesurés : paroles 15,5:1 en clair et 15,4:1 en sombre, interprètes 7,7:1 et 9,4:1, chiffres dans les notes entre 5,6:1 et 12:1. Les contrastes restent d'au moins **7:1 pour les paroles** et **4,5:1** pour tout autre texte.

### Polices

Hébergées dans `assets/fonts/`, au format `woff2`, sous-ensemble latin, avec leur licence OFL :
- **Fredoka** (déjà présente, graisses 500 et 600) : titres, nom du site, numéros ;
- **Atkinson Hyperlegible** (graisses 400 et 700) : paroles, listes, textes. Elle distingue nettement `l`, `I` et `1`, `0` et `O`, ce qui compte pour lire dans la pénombre et pour les numéros.

Utiliser `font-display: swap` et une pile de secours système.

### Thèmes clair et sombre

- Par défaut, le site **suit le réglage du téléphone** (`prefers-color-scheme`).
- Un **bouton clair/sombre** discret, dans l'en-tête, permet de changer. Le choix est retenu dans `localStorage` et appliqué avant l'affichage de la page, pour éviter un flash du mauvais thème.
- Sans JavaScript, le bouton n'est pas affiché et le site suit le réglage du téléphone.
- Les deux thèmes sont **pensés dès le départ**, pas l'un déduit de l'autre. En sombre, les fanions évoquent des guirlandes lumineuses dans la nuit.

## 2. Gabarit commun

- **En-tête** de toutes les pages publiques :
  - la **guirlande de fanions**, en SVG intégré à la page (un feston de cinq fanions répété sur toute la largeur), avec les quatre couleurs ;
  - le nom du site (lien vers l'accueil) ;
  - le menu : « Chansons » (`/`), « Interprètes » (`/singers`, adresse inchangée), « Comment ça marche ». La page `/singers` prend aussi le titre « Interprètes » ;
  - le champ **« Aller au n° »**, bien visible : c'est le geste n° 2. Dans cette première version, il reste **collé en haut de l'écran** quand on fait défiler la page, pour enchaîner sur la chanson suivante sans remonter. On réévaluera après usage, car il prend un peu de hauteur sur la page d'une chanson ;
  - le bouton de thème ;
  - entre le menu et la barre « Aller au n° », un **clavier de piano** sur toute la largeur, socle de l'en-tête (voir ci-dessous).
- Sur l'**accueil**, l'en-tête est plus large et affiche aussi l'accroche et le lieu de la soirée (`{{ site.accroche }} {{ site.lieu }}`). Sur les autres pages, il est compact, pour laisser la place aux paroles.
- **Le clavier** :
  - un **vrai clavier** : une octave dessinée en SVG (7 touches blanches, touches noires groupées par 2 et par 3) et répétée sur toute la largeur. Un clavier faux se remarquerait tout de suite ;
  - un **filet rouge** au-dessus des touches, comme le feutre posé au-dessus du clavier d'un piano ;
  - environ **42 px de haut sur l'accueil**, **24 px sur les autres pages** (touches un peu tassées en hauteur), pour laisser la place aux paroles ;
  - **sur téléphone**, il va d'un bord à l'autre de l'écran ; **sur grand écran**, il s'arrête à la largeur de la colonne de contenu, sur un **nombre entier d'octaves** (pas de touche coupée au bout), avec un fin contour à chaque extrémité. La guirlande, elle, reste sur toute la largeur ;
  - en sombre, les touches blanches restent claires : un piano éclairé sur scène ;
  - décoratif (`aria-hidden="true"`), et jamais sur les paroles.
- **Pied de page** : une ligne qui dit que le site ne dépose aucun cookie et ne suit personne. Le texte vient de `_data/`.
- Plus de crédit « Hitchens Theme ».

## 3. Liste par titre (`/`)

- Toutes les chansons publiques, triées selon la règle de tri des titres, comme aujourd'hui.
- Chaque ligne : la **note du numéro**, le **titre**, l'**interprète**. Toute la ligne est cliquable, avec une grande zone tactile.
- La liste doit se parcourir facilement au pouce, dans la pénombre, à deux.

## 4. Liste par interprète (`/singers`, « Interprètes »)

- Les chansons publiques regroupées par interprète, avec le même ordre qu'aujourd'hui (nom de tri, `singer_sort`), et le nom de tri mis en valeur.
- Sous chaque interprète, ses chansons triées par titre, avec la note du numéro, comme dans la liste par titre.

## 5. Page d'une chanson

- En tête : la **note du numéro** en grand, le **titre** (Fredoka) et l'**interprète**.
- Les **paroles** en Atkinson Hyperlegible, grandes (de l'ordre de 20 à 22 px sur téléphone), avec un interligne généreux (environ 1,5), lisibles à deux à bout de bras :
  - les retours à la ligne du Markdown sont conservés ;
  - un espace net sépare les couplets ;
  - un vers trop long passe à la ligne avec un retrait, pour qu'on voie qu'il continue ;
  - largeur de ligne limitée sur grand écran.
- L'attribut `lang="en"` des chansons en anglais est conservé.
- Des boutons **A− / A+** pour régler la taille des paroles, par paliers, entre une taille minimale et une taille maximale raisonnables. Le réglage est retenu dans `localStorage` et s'applique à toutes les chansons. Ils sont discrets, près du titre.
- **L'écran reste allumé** tant que la page d'une chanson est affichée (API Wake Lock), pour que le téléphone ne se mette pas en veille pendant qu'on chante. Le verrou est redemandé quand on revient sur l'onglet. Si le navigateur ne connaît pas cette API, rien ne se passe.
- Un lien de retour vers les listes.
- Aucune décoration autour des paroles.

## 6. Page « Comment ça marche »

Nouvelle page en Markdown, `comment-ca-marche.md`, au tutoiement. Premier jet validé :

> Ce soir, c'est toi qui fais le programme. Le pianiste joue, tout le monde chante.
>
> **1. Choisis une chanson.**
> Parcours la liste par titre ou par interprète. Chaque chanson a un numéro.
>
> **2. Annonce son numéro.**
> Lève la main et crie-le au pianiste : « La 47 ! »
>
> **3. Chante !**
> Tape le numéro dans « Aller au n° » : les paroles s'affichent. Pas besoin de bien chanter, ni de connaître la chanson par cœur. Le plus important, c'est d'y aller franchement.
>
> Pas d'application, pas de compte, rien à installer. Ce site ne dépose aucun cookie et ne te suit pas.

Les trois étapes sont mises en forme avec de grandes notes 1, 2 et 3, comme dans la maquette. Le texte suit la typographie française (espaces insécables, apostrophes `’`).

## 7. « Aller au n° », page 404 et URL courtes

- Le **fonctionnement reste le même** : table des numéros générée par Jekyll (`assets/js/numeros.js`), redirection des URL courtes `/47/` par la page 404, message clair si le numéro n'existe pas.
- Seuls l'apparence et l'emplacement changent : le champ est dans l'en-tête (section 2), avec un clavier numérique sur téléphone.
- La page 404 devient **« Fausse note ! »** :
  - titre « Fausse note ! » ;
  - un dessin de clavier de deux octaves en SVG, dont une touche blanche est rouge ;
  - le texte « Cette page n’existe pas. Si tu as tapé un numéro, vérifie-le dans la liste. » (dans `_data/`) ;
  - un lien « Voir toutes les chansons ».
  Quand une URL courte mène à un numéro qui n'existe pas, le message précise « Il n’y a pas de chanson n° 99. ».

## 8. Nettoyage

Supprimer ce qui vient de Hitchens ou ne sert plus :
- `about.md` ;
- `hitchens-theme.gemspec`, et remplacer `gemspec` dans le `Gemfile` par une dépendance directe à Jekyll ;
- `jekyll-paginate` (plugin, réglages et code de pagination dans les gabarits) ;
- `feed.xml` et `feed.json` (il n'y a pas d'articles) ;
- la **vidéo YouTube** de *Let It Be* : l'include `youtube`, son appel dans le gabarit des chansons et la clé `youtube` de `_songs/let-it-be.md`. C'est un traceur tiers, incompatible avec « zéro traceur » ;
- les includes `disqus-comments`, `google-analytics`, `search`, `post-excerpt`, `post-list-item` et `back-link`, et les réglages correspondants de `_config.yml` (`twitter_username`, `github_username`, `hide_search`…) ;
- les layouts `post` et `page` s'ils ne servent plus, remplacés par les nouveaux gabarits ;
- les partiels Sass du site public (`_sass/` sauf `_imprimer.scss` et `_supports-imprimes.scss`) et `assets/css/main.scss`, remplacés par une feuille en CSS pur ;
- `assets/images/divider.svg`, `screenshot.png`, `CODE_OF_CONDUCT.md`, `.github/ISSUE_TEMPLATE/` ;
- `LICENSE.txt` (licence MIT du thème Hitchens), remplacé par une **licence MIT propre au projet**, au nom de Christophe Robillard. Elle couvre le code et le thème. Les paroles appartiennent à leurs auteurs et ne sont pas couvertes par cette licence : le README le dit clairement ;
- les commentaires d'origine du thème en tête de `_config.yml`.

`favicon.ico` et `assets/images/icon-512.png` sont gardés pour l'instant.

## 9. Maquette (étape 0)

Avant de toucher aux gabarits, une **maquette de trois écrans**, dans la branche `refonte` :
- la liste par titre ;
- la page d'une chanson, avec de vraies paroles (une chanson longue et une chanson en anglais) ;
- « Comment ça marche ».

Elle utilise les vraies polices et la vraie palette, en **thème clair et sombre**, avec le bouton de thème qui fonctionne. Elle se regarde dans le navigateur et surtout **sur téléphone, si possible dans une pièce sombre**. Le brief est ajusté selon ce qu'elle révèle. Elle est supprimée à la fin (étape 6).

**État** : la maquette est faite et sert de **référence visuelle** pour l'implémentation. Elle se trouve dans `maquette/` (pages, `maquette.css`, `maquette.js`), `_layouts/maquette.html` et `_includes/maquette-note.html`, à l'adresse `/maquette/` en local. Elle comprend aussi la page « Fausse note ! » (`/maquette/fausse-note.html`). La feuille `maquette.css` est la base de la future feuille en CSS pur, une fois débarrassée de ce qui ne sert qu'à la maquette.

## 10. Documentation

Mettre à jour le README : retirer la mention du thème Hitchens, indiquer la licence (MIT pour le code, paroles à leurs auteurs), décrire le nouveau thème (fichiers, variables de couleur, polices), et indiquer où se trouvent les textes de l'interface dans `_data/`.

## Critères de validation

- `bundle exec jekyll build` passe sans erreur ni avertissement nouveau.
- `ruby scripts/check_numbers.rb` ne signale aucune erreur.
- Les adresses des chansons, les URL courtes `/47/` et « Aller au n° » fonctionnent comme avant ; les chansons masquées restent absentes des listes et de « Aller au n° ».
- `/imprimer/`, `/affiche/` et `/flyers/` sont inchangées.
- Sans JavaScript : les listes, les chansons et « Comment ça marche » sont utilisables, et le thème suit le réglage du téléphone.
- Le bouton de thème change de thème, le choix est retenu d'une page à l'autre, sans flash au chargement.
- Les boutons A− / A+ changent la taille des paroles, et le réglage est retenu d'une chanson à l'autre.
- Sur la page d'une chanson, l'écran ne se met pas en veille (vérifié sur téléphone).
- Le champ « Aller au n° » reste visible quand on fait défiler la page.
- Le clavier de l'en-tête est un vrai clavier (touches noires par 2 et par 3).
- Une chanson a la même note (valeur et couleur) dans les listes et sur sa page ; les chiffres des notes restent bien lisibles sur téléphone.
- Une adresse inexistante affiche « Fausse note ! ».
- Les textes respectent la typographie française (espaces insécables, apostrophes `’`).
- Plus aucune vidéo YouTube ni clé `youtube`.
- Les contrastes sont conformes dans les deux thèmes (7:1 pour les paroles, 4,5:1 ailleurs).
- Aucune requête vers un autre domaine (vérifié dans l'onglet réseau du navigateur), aucun cookie.
- Plus aucun fichier, réglage ou mention du thème Hitchens, ni de la page « À propos ».
- Aucun texte de contenu dans les gabarits : tout vient de `_config.yml`, `_data/` ou du Markdown.
- Le site est vérifié sur téléphone, en clair et en sombre, avec une chanson courte, une chanson longue et une chanson en anglais.
