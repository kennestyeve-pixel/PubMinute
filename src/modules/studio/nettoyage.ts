import type { NettoyeurServeur } from "./types";

/**
 * Client du nettoyage IA serveur (/api/nettoyage — niveau 2 de l'escalade).
 * Le serveur est aujourd'hui un point d'extension non branché (phase G du
 * plan : décision fondateur fournisseur/budget) : `disponible()` renvoie
 * false, donc le moteur ne demande jamais le consentement et passe
 * directement au niveau 3. Le jour de l'activation, seul le serveur change.
 */

export const nettoyeurServeurHttp: NettoyeurServeur = {
  async disponible(): Promise<boolean> {
    try {
      const reponse = await fetch("/api/nettoyage", { method: "GET" });
      if (!reponse.ok) return false;
      const donnees = (await reponse.json()) as { disponible?: unknown };
      return donnees.disponible === true;
    } catch {
      return false;
    }
  },

  async nettoyer(photoOriginaleDataUrl: string): Promise<string> {
    const reponse = await fetch("/api/nettoyage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photo: photoOriginaleDataUrl }),
    });
    if (!reponse.ok) throw new Error(`/api/nettoyage : HTTP ${reponse.status}`);
    const donnees = (await reponse.json()) as { photoNettoyee?: unknown };
    if (typeof donnees.photoNettoyee !== "string") {
      throw new Error("/api/nettoyage : réponse sans photoNettoyee");
    }
    return donnees.photoNettoyee;
  },
};
