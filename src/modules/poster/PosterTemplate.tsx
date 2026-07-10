import type { CSSProperties } from "react";
import type { AfficheData } from "./types";
import { calculReduction, formatPrix, formatTelephone } from "./format";
import { fr } from "@/modules/i18n/fr";

/**
 * Template d'affiche premium PubMinute — implémentation du contrat
 * DESIGN-AFFICHE.md §5 (v3 validée par le CEO).
 *
 * Le rendu est conçu en pixels sur un canevas fixe 1080 × 1350 (format 4:5),
 * puis mis à l'échelle via `largeur`. Toutes les tailles ci-dessous sont
 * celles de la spécification (hiérarchie §7 v2).
 */

const CANEVAS_L = 1080;
const CANEVAS_H = 1350;

// Palette (DESIGN-AFFICHE.md — « rien d'autre, jamais »)
const BLEU_NUIT = "#0F2456";
const BLEU_HALO = "#1D3D8F";
const BLEU_HALO_CLAIR = "#2B54B8"; // halo éclairci d'un cran (produit sombre)
const ORANGE = "#FF6B2C";
const VERT = "#1FA855";

/** Textes fixes posés sur l'affiche — dans la langue choisie par le commerçant. */
export interface TextesAffiche {
  disponibleCommandez: string;
  prixEnMp: string;
}

interface Props {
  data: AfficheData;
  /** Largeur d'affichage en px (le canevas 1080×1350 est mis à l'échelle). */
  largeur?: number;
  /** Éclaircit le halo (règle « produit sombre » — piloté plus tard par le module background/). */
  produitSombre?: boolean;
  /** Défaut : français (composant pur, utilisable côté serveur — pas de hook ici). */
  textes?: TextesAffiche;
}

export function PosterTemplate({
  data,
  largeur = 360,
  produitSombre = false,
  textes = fr.template,
}: Props) {
  const echelle = largeur / CANEVAS_L;
  const reduction =
    data.prix !== null ? calculReduction(data.prix, data.ancienPrix) : null;
  const afficherAncienPrix =
    data.prix !== null && !!data.ancienPrix && data.ancienPrix > data.prix;

  return (
    <div
      style={{
        width: largeur,
        height: CANEVAS_H * echelle,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: CANEVAS_L,
          height: CANEVAS_H,
          transform: `scale(${echelle})`,
          transformOrigin: "top left",
          position: "relative",
          background: BLEU_NUIT,
          fontFamily: "var(--font-manrope)",
        }}
      >
        {/* ZONE 1 — ACCROCHE (18 %) : l'Intérêt */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 243,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 86px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-anton)",
              fontSize: 88,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textAlign: "center",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            {data.accroche}
          </span>
        </div>

        {/* ZONE 2 — HÉROS (64 %) : l'Attention puis le Désir */}
        {/* Halo : sépare le produit du fond, masque les défauts de détourage */}
        <div
          style={{
            position: "absolute",
            left: 540 - 320,
            top: 655 - 320,
            width: 640,
            height: 640,
            borderRadius: "50%",
            background: produitSombre ? BLEU_HALO_CLAIR : BLEU_HALO,
          }}
        />

        {/* Produit détouré — ≥ 55 % de la surface, centré sur le halo */}
        <div
          style={{
            position: "absolute",
            left: 540 - 297,
            top: 340,
            width: 594,
            height: 620,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {data.produitVisuel ??
            (data.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- rendu d'affiche : dimensions fixes, export image
              <img
                src={data.photoUrl}
                alt={data.nomProduit}
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
              />
            ) : null)}
        </div>

        {/* Bloc prix : ancrage + badge orange incliné –8° (effet von Restorff) */}
        <div
          style={{
            position: "absolute",
            left: 570,
            top: 790,
            transform: "rotate(-8deg)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {afficherAncienPrix && (
            <span
              style={{
                fontSize: 44,
                fontWeight: 500,
                color: "rgba(255,255,255,0.6)",
                textDecoration: "line-through",
                textDecorationThickness: 4,
                marginBottom: 8,
              }}
            >
              {formatPrix(data.ancienPrix!)} FCFA
            </span>
          )}

          <div
            style={{
              position: "relative",
              background: ORANGE,
              borderRadius: 999,
              padding: "28px 64px",
              textAlign: "center",
            }}
          >
            {reduction !== null && (
              <div
                style={{
                  position: "absolute",
                  top: -26,
                  left: -48,
                  background: "#FFFFFF",
                  color: BLEU_NUIT,
                  fontFamily: "var(--font-anton)",
                  fontSize: 40,
                  padding: "8px 20px",
                  borderRadius: 12,
                }}
              >
                –{reduction} %
              </div>
            )}
            {data.prix !== null ? (
              <>
                <div
                  style={{
                    fontFamily: "var(--font-anton)",
                    fontSize: 104,
                    lineHeight: 1,
                    color: "#FFFFFF",
                  }}
                >
                  {formatPrix(data.prix)}
                </div>
                <div style={{ fontSize: 40, fontWeight: 700, color: "#FFFFFF" }}>
                  FCFA
                </div>
              </>
            ) : (
              <div
                style={{
                  fontFamily: "var(--font-anton)",
                  fontSize: 72,
                  lineHeight: 1.1,
                  color: "#FFFFFF",
                }}
              >
                {textes.prixEnMp}
              </div>
            )}
          </div>
        </div>

        {/* Nom du produit + « détail qui vend » (rang 4) */}
        <div
          style={{
            position: "absolute",
            left: 86,
            right: 86,
            top: 995,
            textAlign: "center",
            fontSize: 48,
            fontWeight: 700,
            color: "#FFFFFF",
            lineHeight: 1.2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical" as CSSProperties["WebkitBoxOrient"],
            overflow: "hidden",
          }}
        >
          {data.nomProduit}
          {data.detailQuiVend && (
            <span style={{ color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>
              {" "}
              · {data.detailQuiVend}
            </span>
          )}
        </div>

        {/* Filigrane PubMinute — règle d'invisibilité : opacité ≤ 12 %, jamais dans la hiérarchie */}
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 1050,
            fontSize: 32,
            fontWeight: 700,
            color: "#FFFFFF",
            opacity: 0.12,
          }}
        >
          ⚡ PubMinute
        </div>

        {/* ZONE 3 — ACTION (18 %) : le geste exact */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1107,
            height: 243,
            background: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            paddingLeft: 64,
            gap: 6,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 40,
              fontWeight: 700,
              color: BLEU_NUIT,
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: VERT,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            {textes.disponibleCommandez}
          </div>
          <div style={{ fontSize: 52, fontWeight: 800, color: BLEU_NUIT }}>
            {formatTelephone(data.telephone)}
          </div>
          {data.boutique && (
            <div style={{ fontSize: 32, fontWeight: 400, color: "#4A4A4A" }}>
              {data.boutique}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
