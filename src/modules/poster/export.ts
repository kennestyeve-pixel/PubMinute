import { toBlob } from "html-to-image";
import { tracer } from "@/modules/diagnostic/journal";

/** Nom de fichier PNG à partir du nom produit — ASCII, pas d'espaces/accents. */
export function nomFichierPoster(nomProduit: string, suffixe = ""): string {
  const slug = nomProduit
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `pubminute-${slug || "affiche"}${suffixe ? `-${suffixe}` : ""}.png`;
}

/** html-to-image attend un requestAnimationFrame en interne pour finaliser
 * le rendu — sévèrement throttlé si l'onglet passe en arrière-plan pendant
 * l'export (ex. l'utilisateur bascule vers WhatsApp). Sans garde-fou,
 * l'export resterait bloqué indéfiniment au lieu d'échouer proprement. */
const DELAI_MAX_EXPORT_MS = 20000;

/**
 * Rasterise le nœud DOM du template (rendu à résolution native, hors écran)
 * en PNG — le résultat est mécaniquement identique à l'écran puisque
 * html-to-image sérialise le DOM réellement rendu, pas une reconstruction
 * manuelle sur <canvas> qui pourrait diverger.
 */
export async function rasteriserPoster(noeud: HTMLElement): Promise<Blob> {
  tracer("10a. rasteriserPoster() — toBlob() démarré");
  const blob = await Promise.race([
    toBlob(noeud, { pixelRatio: 1 }),
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Export PNG : délai dépassé (${DELAI_MAX_EXPORT_MS / 1000}s)`)),
        DELAI_MAX_EXPORT_MS,
      ),
    ),
  ]);
  if (!blob) {
    tracer("10b. ERREUR — toBlob() a renvoyé null");
    throw new Error("Export PNG impossible (toBlob a renvoyé null)");
  }
  tracer(`10b. toBlob() résolu — ${blob.size} o`);
  return blob;
}

/** Téléchargement classique (<a download>) — finit dans le dossier
 * Téléchargements de l'appareil, pas dans la Galerie Photos. Action
 * explicite « Télécharger » dans Mes affiches ; repli de dernier recours
 * pour « Enregistrer »/« Partager » quand le partage de fichiers est
 * indisponible (desktop, ou contexte non sécurisé — voir partagerPoster). */
export async function telechargerPoster(blob: Blob, nomFichier: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nomFichier;
  document.body.appendChild(lien);
  lien.click();
  document.body.removeChild(lien);
  URL.revokeObjectURL(url);
  tracer("11c. Téléchargement classique déclenché");
}

export type ResultatPartage = "partage" | "annule" | "indisponible" | "erreur";

/**
 * Ouvre le menu de partage natif Android avec le fichier PNG — seul moyen
 * fiable d'atterrir dans la Galerie Photos (« Enregistrer l'image » dans le
 * menu). Exige un contexte sécurisé (https, ou http://localhost) : renvoie
 * "indisponible" sur http://<ip-lan> utilisé pour les tests réseau, et sur
 * desktop (pas d'API de partage de fichiers).
 */
export async function partagerPoster(blob: Blob, nomFichier: string): Promise<ResultatPartage> {
  const fichier = new File([blob], nomFichier, { type: "image/png" });

  if (!(typeof navigator.canShare === "function" && navigator.canShare({ files: [fichier] }))) {
    tracer("11a. navigator.share() indisponible (contexte non sécurisé ou navigateur desktop)");
    return "indisponible";
  }

  tracer("11a. navigator.share() disponible — ouverture du menu de partage");
  try {
    await navigator.share({ files: [fichier] });
    tracer("11b. navigator.share() résolu (partage effectué)");
    return "partage";
  } catch (erreur) {
    if (erreur instanceof Error && erreur.name === "AbortError") {
      tracer("11b. navigator.share() annulé par l'utilisateur");
      return "annule";
    }
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    tracer(`11b. ERREUR navigator.share() : ${message}`);
    return "erreur";
  }
}

/**
 * Bouton unique « Enregistrer » (écran affiche) : partage natif si possible
 * (meilleure chance d'atterrir dans la Galerie), sinon téléchargement
 * classique. Voir partagerPoster()/telechargerPoster() pour les actions
 * séparées et explicites de l'écran « Mes affiches ».
 *
 * Le repli sur le téléchargement s'applique aussi à "erreur" (pas seulement
 * "indisponible") : sans ça, un navigator.share() qui existe mais échoue
 * réellement (permission refusée, fichier trop lourd…) ne faisait RIEN —
 * le commerçant tapait « Enregistrer » en croyant que ça avait marché, sans
 * repli ni message, et perdait potentiellement son affiche.
 */
export async function enregistrerOuPartagerPoster(blob: Blob, nomFichier: string): Promise<void> {
  const resultat = await partagerPoster(blob, nomFichier);
  if (resultat === "indisponible" || resultat === "erreur") {
    await telechargerPoster(blob, nomFichier);
  }
}
