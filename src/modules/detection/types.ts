import type { CategorieId, SousCategorieId } from "@/config/categories";
import type { Langue } from "@/modules/i18n";

/** Types du module detection/ — analyse produit + contenu marketing (STACK.md §4). */

/**
 * Boîte englobante approximative du produit sur la photo d'ORIGINE, en
 * pourcentages (0–100) de la largeur/hauteur de l'image. Sert au recadrage
 * intelligent du Smart Studio Engine (2ᵉ passe de détourage sur un cadre
 * resserré autour du produit).
 */
export interface BoiteProduit {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
}

/**
 * Ce que le moteur renvoie pour UNE photo. Analyse du produit ET génération
 * du contenu sont volontairement dans le même résultat : décision STACK.md,
 * un seul appel API fait les deux (coût ≈ 2,5 FCFA/affiche au lieu de 5).
 */
export interface ResultatAnalyse {
  /** Analyse du produit. */
  nomProduit: string;
  categorie: CategorieId;
  /** Sous-catégorie visuelle (fond auto, ombre, thème) — jamais utilisée pour le copywriting. */
  sousCategorie: SousCategorieId;
  /** « Détail qui vend » selon la catégorie (ex. « 128 Go »), ou null. */
  detailQuiVend: string | null;
  /** Contenu généré : l'accroche, déjà passée par accrocheValideOuSecours(). */
  accroche: string;
  /** Position du produit sur la photo, ou null si non déterminée. */
  boiteProduit: BoiteProduit | null;
}

/**
 * Interface unique du moteur d'analyse. L'écran A2 ne connaît que ce contrat :
 * moteur simulé aujourd'hui, Claude (claude-haiku-4-5, vision + structured
 * outputs) à l'étape suivante, sans toucher à l'UI.
 *
 * `langue` : le contenu de l'affiche (accroche) suit la langue active de
 * l'app — accroches de secours i18n aujourd'hui, génération par produit et
 * par langue avec l'API demain (décision CEO du 12/07).
 */
export interface MoteurAnalyse {
  analyser(photoDataUrl: string, langue: Langue): Promise<ResultatAnalyse>;
}
