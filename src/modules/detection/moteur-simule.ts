import { accrocheValideOuSecours } from "@/config/categories";
import type { MoteurAnalyse, ResultatAnalyse } from "./types";

/**
 * Analyse SIMULÉE — décision CEO : valider le flux complet sans clé API.
 * Renvoie un résultat plausible parmi les 3 catégories prioritaires après un
 * délai réaliste (5–10 s annoncés dans ARCHITECTURE.md ; ici 3,2 s pour des
 * tests confortables). Le choix dépend de la photo (stable, pas de hasard).
 *
 * L'accroche passe par accrocheValideOuSecours() — le même garde-fou de
 * copywriting que suivra la vraie réponse de Claude.
 */

const RESULTATS_PLAUSIBLES: Omit<ResultatAnalyse, "accroche">[] = [
  {
    nomProduit: "Samsung Galaxy A15",
    categorie: "electronique",
    detailQuiVend: "128 Go",
  },
  {
    nomProduit: "Sauvage — Eau de Parfum",
    categorie: "parfumerie_cosmetique",
    detailQuiVend: "100 ml",
  },
  {
    nomProduit: "Perceuse à percussion Total",
    categorie: "quincaillerie",
    detailQuiVend: "750 W",
  },
];

const DELAI_MS = 3200;

export const moteurAnalyseSimule: MoteurAnalyse = {
  async analyser(photoDataUrl: string): Promise<ResultatAnalyse> {
    await new Promise((r) => setTimeout(r, DELAI_MS));
    const base =
      RESULTATS_PLAUSIBLES[photoDataUrl.length % RESULTATS_PLAUSIBLES.length];
    return {
      ...base,
      // null → le garde-fou choisit une accroche de secours de la catégorie
      accroche: accrocheValideOuSecours(null, base.categorie),
    };
  },
};
