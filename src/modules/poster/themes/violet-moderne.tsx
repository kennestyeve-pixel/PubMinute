import type { PosterTheme } from "./types";

const ANNEAUX = [
  { top: 40, left: 720, taille: 260, epaisseur: 3 },
  { top: 950, left: -80, taille: 300, epaisseur: 3 },
];

const POINTS_NEON = [
  { top: 120, left: 900 },
  { top: 940, left: 240 },
  { top: 300, left: 60 },
];

function DecorVioletModerne() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {ANNEAUX.map((anneau) => (
        <div
          key={`${anneau.top}-${anneau.left}`}
          style={{
            position: "absolute",
            top: anneau.top,
            left: anneau.left,
            width: anneau.taille,
            height: anneau.taille,
            borderRadius: "50%",
            border: `${anneau.epaisseur}px solid rgba(240,171,252,0.55)`,
          }}
        />
      ))}
      {POINTS_NEON.map((point) => (
        <div
          key={`${point.top}-${point.left}`}
          style={{
            position: "absolute",
            top: point.top,
            left: point.left,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#F0ABFC",
            boxShadow: "0 0 24px 6px rgba(240,171,252,0.7)",
          }}
        />
      ))}
    </div>
  );
}

const POINTS_NEON_PREMIER_PLAN = [
  { top: 60, left: 130 },
  { top: 1000, left: 940 },
];

/** Points lumineux au premier plan — la constellation a une couche devant le produit, pas seulement derrière : c'est ça, la profondeur. */
function DecorVioletModerneAvant() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {POINTS_NEON_PREMIER_PLAN.map((point) => (
        <div
          key={`${point.top}-${point.left}`}
          style={{
            position: "absolute",
            top: point.top,
            left: point.left,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#FFFFFF",
            boxShadow: "0 0 18px 5px rgba(240,171,252,0.8)",
          }}
        />
      ))}
    </div>
  );
}

/** Moderne, tech — dégradé violet/magenta, halo néon, anneaux et points lumineux façon constellation. */
export const violetModerne: PosterTheme = {
  meta: {
    id: "violet-moderne",
    nom: "Violet Moderne",
    description: "Dégradé violet/magenta et halo néon, anneaux et points lumineux — moderne, technologique, jeune.",
    tags: ["moderne", "tech", "electronique", "mode", "jeune"],
    categoriesAffinite: ["electronique"],
  },
  palette: {
    fond: "linear-gradient(160deg, #2E1065 0%, #5B21B6 55%, #A21CAF 100%)",
    texteAccroche: "#FFFFFF",
    texteNomProduit: "#FFFFFF",
    texteDetail: "rgba(255,255,255,0.75)",
    filigrane: "#FFFFFF",
  },
  halo: {
    fond: "#C084FC",
    fondProduitSombre: "#E9D5FF",
    ombre: "0 0 90px rgba(192,132,252,0.55)",
    // Panneau hexagonal plutôt qu'un cercle — signature « tech », se reconnaît
    // même en silhouette, sans dépendre de la couleur.
    clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
    // Panneau agrandi et remonté : composition plus flottante/aérienne.
    taille: 660,
    centreY: 630,
  },
  badgePrix: {
    fond: "linear-gradient(135deg, #F0ABFC 0%, #818CF8 100%)",
    texte: "#1E0B3D",
    rotation: -5,
    // Coins asymétriques (coupe diagonale) : silhouette « carte tech », pas une pilule.
    formeRadius: "48px 8px 48px 8px",
    ombre: "0 0 40px rgba(192,132,252,0.6)",
    ancienPrixCouleur: "rgba(255,255,255,0.6)",
    badgeReduction: {
      fond: "#1E0B3D",
      texte: "#F0ABFC",
    },
  },
  zoneAction: {
    fond: "#1E0B3D",
    texteTelephone: "#FFFFFF",
    texteSecondaire: "rgba(255,255,255,0.7)",
    puceDisponible: "#C084FC",
  },
  typographie: {
    accrocheLetterSpacing: 3,
    accrocheTransform: "uppercase",
    poidsNomProduit: 700,
  },
  Decor: DecorVioletModerne,
  DecorAvant: DecorVioletModerneAvant,
};
