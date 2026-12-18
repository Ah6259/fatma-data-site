/* Islamic Finance Research Data: light first screen (common rule: home page <= ~300 KB before the visitor's first gesture).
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
        // a Sector / Country button touched while the data were loading: its click is done now
        if (enAttente) { var b = enAttente; enAttente = null; b.click(); }
        if (xlsx && !window.XLSX) ajouter(xlsx, function () {}, function () {});
        return;
      }
      ajouter(scripts[i++], suivant, function () {
        etat = "erreur";
        message("The database could not be loaded. Check your connection, then click « Open the database » again.");
      });
    })();
  }

  // round « Share » button of the header (same as the other Clicvia sites): phone share sheet, else WhatsApp
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".partager");
    if (!b) return;
    var url = location.href.split("#")[0], titre = document.title;
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: "/fatma-data-site/bouton/partage", title: "Share", event: true });
    if (navigator.share) { navigator.share({ title: titre, url: url }).catch(function () {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(titre + " " + url), "_blank", "noopener");
  });

  // the filter buttons are shown before the data load (Ahmed, 18/12/2026): a touch made too early is kept, never lost
  // (telephone check: the first touch on « Sector » did nothing while the database was loading)
  var enAttente = null;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".filtre-bouton");
    if (b && etat !== "pret") { enAttente = b; message("Loading the database…"); }
  });

  function montrer(id) {
    var cible = document.getElementById(id);
    if (cible && window.IFRD_OUVRIR) window.IFRD_OUVRIR(id);
    if (cible && !cible.hidden) { try { cible.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { cible.scrollIntoView(); } }
  }

  // a menu link to the part already in the address (#coverage clicked twice) changes nothing for the browser:
  // the part is shown again (cliquer_tout, 18/12/2026: « Coverage » click without effect)
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1 && a.getAttribute("href") === location.hash) montrer(location.hash.slice(1));
  });

  window.IFRD_DEMARRER = demarrer;
  var bouton = document.getElementById("ouvrir-base");
  if (bouton) bouton.addEventListener("click", function () {
    if (etat === "erreur") { location.reload(); return; }
    demarrer();
    // at once: the Companies part (search + filters) is shown even while the data load, the page goes there
    // (cliquer_tout 18/12/2026: a click during the loading did nothing visible for several seconds)
    if (location.hash !== "#data") { try { history.replaceState(null, "", "#data"); } catch (e) { /* old browser */ } }
    montrer("data");
    // the database is open: go to its first step (once loaded), so the button always does something visible
    (function aller(n) {
      // the address changes to #data: the visitor (and the common click check) always sees the button act
      if (etat === "pret") { if (location.hash !== "#data") location.hash = "#data"; else montrer("data"); return; }
      if (etat === "chargement" && n < 600) setTimeout(function () { aller(n + 1); }, 100);
    })(0);
  });
  if (location.hash && location.hash !== "#") { demarrer(); return; }
  window.addEventListener("hashchange", demarrer);
  GESTES.forEach(function (g) { window.addEventListener(g, demarrer, { capture: true, passive: true }); });
})();
