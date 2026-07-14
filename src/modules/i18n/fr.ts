import type { Textes } from "./types";

/** Français — langue par défaut. Libellés définitifs du Blueprint (ARCHITECTURE.md §4). */
export const fr: Textes = {
  studio: {
    promesse: "Votre affiche pro en 30 secondes",
    montrezMoi: "Montrez-moi votre produit",
    prendrePhoto: "📷 Prendre une photo",
    choisirGalerie: "🖼️ Choisir dans ma galerie",
    conseilLumiere: "Bonne lumière",
    conseilProduitSeul: "Produit seul",
    conseilFondSimple: "Fond simple",
    cestBon: "✓ C'est bon",
    reprendre: "↻ Reprendre",
    erreursPhoto: {
      photo_trop_petite: "Photo trop petite. Rapprochez-vous du produit.",
    },
    altVotrePhoto: "Votre photo",
  },
  analyse: {
    etapeDecoupe: "✂️ Je découpe votre produit…",
    etapeRegard: "👀 Je regarde ce que vous vendez…",
    etapeRedaction: "✍️ J'écris votre publicité…",
    lenteur: "Presque fini… votre connexion est un peu lente.",
    labelPrix: "Prix",
    labelNumero: "Votre numéro WhatsApp",
    labelBoutique: "Votre boutique (facultatif)",
    placeholderBoutique: "Boutique — Ville",
    labelNomProduit: "Nom du produit",
    modifierInfos: "✏️ Modifier mes infos",
    erreurPrix: "Il manque le prix",
    erreurNumero: "Il manque le numéro WhatsApp (9 chiffres)",
    ctaCreer: "Créer mon affiche 🚀",
    ctaTermine: "✍️ Je termine votre publicité…",
    aucunePhoto: "Aucune photo en attente — repassez par l'accueil.",
    retourStudio: "← Retour au studio",
    altVotreProduit: "Votre produit",
  },
  affiche: {
    aucuneAffiche: "Aucune affiche en cours — repassez par l'accueil.",
    nouvelleAffiche: "➕ Nouvelle affiche",
  },
  template: {
    disponibleCommandez: "Disponible — Commandez sur WhatsApp",
    prixEnMp: "PRIX EN MP",
  },
  demo: {
    telephone: {
      nomProduit: "Samsung Galaxy A15",
      detailQuiVend: "128 Go",
      accroche: "GRAND ÉCRAN. PETIT PRIX.",
    },
    parfum: {
      nomProduit: "Sauvage — Eau de Parfum",
      detailQuiVend: "100 ml",
      accroche: "ON SE RETOURNERA SUR VOUS.",
    },
    perceuse: {
      nomProduit: "Perceuse à percussion Total",
      detailQuiVend: "750 W",
      accroche: "L'OUTIL QUI NE VOUS LÂCHE PAS.",
    },
  },
  accrochesSecours: {
    electronique: [
      "GRAND ÉCRAN. PETIT PRIX.",
      "LA PUISSANCE, SANS SE RUINER.",
      "DOUBLE SIM. ZÉRO COMPROMIS.",
      "RAPIDE. FIABLE. À VOUS.",
      "LA TECHNOLOGIE QUI TIENT PAROLE.",
    ],
    parfumerie_cosmetique: [
      "ON SE RETOURNERA SUR VOUS.",
      "VOTRE SIGNATURE INVISIBLE.",
      "LA PEAU QUE VOUS MÉRITEZ.",
      "UN SILLAGE QU'ON N'OUBLIE PAS.",
      "SENTEZ-VOUS IRRÉSISTIBLE.",
    ],
    quincaillerie: [
      "FAIT POUR DURER.",
      "L'OUTIL QUI NE VOUS LÂCHE PAS.",
      "DU SOLIDE, AU BON PRIX.",
      "TRAVAILLEZ SANS CASSER.",
      "LE CHANTIER PEUT COMPTER DESSUS.",
    ],
    autre: [
      "VOUS ALLEZ L'ADORER.",
      "LE BON CHOIX, AU BON MOMENT.",
      "IL N'ATTEND QUE VOUS.",
      "PENSÉ POUR VOUS SIMPLIFIER LA VIE.",
      "CRAQUEZ SANS REGRET.",
    ],
  },
};
