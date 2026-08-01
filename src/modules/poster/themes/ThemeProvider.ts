import type { CategorieId, SousCategorieId } from "@/config/categories";
import type { PosterTheme } from "./types";
import { listerThemes, obtenirTheme, themeParDefaut } from "./ThemeLibrary";

/**
 * Vocabulaire de tags recherché pour chaque sous-catégorie visuelle (Smart
 * Studio Engine, étape 7) : mis en correspondance avec `meta.tags` des thèmes
 * du catalogue — champ prévu dès l'origine pour « affiner la pertinence
 * au-delà des 4 catégories » (cf. themes/types.ts). Une sous-catégorie sans
 * correspondance retombe sur la sélection par `categoriesAffinite`.
 */
const TAGS_PAR_SOUS_CATEGORIE: Record<SousCategorieId, string[]> = {
  telephone: ["electronique", "tech", "moderne"],
  ordinateur: ["electronique", "tech"],
  televiseur: ["electronique", "tech"],
  informatique: ["electronique", "tech"],
  console_jeux: ["tech", "moderne", "jeune"],
  electromenager: ["electronique", "polyvalent"],
  chaussures: ["mode", "sport", "dynamique"],
  vetements: ["mode", "editorial"],
  sac: ["mode", "luxe"],
  parfum: ["luxe", "haut-de-gamme", "cosmetique"],
  cosmetique: ["cosmetique", "epure"],
  montre_bijou: ["luxe", "haut-de-gamme"],
  quincaillerie: ["quincaillerie", "energie"],
  mobilier: ["minimaliste", "epure"],
  alimentation: ["alimentation"],
  boisson: ["alimentation", "dynamique"],
  autre: [],
};

export interface CriteresSelectionTheme {
  /** Force un thème précis (id) — prioritaire sur tout le reste, utile pour les tests/démos. */
  themeId?: string;
  /**
   * Catégorie du produit affiché. Détermine le sous-ensemble de thèmes
   * pertinents via `meta.categoriesAffinite` de chaque thème (voir
   * `filtrerThemesPertinents` ci-dessous).
   */
  categorie?: CategorieId;
  /**
   * Sous-catégorie visuelle détectée par l'IA — affinage prioritaire sur
   * `categorie` : les thèmes dont les `meta.tags` recoupent le vocabulaire de
   * la sous-catégorie sont préférés ; sans correspondance, repli sur la
   * sélection par catégorie (comportement historique inchangé).
   */
  sousCategorie?: SousCategorieId;
  /**
   * Graine stable identifiant l'affiche (ex. le JSON du brouillon). Deux
   * appels avec la même graine renvoient toujours le même thème — sans
   * graine, le tirage est purement aléatoire à chaque appel.
   *
   * Nécessaire car l'aperçu et le nœud d'export caché de /affiche sont deux
   * instances de PosterTemplate qui doivent produire la même image, et
   * qu'un remontage du composant (retour arrière, rafraîchissement) sur le
   * même brouillon ne doit pas faire « changer de designer » une affiche
   * déjà générée.
   */
  seed?: string;
}

/** Hachage de chaîne simple et stable (FNV-1a-like) — pas de dépendance externe. */
function hacherGraine(graine: string): number {
  let hachage = 0;
  for (let i = 0; i < graine.length; i += 1) {
    hachage = (hachage * 31 + graine.charCodeAt(i)) | 0;
  }
  return Math.abs(hachage);
}

/**
 * Sous-ensemble des thèmes déclarés pertinents pour `categorie` (via
 * `meta.categoriesAffinite`). Renvoie un tableau vide si `categorie` est
 * absente ou si aucun thème du catalogue ne s'y déclare affine — l'appelant
 * doit alors se rabattre sur le catalogue complet.
 */
function filtrerThemesPertinents(
  themes: PosterTheme[],
  categorie: CategorieId | undefined,
): PosterTheme[] {
  if (!categorie) return [];
  return themes.filter((theme) => theme.meta.categoriesAffinite?.includes(categorie));
}

/**
 * Point d'entrée unique pour résoudre le thème d'une affiche donnée.
 *
 * Sélection intelligente par catégorie : parmi les thèmes déclarés
 * pertinents pour `categorie` (`meta.categoriesAffinite`), un est tiré —
 * déterministe si `seed` est fourni (même affiche → même thème), sinon
 * aléatoire. Rester sur un SOUS-ENSEMBLE pertinent (2 à 4 thèmes selon la
 * catégorie) plutôt que sur un thème unique fixe donne la « légère part de
 * variété » demandée sans jamais proposer un thème hors-sujet.
 * Si `categorie` est absente ou qu'aucun thème n'y est affine, tout le
 * catalogue reste éligible (comportement précédent, en repli).
 */
export function selectionnerTheme(criteres: CriteresSelectionTheme = {}): PosterTheme {
  if (criteres.themeId) {
    return obtenirTheme(criteres.themeId) ?? themeParDefaut();
  }

  const tousLesThemes = listerThemes();
  if (tousLesThemes.length === 0) return themeParDefaut();

  // Affinage par sous-catégorie visuelle (tags), prioritaire sur la catégorie.
  const tagsRecherches = criteres.sousCategorie
    ? TAGS_PAR_SOUS_CATEGORIE[criteres.sousCategorie]
    : [];
  const themesParTags =
    tagsRecherches.length > 0
      ? tousLesThemes.filter((theme) =>
          theme.meta.tags.some((tag) => tagsRecherches.includes(tag)),
        )
      : [];

  const themesPertinents =
    themesParTags.length > 0
      ? themesParTags
      : filtrerThemesPertinents(tousLesThemes, criteres.categorie);
  const themes = themesPertinents.length > 0 ? themesPertinents : tousLesThemes;

  const index = criteres.seed
    ? hacherGraine(criteres.seed) % themes.length
    : Math.floor(Math.random() * themes.length);
  return themes[index] ?? themeParDefaut();
}
