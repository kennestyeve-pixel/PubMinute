/**
 * Types du module i18n/ — internationalisation de l'INTERFACE.
 * Français par défaut, anglais secondaire (décision CEO, 10/07/2026).
 *
 * Le typage est le filet de sécurité : chaque langue doit fournir TOUS les
 * textes, sinon le build échoue. Ajouter une langue = ajouter un fichier.
 *
 * Hors périmètre (volontairement) : le CONTENU généré pour l'affiche
 * (accroches IA, accroches de secours des catégories) reste en français —
 * la langue de l'affiche s'adressera au client du commerçant et sera traitée
 * avec le module detection/ (API Anthropic).
 */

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
    ctaCreer: string;
    ctaTermine: string;
    aucunePhoto: string;
    retourStudio: string;
    altVotreProduit: string;
  };
  affiche: {
    aucuneAffiche: string;
    nouvelleAffiche: string;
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
}

/** Textes d'une affiche de démonstration du carrousel A1. */
export interface ProduitDemo {
  nomProduit: string;
  detailQuiVend: string;
  accroche: string;
}
