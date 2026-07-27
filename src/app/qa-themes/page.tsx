import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import { TelephoneDemo } from "@/modules/poster/produits-demo";
import { listerThemes } from "@/modules/poster/themes";

/**
 * Page temporaire de QA visuelle — PAS un écran du parcours produit.
 * Sert à comparer les 8 thèmes sur un même produit avant validation.
 * À supprimer une fois la revue visuelle terminée.
 */

const PRODUIT: AfficheData = {
  produitVisuel: <TelephoneDemo />,
  nomProduit: "Samsung Galaxy A15",
  detailQuiVend: "128 Go",
  accroche: "GRAND ÉCRAN. PETIT PRIX.",
  categorie: "electronique",
  prix: 85000,
  ancienPrix: 95000,
  telephone: "690000000",
  boutique: "Chez Styve — Douala",
};

export default function QaThemesPage() {
  const themes = listerThemes();

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#EFEFEA",
        padding: "32px",
        fontFamily: "var(--font-manrope)",
        color: "#1A1A1A",
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>
        QA — 8 thèmes, même produit
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 300px)",
          gap: 24,
        }}
      >
        {themes.map((theme) => (
          <div key={theme.meta.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{theme.meta.nom}</div>
            <div style={{ borderRadius: 8, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
              <PosterTemplate data={PRODUIT} largeur={300} theme={theme} />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
