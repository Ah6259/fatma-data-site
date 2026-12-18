// Video page: « Share the video » (native share sheet, else WhatsApp), counted as a click event (§ 90), never a visit.
(function () {
  "use strict";
  var b = document.querySelector(".btn-video-partager");
  if (!b) return;
  b.addEventListener("click", function () {
    var url = "https://data.clicvia.com/video/", titre = "Islamic Finance Research Data: Islamic banks data for researchers";
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: "/fatma-data-site/bouton/partage-video", title: "Share the video", event: true });
    if (navigator.share) {
      navigator.share({ title: titre, url: url }).catch(function () { /* closed by the visitor */ });
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(titre + " " + url), "_blank", "noopener");
    }
  });
})();
