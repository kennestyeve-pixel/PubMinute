import type { PosterTheme } from "./types";

const ETINCELLES = [
  { top: 745, left: 800, taille: 22 },
  { top: 940, left: 500, taille: 16 },
  { top: 860, left: 840, taille: 14 },
];

function Etincelle(props: { top: number; left: number; taille: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: props.top,
        left: props.left,
        width: props.taille,
        height: props.taille,
        background: "#FFD400",
        transform: "rotate(45deg)",
        boxShadow: "0 0 10px 2px rgba(255,212,0,0.5)",
      }}
    />
  );
}

/** Petites étincelles au premier plan, près du badge — énergie de vente flash. */
function DecorRougePromotionAvant() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {ETINCELLES.map((e) => (
        <Etincelle key={`${e.top}-${e.left}`} {...e} />
      ))}
    </div>
  );
}

function DecorRougePromotion() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {/* Ruban diagonal façon étiquette soldes */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: -260,
          width: 640,
          height: 96,
          background: "#FFD400",
          transform: "rotate(-32deg)",
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 300,
          right: -260,
          width: 640,
          height: 64,
          background: "#FFD400",
          transform: "rotate(-32deg)",
          opacity: 0.55,
        }}
      />
      {/* Anneau pointillé façon tampon/sceau officiel, calé sur le halo */}
      <div
        style={{
          position: "absolute",
          left: 540 - 350,
          top: 655 - 350,
          width: 700,
          height: 700,
          borderRadius: "50%",
          border: "3px dashed rgba(255,212,0,0.55)",
        }}
      />
    </div>
  );
}

/** Alerte promo — rouge intense, badge jaune haute-visibilité, ruban diagonal. */
export const rougePromotion: PosterTheme = {
  meta: {
    id: "rouge-promotion",
    nom: "Rouge Promotion",
    description: "Rouge intense, badge jaune vif et ruban diagonal — soldes, urgence, réduction.",
    tags: ["promotion", "soldes", "urgence", "mode"],
    categoriesAffinite: ["autre"],
  },
  palette: {
    fond: "linear-gradient(160deg, #B00020 0%, #7A0016 100%)",
    texteAccroche: "#FFFFFF",
    texteNomProduit: "#FFFFFF",
    texteDetail: "rgba(255,255,255,0.75)",
    filigrane: "#FFFFFF",
  },
  halo: {
    fond: "#FFFFFF",
    fondProduitSombre: "#FFF3D6",
    ombre: "0 0 0 16px rgba(255,255,255,0.12)",
  },
  badgePrix: {
    fond: "#FFD400",
    texte: "#7A0016",
    rotation: -10,
    // Léger décalage vers la droite : composition moins figée que l'ancrage par défaut.
    decalageX: 18,
    decalageY: -12,
    // Coins asymétriques : évoque une étiquette découpée, pas une simple pilule/rectangle.
    formeRadius: "6px 28px 6px 28px",
    bordure: "3px solid #7A0016",
    ancienPrixCouleur: "rgba(255,255,255,0.65)",
    badgeReduction: {
      fond: "#7A0016",
      texte: "#FFD400",
      bordure: "2px solid #FFD400",
    },
  },
  zoneAction: {
    fond: "#7A0016",
    texteTelephone: "#FFFFFF",
    texteSecondaire: "rgba(255,255,255,0.75)",
    puceDisponible: "#FFD400",
  },
  typographie: {
    accrocheLetterSpacing: 2,
    accrocheTransform: "uppercase",
    poidsNomProduit: 800,
  },
  Decor: DecorRougePromotion,
  DecorAvant: DecorRougePromotionAvant,
};
