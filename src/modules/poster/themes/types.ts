import type { ComponentType } from "react";
import type { CategorieId } from "@/config/categories";

/**
 * Contrat d'un thème graphique d'affiche.
 *
 * Ce type est le seul point de couplage entre un thème et le moteur de rendu
 * (PosterTemplate). Ajouter un thème = créer un fichier qui exporte un objet
 * conforme à ce contrat + l'ajouter à `catalogue.ts` — aucun autre fichier du
 * moteur (PosterTemplate, ThemeLibrary, ThemeProvider) n'a besoin d'être
 * modifié, même quand le catalogue grandit à plusieurs dizaines de thèmes.
 *
 * Ce qui n'est délibérément PAS themable (invariants d'identité PubMinute,
 * imposés par le moteur) : les dimensions du canevas (1080×1350), le découpage
 * en 3 zones (18 % / 64 % / 18 %), les familles de police (Anton/Manrope —
 * chargées une seule fois via next/font, un changement par thème imposerait
 * de nouvelles polices à charger et casserait l'embarquement des polices dans
 * l'export PNG), et l'opacité du filigrane (≤ 12 %, règle d'invisibilité).
 */
export interface PosterTheme {
  meta: PosterThemeMeta;
  palette: PosterThemePalette;
  halo: PosterThemeHalo;
  badgePrix: PosterThemeBadgePrix;
  zoneAction: PosterThemeZoneAction;
  typographie: PosterThemeTypographie;
  /** Calque de formes décoratives posé derrière le héros/produit (arrière-plan). */
  Decor?: ComposantDecor;
  /**
   * Calque optionnel posé au-dessus de tout (premier plan) — accents,
   * étincelles, flourishes. Donne de la profondeur (arrière-plan + premier
   * plan encadrant le contenu) sans toucher aux 3 zones fonctionnelles :
   * à utiliser avec parcimonie, jamais par-dessus le texte du bloc contact.
   */
  DecorAvant?: ComposantDecor;
}

export interface PosterThemeMeta {
  /** Identifiant stable (slug), utilisé comme clé du registre — jamais renommé une fois publié. */
  id: string;
  /** Nom affichable (ex. futur sélecteur manuel). */
  nom: string;
  /** Une phrase décrivant l'ambiance visuelle — utile pour un futur choix par IA. */
  description: string;
  /**
   * Vocabulaire libre décrivant à quels produits/ambiances ce thème convient
   * (ex. "electronique", "luxe", "promotion", "cosmetique", "energique"...).
   * Pas encore lu par la sélection (qui ne connaît que `categoriesAffinite`
   * aujourd'hui) — réservé pour affiner la pertinence plus tard (signaux au-delà
   * des 4 catégories actuelles) sans changer ce contrat.
   */
  tags: string[];
  /**
   * Sous-ensemble de `tags` qui correspond directement aux catégories produit
   * actuelles — lu par `ThemeProvider.selectionnerTheme()` pour restreindre
   * le tirage aux thèmes pertinents pour la catégorie du produit affiché.
   */
  categoriesAffinite?: CategorieId[];
}

export interface PosterThemePalette {
  /** Couleur ou dégradé CSS (`background` accepte les deux). */
  fond: string;
  texteAccroche: string;
  texteNomProduit: string;
  texteDetail: string;
  /** Couleur de base du filigrane — l'opacité (≤ 12 %) reste fixée par le moteur. */
  filigrane: string;
}

export interface PosterThemeHalo {
  fond: string;
  /** Variante utilisée quand `produitSombre` est vrai (produit sombre sur halo clair). */
  fondProduitSombre: string;
  ombre?: string;
  bordure?: string;
  /** border-radius du halo — défaut "50%" (cercle). Permet une silhouette organique (blob), etc. */
  forme?: string;
  /** clip-path optionnel — silhouette géométrique (hexagone, etc.) quand border-radius ne suffit pas. */
  clipPath?: string;
  /**
   * Centre et taille du halo en coordonnées canevas (défaut : centré sur le
   * produit à 540,655, diamètre 640). Composition libre par thème — le
   * produit, lui, reste toujours à sa position fixe (zone fonctionnelle) ;
   * seul le halo décoratif derrière lui peut se déplacer/redimensionner.
   */
  centreX?: number;
  centreY?: number;
  taille?: number;
}

export interface PosterThemeBadgePrix {
  fond: string;
  texte: string;
  ombre?: string;
  bordure?: string;
  /** Inclinaison en degrés (0 = pas d'inclinaison). */
  rotation: number;
  /** border-radius du badge (999 = pilule). */
  formeRadius: number | string;
  ancienPrixCouleur: string;
  badgeReduction: {
    fond: string;
    texte: string;
    bordure?: string;
  };
  /** Décalage (px) par rapport à l'ancrage par défaut (570,790) — composition moins figée par thème. */
  decalageX?: number;
  decalageY?: number;
  /**
   * Carte de doublure optionnelle : un second bloc de même forme, décalé,
   * posé juste derrière le badge — effet d'empilement/profondeur. Technique
   * propre à certains thèmes (pas systématique : c'est aussi ça, avoir des
   * langages visuels différents).
   */
  doublure?: {
    fond: string;
    decalageX: number;
    decalageY: number;
    bordure?: string;
  };
}

export interface PosterThemeZoneAction {
  fond: string;
  texteTelephone: string;
  texteSecondaire: string;
  puceDisponible: string;
  bordureHaut?: string;
}

export interface PosterThemeTypographie {
  accrocheLetterSpacing: number;
  accrocheTransform: "uppercase" | "none";
  /** font-weight du nom produit (ex. 500 = léger/élégant, 800 = épais/pop). */
  poidsNomProduit: number;
}

export type ComposantDecor = ComponentType<{ produitSombre?: boolean }>;
