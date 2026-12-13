// Site public : thème clair/sombre et « Aller au n° ».
// Les textes viennent de _data/interface.yml, via les attributs data- du HTML.
// Sans JavaScript, ces commandes sont masquées et le thème suit le téléphone.
(function () {
  "use strict";

  var root = document.documentElement;

  function retenir(cle, valeur) {
    try { localStorage.setItem(cle, valeur); } catch (e) {}
  }

  // --- Thème clair / sombre ---
  var sombreTelephone = window.matchMedia("(prefers-color-scheme: dark)");
  var boutonTheme = document.querySelector(".theme");

  function themeActuel() {
    return root.getAttribute("data-theme") || (sombreTelephone.matches ? "dark" : "light");
  }

  function majBoutonTheme() {
    var cle = themeActuel() === "dark" ? "data-vers-clair" : "data-vers-sombre";
    boutonTheme.setAttribute("aria-label", boutonTheme.getAttribute(cle));
  }

  if (boutonTheme) {
    majBoutonTheme();
    boutonTheme.addEventListener("click", function () {
      var nouveau = themeActuel() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nouveau);
      retenir("kismar-theme", nouveau);
      majBoutonTheme();
    });
    if (sombreTelephone.addEventListener) {
      sombreTelephone.addEventListener("change", majBoutonTheme);
    }
  }

  // --- Aller au n° ---
  var form = document.querySelector(".aller");
  var message = document.querySelector(".aller__message");

  if (form && message) {
    var input = form.querySelector("input");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valeur = input.value.trim().replace(/^0+(?=\d)/, "");
      if (valeur === "") {
        message.textContent = form.getAttribute("data-vide");
        input.focus();
        return;
      }
      if (!/^\d+$/.test(valeur)) {
        message.textContent = form.getAttribute("data-chiffres");
        input.select();
        return;
      }
      var url = window.kismarSongUrl && window.kismarSongUrl(valeur);
      if (url) {
        window.location.href = url;
      } else {
        message.textContent = form.getAttribute("data-inconnu").replace("{n}", valeur);
        input.select();
      }
    });

    input.addEventListener("input", function () {
      message.textContent = "";
    });
  }
})();
