import { TEXTES, type Langue } from "@/modules/i18n";
import {
  CATEGORIES,
  SOUS_CATEGORIES,
  accrocheValideOuSecours,
  type CategorieId,
  type SousCategorieId,
} from "@/config/categories";
import type { BoiteProduit, MoteurAnalyse, ResultatAnalyse } from "./types";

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
  sousCategorie?: string;
  detailQuiVend: string | null;
  accroche: string;
  boiteProduit?: { x?: unknown; y?: unknown; largeur?: unknown; hauteur?: unknown } | null;
}

function resultatSecours(photoDataUrl: string, langue: Langue): ResultatAnalyse {
  const secours = TEXTES[langue].accrochesSecours.autre;
  return {
    nomProduit: "",
    categorie: "autre",
    sousCategorie: "autre",
    detailQuiVend: null,
    // Variété stable (pas de hasard) : dépend de la photo
    accroche: secours[photoDataUrl.length % secours.length],
    boiteProduit: null,
  };
}

/** Dimensions réelles de la photo (déjà décodée par le navigateur : coût négligeable). */
function dimensionsImage(dataUrl: string): Promise<{ largeur: number; hauteur: number } | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ largeur: image.naturalWidth, hauteur: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });
}

/**
 * Valide la boîte renvoyée par l'IA et la normalise en pourcentages.
 * Le prompt exige des pourcentages, mais les modèles renvoient parfois des
 * PIXELS malgré tout (constaté en test) : si une valeur dépasse 100, on
 * mesure la photo côté client et on convertit — plutôt que de jeter une
 * boîte parfaitement exploitable.
 */
async function boiteValide(
  brute: ReponseAnalyse["boiteProduit"],
  photoDataUrl: string,
): Promise<BoiteProduit | null> {
  if (!brute) return null;
  if (
    typeof brute.x !== "number" || typeof brute.y !== "number" ||
    typeof brute.largeur !== "number" || typeof brute.hauteur !== "number"
  ) {
    return null;
  }
  let x: number = brute.x;
  let y: number = brute.y;
  let largeur: number = brute.largeur;
  let hauteur: number = brute.hauteur;
  if (x < 0 || y < 0 || largeur <= 0 || hauteur <= 0) return null;

  if (x + largeur > 100.5 || y + hauteur > 100.5) {
    // Vraisemblablement des pixels : conversion vers des pourcentages.
    const dims = await dimensionsImage(photoDataUrl);
    if (!dims) return null;
    x = (x / dims.largeur) * 100;
    y = (y / dims.hauteur) * 100;
    largeur = (largeur / dims.largeur) * 100;
    hauteur = (hauteur / dims.hauteur) * 100;
    if (x >= 100 || y >= 100 || largeur <= 0 || hauteur <= 0) return null;
  }
  if (x >= 100 || y >= 100) return null;
  return { x, y, largeur: Math.min(largeur, 100 - x), hauteur: Math.min(hauteur, 100 - y) };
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
      const sousCategorie: SousCategorieId = SOUS_CATEGORIES.includes(
        donnees.sousCategorie as SousCategorieId,
      )
        ? (donnees.sousCategorie as SousCategorieId)
        : "autre";

      return {
        nomProduit: (donnees.nomProduit ?? "").trim().slice(0, 60),
        categorie,
        sousCategorie,
        detailQuiVend: donnees.detailQuiVend?.trim() || null,
        accroche: accrocheValideOuSecours(
          donnees.accroche,
          TEXTES[langue].accrochesSecours[categorie],
        ),
        boiteProduit: await boiteValide(donnees.boiteProduit, photoDataUrl),
      };
    } catch (erreur) {
      console.error("Analyse IA indisponible, secours générique :", erreur);
      return resultatSecours(photoDataUrl, langue);
    }
  },
};
