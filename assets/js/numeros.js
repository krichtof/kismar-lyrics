---
# Généré par Jekyll : table des numéros de chansons publiques vers leur URL.
# Sert au champ « Aller au n° » (assets/js/site.js) et aux URL courtes /47/ (404.html).
---
(function () {
  "use strict";

  {% assign visible = site.songs | where_exp: "song", "song.hidden != true" | sort: "number" -%}
  var songs = {
    {%- for song in visible %}
    "{{ song.number }}": {{ song.url | relative_url | jsonify }}{% unless forloop.last %},{% endunless %}
    {%- endfor %}
  };

  // Renvoie l'URL de la chanson n° value, ou null si elle n'existe pas.
  window.kismarSongUrl = function (value) {
    var n = String(value).trim().replace(/^0+(?=\d)/, "");
    if (!/^\d+$/.test(n) || !Object.prototype.hasOwnProperty.call(songs, n)) {
      return null;
    }
    return songs[n];
  };
})();
