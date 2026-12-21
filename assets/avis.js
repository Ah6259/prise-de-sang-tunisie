/* « Votre avis » (§ 86.5, règle générale) : message + e-mail -> service d'e-mails Clicvia -> tahlil@clicvia.com (Gmail d'Ahmed),
   Formspree en secours seulement. Piège à robots (_gotcha). Rien n'est envoyé sans clic sur « Envoyer ». Français ou arabe selon la page. */
(function () {
  var f = document.getElementById("avis-form"); if (!f) return;
  var ar = document.documentElement.lang === "ar", etat = document.getElementById("avis-etat");
  var T = ar ? { manque: "اكتب رسالتك وبريدك الإلكتروني.", envoi: "جاري الإرسال…", merci: "شكرا! وصلت رسالتك، سنرد عليك عبر البريد الإلكتروني.", rate: "لم يتم الإرسال. أعد المحاولة أو راسلنا على واتساب." }
             : { manque: "Écrivez votre message et votre e-mail.", envoi: "Envoi…", merci: "Merci ! Votre message est bien reçu, nous vous répondons par e-mail.", rate: "Envoi impossible. Réessayez ou écrivez-nous sur WhatsApp." };
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var msg = f.message.value.trim(), mail = f.email.value.trim();
    if (f._gotcha.value) return;
    if (msg.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { etat.textContent = T.manque; return; }
    etat.textContent = T.envoi; f.querySelector("button").disabled = true;
    var corps = { site: "tahlil", email: mail, message: msg, nom: "", page: location.href.split("#")[0], _gotcha: "" };
    fetch("https://api-email.clicvia.com/message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) })
      .catch(function () { return null; })
      .then(function (r) {
        if (r && r.ok) return r;
        var d = new FormData(); d.append("message", msg); d.append("email", mail); d.append("site", "Tahlil"); d.append("_subject", "Avis — Tahlil");
        return fetch("https://formspree.io/f/mwlpakqj", { method: "POST", body: d, headers: { Accept: "application/json" } }).catch(function () { return null; });
      })
      .then(function (r) {
        f.querySelector("button").disabled = false;
        if (r && r.ok) { f.reset(); etat.textContent = T.merci; } else etat.textContent = T.rate;
      });
  });
})();
