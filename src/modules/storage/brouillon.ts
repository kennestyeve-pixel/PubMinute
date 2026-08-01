import type { CategorieId, SousCategorieId } from "@/config/categories";

/**
 * AfficheDraft (ARCHITECTURE.md §7) — le brouillon qui voyage de l'écran A2
 * (analyse + saisie) vers l'écran A3 (aperçu final). sessionStorage : tout
 * reste sur le téléphone. La persistance longue (« Reprendre mon affiche en
 * cours ? ») arrive aux finitions transverses.
 */

export interface BrouillonAffiche {
  /** Photo détourée, prête à poser sur le template. */
  photoDetoureeUrl: string;
  /**
   * Sous-catégorie visuelle (Smart Studio Engine) — affine le choix du thème
   * sur /affiche. Optionnelle : les brouillons antérieurs restent valides.
   */
  sousCategorie?: SousCategorieId;
  nomProduit: string;
  detailQuiVend: string | null;
  accroche: string;
  categorie: CategorieId;
  prix: number;
  telephone: string;
  boutique: string;
}

const CLE_BROUILLON = "pubminute.brouillon-affiche";

export function enregistrerBrouillon(brouillon: BrouillonAffiche): void {
  sessionStorage.setItem(CLE_BROUILLON, JSON.stringify(brouillon));
}

export function effacerBrouillon(): void {
  sessionStorage.removeItem(CLE_BROUILLON);
}

/** Lecture brute (chaîne stable) — snapshot pour useSyncExternalStore. */
export function lireBrouillonJson(): string | null {
  return sessionStorage.getItem(CLE_BROUILLON);
}

export function analyserBrouillonJson(
  brut: string | null,
): BrouillonAffiche | null {
  if (!brut) return null;
  try {
    return JSON.parse(brut) as BrouillonAffiche;
  } catch {
    return null;
  }
}
