import { useSyncExternalStore } from "react";
import { fr } from "./fr";
import { en } from "./en";
import type { Langue, Textes } from "./types";

/**
 * Store de langue — français par défaut, choix mémorisé sur l'appareil.
 * Pas de bibliothèque ni de contexte React : useSyncExternalStore suffit pour
 * 2 langues et 4 écrans, et le typage Textes garantit qu'aucune traduction ne
 * manque. Si le besoin grossit (URLs par langue, 10 langues), on migrera vers
 * next-intl en conservant ces dictionnaires.
 */

export const TEXTES: Record<Langue, Textes> = { fr, en };
export const LANGUES: Langue[] = ["fr", "en"];
const LANGUE_DEFAUT: Langue = "fr";

const CLE_LANGUE = "pubminute.langue";
const auditeurs = new Set<() => void>();

function surChangement(auditeur: () => void): () => void {
  auditeurs.add(auditeur);
  return () => auditeurs.delete(auditeur);
}

export function lireLangue(): Langue {
  const brut = localStorage.getItem(CLE_LANGUE);
  return brut === "en" || brut === "fr" ? brut : LANGUE_DEFAUT;
}

export function changerLangue(langue: Langue): void {
  localStorage.setItem(CLE_LANGUE, langue);
  document.documentElement.lang = langue;
  auditeurs.forEach((auditeur) => auditeur());
}

/** Langue active (défaut : fr — aussi côté pré-rendu serveur). */
export function useLangue(): Langue {
  return useSyncExternalStore(surChangement, lireLangue, () => LANGUE_DEFAUT);
}

/** Tous les textes de la langue active. */
export function useTextes(): Textes {
  return TEXTES[useLangue()];
}

export type { Langue, Textes } from "./types";
