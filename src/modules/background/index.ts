import { moteurDetourageSimule } from "./moteur-simule";
import type { MoteurDetourage } from "./types";

/**
 * Point de branchement du détourage : l'écran A2 n'importe que cette
 * constante. Passer au détourage réel = remplacer l'implémentation ici,
 * une seule ligne (prochaine étape : @imgly/background-removal).
 */
export const moteurDetourage: MoteurDetourage = moteurDetourageSimule;

export type { MoteurDetourage } from "./types";
