/* Page d'ESSAI de la plateforme de mise en relation (21/12/2026). Tout se passe dans le navigateur, avec le moteur commun
   relation.js : infirmiers FICTIFS, laboratoires réels (liste CNAM, positions OpenStreetMap), horloge accélérée (1 s = 1 min).
   Rien n'est envoyé ni enregistré ailleurs que dans cette page. */
(function () {
  "use strict";
  var R = window.Relation, $ = function (id) { return document.getElementById(id); };
  var S = { id: "tahlil", destination: "laboratoire", delai_min: 15, rayon_adherent_km: 8,
    exclure_specialites: ["Anatomie pathologique", "Anatomie et cytologie pathologiques"], part_pro: 3, part_destination: 0 };
  // Grand Tunis : gouvernorat -> quartiers (position approximative du centre du quartier)
  var GOUV = {
    "Tunis": [["Centre-ville", 36.800, 10.180], ["Lafayette", 36.817, 10.180], ["El Menzah 1", 36.835, 10.177], ["Cité El Khadra", 36.835, 10.190],
      ["Bab Saadoun", 36.806, 10.163], ["El Omrane", 36.825, 10.160], ["Le Bardo", 36.809, 10.134], ["Ezzouhour", 36.796, 10.124],
      ["Sidi Hassine", 36.775, 10.100], ["La Goulette", 36.818, 10.305], ["Le Kram", 36.832, 10.316], ["Carthage", 36.853, 10.323], ["La Marsa", 36.878, 10.325]],
    "Ariana": [["Ariana ville", 36.862, 10.193], ["Ennasr", 36.861, 10.165], ["El Menzah 6", 36.851, 10.177], ["La Soukra", 36.875, 10.210],
      ["Raoued", 36.920, 10.180], ["Ettadhamen", 36.840, 10.100], ["Mnihla", 36.860, 10.110]],
    "Ben Arous": [["Ben Arous ville", 36.753, 10.222], ["Mégrine", 36.770, 10.233], ["Radès", 36.768, 10.275], ["Ezzahra", 36.743, 10.308],
      ["Hammam Lif", 36.728, 10.340], ["El Mourouj", 36.735, 10.210], ["Fouchana", 36.700, 10.170], ["Mohamedia", 36.680, 10.150]],
    "Manouba": [["Manouba ville", 36.808, 10.097], ["Den Den", 36.807, 10.110], ["Douar Hicher", 36.830, 10.090], ["Oued Ellil", 36.830, 10.040]]
  };
  // 10 infirmiers FICTIFS répartis autour du Grand Tunis (essai seulement)
  var PRENOMS = ["Amira", "Sami", "Leila", "Karim", "Nadia", "Hichem", "Sonia", "Walid", "Ines", "Mehdi"];
  var POS_PROS = [[36.855, 10.174], [36.865, 10.162], [36.882, 10.322], [36.813, 10.131], [36.821, 10.177], [36.866, 10.190],
    [36.757, 10.219], [36.739, 10.207], [36.812, 10.094], [36.879, 10.207]];
  var PROS = PRENOMS.map(function (p, i) { return { id: "inf-" + i, nom: "Infirmier(e) " + p + " (fictif)", lat: POS_PROS[i][0], lon: POS_PROS[i][1], rayon_km: 10 }; });
  var LABOS = [], demande = null, faites = [], t0 = Date.now();

  function maintenant() { return t0 + (Date.now() - t0) * 60; }       // 1 s réelle = 1 min
  function heure(t) { return new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }
  function nomPro(id) { return (PROS.filter(function (p) { return p.id === id; })[0] || {}).nom || id; }
  // JOURNAL par patient (une demande = un groupe), filtres patient / date / problèmes seulement (Ahmed, 21/12)
  var JOURNAL = [], STATUTS = {}, ZONES = {}, fS = "";
  // BILAN DE LA SEMAINE (Ahmed, 21/12) : zones avec le plus de demandes + laboratoire à contacter pour un partenariat
  function bilanSemaine() {
    var box = $("j-semaine"), fin = maintenant(), debut = fin - 7 * 864e5, par = {};
    var tous = toutes.concat(demande ? [demande] : []), parId = {};
    tous.forEach(function (d) { parId[d.id] = d; });
    Object.keys(ZONES).forEach(function (id) {
      var z = ZONES[id]; if (z.t < debut) return;
      var x = par[z.nom] || (par[z.nom] = { nom: z.nom, lat: z.lat, lon: z.lon, n: 0, abouties: 0, labos: {} });
      x.n++; if (STATUTS[id] === "aboutie") x.abouties++;
      var d = parId[id]; if (d && d.destination && d.destination.nom) x.labos[d.destination.nom] = (x.labos[d.destination.nom] || 0) + 1;
    });
    var liste = Object.keys(par).map(function (k) { return par[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
    box.innerHTML = "";
    box.appendChild(el("h3", "Cette semaine (" + new Date(debut).toLocaleDateString("fr-FR") + " → " + new Date(fin).toLocaleDateString("fr-FR") + ") : zones avec le plus de demandes"));
    if (!liste.length) { box.appendChild(el("p", "Pas encore de demande cette semaine.", "ds-aide")); return; }
    var ol = document.createElement("ol");
    liste.forEach(function (z) {
      var noms = Object.keys(z.labos).sort(function (a, b) { return z.labos[b] - z.labos[a]; }), lab;
      if (noms.length) lab = noms[0] + " (choisi " + z.labos[noms[0]] + " fois)";
      else if (LABOS.length) { var l = R.destination(LABOS, { lat: z.lat, lon: z.lon }, S); lab = l && l.nom ? l.nom + " (le plus proche)" : "—"; }
      else lab = "—";
      var li = document.createElement("li");
      li.appendChild(el("strong", z.nom + " — " + z.n + " demande" + (z.n > 1 ? "s" : "") + (z.abouties ? " (" + z.abouties + " aboutie" + (z.abouties > 1 ? "s" : "") + ")" : "")));
      li.appendChild(el("span", "Laboratoire à contacter : " + lab));
      ol.appendChild(li);
    });
    box.appendChild(ol);
  }
  var ETATS = [["aboutie", "Abouties"], ["annulee-client", "Annulées par le patient"], ["annulee-infirmier", "Annulées par l'infirmier"],
    ["non-trouve", "Infirmier non trouvé"], ["non-venu", "Infirmier pas venu"], ["en-cours", "En cours"]];
  function jour(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function noter(txt, probleme, d) {
    d = d || demande;
    JOURNAL.push({ t: maintenant(), txt: txt, id: d ? d.id : "_plateforme", qui: d ? d.nom + " — " + d.tel : "Plateforme", pb: !!probleme });
    rendreJournal();
  }
  function rendreJournal() {
    var groupes = {}, ordre = [];
    JOURNAL.forEach(function (e) { if (!groupes[e.id]) { groupes[e.id] = { qui: e.qui, ev: [] }; ordre.push(e.id); } groupes[e.id].ev.push(e); });
    var sel = $("j-patient"), garde = sel.value; sel.innerHTML = "";
    var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Tous les patients"; sel.appendChild(o0);
    ordre.slice().reverse().forEach(function (id) { if (id === "_plateforme") return; var o = document.createElement("option"); o.value = id;
      o.textContent = (groupes[id].ev.some(function (e) { return e.pb; }) ? "⚠ " : "") + groupes[id].qui; sel.appendChild(o); });
    sel.value = garde;
    var fP = sel.value, fD = $("j-date").value, fPb = $("j-pb").checked, box = $("journal"); box.innerHTML = ""; var n = 0;
    // chiffres : nombre de demandes par issue ; un appui filtre le journal sur cette issue
    bilanSemaine();
    var ch = $("j-chiffres"); ch.innerHTML = "";
    var total = Object.keys(STATUTS).length;
    ETATS.forEach(function (x) {
      var k = Object.keys(STATUTS).filter(function (id) { return STATUTS[id] === x[0]; }).length;
      var b = el("button", "", "j-chiffre" + (fS === x[0] ? " actif" : "") + (/annulee|non-/.test(x[0]) && k ? " j-pb" : ""));
      b.type = "button"; b.appendChild(el("strong", String(k))); b.appendChild(el("span", x[1]));
      b.onclick = function () { fS = fS === x[0] ? "" : x[0]; rendreJournal(); };
      ch.appendChild(b);
    });
    ch.appendChild(el("p", total + " demande" + (total > 1 ? "s" : "") + " en tout" + (fS ? " · filtre : " + ETATS.filter(function (x) { return x[0] === fS; })[0][1] : ""), "ds-aide"));
    ordre.slice().reverse().forEach(function (id) {
      var g = groupes[id], pb = g.ev.some(function (e) { return e.pb; });
      if (fP && id !== fP) return;
      if (fD && !g.ev.some(function (e) { return jour(e.t) === fD; })) return;
      if (fPb && !pb) return;
      if (fS && STATUTS[id] !== fS) return;
      n++;
      var det = document.createElement("details"); det.className = "j-groupe" + (pb ? " j-pb" : ""); det.open = !!fP || n === 1;
      var debut = g.ev[0].t;
      det.appendChild(el("summary", (pb ? "⚠ " : "") + g.qui + " · " + new Date(debut).toLocaleDateString("fr-FR") + " " + heure(debut) + " · " + g.ev.length + " étape" + (g.ev.length > 1 ? "s" : "")));
      var ol = document.createElement("ol"); ol.className = "journal";
      g.ev.slice().reverse().forEach(function (e) { var li = el("li", heure(e.t) + " — " + e.txt); if (e.pb) li.className = "j-ligne-pb"; ol.appendChild(li); });
      det.appendChild(ol); box.appendChild(det);
    });
    if (!n) box.appendChild(el("p", JOURNAL.length ? "Rien pour ce filtre." : "Le journal se remplit à la première demande.", "ds-aide"));
  }
  ["j-patient", "j-date", "j-pb"].forEach(function (id) { $(id).addEventListener("change", rendreJournal); });
  $("j-tout").addEventListener("click", function () { $("j-patient").value = ""; $("j-date").value = ""; $("j-pb").checked = false; fS = ""; rendreJournal(); });

  fetch("labos.json").then(function (r) { return r.json(); }).then(function (l) { LABOS = l; noter(l.length + " laboratoires du Grand Tunis chargés"); });
  function remplirQuartiers() {
    var q = $("quartier"); q.innerHTML = "";
    GOUV[$("gouv").value].forEach(function (x, i) { var o = document.createElement("option"); o.value = i; o.textContent = x[0]; q.appendChild(o); });
  }
  Object.keys(GOUV).forEach(function (g) { var o = document.createElement("option"); o.value = o.textContent = g; $("gouv").appendChild(o); });
  $("gouv").addEventListener("change", remplirQuartiers); remplirQuartiers();

  document.querySelectorAll("[data-vue]").forEach(function (b) {
    b.addEventListener("click", function () { montrer(b.dataset.vue); });
  });
  function montrer(v) {
    document.querySelectorAll("[data-vue]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.vue === v)); });
    document.querySelectorAll(".vue").forEach(function (s) { s.hidden = s.id !== "vue-" + v; });
    if (v === "infirmier") { $("pastille").hidden = true; if (cInf) setTimeout(function () { cInf.invalidateSize(); if (cInfBornes) cInf.fitBounds(cInfBornes, { padding: [24, 24], maxZoom: 16 }); }, 30); }
  }

  // ---------- Carte de l'INFIRMIER (Ahmed, 21/12) : AVANT d'accepter = zone d'environ 400 m (jamais le point exact) + distance + temps ;
  // APRÈS = point exact + itinéraire. Un infirmier qui refuse n'a jamais l'adresse exacte du patient.
  var cInf = null, cInfCouche = null, cInfCle = "", cInfBornes = null;
  function zoneFloue(d) {   // centre de la zone décalé de 150 à 250 m, toujours pareil pour une même demande
    var h = 0; for (var i = 0; i < d.id.length; i++) h = (h * 31 + d.id.charCodeAt(i)) >>> 0;
    var ang = (h % 360) * Math.PI / 180, m = 150 + (h % 101), la = d.position.lat;
    return [la + m * Math.cos(ang) / 111000, d.position.lon + m * Math.sin(ang) / (111000 * Math.cos(la * Math.PI / 180))];
  }
  function majCarteInf() {
    var box = $("carte-inf");
    var att = demande && demande.propositions.filter(function (p) { return p.statut === "attente"; })[0];
    var conf = demande && demande.statut === "confiee";
    if (!att && !conf) { box.hidden = true; cInfCle = ""; return; }
    var idPro = att ? att.pro : demande.pro, pro = PROS.filter(function (p) { return p.id === idPro; })[0];
    var prop = demande.propositions.filter(function (p) { return p.pro === idPro; })[0] || {};
    var km = prop.km != null ? prop.km : Math.round(R.distanceKm(pro, demande.position) * 10) / 10;
    var min = Math.round(km * 1.3 / 25 * 60) + 3;   // en ville : ~1,3 × la distance à vol d'oiseau, ~25 km/h
    box.hidden = false;
    $("carte-inf-info").textContent = att
      ? "Le patient est dans ce cercle (environ 400 m). " + km + " km, environ " + min + " min en voiture. Le point exact et l'adresse s'affichent quand vous acceptez."
      : "Point exact du patient. " + km + " km, environ " + min + " min en voiture.";
    var iti = $("carte-inf-iti"); iti.hidden = !conf;
    if (conf) iti.href = "https://www.google.com/maps/dir/?api=1&destination=" + demande.position.lat + "," + demande.position.lon;
    var cle = demande.id + (att ? "-zone-" + att.pro : "-exact");
    if (cle === cInfCle) return;
    cInfCle = cle;
    chargerLeaflet().then(function (L) {
      L.Icon.Default.imagePath = "../assets/leaflet/images/";
      if (!cInf) {
        cInf = L.map("carte-inf-map", { maxZoom: 18 });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(cInf);
      }
      if (cInfCouche) cInfCouche.remove();
      cInfCouche = L.layerGroup().addTo(cInf);
      L.circleMarker([pro.lat, pro.lon], { radius: 8, color: "#085A8F", weight: 3, fillColor: "#fff", fillOpacity: 1 }).bindTooltip("Vous", { permanent: true, direction: "top" }).addTo(cInfCouche);
      var cible = att ? zoneFloue(demande) : [demande.position.lat, demande.position.lon];
      if (att) L.circle(cible, { radius: 400, color: "#0B72B5", weight: 4, fillColor: "#0B72B5", fillOpacity: .25 }).bindTooltip("Patient (zone)", { permanent: true, direction: "top" }).addTo(cInfCouche);
      else L.marker(cible).bindTooltip("Patient", { permanent: true, direction: "top" }).addTo(cInfCouche);
      cInfBornes = L.latLngBounds([[pro.lat, pro.lon], cible]).pad(att ? .35 : .2);
      cInf.invalidateSize(); cInf.fitBounds(cInfBornes, { padding: [24, 24], maxZoom: 16 });
    }, function () { $("carte-inf-info").textContent += " (La carte n'a pas pu s'ouvrir.)"; });
  }

  // ---------- Étape 1 : sur la carte OU mon adresse (§ 99.6) ----------
  var mode = "", posCarte = null, carte = null, epingle = null, chargement = null;
  function chargerLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (!chargement) chargement = new Promise(function (ok, ko) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "../assets/leaflet/leaflet.css?v=1.9.4"; document.head.appendChild(l);
      var sc = document.createElement("script"); sc.src = "../assets/leaflet/leaflet.js?v=1.9.4";
      sc.onload = function () { ok(window.L); }; sc.onerror = function () { chargement = null; ko(); }; document.head.appendChild(sc);
    });
    return chargement;
  }
  function choisir(m) {
    mode = m;
    $("c-carte").setAttribute("aria-pressed", String(m === "carte")); $("c-adresse").setAttribute("aria-pressed", String(m === "adresse"));
    $("bloc-carte").hidden = m !== "carte"; $("bloc-adresse").hidden = m !== "adresse";
    // une seule carte à l'écran : les deux grands choix s'effacent quand l'un est pris
    $("deux-choix").hidden = !!m; document.querySelector(".credit-plan").hidden = !!m;
    $("vers-adresse").classList.remove("en-avant"); $("vers-adresse").textContent = "Écrire mon adresse à la place";
    if (m === "carte") ouvrirCarte().then(gps); else setTimeout(function () { $("gouv").focus(); }, 50);
    progres();
  }
  $("c-carte").addEventListener("click", function () { choisir("carte"); });
  $("c-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-carte").addEventListener("click", function () { choisir("carte"); });
  function dansTunisie(la, lo) { return la > 30 && la < 37.6 && lo > 7.4 && lo < 11.7; }
  function poser(la, lo, centrer) {
    if (!dansTunisie(la, lo)) { $("carte-etat").textContent = "Cet endroit est hors de Tunisie : touchez la carte à l'endroit de la prise de sang."; return; }
    posCarte = { lat: +la.toFixed(5), lon: +lo.toFixed(5) };
    if (!epingle) { epingle = L.marker([la, lo], { draggable: true }).addTo(carte); epingle.on("dragend", function () { var x = epingle.getLatLng(); poser(x.lat, x.lng); }); }
    else epingle.setLatLng([la, lo]);
    if (centrer) carte.setView([la, lo], 17);
    $("carte-etat").textContent = "✓ Position choisie. Vous pouvez encore déplacer l'épingle.";
    progres();
  }
  function ouvrirCarte() {
    if (carte) { carte.invalidateSize(); return Promise.resolve(); }
    $("carte-etat").textContent = "Chargement de la carte…";
    return chargerLeaflet().then(function (L) {
      L.Icon.Default.imagePath = "../assets/leaflet/images/";
      carte = L.map("carte", { maxZoom: 19 }).setView([36.81, 10.18], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(carte);
      carte.on("click", function (e) { poser(e.latlng.lat, e.latlng.lng); });
      $("carte-etat").textContent = "Touchez la carte à l'endroit de la prise de sang.";
    }, function () { $("carte-etat").textContent = "La carte n'a pas pu s'ouvrir (connexion ?) : choisissez « Mon adresse »."; });
  }
  // GPS : 1er essai précis (satellites), puis essai plus large (Wi-Fi / réseau) ; message exact selon la cause
  function gps() {
    if (!carte || posCarte) return;
    if (!window.isSecureContext) { $("carte-etat").textContent = "Le GPS demande une adresse en https : touchez la carte à l'endroit de la prise de sang."; return; }
    if (!navigator.geolocation) { $("carte-etat").textContent = "Cet appareil ne donne pas sa position : touchez la carte à l'endroit de la prise de sang."; return; }
    $("carte-etat").textContent = "Recherche de votre position GPS…";
    var ok = function (p) { poser(p.coords.latitude, p.coords.longitude, true); };
    navigator.geolocation.getCurrentPosition(ok, function (e1) {
      if (e1.code === 1) return refus(e1);
      $("carte-etat").textContent = "Recherche de votre position (Wi-Fi, réseau)…";
      navigator.geolocation.getCurrentPosition(ok, refus, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 });
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  function refus(e) {
    $("carte-etat").textContent = e.code === 1
      ? "Position non trouvée (localisation refusée pour ce site). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte."
      : "Position non trouvée (localisation du téléphone éteinte ?). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte.";
    $("vers-adresse").textContent = "Je ne trouve pas : écrire mon adresse";
    // refus déjà enregistré : le navigateur ne redemandera JAMAIS seul ; le bouton explique comment réautoriser au lieu de réessayer pour rien
    gpsRefuse = e.code === 1;
    $("b-gps").textContent = gpsRefuse ? "Comment autoriser ma position ?" : "Réessayer le GPS";
    $("b-gps").hidden = false;
    $("vers-adresse").classList.add("en-avant");   // personnes âgées, carte difficile : l'adresse devient le choix évident
  }
  var gpsRefuse = false;
  $("b-gps").addEventListener("click", function () {
    if (gpsRefuse) { $("aide-gps").hidden = !$("aide-gps").hidden; return; }
    posCarte = null; gps();
  });
  // l'autorisation change (le patient l'a réautorisée) : on relance le GPS tout seul
  if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: "geolocation" }).then(function (st) {
    st.onchange = function () { if (st.state === "granted" && mode === "carte" && !posCarte) { gpsRefuse = false; $("aide-gps").hidden = true; gps(); } };
  }, function () {});
  // retour sur la page après être passé par les réglages : si la position est maintenant autorisée, on la cherche tout seul
  function verifierAutorisation() {
    if (!gpsRefuse || mode !== "carte" || posCarte || !navigator.permissions) return;
    navigator.permissions.query({ name: "geolocation" }).then(function (st) { if (st.state !== "denied") { gpsRefuse = false; $("aide-gps").hidden = true; gps(); } }, function () {});
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) verifierAutorisation(); });
  addEventListener("focus", verifierAutorisation);

  // ---------- Bouton en tête : se remplit étape par étape ----------
  function etapes() {
    var e1 = mode === "carte" ? !!posCarte : mode === "adresse" && $("adresse").value.trim().length >= 4;
    var e2 = $("nom").value.trim().length >= 2 && $("tel").value.replace(/\D/g, "").length === 8;
    var e3 = !!$("freq").value;
    return [e1, e2, e3];
  }
  // Le bouton dit TOUJOURS ce qui manque ; un clic avant la fin ne « rate » jamais : il mène à l'étape à remplir
  var ETAPES = [["e2", "1. nom et téléphone (8 chiffres)", 1], ["e3", "2. tous les combien", 2], ["e1", "3. où (carte ou adresse)", 0]];
  function progres() {
    var e = etapes(), n = e.filter(Boolean).length;
    ["e1", "e2", "e3"].forEach(function (id, k) { $(id).classList.toggle("faite", e[k]); if (e[k]) $(id).classList.remove("a-remplir"); });
    // deux boutons identiques : en haut et en bas du formulaire (Ahmed, 21/12)
    ["envoyer", "envoyer-bas"].forEach(function (id) {
      var b = $(id); b.style.setProperty("--pc", Math.round(n / 3 * 100) + "%");
      b.setAttribute("aria-disabled", String(n < 3)); b.classList.toggle("pret", n === 3);
      b.querySelector(".envoyer-txt").textContent = n === 3 ? "✓ Demander tahlil à domicile" : n === 0 ? "Remplissez les étapes pour prendre rendez-vous" :
        "Encore " + (3 - n) + " étape" + (n === 1 ? "s" : "") + " à remplir (" + n + "/3)";
    });
    var manque = ETAPES.filter(function (x) { return !e[x[2]]; }).map(function (x) { return x[1]; });
    // une étape SAUTÉE (une étape plus bas est faite) ou la dernière qui manque : elle clignote pour être vue tout de suite
    ETAPES.forEach(function (x, k) {
      var sautee = !e[x[2]] && (n === 2 || ETAPES.slice(k + 1).some(function (y) { return e[y[2]]; }));
      $(x[0]).classList.toggle("clignote", sautee);
    });
    $("avance-etat").textContent = n === 3 ? "Tout est rempli : appuyez sur le bouton." : "Il manque : " + manque.join(", ") + ".";
    $("rappel-info").hidden = !$("freq").value || $("freq").value === "une-fois";
  }
  function allerAuManque() {
    var e = etapes(), x = ETAPES.filter(function (y) { return !e[y[2]]; })[0];
    if (!x) return;
    var f = $(x[0]); f.classList.add("a-remplir"); f.scrollIntoView({ behavior: "smooth", block: "center" });
    var champ = x[0] === "e2" ? ($("nom").value.trim().length < 2 ? $("nom") : $("tel")) : x[0] === "e3" ? $("freq") :
      (mode === "adresse" ? $("adresse") : mode === "carte" ? null : $("c-carte"));
    if (champ) setTimeout(function () { champ.focus({ preventScroll: true }); }, 400);
    $("avance-etat").textContent = "Remplissez d'abord : " + x[1] + ".";
  }
  ["adresse", "nom", "tel", "freq"].forEach(function (id) { $(id).addEventListener("input", progres); $(id).addEventListener("change", progres); });
  progres();
  // hauteur réelle de l'en-tête : le bouton reste visible juste dessous en descendant
  function hEntete() { var h = document.querySelector(".ds-entete"); if (h) document.documentElement.style.setProperty("--h-entete", h.offsetHeight + "px"); }
  hEntete(); addEventListener("resize", hEntete);

  var lieu = "";   // quartier seul (ou « position sur la carte ») : montré à l'infirmier AVANT qu'il accepte ; l'adresse exacte après
  $("f").addEventListener("submit", function (e) {
    e.preventDefault();
    if (etapes().indexOf(false) >= 0) return allerAuManque();
    var pos, adr;
    if (mode === "carte") { pos = posCarte; lieu = "position sur la carte"; adr = ($("precision").value ? $("precision").value + ", " : "") + "position GPS " + pos.lat + ", " + pos.lon; }
    else { var g = $("gouv").value, q = GOUV[g][+$("quartier").value]; pos = { lat: q[1], lon: q[2] }; lieu = q[0] + ", " + g; adr = $("adresse").value + ", " + lieu; }
    // zone de la demande (bilan de la semaine) : le quartier choisi, ou le quartier le plus proche du point GPS
    var zone = mode === "carte" ? (function () { var best = null; Object.keys(GOUV).forEach(function (g) { GOUV[g].forEach(function (q) {
      var km = R.distanceKm(pos, { lat: q[1], lon: q[2] }); if (!best || km < best.km) best = { km: km, nom: q[0] + ", " + g, lat: q[1], lon: q[2] }; }); }); return best; })()
      : { nom: lieu, lat: pos.lat, lon: pos.lon };
    var idD = "d" + Date.now(); ZONES[idD] = { nom: zone.nom, lat: zone.lat, lon: zone.lon, t: maintenant() };
    demande = R.creerDemande(S, { id: idD, position: pos, adresse: adr,
      nom: $("nom").value, tel: $("tel").value, frequence: $("freq").value, rappel_ok: $("freq").value !== "une-fois" }, maintenant());
    STATUTS[demande.id] = "en-cours";
    noter("Nouvelle demande : " + demande.adresse + ", " + demande.nom);
    pas();
  });

  function appliquer(r) {
    demande = r.demande;
    (r.notifs || []).forEach(function (n) {
      if (n.type === "nouvelle-demande") { noter("Notification à " + nomPro(n.a) + " (" + n.km + " km) — réponse avant " + heure(n.expire)); $("pastille").hidden = false; }
      if (n.type === "personne") { noter("Aucun infirmier n'a répondu : le patient est prévenu", true); toutes.push(demande); qualite(); personne(); }
      if (n.type === "confiee") noter("Le patient est prévenu : " + nomPro(n.pro) + " arrive");
    });
    afficher();
  }
  function pas() { if (demande) appliquer(R.avancer(demande, PROS, S, maintenant())); }
  setInterval(function () {
    if (!demande || demande.statut !== "recherche") return;
    var avant = demande.propositions.length, d0 = demande;
    pas();
    var p = demande.propositions;
    if (p.length > avant && p.length > 1) noter("15 min sans réponse de " + nomPro(p[p.length - 2].pro) + " : on passe au suivant", false, d0);
    afficher();
  }, 1000);

  function afficher() {
    var n = $("notif"), s = $("suivi");
    majCarteInf();
    if (!demande) return;
    s.hidden = false; $("f").hidden = true;
    var att = demande.propositions.filter(function (p) { return p.statut === "attente"; })[0];
    if (att) {
      var reste = Math.max(0, Math.ceil((att.envoyee + 15 * 60000 - maintenant()) / 60000));
      // même demande, même infirmier : on ne change QUE le compte à rebours (des boutons refaits chaque seconde perdraient des appuis)
      var cle = demande.id + "|" + att.pro;
      if (n.dataset.cle === cle) { var cr = n.querySelector(".compte"); if (cr) cr.textContent = "Temps pour répondre : " + reste + " min"; return; }
      n.dataset.cle = cle;
      n.innerHTML = "";
      n.appendChild(el("h2", "Nouvelle demande — " + nomPro(att.pro)));
      n.appendChild(el("p", "Prise de sang à " + att.km + " km (" + lieu + "). Le nom, le téléphone et l'adresse exacte du patient s'affichent quand vous acceptez."));
      n.appendChild(el("p", "Temps pour répondre : " + reste + " min", "ds-badge ds-badge--attention compte"));
      var b1 = el("button", "Accepter", "ds-btn"), b2 = el("button", "Refuser", "ds-btn ds-btn--2");
      b1.type = b2.type = "button";
      b1.onclick = function () { noter(nomPro(att.pro) + " accepte"); appliquer(R.repondre(demande, att.pro, "accepte", PROS, LABOS, S, maintenant())); };
      b2.onclick = function () { noter(nomPro(att.pro) + " refuse"); appliquer(R.repondre(demande, att.pro, "refuse", PROS, LABOS, S, maintenant())); };
      n.appendChild(b1); n.appendChild(b2);
      s.innerHTML = ""; s.appendChild(el("h2", "Merci, " + demande.nom + " ! Votre demande est bien reçue."));
      s.appendChild(boutonAnnulerClient());
      s.appendChild(el("p", "Un infirmier vous appelle dans les 15 minutes pour confirmer son passage."));
      s.appendChild(el("p", "Essai : demande envoyée à " + nomPro(att.pro) + " (" + att.km + " km).", "ds-aide"));
      s.appendChild(el("p", "Essai : ouvrez l'onglet « 2. Infirmier » et appuyez sur Accepter ou Refuser. Sans réponse en 15 min (15 secondes ici), la demande passe à l'infirmier suivant.", "ds-badge ds-badge--attention"));
    } else if (demande.statut === "confiee") {
      if (n.dataset.cle === demande.id + "|confiee") return;
      n.dataset.cle = demande.id + "|confiee";
      n.innerHTML = ""; n.appendChild(el("h2", "Demande acceptée"));
      n.appendChild(el("p", "Patient : " + demande.nom + " — " + demande.tel + " — " + demande.adresse));
      n.appendChild(el("p", "Laboratoire où déposer le tube : " + labo()));
      var an = el("button", "Annuler (empêchement)", "ds-btn ds-btn--2"); an.type = "button";
      an.onclick = function () { var d = demande; noter("ANNULÉE PAR L'INFIRMIER : " + nomPro(d.pro) + " annule après avoir accepté", true); STATUTS[d.id] = "annulee-infirmier";
        finSansVisite("Désolé : l'infirmier a eu un empêchement et a annulé. Vous pouvez refaire votre demande ci-dessous."); };
      n.appendChild(an);
      s.innerHTML = "";
      s.appendChild(el("h2", nomPro(demande.pro) + " a accepté : il vous appelle pour fixer l'heure de son passage"));
      s.appendChild(el("p", "Laboratoire : " + labo()));
      var v = el("button", "L'infirmier est venu", "ds-btn"), nv = el("button", "Il n'est pas venu", "ds-btn ds-btn--2");
      v.type = nv.type = "button";
      v.onclick = function () { fin(true); }; nv.onclick = function () { fin(false); };
      s.appendChild(v); s.appendChild(nv); s.appendChild(boutonAnnulerClient());
    }
  }
  function boutonAnnulerClient() {
    var b = el("button", "Annuler ma demande", "lien-changer"); b.type = "button";
    b.onclick = function () { noter("ANNULÉE PAR LE PATIENT", true); STATUTS[demande.id] = "annulee-client"; finSansVisite("Votre demande est annulée. À bientôt !"); };
    return b;
  }
  function finSansVisite(message) {
    var s = $("suivi"); s.innerHTML = ""; s.appendChild(el("p", message));
    $("notif").innerHTML = "<p class='ds-aide'>Aucune demande pour le moment.</p>"; $("notif").dataset.cle = "";
    demande = null; $("f").hidden = false; rendreJournal(); majCarteInf();
  }
  // Personne n'a accepté (ou aucun infirmier à moins de 10 km) : message clair, et le formulaire revient pour recommencer
  function personne() {
    var loin = !demande.propositions.length;
    var s = $("suivi"); s.innerHTML = "";
    s.appendChild(el("p", loin ? "Désolé, aucun infirmier à moins de 10 km de chez vous." : "Désolé, aucun infirmier n'a accepté à temps."));
    s.appendChild(el("p", loin ? "Essai : les 10 infirmiers fictifs sont dans le Grand Tunis. Choisissez votre gouvernorat et votre quartier, puis refaites la demande ci-dessous."
      : "Essai : après « Demander », ouvrez vite l'onglet « 2. Infirmier » et appuyez sur Accepter. Refaites la demande ci-dessous.", "ds-aide"));
    $("notif").innerHTML = "<p class='ds-aide'>Aucune demande pour le moment.</p>"; $("notif").dataset.cle = "";
    STATUTS[demande.id] = "non-trouve"; demande = null; $("f").hidden = false; rendreJournal(); majCarteInf();
  }
  function labo() { var d = demande.destination; return d ? d.nom + (d.km != null ? " (" + d.km + " km)" : "") : "le laboratoire de votre choix"; }
  var toutes = [];
  function fin(venu) {
    demande = R.confirmerVisite(demande, venu, maintenant());
    STATUTS[demande.id] = venu ? "aboutie" : "non-venu"; majCarteInf();
    noter(venu ? "Le patient confirme la visite" : "RÉCLAMATION : le patient dit que l'infirmier n'est pas venu", !venu);
    if (demande.prochain_rappel) noter("Rappel prévu le " + new Date(demande.prochain_rappel).toLocaleDateString("fr-FR"));
    if (!venu) return cloture("Désolé : la demande est signalée, nous vérifions.");
    // QUALITÉ : note de 1 à 5, à l'heure ?, un mot (facultatif)
    var s = $("suivi"); s.innerHTML = "";
    s.appendChild(el("h2", "Comment s'est passée la visite ?"));
    var etoiles = el("div", "", "etoiles"), note = 0;
    [1, 2, 3, 4, 5].forEach(function (k) {
      var b = el("button", "★", "etoile"); b.type = "button"; b.setAttribute("aria-label", k + " sur 5");
      b.onclick = function () { note = k; etoiles.querySelectorAll("button").forEach(function (x, i) { x.classList.toggle("on", i < k); }); };
      etoiles.appendChild(b);
    });
    s.appendChild(etoiles);
    var lh = document.createElement("label"); lh.className = "case"; var c = document.createElement("input"); c.type = "checkbox"; c.checked = true;
    lh.appendChild(c); lh.appendChild(document.createTextNode(" L'infirmier était à l'heure")); s.appendChild(lh);
    var mot = el("input", "", "ds-entree"); mot.placeholder = "Un mot (facultatif)"; s.appendChild(mot);
    var ok = el("button", "Envoyer mon avis", "ds-btn"); ok.type = "button";
    ok.onclick = function () {
      if (!note) { ok.textContent = "Choisissez une note (étoiles)"; return; }
      demande = R.noterVisite(demande, { note: note, a_l_heure: c.checked, mot: mot.value }, maintenant());
      noter("Avis du patient : " + note + "/5" + (c.checked ? ", à l'heure" : ", en retard") + (mot.value ? " — « " + mot.value + " »" : ""), note <= 2 || !c.checked);
      cloture("Votre avis nous aide à garder les meilleurs infirmiers. Bon rétablissement !");
    };
    s.appendChild(ok);
  }
  function cloture(message) {
    if (demande.statut === "faite") faites.push(demande);
    toutes.push(demande);
    var p = R.parts(faites, S).pros, box = $("parts"); box.innerHTML = "";
    Object.keys(p).forEach(function (id) { box.appendChild(el("p", nomPro(id) + " nous doit " + p[id] + " DT")); });
    qualite();
    $("notif").innerHTML = "<p class='ds-aide'>Aucune demande pour le moment.</p>"; $("notif").dataset.cle = "";
    demande = null; majCarteInf();
    // Fenêtre de remerciement ; « Retour à la page principale » = formulaire vide, en haut (sur le vrai site : l'accueil)
    var d = $("merci"); $("merci-txt").textContent = message;
    $("suivi").innerHTML = ""; $("suivi").hidden = true;
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  function pagePrincipale() {
    var d = $("merci"); if (d.close) d.close(); else d.removeAttribute("open");
    $("f").reset(); mode = ""; posCarte = null;
    if (epingle) { epingle.remove(); epingle = null; }
    $("deux-choix").hidden = false; document.querySelector(".credit-plan").hidden = false;
    $("bloc-carte").hidden = $("bloc-adresse").hidden = true; $("b-gps").hidden = true;
    $("c-carte").setAttribute("aria-pressed", "false"); $("c-adresse").setAttribute("aria-pressed", "false");
    remplirQuartiers(); progres();
    $("f").hidden = false; montrer("patient"); scrollTo({ top: 0, behavior: "smooth" });
  }
  $("merci-ok").addEventListener("click", pagePrincipale);
  $("merci").addEventListener("cancel", function (e) { e.preventDefault(); pagePrincipale(); });
  function qualite() {
    var q = R.indicateurs(toutes), box = $("qualite"); box.innerHTML = "";
    var v = function (x, u) { return x == null ? "—" : x + (u || ""); };
    [["Demandes", v(q.demandes)], ["Sans infirmier trouvé", v(q.sans_pro_pc, " %")], ["Temps pour trouver un infirmier", v(q.delai_acceptation_min, " min")],
      ["Infirmiers sollicités avant le oui", v(q.passages_moyens)], ["Infirmier venu", v(q.venue_pc, " %")], ["Note moyenne", v(q.note_moyenne, " / 5")],
      ["À l'heure", v(q.a_l_heure_pc, " %")], ["Mauvais avis (1-2 étoiles)", v(q.mauvais_avis)]].forEach(function (l) {
      var d = el("div", "", "chiffre"); d.appendChild(el("span", l[0])); d.appendChild(el("strong", l[1])); box.appendChild(d);
    });
    R.aSurveiller(toutes).forEach(function (x) {
      var abs = toutes.filter(function (d) { return d.pro === x.pro && d.statut === "non-venue"; }).length, raisons = [];
      if (abs) raisons.push(abs + " absence" + (abs > 1 ? "s" : "") + " signalée" + (abs > 1 ? "s" : ""));
      if (x.avis >= 3 && x.note_moyenne < 3.5) raisons.push("note " + x.note_moyenne + " / 5");
      box.appendChild(el("p", "⚠ À surveiller : " + nomPro(x.pro) + " (" + raisons.join(", ") + ")", "ds-badge ds-badge--attention"));
    });
  }
  function el(tag, txt, cls) { var e = document.createElement(tag); e.textContent = txt; if (cls) e.className = cls; return e; }
  $("raz").addEventListener("click", function () { location.reload(); });
})();
