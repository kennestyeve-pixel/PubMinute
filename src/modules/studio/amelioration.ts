import { chargerImage } from "@/modules/preparation/compositeur";

/**
 * Amélioration automatique du produit détouré (Smart Studio Engine, étape 4).
 * Corrections BORNÉES pour rester réaliste (jamais un produit qui ne
 * ressemble plus à ce que le client recevra) :
 * - balance des blancs « gray-world » (gains par canal limités à ±12 %) ;
 * - étirement doux de la luminosité (percentiles 2-98, force 70 %) ;
 * - légère saturation (+8 %) ;
 * - netteté légère (masque flou 3×3, force 20 %).
 * 100 % canvas natif, uniquement sur les pixels opaques : l'alpha du
 * détourage n'est jamais altéré. Désactivable d'un seul point (constante).
 */

export const AMELIORATION_ACTIVE = true;

const SEUIL_ALPHA = 10;
const GAIN_BALANCE_MIN = 0.88;
const GAIN_BALANCE_MAX = 1.12;
const FORCE_CONTRASTE = 0.7;
const FORCE_SATURATION = 1.08;
const FORCE_NETTETE = 0.2;

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

export async function ameliorerImage(dataUrl: string): Promise<string> {
  if (!AMELIORATION_ACTIVE) return dataUrl;

  const image = await chargerImage(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imageData.data;
  const n = d.length;

  // --- Passe 1 : statistiques sur les pixels opaques (produit uniquement) ---
  let sommeR = 0;
  let sommeG = 0;
  let sommeB = 0;
  let nbOpaques = 0;
  const histo = new Uint32Array(256);
  for (let i = 0; i < n; i += 4) {
    if (d[i + 3] <= SEUIL_ALPHA) continue;
    sommeR += d[i];
    sommeG += d[i + 1];
    sommeB += d[i + 2];
    const lum = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    histo[Math.round(lum)] += 1;
    nbOpaques += 1;
  }
  if (nbOpaques === 0) return dataUrl;

  // Balance des blancs gray-world, gains bornés
  const moyR = sommeR / nbOpaques;
  const moyG = sommeG / nbOpaques;
  const moyB = sommeB / nbOpaques;
  const gris = (moyR + moyG + moyB) / 3;
  const gainR = Math.min(GAIN_BALANCE_MAX, Math.max(GAIN_BALANCE_MIN, gris / (moyR || 1)));
  const gainG = Math.min(GAIN_BALANCE_MAX, Math.max(GAIN_BALANCE_MIN, gris / (moyG || 1)));
  const gainB = Math.min(GAIN_BALANCE_MAX, Math.max(GAIN_BALANCE_MIN, gris / (moyB || 1)));

  // Percentiles 2-98 de luminosité pour l'étirement de contraste
  const cibleBas = nbOpaques * 0.02;
  const cibleHaut = nbOpaques * 0.98;
  let cumul = 0;
  let p2 = 0;
  let p98 = 255;
  for (let v = 0; v < 256; v += 1) {
    cumul += histo[v];
    if (cumul <= cibleBas) p2 = v;
    if (cumul <= cibleHaut) p98 = v;
  }
  const plage = Math.max(1, p98 - p2);

  // --- Passe 2 : application (balance + contraste + saturation) ---
  for (let i = 0; i < n; i += 4) {
    if (d[i + 3] <= SEUIL_ALPHA) continue;
    let r = d[i] * gainR;
    let g = d[i + 1] * gainG;
    let b = d[i + 2] * gainB;

    // Étirement doux : mélange entre valeur d'origine et valeur étirée
    r += FORCE_CONTRASTE * (((r - p2) / plage) * 255 - r);
    g += FORCE_CONTRASTE * (((g - p2) / plage) * 255 - g);
    b += FORCE_CONTRASTE * (((b - p2) / plage) * 255 - b);

    // Saturation légère autour de la luminance
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    r = lum + (r - lum) * FORCE_SATURATION;
    g = lum + (g - lum) * FORCE_SATURATION;
    b = lum + (b - lum) * FORCE_SATURATION;

    d[i] = clamp255(r);
    d[i + 1] = clamp255(g);
    d[i + 2] = clamp255(b);
  }

  // --- Passe 3 : netteté légère (masque flou croix 3×3), alpha intact ---
  if (FORCE_NETTETE > 0) {
    const source = new Uint8ClampedArray(d);
    const l = canvas.width;
    const h = canvas.height;
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < l - 1; x += 1) {
        const i = (y * l + x) * 4;
        if (source[i + 3] <= SEUIL_ALPHA) continue;
        for (let c = 0; c < 3; c += 1) {
          const centre = source[i + c];
          const voisins =
            (source[i - 4 + c] + source[i + 4 + c] + source[i - l * 4 + c] + source[i + l * 4 + c]) / 4;
          d[i + c] = clamp255(centre + FORCE_NETTETE * (centre - voisins));
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}
