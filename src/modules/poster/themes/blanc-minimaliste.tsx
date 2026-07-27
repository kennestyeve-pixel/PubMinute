import type { PosterTheme } from "./types";

function DecorBlancMinimaliste() {
  return (
    <div style={{ position: "absolute", inset: 0 }} aria-hidden>
      {/* Filet fin + puce carrée — ponctuation éditoriale (repère de rubrique) */}
      <div
        style={{
          position: "absolute",
          top: 243,
          left: 86,
          right: 86,
          borderTop: "1px solid #E4E2DD",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 239,
          left: 86,
          width: 9,
          height: 9,
          background: "#111111",
        }}
      />
    </div>
  );
}

/** Épuré, éditorial — fond clair, texte sombre, ombres douces, sans artifice. */
export const blancMinimaliste: PosterTheme = {
  meta: {
    id: "blanc-minimaliste",
    nom: "Blanc Minimaliste",
    description: "Fond clair et texte sombre, badge net sans inclinaison — épuré, éditorial.",
    tags: ["minimaliste", "editorial", "mode", "cosmetique", "epure"],
    categoriesAffinite: ["parfumerie_cosmetique", "autre"],
  },
  palette: {
    fond: "#FAFAF8",
    texteAccroche: "#111111",
    texteNomProduit: "#111111",
    texteDetail: "#6B6B6B",
    filigrane: "#111111",
  },
  halo: {
    fond: "#F0EFEC",
    fondProduitSombre: "#E4E2DD",
    bordure: "1px solid #E4E2DD",
    ombre: "0 20px 60px rgba(0,0,0,0.08)",
    // Halo resserré : beaucoup de vide autour — le silence visuel EST la mise en page.
    taille: 560,
  },
  badgePrix: {
    fond: "#111111",
    texte: "#FFFFFF",
    rotation: 0,
    formeRadius: "2px 16px 2px 16px",
    ombre: "0 8px 24px rgba(0,0,0,0.15)",
    ancienPrixCouleur: "rgba(17,17,17,0.5)",
    // Carte grise décalée derrière le badge — effet de fiche empilée, technique
    // propre à ce thème (les autres n'utilisent pas cette astuce).
    doublure: {
      fond: "#E4E2DD",
      decalageX: 10,
      decalageY: 10,
    },
    badgeReduction: {
      fond: "#FFFFFF",
      texte: "#111111",
      bordure: "1.5px solid #111111",
    },
  },
  zoneAction: {
    fond: "#FFFFFF",
    texteTelephone: "#111111",
    texteSecondaire: "#6B6B6B",
    puceDisponible: "#111111",
    bordureHaut: "1px solid #EAEAEA",
  },
  typographie: {
    accrocheLetterSpacing: 0,
    accrocheTransform: "none",
    poidsNomProduit: 500,
  },
  Decor: DecorBlancMinimaliste,
};
