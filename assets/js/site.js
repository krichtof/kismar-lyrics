// Site public : thème clair/sombre, « Aller au n° », taille des paroles, écran allumé.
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

  // --- Taille des paroles : paliers 0 à 5, 2 par défaut (21 px), retenue pour toutes les chansons ---
  var boutonsTaille = document.querySelectorAll(".taille button");
  var TAILLE_MIN = 0, TAILLE_MAX = 5, TAILLE_DEFAUT = 2;

  function tailleActuelle() {
    var t = parseInt(root.getAttribute("data-taille"), 10);
    return isNaN(t) ? TAILLE_DEFAUT : Math.max(TAILLE_MIN, Math.min(TAILLE_MAX, t));
  }

  function majBoutonsTaille() {
    var t = tailleActuelle();
    Array.prototype.forEach.call(boutonsTaille, function (b) {
      var pas = parseInt(b.getAttribute("data-pas"), 10);
      b.disabled = (pas < 0 && t <= TAILLE_MIN) || (pas > 0 && t >= TAILLE_MAX);
    });
  }

  Array.prototype.forEach.call(boutonsTaille, function (b) {
    b.addEventListener("click", function () {
      var t = tailleActuelle() + parseInt(b.getAttribute("data-pas"), 10);
      t = Math.max(TAILLE_MIN, Math.min(TAILLE_MAX, t));
      root.setAttribute("data-taille", t);
      retenir("kismar-taille", t);
      majBoutonsTaille();
    });
  });
  majBoutonsTaille();

  // --- Écran allumé tant que la page d'une chanson est affichée ---
  // Le verrou tombe quand on change d'onglet : on le redemande au retour.
  if (document.querySelector(".chanson") && "wakeLock" in navigator) {
    var demanderEcranAllume = function () {
      navigator.wakeLock.request("screen").catch(function () {});
    };
    demanderEcranAllume();
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") demanderEcranAllume();
    });
  }
})();
