import type { PhotoPrete } from "./types";

/**
 * Contrôle qualité local, instantané et gratuit (état A1 « Photo trop
 * petite/floue »). On éduque sans bloquer : un seul critère objectif (la
 * taille) ; la détection de flou viendra si les tests commerçants la réclament.
 *
 * Retourne un CODE d'erreur — le texte affiché vient du module i18n/.
 */

export type CodeErreurPhoto = "photo_trop_petite";

/** En dessous de ce côté minimal, le détourage et l'affiche seront médiocres. */
const COTE_MINIMAL = 500;

/** Retourne le code d'erreur, ou null si la photo est exploitable. */
export function controlerPhoto(photo: PhotoPrete): CodeErreurPhoto | null {
  const petitCote = Math.min(photo.largeurOriginale, photo.hauteurOriginale);
  if (petitCote < COTE_MINIMAL) {
    return "photo_trop_petite";
  }
  return null;
}
