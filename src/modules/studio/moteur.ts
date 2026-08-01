import { calculerCadrageAuto } from "@/modules/preparation/cadrageAuto";
import { composerProduit } from "@/modules/preparation/compositeur";
import { fondPourSousCategorie } from "@/modules/preparation/fonds";
import { DIMENSIONS_COMPOSITION } from "@/modules/preparation/types";
import { tracer } from "@/modules/diagnostic/journal";
import { ameliorerImage } from "./amelioration";
import { recadrerEtRedetourer } from "./recadrage";
import type {
  ControleurQualite,
  EntreeStudio,
  MoteurStudio,
  NettoyeurServeur,
  OptionsStudio,
  RapportStudio,
  ResultatStudio,
  VerdictControle,
} from "./types";

/**
 * SmartStudioEngine — orchestrateur du pipeline studio automatique.
 *
 * Escalade qualité validée par le fondateur (> 90 % des photos traitées
 * 100 % localement) :
 *   niveau 0 : détourage local (déjà fait par l'écran A2) + contrôle IA ;
 *   niveau 1 : échec → UN recadrage intelligent (bbox produit) + re-détourage
 *              local + re-contrôle ;
 *   niveau 2 : échec persistant → nettoyage serveur, UNIQUEMENT si le service
 *              est disponible ET que l'utilisateur a explicitement consenti ;
 *   niveau 3 : dernier recours → l'UI propose de reprendre la photo, mais
 *              l'affiche reste TOUJOURS générable avec le meilleur découpage
 *              obtenu (décision CEO du 14/07 : l'affiche sort toujours).
 */

function verdictOk(v: VerdictControle): boolean {
  return v.decoupagePropre && v.produitComplet;
}

export function creerMoteurStudio(
  controleur: ControleurQualite,
  nettoyeur: NettoyeurServeur,
): MoteurStudio {
  return {
    async traiter(entree: EntreeStudio, options: OptionsStudio = {}): Promise<ResultatStudio> {
      const emettre = (etape: Parameters<NonNullable<OptionsStudio["onEtape"]>>[0]) =>
        options.onEtape?.(etape);

      let decoupage = entree.photoDetoureeUrl;
      let niveau: RapportStudio["niveauAtteint"] = 0;

      // --- Niveau 0 : contrôle du détourage initial ---
      emettre("controle");
      tracer("15a. Studio : contrôle qualité du détourage initial");
      let verdict = await controleur.controler(decoupage);

      // --- Niveau 1 : recadrage intelligent (1 seule relance) ---
      if (!verdictOk(verdict) && entree.analyse.boiteProduit) {
        emettre("recadrage");
        niveau = 1;
        tracer(`15c. Studio : échec contrôle (${verdict.parasites.join(", ") || "produit incomplet"}) — recadrage intelligent`);
        try {
          const decoupageRecadre = await recadrerEtRedetourer(
            entree.photoOriginaleUrl,
            entree.analyse.boiteProduit,
          );
          const verdictRecadre = await controleur.controler(decoupageRecadre);
          // On ne garde le recadrage que s'il fait mieux (jamais de régression).
          if (verdictOk(verdictRecadre) || (!verdict.decoupagePropre && verdictRecadre.decoupagePropre)) {
            decoupage = decoupageRecadre;
            verdict = verdictRecadre;
            tracer("15c. Studio : recadrage intelligent retenu");
          }
        } catch (erreur) {
          const message = erreur instanceof Error ? erreur.message : String(erreur);
          tracer(`15c. Studio : recadrage intelligent impossible : ${message}`);
        }
      }

      // --- Niveau 2 : nettoyage serveur, sur consentement explicite uniquement ---
      if (!verdictOk(verdict) && options.demanderConsentementServeur) {
        const disponible = await nettoyeur.disponible();
        if (disponible) {
          const consentement = await options.demanderConsentementServeur();
          tracer(`15d. Studio : consentement nettoyage serveur = ${consentement}`);
          if (consentement) {
            emettre("nettoyage");
            niveau = 2;
            try {
              const decoupageServeur = await nettoyeur.nettoyer(entree.photoOriginaleUrl);
              const verdictServeur = await controleur.controler(decoupageServeur);
              if (verdictOk(verdictServeur) || !verdict.decoupagePropre) {
                decoupage = decoupageServeur;
                verdict = verdictServeur;
                tracer("15d. Studio : nettoyage serveur retenu");
              }
            } catch (erreur) {
              const message = erreur instanceof Error ? erreur.message : String(erreur);
              tracer(`15d. Studio : nettoyage serveur échoué : ${message}`);
            }
          }
        }
      }

      // --- Niveau 3 : épuisé — l'UI conseillera de reprendre, l'affiche sort quand même ---
      const conseilReprise = !verdictOk(verdict);
      if (conseilReprise) {
        niveau = 3;
        tracer(`15e. Studio : qualité non garantie (${verdict.parasites.join(", ") || "produit incomplet"}) — conseil de reprise`);
      }

      // --- Étape 4 : amélioration automatique (jamais bloquante) ---
      emettre("amelioration");
      let decoupageAmeliore = decoupage;
      try {
        decoupageAmeliore = await ameliorerImage(decoupage);
      } catch (erreur) {
        const message = erreur instanceof Error ? erreur.message : String(erreur);
        tracer(`15f. Studio : amélioration impossible, image d'origine conservée : ${message}`);
      }

      // --- Étapes 5-6 : fond automatique + composition (ombre incluse) ---
      emettre("fond");
      const fond = fondPourSousCategorie(entree.analyse.sousCategorie);

      emettre("composition");
      const transform = await calculerCadrageAuto(decoupageAmeliore, DIMENSIONS_COMPOSITION);
      const imageComposeeUrl = await composerProduit(
        decoupageAmeliore,
        fond,
        transform,
        DIMENSIONS_COMPOSITION,
        { ombre: true },
      );

      emettre("termine");
      tracer(`15g. Studio : composition terminée (niveau ${niveau}, fond ${fond.kind})`);

      return {
        imageComposeeUrl,
        photoDetoureeFinaleUrl: decoupageAmeliore,
        fond,
        rapport: {
          niveauAtteint: niveau,
          decoupagePropre: verdict.decoupagePropre,
          parasites: verdict.parasites,
          conseilReprise,
        },
      };
    },
  };
}
