import type { MoteurDetourage } from "./types";

/**
 * Détourage SIMULÉ — décision CEO : valider le flux complet A1 → A3 sans
 * dépendre d'aucun moteur réel. Retourne la photo telle quelle après un délai
 * réaliste (2–5 s sur un Android récent d'après STACK.md §3), pour que
 * l'écran A2 exerce ses vrais états d'attente.
 */

const DELAI_MS = 1800;

export const moteurDetourageSimule: MoteurDetourage = {
  async detourer(photoDataUrl: string): Promise<string> {
    await new Promise((r) => setTimeout(r, DELAI_MS));
    return photoDataUrl; // pas encore de vrai détourage : la photo repart intacte
  },
};
