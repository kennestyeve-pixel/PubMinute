import Anthropic from "@anthropic-ai/sdk";
import {
  DELAI_MAX_ANALYSE_MS,
  MAX_TOKENS_CONTROLE,
  MODELE_IA,
} from "@/config/ia";

/**
 * Contrôle qualité du DÉCOUPAGE (Smart Studio Engine, niveau 0) : Claude
 * vision reçoit le produit détouré (image réduite ≤ 512 px, jamais la photo
 * d'origine) et vérifie qu'aucun élément parasite n'a survécu au détourage
 * local. Même règle de coût que l'analyse : un seul appel, modèle
 * config/ia.ts. Le client (modules/studio/controle.ts) traite tout échec
 * réseau/API comme un contrôle « passé » — le pipeline n'est jamais bloqué.
 */

const FORMAT_IMAGE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

export const PARASITES = [
  "main",
  "doigts",
  "personne",
  "carton",
  "fond_residuel",
  "autre",
] as const;

const SCHEMA_CONTROLE = {
  type: "object",
  properties: {
    decoupage_propre: {
      type: "boolean",
      description:
        "true si l'image ne contient QUE le produit, proprement détouré",
    },
    parasites: {
      type: "array",
      items: { type: "string", enum: PARASITES },
      description: "Éléments étrangers au produit encore visibles (vide si aucun)",
    },
    produit_complet: {
      type: "boolean",
      description:
        "false si le détourage a amputé une partie visible du produit",
    },
  },
  required: ["decoupage_propre", "parasites", "produit_complet"],
  additionalProperties: false,
} as const;

const PROMPT_CONTROLE = `Tu es le contrôleur qualité du studio photo de PubMinute. L'image fournie est le résultat d'un détourage automatique : elle DOIT contenir uniquement le produit à vendre, sur fond transparent (affiché en damier ou uni).

Vérifie et renvoie le JSON demandé :
- decoupage_propre : false si l'image contient autre chose que le produit (main, doigts, personne, carton d'emballage, meuble, morceau du décor d'origine, second objet sans rapport...).
- parasites : liste des éléments étrangers détectés (« fond_residuel » = morceaux du décor d'origine encore collés au produit). Tableau vide si rien.
- produit_complet : false si une partie visible du produit a été coupée par le détourage (objet tronqué de façon non naturelle).

Sois strict mais raisonnable : une ombre légère ou un reflet sous le produit ne sont PAS des parasites.`;

export async function POST(request: Request) {
  let corps: { decoupage?: unknown };
  try {
    corps = await request.json();
  } catch {
    return Response.json({ erreur: "Corps JSON invalide" }, { status: 400 });
  }

  const decoupage = typeof corps.decoupage === "string" ? corps.decoupage : "";
  const correspondance = decoupage.match(FORMAT_IMAGE);
  if (!correspondance) {
    return Response.json(
      { erreur: "Découpage attendu en data-URL base64 (jpeg/png/webp)" },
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
      max_tokens: MAX_TOKENS_CONTROLE,
      system: PROMPT_CONTROLE,
      output_config: {
        format: { type: "json_schema", schema: SCHEMA_CONTROLE },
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
            { type: "text", text: "Contrôle ce découpage." },
          ],
        },
      ],
    });

    console.log(
      `Contrôle découpage : ${reponse.model} | ${Date.now() - debut} ms | ` +
        `${reponse.usage.input_tokens} tokens entrée / ${reponse.usage.output_tokens} tokens sortie`,
    );

    if (reponse.stop_reason !== "end_turn") {
      console.error("Contrôle interrompu, stop_reason :", reponse.stop_reason);
      return Response.json({ erreur: "Contrôle interrompu" }, { status: 502 });
    }

    const blocTexte = reponse.content.find((b) => b.type === "text");
    if (!blocTexte) {
      return Response.json({ erreur: "Réponse vide" }, { status: 502 });
    }

    const controle = JSON.parse(blocTexte.text) as {
      decoupage_propre: boolean;
      parasites: string[];
      produit_complet: boolean;
    };

    return Response.json({
      decoupagePropre: controle.decoupage_propre,
      parasites: controle.parasites,
      produitComplet: controle.produit_complet,
    });
  } catch (erreur) {
    console.error("Appel Anthropic (contrôle) échoué :", erreur);
    return Response.json({ erreur: "Contrôle indisponible" }, { status: 502 });
  }
}
