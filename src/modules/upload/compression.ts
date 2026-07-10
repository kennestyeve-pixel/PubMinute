import type { PhotoPrete } from "./types";

/**
 * Compression locale des photos avant tout traitement (ARCHITECTURE.md §1 et
 * A1 « Interactions ») : côté le plus long ramené à 1280 px, JPEG qualité 0,85.
 * ~3,5 Mo de data économisés par affiche, analyse ~3× plus rapide. 0 appel serveur.
 */

export const COTE_MAX = 1280;
const QUALITE_JPEG = 0.85;

/** Charge un fichier image du téléphone et le compresse pour l'analyse. */
export function preparerPhoto(fichier: File): Promise<PhotoPrete> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fichier);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      try {
        resolve(compresser(image));
      } catch (erreur) {
        reject(erreur);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Fichier image illisible"));
    };
    image.src = url;
  });
}

function compresser(image: HTMLImageElement): PhotoPrete {
  const largeurOriginale = image.naturalWidth;
  const hauteurOriginale = image.naturalHeight;

  const echelle = Math.min(1, COTE_MAX / Math.max(largeurOriginale, hauteurOriginale));
  const largeur = Math.round(largeurOriginale * echelle);
  const hauteur = Math.round(hauteurOriginale * echelle);

  const canvas = document.createElement("canvas");
  canvas.width = largeur;
  canvas.height = hauteur;
  const contexte = canvas.getContext("2d");
  if (!contexte) throw new Error("Canvas indisponible");
  contexte.drawImage(image, 0, 0, largeur, hauteur);

  return {
    dataUrl: canvas.toDataURL("image/jpeg", QUALITE_JPEG),
    largeur,
    hauteur,
    largeurOriginale,
    hauteurOriginale,
  };
}
