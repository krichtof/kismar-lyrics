// Maquette de la refonte : thème, « Aller au n° », taille des paroles, écran allumé.
(function () {
  "use strict";

  var root = document.documentElement;

  function retenir(cle, valeur) {
    try { localStorage.setItem(cle, valeur); } catch (e) {}
  }

  // --- Thème clair / sombre ---
  var sombreTelephone = window.matchMedia("(prefers-color-scheme: dark)");

  function themeActuel() {
    return root.getAttribute("data-theme") || (sombreTelephone.matches ? "dark" : "light");
  }

  var boutonTheme = document.querySelector(".theme");
  function majBoutonTheme() {
    boutonTheme.setAttribute("aria-label",
      themeActuel() === "dark" ? "Passer en thème clair" : "Passer en thème sombre");
  }
  if (boutonTheme) {
    majBoutonTheme();
    boutonTheme.addEventListener("click", function () {
      var nouveau = themeActuel() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nouveau);
      retenir("kismar-theme", nouveau);
      majBoutonTheme();
    });
    sombreTelephone.addEventListener("change", majBoutonTheme);
  }

  // --- Aller au n° ---
  // Dans la maquette, trois chansons ont leur page refaite ; les autres mènent au site actuel.
  var pagesMaquette = { "1": "aline", "20": "des-que-le-vent-soufflera", "26": "hey-jude" };
  var form = document.querySelector(".aller");
  var message = document.querySelector(".aller__message");
  if (form) {
    var input = form.querySelector("input");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valeur = input.value.trim().replace(/^0+(?=\d)/, "");
      if (valeur === "") {
        message.textContent = "Tape un numéro de chanson.";
        input.focus();
        return;
      }
      if (!/^\d+$/.test(valeur)) {
        message.textContent = "Tape un numéro avec des chiffres uniquement.";
        input.select();
        return;
      }
      var url = window.kismarSongUrl && window.kismarSongUrl(valeur);
      if (!url) {
        message.textContent = "Il n’y a pas de chanson n°\u00a0" + valeur + ".";
        input.select();
        return;
      }
      window.location.href = pagesMaquette[valeur] ? "/maquette/" + pagesMaquette[valeur] + ".html" : url;
    });
    input.addEventListener("input", function () {
      message.textContent = "";
    });
  }

  // --- Taille des paroles : paliers 0 à 5, 2 par défaut ---
  var boutonsTaille = document.querySelectorAll(".taille button");
  function tailleActuelle() {
    var t = parseInt(root.getAttribute("data-taille"), 10);
    return isNaN(t) ? 2 : t;
  }
  function majBoutonsTaille() {
    var t = tailleActuelle();
    Array.prototype.forEach.call(boutonsTaille, function (b) {
      var pas = parseInt(b.getAttribute("data-taille"), 10);
      b.disabled = (pas < 0 && t <= 0) || (pas > 0 && t >= 5);
    });
  }
  Array.prototype.forEach.call(boutonsTaille, function (b) {
    b.addEventListener("click", function () {
      var t = Math.max(0, Math.min(5, tailleActuelle() + parseInt(b.getAttribute("data-taille"), 10)));
      root.setAttribute("data-taille", t);
      retenir("kismar-taille", t);
      majBoutonsTaille();
    });
  });
  majBoutonsTaille();

  // --- Écran allumé sur la page d'une chanson ---
  if (document.querySelector(".chanson") && "wakeLock" in navigator) {
    var demander = function () {
      navigator.wakeLock.request("screen").catch(function () {});
    };
    demander();
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") demander();
    });
  }
})();
