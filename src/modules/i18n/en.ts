import type { Textes } from "./types";

/**
 * Anglais — langue secondaire (régions anglophones du Cameroun : Bamenda,
 * Buea…). Même ton que le français : première personne, ≤ 8 mots, zéro jargon.
 */
export const en: Textes = {
  studio: {
    promesse: "Your pro poster in 30 seconds",
    montrezMoi: "Show me your product",
    prendrePhoto: "📷 Take a photo",
    choisirGalerie: "🖼️ Choose from my gallery",
    conseilLumiere: "Good light",
    conseilProduitSeul: "Product alone",
    conseilFondSimple: "Plain background",
    cestBon: "✓ Looks good",
    reprendre: "↻ Retake",
    erreursPhoto: {
      photo_trop_petite: "Photo too small. Get closer to the product.",
    },
    altVotrePhoto: "Your photo",
  },
  analyse: {
    etapeDecoupe: "✂️ I'm cutting out your product…",
    etapeRegard: "👀 I'm looking at what you sell…",
    etapeRedaction: "✍️ I'm writing your ad…",
    lenteur: "Almost done… your connection is a bit slow.",
    labelPrix: "Price",
    labelNumero: "Your WhatsApp number",
    labelBoutique: "Your shop (optional)",
    placeholderBoutique: "Shop — City",
    labelNomProduit: "Product name",
    modifierInfos: "✏️ Edit my info",
    erreurPrix: "The price is missing",
    erreurNumero: "The WhatsApp number is missing (9 digits)",
    erreurNomProduit: "The product name is missing",
    ctaCreer: "Create my poster 🚀",
    ctaTermine: "✍️ Finishing your ad…",
    aucunePhoto: "No photo waiting — go back to the home screen.",
    retourStudio: "← Back to the studio",
    altVotreProduit: "Your product",
  },
  affiche: {
    aucuneAffiche: "No poster in progress — go back to the home screen.",
    nouvelleAffiche: "➕ New poster",
    enregistrer: "⬇️ Save",
    enregistrementEnCours: "Preparing the image…",
    erreurExport: "Couldn't prepare the image. Try again.",
    mesAffiches: "🗂️ My posters",
    pasAjouteeGalerie: "This poster couldn't be added to My posters — save it now so you don't lose it.",
  },
  galerie: {
    titre: "My posters",
    vide: "No posters saved yet.",
    erreurChargement: "Couldn't load your posters. Try again later.",
    retour: "← Back",
    ouvrir: "Open",
    telecharger: "⬇️ Download",
    partager: "📲 Share",
    supprimer: "🗑️ Delete",
    confirmerSuppression: "Delete this poster?",
    fermer: "✕ Close",
    partageIndisponible: "Sharing isn't available on this device — use Download instead.",
  },
  template: {
    disponibleCommandez: "In stock — Order on WhatsApp",
    prixEnMp: "DM FOR PRICE",
  },
  demo: {
    telephone: {
      nomProduit: "Samsung Galaxy A15",
      detailQuiVend: "128 GB",
      accroche: "BIG PERFORMANCE. SMALL PRICE.",
    },
    parfum: {
      nomProduit: "Sauvage — Eau de Parfum",
      detailQuiVend: "100 ml",
      accroche: "LEAVE A LASTING IMPRESSION.",
    },
    perceuse: {
      nomProduit: "Total impact drill",
      detailQuiVend: "750 W",
      accroche: "POWER YOU CAN TRUST.",
    },
  },
  // Même identité publicitaire que les accroches démo validées le 12/07.
  accrochesSecours: {
    electronique: [
      "BIG PERFORMANCE. SMALL PRICE.",
      "POWER WITHOUT THE PRICE TAG.",
      "DUAL SIM. ZERO COMPROMISE.",
      "FAST. RELIABLE. YOURS.",
      "TECHNOLOGY THAT KEEPS ITS WORD.",
    ],
    parfumerie_cosmetique: [
      "LEAVE A LASTING IMPRESSION.",
      "YOUR INVISIBLE SIGNATURE.",
      "THE SKIN YOU DESERVE.",
      "A SCENT THEY WON'T FORGET.",
      "FEEL IRRESISTIBLE.",
    ],
    quincaillerie: [
      "BUILT TO LAST.",
      "POWER YOU CAN TRUST.",
      "SOLID WORK, FAIR PRICE.",
      "TOOLS THAT DON'T QUIT.",
      "THE JOBSITE COUNTS ON IT.",
    ],
    autre: [
      "YOU'LL LOVE IT.",
      "THE RIGHT CHOICE, RIGHT NOW.",
      "IT'S WAITING FOR YOU.",
      "MADE TO MAKE LIFE EASIER.",
      "TREAT YOURSELF, NO REGRETS.",
    ],
  },
};
