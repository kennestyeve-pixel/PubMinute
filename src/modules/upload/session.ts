import type { PhotoPrete } from "./types";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * Passage de la photo validée de l'écran A1 vers l'écran A2 (analyse).
 * sessionStorage suffit ici : tout reste sur le téléphone, rien n'est envoyé.
 * La persistance longue du brouillon (« Reprendre mon affiche en cours ? »)
 * arrive à l'étape « finitions transverses » (ARCHITECTURE.md §8).
 */

const CLE_PHOTO = "pubminute.photo-pour-analyse";

export function enregistrerPhotoPourAnalyse(photo: PhotoPrete): void {
  const brut = JSON.stringify(photo);
  try {
    sessionStorage.setItem(CLE_PHOTO, brut);
    tracer(`9b. sessionStorage.setItem(photo) réussi — longueur=${brut.length} o`);
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    tracer(`9b. ERREUR sessionStorage.setItem(photo) — longueur=${brut.length} o : ${message}`);
    throw erreur;
  }
}

/** Après « Nouvelle affiche » : on repart proprement. */
export function effacerPhotoPourAnalyse(): void {
  sessionStorage.removeItem(CLE_PHOTO);
}

/** Lecture brute (chaîne stable) — snapshot pour useSyncExternalStore. */
export function lirePhotoJsonPourAnalyse(): string | null {
  return sessionStorage.getItem(CLE_PHOTO);
}

export function analyserPhotoJson(brut: string | null): PhotoPrete | null {
  if (!brut) return null;
  try {
    return JSON.parse(brut) as PhotoPrete;
  } catch {
    return null;
  }
}
