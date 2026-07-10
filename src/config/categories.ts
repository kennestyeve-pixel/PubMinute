/**
 * Catégories de produits — contrainte CEO (DESIGN-AFFICHE.md §6).
 * Le MVP est optimisé pour 3 catégories prioritaires ; « autre » reçoit
 * le traitement générique pour qu'aucun produit n'échoue.
 */

export type CategorieId =
  | "electronique"
  | "parfumerie_cosmetique"
  | "quincaillerie"
  | "autre";

export interface CategorieConfig {
  id: CategorieId;
  label: string;
  /** Ton imposé à l'IA pour l'accroche (injecté dans le prompt du module detection/). */
  tonAccroche: string;
  /** Ce que l'IA doit extraire comme « détail qui vend » (null pour « autre »). */
  detailQuiVend: string | null;
  /**
   * Accroches de secours : utilisées si l'accroche IA viole les règles de
   * copywriting (> 6 mots ou cliché banni). Toujours ≥ 5 par catégorie prioritaire.
   */
  accrochesSecours: string[];
}

/** Mots bannis des accroches (DESIGN-AFFICHE.md §4 v2) — vérifiés côté client. */
export const CLICHES_BANNIS = [
  "qualité",
  "meilleur prix",
  "top",
  "promo exceptionnelle",
  "satisfaction garantie",
  "n°1",
  "numero 1",
  "numéro 1",
];

export const NB_MOTS_MAX_ACCROCHE = 6;

export const CATEGORIES: Record<CategorieId, CategorieConfig> = {
  electronique: {
    id: "electronique",
    label: "Électronique",
    tonAccroche:
      "Factuel, axé performance/prix. L'acheteur craint la contrefaçon : précision et chiffres rassurent.",
    detailQuiVend:
      "Marque + modèle exacts, plus UNE caractéristique clé chiffrée (ex. « 128 Go », « 6,7 pouces », « 5000 mAh »).",
    accrochesSecours: [
      "GRAND ÉCRAN. PETIT PRIX.",
      "LA PUISSANCE, SANS SE RUINER.",
      "DOUBLE SIM. ZÉRO COMPROMIS.",
      "RAPIDE. FIABLE. À VOUS.",
      "LA TECHNOLOGIE QUI TIENT PAROLE.",
    ],
  },
  parfumerie_cosmetique: {
    id: "parfumerie_cosmetique",
    label: "Parfumerie / cosmétique",
    tonAccroche:
      "Sensoriel et émotionnel : on n'achète pas un produit, on achète un effet sur les autres (séduction, confiance, identité).",
    detailQuiVend:
      "Contenance (ex. « 100 ml ») et gamme (ex. « Eau de Parfum ») si visibles.",
    accrochesSecours: [
      "ON SE RETOURNERA SUR VOUS.",
      "VOTRE SIGNATURE INVISIBLE.",
      "LA PEAU QUE VOUS MÉRITEZ.",
      "UN SILLAGE QU'ON N'OUBLIE PAS.",
      "SENTEZ-VOUS IRRÉSISTIBLE.",
    ],
  },
  quincaillerie: {
    id: "quincaillerie",
    label: "Quincaillerie",
    tonAccroche:
      "Pragmatique, axé robustesse et durée : l'acheteur est souvent un artisan qui perd de l'argent quand l'outil casse.",
    detailQuiVend:
      "UNE caractéristique technique (ex. « 750 W », « inox », « 32 mm »).",
    accrochesSecours: [
      "FAIT POUR DURER.",
      "L'OUTIL QUI NE VOUS LÂCHE PAS.",
      "DU SOLIDE, AU BON PRIX.",
      "TRAVAILLEZ SANS CASSER.",
      "LE CHANTIER PEUT COMPTER DESSUS.",
    ],
  },
  autre: {
    id: "autre",
    label: "Autre",
    tonAccroche: "Bénéfice concret en 6 mots max, jamais de cliché.",
    detailQuiVend: null,
    accrochesSecours: [
      "VOUS ALLEZ L'ADORER.",
      "LE BON CHOIX, AU BON MOMENT.",
      "IL N'ATTEND QUE VOUS.",
      "PENSÉ POUR VOUS SIMPLIFIER LA VIE.",
      "CRAQUEZ SANS REGRET.",
    ],
  },
};

/**
 * Valide une accroche IA contre les règles de copywriting ;
 * renvoie une accroche de secours de la catégorie en cas de violation.
 */
export function accrocheValideOuSecours(
  accroche: string | null | undefined,
  categorie: CategorieId,
): string {
  const secours = CATEGORIES[categorie].accrochesSecours;
  if (!accroche) return secours[0];

  const nbMots = accroche.trim().split(/\s+/).length;
  const minuscule = accroche.toLowerCase();
  const contientCliche = CLICHES_BANNIS.some((c) => minuscule.includes(c));

  if (nbMots > NB_MOTS_MAX_ACCROCHE || contientCliche) {
    // Choix stable (pas de hasard) : dépend de la longueur du texte refusé
    return secours[accroche.length % secours.length];
  }
  return accroche.toUpperCase();
}
