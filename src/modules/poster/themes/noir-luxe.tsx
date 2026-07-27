import type { PosterTheme } from "./types";

const CANEVAS_L = 1080;
const CANEVAS_H = 1350;
const MARGE_CADRE = 36;
const TAILLE_FANION = 28;

function FanionCoin(props: { top: number; left: number; rotation: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: props.top,
        left: props.left,
        width: TAILLE_FANION,
        height: TAILLE_FANION,
        borderTop: "2px solid rgba(212,175,106,0.85)",
        borderLeft: "2px solid rgba(212,175,106,0.85)",
        transform: `rotate(${props.rotation}deg)`,
      }}
    />
  );
}

function DiamantEclat(props: { top: number; left: number; taille: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: props.top,
        left: props.left,
        width: props.taille,
        height: props.taille,
        background: "#D4AF6A",
        transform: "rotate(45deg)",
        boxShadow: "0 0 16px 2px rgba(212,175,106,0.45)",
      }}
    />
  );
}

/** Un unique éclat doré au premier plan — retenue, pas de surenchère décorative. */
function DecorNoirLuxeAvant() {
  return (
    <div style={{ position: "absolute", inset: 0 }} aria-hidden>
      <DiamantEclat top={96} left={860} taille={14} />
    </div>
  );
}

function DecorNoirLuxe() {
  const bord = MARGE_CADRE + 12;
  return (
    <div style={{ position: "absolute", inset: 0 }} aria-hidden>
      {/* Cadre fin doré — signature « luxe » */}
      <div
        style={{
          position: "absolute",
          top: MARGE_CADRE,
          left: MARGE_CADRE,
          right: MARGE_CADRE,
          bottom: MARGE_CADRE,
          border: "1px solid rgba(212,175,106,0.55)",
        }}
      />
      {/* Fanions d'angle façon certificat/plaque gravée */}
      <FanionCoin top={bord} left={bord} rotation={0} />
      <FanionCoin top={bord} left={CANEVAS_L - bord - TAILLE_FANION} rotation={90} />
      <FanionCoin top={CANEVAS_H - bord - TAILLE_FANION} left={bord} rotation={-90} />
      <FanionCoin
        top={CANEVAS_H - bord - TAILLE_FANION}
        left={CANEVAS_L - bord - TAILLE_FANION}
        rotation={180}
      />
    </div>
  );
}

/** Élégant, sobre — noir/anthracite et or fin, cadre + fanions d'angle, badge net sans inclinaison. */
export const noirLuxe: PosterTheme = {
  meta: {
    id: "noir-luxe",
    nom: "Noir Luxe",
    description: "Noir profond et or fin, cadre à fanions d'angle, badge net — haut de gamme, sobriété.",
    tags: ["luxe", "premium", "cosmetique", "mode", "haut-de-gamme"],
    categoriesAffinite: ["parfumerie_cosmetique"],
  },
  palette: {
    fond: "linear-gradient(160deg, #0B0B0C 0%, #1C1C1F 100%)",
    texteAccroche: "#FFFFFF",
    texteNomProduit: "#FFFFFF",
    texteDetail: "rgba(255,255,255,0.6)",
    filigrane: "#D4AF6A",
  },
  halo: {
    fond: "#2A2A2E",
    fondProduitSombre: "#3A3A40",
    bordure: "1px solid rgba(212,175,106,0.4)",
    // Halo resserré : plus de vide autour du produit — la retenue, ici, EST la mise en scène.
    taille: 600,
    centreY: 660,
  },
  badgePrix: {
    fond: "linear-gradient(135deg, #D4AF6A 0%, #9C7A32 100%)",
    texte: "#0B0B0C",
    rotation: 0,
    // Coins asymétriques : plaque gravée, pas une pilule ni un rectangle uniforme.
    formeRadius: "4px 22px 4px 22px",
    bordure: "1px solid #D4AF6A",
    ancienPrixCouleur: "rgba(255,255,255,0.55)",
    badgeReduction: {
      fond: "#0B0B0C",
      texte: "#D4AF6A",
      bordure: "1px solid #D4AF6A",
    },
  },
  zoneAction: {
    fond: "#0B0B0C",
    texteTelephone: "#D4AF6A",
    texteSecondaire: "rgba(212,175,106,0.7)",
    puceDisponible: "#D4AF6A",
    bordureHaut: "1px solid rgba(212,175,106,0.4)",
  },
  typographie: {
    accrocheLetterSpacing: 6,
    accrocheTransform: "uppercase",
    poidsNomProduit: 500,
  },
  Decor: DecorNoirLuxe,
  DecorAvant: DecorNoirLuxeAvant,
};
