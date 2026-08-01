import type { ResultatAnalyse } from "@/modules/detection";
import type { FondProduit } from "@/modules/preparation/fonds";

/**
 * Contrats du Smart Studio Engine — le pipeline studio automatique de
 * PubMinute (« Prenez une photo, PubMinute s'occupe du reste »).
 *
 * Chaque maillon (détourage, contrôle qualité, nettoyage serveur,
 * amélioration) est derrière une interface : remplacer un moteur ou brancher
 * un service IA plus puissant = changer une implémentation, sans toucher aux
 * écrans ni au reste du pipeline (même philosophie que modules/background/).
 */

/** Étapes émises par le moteur — les écrans les traduisent en progression animée. */
export type EtapeStudio =
  | "controle"
  | "recadrage"
  | "nettoyage"
  | "amelioration"
  | "fond"
  | "composition"
  | "termine";

export type ParasiteId =
  | "main"
  | "doigts"
  | "personne"
  | "carton"
  | "fond_residuel"
  | "autre";

/** Verdict du contrôle qualité d'UN découpage. */
export interface VerdictControle {
  decoupagePropre: boolean;
  parasites: ParasiteId[];
  produitComplet: boolean;
}

export interface ControleurQualite {
  /** Ne rejette jamais pour cause réseau : en cas de doute, renvoie un verdict « passé ». */
  controler(decoupageDataUrl: string): Promise<VerdictControle>;
}

/** Niveau 2 : traitement serveur, UNIQUEMENT après consentement explicite. */
export interface NettoyeurServeur {
  disponible(): Promise<boolean>;
  nettoyer(photoOriginaleDataUrl: string): Promise<string>;
}

export interface EntreeStudio {
  photoOriginaleUrl: string;
  /** Résultat du détourage local déjà effectué (en parallèle de l'analyse, écran A2). */
  photoDetoureeUrl: string;
  analyse: ResultatAnalyse;
}

export interface OptionsStudio {
  onEtape?: (etape: EtapeStudio) => void;
  /**
   * Appelé si le niveau 2 (serveur) est disponible ET nécessaire : l'UI
   * affiche le dialogue de consentement et résout true/false. Absent →
   * niveau 2 sauté.
   */
  demanderConsentementServeur?: () => Promise<boolean>;
}

/** Traçabilité du traitement — l'UI s'en sert pour le niveau 3 (conseils de reprise). */
export interface RapportStudio {
  /** 0 = premier détourage propre ; 1 = recadrage intelligent ; 2 = nettoyage serveur ; 3 = épuisé. */
  niveauAtteint: 0 | 1 | 2 | 3;
  decoupagePropre: boolean;
  parasites: ParasiteId[];
  /** true → proposer au commerçant de reprendre la photo (l'affiche reste générable). */
  conseilReprise: boolean;
}

export interface ResultatStudio {
  /** Image finale composée (produit amélioré + ombre + fond auto), prête pour le brouillon. */
  imageComposeeUrl: string;
  /** Meilleur découpage obtenu (pour l'écran « Ajuster le produit »). */
  photoDetoureeFinaleUrl: string;
  fond: FondProduit;
  rapport: RapportStudio;
}

export interface MoteurStudio {
  traiter(entree: EntreeStudio, options?: OptionsStudio): Promise<ResultatStudio>;
}
