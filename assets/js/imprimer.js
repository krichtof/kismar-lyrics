// Page /imprimer/ : mesure la mise en page de chaque chanson, calcule le calage
// dans le classeur et prépare les feuilles à imprimer.
//
// Déroulement :
//   1. lire les chansons (modèles <template> générés par Jekyll) ;
//   2. attendre la police embarquée ;
//   3. mesurer chaque vers dans des colonnes aux dimensions réelles (en mm) ;
//   4. choisir la première mise en page qui tient, dans cet ordre :
//        1 colonne sur 1 page ;
//        1 colonne sur 2 pages, en réduisant la police par paliers jusqu'à 14 pt ;
//        2 colonnes sur 2 pages, en réduisant la police par paliers jusqu'à 14 pt ;
//        en dernier recours, 3 pages (1 colonne, puis 2 colonnes) ;
//   5. calculer le calage sur toutes les chansons (pochettes, faces avant/arrière) ;
//   6. construire les pages et le panneau de sélection.
//
// Rien ne dépend de la taille de la fenêtre : les colonnes ont des dimensions fixes en mm.

(function () {
  "use strict";

  var FONT = '"Kismar Fira Sans"';
  var SIZES = [16.5, 16, 15.5, 15, 14.5, 14];        // pt, du plus grand au plus petit
  var INDEX_SIZES = [11, 10.5, 10, 9.5, 9, 8.5, 8];   // pt
  var SAFETY = 2;                                      // px de marge contre les arrondis
  var FIRST_SONG_POCKET = 2;                           // la pochette 1 contient l'index

  // ------------------------------------------------------------------ Outils

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function sum(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) total += list[i];
    return total;
  }

  function faceLabel(face) {
    var pocket = FIRST_SONG_POCKET + Math.floor(face / 2);
    return "P" + pocket + " " + (face % 2 === 0 ? "avant" : "arrière");
  }

  function pocketOf(face) {
    return FIRST_SONG_POCKET + Math.floor(face / 2);
  }

  // Même règle de tri que la numérotation initiale (voir brief) :
  // article retiré en comparant le titre avec ses accents, puis casse, accents
  // et apostrophes ignorés, autres signes comptés comme des espaces.
  function sortKey(title) {
    var t = title.trim().replace(/^(?:(?:le|la|les|un|une|des)\s+|l['’]\s*)/i, "");
    t = t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    return t.replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }

  // ------------------------------------------------------------------ Lecture des chansons

  // Un couplet = un paragraphe ; un vers = une ligne (<br> ou simple retour à la ligne).
  function parseCouplets(template) {
    var couplets = [];
    Array.prototype.forEach.call(template.content.children, function (node) {
      var html = node.tagName === "P" ? node.innerHTML : node.outerHTML;
      var lines = html.split(/<br\s*\/?>|\n/i)
        .map(function (line) { return line.trim(); })
        .filter(function (line) { return line !== ""; });
      if (lines.length) couplets.push(lines);
    });
    return couplets;
  }

  function readSongs(warnings) {
    var songs = [];
    document.querySelectorAll("template.song-source").forEach(function (template) {
      var data = template.dataset;
      var number = parseInt(data.number, 10);
      if (!(number > 0)) {
        warnings.push("« " + data.title + " » n'a pas de numéro : elle est ignorée.");
        return;
      }
      songs.push({
        number: number,
        title: data.title,
        singer: data.singer,
        origine: data.origine || "",
        hidden: data.hidden === "1",
        forcedColumns: data.columns === "1" ? 1 : data.columns === "2" ? 2 : 0,
        couplets: parseCouplets(template)
      });
    });
    songs.sort(function (a, b) { return a.number - b.number; });
    return songs;
  }

  // ------------------------------------------------------------------ Construction des pages

  function buildSongPage(song, kind, columns, size) {
    var page = el("section", "page page--song");
    var head = el("header", "head head--" + kind);

    if (kind === "first") {
      var text = el("div", "head__text");
      text.appendChild(el("div", "head__title", song.title));
      text.appendChild(el("div", "head__singer", song.singer));
      if (song.origine) text.appendChild(el("div", "head__origine", song.origine));
      var side = el("div", "head__side");
      side.appendChild(el("div", "head__number", String(song.number)));
      side.appendChild(el("div", "head__reserved"));
      head.appendChild(text);
      head.appendChild(side);
    } else {
      var small = el("div", "head__text");
      small.appendChild(el("span", "head__title-small", song.title + " "));
      small.appendChild(el("span", "head__suite", "suite"));
      head.appendChild(small);
      head.appendChild(el("div", "head__number head__number--small", String(song.number)));
    }

    var body = el("div", "body body--cols-" + columns);
    body.style.fontSize = size + "pt";
    for (var i = 0; i < columns; i++) body.appendChild(el("div", "col"));

    page.appendChild(head);
    page.appendChild(body);
    return page;
  }

  function buildIndexPage(title, meta, size) {
    var page = el("section", "page page--index");
    var head = el("header", "head head--index");
    head.appendChild(el("div", "head__index-title", title));
    head.appendChild(el("div", "head__index-meta", meta));
    var body = el("div", "body body--cols-2");
    body.style.fontSize = size + "pt";
    body.appendChild(el("div", "col"));
    body.appendChild(el("div", "col"));
    page.appendChild(head);
    page.appendChild(body);
    return page;
  }

  function coupletNode(lines, from, to) {
    var node = el("div", "couplet");
    for (var i = from; i < to; i++) {
      var line = el("div", "line");
      line.innerHTML = lines[i];
      node.appendChild(line);
    }
    return node;
  }

  function indexEntryNode(song) {
    var entry = el("div", "index-entry");
    entry.appendChild(el("span", "index-entry__num", String(song.number)));
    var text = el("span", "index-entry__text");
    text.appendChild(document.createTextNode(song.title + " "));
    text.appendChild(el("span", "index-entry__singer", song.singer));
    entry.appendChild(text);
    return entry;
  }

  // ------------------------------------------------------------------ Mesure

  // Pages témoins dans la zone de mesure : elles donnent la taille réelle des colonnes
  // (hauteur disponible pour les paroles), lue dans la CSS et non recopiée ici.
  function Measurer(container) {
    this.container = container;
    this.probes = {};
    this.cache = {};
    var self = this;
    ["first", "next"].forEach(function (kind) {
      [1, 2].forEach(function (columns) {
        var page = buildSongPage({ title: "", singer: "", number: 0 }, kind, columns, SIZES[0]);
        container.appendChild(page);
        self.probes[kind + columns] = page.querySelector(".col");
      });
    });
    this.indexProbe = buildIndexPage("", "", INDEX_SIZES[0]);
    container.appendChild(this.indexProbe);
  }

  Measurer.prototype.capacity = function (kind, columns) {
    return this.probes[kind + columns].getBoundingClientRect().height;
  };

  Measurer.prototype.indexCapacity = function () {
    return this.indexProbe.querySelector(".col").getBoundingClientRect().height;
  };

  // Hauteur de chaque vers (en px) et écart entre couplets, pour une taille et une largeur de colonne.
  Measurer.prototype.song = function (song, size, columns) {
    var key = song.number + "/" + size + "/" + columns;
    if (this.cache[key]) return this.cache[key];

    var col = this.probes["first" + columns];
    col.parentNode.style.fontSize = size + "pt";
    col.innerHTML = "";

    var nodes = song.couplets.map(function (lines) {
      var node = coupletNode(lines, 0, lines.length);
      col.appendChild(node);
      return node;
    });
    var heights = nodes.map(function (node) {
      return Array.prototype.map.call(node.children, function (line) {
        return line.getBoundingClientRect().height;
      });
    });

    // Écart entre deux couplets, mesuré sur deux couplets témoins.
    var a = coupletNode(["x"], 0, 1);
    var b = coupletNode(["x"], 0, 1);
    col.appendChild(a);
    col.appendChild(b);
    var gap = b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;

    col.innerHTML = "";
    var result = { heights: heights, gap: gap };
    this.cache[key] = result;
    return result;
  };

  Measurer.prototype.indexEntries = function (songs, size) {
    var col = this.indexProbe.querySelector(".col");
    col.parentNode.style.fontSize = size + "pt";
    col.innerHTML = "";
    var heights = songs.map(function (song) {
      var node = indexEntryNode(song);
      col.appendChild(node);
      return node.getBoundingClientRect().height;
    });
    col.innerHTML = "";
    return heights;
  };

  // ------------------------------------------------------------------ Répartition en colonnes

  // Remplit les colonnes dans l'ordre, sans couper un couplet, sauf s'il est à lui seul
  // plus haut qu'une colonne : on le coupe alors entre deux vers.
  // couplets : hauteurs des vers de chaque couplet ; capacities : hauteur de chaque colonne.
  // Renvoie, pour chaque colonne, la liste des morceaux { couplet, from, to }, ou null.
  function fillColumns(couplets, gap, capacities) {
    var columns = capacities.map(function () { return []; });
    var ci = 0;
    var used = 0;

    for (var c = 0; c < couplets.length; c++) {
      var lines = couplets[c];
      var from = 0;

      while (from < lines.length) {
        if (ci >= capacities.length) return null;
        var capacity = capacities[ci] - SAFETY;
        var lead = columns[ci].length ? gap : 0;
        var rest = sum(lines.slice(from));

        // Le reste du couplet tient dans cette colonne.
        if (used + lead + rest <= capacity) {
          columns[ci].push({ couplet: c, from: from, to: lines.length });
          used += lead + rest;
          from = lines.length;
          break;
        }

        // Il tiendrait entier dans la colonne suivante : on passe à la suivante.
        var nextCapacity = ci + 1 < capacities.length ? capacities[ci + 1] - SAFETY : 0;
        if (from === 0 && columns[ci].length && rest <= nextCapacity) {
          ci++;
          used = 0;
          continue;
        }

        // Couplet plus haut qu'une colonne : on le coupe entre deux vers.
        var to = from;
        var height = used + lead;
        while (to < lines.length && height + lines[to] <= capacity) {
          height += lines[to];
          to++;
        }
        if (to === from) {
          if (!columns[ci].length) return null;   // un seul vers plus haut qu'une colonne
          ci++;
          used = 0;
          continue;
        }
        columns[ci].push({ couplet: c, from: from, to: to });
        from = to;
        ci++;
        used = 0;
      }
    }
    return columns;
  }

  // Mises en page à essayer, dans l'ordre de préférence. Les vers étant longs, deux
  // colonnes font beaucoup passer à la ligne : on réduit d'abord la police sur une colonne.
  function candidates(song) {
    var list = [];
    function add(columns, pages) {
      SIZES.forEach(function (size) { list.push({ size: size, columns: columns, pages: pages }); });
    }
    if (song.forcedColumns === 1) {
      add(1, 1); add(1, 2); add(1, 3);
    } else if (song.forcedColumns === 2) {
      add(2, 1); add(2, 2); add(2, 3);
    } else {
      list.push({ size: SIZES[0], columns: 1, pages: 1 });
      add(1, 2); add(2, 2); add(1, 3); add(2, 3);
    }
    return list;
  }

  function capacitiesFor(measurer, option) {
    var caps = [];
    for (var p = 0; p < option.pages; p++) {
      var capacity = measurer.capacity(p === 0 ? "first" : "next", option.columns);
      for (var c = 0; c < option.columns; c++) caps.push(capacity);
    }
    return caps;
  }

  function layoutSong(measurer, song) {
    var options = candidates(song);
    for (var i = 0; i < options.length; i++) {
      var option = options[i];
      var m = measurer.song(song, option.size, option.columns);
      var columns = fillColumns(m.heights, m.gap, capacitiesFor(measurer, option));
      if (columns) return { size: option.size, columns: option.columns, pages: option.pages, parts: columns, overflow: false };
    }
    // Rien ne tient : dernière option, la dernière colonne déborde.
    var last = options[options.length - 1];
    var lm = measurer.song(song, last.size, last.columns);
    var caps = capacitiesFor(measurer, last);
    caps[caps.length - 1] = Infinity;
    return { size: last.size, columns: last.columns, pages: last.pages,
             parts: fillColumns(lm.heights, lm.gap, caps), overflow: true };
  }

  function layoutIndex(measurer, songs) {
    var capacity = measurer.indexCapacity();
    for (var i = 0; i < INDEX_SIZES.length; i++) {
      var size = INDEX_SIZES[i];
      var heights = measurer.indexEntries(songs, size).map(function (h) { return [h]; });
      var parts = fillColumns(heights, 0, [capacity, capacity]);
      if (parts) return { size: size, parts: parts, overflow: false };
    }
    var minSize = INDEX_SIZES[INDEX_SIZES.length - 1];
    var lastHeights = measurer.indexEntries(songs, minSize).map(function (h) { return [h]; });
    return { size: minSize, parts: fillColumns(lastHeights, 0, [capacity, Infinity]), overflow: true };
  }

  // ------------------------------------------------------------------ Calage

  // Une chanson de 2 pages ou plus commence sur une face arrière (à gauche), pour que
  // ses deux premières pages soient en face à face ; si la face disponible est une face
  // avant, elle reste vide. Une 3e page se trouve au verso (on tourne une fois).
  // Calculé sur toutes les chansons.
  function placeSongs(songs) {
    var face = 0;
    songs.forEach(function (song) {
      song.blankFace = null;
      if (song.layout.pages >= 2 && face % 2 === 0) {
        song.blankFace = face;
        face++;
      }
      song.faces = [];
      for (var p = 0; p < song.layout.pages; p++) song.faces.push(face++);
    });
    return face;   // nombre de faces utilisées (vides comprises)
  }

  // ------------------------------------------------------------------ Rendu

  function renderSongPages(song) {
    var layout = song.layout;
    var pages = [];
    for (var p = 0; p < layout.pages; p++) {
      var page = buildSongPage(song, p === 0 ? "first" : "next", layout.columns, layout.size);
      var cols = page.querySelectorAll(".col");
      for (var c = 0; c < layout.columns; c++) {
        (layout.parts[p * layout.columns + c] || []).forEach(function (part) {
          cols[c].appendChild(coupletNode(song.couplets[part.couplet], part.from, part.to));
        });
      }
      pages.push(page);
    }
    return pages;
  }

  function renderIndexPage(title, meta, list, layout) {
    var page = buildIndexPage(title, meta, layout.size);
    var cols = page.querySelectorAll(".col");
    layout.parts.forEach(function (column, c) {
      column.forEach(function (part) { cols[c].appendChild(indexEntryNode(list[part.couplet])); });
    });
    return page;
  }

  function overflowing(page) {
    return Array.prototype.some.call(page.querySelectorAll(".col, .head"), function (box) {
      return box.scrollHeight > box.clientHeight + 1;
    });
  }

  function layoutLabel(layout) {
    var text = layout.columns === 2 ? "2 colonnes" : "1 colonne";
    text += " · " + layout.pages + (layout.pages > 1 ? " pages" : " page");
    if (layout.size !== SIZES[0]) text += " · " + String(layout.size).replace(".", ",") + " pt";
    return text;
  }

  // ------------------------------------------------------------------ Programme principal

  function start(warnings) {
    var status = document.getElementById("status");
    var songs = readSongs(warnings);
    var measurer = new Measurer(document.getElementById("measure"));

    // Mise en page de chaque chanson, puis calage sur l'ensemble.
    songs.forEach(function (song) {
      song.layout = layoutSong(measurer, song);
      if (song.layout.pages === 3 && !song.layout.overflow) {
        warnings.push("n° " + song.number + " « " + song.title + " » tient sur 3 pages : on tourne la page avant la dernière.");
      }
      if (song.layout.overflow) {
        warnings.push("n° " + song.number + " « " + song.title + " » ne tient pas en 3 pages, même en 2 colonnes à 14 pt : la fin des paroles est coupée.");
      }
    });
    var totalFaces = placeSongs(songs);
    var totalPockets = totalFaces ? pocketOf(totalFaces - 1) : 1;

    // Index : toutes les chansons numérotées (masquées comprises).
    var byTitle = songs.slice().sort(function (a, b) {
      var ka = sortKey(a.title), kb = sortKey(b.title);
      return ka < kb ? -1 : ka > kb ? 1 : a.number - b.number;
    });
    var byNumber = songs.slice();
    var indexMeta = "Piano Kismar · " + songs.length + " chansons";
    var titleLayout = layoutIndex(measurer, byTitle);
    var numberLayout = layoutIndex(measurer, byNumber);
    if (titleLayout.overflow || numberLayout.overflow) {
      warnings.push("La feuille d'index ne tient pas sur une page par côté, même à 8 pt.");
    }

    // Construction de toutes les pages ; la sélection ne fait que les afficher ou les masquer.
    var container = document.getElementById("pages");
    var entries = [];

    function addPage(page, info) {
      var label = el("div", "page-label", info.label);
      container.appendChild(label);
      container.appendChild(page);
      info.page = page;
      info.labelNode = label;
      entries.push(info);
    }

    addPage(renderIndexPage("Index par titre", indexMeta, byTitle, titleLayout),
            { kind: "index", pocket: 1, label: "Index par titre · P1 avant" });
    addPage(renderIndexPage("Index par numéro", indexMeta, byNumber, numberLayout),
            { kind: "index", pocket: 1, label: "Index par numéro · P1 arrière" });

    songs.forEach(function (song) {
      renderSongPages(song).forEach(function (page, p) {
        var label = "n° " + song.number + " · " + faceLabel(song.faces[p]);
        if (song.layout.pages > 1) label += " · page " + (p + 1);
        if (song.hidden) label += " · masquée";
        addPage(page, { kind: "song", number: song.number, pocket: pocketOf(song.faces[p]), label: label });
      });
    });

    // Vérification après rendu : rien ne doit dépasser de son cadre.
    entries.forEach(function (entry) {
      entry.page.classList.add("is-selected");
    });
    entries.forEach(function (entry) {
      if (overflowing(entry.page)) {
        warnings.push("Débordement sur la page « " + entry.label + " » : vérifiez l'aperçu.");
      }
    });

    setupPanel(songs, entries, totalPockets, warnings);
    status.textContent = songs.length + " chansons mises en page · classeur de " + totalPockets + " pochettes.";
  }

  // ------------------------------------------------------------------ Panneau

  // « 12, 13 ; 23 50-56 » → { numbers: {12: true, 13: true, 23: true, 50: true, …}, bad: [] }
  function parseList(text) {
    var numbers = {};
    var bad = [];
    text.split(/[\s,;]+/).forEach(function (part) {
      if (!part) return;
      var match = part.match(/^(\d+)(?:[-–](\d+))?$/);
      if (!match) { bad.push(part); return; }
      var a = parseInt(match[1], 10);
      var b = match[2] ? parseInt(match[2], 10) : a;
      if (a > b) { var swap = a; a = b; b = swap; }
      for (var n = a; n <= b && n - a < 1000; n++) numbers[n] = true;
    });
    return { numbers: numbers, bad: bad };
  }

  function setupPanel(songs, entries, totalPockets, warnings) {
    var form = document.getElementById("selection");
    var fromInput = document.getElementById("range-from");
    var toInput = document.getElementById("range-to");
    var withIndex = document.getElementById("range-index");
    var listInput = document.getElementById("list-numbers");
    var recap = document.getElementById("recap");
    var printButton = document.getElementById("print");
    var placement = document.getElementById("placement");
    var warningList = document.getElementById("warnings");

    var first = songs.length ? songs[0].number : 1;
    var last = songs.length ? songs[songs.length - 1].number : 1;
    fromInput.value = first;
    toInput.value = last;

    warningList.innerHTML = "";
    warnings.forEach(function (text) { warningList.appendChild(el("li", null, text)); });

    var known = {};
    songs.forEach(function (song) { known[song.number] = true; });

    // Saisir un numéro coche le choix correspondant (plage ou liste).
    form.querySelectorAll(".range-options").forEach(function (box) {
      box.addEventListener("focusin", function () {
        form.querySelector('input[name="mode"][value="' + box.dataset.mode + '"]').checked = true;
        update();
      });
    });

    function update() {
      var mode = form.querySelector('input[name="mode"]:checked').value;
      var from = parseInt(fromInput.value, 10);
      var to = parseInt(toInput.value, 10);
      if (from > to) { var swap = from; from = to; to = swap; }
      var list = parseList(listInput.value);
      var unknown = Object.keys(list.numbers).filter(function (n) { return !known[n]; });

      function songSelected(number) {
        if (mode === "all") return true;
        if (mode === "index") return false;
        if (mode === "list") return list.numbers[number] === true;
        return number >= from && number <= to;
      }

      function selected(entry) {
        if (mode === "all") return true;
        if (mode === "index") return entry.kind === "index";
        if (entry.kind === "index") return withIndex.checked;
        return songSelected(entry.number);
      }

      var count = 0;
      var pockets = [];
      entries.forEach(function (entry) {
        var on = selected(entry);
        entry.page.classList.toggle("is-selected", on);
        entry.labelNode.classList.toggle("is-selected", on);
        if (on) {
          count++;
          pockets.push(entry.pocket);
        }
      });

      var rangeInvalid = mode === "range" && (isNaN(from) || isNaN(to));
      var listEmpty = mode === "list" && !list.bad.length && !Object.keys(list.numbers).length;
      if (rangeInvalid) {
        recap.textContent = "Indiquez les deux numéros de la plage.";
        printButton.disabled = true;
      } else if (mode === "list" && list.bad.length) {
        recap.textContent = "Je ne comprends pas : « " + list.bad.join(" », « ") + " ». Séparez les numéros par des virgules.";
        printButton.disabled = true;
      } else if (listEmpty) {
        recap.textContent = "Indiquez au moins un numéro.";
        printButton.disabled = true;
      } else if (!count) {
        recap.textContent = mode === "list" ? "Aucune chanson avec ces numéros." : "Aucune chanson dans cette plage.";
        printButton.disabled = true;
      } else {
        var low = Math.min.apply(null, pockets);
        var high = Math.max.apply(null, pockets);
        var where = low === high ? "pochette P" + low : "pochettes P" + low + " à P" + high;
        recap.textContent = count + (count > 1 ? " feuilles à imprimer" : " feuille à imprimer") +
          " (une face chacune) · " + where + " · classeur complet : " + totalPockets + " pochettes.";
        if (mode === "list" && unknown.length) {
          recap.textContent += " Aucune chanson pour " + (unknown.length > 1 ? "les n° " : "le n° ") + unknown.join(", ") + ".";
        }
        printButton.disabled = false;
      }

      // Tableau de rangement pour les chansons sélectionnées.
      placement.innerHTML = "";
      songs.forEach(function (song) {
        if (!songSelected(song.number)) return;
        var row = el("tr");
        row.appendChild(el("td", "num", String(song.number)));
        var name = el("td", null, song.title + " ");
        if (song.hidden) name.appendChild(el("span", "tag", "masquée"));
        row.appendChild(name);
        row.appendChild(el("td", null, layoutLabel(song.layout)));
        var where = song.faces.map(faceLabel).join(" + ");
        if (song.blankFace !== null) where += " (" + faceLabel(song.blankFace) + " vide)";
        row.appendChild(el("td", null, where));
        placement.appendChild(row);
      });
    }

    form.addEventListener("change", update);
    form.addEventListener("input", update);
    printButton.addEventListener("click", function () { window.print(); });
    update();
  }

  // ------------------------------------------------------------------ Démarrage

  function fontsLoaded() {
    var loads = ["400", "700"].map(function (weight) {
      return document.fonts.load(weight + " 16pt " + FONT);
    });
    return Promise.all(loads).then(function () { return document.fonts.ready; });
  }

  fontsLoaded().then(function () {
    var warnings = [];
    if (!document.fonts.check("400 16pt " + FONT) || !document.fonts.check("700 16pt " + FONT)) {
      warnings.push("La police Fira Sans n'a pas pu être chargée : les mesures seront fausses.");
    }
    start(warnings);
  }).catch(function (error) {
    document.getElementById("status").textContent = "Erreur pendant la mise en page : " + error.message;
    throw error;
  });
})();
