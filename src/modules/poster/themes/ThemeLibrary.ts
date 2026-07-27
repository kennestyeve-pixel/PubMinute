import type { PosterTheme } from "./types";
import { CATALOGUE_THEMES, THEME_PAR_DEFAUT_ID } from "./catalogue";

/**
 * Registre en mémoire des thèmes, construit une fois à partir du catalogue.
 * C'est la partie « moteur » : elle ignore combien de thèmes existent et ne
 * change jamais quand le catalogue grandit.
 */
const REGISTRE = new Map<string, PosterTheme>(
  CATALOGUE_THEMES.map((theme) => [theme.meta.id, theme]),
);

if (REGISTRE.size !== CATALOGUE_THEMES.length) {
  throw new Error(
    "ThemeLibrary : au moins deux thèmes du catalogue partagent le même meta.id (identifiant dupliqué).",
  );
}

/** Tous les thèmes du catalogue, dans l'ordre de déclaration. */
export function listerThemes(): PosterTheme[] {
  return [...REGISTRE.values()];
}

/** Un thème précis par son identifiant, ou `undefined` s'il n'existe pas. */
export function obtenirTheme(id: string): PosterTheme | undefined {
  return REGISTRE.get(id);
}

/** Thème de secours garanti (utilisé si un id inconnu est demandé). */
export function themeParDefaut(): PosterTheme {
  const theme = REGISTRE.get(THEME_PAR_DEFAUT_ID);
  if (!theme) {
    throw new Error("ThemeLibrary : le thème par défaut est introuvable dans le catalogue.");
  }
  return theme;
}
