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

import type { SousCategorieId } from "@/config/categories";

export type FondProduit =
  | { kind: "transparent" }
  | { kind: "couleur"; id: string; valeur: string }
  | { kind: "degrade"; id: string; de: string; vers: string };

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
  if (a.kind === "degrade" && b.kind === "degrade") return a.id === b.id;
  return true;
}

/** Style CSS du fond pour les aperçus écran (le damier « transparent » reste géré par l'appelant). */
export function styleCssFond(fond: FondProduit): { background: string } | null {
  if (fond.kind === "couleur") return { background: fond.valeur };
  if (fond.kind === "degrade") return { background: `linear-gradient(180deg, ${fond.de}, ${fond.vers})` };
  return null;
}

/**
 * Fond automatique par sous-catégorie visuelle (Smart Studio Engine, étape 6) :
 * chaque type de produit reçoit l'ambiance qui le met en valeur, sans aucune
 * intervention du commerçant. La palette manuelle de /preparer reste
 * l'override. Ajouter une ambiance = ajouter une entrée ici, rien d'autre.
 */
export const FOND_PAR_SOUS_CATEGORIE: Record<SousCategorieId, FondProduit> = {
  telephone: { kind: "degrade", id: "tech-sombre", de: "#1F2937", vers: "#0B1220" },
  ordinateur: { kind: "degrade", id: "bureau-moderne", de: "#EEF2F7", vers: "#D9E2EC" },
  televiseur: { kind: "degrade", id: "salon-sombre", de: "#2B2B33", vers: "#101014" },
  informatique: { kind: "degrade", id: "tech-nuit", de: "#1E293B", vers: "#0F172A" },
  console_jeux: { kind: "degrade", id: "gaming", de: "#2D1B4E", vers: "#0D0620" },
  electromenager: { kind: "couleur", id: "gris-froid", valeur: "#EDF1F4" },
  chaussures: FOND_BLANC,
  vetements: { kind: "couleur", id: "gris-chaud", valeur: "#F2EFEA" },
  sac: FOND_BEIGE,
  parfum: { kind: "degrade", id: "luxe-dore", de: "#3B2F1B", vers: "#120D06" },
  cosmetique: { kind: "degrade", id: "poudre", de: "#F7E8E8", vers: "#EED4D4" },
  montre_bijou: { kind: "degrade", id: "noir-luxe", de: "#1A1A1A", vers: "#000000" },
  quincaillerie: { kind: "degrade", id: "industriel", de: "#D8DBDE", vers: "#B8BEC4" },
  mobilier: { kind: "couleur", id: "beige-chaleureux", valeur: "#F5EDE2" },
  alimentation: { kind: "degrade", id: "chaleureux", de: "#FFF3E0", vers: "#FFE0B2" },
  boisson: { kind: "degrade", id: "frais", de: "#E3F2FD", vers: "#BBDEFB" },
  autre: FOND_BLANC,
};

export function fondPourSousCategorie(sousCategorie: SousCategorieId): FondProduit {
  return FOND_PAR_SOUS_CATEGORIE[sousCategorie] ?? FOND_PAR_DEFAUT;
}
