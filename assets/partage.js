/* Bouton rond « Partager » (§ 8) : menu de partage du téléphone, sinon WhatsApp avec le lien de la page. */
document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest && e.target.closest(".partager");
  if (!b) return;
  var url = location.href.split("#")[0], titre = document.title;
  if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "bouton/partager" + location.pathname, title: "Partager", event: true });
  if (navigator.share) { navigator.share({ title: titre, url: url }).catch(function () {}); return; }
  window.open("https://wa.me/?text=" + encodeURIComponent(titre + " " + url), "_blank", "noopener");
});
