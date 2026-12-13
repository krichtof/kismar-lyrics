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
1. **Socle** : nettoyage de Hitchens, gabarit commun, polices, thèmes clair et sombre, bouton de thème (sections 1, 2 et 8).
2. **Les deux listes** (sections 3 et 4).
3. **La page d'une chanson** (section 5).
4. **« Comment ça marche »** et le pied de page (sections 2 et 6).
5. **« Aller au n° », la page 404 et les URL courtes**, restylés (section 7).
6. **README**, suppression de la maquette (section 10).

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
- **Accessibilité** : viser le RGAA. HTML sémantique, titres hiérarchisés, contrastes suffisants dans les deux thèmes, focus visible, navigation au clavier, lien d'évitement vers le contenu, zones tactiles d'au moins 44 × 44 px, respect de `prefers-reduced-motion`.
- **Ne pas modifier le texte des paroles.**

## 1. Identité visuelle

### Ambiance

**Bal populaire**, et **tout pour la lisibilité**. Les deux rôles sont bien séparés :

- **les paroles** sont réservées à la lisibilité : fond uni, texte très contrasté, grande taille, aucune décoration autour ;
- **le côté bal populaire** va sur tout le reste, c'est-à-dire l'en-tête, les listes et les numéros :
  - des **couleurs de fanions** (rouge, jaune, bleu, vert) en accent, jamais en fond derrière un texte long ;
  - les **numéros dans des pastilles colorées**, façon tickets de tombola : ce sont eux qu'on crie, ils sont joyeux et bien visibles ;
  - une **guirlande de fanions** en haut de page, dessinée en CSS ou en petit SVG intégré ;
  - des **titres en typographie ronde**.

Il n'y a ni logo ni référence imposée : le nom « Le Piano Kismar » est un titre typographique.

### Couleurs

Pas de contrainte imposée. La palette comprend :
- un fond et un texte pour chaque thème, avec un contraste d'au moins **7:1 pour les paroles** (niveau AAA) ;
- quatre couleurs de fanions, déclinées pour chaque thème, avec un contraste d'au moins 4,5:1 pour tout texte posé dessus (les numéros dans les pastilles) ;
- toutes les couleurs en **variables CSS**, définies une fois par thème.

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
  - la guirlande de fanions ;
  - le nom du site (lien vers l'accueil) ;
  - le menu : « Chansons » (`/`), « Interprètes » (`/singers`, adresse inchangée), « Comment ça marche ». La page `/singers` prend aussi le titre « Interprètes » ;
  - le champ **« Aller au n° »**, bien visible : c'est le geste n° 2. Dans cette première version, il reste **collé en haut de l'écran** quand on fait défiler la page, pour enchaîner sur la chanson suivante sans remonter. On réévaluera après usage, car il prend un peu de hauteur sur la page d'une chanson ;
  - le bouton de thème.
- Sur l'**accueil**, l'en-tête est plus large et affiche aussi l'accroche et le lieu de la soirée (`{{ site.accroche }} {{ site.lieu }}`). Sur les autres pages, il est compact, pour laisser la place aux paroles.
- **Pied de page** : une ligne qui dit que le site ne dépose aucun cookie et ne suit personne. Le texte vient de `_data/`.
- Plus de crédit « Hitchens Theme ».

## 3. Liste par titre (`/`)

- Toutes les chansons publiques, triées selon la règle de tri des titres, comme aujourd'hui.
- Chaque ligne : la **pastille du numéro**, le **titre**, l'**interprète**. Toute la ligne est cliquable, avec une grande zone tactile.
- La couleur des pastilles tourne parmi les quatre couleurs de fanions.
- La liste doit se parcourir facilement au pouce, dans la pénombre, à deux.

## 4. Liste par interprète (`/singers`, « Interprètes »)

- Les chansons publiques regroupées par interprète, avec le même ordre qu'aujourd'hui (nom de tri, `singer_sort`), et le nom de tri mis en valeur.
- Sous chaque interprète, ses chansons triées par titre, avec la pastille du numéro, comme dans la liste par titre.

## 5. Page d'une chanson

- En tête : la **pastille du numéro** en grand, le **titre** (Fredoka) et l'**interprète**.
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

Les trois étapes peuvent être mises en forme avec les pastilles du bal populaire.

## 7. « Aller au n° », page 404 et URL courtes

- Le **fonctionnement reste le même** : table des numéros générée par Jekyll (`assets/js/numeros.js`), redirection des URL courtes `/47/` par la page 404, message clair si le numéro n'existe pas.
- Seuls l'apparence et l'emplacement changent : le champ est dans l'en-tête (section 2), avec un clavier numérique sur téléphone.
- La page 404 adopte le nouveau gabarit et propose un lien vers la liste des chansons.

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

Avant de toucher aux gabarits, une **maquette statique de trois écrans**, dans la branche `refonte` :
- la liste par titre ;
- la page d'une chanson, avec de vraies paroles (une chanson longue et une chanson en anglais) ;
- « Comment ça marche ».

Elle utilise les vraies polices et la vraie palette, en **thème clair et sombre**, avec le bouton de thème qui fonctionne. Elle se regarde dans le navigateur et surtout **sur téléphone, si possible dans une pièce sombre**. Le brief est ajusté selon ce qu'elle révèle. Elle est supprimée à la fin (étape 6).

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
- Plus aucune vidéo YouTube ni clé `youtube`.
- Les contrastes sont conformes dans les deux thèmes (7:1 pour les paroles, 4,5:1 ailleurs).
- Aucune requête vers un autre domaine (vérifié dans l'onglet réseau du navigateur), aucun cookie.
- Plus aucun fichier, réglage ou mention du thème Hitchens, ni de la page « À propos ».
- Aucun texte de contenu dans les gabarits : tout vient de `_config.yml`, `_data/` ou du Markdown.
- Le site est vérifié sur téléphone, en clair et en sombre, avec une chanson courte, une chanson longue et une chanson en anglais.
