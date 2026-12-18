// Statistiques de visite (règle commune § 54, RÈGLE GÉNÉRALE d'Ahmed du 06/11/2026 : tout site <nom>.clicvia.com est dans GoatCounter).
// Copier ce fichier dans assets/ du nouveau site et remplacer fatma-data-site par le nom du dépôt GitHub (préfixe propre au site).
// Chargé SANS defer, AVANT gc.zgo.at/count.js (la CSP interdit les scripts écrits dans la page).
window.goatcounter = window.goatcounter || {};
window.goatcounter.path = function (p) { return "/fatma-data-site" + p; };
// § 90 clicks: a link with data-clic="lien-site/…" is counted as a navigation event (never as a visit)
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[data-clic]");
  if (a && window.goatcounter && window.goatcounter.count)
    window.goatcounter.count({ path: "/fatma-data-site/" + a.getAttribute("data-clic"), title: a.textContent.trim().slice(0, 60), event: true });
});
