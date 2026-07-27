import type { PosterTheme } from "./types";

// Composition : halo plus grand et remonté — plus dominant, plus solaire.
const HALO_CENTRE_X = 540;
const HALO_CENTRE_Y = 615;
const HALO_TAILLE = 680;

const RAYON_ANGLES = [8, 38, 68, 98, 128, 158, 188, 218, 248, 278, 308, 338];
const LONGUEUR_RAYON = HALO_TAILLE;

function DecorOrangeEnergie() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {RAYON_ANGLES.map((angle) => (
        <div
          key={angle}
          style={{
            position: "absolute",
            left: HALO_CENTRE_X - 14,
            top: HALO_CENTRE_Y - LONGUEUR_RAYON,
            width: 28,
            height: LONGUEUR_RAYON,
            background: "linear-gradient(to top, rgba(255,217,168,0.32), rgba(255,217,168,0))",
            transformOrigin: `50% ${LONGUEUR_RAYON}px`,
            transform: `rotate(${angle}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/** Vif, chaleureux, urgent — halo solaire dominant, rayons de fond, badge noir mat. */
export const orangeEnergie: PosterTheme = {
  meta: {
    id: "orange-energie",
    nom: "Orange Énergie",
    description: "Halo solaire dominant, dégradé orange/rouge et rayons de fond — dynamisme, urgence.",
    tags: ["energie", "sport", "promotion", "quincaillerie", "dynamique"],
    categoriesAffinite: ["quincaillerie", "electronique"],
  },
  palette: {
    fond: "linear-gradient(160deg, #FF6B2C 0%, #E8380C 55%, #B02106 100%)",
    texteAccroche: "#FFFFFF",
    texteNomProduit: "#FFFFFF",
    texteDetail: "rgba(255,255,255,0.75)",
    filigrane: "#FFFFFF",
  },
  halo: {
    fond: "radial-gradient(circle at 50% 42%, #FFF3D6 0%, #FFD9A8 45%, #FF9142 85%, #FF6B2C 100%)",
    fondProduitSombre: "radial-gradient(circle at 50% 42%, #FFFBEF 0%, #FFE9C7 50%, #FFB27A 100%)",
    centreX: HALO_CENTRE_X,
    centreY: HALO_CENTRE_Y,
    taille: HALO_TAILLE,
  },
  badgePrix: {
    fond: "linear-gradient(135deg, #262626 0%, #0A0A0A 100%)",
    texte: "#FFD9A8",
    rotation: -6,
    formeRadius: 999,
    bordure: "3px solid #FFD9A8",
    ancienPrixCouleur: "rgba(255,255,255,0.6)",
    badgeReduction: {
      fond: "#FFD9A8",
      texte: "#111111",
    },
  },
  zoneAction: {
    fond: "#111111",
    texteTelephone: "#FFFFFF",
    texteSecondaire: "rgba(255,255,255,0.7)",
    puceDisponible: "#FF6B2C",
    bordureHaut: "3px solid #FF6B2C",
  },
  typographie: {
    accrocheLetterSpacing: 2,
    accrocheTransform: "uppercase",
    poidsNomProduit: 800,
  },
  Decor: DecorOrangeEnergie,
};
