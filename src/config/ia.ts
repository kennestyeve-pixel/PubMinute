/**
 * Configuration du moteur IA — décision STACK.md §4 : le modèle est un
 * paramètre. On en change ICI, en une ligne, sans toucher au reste de l'app
 * (exigence CEO du 14/07).
 *
 * Modèles disponibles (coût approximatif par affiche, photo comprise) :
 * - "claude-haiku-4-5" : ~2,5 FCFA — le plus rapide, choisi pour le MVP
 * - "claude-sonnet-5"  : ~8 FCFA  — accroches de meilleure qualité
 * - "claude-opus-4-8"  : ~12 FCFA — haut de gamme
 * - "claude-fable-5"   : ~25 FCFA — le plus capable (si activé sur le compte)
 */
export const MODELE_IA = "claude-haiku-4-5";

/** Plafond de la réponse (le JSON attendu est court : nom + catégorie + accroche). */
export const MAX_TOKENS_ANALYSE = 1024;

/** Plafond du contrôle qualité du découpage (JSON booléens + liste courte). */
export const MAX_TOKENS_CONTROLE = 512;

/**
 * Délai maximal de l'appel API (ms). Au-delà, on abandonne : le moteur côté
 * client bascule sur l'accroche de secours plutôt que de faire attendre le
 * commerçant indéfiniment (décision CEO du 14/07 : l'affiche sort toujours).
 */
export const DELAI_MAX_ANALYSE_MS = 30_000;
