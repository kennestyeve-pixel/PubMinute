import { moteurDetourage } from "@/modules/background";
import type { BoiteProduit } from "@/modules/detection";
import { chargerImage } from "@/modules/preparation/compositeur";
import { tracer } from "@/modules/diagnostic/journal";

/**
 * Recadrage intelligent (niveau 1 de l'escalade qualité) : les modèles de
 * saillance (@imgly/isnet) excellent quand le produit REMPLIT le cadre. Si le
 * premier détourage laisse des parasites, on recadre la photo d'ORIGINE sur
 * la boîte englobante du produit fournie par l'analyse Claude (avec une marge
 * de sécurité), puis on relance le même détourage local sur ce cadre resserré.
 * 100 % local : zéro coût serveur, la photo ne quitte pas l'appareil.
 */

/** Marge autour de la boîte produit, en fraction de sa taille (air respirable + tolérance bbox IA). */
const MARGE_BOITE = 0.1;

export async function recadrerEtRedetourer(
  photoOriginaleUrl: string,
  boite: BoiteProduit,
): Promise<string> {
  const image = await chargerImage(photoOriginaleUrl);
  const largeurPx = (boite.largeur / 100) * image.naturalWidth;
  const hauteurPx = (boite.hauteur / 100) * image.naturalHeight;
  const margeX = largeurPx * MARGE_BOITE;
  const margeY = hauteurPx * MARGE_BOITE;

  const x = Math.max(0, (boite.x / 100) * image.naturalWidth - margeX);
  const y = Math.max(0, (boite.y / 100) * image.naturalHeight - margeY);
  const largeur = Math.min(image.naturalWidth - x, largeurPx + margeX * 2);
  const hauteur = Math.min(image.naturalHeight - y, hauteurPx + margeY * 2);

  if (largeur < 32 || hauteur < 32) {
    throw new Error("Boîte produit trop petite pour un recadrage utile");
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(largeur);
  canvas.height = Math.round(hauteur);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Contexte canvas 2D indisponible");
  ctx.drawImage(image, x, y, largeur, hauteur, 0, 0, canvas.width, canvas.height);

  // JPEG : c'est un cadre de la photo d'origine (pas d'alpha), plus léger pour le worker.
  const cadreDataUrl = canvas.toDataURL("image/jpeg", 0.92);
  tracer(
    `15c. Recadrage intelligent : cadre ${canvas.width}×${canvas.height} (boîte IA ${Math.round(boite.largeur)}×${Math.round(boite.hauteur)} %)`,
  );
  return moteurDetourage.detourer(cadreDataUrl);
}
