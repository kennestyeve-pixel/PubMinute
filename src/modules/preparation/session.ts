import type { CategorieId, SousCategorieId } from "@/config/categories";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * Passage du produit détouré + saisie commerçant de l'écran A2 (analyse)
 * vers le nouvel écran « Préparer le produit ». Même pattern que
 * modules/upload/session.ts (A1 → A2) : sessionStorage, tout reste sur le
 * téléphone.
 */

export interface ProduitPourPreparation {
  /** Photo brute importée (avant détourage) — sert au bouton « Avant / Après ». */
  photoOriginaleUrl: string;
  /** Photo détourée, prête à être posée sur un fond. */
  photoDetoureeUrl: string;
  /** Sous-catégorie visuelle (fond automatique) — optionnelle pour compatibilité. */
  sousCategorie?: SousCategorieId;
  nomProduit: string;
  detailQuiVend: string | null;
  accroche: string;
  categorie: CategorieId;
  prix: number;
  telephone: string;
  boutique: string;
}

const CLE_PRODUIT = "pubminute.produit-pour-preparation";

export function enregistrerProduitPourPreparation(produit: ProduitPourPreparation): void {
  const brut = JSON.stringify(produit);
  try {
    sessionStorage.setItem(CLE_PRODUIT, brut);
    tracer(`13a. sessionStorage.setItem(produit-pour-preparation) réussi — longueur=${brut.length} o`);
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    tracer(`13a. ERREUR sessionStorage.setItem(produit-pour-preparation) : ${message}`);
    throw erreur;
  }
}

export function effacerProduitPourPreparation(): void {
  sessionStorage.removeItem(CLE_PRODUIT);
}

/** Lecture brute (chaîne stable) — snapshot pour useSyncExternalStore. */
export function lireProduitJsonPourPreparation(): string | null {
  return sessionStorage.getItem(CLE_PRODUIT);
}

export function analyserProduitJson(brut: string | null): ProduitPourPreparation | null {
  if (!brut) return null;
  try {
    return JSON.parse(brut) as ProduitPourPreparation;
  } catch {
    return null;
  }
}
