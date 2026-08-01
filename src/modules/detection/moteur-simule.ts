import { TEXTES, type Langue } from "@/modules/i18n";
import type { MoteurAnalyse, ResultatAnalyse } from "./types";

/**
 * Analyse SIMULÉE — décision CEO : valider le flux complet sans clé API.
 * Respecte un délai réaliste (5–10 s annoncés dans ARCHITECTURE.md ; ici
 * 3,2 s pour des tests confortables).
 *
 * HONNÊTE depuis le test « pot de peinture » du 12/07 : ce moteur ne voit pas
 * la photo, donc il n'invente RIEN. Nom vide (le commerçant le saisit en A2),
 * aucun « détail qui vend », catégorie « autre » (traitement générique prévu
 * pour qu'aucun produit n'échoue). Seule l'accroche — générique par
 * construction — vient des accroches de secours, jamais d'un produit fictif.
 * Les produits de démonstration n'existent plus que dans le carrousel A1 et
 * la page /demo.
 */

const DELAI_MS = 3200;

export const moteurAnalyseSimule: MoteurAnalyse = {
  async analyser(photoDataUrl: string, langue: Langue): Promise<ResultatAnalyse> {
    await new Promise((r) => setTimeout(r, DELAI_MS));
    // L'accroche suit la langue active de l'app (décision CEO du 12/07)
    const secours = TEXTES[langue].accrochesSecours.autre;
    return {
      nomProduit: "",
      categorie: "autre",
      sousCategorie: "autre",
      detailQuiVend: null,
      // Variété stable (pas de hasard) : dépend de la photo, pas d'un produit inventé
      accroche: secours[photoDataUrl.length % secours.length],
      boiteProduit: null,
    };
  },
};
