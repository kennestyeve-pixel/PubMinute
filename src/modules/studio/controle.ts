import { tracer } from "@/modules/diagnostic/journal";
import type { ControleurQualite, ParasiteId, VerdictControle } from "./types";

/**
 * Client du contrôle qualité (/api/controle, Claude vision). Le découpage est
 * réduit à ≤ 512 px avant envoi : ~30-60 Ko sur le réseau (contrainte réseau
 * lent documentée dans moteur-imgly.ts), jamais l'image pleine résolution.
 *
 * Règle d'or : ce contrôleur ne BLOQUE jamais le pipeline. Tout échec
 * (réseau, API, clé absente) est traité comme un verdict « passé » — même
 * philosophie que le secours silencieux de l'analyse (décision CEO du 14/07 :
 * l'affiche sort toujours).
 */

const TAILLE_MAX_CONTROLE = 512;

const VERDICT_PASSE: VerdictControle = {
  decoupagePropre: true,
  parasites: [],
  produitComplet: true,
};

/** Réduit le découpage pour l'envoi (WebP avec alpha, qualité 0.8). */
async function reduirePourControle(dataUrl: string): Promise<string> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Découpage illisible"));
    img.src = dataUrl;
  });
  const echelle = Math.min(
    1,
    TAILLE_MAX_CONTROLE / Math.max(image.naturalWidth, image.naturalHeight),
  );
  if (echelle === 1) return dataUrl;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * echelle);
  canvas.height = Math.round(image.naturalHeight * echelle);
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.8);
}

export const controleurQualiteClaude: ControleurQualite = {
  async controler(decoupageDataUrl: string): Promise<VerdictControle> {
    try {
      const reduit = await reduirePourControle(decoupageDataUrl);
      const reponse = await fetch("/api/controle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decoupage: reduit }),
      });
      if (!reponse.ok) throw new Error(`/api/controle : HTTP ${reponse.status}`);
      const donnees = (await reponse.json()) as {
        decoupagePropre?: unknown;
        parasites?: unknown;
        produitComplet?: unknown;
      };
      return {
        decoupagePropre: donnees.decoupagePropre !== false,
        parasites: Array.isArray(donnees.parasites)
          ? (donnees.parasites.filter((p) => typeof p === "string") as ParasiteId[])
          : [],
        produitComplet: donnees.produitComplet !== false,
      };
    } catch (erreur) {
      // Jamais bloquant : sans contrôle, le pipeline continue avec le découpage tel quel.
      const message = erreur instanceof Error ? erreur.message : String(erreur);
      tracer(`15b. Contrôle qualité indisponible, verdict « passé » : ${message}`);
      return VERDICT_PASSE;
    }
  },
};
