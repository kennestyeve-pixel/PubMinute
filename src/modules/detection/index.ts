import { moteurAnalyseSimule } from "./moteur-simule";
import type { MoteurAnalyse } from "./types";

/**
 * Point de branchement de l'analyse : l'écran A2 n'importe que cette
 * constante. Intégrer l'API Anthropic = créer moteur-claude.ts (appel via
 * une API Route Next, la clé reste côté serveur) et le brancher ici.
 */
export const moteurAnalyse: MoteurAnalyse = moteurAnalyseSimule;

export type { MoteurAnalyse, ResultatAnalyse } from "./types";
