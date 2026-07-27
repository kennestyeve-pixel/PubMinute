import type { PosterTheme } from "./types";

function GrilleDePoints(props: { top: number; left: number }) {
  const lignes = 5;
  const colonnes = 5;
  const pas = 36;
  const points = [];
  for (let ligne = 0; ligne < lignes; ligne += 1) {
    for (let colonne = 0; colonne < colonnes; colonne += 1) {
      points.push(
        <div
          key={`${ligne}-${colonne}`}
          style={{
            position: "absolute",
            top: props.top + ligne * pas,
            left: props.left + colonne * pas,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#111111",
            opacity: 0.3,
          }}
        />,
      );
    }
  }
  return <>{points}</>;
}

function DecorJauneDynamique() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      {/* Placées dans les bandes libres à gauche/droite du halo agrandi (hors zones de texte) */}
      <GrilleDePoints top={270} left={10} />
      <GrilleDePoints top={840} left={890} />
    </div>
  );
}

/** Pop et solaire — fond jaune franc, halo noir en réserve, grille de points façon BD. */
export const jauneDynamique: PosterTheme = {
  meta: {
    id: "jaune-dynamique",
    nom: "Jaune Dynamique",
    description: "Jaune franc et halo noir en réserve, grille de points — pop, solaire, punchy.",
    tags: ["dynamique", "jeune", "alimentation", "promotion", "pop"],
    categoriesAffinite: ["autre"],
  },
  palette: {
    fond: "linear-gradient(160deg, #FFD400 0%, #FFC400 60%, #FFB700 100%)",
    texteAccroche: "#111111",
    texteNomProduit: "#111111",
    texteDetail: "rgba(17,17,17,0.7)",
    filigrane: "#111111",
  },
  halo: {
    // Pinwheel noir/jaune en éventail — motif graphique franc, pas un simple
    // aplat de couleur : se reconnaît même en silhouette (façon BD/pop-art).
    fond: "repeating-conic-gradient(#111111 0deg 20deg, #FFD400 20deg 40deg)",
    fondProduitSombre: "repeating-conic-gradient(#2A2A2A 0deg 20deg, #FFE066 20deg 40deg)",
    // Pinwheel agrandi et légèrement remonté : composition plus graphique, plus « poster BD ».
    taille: 700,
    centreY: 640,
  },
  badgePrix: {
    fond: "#111111",
    texte: "#FFD400",
    rotation: -12,
    decalageX: -15,
    formeRadius: 999,
    bordure: "4px solid #111111",
    ancienPrixCouleur: "rgba(17,17,17,0.55)",
    badgeReduction: {
      fond: "#FFD400",
      texte: "#111111",
      bordure: "3px solid #111111",
    },
  },
  zoneAction: {
    fond: "#111111",
    texteTelephone: "#FFD400",
    texteSecondaire: "rgba(255,212,0,0.7)",
    puceDisponible: "#FFD400",
  },
  typographie: {
    accrocheLetterSpacing: 1,
    accrocheTransform: "uppercase",
    poidsNomProduit: 800,
  },
  Decor: DecorJauneDynamique,
};
