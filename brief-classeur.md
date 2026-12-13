# Brief — kismar-lyrics : numérotation des chansons et cahier de paroles imprimable

Repo : https://github.com/krichtof/kismar-lyrics (Jekyll, hébergé sur GitHub Pages)

## Contexte

Le site sert au spectacle participatif **Piano Kismar** (piano-chant dans les bars). Le public lit les paroles sur son téléphone, via le site (en ligne, ou servi en local sur un hotspot wifi par `lancer-kismar.sh`).

Le pianiste, lui, joue avec un **classeur A4 posé sur un pupitre** : des feuilles imprimées glissées dans des pochettes plastique, sur lesquelles il note les accords au stylo.

Pour communiquer avec le public, chaque chanson reçoit un **numéro fixe**. Le public annonce « la 47 ! », et le pianiste comme le public trouvent la chanson immédiatement.

Ce brief couvre :
1. les données (numéro, chansons masquées, mise en page imprimée) ;
2. les changements du site public ;
3. la suppression de la version piano actuelle ;
4. une page `/imprimer/` qui produit les feuilles du classeur et la feuille d'index ;
5. le changement de domaine.

## Découpage en étapes

Le travail est livré en **cinq étapes indépendantes**, dans cet ordre. Chaque étape est vérifiée avant de passer à la suivante.

1. **Nettoyage** : suppression de la version piano, correction des collections dans `_config.yml`, changement de domaine (sections 3 et 5).
2. **Numérotation** : ajout de `number`, remplacement de `published: false` par `hidden: true`, script `check_numbers.rb` (section 1).
3. **Site public** : numéros visibles, « Aller au n° », URL courtes (section 2).
4. **Page `/imprimer/`** : mesure automatique, calage, feuilles de chansons, feuille d'index (section 4).
5. **README** (section 6).

## Contraintes générales

- Le site doit continuer à se construire avec **GitHub Pages en build classique** : pas de plugin Jekyll maison, seulement les plugins autorisés par GitHub Pages.
- Il doit aussi fonctionner **hors ligne**, servi par `bundle exec jekyll serve` sur le hotspot. Pas de CDN ni de ressource externe nécessaire au fonctionnement.
- Le JavaScript reste minimal et sans dépendance.
- Il n'y a qu'une seule source pour les paroles : `_songs/*.md`. Les pages imprimables sont générées à partir des mêmes fichiers.
- Garder le thème actuel (Hitchens) pour le site public. Les styles d'impression vont dans un fichier SCSS dédié (par exemple `_sass/_imprimer.scss`).
- Ne pas modifier le texte des paroles.

## 1. Données (front matter des chansons)

Ajouter à chaque fichier de `_songs/` :

Les clés de front matter sont **en anglais**. Les clés existantes (`title`, `singer`, `singer_name`, `styles`) restent inchangées.

| Clé | Valeurs | Rôle |
|---|---|---|
| `number` | entier | Numéro fixe de la chanson, **jamais modifié ni réattribué**. |
| `hidden` | `true` ou absent | Chanson masquée : absente du site public, mais imprimée (voir plus bas). |
| `print_columns` | `1`, `2` ou absent | **Facultatif, à ne pas remplir par défaut.** Force le nombre de colonnes d'une chanson précise si le choix automatique (section 4) ne convient pas. |

Le nombre de pages et le passage en deux colonnes **ne sont pas saisis à la main** : ils sont mesurés automatiquement à l'impression (section 4).

**Numérotation initiale** : numéroter toutes les chansons actuelles **par ordre alphabétique de titre**, à partir de 1. Les chansons non publiées sont numérotées dès maintenant, comme les autres. Les chansons ajoutées plus tard prennent le numéro suivant.

**Règle de tri alphabétique** (utilisée pour la numérotation initiale et pour l'index par titre) :
1. retirer l'article en début de titre (le, la, les, l', un, une, des), en comparant **le titre tel quel, avec ses accents** ;
2. puis trier en ignorant la casse, les accents et les apostrophes (« J'irai » se trie comme « jirai ») ; les autres signes de ponctuation comptent comme des espaces.

Ainsi, « La Bohème » est classée à B et « Une belle histoire » à B, mais *Dès que le vent soufflera* reste à D (« Dès » n'est pas l'article « des »).

**Chansons masquées** (absentes du site public, mais imprimées) : elles sont aujourd'hui en `published: false`, donc invisibles pour Jekyll et impossibles à imprimer ou à caler. Remplacer partout `published: false` par `hidden: true`. Une chanson masquée :
- n'apparaît pas dans les listes publiques, ni dans « Aller au n° », ni dans les URL courtes, ni dans le sitemap ;
- est numérotée, imprimée dans le classeur, présente dans l'index et prise en compte dans le calage.

Sa page reste générée par Jekyll et accessible si l'on connaît son URL : c'est accepté (« masquée mais trouvable »).

**Retirer définitivement une chanson** : supprimer son fichier. Il n'y a pas de clé dédiée. Son numéro n'est pas réutilisé, puisque le prochain numéro est toujours le plus grand numéro existant + 1.

**Script de contrôle** `scripts/check_numbers.rb` (Ruby, sans gem supplémentaire). Il :
- signale les doublons de `number` et les chansons sans numéro ;
- signale les valeurs invalides de `hidden` et `print_columns`, et tout `published: false` restant ;
- affiche le prochain numéro libre.

## 2. Site public

- Afficher le **numéro bien visible** devant chaque titre, dans les deux listes (par titre `/` et par interprète `/singers`), ainsi que sur la page de chaque chanson.
- Ajouter un champ **« Aller au n° »** en haut des pages de liste et des pages chanson. On tape 47, on arrive sur la chanson 47. Un message clair s'affiche si le numéro n'existe pas.
- Ajouter des **URL courtes `/47/`** qui mènent à la chanson. Elles doivent être générées automatiquement à partir de `number`, sans aucune liste maintenue à la main. Choisir la méthode compatible avec GitHub Pages et le serveur local (par exemple une collection générée, ou un index JSON des numéros vers les URL, exploité par la page 404).
- Ne pas ajouter de rubrique « Nouveautés ».

## 3. Suppression de la version piano

La version `/piano/` n'a plus de raison d'être. Supprimer :
- la collection `_piano/` et sa déclaration dans `_config.yml` ;
- les layouts `song-piano`, `home-piano` et `singers-piano` ;
- les includes `song-list-item-piano` ;
- le dossier `piano/` et `_sass/_piano.scss` (ainsi que son import dans `assets/css/main.scss`) ;
- le lien « version piano » dans le pied de page de `home.html` et toute mention dans `_includes/menu.html` ;
- les champs `tonalite` et `grilles` dans le front matter des chansons qui en ont.

Au passage, vérifier la déclaration des collections dans `_config.yml` : il y a aujourd'hui une collection `songsr` et une collection `songs` avec `relative_directory: "_songsr"`, ce qui semble être un reste de manipulation. Garder uniquement ce qui est nécessaire pour que `_songs/` soit publié comme aujourd'hui, sans changer les URL existantes des chansons.

## 4. Page `/imprimer/`

### Accès

- Une page `/imprimer/` sans lien depuis le menu ni depuis le site public, avec `<meta name="robots" content="noindex">`.
- À l'écran, un panneau d'options (masqué à l'impression) propose :
  - **Tout imprimer** ;
  - **Une plage de numéros** (« du n° … au n° … »), pour imprimer uniquement les nouvelles chansons ;
  - **La feuille d'index seule**.
- Le panneau affiche un **récapitulatif** de la sélection : nombre de feuilles à imprimer, et nombre de pochettes utilisées dans le classeur (total et pour la sélection).
- Le panneau affiche aussi, **à l'écran uniquement**, le calage de chaque chanson de la sélection (par exemple « n° 47 → P12 arrière + P13 avant »), pour aider à ranger les feuilles.
- L'impression se fait avec le bouton « Imprimer » du navigateur (`window.print()`).

### Organisation physique du classeur

- Le classeur est à anneaux. Chaque pochette contient **deux feuilles dos à dos**, chacune imprimée sur une seule face : l'une regarde vers l'avant de la pochette, l'autre vers l'arrière.
- Classeur ouvert, on voit à gauche la **face arrière** de la pochette N et à droite la **face avant** de la pochette N+1.
- **Pochette 1 = l'index** : face avant = index trié par titre, face arrière = index trié par numéro.
- **Les chansons commencent en pochette 2, face avant**, puis se suivent par ordre de numéro, une face après l'autre : P2 avant, P2 arrière, P3 avant, P3 arrière…
- **Règle de calage** : une chanson de 2 pages doit commencer sur une **face arrière** (à gauche), pour que ses deux pages soient en face à face. Si la face disponible est une face avant, on la laisse vide et la chanson commence à la face arrière suivante.
- Les faces laissées vides **ne sont pas imprimées** : rien n'est glissé à cet emplacement (le dos blanc de la feuille d'en face suffit).
- Le calage se calcule **toujours sur l'ensemble des chansons**, de la première à la dernière, y compris les masquées. Ainsi, une plage de numéros affiche exactement le même calage qu'un tirage complet.
- Une chanson tient en 1 ou 2 pages ; en dernier recours, 3 pages (voir la mesure automatique ci-dessous). Une chanson de 3 pages commence aussi sur une face arrière : pages 1 et 2 en face à face, puis on tourne une fois pour la page 3.
- **Rien d'imprimé ne dépend du calage** : ni l'emplacement, ni le côté du numéro, ni les marges. N'importe quelle feuille peut aller sur n'importe quelle face. Ainsi, si une chanson change de taille plus tard, seules ses propres feuilles sont à réimprimer.

### Mise en page d'une feuille de chanson

- Format A4 portrait (`@page { size: A4; }`). Chaque page de chanson est une page imprimée distincte (`break-before: page`).
- Impression en **noir et blanc**, sans fond de couleur. Tous les repères doivent rester lisibles sur une imprimante laser noir et blanc.
- **Marges** : **20 mm à gauche et à droite** (la bande blanche des pochettes est côté anneaux, donc à gauche sur une face avant et à droite sur une face arrière), et environ 12 mm en haut et en bas.
- **En-tête de la page 1** :
  - le **numéro en très gros** (de l'ordre de 36 pt, en gras), **toujours en haut à droite**, quelle que soit la face ;
  - le titre et l'interprète ;
  - **l'en-tête a une hauteur fixe**, avec une ligne réservée et vide sous le numéro. Elle servira plus tard à un repère de « moment du set » (début ou fin de soirée), sans décaler les paroles ni modifier la mise en page des chansons. Ce champ n'existe pas pour l'instant et ne doit pas être créé.
- **En-tête de la page 2** (chansons de 2 pages) : un **en-tête réduit**, avec le numéro en haut à droite (plus petit) et la mention « suite ». La place libérée est rendue aux paroles. C'est ce qui distingue la page 2 de la page 1 : il n'y a pas de pagination « 1/2 / 2/2 ».
- **Paroles** :
  - police **Fira Sans** (embarquée dans `assets/fonts/`), 16,5 pt ;
  - **interligne de 1,8**, pour laisser la place d'écrire les accords au stylo au-dessus des lignes (2,2 faisait passer presque toutes les chansons sur 2 pages ou en 2 colonnes) ;
  - espace net entre les couplets (environ une demi-ligne) ;
  - un vers trop long passe à la ligne avec un retrait ;
  - conserver les retours à la ligne du markdown (les lignes se terminent par deux espaces).
- **Mode deux colonnes** : paroles sur deux colonnes, avec un filet entre elles. Même taille de police et même interligne si possible ; sinon, réduire légèrement, mais pas en dessous de 14 pt.
- **Pas de pied de page** : ni emplacement dans le classeur, ni pagination.
- Pas de tonalité ni de grille d'accords : elles sont écrites à la main.

### Mesure automatique de la mise en page (JavaScript, dans `/imprimer/`)

Jekyll ne peut pas savoir combien de place prend une chanson une fois mise en page. La mesure se fait donc **dans le navigateur, au chargement de `/imprimer/`**, avant l'impression :

1. Chaque page de chanson est rendue dans un cadre aux **dimensions exactes d'une zone imprimable A4** (en mm, avec les mêmes marges et la même CSS à l'écran et à l'impression).
2. Pour chaque chanson, on teste dans cet ordre et on retient la première solution qui tient :
   - 1 colonne sur 1 page, en 16,5 pt ;
   - 1 colonne sur 2 pages, en réduisant la police par paliers jusqu'à 14 pt ;
   - 2 colonnes sur 2 pages, en réduisant la police par paliers jusqu'à 14 pt ;
   - en dernier recours, 3 pages (1 colonne, puis 2 colonnes).
   Les vers étant longs, deux colonnes font beaucoup passer à la ligne : on réduit donc la police sur une colonne avant de passer en deux colonnes.
   Le passage d'une page à l'autre se fait entre deux couplets, jamais au milieu d'un couplet, sauf si un couplet est à lui seul plus long qu'une page. La mesure tient compte de l'en-tête réduit de la page 2.
3. Si `print_columns` est renseigné, il force le nombre de colonnes, et seul le nombre de pages reste calculé.
4. Si une chanson ne tient pas en 3 pages même sur 2 colonnes à 14 pt, un **avertissement bien visible** s'affiche à l'écran. Une chanson de 3 pages est aussi signalée.
5. Le calage (faces vides, emplacements « Pxx avant / arrière » affichés à l'écran) est calculé **après** ces mesures, sur toutes les chansons.

**Stabilité** : les mesures, et donc le calage affiché, doivent être identiques d'une fois sur l'autre.
- La police (Fira Sans, licence OFL) est **embarquée dans le site** (`assets/fonts/fira-sans-latin-*.woff2`), jamais une police système ou distante.
- Attendre le chargement des polices (`document.fonts.ready`) avant de mesurer.
- Pas de dépendance à la taille de la fenêtre : les mesures se font sur les cadres en mm.
- Si Paged.js est utilisé, il doit être embarqué dans le repo, sans CDN. Une solution maison simple est préférable.

**Repères pour tester** (comptage des lignes, lignes vides comprises) :
- environ 26 chansons font 40 lignes ou moins ;
- environ 14 en font entre 41 et 60 ;
- 8 dépassent 60 lignes. Les plus longues (*Dès que le vent soufflera*, *En cloque*, *Le Pieu*, *Dans mon HLM*, *Pas de boogie woogie*) devraient passer automatiquement en 2 colonnes.

Ces repères ont été établis avec les anciennes marges (20 mm à gauche, 12 mm à droite). Avec 20 mm de chaque côté, quelques chansons de plus peuvent passer en 2 colonnes.

### Feuille d'index

- Deux pages : **par titre** (P1 avant) et **par numéro** (P1 arrière).
- Le tri par titre suit la règle de tri alphabétique de la section 1.
- Chaque ligne : numéro, titre, interprète.
- Inclure les chansons masquées.
- Chaque côté doit tenir sur **une seule page** : deux colonnes et une police plus petite (environ 10 à 11 pt), avec un réglage automatique si le répertoire grandit.
- La feuille d'index est à réimprimer à chaque ajout de chansons.

### Optionnel (en dernier, si le reste est terminé)

Une page de couverture « Piano Kismar » au format A4, à glisser dans la poche avant du classeur, et une étiquette de tranche (environ 30 × 300 mm).

## 5. Domaine et textes du lieu

- `CNAME` : remplacer `montpezat.kismar.net` par **`odixverres.kismar.net`**. L'enregistrement DNS (CNAME vers `krichtof.github.io`) est créé à part par Christophe.
- Mettre à jour l'exemple `oasif.kismar.net` dans les commentaires de `lancer-kismar.sh` et `qrcode.sh` avec `odixverres.kismar.net`. Le domaine est passé en argument au script, il n'y a pas d'autre valeur codée en dur.
- Remplacer « Montpezat » par « l'Ô Dix Verres » dans la description de `_config.yml` et dans le `<h2>` de `qrcode.sh`.

## 6. Documentation

Remplacer le README actuel (celui du thème Hitchens) par un README propre au projet, avec :
- **Ajouter une chanson** : créer le fichier dans `_songs/`, lancer `ruby scripts/check_numbers.rb` pour obtenir le prochain numéro, ouvrir `/imprimer/` (la mise en page est calculée toute seule), imprimer la plage concernée et la feuille d'index, puis ranger les feuilles selon le calage affiché à l'écran.
- **Masquer une chanson** (absente du site public mais imprimée) : `hidden: true`.
- **Retirer définitivement une chanson** : supprimer son fichier et enlever ses feuilles du classeur.
- Le sens des clés `number`, `hidden` et `print_columns` (facultatif).
- Conseil : imprimer toujours depuis le même navigateur, pour que le calage affiché reste stable.
- Le principe du classeur (pochettes dos à dos, calage, index en pochette 1), et le fait que rien d'imprimé ne dépend du calage : si une chanson change de taille, seules ses feuilles sont à réimprimer.
- Le lancement du hotspot (`lancer-kismar.sh` / `arreter-kismar.sh`), en reprenant les commentaires existants.

## Critères de validation

- `bundle exec jekyll build` passe sans erreur ni avertissement nouveau.
- `ruby scripts/check_numbers.rb` ne signale aucune erreur.
- Toutes les chansons (publiques et masquées) ont un numéro unique, attribué par ordre alphabétique de titre selon la règle de tri de la section 1 (*Dès que le vent soufflera* classée à D).
- Sur le site public : les numéros sont visibles, « Aller au n° » et `/47/` fonctionnent, et `/piano/` n'existe plus.
- Les chansons masquées n'apparaissent ni dans les listes, ni dans « Aller au n° », ni dans les URL courtes, ni dans le sitemap.
- Sur `/imprimer/`, l'aperçu avant impression (Firefox et Chromium) montre :
  - une chanson par page ;
  - aucune chanson qui dépasse 3 pages, et les chansons de 3 pages signalées ;
  - le numéro toujours en haut à droite, avec un en-tête de hauteur identique sur toutes les pages 1 ;
  - un en-tête réduit avec « suite » sur les pages 2 ;
  - des marges de 20 mm à gauche et à droite ;
  - aucun pied de page ;
  - une feuille d'index qui tient sur deux pages.
- À l'écran, le calage affiché respecte la règle : les chansons de 2 pages commencent sur une face arrière.
- Le calage affiché pour la plage 40 à 48 est identique à celui du tirage complet.
- Recharger la page plusieurs fois, ou changer la taille de la fenêtre, donne exactement le même calage.
- Aucune chanson n'a de champ `pages`. La mise en page est entièrement automatique, et les chansons longues passent seules en 2 colonnes.
- Il ne reste aucun `published: false` : les chansons concernées sont en `hidden: true`, imprimées mais absentes du site public.
- Le récapitulatif affiche le nombre de feuilles et de pochettes.
- Le site fonctionne toujours servi en local par `lancer-kismar.sh`.
