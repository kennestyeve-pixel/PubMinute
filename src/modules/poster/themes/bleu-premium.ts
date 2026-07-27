import type { PosterTheme } from "./types";

/**
 * Thème de référence — reproduit à l'identique le design historique
 * (DESIGN-AFFICHE.md §5 v3) : sert de socle de comparaison visuelle et de
 * valeur par défaut de `PosterTemplate` (aucune régression pour les appelants
 * qui ne passent pas encore de thème explicite, ex. /demo).
 */
export const bleuPremium: PosterTheme = {
  meta: {
    id: "bleu-premium",
    nom: "Bleu Premium",
    description: "Bleu nuit institutionnel et halo bleu profond — confiance et sérieux.",
    tags: ["electronique", "quincaillerie", "confiance", "premium", "polyvalent"],
    categoriesAffinite: ["electronique", "quincaillerie", "autre"],
  },
  palette: {
    fond: "#0F2456",
    texteAccroche: "#FFFFFF",
    texteNomProduit: "#FFFFFF",
    texteDetail: "rgba(255,255,255,0.75)",
    filigrane: "#FFFFFF",
  },
  halo: {
    fond: "#1D3D8F",
    fondProduitSombre: "#2B54B8",
  },
  badgePrix: {
    fond: "#FF6B2C",
    texte: "#FFFFFF",
    rotation: -8,
    formeRadius: 999,
    ancienPrixCouleur: "rgba(255,255,255,0.6)",
    badgeReduction: {
      fond: "#FFFFFF",
      texte: "#0F2456",
    },
  },
  zoneAction: {
    fond: "#FFFFFF",
    texteTelephone: "#0F2456",
    texteSecondaire: "#4A4A4A",
    puceDisponible: "#1FA855",
  },
  typographie: {
    accrocheLetterSpacing: 2,
    accrocheTransform: "uppercase",
    poidsNomProduit: 700,
  },
};
