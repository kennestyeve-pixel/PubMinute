import type { CSSProperties } from "react";
import type { AfficheData } from "./types";
import { calculReduction, formatPrix, formatTelephone } from "./format";
import { fr } from "@/modules/i18n/fr";
import type { PosterTheme } from "./themes/types";
import { themeParDefaut } from "./themes/ThemeLibrary";

/**
 * Template d'affiche premium PubMinute — implémentation du contrat
 * DESIGN-AFFICHE.md §5 (v3 validée par le CEO).
 *
 * Le rendu est conçu en pixels sur un canevas fixe 1080 × 1350 (format 4:5),
 * puis mis à l'échelle via `largeur`. Toutes les tailles ci-dessous sont
 * celles de la spécification (hiérarchie §7 v2).
 *
 * L'identité visuelle (couleurs, dégradés, formes décoratives, badge prix,
 * halo, bande d'action, typographie) vient entièrement de `theme` (voir
 * modules/poster/themes/) — ce composant ne code plus aucune couleur en dur.
 * Seuls restent fixes ici les invariants PubMinute : dimensions du canevas,
 * proportions des 3 zones, familles de police, opacité du filigrane.
 */

const CANEVAS_L = 1080;
const CANEVAS_H = 1350;

/** Textes fixes posés sur l'affiche — dans la langue choisie par le commerçant. */
export interface TextesAffiche {
  disponibleCommandez: string;
  prixEnMp: string;
}

interface Props {
  data: AfficheData;
  /** Largeur d'affichage en px (le canevas 1080×1350 est mis à l'échelle). */
  largeur?: number;
  /** Éclaircit le halo (règle « produit sombre », pilotée plus tard par le module background/). */
  produitSombre?: boolean;
  /** Défaut : français (composant pur, utilisable côté serveur — pas de hook ici). */
  textes?: TextesAffiche;
  /** Identité visuelle de l'affiche. Défaut : thème « Bleu Premium » (design historique). */
  theme?: PosterTheme;
}

export function PosterTemplate({
  data,
  largeur = 360,
  produitSombre = false,
  textes = fr.template,
  theme = themeParDefaut(),
}: Props) {
  const echelle = largeur / CANEVAS_L;
  const reduction =
    data.prix !== null ? calculReduction(data.prix, data.ancienPrix) : null;
  const afficherAncienPrix =
    data.prix !== null && !!data.ancienPrix && data.ancienPrix > data.prix;
  const Decor = theme.Decor;
  const DecorAvant = theme.DecorAvant;

  // Le produit (zone fonctionnelle) reste toujours à sa position fixe ;
  // seule la géométrie du halo décoratif derrière lui varie par thème.
  const haloTaille = theme.halo.taille ?? 640;
  const haloCentreX = theme.halo.centreX ?? 540;
  const haloCentreY = theme.halo.centreY ?? 655;

  return (
    <div
      style={{
        width: largeur,
        height: CANEVAS_H * echelle,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {/* Classes dédiées plutôt que `style={{ fontFamily: "var(--font-x)" }}` :
          l'export PNG (html-to-image, modules/poster/export.ts) lit
          `node.style.fontFamily` en priorité — un style inline non résolu —
          au lieu de la valeur calculée, et n'embarquerait pas la bonne police
          dans l'image exportée si on gardait un style inline ici. */}
      <style>{`
        .pm-manrope { font-family: var(--font-manrope); }
        .pm-anton { font-family: var(--font-anton); }
      `}</style>
      <div
        className="pm-manrope"
        style={{
          width: CANEVAS_L,
          height: CANEVAS_H,
          transform: `scale(${echelle})`,
          transformOrigin: "top left",
          position: "relative",
          background: theme.palette.fond,
        }}
      >
        {Decor && <Decor produitSombre={produitSombre} />}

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
            className="pm-anton"
            style={{
              fontSize: 88,
              lineHeight: 1.08,
              color: theme.palette.texteAccroche,
              textAlign: "center",
              letterSpacing: theme.typographie.accrocheLetterSpacing,
              textTransform: theme.typographie.accrocheTransform,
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
            left: haloCentreX - haloTaille / 2,
            top: haloCentreY - haloTaille / 2,
            width: haloTaille,
            height: haloTaille,
            borderRadius: theme.halo.forme ?? "50%",
            clipPath: theme.halo.clipPath,
            background: produitSombre ? theme.halo.fondProduitSombre : theme.halo.fond,
            boxShadow: theme.halo.ombre,
            border: theme.halo.bordure,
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

        {/* Bloc prix : ancrage + badge incliné (effet von Restorff) */}
        <div
          style={{
            position: "absolute",
            left: 570 + (theme.badgePrix.decalageX ?? 0),
            top: 790 + (theme.badgePrix.decalageY ?? 0),
            transform: `rotate(${theme.badgePrix.rotation}deg)`,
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
                color: theme.badgePrix.ancienPrixCouleur,
                textDecoration: "line-through",
                textDecorationThickness: 4,
                marginBottom: 8,
              }}
            >
              {formatPrix(data.ancienPrix!)} FCFA
            </span>
          )}

          <div style={{ position: "relative" }}>
            {theme.badgePrix.doublure && (
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `translate(${theme.badgePrix.doublure.decalageX}px, ${theme.badgePrix.doublure.decalageY}px)`,
                  background: theme.badgePrix.doublure.fond,
                  borderRadius: theme.badgePrix.formeRadius,
                  border: theme.badgePrix.doublure.bordure,
                }}
              />
            )}
            <div
              style={{
                position: "relative",
                background: theme.badgePrix.fond,
                borderRadius: theme.badgePrix.formeRadius,
                padding: "28px 64px",
                textAlign: "center",
                boxShadow: theme.badgePrix.ombre,
                border: theme.badgePrix.bordure,
              }}
            >
              {reduction !== null && (
                <div
                  className="pm-anton"
                  style={{
                    position: "absolute",
                    top: -26,
                    left: -48,
                    background: theme.badgePrix.badgeReduction.fond,
                    color: theme.badgePrix.badgeReduction.texte,
                    border: theme.badgePrix.badgeReduction.bordure,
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
                    className="pm-anton"
                    style={{
                      fontSize: 104,
                      lineHeight: 1,
                      color: theme.badgePrix.texte,
                    }}
                  >
                    {formatPrix(data.prix)}
                  </div>
                  <div style={{ fontSize: 40, fontWeight: 700, color: theme.badgePrix.texte }}>
                    FCFA
                  </div>
                </>
              ) : (
                <div
                  className="pm-anton"
                  style={{
                    fontSize: 72,
                    lineHeight: 1.1,
                    color: theme.badgePrix.texte,
                  }}
                >
                  {textes.prixEnMp}
                </div>
              )}
            </div>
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
            fontWeight: theme.typographie.poidsNomProduit,
            color: theme.palette.texteNomProduit,
            lineHeight: 1.2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical" as CSSProperties["WebkitBoxOrient"],
            overflow: "hidden",
          }}
        >
          {data.nomProduit}
          {data.detailQuiVend && (
            <span style={{ color: theme.palette.texteDetail, fontWeight: 500 }}>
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
            color: theme.palette.filigrane,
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
            background: theme.zoneAction.fond,
            borderTop: theme.zoneAction.bordureHaut,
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
              color: theme.zoneAction.texteTelephone,
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: theme.zoneAction.puceDisponible,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            {textes.disponibleCommandez}
          </div>
          <div style={{ fontSize: 52, fontWeight: 800, color: theme.zoneAction.texteTelephone }}>
            {formatTelephone(data.telephone)}
          </div>
          {data.boutique && (
            <div style={{ fontSize: 32, fontWeight: 400, color: theme.zoneAction.texteSecondaire }}>
              {data.boutique}
            </div>
          )}
        </div>

        {DecorAvant && <DecorAvant produitSombre={produitSombre} />}
      </div>
    </div>
  );
}
