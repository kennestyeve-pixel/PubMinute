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
  if (fond.kind === "transparent") return; // canevas vide (alpha 0)

  if (fond.kind === "couleur") {
    ctx.fillStyle = fond.valeur;
  } else {
    // Dégradé vertical sur la hauteur du disque — ambiance par sous-catégorie.
    const rayon = dimensions.largeur * RATIO_RAYON_FOND;
    const cy = dimensions.hauteur / 2;
    const degrade = ctx.createLinearGradient(0, cy - rayon, 0, cy + rayon);
    degrade.addColorStop(0, fond.de);
    degrade.addColorStop(1, fond.vers);
    ctx.fillStyle = degrade;
  }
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

/** Boîte englobante des pixels opaques (échantillonnage 1 px sur 2 — précision largement suffisante pour l'ombre). */
function boiteOpaque(
  image: HTMLImageElement,
): { minX: number; maxX: number; maxY: number } | null {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = canvas.width;
  let maxX = 0;
  let maxY = 0;
  let trouve = false;
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (data[(y * canvas.width + x) * 4 + 3] > 10) {
        trouve = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return trouve ? { minX, maxX, maxY } : null;
}

/**
 * Ombre de contact réaliste (Smart Studio Engine, étape 5) : ellipse en
 * dégradé radial sous le produit, CLIPPÉE au disque de fond — le produit ne
 * « flotte » plus. Ancrée sur le bas des pixels OPAQUES du détourage (pas sur
 * le bas de l'image, qui inclut souvent des marges transparentes). Omise sur
 * fond transparent (pas de sol sur lequel porter).
 */
function dessinerOmbre(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  geometrie: ReturnType<typeof calculerGeometrieRendu>,
  dimensions: DimensionsCanevas,
): void {
  const boite = boiteOpaque(image);
  if (!boite) return;

  const largeurOpaque = ((boite.maxX - boite.minX) / image.naturalWidth) * geometrie.largeur;
  const centreX =
    geometrie.x + (((boite.minX + boite.maxX) / 2) / image.naturalWidth) * geometrie.largeur;
  // Légèrement AU-DESSUS du bas visible du produit : l'objet semble posé, pas décollé.
  const centreY = geometrie.y + (boite.maxY / image.naturalHeight) * geometrie.hauteur * 0.995;
  const rayonX = Math.max(largeurOpaque * 0.42, 12);
  const rayonY = Math.max(rayonX * 0.14, 8);

  ctx.save();
  ctx.beginPath();
  ctx.arc(
    dimensions.largeur / 2,
    dimensions.hauteur / 2,
    dimensions.largeur * RATIO_RAYON_FOND,
    0,
    Math.PI * 2,
  );
  ctx.clip();

  const degrade = ctx.createRadialGradient(centreX, centreY, 0, centreX, centreY, rayonX);
  degrade.addColorStop(0, "rgba(0,0,0,0.22)");
  degrade.addColorStop(0.6, "rgba(0,0,0,0.10)");
  degrade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = degrade;
  ctx.beginPath();
  ctx.ellipse(centreX, centreY, rayonX, rayonY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface OptionsComposition {
  /** Ombre de contact sous le produit (ignorée si fond transparent). Défaut : true. */
  ombre?: boolean;
}

export async function composerProduit(
  photoDetoureeUrl: string,
  fond: FondProduit,
  transform: TransformProduit,
  dimensions: DimensionsCanevas,
  options: OptionsComposition = {},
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
  if ((options.ombre ?? true) && fond.kind !== "transparent") {
    dessinerOmbre(ctx, image, geometrie, dimensions);
  }
  ctx.drawImage(image, geometrie.x, geometrie.y, geometrie.largeur, geometrie.hauteur);

  return canvas.toDataURL("image/png");
}
