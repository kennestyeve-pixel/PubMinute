import type { PosterTheme } from "./types";
import { bleuPremium } from "./bleu-premium";
import { orangeEnergie } from "./orange-energie";
import { vertNature } from "./vert-nature";
import { rougePromotion } from "./rouge-promotion";
import { noirLuxe } from "./noir-luxe";
import { violetModerne } from "./violet-moderne";
import { blancMinimaliste } from "./blanc-minimaliste";
import { jauneDynamique } from "./jaune-dynamique";

/**
 * Catalogue de tous les thèmes disponibles — SEUL endroit à toucher pour
 * ajouter un thème (créer le fichier + une ligne ici). Le moteur
 * (ThemeLibrary, ThemeProvider, PosterTemplate) ne change jamais, que le
 * catalogue contienne 8 thèmes ou plusieurs centaines.
 */
export const CATALOGUE_THEMES: PosterTheme[] = [
  bleuPremium,
  orangeEnergie,
  vertNature,
  rougePromotion,
  noirLuxe,
  violetModerne,
  blancMinimaliste,
  jauneDynamique,
];

export const THEME_PAR_DEFAUT_ID = bleuPremium.meta.id;
