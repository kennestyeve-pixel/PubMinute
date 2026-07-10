/** Types du module upload/ — import photo (écran A1, ARCHITECTURE.md §4). */

/** Photo importée, compressée et prête pour l'analyse (écran A2). */
export interface PhotoPrete {
  /** Data-URL JPEG, côté le plus long ≤ 1280 px (contrainte data : ARCHITECTURE.md §1). */
  dataUrl: string;
  /** Dimensions après compression. */
  largeur: number;
  hauteur: number;
  /** Dimensions du fichier d'origine — servent au contrôle qualité local. */
  largeurOriginale: number;
  hauteurOriginale: number;
}
