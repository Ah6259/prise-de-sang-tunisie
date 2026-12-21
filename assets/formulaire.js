/* FORMULAIRE CLIENT COMMUN de la plateforme de mise en relation (règle § 99.6, 21/12/2026) — page d'accueil.
   Le même pour chaque service (tahlil, médecin, soins…) : seuls les TEXTES (window.SERVICE_TEXTES) et les champs de l'étape 2 changent.
   3 étapes : 1. nom + téléphone ; 2. infos du service ; 3. où (carte + GPS au même appui, ou gouvernorat -> quartier -> adresse exacte).
   Bouton en haut ET en bas qui se remplit et dit ce qui manque ; un appui avant la fin mène à l'étape à remplir ; étape oubliée qui clignote.
   Envoi : pour l'instant PAR WHATSAPP (window.REGLAGES.WHATSAPP) ; le site n'enregistre rien. FR / AR : textes T ci-dessous. */
(function () {
  "use strict";
  var f = document.getElementById("demande");
  if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  var R = window.REGLAGES || {}, Q = window.QUARTIERS || {}, ar = document.documentElement.lang === "ar";
  var BASE = f.dataset.base || "";   // chemin vers assets/ (« ../ » sur la page arabe)
  var T = ar ? {
    etapes: ["1. الاسم والهاتف", "2. معلومات التحليل", "3. المكان (خريطة أو عنوان)"], manque: "ينقص: ", pret: "كل شيء جاهز: اضغط على الزر.",
    b0: "املأ الخطوات لأخذ موعد", bN: function (r, n) { return "بقيت " + r + " " + (r > 1 ? "خطوات" : "خطوة") + " (" + n + "/3)"; }, bOk: "✓ اطلب تحليل في المنزل",
    dAbord: "املأ أولا: ", charge: "جاري تحميل الخريطة…", touche: "اضغط على الخريطة في مكان أخذ العينة.", cherche: "جاري البحث عن موقعك…",
    reseau: "جاري البحث عن موقعك (واي فاي، شبكة)…", ok: "✓ تم تحديد الموقع. يمكنك تحريك الدبوس.", hors: "هذا المكان خارج تونس: اضغط على الخريطة في مكان أخذ العينة.",
    refuse: "لم نجد موقعك (الموقع مرفوض لهذا الموقع). الأسهل: اكتب عنوانك بالزر الأزرق، أو اضغط على الخريطة.",
    eteint: "لم نجد موقعك (تحديد الموقع في الهاتف مطفأ؟). الأسهل: اكتب عنوانك بالزر الأزرق، أو اضغط على الخريطة.",
    commentAutoriser: "كيف أسمح بموقعي؟", reessayer: "أعد المحاولة", jeNeTrouvePas: "لم أجد: أكتب عنواني", aLaPlace: "أكتب عنواني بدلا من ذلك",
    erreurCarte: "تعذر فتح الخريطة (الاتصال؟): اختر «عنواني».",
    titre: "طلب تحليل في المنزل", nom: "الاسم", tel: "الهاتف", freq: "التحليل يتكرر", jour: "اليوم", moment: "الوقت", ordo: "وصفة طبية",
    labo: "المخبر", proche: "الأقرب", adresse: "العنوان", position: "الموقع (GPS)", precision: "العمارة، الطابق", rappel: "تذكير قبل التحليل القادم",
    oui: "نعم (أرسل صورتها هنا)", non: "لا", merci: function (n) { return "شكرا " + n + "! طلبك جاهز في واتساب: اضغط «إرسال». ممرض يتصل بك في غضون 15 دقيقة لتأكيد موعد زيارته."; },
    pasOuvert: "الخدمة لم تفتح بعد. عد قريبا.", waLien: "لم يفتح واتساب؟ اضغط هنا"
  } : {
    etapes: ["1. nom et téléphone (8 chiffres)", "2. votre analyse", "3. où (carte ou adresse)"], manque: "Il manque : ", pret: "Tout est rempli : appuyez sur le bouton.",
    b0: "Remplissez les étapes pour prendre rendez-vous", bN: function (r, n) { return "Encore " + r + " étape" + (r > 1 ? "s" : "") + " à remplir (" + n + "/3)"; }, bOk: "✓ Demander tahlil à domicile",
    dAbord: "Remplissez d'abord : ", charge: "Chargement de la carte…", touche: "Touchez la carte à l'endroit de la prise de sang.", cherche: "Recherche de votre position GPS…",
    reseau: "Recherche de votre position (Wi-Fi, réseau)…", ok: "✓ Position choisie. Vous pouvez encore déplacer l'épingle.", hors: "Cet endroit est hors de Tunisie : touchez la carte à l'endroit de la prise de sang.",
    refuse: "Position non trouvée (localisation refusée pour ce site). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte.",
    eteint: "Position non trouvée (localisation du téléphone éteinte ?). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte.",
    commentAutoriser: "Comment autoriser ma position ?", reessayer: "Réessayer le GPS", jeNeTrouvePas: "Je ne trouve pas : écrire mon adresse", aLaPlace: "Écrire mon adresse à la place",
    erreurCarte: "La carte n'a pas pu s'ouvrir (connexion ?) : choisissez « Mon adresse ».",
    titre: "Demande de prise de sang à domicile (tahlil)", nom: "Nom", tel: "Téléphone", freq: "Analyse", jour: "Jour", moment: "Moment", ordo: "Ordonnance",
    labo: "Laboratoire", proche: "le plus proche", adresse: "Adresse", position: "Position GPS", precision: "Immeuble, étage", rappel: "rappel avant la prochaine",
    oui: "oui (je l'envoie en photo ici)", non: "non", merci: function (n) { return "Merci, " + n + " ! Votre demande est prête dans WhatsApp : appuyez sur « Envoyer ». Un infirmier vous appelle dans les 15 minutes pour confirmer son passage."; },
    pasOuvert: "Le service n'est pas encore ouvert. Revenez bientôt.", waLien: "WhatsApp ne s'est pas ouvert ? Appuyez ici"
  };

  // ---------- quartiers ----------
  var GOUVS = Object.keys(Q);
  function nomG(k) { return k.split("|")[ar ? 1 : 0]; }
  function remplirQuartiers() {
    var q = $("quartier"); q.innerHTML = "";
    (Q[$("gouv").value] || []).forEach(function (x, i) { var o = document.createElement("option"); o.value = i; o.textContent = ar ? x[1] : x[0]; q.appendChild(o); });
  }
  GOUVS.forEach(function (g) { var o = document.createElement("option"); o.value = g; o.textContent = nomG(g); $("gouv").appendChild(o); });
  $("gouv").addEventListener("change", remplirQuartiers); remplirQuartiers();
  var jr = $("jour"); if (jr) { var d = new Date(); d.setDate(d.getDate() + 1); jr.min = new Date().toISOString().slice(0, 10); jr.value = d.toISOString().slice(0, 10); }

  // ---------- étape 3 : carte ou adresse ----------
  var mode = "", posCarte = null, carte = null, epingle = null, chargement = null, gpsRefuse = false;
  function chargerLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (!chargement) chargement = new Promise(function (ok, ko) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "assets/leaflet/leaflet.css?v=1.9.4"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = BASE + "assets/leaflet/leaflet.js?v=1.9.4";
      s.onload = function () { ok(window.L); }; s.onerror = function () { chargement = null; ko(); }; document.head.appendChild(s);
    });
    return chargement;
  }
  function etat(t) { $("carte-etat").textContent = t; }
  function choisir(m) {
    mode = m;
    $("c-carte").setAttribute("aria-pressed", String(m === "carte")); $("c-adresse").setAttribute("aria-pressed", String(m === "adresse"));
    $("bloc-carte").hidden = m !== "carte"; $("bloc-adresse").hidden = m !== "adresse";
    $("deux-choix").hidden = true; f.querySelector(".credit-plan").hidden = true;
    $("vers-adresse").classList.remove("en-avant"); $("vers-adresse").textContent = T.aLaPlace;
    if (m === "carte") ouvrirCarte().then(gps); else setTimeout(function () { $("gouv").focus(); }, 50);
    progres();
  }
  $("c-carte").addEventListener("click", function () { choisir("carte"); });
  $("c-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-carte").addEventListener("click", function () { choisir("carte"); });
  function poser(la, lo, centrer) {
    if (!(la > 30 && la < 37.6 && lo > 7.4 && lo < 11.7)) { etat(T.hors); return; }
    posCarte = { lat: +la.toFixed(5), lon: +lo.toFixed(5) };
    if (!epingle) { epingle = L.marker([la, lo], { draggable: true }).addTo(carte); epingle.on("dragend", function () { var x = epingle.getLatLng(); poser(x.lat, x.lng); }); }
    else epingle.setLatLng([la, lo]);
    if (centrer) carte.setView([la, lo], 17);
    etat(T.ok); progres();
  }
  function ouvrirCarte() {
    if (carte) { carte.invalidateSize(); return Promise.resolve(); }
    etat(T.charge);
    return chargerLeaflet().then(function (L) {
      L.Icon.Default.imagePath = BASE + "assets/leaflet/images/";
      carte = L.map("carte", { maxZoom: 19 }).setView([36.81, 10.18], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(carte);
      carte.on("click", function (e) { poser(e.latlng.lat, e.latlng.lng); });
      etat(T.touche);
    }, function () { etat(T.erreurCarte); });
  }
  function gps() {
    if (!carte || posCarte || !window.isSecureContext || !navigator.geolocation) return;
    etat(T.cherche);
    var ok = function (p) { poser(p.coords.latitude, p.coords.longitude, true); };
    navigator.geolocation.getCurrentPosition(ok, function (e1) {
      if (e1.code === 1) return refus(e1);
      etat(T.reseau);
      navigator.geolocation.getCurrentPosition(ok, refus, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 });
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  function refus(e) {
    etat(e.code === 1 ? T.refuse : T.eteint);
    gpsRefuse = e.code === 1;
    $("b-gps").textContent = gpsRefuse ? T.commentAutoriser : T.reessayer; $("b-gps").hidden = false;
    $("vers-adresse").textContent = T.jeNeTrouvePas; $("vers-adresse").classList.add("en-avant");
  }
  $("b-gps").addEventListener("click", function () { if (gpsRefuse) { $("aide-gps").hidden = !$("aide-gps").hidden; return; } posCarte = null; gps(); });
  function verifierAutorisation() {
    if (!gpsRefuse || mode !== "carte" || posCarte || !navigator.permissions) return;
    navigator.permissions.query({ name: "geolocation" }).then(function (st) { if (st.state !== "denied") { gpsRefuse = false; $("aide-gps").hidden = true; gps(); } }, function () {});
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) verifierAutorisation(); });
  addEventListener("focus", verifierAutorisation);

  // ---------- étapes et boutons ----------
  function choixRadio(nom) { var c = f.querySelector('input[name="' + nom + '"]:checked'); return c ? c.value : ""; }
  function etapes() {
    var e1 = $("nom").value.trim().length >= 2 && $("tel").value.replace(/\D/g, "").length === 8;
    var e2 = !!$("freq").value && !!($("jour") ? $("jour").value : 1) && !!choixRadio("ordo") && (choixRadio("labo") !== "mien" || $("labo-nom").value.trim().length >= 2);
    var e3 = mode === "carte" ? !!posCarte : mode === "adresse" && $("adresse").value.trim().length >= 4;
    return [e1, e2, e3];
  }
  var ORDRE = ["e1", "e2", "e3"];
  function progres() {
    var e = etapes(), n = e.filter(Boolean).length;
    ORDRE.forEach(function (id, k) {
      $(id).classList.toggle("faite", e[k]); if (e[k]) $(id).classList.remove("a-remplir");
      $(id).classList.toggle("clignote", !e[k] && (n === 2 || e.slice(k + 1).some(Boolean)));
    });
    ["envoyer", "envoyer-bas"].forEach(function (id) {
      var b = $(id); b.style.setProperty("--pc", Math.round(n / 3 * 100) + "%");
      b.setAttribute("aria-disabled", String(n < 3)); b.classList.toggle("pret", n === 3);
      b.querySelector(".envoyer-txt").textContent = n === 3 ? T.bOk : n === 0 ? T.b0 : T.bN(3 - n, n);
    });
    $("avance-etat").textContent = n === 3 ? T.pret : T.manque + T.etapes.filter(function (x, k) { return !e[k]; }).join(ar ? "، " : ", ") + ".";
    $("rappel-info").hidden = !$("freq").value || $("freq").value === "une-fois";
    $("labo-nom").hidden = choixRadio("labo") !== "mien";
  }
  f.addEventListener("input", progres); f.addEventListener("change", progres);
  // 21/12/2026 : le choix du moment dit quoi faire (à jeun ou non) — un choix qui ne montre rien trouble le visiteur
  function aideMoment() {
    var m = $("moment"), a = $("moment-aide"); if (!m || !a) return;
    a.textContent = m.selectedIndex === 0
      ? (ar ? "على الريق: لا تأكل شيئا 8 إلى 12 ساعة قبل الموعد (الماء مسموح)." : "À jeun : ne mangez rien 8 à 12 h avant (l'eau est permise).")
      : (ar ? "إذا كان تحليلك على الريق، اختر صباحا باكرا." : "Si votre analyse se fait à jeun, choisissez tôt le matin.");
  }
  if ($("moment")) { $("moment").addEventListener("change", aideMoment); aideMoment(); }
  function allerAuManque() {
    var e = etapes(), k = e.indexOf(false); if (k < 0) return;
    var fs = $(ORDRE[k]); fs.classList.add("a-remplir"); fs.scrollIntoView({ behavior: "smooth", block: "center" });
    var champ = k === 0 ? ($("nom").value.trim().length < 2 ? $("nom") : $("tel")) : k === 1 ? ( !$("freq").value ? $("freq") : f.querySelector('input[name="ordo"]')) :
      (mode === "adresse" ? $("adresse") : mode === "carte" ? null : $("c-carte"));
    if (champ) setTimeout(function () { champ.focus({ preventScroll: true }); }, 400);
    $("avance-etat").textContent = T.dAbord + T.etapes[k] + ".";
  }
  progres();

  // ---------- envoi par WhatsApp ----------
  function texteSel(id) { var s = $(id); return s && s.selectedIndex >= 0 ? s.options[s.selectedIndex].text : ""; }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (etapes().indexOf(false) >= 0) return allerAuManque();
    var g = $("gouv").value, q = (Q[g] || [])[+$("quartier").value];
    var lignes = [
      "*" + T.titre + "*",
      T.nom + " : " + $("nom").value.trim(),
      T.tel + " : " + $("tel").value.trim(),
      T.freq + " : " + texteSel("freq") + ($("freq").value !== "une-fois" ? " (" + T.rappel + ")" : ""),
      $("jour") ? T.jour + " : " + $("jour").value + " — " + texteSel("moment") : "",
      T.ordo + " : " + (choixRadio("ordo") === "oui" ? T.oui : T.non),
      T.labo + " : " + (choixRadio("labo") === "mien" ? $("labo-nom").value.trim() : T.proche),
      mode === "carte" ? T.position + " : https://maps.google.com/?q=" + posCarte.lat + "," + posCarte.lon : T.adresse + " : " + $("adresse").value.trim() + ", " + (q ? (ar ? q[1] : q[0]) : "") + ", " + nomG(g),
      mode === "carte" && $("precision").value.trim() ? T.precision + " : " + $("precision").value.trim() : ""
    ].filter(Boolean).join("\n");
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "bouton/demande-whatsapp", title: "Demande WhatsApp", event: true });
    var msg = $("demande-msg");
    if (!R.WHATSAPP) { msg.textContent = T.pasOuvert; return; }
    var url = "https://wa.me/" + R.WHATSAPP + "?text=" + encodeURIComponent(lignes);
    msg.textContent = T.merci($("nom").value.trim());
    var a = document.createElement("a"); a.href = url; a.textContent = T.waLien; a.rel = "noopener"; a.className = "lien-wa";
    msg.appendChild(document.createElement("br")); msg.appendChild(a);
    msg.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () { location.href = url; }, 900);
  });
})();
