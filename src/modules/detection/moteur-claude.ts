import { TEXTES, type Langue } from "@/modules/i18n";
import {
  CATEGORIES,
  accrocheValideOuSecours,
  type CategorieId,
} from "@/config/categories";
import type { MoteurAnalyse, ResultatAnalyse } from "./types";

/**
 * Moteur d'analyse réel : appelle la route serveur /api/analyse (la seule à
 * parler à Anthropic — la clé ne quitte jamais le serveur), puis applique les
 * garde-fous locaux : catégorie inconnue → « autre », accroche passée par
 * accrocheValideOuSecours() (≤ 6 mots, clichés bannis).
 *
 * Secours silencieux (décision CEO du 14/07) : quel que soit l'échec (pas de
 * réseau, clé absente, refus API), l'affiche sort TOUJOURS — mêmes valeurs
 * honnêtes que l'ancien moteur simulé : nom vide, catégorie « autre »,
 * accroche de secours générique.
 */

interface ReponseAnalyse {
  produitReconnu: boolean;
  nomProduit: string;
  categorie: string;
  detailQuiVend: string | null;
  accroche: string;
}

function resultatSecours(photoDataUrl: string, langue: Langue): ResultatAnalyse {
  const secours = TEXTES[langue].accrochesSecours.autre;
  return {
    nomProduit: "",
    categorie: "autre",
    detailQuiVend: null,
    // Variété stable (pas de hasard) : dépend de la photo
    accroche: secours[photoDataUrl.length % secours.length],
  };
}

export const moteurAnalyseClaude: MoteurAnalyse = {
  async analyser(photoDataUrl: string, langue: Langue): Promise<ResultatAnalyse> {
    try {
      const reponse = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: photoDataUrl, langue }),
      });
      if (!reponse.ok) {
        throw new Error(`/api/analyse : HTTP ${reponse.status}`);
      }
      const donnees = (await reponse.json()) as ReponseAnalyse;

      if (!donnees.produitReconnu) {
        return resultatSecours(photoDataUrl, langue);
      }

      const categorie: CategorieId =
        donnees.categorie in CATEGORIES
          ? (donnees.categorie as CategorieId)
          : "autre";

      return {
        nomProduit: (donnees.nomProduit ?? "").trim().slice(0, 60),
        categorie,
        detailQuiVend: donnees.detailQuiVend?.trim() || null,
        accroche: accrocheValideOuSecours(
          donnees.accroche,
          TEXTES[langue].accrochesSecours[categorie],
        ),
      };
    } catch (erreur) {
      console.error("Analyse IA indisponible, secours générique :", erreur);
      return resultatSecours(photoDataUrl, langue);
    }
  },
};
