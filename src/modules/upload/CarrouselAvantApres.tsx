"use client";

import { useEffect, useState } from "react";
import { PosterTemplate } from "@/modules/poster/PosterTemplate";
import type { AfficheData } from "@/modules/poster/types";
import {
  ParfumDemo,
  PerceuseDemo,
  TelephoneDemo,
} from "@/modules/poster/produits-demo";
import { UI } from "@/config/ui";

/**
 * Mini-carrousel avant/après de l'écran A1 (ARCHITECTURE.md §4 A1, point 2) :
 * la preuve avant l'effort (pattern Canva). 3 paires « photo banale → affiche
 * premium » sur les 3 catégories validées, défilement automatique toutes les 3 s.
 * Aucune image téléchargée : l'« après » est le vrai template rendu en direct.
 */

const PAIRES: { avant: React.ReactNode; apres: AfficheData }[] = [
  {
    avant: <TelephoneDemo />,
    apres: {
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
    avant: <ParfumDemo />,
    apres: {
      produitVisuel: <ParfumDemo />,
      nomProduit: "Sauvage — Eau de Parfum",
      detailQuiVend: "100 ml",
      accroche: "ON SE RETOURNERA SUR VOUS.",
      categorie: "parfumerie_cosmetique",
      prix: 45000,
      ancienPrix: null,
      telephone: "677112233",
      boutique: "Belle Étoile — Yaoundé",
    },
  },
  {
    avant: <PerceuseDemo />,
    apres: {
      produitVisuel: <PerceuseDemo />,
      nomProduit: "Perceuse à percussion Total",
      detailQuiVend: "750 W",
      accroche: "L'OUTIL QUI NE VOUS LÂCHE PAS.",
      categorie: "quincaillerie",
      prix: 38500,
      ancienPrix: 45000,
      telephone: "655445566",
      boutique: "Quincaillerie du Rond-Point",
    },
  },
];

const DELAI_MS = 3000;

export function CarrouselAvantApres() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const minuterie = setInterval(
      () => setIndex((i) => (i + 1) % PAIRES.length),
      DELAI_MS,
    );
    return () => clearInterval(minuterie);
  }, []);

  const paire = PAIRES[index];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <style>{`@keyframes apparitionPaire { from { opacity: 0 } to { opacity: 1 } }`}</style>

      <div
        key={index}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          animation: "apparitionPaire 300ms ease-out",
        }}
      >
        {/* Avant : la photo banale (visuel brut sur fond terne) */}
        <div
          style={{
            width: 132,
            height: 165,
            borderRadius: 12,
            background: "#DCDCD4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <div style={{ transform: "scale(0.2)", flexShrink: 0 }}>{paire.avant}</div>
        </div>

        <span style={{ fontSize: 26, color: UI.bleu, fontWeight: 800 }} aria-hidden>
          →
        </span>

        {/* Après : la vraie affiche, rendue par le template validé */}
        <div style={{ borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 14px rgba(15,36,86,0.25)" }}>
          <PosterTemplate data={paire.apres} largeur={132} />
        </div>
      </div>

      {/* Points d'étape du carrousel */}
      <div style={{ display: "flex", gap: 6 }}>
        {PAIRES.map((_, i) => (
          <span
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: i === index ? UI.bleu : "#C9C9C9",
            }}
          />
        ))}
      </div>
    </div>
  );
}
