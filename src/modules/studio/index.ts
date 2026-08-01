import { creerMoteurStudio } from "./moteur";
import { controleurQualiteClaude } from "./controle";
import { nettoyeurServeurHttp } from "./nettoyage";
import type { MoteurStudio } from "./types";

/**
 * Point de branchement du Smart Studio Engine : les écrans n'importent que
 * cette constante. Remplacer le contrôleur qualité ou brancher un nettoyeur
 * serveur plus puissant = changer une ligne ici (même pattern que
 * modules/background/index.ts et modules/detection/index.ts).
 */
export const moteurStudio: MoteurStudio = creerMoteurStudio(
  controleurQualiteClaude,
  nettoyeurServeurHttp,
);

export type {
  EtapeStudio,
  MoteurStudio,
  RapportStudio,
  ResultatStudio,
} from "./types";
