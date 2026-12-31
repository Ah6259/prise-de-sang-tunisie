/* Réglages du site (v1, 21/12/2026). WHATSAPP = numéro qui reçoit les demandes (format international sans « + », ex. 21612345678).
   21/12/2026 (Ahmed : « mets numéro WhatsApp ») : le numéro WhatsApp commun de Clicvia (le même que les Pass). Vide = le bouton
   affiche « pas encore ouvert » au lieu d'ouvrir WhatsApp. ZONES = gouvernorats du petit essai (§ 5 de l'étude : une seule ville d'abord). */
window.REGLAGES = {
  // 31/12/2026 (Ahmed) : "direct" = le client voit les plus proches et appelle lui-même ; "whatsapp" = ancien parcours (demande envoyée à Clicvia).
  MODE: "direct",
  SERVEUR: "https://proches.clicvia.com/proches",   // liste privée : 5 pros proches par recherche (§ 99.28)
  WHATSAPP: "21624321390",
  SUIVI: "tahlil",   // clé de la plateforme dans « Trouver le plus proche » (tableau de bord)
  ZONES: ["tunis", "ariana", "ben-arous", "la-manouba"]
};
