import type { ReactNode } from "react";
import type { CategorieId } from "@/config/categories";

/** Données nécessaires au rendu d'une affiche (DESIGN-AFFICHE.md §5). */
export interface AfficheData {
  /** Photo du produit détourée (URL ou data-URL). */
  photoUrl?: string;
  /**
   * Alternative à photoUrl pour les démos/tests : un visuel React
   * (ex. SVG de substitution tant que le module background/ n'existe pas).
   */
  produitVisuel?: ReactNode;
  nomProduit: string;
  /** « Détail qui vend » extrait par l'IA selon la catégorie (ex. « 128 Go »). */
  detailQuiVend?: string | null;
  accroche: string;
  categorie: CategorieId;
  /** Prix en FCFA. null → badge « PRIX EN MP » (déconseillé). */
  prix: number | null;
  /** Ancien prix facultatif → prix barré + fanion « –XX % » auto. */
  ancienPrix?: number | null;
  telephone: string;
  /** « Boutique — Ville » (placeholder guidé, DESIGN-AFFICHE.md §4.3). */
  boutique?: string;
}
