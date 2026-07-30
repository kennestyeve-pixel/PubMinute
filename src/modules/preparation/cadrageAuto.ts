import { calculerEchelleBase, chargerImage, RATIO_RAYON_FOND, type DimensionsCanevas } from "./compositeur";
import { TRANSFORM_PAR_DEFAUT, type TransformProduit } from "./types";

/**
 * Cadrage automatique : détecte la boîte englobante des pixels non
 * transparents du détourage et calcule le transform qui la centre et
 * l'ajuste dans le canevas cible — c'est ce qui garantit, dès l'arrivée sur
 * l'écran « Préparer le produit », un rendu propre et centré sans que le
 * commerçant touche à rien. Réutilisée aussi par le bouton « Recentrer ».
 */

/** Ignore le bruit quasi transparent laissé par le détourage. */
const SEUIL_ALPHA = 10;
/**
 * Fraction du canevas dans laquelle le produit doit tenir après recentrage.
 * Dérivée du diamètre du disque de fond (`RATIO_RAYON_FOND`, compositeur.ts)
 * plutôt qu'un chiffre indépendant : le produit doit rester DANS le disque,
 * pas dans tout le rectangle — sans quoi il déborderait du fond composé (et
 * donc du halo du thème derrière lui) malgré un fond désormais circulaire.
 * Le facteur 0.78 laisse un léger anneau de fond visible autour du produit.
 */
const MARGE_CADRAGE = RATIO_RAYON_FOND * 2 * 0.78;
/** Garde-fou : évite un zoom délirant si la boîte détectée est minuscule (détourage très agressif). */
const ECHELLE_MAX = 3;

export async function calculerCadrageAuto(
  photoDetoureeUrl: string,
  dimensions: DimensionsCanevas,
): Promise<TransformProduit> {
  const image = await chargerImage(photoDetoureeUrl);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return TRANSFORM_PAR_DEFAUT;

  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  let minX = canvas.width;
  let minY = canvas.height;
  let maxX = 0;
  let maxY = 0;
  let trouve = false;
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const alpha = data[(y * canvas.width + x) * 4 + 3];
      if (alpha > SEUIL_ALPHA) {
        trouve = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (!trouve) return TRANSFORM_PAR_DEFAUT;

  const boiteLargeur = maxX - minX + 1;
  const boiteHauteur = maxY - minY + 1;
  const centreBoiteX = minX + boiteLargeur / 2;
  const centreBoiteY = minY + boiteHauteur / 2;

  const echelleBase = calculerEchelleBase(image.naturalWidth, image.naturalHeight, dimensions);
  const echelleCible = Math.min(
    (dimensions.largeur * MARGE_CADRAGE) / boiteLargeur,
    (dimensions.hauteur * MARGE_CADRAGE) / boiteHauteur,
  );
  const echelle = Math.min(echelleCible / echelleBase, ECHELLE_MAX);
  const echelleFinale = echelleBase * echelle;

  return {
    echelle,
    x: (echelleFinale * (image.naturalWidth / 2 - centreBoiteX)) / dimensions.largeur,
    y: (echelleFinale * (image.naturalHeight / 2 - centreBoiteY)) / dimensions.hauteur,
  };
}
