import { moteurAnalyseClaude } from "./moteur-claude";
import type { MoteurAnalyse } from "./types";

/**
 * Point de branchement de l'analyse : l'écran A2 n'importe que cette
 * constante. Moteur réel depuis le 14/07 : moteur-claude.ts appelle la route
 * serveur /api/analyse (la clé Anthropic reste côté serveur) ; le modèle se
 * choisit dans config/ia.ts. moteur-simule.ts reste disponible pour
 * développer sans clé API : le rebrancher ici suffit.
 */
export const moteurAnalyse: MoteurAnalyse = moteurAnalyseClaude;

export type { BoiteProduit, MoteurAnalyse, ResultatAnalyse } from "./types";
