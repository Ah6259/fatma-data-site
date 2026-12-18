/* FATMA Research Data: light first screen (common rule: home page <= ~300 KB before the visitor's first gesture).
   The database (donnees.js, about 14 MB) and the application are loaded at the first gesture, or at once when
   the address already points to a page (#coverage, #bank=…). The Excel tool (xlsx) is loaded afterwards. */
(function () {
  "use strict";
  var moi = document.currentScript;
  var scripts = (moi.getAttribute("data-scripts") || "").split(/\s+/).filter(Boolean);
  var xlsx = moi.getAttribute("data-xlsx");
  var GESTES = ["pointerdown", "keydown", "touchstart", "wheel", "scroll", "focusin"];
  var etat = "attente";   // attente -> chargement -> pret | erreur

  function ajouter(src, suite, echec) {
    var s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = suite;
    s.onerror = echec;
    document.body.appendChild(s);
  }

  function message(texte) {
    var p = document.getElementById("chargement");
    if (p) { p.hidden = !texte; p.textContent = texte || ""; }
  }

  function demarrer() {
    if (etat === "chargement" || etat === "pret") return;
    etat = "chargement";
    GESTES.forEach(function (g) { window.removeEventListener(g, demarrer, true); });
    message("Loading the database…");
    var i = 0;
    (function suivant() {
      if (i >= scripts.length) {
        etat = "pret";
        document.body.classList.remove("attente");
        message("");
        if (xlsx && !window.XLSX) ajouter(xlsx, function () {}, function () {});
        return;
      }
      ajouter(scripts[i++], suivant, function () {
        etat = "erreur";
        message("The database could not be loaded. Check your connection, then click « Open the database » again.");
      });
    })();
  }

  window.FATMA_DEMARRER = demarrer;
  var bouton = document.getElementById("ouvrir-base");
  if (bouton) bouton.addEventListener("click", function () {
    if (etat === "erreur") { location.reload(); return; }
    demarrer();
  });
  if (location.hash && location.hash !== "#") { demarrer(); return; }
  window.addEventListener("hashchange", demarrer);
  GESTES.forEach(function (g) { window.addEventListener(g, demarrer, { capture: true, passive: true }); });
})();
