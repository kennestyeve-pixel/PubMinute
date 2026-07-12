import { moteurDetourageImgly } from "./moteur-imgly";
import type { MoteurDetourage } from "./types";

/**
 * Point de branchement du détourage : l'écran A2 n'importe que cette
 * constante. Changer de fournisseur = remplacer l'implémentation ici,
 * une seule ligne (moteur-simule.ts reste disponible pour les tests,
 * une API serveur en repli si l'entrée de gamme est trop lente).
 */
export const moteurDetourage: MoteurDetourage = moteurDetourageImgly;

export type { MoteurDetourage } from "./types";
