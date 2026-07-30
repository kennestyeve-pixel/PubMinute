/**
 * Types du module preparation/ — étape « Préparer le produit » (entre
 * l'analyse et l'affiche finale).
 */

export interface TransformProduit {
  /** Décalage horizontal du centre du produit, en fraction de la largeur du canevas (0 = centré). */
  x: number;
  /** Décalage vertical du centre du produit, en fraction de la hauteur du canevas (0 = centré). */
  y: number;
  /** Multiplicateur appliqué à l'ajustement « contain » de base (1 = ajustement d'origine). */
  echelle: number;
}

export const TRANSFORM_PAR_DEFAUT: TransformProduit = { x: 0, y: 0, echelle: 1 };

/**
 * Ratio fixe de la zone produit du poster (PosterTemplate.tsx : 594×620) —
 * partagé par l'éditeur (aperçu réduit) et la composition finale (résolution
 * ×2 pour un export net), pour un rendu bord-à-bord sans marge une fois posé
 * dans la boîte `objectFit: "contain"` du template.
 */
export const DIMENSIONS_COMPOSITION = { largeur: 1188, hauteur: 1240 };
