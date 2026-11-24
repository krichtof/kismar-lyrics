---
# Généré par Jekyll : table des numéros de chansons publiques vers leur URL.
# Sert au champ « Aller au n° » et aux URL courtes /47/ (via 404.html).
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
  function songUrl(value) {
    var n = String(value).trim().replace(/^0+(?=\d)/, "");
    if (!/^\d+$/.test(n) || !Object.prototype.hasOwnProperty.call(songs, n)) {
      return null;
    }
    return songs[n];
  }
  window.kismarSongUrl = songUrl;

  function setupForm(form) {
    var input = form.querySelector("input");
    var message = form.querySelector(".goto-number__message");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = input.value.trim();
      if (value === "") {
        message.textContent = "Tapez un numéro de chanson.";
        input.focus();
        return;
      }
      if (!/^\d+$/.test(value)) {
        message.textContent = "Tapez un numéro avec des chiffres uniquement.";
        input.select();
        return;
      }
      var url = songUrl(value);
      if (url) {
        window.location.href = url;
      } else {
        message.textContent = "Il n'y a pas de chanson n° " + value + ".";
        input.select();
      }
    });

    input.addEventListener("input", function () {
      message.textContent = "";
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("form[data-goto-number]"), setupForm);
})();
