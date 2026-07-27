import type { PosterTheme } from "./types";

function BlobOrganique(props: { top: number; left: number; taille: number; opacite: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: props.top,
        left: props.left,
        width: props.taille,
        height: props.taille * 0.82,
        background: "#C9A44A",
        opacity: props.opacite,
        borderRadius: "62% 38% 55% 45% / 45% 55% 45% 55%",
      }}
    />
  );
}

function DecorVertNature() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      <BlobOrganique top={-60} left={-90} taille={380} opacite={0.32} />
      <BlobOrganique top={960} left={720} taille={340} opacite={0.28} />
    </div>
  );
}

/**
 * Naturel, sensoriel — vert profond, halo doré (contraste franc avec le
 * fond, contrairement à un halo vert-sur-vert qui noierait le produit) et
 * blobs organiques dorés bien visibles en diagonale.
 */
export const vertNature: PosterTheme = {
  meta: {
    id: "vert-nature",
    nom: "Vert Nature",
    description: "Vert profond et halo doré, blobs organiques — naturel, bio, apaisant.",
    tags: ["nature", "bio", "alimentation", "cosmetique", "organique"],
    categoriesAffinite: ["parfumerie_cosmetique"],
  },
  palette: {
    fond: "linear-gradient(160deg, #0E3B2E 0%, #1B5E45 60%, #0E3B2E 100%)",
    texteAccroche: "#F7F3EA",
    texteNomProduit: "#F7F3EA",
    texteDetail: "rgba(247,243,234,0.75)",
    filigrane: "#F7F3EA",
  },
  halo: {
    fond: "#E7D9AE",
    fondProduitSombre: "#F2E9CD",
    ombre: "0 0 70px rgba(201,164,74,0.4)",
    // Silhouette irrégulière (galet/feuille) plutôt qu'un cercle parfait — la
    // différence se voit même en niveaux de gris, pas seulement en couleur.
    forme: "58% 42% 63% 37% / 55% 48% 52% 45%",
    // Composition asymétrique : halo décalé à gauche et agrandi — équilibre
    // plus organique qu'un halo parfaitement centré.
    centreX: 495,
    taille: 660,
  },
  badgePrix: {
    fond: "linear-gradient(135deg, #E3C56C 0%, #B98D2E 100%)",
    texte: "#0E3B2E",
    rotation: -4,
    // Radius asymétrique (coins inégaux) — écho organique du halo, pas une pilule ni un rectangle net.
    formeRadius: "40px 20px 40px 20px",
    ancienPrixCouleur: "rgba(247,243,234,0.6)",
    badgeReduction: {
      fond: "#0E3B2E",
      texte: "#C9A44A",
    },
  },
  zoneAction: {
    fond: "#F7F3EA",
    texteTelephone: "#0E3B2E",
    texteSecondaire: "#5B6B63",
    puceDisponible: "#C9A44A",
  },
  typographie: {
    accrocheLetterSpacing: 1,
    accrocheTransform: "uppercase",
    poidsNomProduit: 600,
  },
  Decor: DecorVertNature,
};
