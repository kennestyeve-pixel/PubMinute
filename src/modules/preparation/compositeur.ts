import type { FondProduit } from "./fonds";
import type { TransformProduit } from "./types";

/**
 * Compositeur canvas : pose le produit détouré sur le fond choisi, à la
 * position/zoom voulus, et aplatit le tout en un seul data-URL PNG (alpha
 * préservé pour le fond « transparent »). Utilisée à la fois pour l'aperçu
 * live (throttlé) de l'écran « Préparer le produit » et pour l'image finale
 * transmise à l'affiche — même fonction, donc l'aperçu ne peut jamais
 * diverger du résultat réellement enregistré.
 */

export interface DimensionsCanevas {
  largeur: number;
  hauteur: number;
}

/**
 * Rayon du disque de fond, en fraction de la largeur du canevas (0.4 ⇒
 * diamètre = 80 % de la largeur). Un fond « couleur » n'est PAS un
 * rectangle plein : posé dans la zone produit de l'affiche, un rectangle à
 * coins carrés déborderait du halo décoratif du thème (cercle/blob derrière
 * le produit, cf. PosterTemplate.tsx) et le recouvrirait — régression
 * constatée sur appareil réel. 0.4 est calibré sur le plus petit halo du
 * catalogue de thèmes (« Blanc minimaliste », 560 px de diamètre sur un
 * canevas 1080 ⇒ rayon 280 ≈ 0,47 de la largeur de la zone produit) avec une
 * marge de sécurité, pour rester visuellement à l'intérieur du halo quel
 * que soit le thème tiré par /affiche.
 */
export const RATIO_RAYON_FOND = 0.4;

export function chargerImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image de produit illisible"));
    image.src = url;
  });
}

/** Échelle qui fait tenir l'image entière (avant `transform.echelle`) dans le canevas cible. */
export function calculerEchelleBase(
  largeurNaturelle: number,
  hauteurNaturelle: number,
  dimensions: DimensionsCanevas,
): number {
  return Math.min(dimensions.largeur / largeurNaturelle, dimensions.hauteur / hauteurNaturelle);
}

/**
 * Géométrie finale (position + taille) de l'image sur le canevas pour un
 * transform donné. `transform.x`/`transform.y` sont des fractions de la
 * largeur/hauteur du canevas — indépendantes de la résolution utilisée,
 * ce qui permet à l'éditeur (petit aperçu écran) et à la composition finale
 * (résolution ×2) de partager exactement le même transform.
 */
export function calculerGeometrieRendu(
  largeurNaturelle: number,
  hauteurNaturelle: number,
  transform: TransformProduit,
  dimensions: DimensionsCanevas,
) {
  const echelle = calculerEchelleBase(largeurNaturelle, hauteurNaturelle, dimensions) * transform.echelle;
  const largeurDessin = largeurNaturelle * echelle;
  const hauteurDessin = hauteurNaturelle * echelle;
  const centreX = dimensions.largeur * (0.5 + transform.x);
  const centreY = dimensions.hauteur * (0.5 + transform.y);
  return {
    echelle,
    x: centreX - largeurDessin / 2,
    y: centreY - hauteurDessin / 2,
    largeur: largeurDessin,
    hauteur: hauteurDessin,
  };
}

function dessinerFond(
  ctx: CanvasRenderingContext2D,
  fond: FondProduit,
  dimensions: DimensionsCanevas,
): void {
  if (fond.kind === "couleur") {
    ctx.fillStyle = fond.valeur;
    ctx.beginPath();
    ctx.arc(
      dimensions.largeur / 2,
      dimensions.hauteur / 2,
      dimensions.largeur * RATIO_RAYON_FOND,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  // "transparent" : rien à dessiner, le canevas reste vide (alpha 0).
}

export async function composerProduit(
  photoDetoureeUrl: string,
  fond: FondProduit,
  transform: TransformProduit,
  dimensions: DimensionsCanevas,
): Promise<string> {
  const image = await chargerImage(photoDetoureeUrl);
  const canvas = document.createElement("canvas");
  canvas.width = dimensions.largeur;
  canvas.height = dimensions.hauteur;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Contexte canvas 2D indisponible");

  dessinerFond(ctx, fond, dimensions);
  const geometrie = calculerGeometrieRendu(
    image.naturalWidth,
    image.naturalHeight,
    transform,
    dimensions,
  );
  ctx.drawImage(image, geometrie.x, geometrie.y, geometrie.largeur, geometrie.hauteur);

  return canvas.toDataURL("image/png");
}
