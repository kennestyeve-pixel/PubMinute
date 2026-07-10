import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import { ParfumDemo, PerceuseDemo, TelephoneDemo } from "@/modules/poster/produits-demo";

/**
 * Page de démonstration interne du template (pas un écran du parcours).
 * Objectif : soumettre le rendu réel aux critères d'acceptation de
 * DESIGN-AFFICHE.md §5 — les 4 regards + la règle des survivants de vignette —
 * sur les 3 catégories prioritaires validées par le CEO.
 */

const DEMOS: { titre: string; note: string; data: AfficheData }[] = [
  {
    titre: "Électronique",
    note: "Avec ancrage : ancien prix barré + fanion –11 % auto",
    data: {
      produitVisuel: <TelephoneDemo />,
      nomProduit: "Samsung Galaxy A15",
      detailQuiVend: "128 Go",
      accroche: "GRAND ÉCRAN. PETIT PRIX.",
      categorie: "electronique",
      prix: 85000,
      ancienPrix: 95000,
      telephone: "690000000",
      boutique: "Chez Styve — Douala",
    },
  },
  {
    titre: "Parfumerie / cosmétique",
    note: "Sans ancien prix : badge seul",
    data: {
      produitVisuel: <ParfumDemo />,
      nomProduit: "Sauvage — Eau de Parfum",
      detailQuiVend: "100 ml",
      accroche: "ON SE RETOURNERA SUR VOUS.",
      categorie: "parfumerie_cosmetique",
      prix: 45000,
      ancienPrix: null,
      telephone: "677112233",
      boutique: "Belle Étoile Cosmétiques — Yaoundé",
    },
  },
  {
    titre: "Quincaillerie",
    note: "Ancrage –14 % + détail technique « 750 W »",
    data: {
      produitVisuel: <PerceuseDemo />,
      nomProduit: "Perceuse à percussion Total",
      detailQuiVend: "750 W",
      accroche: "L'OUTIL QUI NE VOUS LÂCHE PAS.",
      categorie: "quincaillerie",
      prix: 38500,
      ancienPrix: 45000,
      telephone: "655445566",
      boutique: "Quincaillerie du Rond-Point — Bafoussam",
    },
  },
];

export default function DemoPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#EFEFEA",
        padding: "32px 24px 64px",
        fontFamily: "var(--font-manrope)",
        color: "#1A1A1A",
      }}
    >
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
        Démo interne — template d&apos;affiche v3
      </h1>
      <p style={{ fontSize: 14, color: "#555", marginBottom: 28, maxWidth: 720 }}>
        Trois catégories prioritaires (décision CEO). Visuels produits de
        substitution en attendant le module de détourage. En dessous : le test
        des « survivants de vignette » (rendu à 150 px — produit, tache orange
        et numéro doivent rester identifiables).
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
        {DEMOS.map((demo) => (
          <div key={demo.titre}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>
              {demo.titre}
            </h2>
            <p style={{ fontSize: 12, color: "#777", marginBottom: 10 }}>
              {demo.note}
            </p>
            <PosterTemplate data={demo.data} largeur={340} />
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: 15, fontWeight: 700, margin: "40px 0 10px" }}>
        Test des survivants de vignette (150 px)
      </h2>
      <div style={{ display: "flex", gap: 16 }}>
        {DEMOS.map((demo) => (
          <PosterTemplate key={demo.titre} data={demo.data} largeur={150} />
        ))}
      </div>
    </main>
  );
}
