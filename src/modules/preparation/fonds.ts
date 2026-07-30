/**
 * Registre des fonds disponibles pour la préparation du produit.
 *
 * Modulaire par construction (comme le switch d'implémentation de
 * modules/background/index.ts) : `kind` est un type discriminé pensé pour
 * accueillir plus tard de nouvelles familles (dégradés, images Lifestyle,
 * textures, génération IA…) sans casser les fonds « couleur »/« transparent »
 * déjà en place — ajouter une famille = ajouter une variante de `kind` + son
 * cas dans modules/preparation/compositeur.ts, sans toucher au reste.
 */

export type FondProduit =
  | { kind: "transparent" }
  | { kind: "couleur"; id: string; valeur: string };

export const FOND_TRANSPARENT: FondProduit = { kind: "transparent" };
export const FOND_BLANC: FondProduit = { kind: "couleur", id: "blanc", valeur: "#FFFFFF" };
export const FOND_NOIR: FondProduit = { kind: "couleur", id: "noir", valeur: "#000000" };
export const FOND_GRIS_CLAIR: FondProduit = { kind: "couleur", id: "gris-clair", valeur: "#E8E8E8" };
export const FOND_BEIGE: FondProduit = { kind: "couleur", id: "beige", valeur: "#F0E4D3" };
export const FOND_BLEU_TRES_CLAIR: FondProduit = { kind: "couleur", id: "bleu-tres-clair", valeur: "#E3F2FD" };

/** Fond par défaut à l'arrivée sur l'écran : rendu propre immédiat, sans effort. */
export const FOND_PAR_DEFAUT: FondProduit = FOND_BLANC;

/** Swatches proposés (hors « personnalisé », piloté séparément par le sélecteur de couleur). */
export const FONDS_PAR_DEFAUT: FondProduit[] = [
  FOND_BLANC,
  FOND_NOIR,
  FOND_GRIS_CLAIR,
  FOND_BEIGE,
  FOND_BLEU_TRES_CLAIR,
  FOND_TRANSPARENT,
];

export function fondPersonnalise(valeur: string): FondProduit {
  return { kind: "couleur", id: "personnalise", valeur };
}

export function fondsEgaux(a: FondProduit, b: FondProduit): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "couleur" && b.kind === "couleur") return a.id === b.id && a.valeur === b.valeur;
  return true;
}
