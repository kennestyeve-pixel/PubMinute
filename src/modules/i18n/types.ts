/**
 * Types du module i18n/ — internationalisation de l'INTERFACE.
 * Français par défaut, anglais secondaire (décision CEO, 10/07/2026).
 *
 * Le typage est le filet de sécurité : chaque langue doit fournir TOUS les
 * textes, sinon le build échoue. Ajouter une langue = ajouter un fichier.
 *
 * Décision CEO révisée le 12/07/2026 : le contenu de l'affiche suit la
 * langue active de l'app — accroches de secours ci-dessous dès maintenant,
 * accroches générées par produit ET par langue avec l'API Anthropic ensuite.
 */

import type { CategorieId } from "@/config/categories";

export type Langue = "fr" | "en";

export interface Textes {
  studio: {
    promesse: string;
    montrezMoi: string;
    prendrePhoto: string;
    choisirGalerie: string;
    conseilLumiere: string;
    conseilProduitSeul: string;
    conseilFondSimple: string;
    cestBon: string;
    reprendre: string;
    /** Messages du contrôle qualité local, par code d'erreur. */
    erreursPhoto: { photo_trop_petite: string };
    altVotrePhoto: string;
  };
  analyse: {
    etapeDecoupe: string;
    etapeRegard: string;
    etapeRedaction: string;
    lenteur: string;
    labelPrix: string;
    labelNumero: string;
    labelBoutique: string;
    placeholderBoutique: string;
    labelNomProduit: string;
    modifierInfos: string;
    erreurPrix: string;
    erreurNumero: string;
    erreurNomProduit: string;
    ctaCreer: string;
    ctaTermine: string;
    aucunePhoto: string;
    retourStudio: string;
    altVotreProduit: string;
  };
  /** Pipeline studio automatique (Smart Studio Engine) : progression, consentement niveau 2, conseils niveau 3. */
  pipeline: {
    etapePhotoRecue: string;
    etapeDetection: string;
    etapeCategorie: string;
    etapeDecoupe: string;
    etapeNettoyage: string;
    etapeAmelioration: string;
    etapeFond: string;
    etapeStyle: string;
    etapeCreation: string;
    etapeTerminee: string;
    consentementTitre: string;
    consentementTexte: string;
    consentementAccepter: string;
    consentementRefuser: string;
    avertissementTexte: string;
    continuerQuandMeme: string;
    reprendrePhoto: string;
  };
  /** Écran « Préparer le produit » — fond + cadrage, entre l'analyse et l'affiche finale. */
  preparerProduit: {
    titre: string;
    fondLabel: string;
    fondTransparent: string;
    fondBlanc: string;
    fondNoir: string;
    fondGrisClair: string;
    fondBeige: string;
    fondBleuTresClair: string;
    fondPersonnalise: string;
    zoomLabel: string;
    boutonRecentrer: string;
    boutonVoirAvant: string;
    boutonVoirApres: string;
    sourceOuvrir: string;
    sourceFermer: string;
    ctaContinuer: string;
    aucunProduit: string;
    altApercuProduit: string;
  };
  affiche: {
    aucuneAffiche: string;
    ajusterProduit: string;
    nouvelleAffiche: string;
    enregistrer: string;
    enregistrementEnCours: string;
    erreurExport: string;
    mesAffiches: string;
    /** Ajout automatique à Mes affiches (IndexedDB) échoué — l'affiche reste utilisable, mais ne sera pas retrouvée dans la galerie. */
    pasAjouteeGalerie: string;
  };
  /** Écran « Mes affiches » — historique local (IndexedDB) des affiches générées. */
  galerie: {
    titre: string;
    vide: string;
    /** Distinct de `vide` : le chargement a échoué (IndexedDB), pas de galerie réellement vide — sans quoi le commerçant croirait ses affiches perdues. */
    erreurChargement: string;
    retour: string;
    ouvrir: string;
    telecharger: string;
    partager: string;
    supprimer: string;
    confirmerSuppression: string;
    fermer: string;
    partageIndisponible: string;
  };
  /** Textes fixes posés SUR l'affiche (suivent la langue choisie par le commerçant). */
  template: {
    disponibleCommandez: string;
    prixEnMp: string;
  };
  /**
   * Carrousel avant/après de l'écran A1 : ces affiches de DÉMO parlent au
   * commerçant qui découvre l'app — elles suivent sa langue. (La décision
   * « contenu généré en français » ne concerne que les vraies affiches.)
   */
  demo: {
    telephone: ProduitDemo;
    parfum: ProduitDemo;
    perceuse: ProduitDemo;
  };
  /**
   * Accroches de secours par catégorie : posées sur l'affiche quand l'IA n'a
   * rien proposé de valide (et par le moteur simulé d'ici l'API Anthropic).
   * Toujours ≥ 5 par catégorie, ≤ 6 mots, zéro cliché banni.
   */
  accrochesSecours: Record<CategorieId, string[]>;
}

/** Textes d'une affiche de démonstration du carrousel A1. */
export interface ProduitDemo {
  nomProduit: string;
  detailQuiVend: string;
  accroche: string;
}
