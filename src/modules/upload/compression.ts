import type { PhotoPrete } from "./types";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * Compression locale des photos avant tout traitement (ARCHITECTURE.md §1 et
 * A1 « Interactions ») : côté le plus long ramené à 1280 px, JPEG qualité 0,85.
 * ~3,5 Mo de data économisés par affiche, analyse ~3× plus rapide. 0 appel serveur.
 */

export const COTE_MAX = 1280;
const QUALITE_JPEG = 0.85;

/** Charge un fichier image du téléphone et le compresse pour l'analyse. */
export function preparerPhoto(fichier: File): Promise<PhotoPrete> {
  tracer("5. Entrée dans preparerPhoto()");
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fichier);
    tracer("6. URL de preview créée (URL.createObjectURL)");
    const image = new Image();

    image.onload = () => {
      tracer("6b. img.onload déclenché, naturalWidth=" + image.naturalWidth + ", naturalHeight=" + image.naturalHeight);
      URL.revokeObjectURL(url);
      try {
        const resultat = compresser(image);
        tracer("6h. compresser() terminé sans exception — resolve(preparerPhoto)");
        resolve(resultat);
      } catch (erreur) {
        tracer("6h. ERREUR pendant compresser() : " + (erreur instanceof Error ? erreur.message : String(erreur)));
        reject(erreur);
      }
    };
    image.onerror = () => {
      tracer("6b. img.onerror déclenché — fichier illisible par <img>");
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
  tracer(`6c. Canvas créé (${largeur}x${hauteur})`);

  const contexte = canvas.getContext("2d");
  if (!contexte) {
    tracer("6d. ERREUR — canvas.getContext(\"2d\") a renvoyé null");
    throw new Error("Canvas indisponible");
  }
  tracer("6d. Contexte 2D obtenu");

  contexte.drawImage(image, 0, 0, largeur, hauteur);
  tracer("6e. drawImage() terminé");

  const dataUrl = canvas.toDataURL("image/jpeg", QUALITE_JPEG);
  tracer(`6f. canvas.toDataURL() terminé — JPEG généré, longueur=${dataUrl.length}`);

  const resultat: PhotoPrete = {
    dataUrl,
    largeur,
    hauteur,
    largeurOriginale,
    hauteurOriginale,
  };
  tracer("6g. Objet PhotoPrete construit");
  return resultat;
}
