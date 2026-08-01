import Anthropic from "@anthropic-ai/sdk";
import {
  CATEGORIES,
  CLICHES_BANNIS,
  NB_MOTS_MAX_ACCROCHE,
  SOUS_CATEGORIES,
  type CategorieId,
  type SousCategorieId,
} from "@/config/categories";
import {
  DELAI_MAX_ANALYSE_MS,
  MAX_TOKENS_ANALYSE,
  MODELE_IA,
} from "@/config/ia";

/**
 * SEUL point de contact avec l'API Anthropic (exigence CEO du 14/07) : la clé
 * ANTHROPIC_API_KEY vit dans .env.local, côté serveur — jamais dans le
 * navigateur. Un seul appel fait détection + accroche (STACK.md §4), avec
 * vision + structured outputs : le JSON renvoyé est garanti conforme au schéma.
 */

const LANGUES_ANALYSE = { fr: "français", en: "anglais" } as const;
type LangueAnalyse = keyof typeof LANGUES_ANALYSE;

/** data-URL produite par upload/compression.ts (JPEG) ; PNG/WebP tolérés. */
const FORMAT_PHOTO = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

const SCHEMA_ANALYSE = {
  type: "object",
  properties: {
    produit_reconnu: {
      type: "boolean",
      description:
        "false si la photo ne montre pas clairement UN produit à vendre",
    },
    nom_produit: {
      type: "string",
      description:
        "Nom court et vendeur du produit visible (marque + modèle si lisibles), vide si produit_reconnu est false",
    },
    categorie: {
      type: "string",
      enum: Object.keys(CATEGORIES),
    },
    sous_categorie: {
      type: "string",
      enum: SOUS_CATEGORIES,
      description:
        "Type de produit précis — pilote le fond et le style visuels de l'affiche",
    },
    detail_qui_vend: {
      anyOf: [{ type: "string" }, { type: "null" }],
      description:
        "Le détail qui vend selon la catégorie, null si rien de fiable n'est visible",
    },
    accroche: {
      type: "string",
      description: "L'accroche publicitaire courte",
    },
    boite_produit: {
      anyOf: [
        {
          type: "object",
          properties: {
            x: { type: "number" },
            y: { type: "number" },
            largeur: { type: "number" },
            hauteur: { type: "number" },
          },
          required: ["x", "y", "largeur", "hauteur"],
          additionalProperties: false,
        },
        { type: "null" },
      ],
      description:
        "Boîte englobante du produit principal sur la photo, en pourcentages (0-100) de la largeur/hauteur de l'image ; null si produit_reconnu est false",
    },
  },
  required: [
    "produit_reconnu",
    "nom_produit",
    "categorie",
    "sous_categorie",
    "detail_qui_vend",
    "accroche",
    "boite_produit",
  ],
  additionalProperties: false,
} as const;

function promptAnalyse(langue: LangueAnalyse): string {
  const consignesCategories = Object.values(CATEGORIES)
    .map(
      (c) =>
        `- « ${c.id} » : ton de l'accroche → ${c.tonAccroche}` +
        (c.detailQuiVend
          ? ` Détail qui vend → ${c.detailQuiVend}`
          : " Pas de détail qui vend attendu."),
    )
    .join("\n");

  return `Tu es le moteur d'analyse de PubMinute : tu transformes la photo du produit d'un commerçant camerounais en contenu d'affiche publicitaire.

Analyse la photo et renvoie le JSON demandé :
- produit_reconnu : false si aucun produit à vendre n'est clairement identifiable (photo floue, scène sans produit, personne seule…).
- nom_produit : nom court et vendeur (marque + modèle exacts si lisibles sur la photo), 60 caractères max, en ${LANGUES_ANALYSE[langue]}. Vide si produit_reconnu est false.
- categorie : la plus adaptée parmi la liste.
- sous_categorie : le type de produit précis (telephone, chaussures, parfum, console_jeux…) — « autre » seulement si aucune valeur ne correspond.
- detail_qui_vend : selon la catégorie (voir ci-dessous). null si l'information n'est pas VISIBLE sur la photo — n'invente jamais.
- accroche : ${NB_MOTS_MAX_ACCROCHE} mots MAXIMUM, en ${LANGUES_ANALYSE[langue]}, percutante, adaptée au ton de la catégorie. Jamais ces clichés bannis : ${CLICHES_BANNIS.join(", ")}.
- boite_produit : la boîte englobante SERRÉE du produit principal (sans la main, le support ou le décor). x, y = coin haut-gauche ; largeur, hauteur. IMPORTANT : en POURCENTAGES de l'image (0 à 100), JAMAIS en pixels — ex. un produit centré occupant la moitié de l'image ≈ { x: 25, y: 25, largeur: 50, hauteur: 50 }. null si produit_reconnu est false.

Catégories :
${consignesCategories}

Règle d'or : n'invente RIEN. Une marque, une contenance ou une caractéristique ne figurent dans ta réponse que si elles sont lisibles ou évidentes sur la photo.`;
}

export async function POST(request: Request) {
  let corps: { photo?: unknown; langue?: unknown };
  try {
    corps = await request.json();
  } catch {
    return Response.json({ erreur: "Corps JSON invalide" }, { status: 400 });
  }

  const langue: LangueAnalyse =
    corps.langue === "en" || corps.langue === "fr" ? corps.langue : "fr";

  const photo = typeof corps.photo === "string" ? corps.photo : "";
  const correspondance = photo.match(FORMAT_PHOTO);
  if (!correspondance) {
    return Response.json(
      { erreur: "Photo attendue en data-URL base64 (jpeg/png/webp)" },
      { status: 400 },
    );
  }
  const [, typeMedia, base64] = correspondance;

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY absente de .env.local");
    return Response.json({ erreur: "Clé API non configurée" }, { status: 500 });
  }

  try {
    const client = new Anthropic({ timeout: DELAI_MAX_ANALYSE_MS });
    const debut = Date.now();
    const reponse = await client.messages.create({
      model: MODELE_IA,
      max_tokens: MAX_TOKENS_ANALYSE,
      system: promptAnalyse(langue),
      output_config: {
        format: { type: "json_schema", schema: SCHEMA_ANALYSE },
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: typeMedia as "image/jpeg" | "image/png" | "image/webp",
                data: base64,
              },
            },
            { type: "text", text: "Analyse cette photo de produit." },
          ],
        },
      ],
    });

    // Suivi opérationnel : durée et tokens réellement facturés par analyse
    console.log(
      `Analyse : ${reponse.model} | ${Date.now() - debut} ms | ` +
        `${reponse.usage.input_tokens} tokens entrée / ${reponse.usage.output_tokens} tokens sortie`,
    );

    if (reponse.stop_reason !== "end_turn") {
      // refusal, max_tokens… : le client basculera sur l'accroche de secours
      console.error("Analyse interrompue, stop_reason :", reponse.stop_reason);
      return Response.json({ erreur: "Analyse interrompue" }, { status: 502 });
    }

    const blocTexte = reponse.content.find((b) => b.type === "text");
    if (!blocTexte) {
      return Response.json({ erreur: "Réponse vide" }, { status: 502 });
    }

    const analyse = JSON.parse(blocTexte.text) as {
      produit_reconnu: boolean;
      nom_produit: string;
      categorie: CategorieId;
      sous_categorie: SousCategorieId;
      detail_qui_vend: string | null;
      accroche: string;
      boite_produit: { x: number; y: number; largeur: number; hauteur: number } | null;
    };

    return Response.json({
      produitReconnu: analyse.produit_reconnu,
      nomProduit: analyse.nom_produit,
      categorie: analyse.categorie,
      sousCategorie: analyse.sous_categorie,
      detailQuiVend: analyse.detail_qui_vend,
      accroche: analyse.accroche,
      boiteProduit: analyse.boite_produit,
    });
  } catch (erreur) {
    console.error("Appel Anthropic échoué :", erreur);
    return Response.json({ erreur: "Analyse indisponible" }, { status: 502 });
  }
}
